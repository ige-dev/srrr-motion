"use client";

import { useCallback, useRef } from "react";
import { useBrowserLayout } from "./browser.js";
import { heroStyle, fadeStyle, type HeroBox } from "./effects.js";
import {
  useTransitionProgress,
  type TransitionControls,
  type TransitionOptions,
} from "./transitions.js";

export type HeroOptions = TransitionOptions & {
  /** Keep the source in layout while the destination is present. */
  hideSource?: boolean;
};

export type HeroControls = Omit<TransitionControls, "ref"> & {
  sourceRef: TransitionControls["ref"];
  targetRef: TransitionControls["ref"];
};

function box(node: HTMLElement): HeroBox | null {
  const { x, y, width, height } = node.getBoundingClientRect();
  if (!width || !height) return null;
  const corner = getComputedStyle(node).borderTopLeftRadius;
  const size = Math.min(width, height);
  const radius = (parseFloat(corner) || 0) * (corner.endsWith("%") ? size / 100 : 1);
  return { x, y, width, height, radius: Math.min(size / 2, radius) };
}

/** Animate the real destination in place. Neither node is cloned or reparented. */
export function useHero(expanded: boolean, options: HeroOptions = {}): HeroControls {
  const { progress, present } = useTransitionProgress(expanded, options);
  const source = useRef<HTMLElement | null>(null);
  const target = useRef<HTMLElement | null>(null);
  const sourceRef = useCallback((node: HTMLElement | null) => {
    source.current = node;
  }, []);
  const targetRef = useCallback((node: HTMLElement | null) => {
    target.current = node;
  }, []);

  useBrowserLayout(() => {
    const a = source.current;
    const b = target.current;
    if (!b || a === b) return;
    const sourceVisibility = a?.style.visibility ?? "";
    const hideSource = a && options.hideSource !== false;
    const restoreSource = () => {
      if (hideSource && a.style.visibility === "hidden")
        a.style.visibility = sourceVisibility;
    };
    // At rest the destination belongs to React. Editing a caption or a field
    // should not remeasure the gallery or restore old destination styles.
    if (expanded && progress.get() === 1) {
      if (hideSource) a.style.visibility = "hidden";
      return restoreSource;
    }
    const {
      transform,
      transformOrigin,
      transitionProperty,
      borderTopLeftRadius,
      borderTopRightRadius,
      borderBottomRightRadius,
      borderBottomLeftRadius,
      visibility,
      opacity,
    } = b.style;
    const base = {
      transform,
      transformOrigin,
      transitionProperty,
      borderTopLeftRadius,
      borderTopRightRadius,
      borderBottomLeftRadius,
      borderBottomRightRadius,
      opacity,
      visibility,
    };
    const inert = b.inert;
    const strength = Number(getComputedStyle(b).opacity);
    let from: HeroBox | null;
    let to: HeroBox | null;
    let frame = 0;
    const restoreTarget = () => {
      Object.assign(b.style, base);
      b.inert = inert;
    };
    const restore = () => {
      restoreSource();
      restoreTarget();
    };
    const hideTarget = () => {
      // React may commit removal on the next frame. Keep both opacity and
      // visibility at the final value until cleanup restores authored styles.
      b.style.transitionProperty = "none";
      b.style.opacity = "0";
      b.style.visibility = "hidden";
      b.inert = true;
    };
    if (!present) {
      hideTarget();
      return restore;
    }

    const paint = (p: number) => {
      if (!expanded && p === 0) {
        restoreSource();
        hideTarget();
      } else if (expanded && p === 1) {
        // A suspended tab can skip every intermediate frame of the handoff.
        if (hideSource) a.style.visibility = "hidden";
        restoreTarget();
      } else if (from && to) {
        // Reveal the real thumbnail behind the last part of the flight. Artwork
        // may have a different crop, gradient or border from the expanded view.
        const blend = Math.max(0, Math.min(1, p / 0.16));
        if (blend < 1) restoreSource();
        else if (hideSource) a.style.visibility = "hidden";
        Object.assign(b.style, heroStyle(from, to, p));
        b.style.opacity = String(strength * blend * blend * (3 - 2 * blend));
      } else {
        // The source may be virtualized or removed while showing a detail view.
        b.style.opacity = String(strength * fadeStyle(p).opacity);
      }
    };

    const measure = () => {
      frame = 0;
      restoreTarget();
      from = a && a.isConnected ? box(a) : null;
      to = box(b);
      if (!from || !to) restoreSource();
      b.style.transitionProperty = "none";
      b.inert = inert || !expanded;
      paint(progress.get());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    if (a) observer?.observe(a);
    observer?.observe(b);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    const stopMeasuring = () => {
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      cancelAnimationFrame(frame);
    };
    let finished = false;
    const unsubscribe = progress.on("change", (p) => {
      paint(p);
      if (expanded && p === 1) {
        finished = true;
        unsubscribe();
        stopMeasuring();
      }
    });
    return () => {
      unsubscribe();
      stopMeasuring();
      if (finished) restoreSource();
      else restore();
    };
  });
  return { sourceRef, targetRef, present, progress };
}
