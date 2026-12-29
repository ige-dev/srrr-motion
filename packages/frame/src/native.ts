"use client";

import {
  useCallback,
  useRef,
  useState,
  type PointerEvent,
  type MouseEvent,
  type SyntheticEvent,
  type ComponentPropsWithRef,
} from "react";
import type { MotionValue } from "motion";
import {
  hideDialogBackdrop,
  mountDialog,
  refreshNotices,
  useBrowserLayout,
} from "./browser.js";
import { useSpringController, type NativeMotionOptions } from "./controller.js";
import { finite, gestureSettings, snapStops } from "./physics.js";
import { useDragSurface, type DragProps } from "./pointer.js";
import { useStops, type SnapOptions } from "./stops.js";
import type { MotionProfile } from "./tuning.js";
import type { InitialFocus } from "./types.js";
import type { KeyboardBehavior } from "./keyboard.js";
import { useFrameExit } from "./navigation.js";
import { followKeyboard } from "./keyboard-browser.js";
export type { KeyboardBehavior } from "./keyboard.js";
export { useHero, type HeroOptions, type HeroControls } from "./hero.js";
export {
  useFade,
  useFadeUp,
  useZoomUpDown,
  useZoom,
  type TransitionControls,
  type TransitionOptions,
  type FadeOptions,
  type FadeUpOptions,
  type ZoomUpDownOptions,
} from "./transitions.js";

export {
  useNativeMotion,
  type NativeMotionControls,
  type NativeMotionOptions,
  type MotionTarget,
  type MotionStep,
} from "./controller.js";
export {
  useSnapMotion,
  type SnapMotionOptions,
  type SnapMotionControls,
} from "./snap-motion.js";
export { usePullToRefresh, type RefreshOptions, type RefreshState } from "./refresh.js";
export { useReorder, type ReorderOptions, type ReorderChange } from "./reorder.js";
export { usePanMotion, type PanMotionOptions, type PanMotionControls } from "./pan-motion.js";
export type { Spring, GestureSettings } from "./physics.js";
export type { MotionProfile } from "./tuning.js";

export type MotionFrameControls = {
  present: boolean;
  progress: MotionValue<number>;
  snapIndex: number;
  snapTo: (index: number) => void;
  dialogProps: Pick<
    ComponentPropsWithRef<"dialog">,
    "ref" | "onCancel" | "onSubmit" | "onPointerDownCapture" | "onClick"
  >;
  dragProps: DragProps;
  closeThen: (run: () => void) => void;
};

export type MotionFrameOptions = Omit<NativeMotionOptions, "onRest"> &
  MotionProfile &
  SnapOptions & {
    open: boolean;
    keyboardBehavior?: KeyboardBehavior;
    initialFocus?: InitialFocus;
    dismissible?: boolean;
    closeOnNavigate?: boolean;
    onDismiss?: (reason: "escape" | "drag" | "close") => void;
    /** Opt in to clicks that begin and end on the native dialog background. */
    onBackdropClick?: () => void;
    axis?: "x" | "y";
    /** Positive closes down/right. Negative closes up/left. */
    distance?: number;
    onAfterOpen?: () => void;
    onAfterClose?: () => void;
  };

