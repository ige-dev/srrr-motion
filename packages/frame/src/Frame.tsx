"use client";

import { useScrollbars } from "./scroll.js";
import { useFrameExit } from "./navigation.js";
import { useDisclosure } from "./disclosure.js";
import { useRef, useState } from "react";
import type { FrameProps, ChangeReason } from "./types.js";
import type { resolveAppearance } from "./appearance.js";
import { FrameStyles } from "./FrameStyles.js";
import { motionValue } from "motion";
import { FrameContext } from "./context.js";
import { Handle } from "./Handle.js";
import {
  mountDialog,
  refreshNotices,
  useBrowserLayout,
  useMotionPreference,
} from "./browser.js";
import { bindDrag } from "./drag.js";
import { followKeyboard } from "./keyboard-browser.js";
import { connectMotion } from "./motion.js";
import { DEFAULT_EXIT_SPRING, gestureSettings, snapStops, springOptions } from "./physics.js";
import { useStops } from "./stops.js";

type RuntimeProps = Omit<FrameProps, "theme"> & {
  appearance: Omit<ReturnType<typeof resolveAppearance>, "parts">;
};

export function FrameRuntime(props: RuntimeProps) {
  const { id, visible, button, requestClose } = useDisclosure(props);
  const [retained, setRetained] = useState(visible);
  const present = visible || retained;
  const navigation = useFrameExit(
    visible,
    present,
    () => requestClose("close"),
    props.onAfterClose,
    props.closeOnNavigate,
  );
  useBrowserLayout(() => {
    if (visible) setRetained(true);
  }, [visible]);

  return (
    <>
      {button}
      {present && (
        <Layer
          {...props}
          id={id}
          visible={visible}
          requestClose={requestClose}
          navigation={navigation}
          onExit={() => setRetained(false)}
        />
      )}
    </>
  );
}

type LayerProps = RuntimeProps & {
  id: string;
  visible: boolean;
  requestClose: (reason: ChangeReason) => void;
  navigation: ReturnType<typeof useFrameExit>;
  onExit: () => void;
};

