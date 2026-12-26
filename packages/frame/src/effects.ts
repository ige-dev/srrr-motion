import { clamp, finite } from "./physics.js";

/** Both boxes use the same coordinate space, in CSS pixels. */
export type HeroBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
};
export type FadeEffect = { fromOpacity?: number };
export type FadeUpEffect = FadeEffect & { distance?: number };
export type ZoomEffect = FadeEffect & { fromScale?: number };

function checkBox(box: HeroBox) {
  if (finite(box.width) <= 0 || finite(box.height) <= 0 || finite(box.radius ?? 0) < 0)
    throw new RangeError("Hero boxes need positive dimensions and non-negative radii.");
  finite(box.x);
  finite(box.y);
}

/** Fit the destination over the source, then release it into its final layout. */
export function heroStyle(from: HeroBox, to: HeroBox, progress: number) {
  checkBox(from);
  checkBox(to);
  const remaining = 1 - clamp(progress, 0, 1);
  const x = (from.x - to.x) * remaining;
  const y = (from.y - to.y) * remaining;
  const sx = 1 + (from.width / to.width - 1) * remaining;
  const sy = 1 + (from.height / to.height - 1) * remaining;
  const radius = (to.radius ?? 0) * (1 - remaining) + (from.radius ?? 0) * remaining;
  // Counter-scale each axis to keep circular corners round during an aspect change.
  return {
    transformOrigin: "0 0",
    transform: `translate3d(${x}px, ${y}px, 0) scale(${sx}, ${sy})`,
    borderRadius: `${radius / sx}px / ${radius / sy}px`,
  };
}

export function fadeStyle(progress: number, { fromOpacity = 0 }: FadeEffect = {}) {
  if (finite(fromOpacity) < 0 || fromOpacity > 1)
    throw new RangeError("fromOpacity must be between 0 and 1.");
  return { opacity: clamp(fromOpacity + (1 - fromOpacity) * finite(progress), 0, 1) };
}

export function fadeUpStyle(progress: number, options: FadeUpEffect = {}) {
  const offset = finite(options.distance ?? 20) * (1 - progress);
  return { ...fadeStyle(progress, options), transform: `translate3d(0, ${offset}px, 0)` };
}

export function zoomUpDownStyle(progress: number, options: ZoomEffect = {}) {
  const from = finite(options.fromScale ?? 0.92);
  if (from <= 0) throw new RangeError("fromScale must be positive.");
  const scale = Math.max(0, from + (1 - from) * progress);
  return { ...fadeStyle(progress, options), transform: `scale(${scale})` };
}
