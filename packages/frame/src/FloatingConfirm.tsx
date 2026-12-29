"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import type { MotionValue } from "motion";
import type { ConfirmProps } from "./Decision.js";
import type { ChangeReason } from "./types.js";
import { surfaceStyle } from "./appearance.js";
import { useBrowserLayout, useMotionPreference } from "./browser.js";
import { useDisclosure } from "./disclosure.js";
import { isEditor } from "./editors.js";
import { useMotionFrame } from "./native.js";
import { useNoticeHost } from "./notice-layout.js";
import { feedbackStyle, labels } from "./feedback-theme.js";
import { FeedbackStyles, Mark, PromptBody } from "./FeedbackParts.js";
import { floating, notices } from "./feedback-styles.js";

type Props = {
  options: ConfirmProps;
  frame: {
    open: boolean;
    onOpenChange: (open: boolean, reason: ChangeReason) => void;
    onAfterClose: () => void;
  };
  stage: "idle" | "pending" | "success" | "error";
  title: string;
  action: string;
  error?: string;
  onAction: () => void;
  onCancel: () => void;
};

export function FloatingConfirm(props: Props) {
  const { options, frame } = props;
  const { id, button } = useDisclosure({ ...options, ...frame });
  // Only subscribe to motion. This card does not own a modal layer or lock the page.
  const { present, progress } = useMotionFrame({
    open: frame.open,
    motion: options.motion,
    spring: options.spring ?? { stiffness: 520, damping: 40, mass: 0.8 },
    exitSpring: options.exitSpring ?? { stiffness: 1100, damping: 46 },
    onAfterOpen: options.onAfterOpen,
    onAfterClose: frame.onAfterClose,
  });
  return (
    <>
      {button}
      {present && <Card {...props} id={id} progress={progress} />}
    </>
  );
}

