import { clamp, finite } from "./physics.js";

export type ItemBounds = { start: number; end: number };

function checkIndex(index: number, count: number) {
  if (!Number.isInteger(index) || index < 0 || index >= count) {
    throw new RangeError("Use an existing item index.");
  }
}

/** Return a new order without changing the input array or its item identities. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  checkIndex(from, items.length);
  checkIndex(to, items.length);
  const result = items.slice();
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
}

function boundsAt(bounds: readonly ItemBounds[], index: number) {
  const item = bounds[index];
  if (!item || finite(item.end) < finite(item.start))
    throw new RangeError("Each item needs finite start and end positions in order.");
  return item;
}

// Cross a neighbour's midpoint with the leading edge. A tall row can
// reach the last slot even if the final row is much shorter.
export function reorderIndex(bounds: readonly ItemBounds[], from: number, delta: number) {
  checkIndex(from, bounds.length);
  finite(delta);
  const row = boundsAt(bounds, from);
  const direction = Math.sign(delta);
  if (!direction) return from;
  const edge = (direction > 0 ? row.end : row.start) + delta;
  let to = from;
  while (to + direction >= 0 && to + direction < bounds.length) {
    const next = boundsAt(bounds, to + direction);
    if ((edge - (next.start + next.end) / 2) * direction < 0) break;
    to += direction;
  }
  return to;
}

/** Keep row sizes and gaps. Only the order occupying the slots changes. */
export function reorderOffsets(bounds: readonly ItemBounds[], from: number, to: number) {
  const order = moveItem(
    Array.from(bounds, (_, index) => {
      boundsAt(bounds, index);
      return index;
    }),
    from,
    to,
  );
  const offsets = new Array<number>(order.length);
  let start = bounds[0].start;
  for (const [slot, index] of order.entries()) {
    const { start: original, end } = bounds[index];
    offsets[index] = start - original;
    const gap = slot === order.length - 1 ? 0 : bounds[slot + 1].start - bounds[slot].end;
    start += end - original + gap;
  }
  return offsets;
}

/** Smooth edge auto-scroll in CSS pixels per second, independent of refresh rate. */
export function edgeVelocity(
  position: number,
  start: number,
  end: number,
  margin = 48,
  maxSpeed = 720,
) {
  const size = Math.min(finite(margin), (finite(end) - finite(start)) / 2);
  if (size <= 0 || finite(maxSpeed) <= 0) return 0;
  const before = finite(position) - start;
  const after = end - position;
  const strength = clamp(1 - Math.min(before, after) / size, 0, 1);
  if (strength === 0) return 0;
  return (before < after ? -1 : 1) * maxSpeed * strength * strength;
}
