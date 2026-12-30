import { version, type ReactNode, type CSSProperties } from "react";
import { feedback, feedbackId, marks } from "./feedback-styles.js";
import type { FrameProps } from "./types.js";
import type { FeedbackOptions } from "./feedback-theme.js";
import { feedbackStyle } from "./feedback-theme.js";

export function FeedbackStyles({ name, css }: { name: string; css: string }) {
  const resource =
    Number.parseInt(version, 10) >= 19 ? { href: feedbackId + name, precedence: "srrr" } : {};
  return (
    <style
      {...resource}
      data-srrr-feedback={name}
      dangerouslySetInnerHTML={{ __html: css }}
    />
  );
}

export function Mark({
  status,
  ring = false,
}: {
  ring?: boolean;
  status: "success" | "error" | "loading" | "question" | "danger" | "info";
}) {
  return (
    <span data-sf-mark={status} data-sf-ring={ring || undefined} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth={ring ? 1.7 : 2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ring && status !== "loading" && <circle cx="12" cy="12" r="10" pathLength={1} />}
        {status === "loading" ? (
          <path d="M12 3a9 9 0 1 1-8.5 6" />
        ) : status === "success" ? (
          <path
            pathLength={1}
            d={ring ? "m7.5 12 3.1 3.1 6-6.2" : "m4.5 12.3 4.8 4.9L19.6 6.8"}
          />
        ) : status === "error" ? (
          <path pathLength={1} d={ring ? "m9 9 6 6m0-6-6 6" : "m6 6 12 12M18 6 6 18"} />
        ) : status === "danger" ? (
          <path d="M12 5v9m0 4.8h.01" />
        ) : status === "question" ? (
          <path d="M7.8 8.1a4.2 4.2 0 1 1 6.6 3.5C12.5 13 12 13.4 12 15m0 4h.01" />
        ) : (
          <>
            <circle cx="12" cy="12" r="9" strokeWidth="1.8" />
            <path d="M12 16v-5m0-3h.01" />
          </>
        )}
      </svg>
    </span>
  );
}

export function Actions({
  lang,
  cancel,
  primary,
  onCancel,
  onSubmit,
  form,
  busy,
  danger,
  disabled,
}: {
  lang?: string;
  cancel?: string;
  primary: string;
  onCancel?: () => void;
  onSubmit?: () => void;
  form?: string;
  busy?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <div data-sf-actions="" lang={lang}>
      {cancel && (
        <button type="button" onClick={onCancel}>
          {cancel}
        </button>
      )}
      <button
        type={form ? "submit" : "button"}
        form={form}
        data-sf-primary={danger ? "danger" : "accent"}
        onClick={onSubmit}
        disabled={busy || disabled}
      >
        {busy && <Mark status="loading" />}
        {primary}
      </button>
    </div>
  );
}

export function PromptBody({
  lang,
  title,
  description,
  descriptionId,
  className,
  style,
  children,
  icon,
  status,
}: {
  lang?: string;
  title: string;
  description?: ReactNode;
  descriptionId?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  icon?: ReactNode;
  status?: string;
}) {
  return (
    <div data-sf-prompt={status ?? "idle"} lang={lang} className={className} style={style}>
      <FeedbackStyles name="marks" css={marks} />
      <FeedbackStyles name="prompts" css={feedback} />
      {icon && <div data-sf-icon="">{icon}</div>}
      <h2 data-sf-title="">{title}</h2>
      {description != null && (
        <div data-sf-description="" id={descriptionId}>
          {description}
        </div>
      )}
      {children}
    </div>
  );
}

export function promptPanelProps({
  theme,
  style,
  motion,
  styles,
  className,
  scrollbar,
}: FeedbackOptions & Pick<FrameProps, "styles" | "scrollbar">) {
  return {
    // Keep native scrolling without loading a rail unless the caller requests one.
    scrollbar: scrollbar ?? ("native" as const),
    className: scrollbar
      ? className
      : ["srrr-prompt-scroll", className].filter(Boolean).join(" "),
    style: {
      ...feedbackStyle(theme),
      ...(motion === "instant" && { "--sf-animation": "none" }),
      ...style,
      ...styles?.panel,
    },
  };
}
