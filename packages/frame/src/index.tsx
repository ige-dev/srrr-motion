import { Frame } from "./FrameSurface.js";
import { MotionRuntime } from "./MotionFrame.js";
import { createMotionPath } from "./pose.js";
import type { FrameProps, MotionFrameProps } from "./types.js";

export type {
  FrameProps,
  InitialFocus,
  MotionFrameProps,
  MotionPose,
  MotionKeyframe,
  FrameStyle,
  FrameStyles,
  FrameClassNames,
  FramePart,
  Scrollbar,
  FrameTheme,
  SurfaceTheme,
  ScrollTheme,
  MotionFrameTheme,
  HandleOptions,
  ChangeReason,
  Placement,
} from "./types.js";
export { PullToRefresh, type PullToRefreshProps } from "./PullToRefresh.js";
export { SwipeActions, type SwipeActionsProps } from "./SwipeActions.js";
export {
  SegmentedControl,
  type Segment,
  type SegmentedControlProps,
} from "./SegmentedControl.js";
export { usePullToRefresh, type RefreshOptions, type RefreshState } from "./native.js";
export {
  ReorderList,
  useReorder,
  type ReorderOptions,
  type ReorderChange,
  type ReorderListProps,
} from "./reorder.js";
export { ScrollArea, type ScrollAreaProps } from "./scroll.js";
export { FrameClose, FrameSnap, useFrame, type FrameControls } from "./context.js";
export {
  useNativeMotion,
  useHero,
  useFade,
  useFadeUp,
  useZoomUpDown,
  useZoom,
  type HeroOptions,
  type HeroControls,
  type TransitionControls,
  type TransitionOptions,
  type FadeOptions,
  type FadeUpOptions,
  type ZoomUpDownOptions,
  usePanMotion,
  type PanMotionControls,
  type PanMotionOptions,
  useSnapMotion,
  type SnapMotionOptions,
  type SnapMotionControls,
  type MotionStep,
  useMotionFrame,
  type MotionFrameOptions,
  type NativeMotionOptions,
  type MotionTarget,
  type NativeMotionControls,
  type MotionFrameControls,
} from "./native.js";
export type { Spring, GestureSettings } from "./physics.js";
export type { KeyboardBehavior } from "./keyboard.js";
export { motionPresets, springFromResponse, type MotionProfile } from "./tuning.js";

type NoSnaps =
  | "snapPoints"
  | "defaultSnapIndex"
  | "snapIndex"
  | "onSnapChange"
  | "onSnapComplete"
  | "scrollBehavior"
  | "snapSpring";
export type BottomSheetProps = Omit<FrameProps, "placement">;
export type DrawerProps = Omit<BottomSheetProps, NoSnaps | "variant"> & {
  side?: "left" | "right";
  variant?: "attached" | "floating";
};
export type ModalProps = Omit<
  DrawerProps,
  "side" | "handle" | "showHandle" | "handleLabel" | "draggable"
>;

export { Frame };
export {
  Toast,
  Snackbar,
  type ToastProps,
  type SnackbarProps,
  type NoticeReason,
  type NoticeStatus,
} from "./Notice.js";
export { Confirm, Dialog, type ConfirmProps, type DialogProps } from "./Decision.js";
export {
  TimePicker,
  TimeWheel,
  type TimePickerProps,
  type TimeWheelProps,
} from "./TimePicker.js";
export {
  playFeedback,
  playFeedbackSound,
  type FeedbackSound,
  type FeedbackHaptics,
  type FeedbackEffects,
} from "./sound.js";
export type { FeedbackOutcome } from "./cue.js";
export type { FeedbackTheme, FeedbackLanguage } from "./feedback-theme.js";
export {
  SrrrMotionProvider,
  useFeedback,
  useToast,
  useSnackbar,
  useConfirm,
  useDialog,
  useTimePicker,
  type SrrrMotionProviderProps,
  type FeedbackApi,
  type NoticeHandle,
  type ToastOptions,
  type SnackbarOptions,
  type ConfirmOptions,
  type DialogOptions,
  type TimePickerOptions,
} from "./SrrrMotionProvider.js";
export { createTimeSlots, nearestTime, type TimeSlot, type TimeConstraints } from "./time.js";

export function BottomSheet(props: BottomSheetProps) {
  return <Frame {...props} placement="bottom" />;
}
export function Modal(props: ModalProps) {
  return <Frame {...props} placement="center" />;
}
export function Drawer({ side = "right", ...props }: DrawerProps) {
  return <Frame {...props} placement={side} />;
}

/** A server-compatible dialog with your own markup, positions and visual design. */
export function MotionFrame({ from, via, to, ...props }: MotionFrameProps) {
  const path = createMotionPath({ from, via, to });
  return <MotionRuntime {...props} path={path} />;
}
