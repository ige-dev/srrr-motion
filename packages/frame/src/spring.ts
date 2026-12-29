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
  let elapsed = 0;
  const tick = ({ timestamp }: { timestamp: number }) => {
    const wallTime = Math.max(0, timestamp - startTime);
    // A short main-thread stall can skip the entire exit. Catch up in at
    // most 50 ms of spring travel per paint. Resume long suspensions in
    // real time so returning to a tab never replays a dismissed panel.
    const gap = wallTime - elapsed;
    elapsed = exiting && gap > 50 && gap < 500 ? elapsed + 50 : wallTime;
    const step = trajectory.sample(elapsed);
    if (step.done || closed(step.value)) {
      cancelFrame(tick);
      finish();
    } else value.set(step.value);
  };
  frame.update(tick, true);
  return () => cancelFrame(tick);
}