/** Own the markup. Snap points are normalized to the largest open position. */
export function useMotionFrame(options: MotionFrameOptions): MotionFrameControls {
  const { open, axis = "y", distance = 240, dismissible = true } = options;
  if (finite(distance) === 0) throw new RangeError("Drag distance cannot be zero.");
  const stops = snapStops(options.snapPoints ?? [1]);
  const snap = useStops(options, stops.length, open);
  const target = stops[snap.index];
  const latest = useRef({ options, snap });
  useBrowserLayout(() => {
    latest.current = { options, snap };
  });
  const { value: progress, start, stop } = useSpringController(0, options, open);
  const [retained, setRetained] = useState(open);
  const present = open || retained;
  const dialog = useRef<HTMLDialogElement>(null);
  const entered = useRef(false);
  const mounted = useRef(false);
  const backdropPress = useRef(false);
  const canDismiss = dismissible && Boolean(options.onDismiss);
  const draggable = open && (canDismiss || stops.length > 1);
  const stopKey = stops.join(",");

  const afterEnter = useCallback(() => {
    const { options, snap } = latest.current;
    if (!options.open) return;
    if (!entered.current) {
      entered.current = true;
      options.onAfterOpen?.();
    }
    refreshNotices();
    snap.complete();
  }, []);

  useBrowserLayout(() => {
    if (present && dialog.current)
      return mountDialog(dialog.current, latest.current.options.initialFocus);
  }, [present]);
  useBrowserLayout(() => {
    if (present && dialog.current)
      return followKeyboard(dialog.current, options.keyboardBehavior ?? "auto");
  }, [present, options.keyboardBehavior]);
  useBrowserLayout(() => {
    if (!open && present && dialog.current) return hideDialogBackdrop(dialog.current);
  }, [open, present]);

  useBrowserLayout(() => {
    const { options, snap } = latest.current;
    backdropPress.current = false;
    if (open) {
      const spring = mounted.current && entered.current ? options.snapSpring : undefined;
      mounted.current = true;
      setRetained(true);
      start(target, { spring, velocity: snap.velocity(snap.index), onComplete: afterEnter });
    } else if (mounted.current) {
      entered.current = false;
      start(0, {
        spring: options.exitSpring,
        velocity: snap.velocity(-1),
        onComplete: () => setRetained(false),
      });
    }
  }, [open, target, snap.index, stopKey, axis, distance, canDismiss, start, afterEnter]);

  useBrowserLayout(() => {
    if (!present && mounted.current) {
      mounted.current = false;
      latest.current.snap.reset();
    }
  }, [present]);

  const navigation = useFrameExit(
    open,
    present,
    options.onDismiss && (() => options.onDismiss?.("close")),
    options.onAfterClose,
    options.closeOnNavigate,
  );

  const dragProps = useDragSurface(axis, draggable, {
    progress,
    distance,
    stops,
    index: snap.index,
    dismissible: canDismiss,
    gesture: gestureSettings(options.gesture),
    start: stop,
    release(next, velocity) {
      // A controlled parent may veto the proposed target. Its accepted prop wins.
      snap.remember(next, velocity);
      start(target, { velocity, spring: options.snapSpring, onComplete: afterEnter });
      if (next < 0) options.onDismiss?.("drag");
      else snap.snapTo(next);
    },
  });

  const dialogProps = {
    ref: dialog,
    ...(dismissible &&
      options.onBackdropClick && {
        onPointerDownCapture(event: PointerEvent<HTMLDialogElement>) {
          backdropPress.current = event.target === event.currentTarget;
        },
      }),
    onClick(event: MouseEvent<HTMLDialogElement>) {
      navigation.onClick?.(event);
      // A press inside and release outside can also target the dialog.
      if (
        !open ||
        !dismissible ||
        event.defaultPrevented ||
        event.target !== event.currentTarget
      )
        return;
      if (backdropPress.current || event.detail === 0) options.onBackdropClick?.();
    },
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      event.stopPropagation();
      if (open && dismissible) options.onDismiss?.("escape");
    },
    onSubmit(event: SyntheticEvent<HTMLDialogElement>) {
      const form = event.target;
      if (
        form instanceof HTMLFormElement &&
        form.method === "dialog" &&
        form.closest("dialog") === event.currentTarget &&
        !event.defaultPrevented
      ) {
        event.preventDefault();
        if (open) options.onDismiss?.("close");
      }
    },
  };

  return {
    present,
    progress,
    dialogProps,
    dragProps,
    closeThen: navigation.closeThen,
    snapIndex: snap.index,
    snapTo: snap.snapTo,
  };
}
