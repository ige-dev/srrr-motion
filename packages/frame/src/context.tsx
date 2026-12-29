"use client";

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import type { MotionValue } from "motion";
import { controlStyle } from "./appearance.js";

export type FrameControls = {
  close: () => void;
  /** Run a navigation or other task after the frame has released focus and scroll. */
  closeThen: (run: () => void) => void;
  snapTo: (index: number) => void;
  snapIndex: number;
  /** Read-only by convention. 0 is closed and 1 is fully extended. */
  progress: MotionValue<number>;
};

export const FrameContext = createContext<FrameControls | null>(null);

export function useFrame(): FrameControls {
  const frame = useContext(FrameContext);
  if (!frame) throw new Error("useFrame must be called inside a srrr frame.");
  return frame;
}

export function FrameClose({ onClick, ...props }: ComponentPropsWithoutRef<"button">) {
  const { close } = useFrame();
  return (
    <button
      type="button"
      {...props}
      style={{ ...controlStyle, ...props.style }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) close();
      }}
    />
  );
}

/** A declarative snap button for a server-rendered sheet or custom dialog. */
export function FrameSnap({
  index,
  onClick,
  ...props
}: ComponentPropsWithoutRef<"button"> & { index: number }) {
  const { snapTo, snapIndex } = useFrame();
  return (
    <button
      type="button"
      aria-pressed={snapIndex === index}
      {...props}
      style={{ ...controlStyle, ...props.style }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) snapTo(index);
      }}
    />
  );
}
