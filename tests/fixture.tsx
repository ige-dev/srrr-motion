import { StrictMode, useEffect, useState } from "react";
export { keyboardFixture } from "./keyboard-fixture";
export {
  feedbackFixture,
  overflowFeedbackFixture,
  defaultFeedbackFixture,
  mountFeedbackFixture,
  controlledFeedbackFixture,
  firstWheelFixture,
  themedFeedbackFixture,
} from "./feedback-fixture";
export { navigationFixture } from "./navigation-fixture";
export { transitionFixture } from "./transitions-fixture";
import {
  useMotionFrame,
  useNativeMotion,
  useSnapMotion,
  usePanMotion,
  type PanMotionControls,
  type NativeMotionControls,
} from "srrr-motion/motion";
import { BottomSheet, FrameClose, Modal, useFrame } from "srrr-motion";

declare global {
  interface Window {
    changes: string[];
    renders: number;
    rejectClose?: boolean;
    lastFrame?: number;
    snapValue?: number;
    steps: NativeMotionControls;
    pan: PanMotionControls;
    setUpper: (max: number) => void;
    progressLog: number[];
    testSnap: (index: number) => void;
    setDisabled: (disabled: boolean) => void;
    setInstant: (instant: boolean) => void;
    releaseFixture: () => void;
    openPanel: (open: boolean) => void;
  }
}

export const modalFixture = (
  <StrictMode>
    <Modal
      trigger="Default"
      label="Default"
      onOpenChange={(_, reason) => window.changes.push(reason)}
    >
      <FrameClose>Close</FrameClose>
    </Modal>
    <Modal trigger="Ignore backdrop" label="Ignore backdrop" closeOnBackdrop={false}>
      <FrameClose>Close</FrameClose>
    </Modal>
    <Modal trigger="Explicit only" label="Explicit only" dismissible={false}>
      <FrameClose>Close</FrameClose>
    </Modal>
  </StrictMode>
);

function Content() {
  const { snapIndex } = useFrame();
  useEffect(() => {
    window.renders++;
  });
  return (
    <p>
      Step {snapIndex}
      <FrameClose>Close</FrameClose>
    </p>
  );
}

function Sheet() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    window.openPanel = setOpen;
  }, []);
  return (
    <BottomSheet
      label="Details"
      trigger="Open"
      open={open}
      onOpenChange={setOpen}
      onAfterOpen={() => window.changes.push("open")}
      onAfterClose={() =>
        window.changes.push("closed-" + document.documentElement.style.overflow)
      }
      snapPoints={[0.4, 0.9]}
      header="Details"
    >
      <Content />
    </BottomSheet>
  );
}

export const fixture = (
  <StrictMode>
    <Sheet />
  </StrictMode>
);

function Custom() {
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const { present, dialogProps, dragProps } = useMotionFrame({
    open,
    motion: instant ? "instant" : "system",
    onUpdate(value) {
      window.lastFrame = value;
    },
    onDismiss(reason) {
      window.changes.push(reason);
      if (!window.rejectClose) setOpen(false);
    },
    onAfterOpen() {
      window.changes.push("entered");
    },
    onAfterClose() {
      window.changes.push("exited-" + document.documentElement.style.overflow);
    },
  });
  const counter = useNativeMotion(0, {
    spring: { stiffness: 110, damping: 16 },
    onRest(value) {
      window.changes.push("rest-" + value);
    },
  });
  useEffect(() => {
    window.openPanel = setOpen;
    window.renders++;
  });
  return (
    <>
      <button onClick={() => setOpen(true)}>Launch</button>
      <button
        onClick={() => {
          counter.start(70, { onComplete: () => window.changes.push("stale") });
          counter.start(30, { onComplete: () => window.changes.push("complete") });
        }}
      >
        Retarget
      </button>
      <button
        onClick={() => {
          counter.start(140);
          counter.stop();
        }}
      >
        Stop
      </button>
      <button
        onClick={() => {
          counter.start(35);
          counter.jump(7);
        }}
      >
        Jump
      </button>
      <button onClick={() => window.changes.push("value-" + counter.value.get())}>
        Read
      </button>
      {present && (
        <dialog aria-label="Custom" {...dialogProps}>
          <div {...dragProps}>
            Swipe <button onClick={() => window.changes.push("action")}>Action</button>
          </div>
          <form method="dialog">
            <button>Finish</button>
          </form>
          <button
            onClick={() => {
              setInstant(true);
              setOpen(false);
            }}
          >
            Close instantly
          </button>
        </dialog>
      )}
    </>
  );
}

