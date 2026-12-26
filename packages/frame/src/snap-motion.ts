import { useRef, type HTMLAttributes } from "react";
import type { MotionValue } from "motion";
import { useBrowserLayout } from "./browser.js";
import { useSpringController, type NativeMotionOptions } from "./controller.js";
import {
  gestureSettings,
  pixelStops,
  stretchLimit,
  type GestureSettings,
} from "./physics.js";
import { useDragSurface, type DragProps } from "./pointer.js";
import { sliderProps, useStops, type SnapOptions } from "./stops.js";

export type SnapMotionOptions = SnapOptions &
  Omit<NativeMotionOptions, "onRest"> & {
    /** Ascending pixel positions, including negative offsets or zero. */
    snapPoints: readonly number[];
    axis?: "x" | "y";
    /** Make leftward or upward movement increase the value. */
    reverse?: boolean;
    gesture?: Pick<GestureSettings, "projection" | "snapMode">;
    /** Maximum stretch beyond either endpoint in pixels. Zero clamps. */
    rubberBand?: number;
    disabled?: boolean;
  };

export type SnapMotionControls = {
  value: MotionValue<number>;
  snapIndex: number;
  snapTo: (index: number) => void;
  dragProps: DragProps;
  sliderProps: HTMLAttributes<HTMLElement>;
};

/** A draggable pixel value. Layout, styling and semantics belong to the caller. */
export function useSnapMotion(options: SnapMotionOptions): SnapMotionControls {
  const { axis = "x", reverse = false, disabled = false } = options;
  const rubberBand = stretchLimit(options.rubberBand);
  const stops = pixelStops(options.snapPoints);
  const snap = useStops(options, stops.length, !disabled);
  const target = stops[snap.index];
  const latest = useRef(snap);
  useBrowserLayout(() => {
    latest.current = snap;
  });
  const { value, start, stop, jump, instant } = useSpringController(target, options);
  const key = stops.join(",");
  const previous = useRef({ key, index: snap.index });
  useBrowserLayout(() => {
    const snap = latest.current;
    // Same selection, new layout. A resized carousel should stay centered
    // without drifting in from a stale pixel offset.
    const resized = previous.current.key !== key && previous.current.index === snap.index;
    previous.current = { key, index: snap.index };
    if (resized) {
      jump(target);
      snap.complete();
      return;
    }
    start(target, {
      pixels: true,
      velocity: snap.velocity(snap.index),
      onComplete: () => latest.current.complete(),
    });
  }, [axis, reverse, key, target, snap.index, disabled, start, jump]);

  const dragProps = useDragSurface(axis, !disabled, {
    progress: value,
    distance: reverse ? 1 : -1,
    stops,
    index: snap.index,
    dismissible: false,
    gesture: gestureSettings(options.gesture),
    rubberBand: instant ? 0 : rubberBand,
    start: stop,
    release(next, velocity) {
      snap.remember(next, velocity);
      start(target, { velocity, pixels: true, onComplete: () => latest.current.complete() });
      snap.snapTo(next);
    },
  });

  return {
    value,
    snapIndex: snap.index,
    snapTo: snap.snapTo,
    dragProps,
    sliderProps: {
      ...sliderProps(axis, stops.length, snap.index, snap.snapTo),
      ...(disabled && { tabIndex: -1, "aria-disabled": true }),
    },
  };
}
