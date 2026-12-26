import { frame, cancelFrame, time } from "motion";
import { createSpring, type Trajectory } from "./trajectory.js";
import type { MotionValue } from "motion";
import type { Spring } from "./physics.js";

// One clock for every spring. Motion schedules frame callbacks in the browser.
export function animateValue(
  value: MotionValue<number>,
  target: number,
  spring: Required<Spring>,
  velocity: number,
  instant: boolean,
  done: () => void,
  exiting = false,
  pixels = false,
  decay?: Trajectory,
) {
  function finish() {
    value.set(target);
    done();
  }

  // Stop on the first zero crossing so a dismissed view cannot bounce back.
  // Let the spring's rest threshold handle the tail, even on large surfaces.
  const closed = (position: number) => exiting && position <= 0;
  if (instant || closed(value.get()) || (value.get() === target && !velocity)) {
    finish();
    return;
  }

  const trajectory =
    decay ??
    createSpring({
      from: value.get(),
      to: target,
      spring,
      velocity,
      unit: pixels ? "px" : "progress",
    });
  // Transitions started in the same commit share Motion’s timestamp, even if
  // measuring a hero between two springs takes a few milliseconds.
  const startTime = time.now();
  const tick = ({ timestamp }: { timestamp: number }) => {
    const step = trajectory.sample(Math.max(0, timestamp - startTime));
    if (step.done || closed(step.value)) {
      cancelFrame(tick);
      finish();
    } else value.set(step.value);
  };
  frame.update(tick, true);
  return () => cancelFrame(tick);
}
