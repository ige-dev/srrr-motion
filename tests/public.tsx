import {
  ScrollArea,
  ReorderList,
  SwipeActions,
  SegmentedControl,
  PullToRefresh,
  type Scrollbar,
  Frame,
  BottomSheet,
  Modal,
  Drawer,
  FrameClose,
  FrameSnap,
  MotionFrame,
  useMotionFrame,
  useNativeMotion,
  useSnapMotion,
  motionPresets,
  springFromResponse,
  type MotionKeyframe,
  type MotionStep,
  type MotionProfile,
  type SnapMotionControls,
  type SnapMotionOptions,
  type GestureSettings,
  useFrame,
  type FrameProps,
  type Spring,
  type ChangeReason,
} from "srrr-motion";

import { useReorder, usePullToRefresh } from "srrr-motion/motion";
import {
  createSpring,
  createInertia,
  createMotionPath,
  pathStyle,
  beginGesture,
  moveItem,
  type Trajectory,
  type Gesture,
  type MotionSample,
} from "srrr-motion/core";

const spring: Spring = { stiffness: 360, damping: 36 };
const common = {
  label: "Hello",
  children: <FrameClose>Close</FrameClose>,
  spring,
} satisfies FrameProps;
const element = (
  <>
    <Frame
      {...common}
      placement="bottom"
      onOpenChange={(_open: boolean, _reason: ChangeReason) => {}}
    />
    <BottomSheet {...common} snapPoints={[0.25, 1] as const} style={{ "--vf-bg": "black" }} />
    <Modal
      {...common}
      trigger="Open"
      theme={{ surface: "#223", color: "white", radius: "1rem", width: 400 }}
      classNames={{ panel: "card" }}
    />
    <BottomSheet
      {...common}
      variant="actions"
      inset={14}
      handle={{ size: 38, indicator: <i />, placement: "overlay" }}
      styles={{ body: { padding: 12 }, backdrop: { "--shade": "black" } }}
    />
    <Drawer {...common} side="left" />
  </>
);

export function Children() {
  const { snapTo, progress, close } = useFrame();
  const value: number = progress.get();
  return (
    <div onClick={() => snapTo(0)} onBlur={close}>
      {value}
      {element}
    </div>
  );
}

// @ts-expect-error Every layer must have an accessible name.
const missingLabel = <Modal>Text</Modal>;
const modalSnap = (
  // @ts-expect-error Snap positions are available only on sheets.
  <Modal label="Title" snapPoints={[1]}>
    Text
  </Modal>
);
const drawerSide = (
  // @ts-expect-error Drawer side must be horizontal.
  <Drawer label="Title" side="top">
    Text
  </Drawer>
);
const drawerActions = (
  // @ts-expect-error The actions layout belongs to bottom sheets.
  <Drawer {...common} variant="actions" />
);
const modalHandle = (
  // @ts-expect-error Centered modals do not have grips.
  <Modal {...common} handle />
);
const invalidTheme = (
  // @ts-expect-error Color tokens take CSS color strings.
  <BottomSheet {...common} theme={{ color: 13 }} />
);
const invalidPart = (
  // @ts-expect-error Use the indicator key for the handle bar.
  <BottomSheet {...common} classNames={{ bar: "test" }} />
);

