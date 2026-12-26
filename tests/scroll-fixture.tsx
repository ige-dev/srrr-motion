import { StrictMode, useState } from "react";
import {
  BottomSheet,
  Drawer,
  Modal,
  MotionFrame,
  ScrollArea,
  FrameClose,
  type Scrollbar,
} from "srrr-motion";

function Notes() {
  const [long, setLong] = useState(false);
  return (
    <>
      <input aria-label="Draft" />
      <button onClick={() => setLong(!long)}>Toggle rows</button>
      {long && <div style={{ height: 2000 }}>Scrollable content</div>}
      <span>Last row</span>
    </>
  );
}

function recordEntry() {
  document.body.dataset.entryRail = document.querySelector("dialog .simplebar-track")
    ? "early"
    : "deferred";
}

function Examples() {
  const [mode, setMode] = useState<Scrollbar>("auto");
  const [wide, setWide] = useState(false);
  return (
    <>
      <button onClick={() => setMode("always")}>Always</button>
      <button onClick={() => setMode("native")}>Native</button>
      <button onClick={() => setMode("auto")}>Auto</button>
      <ScrollArea label="Notes" style={{ height: 180, width: 300 }} scrollbar={mode}>
        <Notes />
      </ScrollArea>
      <ScrollArea label="Timeline" style={{ width: 240 }} scrollbar={mode}>
        <button
          onClick={() => setWide(!wide)}
          style={{ width: wide ? 1400 : 120, height: 52 }}
        >
          Widen
        </button>
      </ScrollArea>
      <BottomSheet
        trigger="Sheet"
        label="Sheet"
        scrollbar={mode}
        motion="instant"
        snapPoints={[0.5, 0.9]}
        theme={{ scrollbarColor: "#288858", backdrop: "rgba(3, 6, 9, 0.5)" }}
        header="Header"
        footer={<FrameClose>Done</FrameClose>}
      >
        <Notes />
      </BottomSheet>
      <BottomSheet
        label="Animated panel"
        trigger="Animated panel"
        snapPoints={[0.5, 0.9]}
        onAfterOpen={recordEntry}
      >
        <div style={{ height: 1800 }}>Tall list</div>
      </BottomSheet>
      <MotionFrame
        label="Animated custom"
        trigger="Animated custom"
        from={{ y: 150 }}
        style={{ maxHeight: 260 }}
        onAfterOpen={recordEntry}
      >
        <div style={{ height: 1800 }}>Tall list</div>
      </MotionFrame>
      <Drawer label="Drawer" trigger="Drawer" motion="instant" scrollbar="always">
        <Notes />
      </Drawer>
      <Modal label="Modal" trigger="Modal" motion="instant">
        <Notes />
      </Modal>
      <MotionFrame
        label="Custom"
        trigger="Custom"
        from={{ y: 150 }}
        style={{ maxHeight: 250, width: 280, background: "white" }}
      >
        <Notes />
      </MotionFrame>
    </>
  );
}

export const scrollFixture = (
  <StrictMode>
    <Examples />
  </StrictMode>
);
