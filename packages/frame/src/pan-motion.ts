import type { MotionValue } from "motion";
import { createInertia } from "./trajectory.js";
import { useBrowserLayout } from "./browser.js";
import { useSpringController, type NativeMotionOptions } from "./controller.js";
import { clamp, finite, pixelStops, stretchLimit } from "./physics.js";
import { useDragSurface, type DragProps } from "./pointer.js";

export type PanMotionOptions = NativeMotionOptions & {
  /** Resting bounds in CSS pixels. */
  min: number;
  max: number;
  initial?: number;
  axis?: "x" | "y";
  reverse?: boolean;
  /** Decay time in milliseconds. Zero turns off coasting. */
  timeConstant?: number;
  rubberBand?: number;
  disabled?: boolean;
};

export type PanMotionControls = {
  value: MotionValue<number>;
  dragProps: DragProps;
  start: (position: number) => void;
  jump: (position: number) => void;
  fling: (velocity: number) => void;
  stop: () => void;
};

/** A free pixel offset for timelines, photo strips and other custom surfaces. */
export function usePanMotion(options: PanMotionOptions): PanMotionControls {
  const {
    min,
    max,
    initial = 0,
    axis = "x",
    reverse = false,
    timeConstant = 280,
    disabled = false,
  } = options;
  const stops = pixelStops([min, max]);
  const rubberBand = stretchLimit(options.rubberBand);
  if (!Number.isFinite(timeConstant) || timeConstant < 0)
    throw new RangeError("timeConstant must be a non-negative duration in milliseconds.");

  const bounded = (position: number) => clamp(finite(position), min, max);
  const { value, start, jump, stop, instant } = useSpringController(
    bounded(initial),
    options,
  );

  // A resized surface or a disabled control supersedes a drag and its momentum.
  useBrowserLayout(() => {
    jump(clamp(value.get(), min, max));
  }, [axis, reverse, min, max, disabled, jump, value]);

  function release(position: number, velocity: number) {
    const edge = bounded(position);
    if (
      position !== edge ||
      position !== value.get() ||
      instant ||
      !timeConstant ||
      !velocity
    ) {
      start(edge, { pixels: true, velocity: 0 });
      return;
    }

    const decay = createInertia({ from: position, velocity, min, max, timeConstant });
    start(decay.target, {
      pixels: true,
      velocity: decay.target === position ? 0 : velocity,
      decay,
    });
  }

  const dragProps = useDragSurface(axis, !disabled, {
    progress: value,
    distance: reverse ? 1 : -1,
    stops,
    dismissible: false,
    free: true,
    rubberBand: instant ? 0 : rubberBand,
    start: stop,
    release,
  });
  return {
    value,
    dragProps,
    stop,
    start(position) {
      if (!disabled) start(bounded(position), { pixels: true });
    },
    jump(position) {
      if (!disabled) jump(bounded(position));
    },
    fling(velocity) {
      if (!disabled) release(value.get(), finite(velocity));
    },
  };
}
