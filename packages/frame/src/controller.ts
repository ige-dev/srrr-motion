import { useCallback, useRef, useState } from "react";
import { motionValue, type MotionValue } from "motion";
import { useBrowserLayout, useMotionPreference } from "./browser.js";
import { animateValue } from "./spring.js";
import type { Trajectory } from "./trajectory.js";
import { DEFAULT_EXIT_SPRING, clamp, finite, springOptions, type Spring } from "./physics.js";

export type NativeMotionOptions = {
  spring?: Spring;
  motion?: "system" | "instant";
  onUpdate?: (value: number) => void;
  onRest?: (value: number) => void;
};

export type MotionTarget = {
  spring?: Spring;
  velocity?: number;
  onComplete?: () => void;
};

export type MotionStep = {
  to: number;
  /** Pause in seconds before this step. */
  delay?: number;
  spring?: Spring;
  velocity?: number;
};

export type NativeMotionControls = {
  value: MotionValue<number>;
  start: (target: number, config?: MotionTarget) => void;
  sequence: (steps: readonly MotionStep[], onComplete?: () => void) => void;
  jump: (next: number) => void;
  stop: () => void;
};

type Target = MotionTarget & {
  delay?: number;
  advance?: (instant: boolean) => void;
  pixels?: boolean;
  decay?: Trajectory;
};

// Shared only by the hooks. A retarget, direct manipulation, or unmount
// cancels the same active task whether it is waiting or already moving.
export function useSpringController(
  initial: number,
  options: NativeMotionOptions,
  open?: boolean,
) {
  // Keep a stable MotionValue without pulling React layout features into
  // consumers that only need a number or a gesture.
  const [value] = useState(() => motionValue(finite(initial)));
  const reduced = useMotionPreference();
  const instant = options.motion === "instant" || reduced;
  const latest = useRef({ options, instant, open });
  const active = useRef<{ cancel?: () => void; finish: () => void } | null>(null);

  const stop = useCallback(() => {
    active.current?.cancel?.();
    active.current = null;
  }, []);

  const jump = useCallback(
    (next: number) => {
      finite(next);
      stop();
      value.jump(next);
    },
    [stop, value],
  );

  const start = useCallback(
    (target: number, config: Target = {}) => {
      finite(target);
      // Jump directly to the last step even for a command retained by a caller
      // across a change in the user's motion preference.
      if (latest.current.instant && config.advance) return config.advance(true);
      const exiting = latest.current.open === false && target === 0;
      const base = latest.current.options.spring;
      const spring =
        exiting && !base && !config.spring
          ? DEFAULT_EXIT_SPRING
          : springOptions({ ...base, ...config.spring });
      const velocity = finite(config.velocity ?? (active.current ? value.getVelocity() : 0));
      stop();
      const complete = () => {
        // An onUpdate listener can replace the spring during its final frame.
        if (active.current !== animation) return;
        active.current = null;
        if (config.advance) return config.advance(latest.current.instant);
        latest.current.options.onRest?.(target);
        config.onComplete?.();
      };
      const animation: NonNullable<typeof active.current> = {
        finish() {
          animation.cancel?.();
          if (!config.advance) value.set(target);
          complete();
        },
      };
      active.current = animation;
      const run = () => {
        if (active.current !== animation) return;
        animation.cancel = animateValue(
          value,
          target,
          spring,
          exiting ? clamp(velocity, -4, 0) : velocity,
          latest.current.instant,
          complete,
          exiting,
          config.pixels,
          config.decay,
        );
      };
      if (config.delay && !latest.current.instant) {
        const timer = setTimeout(run, config.delay * 1000);
        animation.cancel = () => clearTimeout(timer);
      } else run();
    },
    [stop, value],
  );

  useBrowserLayout(() => {
    // Switching to instant while reversing should complete only the new target.
    const reversing = latest.current.open !== open;
    latest.current = { options, instant, open };
    if (instant && !reversing) active.current?.finish();
  });
  useBrowserLayout(() => {
    const unsubscribe = value.on("change", (next) => latest.current.options.onUpdate?.(next));
    return () => {
      stop();
      unsubscribe();
    };
  }, [stop, value]);

  return { value, start, jump, stop, instant };
}

/** A single interruptible spring, with an optional sequence of spring targets. */
export function useNativeMotion(
  initial: number,
  options: NativeMotionOptions = {},
): NativeMotionControls {
  const { value, start, stop, jump } = useSpringController(initial, options);
  const sequence = useCallback(
    (steps: readonly MotionStep[], onComplete?: () => void) => {
      if (!steps.length) throw new RangeError("A sequence needs at least one target.");
      // Validate and copy the complete plan before interrupting a valid movement.
      const plan = Array.from(steps, ({ to, spring, delay = 0, velocity = 0 }) => {
        if (!Number.isFinite(delay) || delay < 0 || delay * 1000 > 2147483647)
          throw new RangeError(
            "Use a non-negative delay in seconds within the browser timer range.",
          );
        if (spring) springOptions(spring);
        return { to: finite(to), velocity: finite(velocity), delay, spring: { ...spring } };
      });
      const last = plan.length - 1;
      function play(index: number) {
        // Repeated values without a delay or velocity settle synchronously.
        // Skip them here to keep the call stack bounded for long plans.
        while (
          index < last &&
          !plan[index].delay &&
          !plan[index].velocity &&
          plan[index].to === value.get()
        )
          index++;
        const step = plan[index];
        start(step.to, {
          ...step,
          advance: index === last ? undefined : (skip) => play(skip ? last : index + 1),
          onComplete,
        });
      }
      play(0);
    },
    [start, value],
  );
  return { value, start, stop, jump, sequence };
}
