import { useRef, type PointerEvent, type MouseEvent, type HTMLAttributes } from "react";
import { beginGesture, captureDrag, interactive, type Gesture } from "./gesture.js";
import { useBrowserLayout } from "./browser.js";
import { controlStyle } from "./appearance.js";

export type DragProps = Pick<
  HTMLAttributes<HTMLElement>,
  | "style"
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
  | "onLostPointerCapture"
  | "onClickCapture"
>;

export function useDragSurface(
  axis: "x" | "y",
  enabled: boolean,
  options: Gesture,
): DragProps {
  const pointer = useRef<{
    capture: ReturnType<typeof captureDrag>;
    gesture: ReturnType<typeof beginGesture>;
  } | null>(null);
  const blockClick = useRef(false);
  const latest = useRef(options);
  useBrowserLayout(() => {
    latest.current = options;
  });
  const key = options.stops.join(",");
  useBrowserLayout(() => {
    // An external snap, direction change or close supersedes a captured drag.
    return () => {
      const current = pointer.current;
      pointer.current = null;
      current?.capture.release();
    };
  }, [enabled, axis, key, options.index, options.distance]);

  const coordinate = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);
  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (
      !enabled ||
      pointer.current ||
      event.button !== 0 ||
      !event.isPrimary ||
      event.defaultPrevented
    )
      return;
    blockClick.current = false;
    const control = event.target instanceof Element && event.target.closest(interactive);
    if (control && control !== event.currentTarget && event.currentTarget.contains(control))
      return;
    const capture = captureDrag(event.currentTarget, event, axis, (time) =>
      releasePointer(time, true),
    );
    const gesture = beginGesture(coordinate(event), event.timeStamp, {
      ...options,
      release: (target, velocity) => latest.current.release(target, velocity),
    });
    pointer.current = { capture, gesture };
  }
  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (pointer.current?.capture.id === event.pointerId) {
      pointer.current.gesture.move(coordinate(event), event.timeStamp);
    }
  }
  function endDrag(event: PointerEvent<HTMLElement>) {
    if (pointer.current?.capture.id !== event.pointerId) return;
    releasePointer(event.timeStamp, event.type !== "pointerup", coordinate(event));
  }
  function releasePointer(time: number, cancelled: boolean, endPosition?: number) {
    if (!pointer.current) return;
    const { capture, gesture } = pointer.current;
    pointer.current = null;
    capture.release();
    blockClick.current = gesture.finish(time, cancelled, endPosition);
  }

  return {
    style: enabled
      ? {
          ...controlStyle,
          touchAction: axis === "x" ? "pan-y pinch-zoom" : "pan-x pinch-zoom",
          userSelect: "none",
        }
      : {},
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (!blockClick.current || event.detail === 0) return;
      blockClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
