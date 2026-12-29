"use client";

import { controlStyle, surfaceStyle } from "./appearance.js";
import type { SurfaceTheme } from "./types.js";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useBrowserLayout } from "./browser.js";
import { useNativeMotion } from "./controller.js";
import type { FrameStyle } from "./types.js";
import type { Spring } from "./physics.js";

export type Segment<T extends string = string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};
export type SegmentedControlProps<T extends string = string> = {
  label: string;
  items: readonly Segment<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  disabled?: boolean;
  dir?: "ltr" | "rtl";
  motion?: "system" | "instant";
  spring?: Spring;
  className?: string;
  theme?: SurfaceTheme & { selectedColor?: string };
  style?: FrameStyle;
  indicatorStyle?: FrameStyle;
};

export function SegmentedControl<T extends string>({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  dir = "ltr",
  motion,
  spring,
  className,
  theme,
  style,
  indicatorStyle,
}: SegmentedControlProps<T>) {
  if (new Set(items.map((item) => item.value)).size !== items.length)
    throw new Error("Use unique values in SegmentedControl.");
  const [local, setLocal] = useState(defaultValue);
  const available = items.map((_, i) => i).filter((i) => !items[i].disabled);
  const selected = items.findIndex((item) => item.value === (value ?? local));
  const index = selected >= 0 && !items[selected].disabled ? selected : (available[0] ?? -1);
  const position = Math.max(0, index);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const indicator = useRef<HTMLSpanElement>(null);
  const transform = (step: number) =>
    "translate3d(" + (dir === "rtl" ? -1 : 1) * step * 100 + "%,0,0)";
  const [initial] = useState(() => transform(position));
  const engine = useNativeMotion(position, {
    motion,
    spring: { stiffness: 500, damping: 38, ...spring },
    onUpdate(next) {
      if (indicator.current) indicator.current.style.transform = transform(next);
    },
  });
  const layout = JSON.stringify([dir, items.map((item) => item.value)]);
  const previous = useRef(layout);
  const { start, jump } = engine;
  useBrowserLayout(() => {
    if (previous.current === layout) start(position);
    else {
      previous.current = layout;
      jump(position);
      if (indicator.current) indicator.current.style.transform = transform(position);
    }
  }, [layout, position, start, jump]);

  function select(next: number) {
    if (disabled || next === index || !items[next] || items[next].disabled) return;
    const updated = items[next].value;
    if (value === undefined) setLocal(updated);
    onValueChange?.(updated);
  }
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    if (!available.length || event.defaultPrevented) return;
    const { key } = event;
    const right = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const left = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const step =
      key === "ArrowDown" || key === right ? 1 : key === "ArrowUp" || key === left ? -1 : 0;
    if (!step && key !== "Home" && key !== "End") return;
    event.preventDefault();
    const cursor = (available.indexOf(current) + step + available.length) % available.length;
    const next =
      key === "Home"
        ? available[0]
        : key === "End"
          ? available[available.length - 1]
          : available[cursor];
    buttons.current[next]?.focus({ preventScroll: true });
    select(next);
  }

  return (
    <div
      className={className}
      data-srrr-segments=""
      role="radiogroup"
      aria-label={label}
      dir={dir}
      style={{
        ...surfaceStyle(theme),
        padding: theme?.padding ?? 3,
        borderRadius: theme?.radius ?? 999,
        background: theme?.surface ?? "rgb(127 127 127 / 15%)",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "repeat(" + Math.max(1, items.length) + ",minmax(0,1fr))",
        }}
      >
        <span
          ref={indicator}
          data-srrr-indicator=""
          aria-hidden="true"
          style={{
            display: index < 0 ? "none" : "block",
            position: "absolute",
            insetBlock: 0,
            insetInlineStart: 0,
            width: 100 / Math.max(1, items.length) + "%",
            borderRadius: theme?.radius ?? 999,
            pointerEvents: "none",
            background: theme?.accent ?? "var(--vf-bg, Canvas)",
            boxShadow: "0 1px 4px rgb(0 0 0 / 14%)",
            ...indicatorStyle,
            transform: initial,
          }}
        />
        {items.map((item, i) => (
          <button
            key={item.value}
            ref={(button) => {
              buttons.current[i] = button;
            }}
            type="button"
            role="radio"
            disabled={disabled || item.disabled}
            aria-checked={index === i}
            tabIndex={index === i ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => keyDown(event, i)}
            style={{
              background: "transparent",
              border: 0,
              borderRadius: theme?.radius ?? 999,
              font: "inherit",
              opacity: disabled || item.disabled ? 0.5 : 1,
              color: index === i ? (theme?.selectedColor ?? "inherit") : "inherit",
              padding: "8px 10px",
              minHeight: 38,
              position: "relative",
              cursor: disabled || item.disabled ? "default" : "pointer",
              ...controlStyle,
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
