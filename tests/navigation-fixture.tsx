import { StrictMode, useEffect, useState } from "react";
import {
  BottomSheet,
  Drawer,
  FrameClose,
  Modal,
  MotionFrame,
  useFrame,
  useMotionFrame,
  type FrameTheme,
} from "srrr-motion";

const theme = {
  surface: "#1b1930",
  color: "white",
  radius: 16,
  width: 360,
  lineHeight: 1.6,
  headerPadding: 9,
  bodyPadding: "13px 17px",
  footerPadding: 11,
  padding: 14,
  border: "1px solid #adacae",
  scrollbarColor: "#cecece",
  backdrop: "rgb(0 0 0 / 54%)",
  handleLength: 56,
  handleThickness: 6,
  handleRadius: 3,
  safeBottom: 12,
  actionGap: 16,
  divider: "#c5cede",
} satisfies FrameTheme;

function Links() {
  const { closeThen } = useFrame();
  return (
    <>
      <a href="#arrived" onClick={() => window.changes.push("click")}>
        <span>Profile</span>
      </a>
      <a href="/landing?tab=2#top">Page</a>
      <a href="#stopped" onClick={(e) => e.preventDefault()}>
        Veto
      </a>
      <button onClick={() => closeThen(() => window.changes.push("task"))}>After exit</button>
      <FrameClose>Close</FrameClose>
    </>
  );
}

function done() {
  window.changes.push(
    document.querySelector("dialog[open]") ||
      document.documentElement.style.overflow === "hidden"
      ? "locked"
      : "closed",
  );
  sessionStorage.setItem("closed", window.changes.join(","));
}

function Menu({ kind }: { kind: "Drawer" | "Modal" | "BottomSheet" | "MotionFrame" }) {
  const [open, setOpen] = useState(false);
  const Panel = { Drawer, Modal, BottomSheet, MotionFrame }[kind];
  return (
    <Panel
      open={open}
      trigger={kind}
      label={kind}
      theme={theme}
      onOpenChange={(value) => {
        if (!value && window.rejectClose) return;
        if (value) window.openPanel = setOpen;
        setOpen(value);
      }}
      onAfterClose={done}
      {...(kind === "MotionFrame" ? {} : { header: "Menu", footer: "End" })}
    >
      <Links />
    </Panel>
  );
}

function Raw() {
  const [open, setOpen] = useState(false);
  const fx = useMotionFrame({ open, onDismiss: () => setOpen(false), onAfterClose: done });
  return (
    <>
      <button onClick={() => setOpen(true)}>Raw</button>
      {fx.present && (
        <dialog {...fx.dialogProps} aria-label="Raw">
          <a href="#arrived">Profile</a>
        </dialog>
      )}
    </>
  );
}

function Menus() {
  useEffect(() => {
    const change = () => window.changes.push("destination");
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  return (
    <>
      {(["Drawer", "Modal", "BottomSheet", "MotionFrame"] as const).map((kind) => (
        <Menu kind={kind} key={kind} />
      ))}
      <Raw />
      <Drawer label="Normal" trigger="Normal" closeOnNavigate={false}>
        <Links />
      </Drawer>
      <BottomSheet
        theme={theme}
        trigger="Actions"
        label="Actions"
        variant="actions"
        footer={<FrameClose>Done</FrameClose>}
      >
        <button>Copy</button>
        <button>Move</button>
      </BottomSheet>
    </>
  );
}

export const navigationFixture = (
  <StrictMode>
    <Menus />
  </StrictMode>
);
