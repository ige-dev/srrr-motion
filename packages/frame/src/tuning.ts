import { springOptions, type GestureSettings, type Spring } from "./physics.js";

export type MotionProfile = {
  spring?: Spring;
  snapSpring?: Spring;
  exitSpring?: Spring;
  gesture?: GestureSettings;
};

/** Response is the undamped period in seconds, not the total animation time. */
export function springFromResponse(
  response: number,
  dampingRatio = 1,
  mass = 1,
): Required<Spring> {
  if (!Number.isFinite(response) || response <= 0)
    throw new RangeError("response must be positive and finite.");
  const omega = (2 * Math.PI) / response;
  return springOptions({
    stiffness: mass * omega * omega,
    damping: 2 * mass * dampingRatio * omega,
    mass,
  });
}

// Authored interaction profiles. These do not detect the OS or depend on a native SDK.
export const motionPresets = {
  ios: {
    spring: { stiffness: 360, damping: 33 },
    snapSpring: { stiffness: 460, damping: 36 },
    exitSpring: { stiffness: 480, damping: 40 },
    gesture: { projection: 0.18, dismissThreshold: 0.46, snapMode: "projected" },
  },
  android: {
    spring: { stiffness: 440, damping: 42 },
    snapSpring: { stiffness: 550, damping: 46 },
    exitSpring: { stiffness: 620, damping: 46 },
    gesture: { projection: 0.12, dismissThreshold: 0.5, snapMode: "adjacent" },
  },
} as const satisfies Record<string, MotionProfile>;
