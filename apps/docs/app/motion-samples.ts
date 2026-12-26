import type { Language } from "./language";

type LabSettings = {
  profile: "ios" | "android";
  stretch: number;
  projection: number;
  adjacent: boolean;
};

export function labSample(lang: Language, settings: LabSettings) {
  const { profile, stretch, projection, adjacent } = settings;
  return `"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useTransform } from "motion/react";
import { motionPresets, useSnapMotion } from "srrr-motion";

export default function Wallet() {
  const cards = ["ZRH", "HND", "DPS"];
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(312);

  useEffect(() => {
    if (!track.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  const { value, snapIndex, dragProps, sliderProps } = useSnapMotion({
    snapPoints: [0, width, width * 2],
    defaultSnapIndex: 1,
    reverse: true,
    rubberBand: ${stretch},
    spring: motionPresets.${profile}.snapSpring,
    gesture: {
      projection: ${projection / 1000},
      snapMode: "${adjacent ? "adjacent" : "projected"}",
    },
  });
  const x = useTransform(value, offset => -offset);

  return (
    <div ref={track} {...dragProps} {...sliderProps}
      aria-label="${lang === "ko" ? "여행 카드" : "Travel cards"}"
      aria-valuetext={cards[snapIndex]}
      style={{ ...dragProps.style, width: "min(312px, 100%)", overflow: "clip" }}>
      <motion.div style={{ x, display: "flex" }}>
        {cards.map(code => (
          <div key={code}
            style={{ flex: "0 0 100%", boxSizing: "border-box", padding: 24 }}>
            ICN → {code}
          </div>
        ))}
      </motion.div>
    </div>
  );
}`;
}

export function advancedSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    pass: `import {
  FrameClose, FrameSnap, MotionFrame, motionPresets,
} from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      {...motionPresets.ios}
      trigger="${t("Open pass", "탑승권 열기")}"
      label="${t("Boarding pass", "탑승권")}"
      from={{ y: 100, opacity: 0, scale: 0.9 }}
      via={[
        { at: 0.4, y: 48, opacity: 1, scale: 0.96 },
        { at: 0.7, y: 12, opacity: 1, scale: 0.99 },
      ]}
      snapPoints={[0.4, 0.7, 1]}
      defaultSnapIndex={1}
      drag={{ handle: "━", distance: 100,
        label: "${t("Pass height", "탑승권 높이")}" }}
      theme={{ padding: 20, radius: 22, surface: "white", color: "#232135" }}
      styles={{ handle: { textAlign: "center", minHeight: 40 } }}
    >
      <h2>ICN → HND</h2>
      <FrameSnap index={0}>${t("Compact", "요약")}</FrameSnap>
      <FrameSnap index={2}>${t("Full pass", "전체")}</FrameSnap>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </MotionFrame>
  );
}`,
    itinerary: `import { BottomSheet, FrameClose, motionPresets } from "srrr-motion";

export default function Itinerary() {
  return (
    <BottomSheet
      {...motionPresets.android}
      trigger="${t("Open itinerary", "일정 열기")}"
      label="${t("Trip itinerary", "여행 일정")}"
      snapPoints={[0.48, 0.92]}
      scrollBehavior="expand-first"
      footer={<FrameClose>${t("Done", "완료")}</FrameClose>}
    >
      {Array.from({ length: 30 }, (_, i) => (
        <p key={i} style={{ paddingBlock: 16 }}>
          ${t("Stop", "방문지")} {i + 1}
        </p>
      ))}
    </BottomSheet>
  );
}`,
    reveal: `"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { useSnapMotion } from "srrr-motion/motion";

export default function InboxItem() {
  const toggle = useRef<HTMLButtonElement>(null);
  const { value, dragProps, snapIndex, snapTo } = useSnapMotion({
    snapPoints: [-96, 0],
    defaultSnapIndex: 1,
    rubberBand: 12,
  });
  const open = snapIndex === 0;

  function close() {
    snapTo(1);
    toggle.current?.focus({ preventScroll: true });
  }

  return (
    <div style={{ position: "relative", overflow: "clip" }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <div {...dragProps}>
        <motion.div style={{ x: value, position: "relative", zIndex: 1,
          background: "white", color: "#232135", padding: 18 }}>
          ICN → HND{" "}
          <button ref={toggle} type="button" aria-expanded={open}
            onClick={() => snapTo(open ? 1 : 0)}>
            ${t("Actions", "작업")}
          </button>
        </motion.div>
      </div>
      <button type="button"
        style={{ position: "absolute", inset: "0 0 0 auto", width: 96 }}
        disabled={!open} aria-hidden={!open} onClick={close}
      >${t("Done", "완료")}</button>
    </div>
  );
}`,
    pan: `"use client";

import { motion, useTransform } from "motion/react";
import { usePanMotion } from "srrr-motion/motion";

export default function Panorama() {
  const { value, dragProps, start } = usePanMotion({
    min: 0, max: 720, initial: 360, reverse: true,
    timeConstant: 280, rubberBand: 30,
  });
  const x = useTransform(value, px => -px);

  return (
    <div>
      <div {...dragProps} style={{ ...dragProps.style, overflow: "clip" }}>
        <motion.div style={{
          x, width: "calc(100% + 720px)", height: 180,
          background: "linear-gradient(115deg, teal, pink, navy)",
        }} />
      </div>
      <button onClick={() => start(0)}>${t("Left", "왼쪽")}</button>
      <button onClick={() => start(360)}>${t("Center", "중앙")}</button>
      <button onClick={() => start(720)}>${t("Right", "오른쪽")}</button>
    </div>
  );
}`,
    sequence: `"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { springFromResponse, useNativeMotion } from "srrr-motion";

export default function Transfer() {
  const [done, setDone] = useState(false);
  const { value, sequence, stop, jump } = useNativeMotion(0);

  function play() {
    setDone(false);
    jump(0);
    sequence([
      { to: 90, spring: springFromResponse(0.45, 0.88) },
      { to: 180, delay: 0.25, spring: springFromResponse(0.5, 1) },
    ], () => setDone(true));
  }

  return (
    <div>
      <motion.div style={{ x: value, width: 24 }}>✈</motion.div>
      <button onClick={play}>${t("Play", "재생")}</button>
      <button onClick={stop}>${t("Stop", "중지")}</button>
      <button onClick={() => { jump(0); setDone(false); }}>
        ${t("Reset", "초기화")}
      </button>
      <span role="status">{done && "${t("Arrived", "도착")}"}</span>
    </div>
  );
}`,
  };
}
