"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { KeyboardOff } from "lucide-react";
import { resolveKeyboardViewport } from "srrr-motion/core";
import { translate, type Language } from "./language";

export const ReportMovement = createContext<((value: number) => void) | null>(null);

export function KeyboardTools({ lang }: { lang: Language }) {
  const t = translate(lang);
  const report = useContext(ReportMovement);
  const tools = useRef<HTMLDivElement>(null);
  const height = useRef<HTMLElement>(null);
  const gap = useRef<HTMLElement>(null);
  const shift = useRef<HTMLElement>(null);

  // This instrument belongs to the docs only. Never read or store field values.
  useEffect(() => {
    const dialog = tools.current?.closest("dialog");
    if (!report || !dialog) return;
    const initialY = window.scrollY;
    const visual = window.visualViewport;
    const keyboard = (
      navigator as Navigator & {
        virtualKeyboard?: EventTarget & { boundingRect: DOMRectReadOnly };
      }
    ).virtualKeyboard;
    let field: HTMLInputElement | HTMLTextAreaElement | null = null;
    let frame = 0;
    function measure() {
      frame = 0;
      const active = document.activeElement;
      if (
        dialog?.contains(active) &&
        (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)
      )
        field = active;
      if (!innerHeight || !innerWidth || !height.current || !gap.current) return;
      const view = resolveKeyboardViewport({
        width: innerWidth,
        height: innerHeight,
        visual,
        keyboard: keyboard?.boundingRect,
      });
      height.current.textContent = Math.round(view.height) + " px";
      if (shift.current)
        shift.current.textContent = Math.round(window.scrollY - initialY) + " px";
      if (!field?.isConnected) return;
      const below = view.top + view.height - field.getBoundingClientRect().bottom;
      gap.current.textContent = Math.round(below) + " px";
      gap.current.dataset.covered = String(below < -0.5);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    dialog.addEventListener("focusin", schedule, options);
    dialog.addEventListener("scroll", schedule, { ...options, capture: true });
    window.addEventListener("resize", schedule, options);
    window.addEventListener("scroll", schedule, options);
    visual?.addEventListener("scroll", schedule, options);
    visual?.addEventListener("resize", schedule, options);
    keyboard?.addEventListener("geometrychange", schedule, options);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(dialog);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      controller.abort();
      if (!dialog.isConnected || !dialog.open) report(Math.round(window.scrollY - initialY));
    };
  }, [report]);

  if (!report) return null;
  return (
    <div className="device-readout" ref={tools}>
      <span title={t("Visible height", "보이는 높이")}>
        {t("Height", "높이")} <b ref={height}>—</b>
      </span>
      <span title={t("Below input", "입력칸 아래")}>
        {t("Gap", "여백")} <b ref={gap}>—</b>
      </span>
      <span title={t("Page shift", "배경 이동")}>
        {t("Shift", "이동")} <b ref={shift}>0 px</b>
      </span>
      <button
        type="button"
        aria-label={t("Hide keyboard", "키보드 내리기")}
        title={t("Hide keyboard", "키보드 내리기")}
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => {
          const active = document.activeElement;
          if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)
            active.blur();
        }}
      >
        <KeyboardOff size={19} />
      </button>
    </div>
  );
}
