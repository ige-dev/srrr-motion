import type { MotionValue } from "motion";
import { beginGesture, captureDrag, DRAG_THRESHOLD, interactive } from "./gesture.js";
import { clamp, type GestureSettings } from "./physics.js";
import { sheetFraction } from "./keyboard.js";

type DragOptions = {
  panel: HTMLElement;
  placement: "bottom" | "left" | "right";
  progress: MotionValue<number>;
  stops: readonly number[];
  currentIndex: () => number;
  scrollBehavior: "content-first" | "expand-first";
  settings: () => Required<GestureSettings>;
  dismissible: boolean;
  travel: () => { pixels: number; first: number };
  start: () => void;
  release: (index: number, velocity: number) => void;
};

// A sheet should never steal a downward swipe from a list that can still
// scroll toward its first item. Read once on touch start, not on every move.
export function atScrollStart(target: Element, body: HTMLElement) {
  for (let node: Element | null = target; node; node = node.parentElement) {
    if (node.scrollTop > 0) return false;
    if (node === body) return (body.parentElement?.scrollTop ?? 0) <= 0;
  }
  return false;
}

export function bindDrag({
  panel,
  placement,
  progress,
  stops,
  currentIndex,
  scrollBehavior,
  settings,
  dismissible,
  travel,
  start,
  release,
}: DragOptions) {
  const vertical = placement === "bottom";
  const direction = placement === "left" ? -1 : 1;
  const coordinate = (point: PointerEvent | Touch) =>
    vertical ? point.clientY : point.clientX;
  let pointer: ReturnType<typeof captureDrag> | null = null;
  let pulling = false;
  let origin = 0;
  let index = 0;
  let length = 1;
  let positions = stops;
  let position: Pick<MotionValue<number>, "get" | "set"> = progress;
  let gesture: ReturnType<typeof beginGesture> | undefined;
  let blockClick = false;

  function begin(point: PointerEvent | Touch, now: number) {
    origin = coordinate(point);
    const selected = currentIndex();
    const { pixels, first } = travel();
    length = Math.max(1, pixels);
    // Drag in the fitted sheet's physical coordinates. Swapping the minimum
    // fractions maps back to the public MotionValue without changing snap IDs.
    const minimum = stops[0];
    const merged = first >= 1 && minimum < 1;
    const project = (p: number) => sheetFraction(p, minimum, first);
    positions = merged ? [1] : first === minimum ? stops : stops.map(project);
    position =
      first === minimum
        ? progress
        : {
            get: () => project(clamp(progress.get(), 0, 1)),
            set: (p) => progress.set(sheetFraction(p, first, minimum)),
          };
    index = merged ? 0 : selected;
    blockClick = false;
    gesture = beginGesture(origin, now, {
      progress: position,
      distance: length * direction,
      stops: positions,
      index,
      gesture: settings(),
      dismissible,
      start,
      release(next, speed) {
        const rate =
          first === minimum
            ? 1
            : position.get() <= first
              ? minimum / first
              : (1 - minimum) / (1 - first);
        release(merged && next >= 0 ? selected : next, clamp(speed * rate, -4, 4));
      },
    });
  }

  function finish(time: number, cancelled: boolean, endPosition?: number) {
    blockClick = Boolean(gesture?.finish(time, cancelled, endPosition));
    gesture = undefined;
  }

  function pointerDown(event: PointerEvent) {
    blockClick = false;
    if (
      pulling ||
      pointer !== null ||
      !event.isPrimary ||
      event.button !== 0 ||
      event.defaultPrevented ||
      !(event.target instanceof Element)
    )
      return;
    const handle = event.target.closest<HTMLElement>("[data-vf-grip]");
    if (!handle || handle.closest("[data-vf-panel]") !== panel) return;
    if (!handle.hasAttribute("data-vf-handle") && event.target.closest(interactive)) return;
    pointer = captureDrag(handle, event, vertical ? "y" : "x", (time) =>
      releasePointer(time, true),
    );
    begin(event, event.timeStamp);
  }
  function pointerMove(event: PointerEvent) {
    if (pointer?.id === event.pointerId) gesture?.move(coordinate(event), event.timeStamp);
  }
  function pointerEnd(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    releasePointer(event.timeStamp, event.type !== "pointerup", coordinate(event));
  }
  function releasePointer(time: number, cancelled: boolean, endPosition?: number) {
    const capture = pointer;
    pointer = null;
    capture?.release();
    finish(time, cancelled, endPosition);
  }
  function click(event: MouseEvent) {
    if (blockClick && event.detail > 0) {
      blockClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }

  // Start a sheet gesture only at the body’s top edge. An upward swipe is
  // native unless the caller opted into expanding a partial sheet first.
  const body = panel.querySelector<HTMLElement>(":scope > [data-vf-stack] > [data-vf-body]")!;
  let startX = 0;
  let handoff: number | null = null;
  let transferred = 0;
  function canExpand(target: EventTarget | null) {
    if (scrollBehavior !== "expand-first" || index === positions.length - 1) return false;
    // An independent inner list always keeps its own scrolling gestures.
    for (
      let node = target instanceof Element ? target : null;
      node && node !== body;
      node = node.parentElement
    ) {
      if (
        node.scrollHeight > node.clientHeight &&
        /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
      )
        return false;
    }
    return true;
  }
  function touchStart(event: TouchEvent) {
    if (pulling && event.touches.length > 1) {
      pulling = false;
      if (handoff !== null) body.scrollTop = 0;
      finish(event.timeStamp, true);
      return;
    }
    pulling =
      pointer === null &&
      event.touches.length === 1 &&
      event.target instanceof Element &&
      event.target.closest("[data-vf-panel]") === panel &&
      !event.target.closest(interactive) &&
      atScrollStart(event.target, body);
    if (!pulling) return;
    handoff = null;
    transferred = 0;
    startX = event.touches[0].clientX;
    begin(event.touches[0], event.timeStamp);
  }
  function touchMove(event: TouchEvent) {
    if (!pulling || !event.cancelable || event.touches.length !== 1) return;
    const touch = event.touches[0];
    if (!gesture?.moving) {
      const up = origin - touch.clientY;
      const expand = canExpand(event.target);
      if (Math.abs(touch.clientX - startX) > Math.abs(up) || (up > 0 && !expand)) {
        pulling = false;
        return;
      }
      if (
        expand &&
        Math.abs(up) >= DRAG_THRESHOLD &&
        (settings().snapMode !== "adjacent" || index === positions.length - 2)
      ) {
        handoff = origin - (1 - position.get()) * length;
      }
    }
    event.preventDefault();
    // The list owns movement beyond the last stop in both directions.
    // Excluding that distance from the velocity filter prevents a quick
    // reversal inside a scrolled list from collapsing the sheet.
    const excess = handoff === null ? 0 : Math.max(0, handoff - touch.clientY);
    gesture?.move(touch.clientY + excess, event.timeStamp);
    if (excess !== transferred) {
      body.scrollTop = excess;
      transferred = excess;
    }
  }
  function touchEnd(event: TouchEvent) {
    if (pulling && event.type === "touchcancel" && handoff !== null) body.scrollTop = 0;
    if (pulling) {
      const cancelled = event.type === "touchcancel";
      const last = cancelled ? undefined : event.changedTouches?.[0];
      const end =
        gesture?.moving && last ? Math.max(last.clientY, handoff ?? last.clientY) : undefined;
      finish(event.timeStamp, cancelled, end);
    }
    pulling = false;
  }

  const controller = new AbortController();
  const { signal } = controller;
  panel.addEventListener("pointerdown", pointerDown, { signal });
  panel.addEventListener("pointermove", pointerMove, { signal });
  panel.addEventListener("pointerup", pointerEnd, { signal });
  panel.addEventListener("pointercancel", pointerEnd, { signal });
  panel.addEventListener("lostpointercapture", pointerEnd, { signal });
  panel.addEventListener("click", click, { signal, capture: true });
  if (vertical) {
    body.addEventListener("touchstart", touchStart, { signal, passive: true });
    body.addEventListener("touchmove", touchMove, { signal, passive: false });
    body.addEventListener("touchend", touchEnd, { signal });
    body.addEventListener("touchcancel", touchEnd, { signal });
  }
  return () => {
    controller.abort();
    pointer?.release();
  };
}