function Layer({
  id,
  label,
  visible,
  requestClose,
  navigation,
  onExit,
  onAfterOpen,
  placement = "center",
  scope = "viewport",
  keyboardBehavior = "auto",
  initialFocus,
  children,
  header,
  footer,
  className,
  style,
  snapPoints,
  defaultSnapIndex = 0,
  snapIndex,
  onSnapChange,
  onSnapComplete,
  scrollBehavior = "content-first",
  scrollbar,
  gesture,
  snapSpring,
  exitSpring,
  dismissible = true,
  closeOnBackdrop = true,
  backdrop: showBackdrop = true,
  draggable = true,
  handle,
  styles = {},
  classNames = {},
  appearance,
  handleLabel,
  spring,
  motion = "system",
}: LayerProps) {
  const bottom = placement === "bottom";
  const points = bottom ? snapPoints : undefined;
  const stops = snapStops(points ?? [1]);
  const snap = useStops(
    { snapIndex, defaultSnapIndex, onSnapChange, onSnapComplete },
    stops.length,
    visible,
  );
  const { index, snapTo } = snap;
  const settings = gestureSettings(gesture);
  const multiple = stops.length > 1;
  const drag = draggable && placement !== "center" && (multiple || dismissible);
  const [progress] = useState(() => motionValue(0));
  const reduced = useMotionPreference();
  const instant = motion === "instant" || Boolean(reduced);
  const options = springOptions(spring);
  const settling = snapSpring ? springOptions({ ...options, ...snapSpring }) : options;
  const leaving = exitSpring
    ? springOptions({ ...options, ...exitSpring })
    : spring
      ? options
      : DEFAULT_EXIT_SPRING;
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof connectMotion> | null>(null);
  const entered = useRef(false);
  const { tracks, refresh } = useScrollbars(body, scrollbar, scope, entered);
  const target = visible ? stops[index] : 0;
  const minimum = stops[0];
  const largest = points?.at(-1);
  const floating = multiple && appearance.variant !== "attached";

  // A controlled parent may reject a gesture. Start returning to the current stop;
  // a newly accepted target interrupts that motion from its current position.
  function release(next: number, speed: number) {
    snap.remember(next, speed);
    controller.current?.settle(target, settling, speed, instant, notifyOpen);
    if (next < 0) requestClose("drag");
    else snapTo(next);
  }

  function notifyOpen() {
    if (!entered.current) {
      entered.current = true;
      refresh.current?.();
      latest.current.onAfterOpen?.();
    }
    refreshNotices();
    latest.current.snap.complete();
  }

  const latest = useRef({
    initialFocus,
    release,
    onExit,
    onAfterOpen,
    options,
    settling,
    leaving,
    snap,
    settings,
  });
  useBrowserLayout(() => {
    latest.current = {
      initialFocus,
      release,
      onExit,
      onAfterOpen,
      options,
      settling,
      leaving,
      snap,
      settings,
    };
  });

  useBrowserLayout(() => {
    if (dialog.current) return mountDialog(dialog.current, latest.current.initialFocus);
  }, [scope]);

  useBrowserLayout(() => {
    const animation = connectMotion(
      panel.current!,
      backdrop.current,
      placement,
      progress,
      minimum,
      largest,
      floating,
    );
    controller.current = animation;
    return () => animation.dispose();
  }, [placement, progress, scope, minimum, largest, floating, showBackdrop]);

  useBrowserLayout(() => {
    const layer = panel.current!.parentElement!;
    return followKeyboard(layer, keyboardBehavior, controller.current!.fitKeyboard);
  }, [
    keyboardBehavior,
    placement,
    scope,
    minimum,
    largest,
    floating,
    showBackdrop,
    header != null,
    footer != null,
    drag,
    appearance.hasHandle,
    appearance.overlay,
  ]);

  const stopKey = stops.join(",");
  useBrowserLayout(() => {
    if (!visible) entered.current = false;
    const { options, settling, leaving, snap } = latest.current;
    const velocity = snap.velocity(visible ? index : -1) ?? progress.getVelocity();
    const config = !visible ? leaving : entered.current ? settling : options;
    controller.current?.settle(
      target,
      config,
      visible ? velocity : Math.min(0, velocity),
      instant,
      () => {
        if (!visible) latest.current.onExit();
        else notifyOpen();
      },
    );
  }, [
    visible,
    target,
    index,
    progress,
    stopKey,
    scrollBehavior,
    placement,
    instant,
    scope,
    drag,
    dismissible,
    minimum,
    largest,
    floating,
    showBackdrop,
  ]);

  useBrowserLayout(() => {
    if (!visible || !drag) return;
    return bindDrag({
      panel: panel.current!,
      progress,
      placement,
      stops,
      currentIndex: () => latest.current.snap.index,
      scrollBehavior,
      settings: () => latest.current.settings,
      dismissible,
      travel: () => controller.current!.travel(),
      start: () => controller.current?.start(),
      release: (next, speed) => latest.current.release(next, speed),
    });
  }, [visible, drag, placement, progress, stopKey, scrollBehavior, dismissible, scope]);

  const close = () => requestClose("close");
  const gripVisible = drag && appearance.hasHandle;
  const grip = typeof handle === "object" && handle ? handle : {};
  const content = (
    <FrameContext.Provider
      value={{ close, closeThen: navigation.closeThen, snapIndex: index, snapTo, progress }}
    >
      <FrameStyles />
      {showBackdrop && (
        <div
          style={styles.backdrop}
          className={classNames.backdrop}
          data-vf-backdrop=""
          ref={backdrop}
          aria-hidden="true"
          onClick={() => {
            if (dismissible && closeOnBackdrop) requestClose("backdrop");
          }}
        />
      )}
      <div
        ref={panel}
        data-vf-panel=""
        className={[className, classNames.panel].filter(Boolean).join(" ") || undefined}
        style={{
          ...style,
          ...styles.panel,
          ...(points && { height: points[points.length - 1] * 100 + "%" }),
        }}
      >
        <div data-vf-stack="">
          {gripVisible && (
            <Handle
              points={points}
              label={handleLabel}
              overlay={appearance.overlay}
              indicator={grip.indicator}
              styles={styles}
              classNames={classNames}
            />
          )}
          {header != null && (
            <div
              className={classNames.header}
              style={styles.header}
              data-vf-header=""
              data-vf-grip={drag ? "" : undefined}
            >
              {header}
            </div>
          )}
          {tracks}
          <div ref={body} data-vf-body="" className={classNames.body} style={styles.body}>
            {children}
          </div>
          {footer != null && (
            <div data-vf-footer="" className={classNames.footer} style={styles.footer}>
              {footer}
            </div>
          )}
        </div>
      </div>
    </FrameContext.Provider>
  );

  const attributes = {
    id,
    "aria-label": label,
    "data-vf-layer": scope,
    onClick: navigation.onClick,
    "data-variant": appearance.variant,
    "data-vf-pass-through": scope === "container" && !showBackdrop ? "" : undefined,
    className: classNames.layer,
    style: appearance.layer,
    "data-placement": placement,
    "data-state": visible ? "open" : "closing",
  };
  if (scope === "container") {
    return (
      <div
        {...attributes}
        role="region"
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            dismissible &&
            (event.target as Element).closest("[data-vf-layer]") === event.currentTarget
          ) {
            event.preventDefault();
            event.stopPropagation();
            requestClose("escape");
          }
        }}
      >
        {content}
      </div>
    );
  }
  return (
    <dialog
      {...attributes}
      ref={dialog}
      onSubmit={(event) => {
        const form = event.target;
        if (
          form instanceof HTMLFormElement &&
          form.method === "dialog" &&
          !event.defaultPrevented &&
          form.closest("dialog") === event.currentTarget
        ) {
          event.preventDefault();
          close();
        }
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.stopPropagation();
        event.preventDefault();
        if (dismissible) requestClose("escape");
      }}
    >
      {content}
    </dialog>
  );
}
