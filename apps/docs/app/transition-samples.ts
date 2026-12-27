import type { Language } from "./language";
import type { KeyboardBehavior } from "srrr-motion";

export type EffectName = "useFade" | "useFadeUp" | "useZoomUpDown";

export function replySample(lang: Language, mode: KeyboardBehavior) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Comments() {
  return (
    <BottomSheet
      label="${t("Comments", "댓글")}"
      trigger="${t("Open comments", "댓글 열기")}"
      snapPoints={[0.62, 0.96]}
      keyboardBehavior="${mode}"
      header={<FrameClose>${t("Done", "완료")}</FrameClose>}
      footer={
        <input
          aria-label="${t("Your reply", "댓글 입력")}"
          placeholder="${t("Write a reply…", "댓글을 남겨 보세요…")}"
          style={{ width: "100%", boxSizing: "border-box", fontSize: 16 }}
        />
      }
    >
      {Array.from({ length: 24 }, (_, index) => (
        <p key={index}>${t("Comment", "댓글")} {index + 1}</p>
      ))}
    </BottomSheet>
  );
}`;
}

export function effectSample(lang: Language, name: EffectName, value: number) {
  const option =
    name === "useFadeUp"
      ? "distance: " + value
      : name === "useZoomUpDown"
        ? "fromScale: " + value / 100
        : "fromOpacity: " + value / 100;
  return `"use client";

import { useState } from "react";
import { ${name} } from "srrr-motion/motion";

export default function Saved() {
  const [show, setShow] = useState(false);
  const note = ${name}(show, { ${option} });

  return (
    <>
      <button onClick={() => setShow(!show)} aria-expanded={show}>
        {show ? "${lang === "ko" ? "숨기기" : "Hide"}" : "${lang === "ko" ? "보기" : "Show"}"}
      </button>
      {note.present && (
        <div ref={note.ref}>${lang === "ko" ? "여행 일정에 저장했어요." : "Saved to your trip."}</div>
      )}
    </>
  );
}`;
}

export function transitionSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    hero: `"use client";

import { useState } from "react";
import { useHero } from "srrr-motion/motion";

export default function Gallery() {
  const [open, setOpen] = useState(false);
  const hero = useHero(open);
  const art = {
    background: "linear-gradient(120deg, #9185e4, #ffc4ac)",
    display: "block",
  };

  return (
    <div style={{ position: "relative", minHeight: 240 }}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "${t("Collapse", "접기")}" : "${t("Expand", "펼치기")}"}
      </button>
      <span ref={hero.sourceRef} style={{
        ...art, width: 60, height: 60, borderRadius: 14,
      }} />
      {hero.present && (
        <div ref={hero.targetRef} style={{
          ...art, position: "absolute", inset: "44px 0 0",
          borderRadius: 24,
        }} />
      )}
    </div>
  );
}`,
    keyboardForm: `import { Modal, FrameClose } from "srrr-motion";

export default function Delivery() {
  return (
    <Modal label="${t("Delivery", "배송지")}" trigger="${t("Edit address", "주소 수정")}"
      header={<strong>${t("Delivery", "배송지")}</strong>}
      footer={<FrameClose>${t("Done", "완료")}</FrameClose>}>
      <label>${t("Street", "도로명 주소")}
        <input autoComplete="street-address" style={{ fontSize: 16 }} />
      </label>
      <label>${t("Instructions", "배송 요청 사항")}
        <textarea rows={4} style={{ fontSize: 16 }} />
      </label>
    </Modal>
  );
}`,
    keyboardMath: `import { resolveKeyboardViewport } from "srrr-motion/core";

const area = resolveKeyboardViewport({
  width: 390, height: 844, screenWidth: 390, scrollY: 600,
  visual: { width: 390, height: 520, offsetTop: 24, pageTop: 624 },
  keyboard: { x: 0, y: 544, width: 390, height: 300 },
});

// { top: 24, left: 0, width: 390, height: 520 }`,
    transitionMath: `import {
  heroStyle, fadeStyle, fadeUpStyle, zoomUpDownStyle,
} from "srrr-motion/core";

const thumb = { x: 16, y: 40, width: 72, height: 72, radius: 12 };
const detail = { x: 8, y: 80, width: 320, height: 240, radius: 24 };
const p = 0.5;

export const frames = {
  photo: heroStyle(thumb, detail, p),
  backdrop: fadeStyle(p),
  title: fadeUpStyle(p, { distance: 24 }),
  badge: zoomUpDownStyle(p, { fromScale: 0.8 }),
};`,
  };
}