export const customFixture = (
  <StrictMode>
    <Custom />
  </StrictMode>
);

function SnapFixture() {
  const [index, setIndex] = useState(1);
  const [disabled, setDisabled] = useState(false);
  const [instant, setInstant] = useState(false);
  const steps = useNativeMotion(0, {
    motion: instant ? "instant" : "system",
    onRest: (value) => window.changes.push("rest-" + value),
    onUpdate: (value) => window.progressLog.push(value),
  });
  const snap = useSnapMotion({
    snapPoints: [-90, 0, 150],
    gesture: { projection: 0 },
    snapIndex: index,
    disabled,
    rubberBand: 20,
    onUpdate: (value) => {
      window.snapValue = value;
    },
    onSnapChange(next) {
      window.changes.push("request-" + next);
      if (!window.rejectClose) setIndex(next);
    },
    onSnapComplete: (next) => window.changes.push("settled-" + next),
  });
  useEffect(() => {
    window.renders++;
    window.steps = steps;
    window.testSnap = setIndex;
    window.setDisabled = setDisabled;
    window.setInstant = setInstant;
  });
  return (
    <>
      <div
        {...snap.dragProps}
        {...snap.sliderProps}
        aria-label="Travel stops"
        style={{ ...snap.dragProps.style, height: 90, background: "#eee" }}
      >
        Drag
      </div>
      <button onClick={() => snap.snapTo(2)}>Last</button>
      <button onClick={() => snap.snapTo(0)}>First</button>
    </>
  );
}

export const advancedFixture = (
  <StrictMode>
    <SnapFixture />
  </StrictMode>
);

function DialogStops() {
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const { present, dialogProps, dragProps, snapTo, snapIndex } = useMotionFrame({
    open,
    snapIndex: index,
    dismissible: false,
    distance: 200,
    snapPoints: [0.25, 0.5, 1],
    onUpdate: (value) => {
      window.lastFrame = value;
    },
    onSnapChange(next) {
      window.changes.push("request-" + next);
      if (!window.rejectClose) setIndex(next);
    },
    onSnapComplete: (index) => window.changes.push("settled-" + index),
    onDismiss: (reason) => window.changes.push(reason),
    onAfterOpen: () => window.changes.push("opened"),
    onAfterClose: () => window.changes.push("closed"),
  });
  useEffect(() => {
    window.openPanel = setOpen;
    window.renders++;
  });
  if (!present) return null;
  return (
    <dialog {...dialogProps} aria-label="Stops">
      <div {...dragProps} style={{ ...dragProps.style, height: 60, width: 280 }}>
        Grab
      </div>
      <span>Stop {snapIndex}</span>
      <button onClick={() => snapTo(2)}>Last</button>
      <button onClick={() => snapTo(1)}>Middle</button>
      <button onClick={() => setOpen(false)}>Close</button>
    </dialog>
  );
}
export const stopsFixture = (
  <StrictMode>
    <DialogStops />
  </StrictMode>
);

function FreePan() {
  const [max, setMax] = useState(340);
  const [disabled, setDisabled] = useState(false);
  const [instant, setInstant] = useState(false);
  const pan = usePanMotion({
    min: -80,
    max,
    initial: 40,
    timeConstant: 120,
    rubberBand: 28,
    disabled,
    motion: instant ? "instant" : "system",
    onUpdate: (next) => {
      window.progressLog.push(next);
    },
    onRest: (next) => {
      window.changes.push("rest-" + Math.round(next));
    },
  });
  useEffect(() => {
    window.renders++;
    window.pan = pan;
    window.setUpper = setMax;
    window.setInstant = setInstant;
    window.setDisabled = setDisabled;
  });
  return (
    <div {...pan.dragProps} style={{ ...pan.dragProps.style, height: 120 }}>
      Move
    </div>
  );
}

export const panFixture = (
  <StrictMode>
    <FreePan />
  </StrictMode>
);

export { scrollFixture } from "./scroll-fixture";
export { reorderFixture } from "./reorder-fixture";
export { widgetsFixture } from "./widgets-fixture";
