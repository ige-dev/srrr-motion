"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useBrowserLayout } from "./browser.js";
import { prepareSound, useOutcomeFeedback, type FeedbackEffects } from "./sound.js";
import { useNoticeHost } from "./notice-layout.js";
import { alignToastText } from "./toast-text.js";
import { useSpringController } from "./controller.js";
import { useDragSurface } from "./pointer.js";
import { clamp } from "./physics.js";
import { controlStyle, surfaceStyle } from "./appearance.js";
import {
  labels,
  feedbackStyle,
  useFeedbackOptions,
  type FeedbackOptions,
} from "./feedback-theme.js";
import { FeedbackStyles, Mark } from "./FeedbackParts.js";
import { notices, marks } from "./feedback-styles.js";
import type { FrameProps } from "./types.js";

export type NoticeStatus = "success" | "error" | "info" | "loading";
export type NoticeReason = "trigger" | "timeout" | "drag" | "action" | "close" | "escape";
export type ToastProps = FeedbackOptions &
  FeedbackEffects &
  Pick<FrameProps, "trigger" | "triggerProps" | "open" | "defaultOpen" | "onAfterClose"> & {
    message: string;
    status?: NoticeStatus;
    icon?: ReactNode;
    /** Milliseconds. Use zero for a persistent message. Loading persists by default. */
    duration?: number;
    swipe?: boolean;
    closable?: boolean;
    dismissLabel?: string;
    onOpenChange?: (open: boolean, reason: NoticeReason) => void;
  };
export type SnackbarProps = ToastProps & {
  action?: { label: string; onClick: () => void };
};

type NoticeProps = SnackbarProps & { kind: "toast" | "snackbar" };

function useDismissTimer(
  node: HTMLElement | null,
  duration: number,
  close: () => void,
  message: string,
  status: NoticeStatus,
) {
  const latest = useRef(close);
  const pressed = useRef(false);
  useBrowserLayout(() => {
    latest.current = close;
  });
  useBrowserLayout(() => {
    if (!node) {
      pressed.current = false;
      return;
    }
    let remaining = duration;
    let start = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hovered = node.matches(":hover") && matchMedia("(hover:hover)").matches;
    function update() {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        remaining -= performance.now() - start;
      }
      if (
        duration <= 0 ||
        !Number.isFinite(duration) ||
        hovered ||
        pressed.current ||
        document.hidden ||
        node!.contains(document.activeElement)
      )
        return;
      start = performance.now();
      timer = setTimeout(() => latest.current(), Math.max(0, remaining));
    }
    function enter(event: PointerEvent) {
      hovered = event.pointerType === "mouse";
      update();
    }
    function leave() {
      hovered = false;
      update();
    }
    function press() {
      pressed.current = true;
      update();
    }
    function release() {
      if (pressed.current) {
        pressed.current = false;
        update();
      }
    }
    function blur() {
      hovered = false;
      pressed.current = false;
      update();
    }
    function focusOut() {
      queueMicrotask(() => {
        if (node?.isConnected && active) update();
      });
    }
    let active = true;
    node.addEventListener("pointerenter", enter);
    node.addEventListener("pointerleave", leave);
    node.addEventListener("pointerdown", press);
    node.addEventListener("focusin", update);
    node.addEventListener("focusout", focusOut);
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      active = false;
      clearTimeout(timer);
      node.removeEventListener("pointerenter", enter);
      node.removeEventListener("pointerleave", leave);
      node.removeEventListener("pointerdown", press);
      node.removeEventListener("focusin", update);
      node.removeEventListener("focusout", focusOut);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", update);
    };
  }, [node, duration, message, status]);
}

