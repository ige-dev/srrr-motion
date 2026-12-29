import type { FrameProps, FrameStyle, ScrollTheme } from "./types.js";

// Standalone controls can render before any panel stylesheet is mounted.
export const controlStyle = {
  outline: "none",
  WebkitTapHighlightColor: "transparent",
} as const;

const length = (value: string | number | undefined) =>
  typeof value === "number" ? pixels(value) : value;

function pixels(value: number) {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError("Dimensions must be finite and non-negative.");
  return value + "px";
}

// MotionFrame and standalone widgets have no dependency on the preset stylesheet.
export function surfaceStyle(theme?: ScrollTheme): FrameStyle {
  if (!theme) return {};
  return {
    boxSizing: "border-box",
    maxWidth: "100%",
    width: length(theme.width),
    background: theme.surface,
    color: theme.color,
    accentColor: theme.accent,
    border: theme.border,
    borderRadius: length(theme.radius),
    boxShadow: theme.shadow,
    padding: length(theme.padding),
    lineHeight: theme.lineHeight,
    "--vf-accent": theme.accent,
    "--vf-scrollbar": theme.scrollbarColor,
  };
}

// Resolve design tokens once at the component boundary, including on the RSC server.
export function resolveAppearance(props: FrameProps) {
  const { theme = {}, styles = {}, placement = "center", handle, showHandle } = props;
  const variant = props.variant ?? (props.inset ? "floating" : "attached");
  const actions = variant === "actions";
  if (actions && placement !== "bottom")
    throw new RangeError('The actions variant requires placement="bottom".');
  const gap = props.inset ?? (actions ? 10 : variant === "floating" ? 16 : 0);
  const grip = typeof handle === "object" && handle ? handle : {};
  const overlay =
    grip.placement === "overlay" || placement === "left" || placement === "right";
  const hasHandle =
    grip.size !== 0 && handle !== false && (handle !== undefined || (showHandle ?? !actions));
  const layer: FrameStyle = {
    "--vf-bg": theme.surface,
    "--vf-color": theme.color,
    "--vf-accent": theme.accent,
    "--vf-backdrop": theme.backdrop,
    "--vf-handle": theme.handleColor,
    "--vf-scrollbar": theme.scrollbarColor,
    "--vf-radius": length(theme.radius),
    "--vf-width": length(theme.width),
    "--vf-padding": length(theme.padding),
    "--vf-shadow": theme.shadow,
    "--vf-border": theme.border,
    "--vf-line-height": theme.lineHeight,
    "--vf-handle-length": length(theme.handleLength),
    "--vf-handle-thickness": length(theme.handleThickness),
    "--vf-handle-radius": length(theme.handleRadius),
    "--vf-safe-bottom": length(theme.safeBottom),
    "--vf-action-gap": length(theme.actionGap),
    "--vf-divider": theme.divider,
    "--vf-inset": pixels(gap),
    "--vf-grip-size": grip.size !== undefined ? pixels(grip.size) : undefined,
    ...styles.layer,
  };
  // Slot padding can override even the compact header and the action-sheet reset.
  const parts = {
    ...styles,
    ...(theme.headerPadding != null && {
      header: { padding: length(theme.headerPadding), ...styles.header },
    }),
    ...(theme.bodyPadding != null && {
      body: { padding: length(theme.bodyPadding), ...styles.body },
    }),
    ...(theme.footerPadding != null && {
      footer: { padding: length(theme.footerPadding), ...styles.footer },
    }),
  };
  return { variant, overlay, hasHandle, layer, parts };
}
