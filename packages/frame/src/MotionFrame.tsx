"use client";

import { useRef } from "react";
import { FrameContext } from "./context.js";
import { fieldDefaults } from "./FrameStyles.js";
import { isIOSWebKit } from "./editors.js";
import { useScrollbars } from "./scroll.js";
import { surfaceStyle } from "./appearance.js";
import { useDisclosure } from "./disclosure.js";
import { useMotionFrame } from "./native.js";
import { useBrowserLayout } from "./browser.js";
import { pathStyle, type resolvePath } from "./pose.js";
import { sliderProps } from "./stops.js";
import type { MotionFrameProps } from "./types.js";

type Props = Omit<MotionFrameProps, "from" | "via" | "to"> & {
  path: ReturnType<typeof resolvePath>;
};

export function MotionRuntime(props: Props) {
  const {
    label,
    children,
    path,
    drag,
    styles,
    classNames,
    theme,
    dismissible = true,
    closeOnBackdrop = true,
  } = props;
  const { id, visible, button, requestClose } = useDisclosure(props);
  const panel = useRef<HTMLDivElement>(null);
  const entered = useRef(false);

  function paint(progress: number) {
    if (!panel.current) return;
    const { transform, opacity } = pathStyle(path, progress);
    panel.current.style.transform = transform;
    panel.current.style.opacity = String(opacity);
    if (rail.current && !rail.current.hidden) {
      rail.current.style.transform = transform;
      rail.current.style.opacity = String(opacity);
    }
  }

  const count = props.snapPoints?.length ?? 1;
  const { present, progress, dialogProps, dragProps, snapIndex, snapTo, closeThen } =
    useMotionFrame({
      open: visible,
      spring: props.spring,
      snapSpring: props.snapSpring,
      exitSpring: props.exitSpring,
      gesture: props.gesture,
      snapPoints: props.snapPoints,
      snapIndex: props.snapIndex,
      defaultSnapIndex: props.defaultSnapIndex,
      onSnapChange: props.onSnapChange,
      onSnapComplete: props.onSnapComplete,
      dismissible,
      closeOnNavigate: props.closeOnNavigate,
      motion: props.motion,
      keyboardBehavior: props.keyboardBehavior,
      initialFocus: props.initialFocus,
      axis: drag?.axis,
      distance: drag?.distance,
      onDismiss: (reason) => {
        if (dismissible || reason === "close") requestClose(reason);
      },
      onBackdropClick:
        dismissible && closeOnBackdrop ? () => requestClose("backdrop") : undefined,
      onAfterOpen() {
        entered.current = true;
        refresh.current?.();
        props.onAfterOpen?.();
      },
      onAfterClose() {
        entered.current = false;
        props.onAfterClose?.();
      },
      onUpdate: paint,
    });
  const { rail, tracks, refresh } = useScrollbars(panel, props.scrollbar, present, entered);
  // A custom dialog ships without preset CSS. Apply touch defaults before
  // the first visible frame, including the device's safe area.
  useBrowserLayout(() => {
    const surface = panel.current;
    if (!surface || (!isIOSWebKit() && !window.matchMedia("(any-pointer: coarse)").matches))
      return;
    const fields = surface.ownerDocument.createElement("style");
    fields.textContent = fieldDefaults;
    surface.before(fields);
    return () => fields.remove();
  }, [present]);
  // A new pose or freshly mounted element also needs the current position.
  useBrowserLayout(() => paint(progress.get()));

  return (
    <>
      {button}
      {present && (
        <dialog
          {...dialogProps}
          id={id}
          aria-label={label}
          data-vf-motion=""
          data-vf-tint={theme?.backdrop ? "" : undefined}
          data-state={visible ? "open" : "closing"}
          className={classNames?.layer}
          style={{
            border: 0,
            padding: 0,
            overflow: "visible",
            background: "transparent",
            color: "inherit",
            ...(theme && {
              width: theme.width,
              "--vf-backdrop": theme.backdrop,
              "--vf-scrollbar": theme.scrollbarColor,
            }),
            ...styles?.layer,
          }}
        >
          <FrameContext.Provider
            value={{
              close: () => requestClose("close"),
              closeThen,
              snapIndex,
              snapTo,
              progress,
            }}
          >
            {theme?.backdrop && (
              <style>{`@layer srrr { [data-vf-motion][data-vf-tint]::backdrop { background: var(--vf-backdrop); } }`}</style>
            )}
            {tracks}
            <div
              ref={panel}
              data-vf-surface=""
              className={
                [props.className, classNames?.panel].filter(Boolean).join(" ") || undefined
              }
              style={{
                maxHeight:
                  "calc(var(--vf-keyboard-height, min(100dvh, var(--vf-focus-height, 100dvh)) - var(--vf-bottom-safe, env(safe-area-inset-bottom, 0px))) - env(safe-area-inset-top, 0px) - min(32px, var(--vf-keyboard-height, 600px) * 0.06))",
                overflow: "auto",
                overscrollBehavior: "contain",
                ...surfaceStyle(theme),
                ...(theme?.width != null && { width: "100%" }),
                ...props.style,
                ...styles?.panel,
              }}
            >
              {drag && (dismissible || count > 1) && (
                <div
                  {...dragProps}
                  {...(count > 1 && sliderProps(drag.axis ?? "y", count, snapIndex, snapTo))}
                  aria-label={count > 1 ? (drag.label ?? label) : undefined}
                  data-vf-drag=""
                  className={classNames?.handle}
                  style={{ cursor: "grab", ...styles?.handle, ...dragProps.style }}
                >
                  {drag.handle}
                </div>
              )}
              {children}
            </div>
          </FrameContext.Provider>
        </dialog>
      )}
    </>
  );
}