function VisibleNotice(
  props: NoticeProps & {
    open: boolean;
    close: (reason: NoticeReason) => void;
    removed: () => void;
  },
) {
  const {
    kind,
    open,
    message,
    status = "info",
    icon,
    theme,
    action,
    swipe = true,
    motion,
    spring,
    close,
  } = props;
  const toast = kind === "toast";
  const withIcon = toast && icon != null && typeof icon !== "boolean" && icon !== "";
  const duration = props.duration ?? (status === "loading" ? 0 : toast ? 2400 : 5500);
  const closable = props.closable ?? (!toast || duration === 0);
  const host = useNoticeHost();
  const outcome = status === "success" || status === "error" ? status : undefined;
  useOutcomeFeedback(open && host ? outcome : undefined, props);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [distance, setDistance] = useState(76);
  const latest = useRef(props);
  useBrowserLayout(() => {
    latest.current = props;
  });
  const offset = toast ? -distance : distance;
  const { value, start, stop } = useSpringController(
    0,
    {
      motion,
      spring,
      onUpdate(progress) {
        if (!node) return;
        const level = clamp(progress, 0, 1);
        node.style.opacity = String(level);
        node.style.transform =
          "translate3d(0," +
          (1 - progress) * offset +
          "px,0) scale(" +
          (0.97 + level * 0.03) +
          ")";
      },
    },
    open,
  );
  useBrowserLayout(() => {
    if (!node) return;
    const label = withIcon ? node.querySelector<HTMLElement>("[data-sf-message]") : null;
    const fonts = label?.ownerDocument.fonts;
    function measure() {
      setDistance(Math.max(44, node!.offsetHeight + 18));
      if (label) alignToastText(label);
    }
    measure();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    if (label) observer?.observe(label);
    fonts?.addEventListener("loadingdone", measure);
    return () => {
      observer?.disconnect();
      fonts?.removeEventListener("loadingdone", measure);
      label?.style.removeProperty("--sf-ink-offset");
    };
  }, [
    node,
    withIcon,
    message,
    theme?.fontFamily,
    theme?.lineHeight,
    props.className,
    props.style,
  ]);

  useBrowserLayout(() => {
    if (!node) return;
    if (open) start(1);
    else
      start(0, {
        spring: latest.current.exitSpring,
        onComplete: () => latest.current.removed(),
      });
  }, [node, open, start]);

  useDismissTimer(open ? node : null, duration, () => close("timeout"), message, status);
  const drag = useDragSurface("y", open && swipe, {
    progress: value,
    distance: offset,
    stops: [1],
    dismissible: true,
    index: 0,
    gesture: { projection: 0.12, dismissThreshold: 0.36 },
    start: stop,
    release(target, velocity) {
      if (target === -1) close("drag");
      // Controlled parents are allowed to decline a dismissal.
      start(1, { velocity });
    },
  });
  const palette = {
    surface: "#202427",
    color: "#fff",
    accent: "#92edba",
    success: "#84e5b0",
    danger: "#ffaea4",
    ...theme,
  };
  if (!host) return null;
  const messageNode = (
    <span
      data-sf-message=""
      role={status === "error" ? "alert" : "status"}
      aria-atomic="true"
      onPointerDown={(event) => {
        // Let long text scroll instead of dragging the whole notice. Ignore rounding.
        const text = event.currentTarget;
        if (swipe && text.scrollHeight > text.clientHeight + 1) event.stopPropagation();
      }}
    >
      {withIcon && <span data-sf-baseline="" aria-hidden="true" />}
      {message}
    </span>
  );
  return createPortal(
    <div
      data-sf-anchor={kind}
      lang={props.lang}
      data-vf-no-drag=""
      style={{
        ...feedbackStyle(palette),
        ...(motion === "instant" && { "--sf-animation": "none" }),
      }}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close("escape");
        }
      }}
    >
      <FeedbackStyles name="marks" css={marks} />
      <FeedbackStyles name="notices" css={notices} />
      <div
        {...drag}
        ref={setNode}
        data-sf-notice={kind}
        data-state={open ? "open" : "closing"}
        className={props.className}
        style={{ ...surfaceStyle(palette), ...drag.style, ...props.style }}
      >
        {toast ? (
          <span data-sf-toast-content="">
            {withIcon && <span data-sf-toast-icon="">{icon}</span>}
            {messageNode}
          </span>
        ) : (
          <>
            {icon === undefined ? <Mark key={status} status={status} /> : icon}
            {messageNode}
          </>
        )}
        {action && (
          <button
            type="button"
            data-sf-action=""
            disabled={!open}
            onClick={() => {
              if (!open) return;
              close("action");
              action.onClick();
            }}
          >
            {action.label}
          </button>
        )}
        {closable && (
          <button
            type="button"
            data-sf-dismiss=""
            aria-label={props.dismissLabel ?? labels(props.lang).close}
            disabled={!open}
            onClick={() => close("close")}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              width="18"
              height="18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        )}
      </div>
    </div>,
    host,
  );
}

function Notice(options: NoticeProps) {
  const props = useFeedbackOptions(options.kind, options);
  const [local, setLocal] = useState(props.defaultOpen ?? false);
  const open = props.open ?? local;
  const [retained, setRetained] = useState(open);
  const wasVisible = useRef(open);
  useBrowserLayout(() => {
    if (open) {
      setRetained(true);
      wasVisible.current = true;
    } else if (!retained && wasVisible.current) {
      wasVisible.current = false;
      props.onAfterClose?.();
    }
  });
  function change(next: boolean, reason: NoticeReason) {
    if (next === open) return;
    if (props.open === undefined) setLocal(next);
    props.onOpenChange?.(next, reason);
  }
  return (
    <>
      {props.trigger != null && (
        <button
          type="button"
          {...props.triggerProps}
          style={{ ...controlStyle, ...props.triggerProps?.style }}
          onClick={(event) => {
            props.triggerProps?.onClick?.(event);
            if (event.defaultPrevented) return;
            prepareSound(props.status, props.sound);
            change(true, "trigger");
          }}
        >
          {props.trigger}
        </button>
      )}
      {(open || retained) && (
        <VisibleNotice
          {...props}
          open={open}
          close={(reason) => change(false, reason)}
          removed={() => setRetained(false)}
        />
      )}
    </>
  );
}

export function Toast(props: ToastProps) {
  return <Notice {...props} kind="toast" />;
}
export function Snackbar(props: SnackbarProps) {
  return <Notice {...props} kind="snackbar" />;
}
