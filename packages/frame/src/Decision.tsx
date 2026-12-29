"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Frame } from "./FrameSurface.js";
import { FloatingConfirm } from "./FloatingConfirm.js";
import { TimeWheel, type TimeWheelProps } from "./TimePicker.js";
import { useBrowserLayout } from "./browser.js";
import { Actions, Mark, PromptBody, promptStyles } from "./FeedbackParts.js";
import {
  labels,
  promptTheme,
  useFeedbackOptions,
  type PromptProps,
} from "./feedback-theme.js";
import { usePrompt } from "./prompt.js";
import { vibrateOnError, type FeedbackHaptics } from "./haptics.js";
import { prepareSound, useOutcomeFeedback, type FeedbackEffects } from "./sound.js";

type Intent = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  destructive?: boolean;
  pendingLabel?: string;
  errorMessage?: string;
};

export type ConfirmProps = Omit<PromptProps, "placement"> &
  Omit<Intent, "title"> &
  FeedbackEffects &
  ({ status: "success"; title?: string } | { status?: "error"; title: string }) & {
    /** A non-blocking card by default. Center and bottom use a modal frame. */
    placement?: "floating" | "center" | "bottom";
    successIcon?: ReactNode;
    errorIcon?: ReactNode;
    onConfirm?: (signal: AbortSignal) => void | boolean | Promise<void | boolean>;
    onResult?: (accepted: boolean) => void;
    successMessage?: string;
    /** Milliseconds before the success view closes. Zero waits for a tap. */
    successDuration?: number;
  };

export type DialogProps = PromptProps &
  Intent & {
    haptics?: FeedbackHaptics;
    /** Include a local time field named "time", submitted as HH:mm. */
    time?: boolean | TimeWheelProps;
    /** Also enables the time field. Use 12 for AM/PM. */
    hourCycle?: 12 | 24;
    children?: ReactNode;
    /** Return a message to keep the form open. Native constraints run first. */
    validate?: (data: FormData) => string | undefined | null;
    onSubmit?: (
      data: FormData,
      signal: AbortSignal,
    ) => void | boolean | Promise<void | boolean>;
    onResult?: (data: FormData | null) => void;
    disabled?: boolean;
  };

type DecisionProps =
  | (ConfirmProps & { kind: "confirm" })
  | (DialogProps & { kind: "dialog"; renderTime?: (busy: boolean) => ReactNode });
type Stage = "idle" | "pending" | "success" | "error";

