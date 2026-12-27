import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import type { MotionProfile } from "./tuning.js";
import type { SnapOptions } from "./stops.js";
import type { KeyboardBehavior } from "./keyboard.js";

/** Auto-hide on idle, stay visible on overflow, or keep the browser scrollbar. */
export type Scrollbar = "auto" | "always" | "native";

export type FramePart =
  | "trigger"
  | "layer"
  | "backdrop"
  | "panel"
  | "handle"
  | "indicator"
  | "header"
  | "body"
  | "footer";
export type FrameStyle = CSSProperties & {
  [name: `--${string}`]: string | number | undefined;
};
export type FrameStyles = Partial<Record<FramePart, FrameStyle>>;
export type FrameClassNames = Partial<Record<FramePart, string>>;

/** Shared, serializable surface options. Numeric lengths are CSS pixels. */
export type SurfaceTheme = {
  surface?: string;
  color?: string;
  accent?: string;
  width?: number | string;
  radius?: number | string;
  padding?: number | string;
  border?: string;
  shadow?: string;
  /** A number is a unitless multiplier, e.g. 1.6. */
  lineHeight?: number | string;
};

export type ScrollTheme = SurfaceTheme & {
  /** Defaults to the system foreground for the active color scheme. */
  scrollbarColor?: string;
};

export type MotionFrameTheme = ScrollTheme & {
  /** Default frames use black at 40%. Custom dialogs keep their native backdrop by default. */
  backdrop?: string;
};

export type FrameTheme = MotionFrameTheme & {
  handleColor?: string;
  /** Dimensions of the visible bar. Use handle.size for its touch area. */
  handleLength?: number | string;
  handleThickness?: number | string;
  handleRadius?: number | string;
  headerPadding?: number | string;
  bodyPadding?: number | string;
  footerPadding?: number | string;
  /** Minimum clearance. The device's own safe area wins if larger. */
  safeBottom?: number | string;
  /** Space before the separate footer in an action sheet. */
  actionGap?: number | string;
  divider?: string;
};

export type HandleOptions = {
  /** The hit area in CSS pixels. Also controls width on left and right drawers. */
  size?: number;
  placement?: "inline" | "overlay";
  /** Use false for an empty hit area or supply a non-interactive icon. */
  indicator?: ReactNode;
};

export type InitialFocus = "auto" | "dialog" | "input";
export type Placement = "bottom" | "center" | "left" | "right";
export type ChangeReason = "trigger" | "close" | "backdrop" | "escape" | "drag";

export type FrameProps = MotionProfile &
  SnapOptions & {
    label: string;
    children: ReactNode;
    placement?: Placement;
    scope?: "viewport" | "container";
    /** Fit the visible window and keep editing controls in reach. Defaults to auto. */
    keyboardBehavior?: KeyboardBehavior;
    /** Keep the keyboard closed on entry unless the first editor is explicitly requested. */
    initialFocus?: InitialFocus;
    trigger?: ReactNode;
    triggerProps?: Omit<ComponentPropsWithoutRef<"button">, "children">;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, reason: ChangeReason) => void;
    onAfterOpen?: () => void;
    onAfterClose?: () => void;
    header?: ReactNode;
    footer?: ReactNode;
    /** Allow Escape, backdrop and swipe dismissal where supported. Defaults to true. */
    dismissible?: boolean;
    /** Close a dismissible panel when its backdrop is clicked or tapped. Defaults to true. */
    closeOnBackdrop?: boolean;
    /** Finish the exit before following an ordinary same-tab HTTP(S) link. */
    closeOnNavigate?: boolean;
    /** Remove the backdrop. Container scope also lets pointer input reach the page. */
    backdrop?: boolean;
    draggable?: boolean;
    /** @deprecated Pass handle={false} to remove the grip and its space. */
    showHandle?: boolean;
    handle?: boolean | HandleOptions;
    handleLabel?: string;
    scrollbar?: Scrollbar;
    /** Let an upward pull expand a partially open sheet before its body scrolls. */
    scrollBehavior?: "content-first" | "expand-first";
    motion?: "system" | "instant";
    /** Leave a gap around the surface, in CSS pixels. */
    inset?: number;
    variant?: "attached" | "floating" | "actions";
    theme?: FrameTheme;
    styles?: FrameStyles;
    classNames?: FrameClassNames;
    className?: string;
    style?: FrameStyle;
  };
/** Positions are CSS pixels, rotation is in degrees. */
export type MotionPose = {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
};

/** A partial intermediate pose at a normalized position strictly between 0 and 1. */
export type MotionKeyframe = MotionPose & { at: number };

type CustomPart = "trigger" | "layer" | "panel" | "handle";

export type MotionFrameProps = MotionProfile &
  SnapOptions &
  Pick<
    FrameProps,
    | "label"
    | "children"
    | "trigger"
    | "triggerProps"
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "onAfterOpen"
    | "onAfterClose"
    | "motion"
    | "scrollbar"
    | "keyboardBehavior"
    | "initialFocus"
    | "dismissible"
    | "closeOnBackdrop"
    | "closeOnNavigate"
    | "className"
    | "style"
  > & {
    theme?: MotionFrameTheme;
    from?: MotionPose;
    to?: MotionPose;
    via?: readonly MotionKeyframe[];
    drag?: { handle: ReactNode; label?: string; axis?: "x" | "y"; distance?: number };
    classNames?: Pick<FrameClassNames, CustomPart>;
    styles?: Pick<FrameStyles, CustomPart>;
  };
