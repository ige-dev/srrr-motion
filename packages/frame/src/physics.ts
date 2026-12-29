export type Spring = {
  stiffness?: number;
  damping?: number;
  mass?: number;
};

export function finite(value: number) {
  if (!Number.isFinite(value))
    throw new RangeError("Motion values and velocities must be finite.");
  return value;
}

export const DEFAULT_SPRING = { stiffness: 380, damping: 36, mass: 1 } as const;
// Dismissals hand control back to the page or the next queued notice.
// Cross zero sooner without cutting the spring off at a visible position.
export const DEFAULT_EXIT_SPRING = { stiffness: 620, damping: 44, mass: 1 } as const;

export function clamp(value: number, min: number, max: number) {
  if (finite(min) > finite(max))
    throw new RangeError("The minimum cannot exceed the maximum.");
  return Math.min(max, Math.max(min, finite(value)));
}

function increasing(points: readonly number[]) {
  // Array.some and every skip holes, which would leave an undefined target.
  for (let i = 0; i < points.length; i++) {
    if (!Number.isFinite(points[i]) || (i > 0 && points[i] <= points[i - 1])) return false;
  }
  return true;
}

export function snapStops(points: readonly number[]) {
  if (
    !points.length ||
    !increasing(points) ||
    points[0] <= 0 ||
    points[points.length - 1] > 1
  ) {
    throw new RangeError("snapPoints must be strictly increasing fractions in (0, 1].");
  }
  const max = points[points.length - 1];
  return points.map((point) => point / max);
}

export function validIndex(index: number, count: number) {
  return Number.isFinite(index) ? clamp(Math.round(index), 0, count - 1) : 0;
}

export type GestureSettings = {
  /** Seconds of velocity to project when choosing a resting position. */
  projection?: number;
  /** Fraction of the smallest open position that must be pulled to dismiss. */
  dismissThreshold?: number;
  /** Adjacent limits a gesture to one step, including dismissal. */
  snapMode?: "projected" | "adjacent";
};

export function gestureSettings(settings: GestureSettings = {}): Required<GestureSettings> {
  const { projection = 0.16, dismissThreshold = 0.48, snapMode = "projected" } = settings;
  if (!Number.isFinite(projection) || projection < 0 || projection > 0.5)
    throw new RangeError("projection must be between 0 and 0.5 seconds.");
  if (!Number.isFinite(dismissThreshold) || dismissThreshold < 0 || dismissThreshold > 1)
    throw new RangeError("dismissThreshold must be a fraction between 0 and 1.");
  if (snapMode !== "projected" && snapMode !== "adjacent")
    throw new RangeError("snapMode must be projected or adjacent.");
  return { projection, dismissThreshold, snapMode };
}

export function nearestStop(position: number, stops: readonly number[]) {
  finite(position);
  if (!stops.length || !increasing(stops))
    throw new RangeError("Use one or more strictly increasing finite stops.");
  let best = 0;
  for (let i = 1; i < stops.length; i++) {
    if (Math.abs(stops[i] - position) < Math.abs(stops[best] - position)) best = i;
  }
  return best;
}

export function releaseTarget(
  position: number,
  speed: number,
  stops: readonly number[],
  dismissible: boolean,
  settings: GestureSettings = {},
  startIndex = nearestStop(position, stops),
  range = 1,
) {
  if (!Number.isInteger(startIndex) || startIndex < 0 || startIndex >= stops.length)
    throw new RangeError("Starting index must refer to an existing stop.");
  if (finite(range) <= 0) throw new RangeError("The velocity range must be positive.");
  const { projection, dismissThreshold, snapMode } = gestureSettings(settings);
  const projected =
    finite(position) + clamp(finite(speed), -4 * range, 4 * range) * projection;
  const closest = nearestStop(projected, stops);
  const first = stops[0];
  const dismiss =
    dismissible && position < first && projected <= first * (1 - dismissThreshold);
  const next = dismiss ? -1 : closest;
  return snapMode === "adjacent" ? clamp(next, startIndex - 1, startIndex + 1) : next;
}

export function stretchLimit(pixels = 0) {
  if (!Number.isFinite(pixels) || pixels < 0)
    throw new RangeError("rubberBand must be a non-negative pixel distance.");
  return pixels;
}

export function pixelStops(points: readonly number[]) {
  if (
    points.length < 2 ||
    !increasing(points) ||
    !Number.isFinite(points[points.length - 1] - points[0])
  ) {
    throw new RangeError("Use at least two finite, strictly increasing pixel positions.");
  }
  return points;
}

// The pull gets progressively harder as it approaches the overscroll limit.
export function resistedPosition(value: number, min: number, max: number, limit: number) {
  const edge = clamp(value, min, max);
  if (limit < 0 || !Number.isFinite(limit))
    throw new RangeError("Resistance must be finite and non-negative.");
  if (!limit || value === edge) return edge;
  const extra = value - edge;
  return edge + (extra * limit) / (limit + Math.abs(extra));
}

export function springOptions(spring: Spring = {}) {
  const {
    stiffness = DEFAULT_SPRING.stiffness,
    damping = DEFAULT_SPRING.damping,
    mass = DEFAULT_SPRING.mass,
  } = spring;
  const options = { stiffness, damping, mass };
  if (Object.values(options).some((value) => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError(
      "Spring stiffness, damping and mass must be positive finite numbers.",
    );
  }
  return options;
}