function Decision(props: DecisionProps) {
  const { description, lang, theme, destructive, icon } = props;
  const placement = props.placement ?? (props.kind === "confirm" ? "floating" : "center");
  const text = labels(lang);
  const confirmation = props.kind === "confirm" ? props : undefined;
  const dialog = props.kind === "dialog" ? props : undefined;
  const title = props.title ?? text.success;
  const [progress, setStage] = useState<Stage>("idle");
  const stage = confirmation?.status ?? progress;
  const [message, setMessage] = useState("");
  const form = useId();
  const request = useRef<AbortController | null>(null);
  const invalid = useRef(false);
  const { open, finish, frame } = usePrompt<boolean | FormData | null>(
    {
      ...props,
      onResult(answer) {
        if (props.kind === "confirm") props.onResult?.(answer === true);
        else props.onResult?.(answer && typeof answer !== "boolean" ? answer : null);
      },
    },
    confirmation ? false : null,
    () => {
      setStage("idle");
      setMessage("");
    },
  );
  const success = stage === "success";
  const busy = stage === "pending";
  const failed = stage === "error";
  const report = confirmation?.status !== undefined;
  const duration = confirmation?.successDuration ?? 1200;
  const complete = useRef(finish);
  useBrowserLayout(() => {
    complete.current = finish;
  });

  // Only a reported status plays a cue. Saving and retrying are silent.
  useOutcomeFeedback(open ? confirmation?.status : undefined, props);
  useBrowserLayout(() => {
    if (!open) return;
    return () => {
      const active = request.current;
      request.current = null;
      active?.abort();
    };
  }, [open]);
  useBrowserLayout(() => {
    if (!open || !success || !(duration > 0) || !Number.isFinite(duration)) return;
    const timer = setTimeout(() => complete.current(true), duration);
    return () => clearTimeout(timer);
  }, [open, success, duration]);

  async function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    event?.stopPropagation();
    if (!open || request.current || busy || success || report) return;
    const data = event ? new FormData(event.currentTarget) : null;
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    setMessage("");
    try {
      if (dialog && data) {
        const issue = dialog.validate?.(data);
        if (issue) {
          setMessage(issue);
          setStage("error");
          vibrateOnError(props.haptics);
          return;
        }
      }
      setStage("pending");
      const accepted = confirmation
        ? await confirmation.onConfirm?.(signal)
        : await dialog?.onSubmit?.(data!, signal);
      if (signal.aborted) return;
      if (accepted === false) throw new Error("Declined");
      if (confirmation) {
        setStage("success");
      } else {
        // A controlled dialog may remain open after saving.
        if (props.open !== undefined) setStage("idle");
        finish(data);
      }
    } catch {
      if (signal.aborted) return;
      setStage("error");
      vibrateOnError(props.haptics);
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  const done = success || report;
  const action = done
    ? text.close
    : busy
      ? (props.pendingLabel ?? text.pending)
      : failed && confirmation
        ? text.retry
        : (props.confirmLabel ?? text.confirm);
  const mark = success ? "success" : failed ? "error" : destructive ? "danger" : "question";
  const activeTitle = success
    ? (confirmation?.successMessage ?? (report ? title : text.success))
    : title;
  const error = failed && !report ? message || props.errorMessage || text.error : undefined;
  function change(next: boolean, reason: Parameters<typeof frame.onOpenChange>[1]) {
    if (next && confirmation?.status) prepareSound(confirmation.status, confirmation.sound);
    if (!next && success) finish(true);
    else frame.onOpenChange(next, reason);
  }

  if (placement === "floating" && confirmation) {
    return (
      <FloatingConfirm
        options={confirmation}
        frame={{ ...frame, onOpenChange: change }}
        stage={stage}
        title={activeTitle}
        error={error}
        action={action}
        onAction={() => (done ? finish(success) : void submit())}
        onCancel={() => finish(false)}
      />
    );
  }
  return (
    <Frame
      {...props}
      {...frame}
      label={activeTitle}
      placement={placement === "bottom" ? "bottom" : "center"}
      handleLabel={props.handleLabel ?? text.handle}
      theme={promptTheme(theme, dialog ? 420 : 360)}
      style={promptStyles(props, props.styles)}
      initialFocus={props.initialFocus ?? (dialog ? "auto" : "dialog")}
      onOpenChange={change}
      footer={
        <Actions
          lang={lang}
          cancel={done ? undefined : (props.cancelLabel ?? text.cancel)}
          onCancel={() => finish(confirmation ? false : null)}
          primary={action}
          danger={!done && destructive}
          form={dialog ? form : undefined}
          busy={busy}
          disabled={dialog?.disabled}
          onSubmit={
            done ? () => finish(success) : confirmation ? () => void submit() : undefined
          }
        />
      }
    >
      <PromptBody
        lang={lang}
        title={activeTitle}
        status={stage}
        icon={
          confirmation && (success || failed || icon === undefined)
            ? ((success
                ? confirmation.successIcon
                : failed
                  ? confirmation.errorIcon
                  : undefined) ?? <Mark key={mark} status={mark} />)
            : icon
        }
        description={success && !report ? undefined : description}
      >
        {dialog && (
          <form
            id={form}
            data-sf-fields=""
            aria-busy={busy}
            onSubmit={submit}
            onInvalidCapture={() => {
              // Native validation fires once per field. Signal once per attempt.
              if (invalid.current || busy || !open) return;
              invalid.current = true;
              // WebKit and Chromium can flush microtasks between invalid events.
              setTimeout(() => {
                invalid.current = false;
              }, 0);
              vibrateOnError(props.haptics);
            }}
          >
            <fieldset disabled={busy}>
              {dialog.children}
              {dialog.renderTime?.(busy)}
            </fieldset>
          </form>
        )}
        {error && (
          <div role="alert" data-sf-error="">
            {error}
          </div>
        )}
        {confirmation && (
          <span data-sf-announcement="" role="status">
            {success ? activeTitle : busy ? action : ""}
          </span>
        )}
      </PromptBody>
    </Frame>
  );
}

export function Confirm(options: ConfirmProps) {
  const props = useFeedbackOptions("confirm", options);
  return <Decision {...props} kind="confirm" />;
}
export function Dialog(options: DialogProps) {
  const props = useFeedbackOptions("dialog", options);
  const { time, hourCycle, lang, motion, children, disabled } = props;
  const field = typeof time === "object" ? time : undefined;
  const withTime = time ?? hourCycle !== undefined;
  return (
    <Decision
      {...props}
      kind="dialog"
      initialFocus={props.initialFocus ?? (withTime && children == null ? "dialog" : "auto")}
      renderTime={
        withTime
          ? (busy) => (
              <TimeWheel
                name="time"
                lang={lang}
                motion={motion}
                {...field}
                hourCycle={hourCycle ?? field?.hourCycle ?? 24}
                disabled={busy || disabled || field?.disabled}
                theme={{
                  ...props.theme,
                  width: "100%",
                  surface: "transparent",
                  color: "inherit",
                  border: "none",
                  shadow: "none",
                  padding: 0,
                  ...field?.theme,
                }}
              />
            )
          : undefined
      }
    />
  );
}
