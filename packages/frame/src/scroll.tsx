"use client";

import { useEffect, useRef, type RefObject, type ReactNode } from "react";
import { controlStyle, surfaceStyle } from "./appearance.js";
import type { FrameStyle, Scrollbar, ScrollTheme } from "./types.js";

type Rail = { recalculate: () => void; unMount: () => void };

function canScroll(node: HTMLElement) {
  if (!node.clientHeight || !node.clientWidth) return false;
  const vertical = node.scrollHeight > node.clientHeight;
  const horizontal = node.scrollWidth > node.clientWidth;
  if (!vertical && !horizontal) return false;
  const style = getComputedStyle(node);
  return (
    (vertical && /auto|scroll/.test(style.overflowY)) ||
    (horizontal && /auto|scroll/.test(style.overflowX))
  );
}

// The scrolling node and its children never move. Loading a scrollbar must
// preserve input focus, local component state and the browser's touch momentum.
export function useScrollbars(
  viewport: RefObject<HTMLDivElement | null>,
  mode: Scrollbar = "auto",
  // Switching between an inline region and a native dialog replaces the viewport.
  owner: boolean | "viewport" | "container" = true,
  entered?: RefObject<boolean>,
) {
  const rail = useRef<HTMLSpanElement>(null);
  const refresh = useRef<(() => void) | null>(null);
  useEffect(() => {
    const node = viewport.current;
    const host = rail.current;
    if (!owner || !node || !host) return;

    const previousTabIndex = node.getAttribute("tabindex");
    if (typeof ResizeObserver === "undefined") {
      if (previousTabIndex === null) node.tabIndex = 0;
      return () => {
        if (previousTabIndex === null) node.removeAttribute("tabindex");
      };
    }
    // A standalone native ScrollArea already has an explicit keyboard target.
    if (mode === "native" && previousTabIndex !== null) return;

    let bar: Rail | undefined;
    let pending = false;
    let failed = false;
    let frame = 0;
    let disposed = false;
    const contrast = window.matchMedia("(forced-colors: active)");

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function update() {
      frame = 0;
      if (disposed || !node || !host) return;
      const overflow = canScroll(node);
      if (previousTabIndex === null) {
        if (overflow) node.tabIndex = 0;
        else node.removeAttribute("tabindex");
      }
      if (mode === "native" || contrast.matches || !overflow) {
        bar?.unMount();
        bar = undefined;
        return;
      }
      if (bar) return bar.recalculate();
      // Native scrolling is available from the first frame. Avoid importing
      // and measuring a new rail while a panel is moving into place.
      if (pending || failed || (entered && !entered.current)) return;
      pending = true;
      void import("./scrollbar.js")
        .then(({ mountScrollbars }) => {
          if (disposed || contrast.matches || !canScroll(node)) return;
          bar = mountScrollbars(node, host, mode === "always");
        })
        .catch(() => {
          // A blocked or unavailable lazy chunk must leave native scrolling intact.
          if (disposed) return;
          failed = true;
          host.hidden = true;
          node.removeAttribute("data-srrr-scroll");
        })
        .finally(() => {
          pending = false;
        });
    }

    // Watch direct children so late images, fonts and expanding rows count too.
    refresh.current = scheduleUpdate;
    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(node);
    for (const child of node.children) resize.observe(child);
    const changes = new MutationObserver((records) => {
      for (const change of records) {
        if (change.target !== node) continue;
        for (const child of change.removedNodes)
          if (child instanceof Element) resize.unobserve(child);
        for (const child of change.addedNodes)
          if (child instanceof Element) resize.observe(child);
      }
      scheduleUpdate();
    });
    changes.observe(node, { childList: true, characterData: true, subtree: true });
    contrast.addEventListener("change", scheduleUpdate);
    return () => {
      disposed = true;
      refresh.current = null;
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      contrast.removeEventListener("change", scheduleUpdate);
      bar?.unMount();
      if (previousTabIndex === null) node.removeAttribute("tabindex");
    };
  }, [viewport, mode, owner, entered]);

  return { rail, refresh, tracks: <span ref={rail} hidden aria-hidden="true" /> };
}

export type ScrollAreaProps = {
  label: string;
  children: ReactNode;
  scrollbar?: Scrollbar;
  className?: string;
  theme?: ScrollTheme;
  style?: FrameStyle;
  viewportRef?: RefObject<HTMLDivElement | null>;
};

/** A bounded native scroll region for standalone content and headless dialogs. */
export function ScrollArea({
  label,
  children,
  scrollbar,
  className,
  theme,
  style,
  viewportRef,
}: ScrollAreaProps) {
  const local = useRef<HTMLDivElement>(null);
  const viewport = viewportRef ?? local;
  const { tracks } = useScrollbars(viewport, scrollbar);
  return (
    <div
      className={className}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        ...surfaceStyle(theme),
        ...style,
      }}
    >
      {tracks}
      <div
        ref={viewport}
        data-srrr-viewport=""
        role="region"
        aria-label={label}
        tabIndex={0}
        style={{
          ...controlStyle,
          minHeight: 0,
          overflow: "auto",
          overscrollBehavior: "contain",
        }}
      >
        {children}
      </div>
    </div>
  );
}