const gesture: GestureSettings = {
  snapMode: "adjacent",
  projection: 0.14,
  dismissThreshold: 0.48,
};
const profile: MotionProfile = {
  ...motionPresets.ios,
  gesture,
  exitSpring: springFromResponse(0.3),
};
const via: readonly MotionKeyframe[] = [{ at: 0.3, y: 60, scale: 0.96, opacity: 1 }];
const advanced = (
  <MotionFrame
    {...profile}
    label="Custom"
    snapPoints={[0.3, 1]}
    via={via}
    drag={{ handle: "Drag", label: "Position", axis: "x", distance: -300 }}
    onSnapComplete={(index) => void index}
  >
    <FrameSnap index={1} aria-label="Expand" />
  </MotionFrame>
);
const anchored: SnapMotionOptions = {
  snapPoints: [-72, 0],
  axis: "x",
  rubberBand: 18,
  gesture: { snapMode: "adjacent" },
};
export function Advanced() {
  const steps: MotionStep[] = [{ to: 3, delay: 0.1, velocity: 2, spring: profile.spring }];
  const spring = useNativeMotion(0);
  const snap: SnapMotionControls = useSnapMotion(anchored);
  const dialog = useMotionFrame({
    open: true,
    ...profile,
    snapPoints: [0.4, 1],
    onSnapComplete: (index) => snap.snapTo(index),
  });
  return (
    <div
      {...snap.dragProps}
      {...snap.sliderProps}
      aria-label="Position"
      onFocus={() => spring.sequence(steps, () => dialog.snapTo(0))}
    >
      {advanced}
      <BottomSheet {...common} {...profile} scrollBehavior="expand-first" />
    </div>
  );
}
// @ts-expect-error Pixel gestures require explicit stops.
const noStops: SnapMotionOptions = { rubberBand: 12 };
// @ts-expect-error Intermediate poses need an explicit position.
const missingAt: MotionKeyframe = { opacity: 0.3 };
// @ts-expect-error The gesture cannot discard arbitrary portions of the list.
const unknownMode: GestureSettings = { snapMode: "free" };

const modes: Scrollbar[] = ["always", "native", "auto"];
const items = [
  { id: 101, name: "Morning" },
  { id: 102, name: "Evening" },
] as const;
const order = {
  items,
  getKey: (item: (typeof items)[number]) => item.id,
  getLabel: (item: (typeof items)[number]) => item.name,
  onReorder: (next: Array<(typeof items)[number]>) => void next,
};
export function Components() {
  const sort = useReorder(order);
  const feed = usePullToRefresh({
    onRefresh: async (signal) => {
      if (signal.aborted) return;
    },
  });
  return (
    <>
      <ScrollArea label="Feed" scrollbar={modes[0]} viewportRef={feed.viewportRef}>
        <ReorderList
          label="List"
          {...order}
          locale="ko"
          onReorder={(next, { item, from, to }) => {
            moveItem(next, to, from);
            item.id.toFixed();
          }}
        >
          {(item) => <strong>{item.name}</strong>}
        </ReorderList>
      </ScrollArea>
      <PullToRefresh label="Feed" onRefresh={() => feed.refresh()}>
        Refresh
      </PullToRefresh>
      <SwipeActions label="Actions" actions={<button onClick={sort.cancel}>Cancel</button>}>
        Swipe
      </SwipeActions>
      <SegmentedControl<"a" | "b"> label="Select" items={[{ value: "a", label: "First" }]} />
      <Modal {...common} scrollbar="always" theme={{ scrollbarColor: "#288858" }} />
      <MotionFrame {...common} scrollbar="native" />
    </>
  );
}

const curve: Trajectory = createSpring({ from: 0, to: 1 });
const coast: MotionSample = createInertia({ from: 15, min: 0, max: 40, velocity: 70 }).sample(
  50,
);
const style = pathStyle(
  createMotionPath({ to: { x: coast.value } }),
  curve.sample(120).value,
);
const session = (options: Gesture) => beginGesture(0, 0, options);
// @ts-expect-error Scrollbars have exactly three modes.
const badScrollbar: Scrollbar = "on";
const keys = (
  // @ts-expect-error A reorder list needs stable item keys.
  <ReorderList<string> label="List" items={["id"]} getLabel={String} onReorder={() => {}} />
);
// @ts-expect-error An explicit value type rejects unrelated labels.
const period = <SegmentedControl<"month"> label="Period" items={[]} value="week" />;
// @ts-expect-error A trajectory must include a numeric target.
const badTarget = createSpring({ from: 0, to: "10px" });
const badRefresh = (
  // @ts-expect-error A refresh handler must accept a cancellation signal, not a string.
  <PullToRefresh label="Feed" onRefresh={(id: string) => void id}>
    Feed
  </PullToRefresh>
);
