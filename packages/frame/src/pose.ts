import { clamp } from "./physics.js";
import type { MotionPose, MotionKeyframe } from "./types.js";

export function resolvePose(pose: MotionPose = {}, initial = false): Required<MotionPose> {
  const { x = 0, y = 0, scale = 1, rotate = 0, opacity = initial ? 0 : 1 } = pose;
  if (
    ![x, y, scale, rotate, opacity].every(Number.isFinite) ||
    scale < 0 ||
    opacity < 0 ||
    opacity > 1
  ) {
    throw new RangeError(
      "Use finite motion values, a non-negative scale and opacity between 0 and 1.",
    );
  }
  return { x, y, scale, rotate, opacity };
}

export function poseStyle(
  from: Required<MotionPose>,
  to: Required<MotionPose>,
  progress: number,
) {
  const mix = (key: keyof MotionPose) => from[key] + (to[key] - from[key]) * progress;
  return {
    transform: `translate3d(${mix("x")}px, ${mix("y")}px, 0) rotate(${mix("rotate")}deg) scale(${Math.max(0, mix("scale"))})`,
    opacity: clamp(mix("opacity"), 0, 1),
  };
}

export type PosePoint = { at: number; pose: Required<MotionPose> };

// Fill missing channels from the straight path. Resolve this once at the
// component boundary, including on an RSC server.
export function resolvePath(
  from: Required<MotionPose>,
  via: readonly MotionKeyframe[] = [],
  to: Required<MotionPose>,
): PosePoint[] {
  const path = [{ at: 0, pose: from }];
  for (const { at, ...pose } of via) {
    if (!Number.isFinite(at) || at <= path[path.length - 1].at || at >= 1)
      throw new RangeError("via positions must increase strictly between 0 and 1.");
    const mix = (key: keyof MotionPose) =>
      pose[key] ?? from[key] + (to[key] - from[key]) * at;
    path.push({
      at,
      pose: resolvePose({
        x: mix("x"),
        y: mix("y"),
        scale: mix("scale"),
        rotate: mix("rotate"),
        opacity: mix("opacity"),
      }),
    });
  }
  path.push({ at: 1, pose: to });
  return path;
}

export type MotionPath = {
  from?: MotionPose;
  via?: readonly MotionKeyframe[];
  to?: MotionPose;
};

/** Compile a serializable path once, then sample it at any progress. */
export function createMotionPath({ from, via, to }: MotionPath = {}) {
  return resolvePath(resolvePose(from, true), via, resolvePose(to));
}

export function pathStyle(path: readonly PosePoint[], progress: number) {
  if (path.length < 2 || !Number.isFinite(progress))
    throw new RangeError("A path requires at least two poses and finite progress.");
  let end = 1;
  while (end < path.length - 1 && progress > path[end].at) end++;
  const a = path[end - 1],
    b = path[end];
  return poseStyle(a.pose, b.pose, (progress - a.at) / (b.at - a.at));
}
