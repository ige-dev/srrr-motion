import { finite } from "./physics.js";

/** Positions in any consistent unit, time in milliseconds, velocity in units/s. */
export function createVelocityTracker(origin: number, time: number) {
  let previous = finite(origin);
  let last = finite(time);
  let speed = 0;
  return {
    update(position: number, now: number) {
      const elapsed = finite(now) - last;
      finite(position);
      if (elapsed < 4) return speed;
      const sample = ((position - previous) * 1000) / elapsed;
      // Time-based filtering gives the same weight to a flick at 60 and 120 Hz.
      const blend = 1 - Math.exp(-elapsed / 12);
      speed = elapsed > 100 ? 0 : speed + (sample - speed) * blend;
      previous = position;
      last = now;
      return speed;
    },
    read(now: number) {
      return finite(now) - last > 85 ? 0 : speed;
    },
  };
}
