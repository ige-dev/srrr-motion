"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowRightFromLine,
  Disc3,
  Play,
  RotateCcw,
  Square,
  Undo2,
} from "lucide-react";
import { useMotionFrame, useNativeMotion } from "srrr-motion/motion";
import { translate, type Language } from "./language";

export function CustomDialog({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLElement>(null);
  const { present, dialogProps, dragProps } = useMotionFrame({
    open,
    axis: "x",
    distance: 240,
    spring: { stiffness: 360, damping: 32 },
    onDismiss: () => setOpen(false),
    onBackdropClick: () => setOpen(false),
    onUpdate(value) {
      if (!card.current) return;
      card.current.style.opacity = String(Math.min(1, Math.max(0, value)));
      card.current.style.transform =
        "translateX(" + (1 - value) * 240 + "px) rotate(" + (1 - value) * 8 + "deg)";
    },
  });
  return (
    <div className="motion-example">
      <button
        className="primary"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        {t("Open custom card", "직접 만든 카드 열기")}
        <ArrowRight size={16} />
      </button>
      {present && (
        <dialog
          {...dialogProps}
          className="native-dialog"
          aria-label={t("Now playing", "재생 중")}
        >
          <section ref={card}>
            <div {...dragProps} className="native-grip">
              {t("Drag right to close", "오른쪽으로 밀어 닫기")}
              <ArrowRightFromLine size={17} />
            </div>
            <Disc3 size={38} aria-hidden />
            <h2>Violet Horizon</h2>
            <p>srrr Studio</p>
            <button onClick={() => setOpen(false)}>{t("Close", "닫기")}</button>
          </section>
        </dialog>
      )}
    </div>
  );
}

export function NumberDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const point = useRef<HTMLSpanElement>(null);
  const reading = useRef<HTMLElement>(null);
  const { start, jump, stop } = useNativeMotion(0, {
    spring: { stiffness: 200, damping: 20 },
    onUpdate(value) {
      if (point.current) point.current.style.transform = "translateX(" + value + "px)";
      if (reading.current) reading.current.textContent = value.toFixed(1) + " px";
    },
  });
  return (
    <div className="motion-example">
      <div className="number-track">
        <span ref={point} />
      </div>
      <strong ref={reading}>0.0 px</strong>
      <div className="number-controls">
        <button onClick={() => start(160)}>
          <Play size={14} />
          {t("Move", "이동")}
        </button>
        <button onClick={() => start(0)}>
          <Undo2 size={14} />
          {t("Return", "돌아오기")}
        </button>
        <button onClick={stop}>
          <Square size={13} />
          {t("Stop", "멈춤")}
        </button>
        <button onClick={() => jump(0)}>
          <RotateCcw size={14} />
          {t("Reset", "초기화")}
        </button>
      </div>
    </div>
  );
}
