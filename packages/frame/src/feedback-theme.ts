import { createContext, useContext } from "react";
import type { FeedbackEffects } from "./sound.js";
import type { FrameStyle, FrameTheme, FrameProps } from "./types.js";

export type FeedbackLanguage = "en" | "ko";
export type FeedbackTheme = FrameTheme & {
  /** Defaults to the platform UI font. Use "inherit" to follow app typography. */
  fontFamily?: string;
  /** Text on the primary action. Pair with accent. */
  onAccent?: string;
  /** Text on a destructive action. Pair with danger. */
  onDanger?: string;
  /** Secondary text such as a description. */
  muted?: string;
  /** Low-contrast background for secondary buttons and fields. */
  subtle?: string;
  /** Color of the success mark. */
  success?: string;
  /** Color of error marks and destructive actions. */
  danger?: string;
  /** Background of the selected time row. Defaults to #eee. */
  selection?: string;
  /** Button corner radius. Defaults to 999px. */
  buttonRadius?: string | number;
  /** Input corner radius. Defaults to 20px. */
  fieldRadius?: string | number;
  /** Diameter of the compact floating success card. Defaults to 86px. */
  successSize?: string | number;
  /** Width-independent gap between a notification and the safe area. */
  offset?: string | number;
};

export type FeedbackOptions = Pick<
  FrameProps,
  "motion" | "spring" | "exitSpring" | "className" | "style"
> & {
  /** Merge individual keys over the provider defaults. Numeric lengths use CSS pixels. */
  theme?: FeedbackTheme;
  /** Built-in labels and time units. Defaults to "en". Use "ko" for Korean. */
  lang?: FeedbackLanguage;
};

type Kind = "toast" | "snackbar" | "confirm" | "dialog" | "timePicker";
export type FeedbackDefaults = Omit<FeedbackOptions, "className" | "style"> &
  FeedbackEffects & {
    /** Override shared theme keys per widget. TimeWheel reads timePicker. Per-call keys win. */
    themes?: Partial<Record<Kind, FeedbackTheme>>;
  };

// A direct component can inherit the same settings as a queued request without
// pulling the queue, sound engine or other widgets into its client bundle.
export const FeedbackSettings = createContext<FeedbackDefaults | null>(null);

export function useFeedbackOptions<T extends FeedbackOptions & FeedbackEffects>(
  kind: Kind,
  props: T,
): T {
  const defaults = useContext(FeedbackSettings);
  if (!defaults) return props;
  return {
    ...props,
    lang: props.lang ?? defaults.lang,
    motion: props.motion ?? defaults.motion,
    spring: props.spring ?? defaults.spring,
    exitSpring: props.exitSpring ?? defaults.exitSpring,
    theme: { ...defaults.theme, ...defaults.themes?.[kind], ...props.theme },
    sound:
      kind === "dialog" || kind === "timePicker"
        ? undefined
        : (props.sound ?? defaults.sound),
    haptics: props.haptics ?? defaults.haptics,
  };
}

export type PromptProps = FeedbackOptions &
  Pick<
    FrameProps,
    | "trigger"
    | "triggerProps"
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "onAfterClose"
    | "onAfterOpen"
    | "initialFocus"
    | "keyboardBehavior"
    | "dismissible"
    | "closeOnBackdrop"
    | "closeOnNavigate"
    | "scrollbar"
    | "styles"
    | "classNames"
    | "inset"
    | "handle"
    | "handleLabel"
  > & { placement?: "center" | "bottom"; confirmLabel?: string; cancelLabel?: string };

/** Hook requests manage visibility and deliver results through the returned handle or promise. */
export type RequestOptions<T> = T extends unknown
  ? Omit<T, "trigger" | "triggerProps" | "open" | "defaultOpen" | "onOpenChange" | "onResult">
  : never;

const units = (value: number | string | undefined) =>
  typeof value === "number" ? value + "px" : value;
export function feedbackStyle(theme: FeedbackTheme = {}): FrameStyle {
  return {
    fontFamily:
      theme.fontFamily ??
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    "--sf-accent": theme.accent,
    "--sf-on-accent": theme.onAccent,
    "--sf-on-danger": theme.onDanger,
    "--sf-muted": theme.muted,
    "--sf-subtle": theme.subtle,
    "--sf-success": theme.success,
    "--sf-danger": theme.danger,
    "--sf-selection": theme.selection,
    "--sf-button-radius": units(theme.buttonRadius),
    "--sf-field-radius": units(theme.fieldRadius),
    "--sf-offset": units(theme.offset),
    "--sf-safe": units(theme.safeBottom),
  };
}

export function promptTheme(theme: FeedbackTheme | undefined, width: number): FrameTheme {
  return {
    width,
    radius: 32,
    accent: "#20784e",
    padding: "20px",
    footerPadding: "var(--sf-footer-padding, 0 20px 20px)",
    ...theme,
  };
}

export function labels(lang: FeedbackLanguage = "en") {
  return lang === "ko"
    ? {
        cancel: "취소",
        confirm: "확인",
        close: "닫기",
        retry: "다시 시도",
        pending: "처리 중",
        success: "완료했어요",
        error: "처리하지 못했어요. 다시 시도해 주세요.",
        time: "시간 선택",
        hour: "시",
        minute: "분",
        period: "오전/오후",
        am: "오전",
        pm: "오후",
        done: "완료",
        handle: "시트 높이",
      }
    : {
        cancel: "Cancel",
        confirm: "Confirm",
        close: "Close",
        retry: "Try again",
        pending: "Working…",
        success: "Done",
        error: "Something went wrong. Try again.",
        time: "Choose a time",
        hour: "Hour",
        minute: "Minute",
        period: "AM or PM",
        am: "AM",
        pm: "PM",
        done: "Done",
        handle: "Sheet height",
      };
}
