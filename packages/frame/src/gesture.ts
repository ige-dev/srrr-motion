import {
  clamp,
  finite,
  pixelStops,
  snapStops,
  stretchLimit,
  gestureSettings,
  nearestStop,
  releaseTarget,
  resistedPosition,
  type GestureSettings,
} from "./physics.js";
import { createVelocityTracker } from "./velocity.js";

export const interactive =
  'a, input, button, select, textarea, label, [role="button"], [role="slider"], [contenteditable], [data-vf-no-drag]';

export const DRAG_THRESHOLD = 4;

export function captureDrag(
  owner: HTMLElement,
  event: Pick<
    PointerEvent,
    "pointerId" | "pointerType" | "clientX" | "clientY" | "preventDefault"
  >,
  axis: "x" | "y",
  cancel: (time: number) => void,
) {
  const { pointerId, pointerType, clientX, clientY } = event;
  owner.setPointerCapture(pointerId);

  // A mouse can be released over browser chrome without sending pointerup.
  // Cancel on loss of focus or the first event that proves the press is over.
  function blur(event: Event) {
    cancel(event.timeStamp);
  }
  function recover(event: PointerEvent) {
    if (event.pointerId === pointerId && (event.type === "pointerdown" || !event.buttons))
      cancel(event.timeStamp);
  }
  window.addEventListener("blur", blur);
  if (pointerType === "mouse") {
    window.addEventListener("pointermove", recover, true);
    window.addEventListener("pointerdown", recover, true);
  }

  // A browser fling can consume the very next tap even on a custom track.
  // Claim just the active drag axis, leaving page scroll and pinch zoom alone.
  function preventFling(move: TouchEvent) {
    if (!move.cancelable || move.touches.length !== 1) return;
    const dx = Math.abs(move.touches[0].clientX - clientX);
    const dy = Math.abs(move.touches[0].clientY - clientY);
    const along = axis === "x" ? dx : dy;
    const across = axis === "x" ? dy : dx;
    if (along >= DRAG_THRESHOLD && along > across) move.preventDefault();
  }

  if (pointerType === "touch") {
    owner.addEventListener("touchmove", preventFling, { passive: false });
  } else if (pointerType === "mouse") {
    // Keep WebKit from extending a text selection outside a moving grip.
    event.preventDefault();
    if (owner.tabIndex >= 0) owner.focus({ preventScroll: true });
  }

  return {
    id: pointerId,
    release() {
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointermove", recover, true);
      window.removeEventListener("pointerdown", recover, true);
      if (pointerType === "touch") owner.removeEventListener("touchmove", preventFling);
      if (owner.hasPointerCapture(pointerId)) owner.releasePointerCapture(pointerId);
    },
  };
}

export type Gesture = {
  progress: { get(): number; set(value: number): void };
  /** Signed pixels per unit. Positive values increase when dragging up or left. */
  distance: number;
  stops: readonly number[];
  index?: number;
  dismissible: boolean;
  gesture?: GestureSettings;
  /** Pixel-based controls can overscroll by a bounded amount. */
  rubberBand?: number;
  /** Free panning reports a pixel position on release instead of a stop index. */
  free?: boolean;
  start: () => void;
  release: (target: number, velocity: number) => void;
};

// Pointer and touch inputs share the same threshold, velocity filter and release rules.
export function beginGesture(origin: number, time: number, options: Gesture) {
  const { progress, distance, stops, dismissible, rubberBand } = options;
  if (!finite(distance)) throw new RangeError("Drag distance cannot be zero.");
  if (rubberBand === undefined) snapStops(stops);
  else {
    pixelStops(stops);
    stretchLimit(rubberBand);
  }
  const settings = gestureSettings(options.gesture);
  let initial = finite(progress.get());
  const index = options.index ?? nearestStop(initial, stops);
  if (!Number.isInteger(index) || index < 0 || index >= stops.length)
    throw new RangeError("Gesture index must refer to an existing stop.");
  const adjacent = settings.snapMode === "adjacent";
  // The visible range and the release target agree. A one-step gesture
  // cannot expose a third card and then spring two stops back.
  const first = adjacent ? stops[Math.max(0, index - 1)] : stops[0];
  const last = adjacent
    ? stops[Math.min(stops.length - 1, index + 1)]
    : stops[stops.length - 1];
  const minimum = dismissible && (!adjacent || index === 0) ? 0 : first;
  const range = rubberBand === undefined ? 1 : last - first;
  const tracker = createVelocityTracker(origin, time);
  let finished = false;
  let moving = false;
  let lastPosition = origin;
  if (options.free) options.start();

  function move(position: number, now: number) {
    if (finished) return;
    const delta = origin - finite(position);
    if (!moving) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return;
      initial = finite(progress.get());
      moving = true;
      if (!options.free) options.start();
    }
    lastPosition = position;
    tracker.update(position, now);
    const raw = initial + delta / distance;
    if (rubberBand !== undefined) {
      progress.set(resistedPosition(raw, first, last, rubberBand));
      return;
    }
    const pull = raw < minimum ? minimum + (raw - minimum) * 0.12 : raw;
    progress.set(clamp(pull, adjacent ? minimum : 0, last));
  }

  function finish(now: number, cancelled = false, endPosition?: number) {
    if (finished) return false;
    // A fast release may arrive before the next coalesced pointermove.
    // Repeating a stationary sample here would erase the flick velocity.
    if (!cancelled && endPosition !== undefined && endPosition !== lastPosition)
      move(endPosition, now);
    finished = true;
    if (!moving) {
      if (options.free && (initial < first || initial > last)) options.release(initial, 0);
      return false;
    }
    moving = false;
    const position = finite(progress.get());
    // Do not carry outward speed past a hard edge or a stretched endpoint.
    const measured = tracker.read(now);
    const speed = measured === 0 ? 0 : -measured / distance;
    const atEdge = (position <= minimum && speed < 0) || (position >= last && speed > 0);
    const velocity =
      cancelled || ((rubberBand !== undefined || adjacent) && atEdge)
        ? 0
        : clamp(speed, -4 * range, 4 * range);
    if (options.free) {
      options.release(cancelled ? initial : position, velocity);
      return true;
    }
    const target = cancelled
      ? index
      : releaseTarget(position, velocity, stops, dismissible, settings, index, range);
    options.release(target, velocity);
    return true;
  }

  return {
    move,
    finish,
    get moving() {
      return moving;
    },
  };
}
