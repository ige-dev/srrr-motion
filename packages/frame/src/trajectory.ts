import { inertia, spring } from "motion";
import { clamp, finite, pixelStops, springOptions, type Spring } from "./physics.js";

export type MotionSample = { value: number; done: boolean };
export type Trajectory = {
  target: number;
  /** Elapsed milliseconds from the start of the movement. */
  sample: (elapsed: number) => MotionSample;
};

export type SpringOptions = {
  from: number;
  to: number;
  velocity?: number;
  spring?: Spring;
  unit?: "progress" | "px";
};

export type InertiaOptions = {
  from: number;
  velocity: number;
  min: number;
  max: number;
  /** Exponential decay time in milliseconds. Zero stops in place. */
  timeConstant?: number;
};

// Motion reuses its generator result object. Return a snapshot so a caller
// can keep previous samples for a graph, replay, or an independent clock.
function trajectory(
  target: number,
  source: { next: (elapsed: number) => MotionSample },
): Trajectory {
  return {
    target,
    sample(elapsed) {
      const { value, done } = source.next(Math.max(0, finite(elapsed)));
      return { value: done ? target : value, done };
    },
  };
}

export function createSpring({
  from,
  to,
  velocity = 0,
  spring: config,
  unit = "progress",
}: SpringOptions): Trajectory {
  const pixels = unit === "px";
  return trajectory(
    to,
    spring({
      keyframes: [finite(from), finite(to)],
      ...springOptions(config),
      velocity: finite(velocity),
      restDelta: pixels ? 0.1 : 0.0008,
      restSpeed: pixels ? 1 : 0.008,
    }),
  );
}

export function createInertia({
  from,
  velocity,
  min,
  max,
  timeConstant = 280,
}: InertiaOptions): Trajectory {
  pixelStops([min, max]);
  finite(from);
  finite(velocity);
  if (from < min || from > max)
    throw new RangeError("Inertia must start between min and max.");
  if (!Number.isFinite(timeConstant) || timeConstant < 0)
    throw new RangeError("timeConstant must be a non-negative duration in milliseconds.");

  // Shorten the decay near an edge to keep the release speed without crossing it.
  const target = clamp(from + velocity * (timeConstant / 1000), min, max);
  if (target === from) {
    return {
      target,
      sample(elapsed) {
        finite(elapsed);
        return { value: target, done: true };
      },
    };
  }
  const seconds = (target - from) / velocity;
  return trajectory(
    target,
    inertia({
      keyframes: [from],
      velocity,
      power: seconds,
      timeConstant: seconds * 1000,
      restDelta: 0.1,
    }),
  );
}
