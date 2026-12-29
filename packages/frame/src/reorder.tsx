"use client";

import { controlStyle, surfaceStyle } from "./appearance.js";
import type { SurfaceTheme } from "./types.js";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type MouseEvent,
} from "react";
import { useBrowserLayout, useMotionPreference } from "./browser.js";
import { captureDrag, DRAG_THRESHOLD } from "./gesture.js";
import { moveItem } from "./order.js";
import { measureReorder } from "./reorder-layout.js";

export type ReorderChange<T> = { item: T; from: number; to: number };
export type ReorderOptions<T> = {
  items: readonly T[];
  getKey: (item: T) => string | number;
  getLabel: (item: T) => string;
  onReorder: (items: T[], change: ReorderChange<T>) => void;
  axis?: "x" | "y";
  disabled?: boolean;
  /** Prevent lifting this item. Other items can still pass it. */
  isDisabled?: (item: T) => boolean;
  motion?: "system" | "instant";
  locale?: "en" | "ko";
};

type Pointer = { start: number; capture: ReturnType<typeof captureDrag> };
type Session = ReturnType<typeof measureReorder>;

const hidden: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  border: 0,
};

export function useReorder<T>({
  items,
  getKey,
  getLabel,
  onReorder,
  axis = "y",
  locale = "en",
  isDisabled,
  motion = "system",
  disabled = false,
}: ReorderOptions<T>) {
  const keys = items.map((item) => String(getKey(item)));
  if (new Set(keys).size !== items.length)
    throw new Error("Reorder items need unique, stable keys.");
  const blocked = items.map(
    (item) => disabled || items.length < 2 || Boolean(isDisabled?.(item)),
  );
  const order = JSON.stringify([keys, blocked]);
  const ko = locale === "ko";
  const helpId = useId();
  const live = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActive] = useState<number | null>(null);
  const session = useRef<Session | null>(null);
  const pointer = useRef<Pointer | null>(null);
  const suppressClick = useRef(false);
  const afterCommit = useRef<(() => void) | null>(null);
  const reduced = useMotionPreference();
  const instant = motion === "instant" || reduced;

  function releasePointer() {
    const current = pointer.current;
    pointer.current = null;
    current?.capture.release();
  }
  function abandon() {
    if (pointer.current) suppressClick.current = true;
    releasePointer();
    session.current?.dispose();
    session.current = null;
  }
  useBrowserLayout(() => {
    setActive(null);
    return abandon;
  }, [order, axis, instant]);
  useBrowserLayout(() => {
    const complete = afterCommit.current;
    afterCommit.current = null;
    complete?.();
  });

  function announce(from: number, to: number, action: "move" | "drop" | "cancel") {
    if (!live.current) return;
    const name = getLabel(items[from]);
    const verb = ko
      ? { move: "이동 중", drop: "이동 완료", cancel: "취소" }
      : { move: "Moving", drop: "Dropped", cancel: "Cancelled" };
    live.current.textContent = ko
      ? name + " " + verb[action] + ". " + items.length + "개 중 " + (to + 1) + "번째."
      : verb[action] + " " + name + ". Position " + (to + 1) + " of " + items.length + ".";
  }

  function lift(handle: HTMLButtonElement, index: number) {
    handle.focus({ preventScroll: true });
    session.current = measureReorder(handle, index, items.length, axis, instant, (next) =>
      announce(index, next, "move"),
    );
    announce(index, index, "move");
    setActive(index);
  }

  function finish(commit: boolean, restoreFocus = true) {
    // Releasing capture can still synthesize a click after Escape or blur.
    if (pointer.current) suppressClick.current = !commit || Boolean(session.current);
    releasePointer();
    const current = session.current;
    if (!current) return;
    session.current = null;
    const { from, to } = current;
    if (restoreFocus) afterCommit.current = current.settle();
    else current.dispose();
    setActive(null);
    announce(from, commit ? to : from, commit ? "drop" : "cancel");
    if (commit && from !== to)
      onReorder(moveItem(items, from, to), { item: items[from], from, to });
  }

  useBrowserLayout(() => {
    if (activeIndex === null) return;
    const cancel = () => finish(false, false);
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, [activeIndex]);

  function toggle(handle: HTMLButtonElement, index: number) {
    const current = session.current;
    if (!current) return lift(handle, index);
    if (index !== current.from) current.move(index);
    finish(true);
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.defaultPrevented || blocked[index]) return;
    const current = session.current;
    const { key } = event;
    if (key === "Escape" && (current || pointer.current)) {
      event.preventDefault();
      event.stopPropagation();
      finish(false);
      return;
    }
    if (pointer.current) return;
    if (key === " " || key === "Enter") {
      event.preventDefault();
      if (!event.repeat) toggle(event.currentTarget, index);
      return;
    }
    if (!current) return;
    const previous = axis === "y" ? "ArrowUp" : current.reverse ? "ArrowRight" : "ArrowLeft";
    const next = axis === "y" ? "ArrowDown" : current.reverse ? "ArrowLeft" : "ArrowRight";
    const target =
      key === "Home"
        ? 0
        : key === "End"
          ? items.length - 1
          : key === previous
            ? current.to - 1
            : key === next
              ? current.to + 1
              : null;
    if (target !== null) {
      event.preventDefault();
      current.move(target);
    }
  }

  const point = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.currentTarget.disabled ||
      pointer.current ||
      event.defaultPrevented ||
      event.button !== 0 ||
      !event.isPrimary
    )
      return;
    suppressClick.current = false;
    if (session.current) {
      // Keep focus on the lifted handle until the second tap picks a destination.
      event.preventDefault();
      return;
    }
    pointer.current = {
      start: point(event),
      capture: captureDrag(event.currentTarget, event, axis, () => finish(false)),
    };
  }
  function pointerMove(event: PointerEvent<HTMLButtonElement>, index: number) {
    const pending = pointer.current;
    if (!pending || pending.capture.id !== event.pointerId) return;
    if (!session.current) {
      if (Math.abs(point(event) - pending.start) < DRAG_THRESHOLD) return;
      lift(event.currentTarget, index);
    }
    session.current?.drag(pending.start, point(event));
  }
  function pointerEnd(event: PointerEvent<HTMLButtonElement>) {
    const pending = pointer.current;
    if (!pending || pending.capture.id !== event.pointerId) return;
    const commit = event.type === "pointerup";
    if (session.current && commit) {
      session.current.drag(pending.start, point(event));
      session.current.paint();
    }
    finish(commit);
  }

  function getHandleProps(index: number) {
    const name = getLabel(items[index]);
    return {
      type: "button" as const,
      "data-srrr-handle": "",
      "data-vf-no-drag": "",
      "aria-label": ko ? name + " 순서 변경" : "Reorder " + name,
      "aria-describedby": helpId,
      "aria-pressed": activeIndex === index,
      disabled: blocked[index],
      style: {
        ...controlStyle,
        touchAction: axis === "y" ? "pan-x pinch-zoom" : "pan-y pinch-zoom",
        userSelect: "none",
        cursor: blocked[index] ? "default" : activeIndex === index ? "grabbing" : "grab",
      } as CSSProperties,
      onPointerDown: pointerDown,
      onPointerMove: (event: PointerEvent<HTMLButtonElement>) => pointerMove(event, index),
      onPointerUp: pointerEnd,
      onPointerCancel: pointerEnd,
      onLostPointerCapture: pointerEnd,
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => keyDown(event, index),
      onClick(event: MouseEvent<HTMLButtonElement>) {
        if (suppressClick.current && event.detail > 0) {
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        if (!event.defaultPrevented && !blocked[index]) toggle(event.currentTarget, index);
      },
      onBlur() {
        if (session.current || pointer.current) finish(false, false);
      },
    };
  }

  return {
    activeIndex,
    getItemProps: (index: number) => ({ "data-srrr-item": keys[index] }),
    getHandleProps,
    cancel: () => finish(false),
    accessibility: (
      <span style={hidden}>
        <span id={helpId}>
          {ko
            ? "끌거나 손잡이를 두 번 선택해 위치를 바꿉니다. 스페이스나 Enter로 잡고 방향키, Home, End로 이동한 뒤 다시 눌러 놓습니다. Esc로 취소합니다."
            : "Drag, or tap a handle and then a destination. Press Space or Enter to lift and drop. Use arrow keys, Home or End to move. Escape cancels."}
        </span>
        <span ref={live} role="status" aria-live="polite" aria-atomic="true" />
      </span>
    ),
  };
}

