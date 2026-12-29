"use client";

import { controlStyle, surfaceStyle } from "./appearance.js";
import type { SurfaceTheme } from "./types.js";

import { useId, useRef, useState, type ReactNode } from "react";
import { useBrowserLayout } from "./browser.js";
import { useSnapMotion } from "./snap-motion.js";
import type { FrameStyle } from "./types.js";
import type { Spring } from "./physics.js";

export type SwipeActionsProps = {
  /** Accessible label for the button that reveals the actions. */
  label: string;
  children: ReactNode;
  actions: ReactNode;
  trigger?: ReactNode;
  /** Width of the revealed area, in CSS pixels. */
  width?: number;
  side?: "left" | "right";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  motion?: "system" | "instant";
  spring?: Spring;
  className?: string;
  theme?: SurfaceTheme;
  style?: FrameStyle;
};

export function SwipeActions({
  label,
  children,
  actions,
  trigger,
  width = 104,
  side = "right",
  open,
  defaultOpen = false,
  onOpenChange,
  motion,
  spring,
  disabled = false,
  className,
  theme,
  style,
}: SwipeActionsProps) {
  if (!Number.isFinite(width) || width <= 0)
    throw new RangeError("Action width must be positive and finite.");
  const [local, setLocal] = useState(defaultOpen);
  const visible = !disabled && (open ?? local);
  const id = useId();
  const surface = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const right = side === "right";
  const transform = (offset: number) =>
    "translate3d(" + (right ? -offset : offset) + "px,0,0)";
  const [initial] = useState(() => ({ offset: transform(visible ? width : 0), visible }));

  function change(next: boolean) {
    if (disabled || next === visible) return;
    if (!next && controls.current?.contains(document.activeElement))
      toggle.current?.focus({ preventScroll: true });
    if (open === undefined) setLocal(next);
    onOpenChange?.(next);
  }
  function paint(offset: number) {
    const distance = Math.min(width, Math.max(0, offset));
    if (surface.current) surface.current.style.transform = transform(distance);
    if (controls.current) {
      const covered = width - distance + "px";
      // Keyboard users can Tab to an action before the first spring frame.
      controls.current.style.visibility = visible || distance > 0 ? "visible" : "hidden";
      controls.current.style.clipPath = right
        ? "inset(0 0 0 " + covered + ")"
        : "inset(0 " + covered + " 0 0)";
    }
  }

  const { dragProps, value } = useSnapMotion({
    snapPoints: [0, width],
    reverse: right,
    snapIndex: visible ? 1 : 0,
    motion,
    spring,
    disabled,
    onSnapChange: (next) => change(next === 1),
    onUpdate: paint,
  });
  useBrowserLayout(() => {
    const group = controls.current;
    if (!group) return;
    if (!visible && group.contains(document.activeElement))
      toggle.current?.focus({ preventScroll: true });
    group.toggleAttribute("inert", !visible);
    paint(value.get());
  }, [side, width, visible, value]);

  return (
    <div
      data-srrr-swipe=""
      data-state={visible ? "open" : "closed"}
      className={className}
      style={{ position: "relative", overflow: "clip", ...surfaceStyle(theme), ...style }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || !visible) return;
        event.preventDefault();
        event.stopPropagation();
        change(false);
        toggle.current?.focus({ preventScroll: true });
      }}
    >
      <div
        {...dragProps}
        ref={surface}
        data-srrr-row=""
        style={{
          display: "flex",
          alignItems: "center",
          ...dragProps.style,
          transform: initial.offset,
        }}
      >
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>{children}</div>
        <button
          type="button"
          ref={toggle}
          disabled={disabled}
          aria-label={label}
          aria-controls={id}
          aria-expanded={visible}
          onClick={() => change(!visible)}
          style={{
            border: 0,
            background: "transparent",
            color: theme?.accent ?? "inherit",
            minWidth: 44,
            minHeight: 44,
            flex: "none",
            order: right ? 1 : -1,
            cursor: disabled ? "default" : "pointer",
            ...controlStyle,
          }}
        >
          {trigger ?? <span aria-hidden="true">•••</span>}
        </button>
      </div>
      <div
        ref={controls}
        id={id}
        data-srrr-actions=""
        aria-hidden={!visible}
        style={{
          position: "absolute",
          insetBlock: 0,
          [side]: 0,
          width,
          display: "flex",
          visibility: initial.visible ? "visible" : "hidden",
        }}
        onClick={(event) => {
          if (
            event.defaultPrevented ||
            !(event.target instanceof Element) ||
            !event.target.closest("button,a,[role='button']")
          )
            return;
          if (
            document.activeElement === document.body ||
            document.activeElement === toggle.current?.closest("dialog")
          ) {
            toggle.current?.focus({ preventScroll: true });
          }
          change(false);
        }}
      >
        {actions}
      </div>
    </div>
  );
}
