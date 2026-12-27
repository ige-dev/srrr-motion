import { clamp, finite } from "./physics.js";

export type KeyboardBehavior = "auto" | "expand" | "resize" | "none";

export type KeyboardViewport = {
  /** Layout viewport dimensions in CSS pixels. */
  width: number;
  height: number;
  /** The display width in CSS pixels helps identify a docked keyboard beside a cutout. */
  screenWidth?: number;
  /** Pass with visual.pageTop to reject stale offsets during a keyboard transition. */
  scrollY?: number;
  visual?: {
    width: number;
    height: number;
    offsetLeft?: number;
    offsetTop?: number;
    pageTop?: number;
    scale?: number;
  } | null;
  keyboard?: { x: number; y: number; width: number; height: number } | null;
};

/** Intersect the visible window and keyboard geometry. Never subtract a keyboard twice. */
export function resolveKeyboardViewport({
  width,
  height,
  screenWidth,
  scrollY,
  visual,
  keyboard,
}: KeyboardViewport) {
  if (finite(width) <= 0 || finite(height) <= 0 || finite(screenWidth ?? width) <= 0)
    throw new RangeError("Use a positive viewport size.");
  const scale = finite(visual?.scale ?? 1);
  if (scale <= 0) throw new RangeError("Use a positive zoom scale.");
  // Keep pinch zoom and native panning available. Zoom alone never raises a sheet.
  const zoomOnly =
    scale > 1.01 && visual && visual.height * scale >= height - 1 && !keyboard?.height;
  if (visual && (finite(visual.width) < 0 || finite(visual.height) < 0))
    throw new RangeError("Visual dimensions cannot be negative.");
  const w = clamp(zoomOnly ? width : (visual?.width ?? width), 0, width);
  const h = clamp(zoomOnly ? height : (visual?.height ?? height), 0, height);
  const left = zoomOnly ? 0 : clamp(visual?.offsetLeft ?? 0, 0, width - w);
  let top = zoomOnly ? 0 : clamp(visual?.offsetTop ?? 0, 0, height - h);
  // A fixed panel moves with the layout viewport. During focus a stale
  // offsetTop can survive a page scroll correction for a frame or longer.
  // Only follow the part of that pan also visible in document coordinates.
  if (top > 0 && scale === 1 && visual?.pageTop != null && scrollY != null) {
    const pan = Math.max(0, finite(visual.pageTop) - finite(scrollY));
    if (top - pan > 1) top = pan;
  }
  let bottom = top + h;
  if (keyboard) {
    const { x, y, width: kw, height: kh } = keyboard;
    if (finite(kw) < 0 || finite(kh) < 0)
      throw new RangeError("Keyboard dimensions cannot be negative.");
    // Some Android overlays report the right size but a window-relative origin
    // (crbug.com/493416495). A docked keyboard spans the layout, except for a
    // possible left cutout in landscape. Anchor its height to the layout once,
    // then intersect with the visual viewport even if it has already shrunk.
    const docked =
      screenWidth != null &&
      scale === 1 &&
      Math.abs(x + kw - width) <= 1 &&
      (Math.abs(x) <= 1 || (x > 0 && x < kw && Math.abs(width + x - screenWidth) <= 1));
    const origin = docked && y >= 0 && y + kh < height - 1 ? height - kh : y;
    const start = clamp(origin, top, bottom);
    const end = clamp(origin + kh, top, bottom);
    // A floating keyboard may leave more usable space below than above.
    if (kw && finite(x) < left + w && x + kw > left && end > start) {
      if (start - top >= bottom - end) bottom = start;
      else top = end;
    }
  }
  return { top, left, width: w, height: bottom - top };
}

/** Map the resting range onto the usable space, without changing the selected stop. */
export function fitSheet(
  behavior: KeyboardBehavior,
  available: number,
  before: number,
  minimum: number,
  largest: number,
  required: number,
) {
  const basis = behavior === "resize" ? available : before;
  const floor = Math.min(available, required);
  // A browser can report dozens of positions while the keyboard slides. Follow
  // those frames instead of jumping to the expanded stop on the first pixel.
  const expansion =
    behavior === "expand"
      ? clamp((before - available) / Math.max(1, Math.min(160, before * 0.2)), 0, 1)
      : 0;
  const extend = (fraction: number) => {
    const normal = clamp(fraction * basis, floor, available);
    return normal + (available - normal) * expansion;
  };
  const height = extend(largest);
  const first = extend(minimum * largest);
  return { height, first: first / height };
}

// The first segment still reaches zero on dismissal. Intermediate stops interpolate
// through the remaining space, so moving a handle never creates a discontinuity.
export function sheetFraction(progress: number, minimum: number, first: number) {
  if (first === minimum) return progress;
  if (progress <= minimum) return (progress * first) / minimum;
  return first + ((progress - minimum) / (1 - minimum)) * (1 - first);
}
