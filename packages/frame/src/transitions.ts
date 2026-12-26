"use client";

import { useCallback, useRef, useState } from "react";
import type { MotionValue } from "motion";
import { useBrowserLayout } from "./browser.js";
import { useSpringController, type NativeMotionOptions } from "./controller.js";
import {
  fadeStyle,
  fadeUpStyle,
  zoomUpDownStyle,
  type FadeEffect,
  type FadeUpEffect,
  type ZoomEffect,
} from "./effects.js";
import type { Spring } from "./physics.js";

export type TransitionOptions = NativeMotionOptions & {
  /** Animate when initially rendered visible. Set false for already visible SSR content. */
  initial?: boolean;
  exitSpring?: Spring;
};
export type FadeOptions = TransitionOptions & FadeEffect;
export type FadeUpOptions = TransitionOptions & FadeUpEffect;
export type ZoomUpDownOptions = TransitionOptions & ZoomEffect;

export type TransitionControls = {
  /** Keep the node in the tree through its exit. */
  present: boolean;
  progress: MotionValue<number>;
  ref: (node: HTMLElement | null) => void;
};

// Presence changes once at each end. A reversal retargets the same MotionValue,
// cancels stale completions and leaves the node mounted.
export function useTransitionProgress(shown: boolean, options: TransitionOptions) {
  const initiallyVisible = shown && options.initial === false;
  const { value, start } = useSpringController(initiallyVisible ? 1 : 0, options, shown);
  const [retained, setRetained] = useState(shown);
  const present = shown || retained;
  const settled = useRef<boolean | null>(initiallyVisible || !shown ? shown : null);
  useBrowserLayout(() => {
    if (!present || settled.current === shown) return;
    settled.current = null;
    if (shown) setRetained(true);
    start(shown ? 1 : 0, {
      spring: shown ? undefined : options.exitSpring,
      onComplete() {
        settled.current = shown;
        if (!shown) setRetained(false);
      },
    });
  }, [shown, present, start]);
  return { progress: value, present };
}

function useTransition(
  shown: boolean,
  options: TransitionOptions,
  sample: (progress: number) => { opacity: number; transform?: string },
): TransitionControls {
  const { progress, present } = useTransitionProgress(shown, options);
  const target = useRef<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => {
    target.current = node;
  }, []);

  // A non-zero fromOpacity applies only to a fresh entrance. Anchor each reversal
  // to the last painted alpha so even a partially entered view can fade to zero.
  const segment = useRef({ shown, start: 0, alpha: 0, current: 0 });
  useBrowserLayout(() => {
    const node = target.current;
    const position = progress.get();
    if (!node || (shown && position === 1)) {
      segment.current = { shown, start: position, alpha: position, current: position };
      return;
    }
    if (segment.current.shown !== shown || (shown && position === 0)) {
      const alpha = shown && position === 0 ? sample(0).opacity : segment.current.current;
      segment.current = { shown, start: position, alpha, current: alpha };
    }
    const range = segment.current;
    const { opacity, transform, visibility, transitionProperty } = node.style;
    const original = getComputedStyle(node);
    const strength = Number(original.opacity);
    const base = original.transform === "none" ? "" : original.transform + " ";
    const inert = node.inert;
    const restore = () => {
      Object.assign(node.style, { opacity, transform, visibility, transitionProperty });
      node.inert = inert;
    };
    // Author transitions on opacity or transform would otherwise chase the
    // spring and could still be visible when React releases the element.
    node.style.transitionProperty = "none";
    const paint = (value: number) => {
      if (shown && value === 1) {
        range.current = 1;
        return restore();
      }
      const frame = sample(value);
      const remaining = shown ? 1 - range.start : range.start;
      const moved = shown ? value - range.start : range.start - value;
      const fraction = remaining > 0 ? Math.max(0, Math.min(1, moved / remaining)) : 1;
      range.current = range.alpha + ((shown ? 1 : 0) - range.alpha) * fraction;
      node.style.opacity = String(strength * range.current);
      if (frame.transform) node.style.transform = base + frame.transform;
      node.style.visibility = !shown && value === 0 ? "hidden" : visibility;
      node.inert = inert || !shown;
    };
    paint(position);
    if (!present) return restore;
    let finished = false;
    const unsubscribe = progress.on("change", (value) => {
      paint(value);
      if (shown && value === 1) {
        finished = true;
        unsubscribe();
      }
    });
    return () => {
      unsubscribe();
      // Once the entry has settled, React owns subsequent style changes.
      if (!finished) restore();
    };
  });

  return { ref, present, progress };
}

export function useFade(shown = true, options: FadeOptions = {}) {
  return useTransition(shown, options, (value) => fadeStyle(value, options));
}

export function useFadeUp(shown = true, options: FadeUpOptions = {}) {
  return useTransition(shown, options, (value) => fadeUpStyle(value, options));
}

export function useZoomUpDown(shown = true, options: ZoomUpDownOptions = {}) {
  return useTransition(shown, options, (value) => zoomUpDownStyle(value, options));
}

/** Short name for useZoomUpDown. */
export const useZoom = useZoomUpDown;
