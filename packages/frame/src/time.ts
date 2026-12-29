export type TimeConstraints = {
  /** Inclusive limits, in 24-hour HH:mm. A range may cross midnight. */
  min?: string;
  max?: string;
  /** Minute interval measured from the start of each hour. */
  step?: number;
  /** Overrides step per hour. An empty list disables that hour. */
  minuteOptions?: Readonly<Partial<Record<number, readonly number[]>>>;
};

export type TimeSlot = { hour: number; minutes: readonly number[] };

export const twoDigits = (value: number) => String(value).padStart(2, "0");
export const formatTime = (hour: number, minute: number) =>
  twoDigits(hour) + ":" + twoDigits(minute);

function minutesOfDay(value: string) {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    throw new RangeError("Use a 24-hour time from 00:00 to 23:59.");
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

/** Local clock values only. No time zone, Date or locale-dependent parsing. */
export function createTimeSlots({
  min = "00:00",
  max = "23:59",
  step = 1,
  minuteOptions = {},
}: TimeConstraints = {}): TimeSlot[] {
  const start = minutesOfDay(min);
  const end = minutesOfDay(max);
  if (!Number.isInteger(step) || step < 1 || step > 60)
    throw new RangeError("step must be a whole number of minutes from 1 to 60.");
  for (const [key, values] of Object.entries(minuteOptions)) {
    if (
      !/^([0-9]|1[0-9]|2[0-3])$/.test(key) ||
      !Array.isArray(values) ||
      values.some((value) => !Number.isInteger(value) || value < 0 || value > 59)
    )
      throw new RangeError("minuteOptions requires hours 0–23 and minutes 0–59.");
  }
  const regular = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  const slots: TimeSlot[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const custom = minuteOptions[hour];
    const choices = custom ? [...new Set(custom)].sort((a, b) => a - b) : regular;
    const minutes = choices.filter((minute) => {
      const time = hour * 60 + minute;
      return start <= end ? time >= start && time <= end : time >= start || time <= end;
    });
    if (minutes.length) slots.push({ hour, minutes });
  }
  if (!slots.length) throw new RangeError("No selectable time in this range.");
  return slots;
}

export function closest(values: readonly number[], value: number) {
  return values.reduce((best, next) =>
    Math.abs(next - value) < Math.abs(best - value) ? next : best,
  );
}

/** Prefer the earlier time for equally close choices. */
export function nearestTime(value: string, slots: readonly TimeSlot[]) {
  const target = minutesOfDay(value);
  const hourSlot = slots.find((slot) => slot.hour === Math.floor(target / 60));
  if (hourSlot?.minutes.includes(target % 60)) return value;
  let best = Infinity;
  for (const { hour, minutes } of slots) {
    const candidate = 60 * hour + closest(minutes, target - hour * 60);
    if (Math.abs(candidate - target) < Math.abs(best - target)) best = candidate;
  }
  if (!Number.isFinite(best)) throw new RangeError("No selectable time in this range.");
  return formatTime(Math.floor(best / 60), best % 60);
}
