import { useState } from "react";
import { refreshNotices, useBrowserLayout, watchDialog } from "./browser.js";
import { isEditor } from "./editors.js";
import { resolveKeyboardViewport } from "./keyboard.js";
import { clamp } from "./physics.js";

type Obstacle = Pick<DOMRect, "top" | "bottom">;

// Prefer the original edge. When a sheet fills the viewport, protect the
// focused field and pinned actions even if the message must cover other text.
function fitNotice(start: number, height: number, view: Obstacle, obstacles: Obstacle[]) {
  const first = view.top + 6;
  const last = Math.max(first, view.bottom - height - 6);
  const candidates = [start];
  for (const box of obstacles) candidates.push(box.top - height - 8, box.bottom + 8);
  let best = start;
  let cost = Infinity;
  for (const position of candidates) {
    const top = clamp(position, first, last);
    const overlap = obstacles.reduce(
      (size, box) =>
        size +
        Math.max(0, Math.min(top + height, box.bottom + 6) - Math.max(top, box.top - 6)),
      0,
    );
    const score = overlap * (view.bottom - view.top + 1) + Math.abs(top - start);
    if (score < cost) {
      cost = score;
      best = top;
    }
  }
  return best;
}

// All visible notices share one set of viewport listeners. Arrange the older
// notice first so a new message cannot move a button under a user's finger.
const anchors = new Map<HTMLElement, HTMLElement>();
let disconnect: (() => void) | undefined;

function positionNotices() {
  const first = anchors.keys().next().value;
  if (!first) return;
  const bounds = first.getBoundingClientRect();
  const dialog =
    first.parentElement instanceof HTMLDialogElement ? first.parentElement : null;
  const panel = dialog
    ?.querySelector("[data-vf-panel],[data-vf-surface]")
    ?.getBoundingClientRect();
  const footer = dialog?.querySelector("[data-vf-footer]")?.getBoundingClientRect();
  const field = document.activeElement;
  const obstacles: Obstacle[] = [];
  if (isEditor(field)) obstacles.push(field.getBoundingClientRect());
  if (footer) obstacles.push(footer);

  const items = Array.from(anchors.values(), (anchor) => ({
    anchor,
    start: bounds.top + anchor.offsetTop,
    height: anchor.offsetHeight,
  }));
  let required = 6;
  for (const { anchor, start, height } of items) {
    required += height + 8;
    const aroundPanel =
      panel &&
      (panel.top - bounds.top >= required || bounds.bottom - panel.bottom >= required);
    const avoid = aroundPanel ? [...obstacles, panel] : obstacles;
    const next = avoid.length ? fitNotice(start, height, bounds, avoid) : start;
    anchor.style.transform = next === start ? "" : "translateY(" + (next - start) + "px)";
    obstacles.push({ top: next, bottom: next + height });
  }
}

function followNotices() {
  const visual = window.visualViewport;
  const keyboard = (
    navigator as Navigator & { virtualKeyboard?: EventTarget & { boundingRect: DOMRect } }
  ).virtualKeyboard;
  let frame = 0;
  function measure() {
    frame = 0;
    if (
      !window.innerWidth ||
      !window.innerHeight ||
      visual?.height === 0 ||
      visual?.width === 0
    )
      return;
    const rect = resolveKeyboardViewport({
      width: window.innerWidth,
      height: window.innerHeight,
      screenWidth: window.screen.width || undefined,
      scrollY: window.scrollY,
      visual,
      keyboard: keyboard?.boundingRect,
    });
    const viewport = {
      top: rect.top + "px",
      height: rect.height + "px",
      left: rect.left + "px",
      width: rect.width + "px",
    };
    const covered = Math.max(0, window.innerHeight - rect.top - rect.height);
    for (const host of anchors.keys()) {
      Object.assign(host.style, viewport);
      host.style.setProperty("--sf-height", viewport.height);
      // A docked keyboard already covers the home indicator.
      host.style.setProperty("--sf-covered", covered + "px");
    }
    positionNotices();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure);
  }
  const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
  const unsubscribe = watchDialog((parent) => {
    resize?.disconnect();
    for (const [host, anchor] of anchors) {
      if (parent !== host.parentNode) parent.append(host);
      resize?.observe(anchor);
    }
    if (parent instanceof HTMLDialogElement) {
      // The keyboard can resize the layer after window.resize. A content-sized
      // sheet then moves even when its own border box has not changed size.
      resize?.observe(parent);
      const panel = parent.querySelector("[data-vf-panel],[data-vf-surface]");
      if (panel) resize?.observe(panel);
    }
    schedule();
  });
  cancelAnimationFrame(frame);
  measure();
  window.addEventListener("resize", schedule);
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  document.addEventListener("scroll", schedule, true);
  visual?.addEventListener("resize", schedule);
  visual?.addEventListener("scroll", schedule);
  keyboard?.addEventListener("geometrychange", schedule);
  return () => {
    cancelAnimationFrame(frame);
    resize?.disconnect();
    window.removeEventListener("resize", schedule);
    document.removeEventListener("focusin", schedule);
    document.removeEventListener("focusout", schedule);
    document.removeEventListener("scroll", schedule, true);
    visual?.removeEventListener("resize", schedule);
    visual?.removeEventListener("scroll", schedule);
    keyboard?.removeEventListener("geometrychange", schedule);
    unsubscribe();
  };
}

export function useNoticeHost() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useBrowserLayout(() => {
    const node = document.createElement("div");
    node.dataset.sfHost = "";
    setHost((current) => current ?? node);
  }, []);
  useBrowserLayout(() => {
    if (!host) return;
    anchors.set(host, host.querySelector<HTMLElement>("[data-sf-anchor]")!);
    if (disconnect) refreshNotices();
    else disconnect = followNotices();
    return () => {
      // Strict Mode can replay creation before React commits the portal.
      // Remove exactly the host registered by this effect.
      anchors.delete(host);
      host.remove();
      if (anchors.size) refreshNotices();
      else {
        disconnect?.();
        disconnect = undefined;
      }
    };
  }, [host]);
  return host;
}