function Card(props: Props & { id: string; progress: MotionValue<number> }) {
  const { id, frame, stage, title, error, action, progress, onAction, onCancel, options } =
    props;
  const { theme, lang, destructive, status, classNames, styles } = options;
  const text = labels(lang);
  const host = useNoticeHost();
  const node = useRef<HTMLDivElement>(null);
  const last = useRef(props);
  const previousHeight = useRef(0);
  const reduced = useMotionPreference();
  const instant = reduced || options.motion === "instant";
  const success = stage === "success";
  const failed = stage === "error";
  const busy = stage === "pending";
  const compact =
    success &&
    (options.successDuration === undefined ||
      (Number.isFinite(options.successDuration) && options.successDuration > 0));
  const prompt = !success && !failed;
  const cancel =
    !success &&
    !status &&
    (busy ||
      failed ||
      destructive ||
      options.dismissible === false ||
      options.closeOnBackdrop === false ||
      options.cancelLabel != null);
  const dismiss = options.dismissible !== false;
  const outside = dismiss && (options.closeOnBackdrop ?? !failed) && !success;

  useBrowserLayout(() => {
    last.current = props;
  });
  useBrowserLayout(() => {
    const el = node.current;
    if (!el) return;
    function paint(value: number) {
      el!.style.opacity = String(Math.max(0, Math.min(1, value)));
      el!.style.transform =
        "translate3d(0," + 12 * (1 - value) + "px,0) scale(" + (0.98 + 0.02 * value) + ")";
    }
    paint(progress.get());
    return progress.on("change", paint);
  }, [host, progress]);

  // Measure only at state boundaries. Width and height shrink together without
  // a square as wide as the outgoing card on the first success frame.
  useBrowserLayout(() => {
    const el = node.current;
    if (!el) return;
    const from = previousHeight.current;
    const to = el.offsetHeight;
    previousHeight.current = to;
    if (instant || !from || from === to || !el.animate) return;
    const resize = el.animate([{ height: from + "px" }, { height: to + "px" }], {
      duration: 220,
      easing: "cubic-bezier(.18,.8,.22,1)",
    });
    return () => resize.cancel();
  }, [host, stage, compact, instant]);

  useBrowserLayout(() => {
    const el = node.current;
    if (!el) return;
    const opener = document.activeElement;
    if (!compact && !isEditor(opener)) el.focus({ preventScroll: true });
    return () => {
      // An outside tap is allowed to move focus to a new control.
      if (
        opener instanceof HTMLElement &&
        opener.isConnected &&
        (el.contains(document.activeElement) || document.activeElement === document.body)
      ) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [host]);

  useBrowserLayout(() => {
    const el = node.current;
    if (!el || !frame.open) return;
    function press(event: PointerEvent) {
      if (
        !outside ||
        event.button !== 0 ||
        !event.isPrimary ||
        event.composedPath().includes(el!)
      )
        return;
      if (event.target instanceof Element && event.target.closest("[data-sf-host]")) return;
      last.current.frame.onOpenChange(false, "backdrop");
    }
    function key(event: KeyboardEvent) {
      if (
        event.isComposing ||
        event.keyCode === 229 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented ||
        event.repeat
      )
        return;
      if (event.target !== document.body && !el!.contains(event.target as Node)) return;
      if (event.key === "Escape" && dismiss) {
        event.preventDefault();
        event.stopPropagation();
        last.current.frame.onOpenChange(false, "escape");
      } else if (
        event.key === "Enter" &&
        (event.target === el || event.target === document.body)
      ) {
        event.preventDefault();
        event.stopPropagation();
        last.current.onAction();
      }
    }
    document.addEventListener("pointerdown", press, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [host, frame.open, dismiss, outside]);

  if (!host) return null;
  const icon = success
    ? (options.successIcon ?? <Mark status="success" ring />)
    : failed
      ? (options.errorIcon ?? <Mark status="error" ring />)
      : options.icon;
  const size = theme?.successSize ?? 86;
  const style = surfaceStyle({
    ...theme,
    width: compact ? size : (theme?.width ?? 340),
    padding: compact ? 0 : theme?.padding,
  });
  return createPortal(
    <div
      data-sf-anchor="confirm"
      data-vf-no-drag=""
      lang={lang}
      className={classNames?.layer}
      style={{
        ...feedbackStyle({ offset: options.inset, ...theme }),
        ...(instant && { "--sf-animation": "none" }),
        ...styles?.layer,
      }}
      onClick={(event) => event.stopPropagation()}
    >
      <FeedbackStyles name="notices" css={notices} />
      <FeedbackStyles name="floating" css={floating} />
      <div
        ref={node}
        id={id}
        role={compact ? "status" : "dialog"}
        aria-modal={compact ? undefined : false}
        aria-label={title}
        aria-describedby={
          options.description != null && !success ? id + "-description" : undefined
        }
        tabIndex={compact ? undefined : -1}
        data-sf-confirm={stage}
        data-compact={compact || undefined}
        data-state={frame.open ? "open" : "closing"}
        className={
          [options.className, classNames?.panel].filter(Boolean).join(" ") || undefined
        }
        style={{
          ...style,
          height: compact ? size : undefined,
          ...options.style,
          ...styles?.panel,
        }}
      >
        <PromptBody
          lang={lang}
          title={title}
          status={stage}
          icon={icon}
          descriptionId={id + "-description"}
          description={!success ? options.description : undefined}
          className={classNames?.body}
          style={styles?.body}
        >
          {error && (
            <div role="alert" data-sf-error="">
              {error}
            </div>
          )}
          {!compact && (
            <div
              data-sf-actions=""
              lang={lang}
              className={classNames?.footer}
              style={styles?.footer}
            >
              {cancel && (
                <button type="button" disabled={!frame.open} onClick={onCancel}>
                  {options.cancelLabel ?? text.cancel}
                </button>
              )}
              <button
                type="button"
                data-sf-primary={destructive ? "danger" : "accent"}
                data-sf-check={prompt || undefined}
                aria-label={action}
                disabled={busy || !frame.open}
                onClick={onAction}
              >
                {prompt ? <Mark status={busy ? "loading" : "success"} ring /> : action}
              </button>
            </div>
          )}
          {!compact && (
            <span data-sf-announcement="" role="status">
              {busy ? action : success ? title : ""}
            </span>
          )}
        </PromptBody>
      </div>
    </div>,
    host,
  );
}
