import { sliderProps } from "./stops.js";
import { useFrame } from "./context.js";
import { controlStyle } from "./appearance.js";

import type { FrameStyles, FrameClassNames, HandleOptions } from "./types.js";

type HandleProps = {
  points?: readonly number[];
  label?: string;
  overlay: boolean;
  indicator?: HandleOptions["indicator"];
  styles: FrameStyles;
  classNames: FrameClassNames;
};

export function Handle({
  points = [1],
  label,
  overlay,
  indicator,
  styles,
  classNames,
}: HandleProps) {
  const { snapIndex: index, snapTo, close } = useFrame();
  const multiple = points.length > 1;
  return (
    <button
      type="button"
      data-vf-grip=""
      data-vf-handle={overlay ? "overlay" : "inline"}
      style={{ ...controlStyle, ...styles.handle }}
      className={classNames.handle}
      aria-label={label ?? (multiple ? "Resize sheet" : "Close")}
      {...(multiple && sliderProps("y", points.length, index, snapTo))}
      aria-valuetext={multiple ? Math.round(points[index] * 100) + "%" : undefined}
      onClick={() => (multiple ? snapTo((index + 1) % points.length) : close())}
    >
      {indicator !== false && indicator !== null && (
        <span
          aria-hidden="true"
          data-vf-indicator={indicator == null ? "bar" : "custom"}
          className={classNames.indicator}
          style={styles.indicator}
        >
          {indicator}
        </span>
      )}
    </button>
  );
}
