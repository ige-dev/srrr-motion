import { FrameRuntime } from "./Frame.js";
import { resolveAppearance } from "./appearance.js";
import type { FrameProps } from "./types.js";

export function Frame({ theme, ...props }: FrameProps) {
  const { parts, ...appearance } = resolveAppearance({ ...props, theme });
  return <FrameRuntime {...props} styles={parts} appearance={appearance} />;
}