export type ReorderListProps<T> = ReorderOptions<T> & {
  label: string;
  className?: string;
  theme?: SurfaceTheme;
  style?: CSSProperties;
  children?: (item: T, index: number) => ReactNode;
  handle?: ReactNode;
};

export function ReorderList<T>({
  label,
  className,
  theme,
  style,
  children,
  handle,
  ...options
}: ReorderListProps<T>) {
  const { accessibility, getItemProps, getHandleProps } = useReorder(options);
  return (
    <>
      <ol
        aria-label={label}
        className={className}
        style={{
          listStyle: "none",
          margin: 0,
          ...surfaceStyle(theme),
          padding: theme?.padding ?? 0,
          ...(options.axis === "x" && { display: "flex" }),
          ...style,
        }}
      >
        {options.items.map((item, index) => {
          const props = getHandleProps(index);
          return (
            <li
              key={options.getKey(item)}
              {...getItemProps(index)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              {children ? children(item, index) : options.getLabel(item)}
              <button
                {...props}
                style={{
                  border: 0,
                  background: "transparent",
                  color: theme?.accent ?? "inherit",
                  padding: 0,
                  minWidth: 44,
                  minHeight: 44,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  ...props.style,
                }}
              >
                {handle ?? (
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                  >
                    <path
                      d="M3 6.5H17M3 10H17M3 13.5H17"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      {accessibility}
    </>
  );
}
