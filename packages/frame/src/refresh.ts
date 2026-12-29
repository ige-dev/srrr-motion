import { useCallback, useContext, useRef, useState } from "react";
import { FeedbackSettings } from "./feedback-theme.js";
import { vibrateOnError, type FeedbackHaptics } from "./haptics.js";
import { useBrowserLayout } from "./browser.js";
import { useNativeMotion } from "./controller.js";
import { atScrollStart } from "./drag.js";
import { DRAG_THRESHOLD, interactive } from "./gesture.js";
import { resistedPosition, type Spring } from "./physics.js";

export type RefreshState = "idle" | "pulling" | "ready" | "refreshing" | "error";
export type RefreshOptions = {
  haptics?: FeedbackHaptics;
  onRefresh: (signal: AbortSignal) => void | Promise<void>;
  onError?: (error: unknown) => void;
  /** Distance to arm in CSS pixels. */
  threshold?: number;
  disabled?: boolean;
  spring?: Spring;
  motion?: "system" | "instant";
  onUpdate?: (progress: number) => void;
};

export function usePullToRefresh(options: RefreshOptions) {
  const defaults = useContext(FeedbackSettings);
  const haptics = options.haptics ?? defaults?.haptics;
  const { threshold = 80, disabled = false, spring, motion, onUpdate } = options;
  if (!Number.isFinite(threshold) || threshold <= 0)
    throw new RangeError("Use a positive finite refresh threshold.");
  const viewportRef = useRef<HTMLDivElement>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [state, setState] = useState<RefreshState>("idle");
  const phase = useRef<RefreshState>("idle");
  const request = useRef<AbortController | null>(null);
  const latest = useRef({ ...options, haptics });
  useBrowserLayout(() => {
    latest.current = { ...options, haptics };
  });
  const { value: progress, start, jump } = useNativeMotion(0, { motion, spring, onUpdate });

  function transition(next: RefreshState) {
    if (phase.current === next) return;
    phase.current = next;
    setState(next);
  }

  const refresh = useCallback(async () => {
    if (latest.current.disabled || request.current) return;
    origin.current = null;
    const controller = new AbortController();
    request.current = controller;
    transition("refreshing");
    start(1);
    try {
      await latest.current.onRefresh(controller.signal);
      if (controller.signal.aborted) return;
      transition("idle");
    } catch (error) {
      if (!controller.signal.aborted) {
        transition("error");
        vibrateOnError(latest.current.haptics);
        latest.current.onError?.(error);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        start(0);
      }
    }
  }, [start]);

  const cancel = useCallback(() => {
    origin.current = null;
    request.current?.abort();
    request.current = null;
    transition("idle");
    start(0);
  }, [start]);

  useBrowserLayout(() => {
    if (disabled) cancel();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [disabled, cancel]);

  useBrowserLayout(() => {
    const viewport = viewportRef.current;
    if (!viewport || disabled) return;
    // Reserve only this scroll region. A surrounding sheet can still be
    // dragged by its header and grip. Other directions stay native.
    const previous = viewport.getAttribute("data-vf-no-drag");
    viewport.setAttribute("data-vf-no-drag", "");
    // A threshold change ends the current pull, but leaves a refresh in flight.
    if (phase.current === "pulling" || phase.current === "ready") cancel();
    function reset() {
      if (phase.current === "pulling" || phase.current === "ready") cancel();
      origin.current = null;
    }
    function begin(event: TouchEvent) {
      reset();
      if (
        !viewport ||
        request.current ||
        event.touches.length !== 1 ||
        !(event.target instanceof Element) ||
        !atScrollStart(event.target, viewport)
      )
        return;
      const control = event.target.closest(interactive);
      if (control && control !== viewport && viewport.contains(control)) return;
      const touch = event.touches[0];
      origin.current = { x: touch.clientX, y: touch.clientY };
    }
    function move(event: TouchEvent) {
      if (!origin.current) return;
      if (
        !event.cancelable ||
        event.touches.length !== 1 ||
        request.current ||
        event.defaultPrevented
      )
        return reset();
      const touch = event.touches[0];
      const dy = touch.clientY - origin.current.y;
      const dx = touch.clientX - origin.current.x;
      if (phase.current !== "pulling" && phase.current !== "ready") {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return;
        if (dy <= 0 || Math.abs(dx) > dy) return reset();
      }
      event.preventDefault();
      jump(resistedPosition(Math.max(0, dy) / threshold, 0, 1, 0.35));
      transition(dy >= threshold ? "ready" : "pulling");
    }
    function end() {
      if (origin.current && phase.current === "ready") void refresh();
      else reset();
    }

    const listeners = new AbortController();
    const { signal } = listeners;
    viewport.addEventListener("touchstart", begin, { passive: true, signal });
    viewport.addEventListener("touchmove", move, { passive: false, signal });
    viewport.addEventListener("touchend", end, { signal });
    viewport.addEventListener("touchcancel", reset, { signal });
    return () => {
      origin.current = null;
      listeners.abort();
      if (previous === null) viewport.removeAttribute("data-vf-no-drag");
      else viewport.setAttribute("data-vf-no-drag", previous);
    };
  }, [disabled, threshold, cancel, jump, refresh]);
  return { viewportRef, progress, state, refresh, cancel };
}
