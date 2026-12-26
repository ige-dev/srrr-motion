import { StrictMode, useState } from "react";
import {
  BottomSheet,
  Drawer,
  FrameClose,
  Modal,
  MotionFrame,
  ScrollArea,
  useMotionFrame,
} from "srrr-motion";

function Fields() {
  return (
    <>
      <input aria-label="First" />
      <input type="search" aria-label="Search" />
      <input type="text" aria-label="Custom font" style={{ fontSize: 18 }} />
      <div style={{ height: 650 }} />
      <ScrollArea label="Nested" style={{ height: 120 }}>
        <div style={{ height: 340 }} />
        <textarea aria-label="Notes" rows={2} />
        <div style={{ height: 120 }} />
      </ScrollArea>
      <div style={{ height: 200 }} />
      <div role="textbox" aria-label="Rich text" contentEditable />
      <div style={{ height: 240 }} />
      <input aria-label="End" type="email" />
    </>
  );
}

function Headless() {
  const [open, setOpen] = useState(false);
  const { present, dialogProps } = useMotionFrame({
    open,
    motion: "instant",
    onDismiss: () => setOpen(false),
  });
  return (
    <>
      <button
        onClick={(event) => {
          // Match the custom trigger in the public useMotionFrame example.
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        Headless
      </button>
      {present && (
        <dialog {...dialogProps} aria-label="Headless">
          <Fields />
        </dialog>
      )}
    </>
  );
}

function KeyboardCases() {
  const common = {
    motion: "instant" as const,
    header: <FrameClose>Close</FrameClose>,
    children: <Fields />,
    footer: <input aria-label="Reply" />,
    styles: { header: { padding: 12 }, body: { padding: 12 }, footer: { padding: 12 } },
  };
  const sheet = {
    ...common,
    snapPoints: [0.4, 0.92],
    onSnapChange: (i: number) => window.changes.push("snap-" + i),
    onSnapComplete: (i: number) => window.changes.push("done-" + i),
  };
  return (
    <>
      <style>
        {
          "*{box-sizing:border-box}input,textarea,[contenteditable]{padding:8px;width:100%;min-height:40px}"
        }
      </style>
      <BottomSheet {...sheet} label="Default" trigger="Default" />
      <BottomSheet {...sheet} label="Floating" trigger="Floating" variant="floating" />
      <BottomSheet {...sheet} label="Expand" trigger="Expand" keyboardBehavior="expand" />
      <BottomSheet {...sheet} label="Resize" trigger="Resize" keyboardBehavior="resize" />
      <BottomSheet {...sheet} label="Manual" trigger="Manual" keyboardBehavior="none" />
      <BottomSheet
        {...sheet}
        label="Small"
        trigger="Small"
        snapPoints={[0.12, 0.9]}
        header={<div style={{ height: 100 }}>Options</div>}
      />
      <BottomSheet {...common} label="Content" trigger="Content" />
      <Modal {...common} label="Modal" trigger="Modal" />
      <Drawer {...common} label="Drawer" trigger="Drawer" side="left" />
      <MotionFrame
        label="Custom"
        trigger="Custom"
        motion="instant"
        style={{ padding: 14, width: 270, background: "white" }}
      >
        <FrameClose>Close</FrameClose>
        <Fields />
      </MotionFrame>
      <Headless />
      <MotionFrame label="Editor first" trigger="Editor first" motion="instant">
        <input aria-label="First" />
        <FrameClose>Close</FrameClose>
      </MotionFrame>
      <Modal label="Write" trigger="Write" initialFocus="input" motion="instant">
        <input disabled aria-label="Disabled" />
        <input readOnly aria-label="Read only" />
        <input hidden aria-label="Hidden" />
        <textarea aria-label="Message" />
        <FrameClose>Close</FrameClose>
      </Modal>
      <Drawer label="Read" trigger="Read" initialFocus="dialog" motion="instant">
        <FrameClose>Close</FrameClose>
      </Drawer>
      <div style={{ position: "relative", height: 560, marginTop: 24, overflow: "hidden" }}>
        <BottomSheet {...sheet} label="Inline" trigger="Inline" scope="container" />
      </div>
      <div style={{ height: 1600 }} />
    </>
  );
}

export const keyboardFixture = (
  <StrictMode>
    <KeyboardCases />
  </StrictMode>
);
