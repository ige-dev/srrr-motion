import { useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import { validIndex } from "./physics.js";

export type SnapOptions = {
  /** Ascending ratios for panels, e.g. [0.4, 1]. useSnapMotion takes pixel positions. */
  snapPoints?: readonly number[];
  /** Starting stop when uncontrolled. Indices start at 0. */
  defaultSnapIndex?: number;
  /** Controlled stop. Pair with onSnapChange. */
  snapIndex?: number;
  /** Receive a request to move to another stop. */
  onSnapChange?: (index: number) => void;
  /** Receive the index after settling at a new stop. */
  onSnapComplete?: (index: number) => void;
};

export function useStops(options: SnapOptions, count: number, enabled = true) {
  const [local, setLocal] = useState(options.defaultSnapIndex ?? 0);
  const index = validIndex(options.snapIndex ?? local, count);
  const settled = useRef<number | null>(null);
  const flick = useRef<{ index: number; velocity: number; at: number } | null>(null);

  function remember(next: number, velocity: number) {
    flick.current = { index: next, velocity, at: performance.now() };
  }
  function velocity(next: number) {
    const last = flick.current;
    flick.current = null;
    if (last?.index === next && performance.now() - last.at < 85) return last.velocity;
  }

  function snapTo(next: number) {
    const safe = validIndex(next, count);
    if (!enabled || index === safe) return;
    if (options.snapIndex === undefined) setLocal(safe);
    options.onSnapChange?.(safe);
  }

  function complete() {
    if (!enabled || settled.current === index) return;
    settled.current = index;
    options.onSnapComplete?.(index);
  }
  function reset() {
    settled.current = null;
    setLocal(options.defaultSnapIndex ?? 0);
  }
  return { index, snapTo, complete, reset, remember, velocity };
}

export function sliderProps(
  axis: "x" | "y",
  count: number,
  index: number,
  snapTo: (next: number) => void,
): HTMLAttributes<HTMLElement> {
  return {
    role: "slider",
    tabIndex: 0,
    "aria-orientation": axis === "x" ? "horizontal" : "vertical",
    "aria-valuemin": 1,
    "aria-valuemax": count,
    "aria-valuenow": index + 1,
    onKeyDown(event: KeyboardEvent) {
      if (event.target !== event.currentTarget || event.defaultPrevented) return;
      const keys: Record<string, number> = {
        ArrowUp: index + 1,
        ArrowRight: index + 1,
        ArrowDown: index - 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: count - 1,
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      snapTo(keys[event.key]);
    },
  };
}
