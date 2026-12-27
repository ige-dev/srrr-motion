"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { KeyboardOff } from "lucide-react";
import { resolveKeyboardViewport } from "srrr-motion/core";
import { translate, type Language } from "./language";

export type KeyboardReport = {
  shift: number;
  peak: number;
  header: number;
  content: number;
  rawHeader: number;
  rawContent: number;
  scroll: number;
  pan: number;
  dip: number | null;
  gap: number | null;
};

export const ReportMovement = createContext<((value: KeyboardReport) => void) | null>(null);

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
    const initialWidth = innerWidth;
    const bar = document.querySelector(".topbar");
    const barTop = bar?.getBoundingClientRect().top ?? 0;
    const line = document.querySelector("#device h2");
    const lineTop = line?.getBoundingClientRect().top ?? 0;
    const panel = dialog.querySelector("[data-vf-panel], [data-vf-surface]");
    let header = 0;
    let content = 0;
    let rawHeader = 0;
    let rawContent = 0;
    let scroll = 0;
    let pan = 0;
    let dip: number | null = null;
    let minimum: number | null = null;
    let start: { top: number; width: number; height: number } | null = null;
    const visual = window.visualViewport;
    const initialOffset = visual?.offsetTop ?? 0;
    const keyboard = (
      navigator as Navigator & {
        virtualKeyboard?: EventTarget & { boundingRect: DOMRectReadOnly };
      }
    ).virtualKeyboard;
    let field: HTMLInputElement | HTMLTextAreaElement | null = null;
    let frame = 0;
    let watchUntil = 0;
    function viewport() {
      return resolveKeyboardViewport({
        width: innerWidth,
        height: innerHeight,
        screenWidth: window.screen.width || undefined,
        scrollY: window.scrollY,
        visual,
        keyboard: keyboard?.boundingRect,
      });
    }

    // A panned visual viewport changes the screen origin. A floating keyboard
    // can also constrain view.top, but it does not shift the screen itself.
    function screenTop(view: ReturnType<typeof viewport>) {
      return Math.min(view.top, Math.max(0, visual?.offsetTop ?? 0));
    }
    const initialTop = innerWidth && innerHeight ? screenTop(viewport()) : 0;

    function begin(event: FocusEvent) {
      const node = event.target;
      if (!(node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) return;
      field = node;
      if (panel && innerHeight && innerWidth) {
        const view = viewport();
        start = {
          top: panel.getBoundingClientRect().top - view.top,
          width: innerWidth,
          height: view.height,
        };
      }
      watchTransition();
    }
    function watchTransition() {
      // Some phones report only the final resize. Sample the first half-second
      // on this opt-in page even if the browser doesn't send a scroll event.
      watchUntil = performance.now() + 550;
      schedule();
    }
    function write(node: HTMLElement, pixels: number) {
      const text = Math.round(pixels) + " px";
      if (node.textContent !== text) node.textContent = text;
    }
    function recordViewport() {
      if (innerWidth !== initialWidth) return;
      scroll = Math.max(scroll, Math.abs(window.scrollY - initialY));
      pan = Math.max(pan, Math.abs((visual?.offsetTop ?? 0) - initialOffset));
    }
    function measure() {
      frame = 0;
      if (dialog?.dataset.state !== "open") return;
      const active = document.activeElement;
      if (!innerHeight || !innerWidth || !height.current || !gap.current) return;
      const view = viewport();
      recordViewport();
      // A scroll correction can leave scrollY unchanged while WebKit moves a
      // fixed header or the article. Keep the original layout coordinates too.
      // Subtracting a provisional viewport offset can hide a matching jump.
      if (innerWidth === initialWidth) {
        const offset = screenTop(view) - initialTop;
        if (bar) {
          const delta = bar.getBoundingClientRect().top - barTop;
          rawHeader = Math.max(rawHeader, Math.abs(delta));
          header = Math.max(header, Math.abs(delta - offset));
        }
        if (line) {
          const delta = line.getBoundingClientRect().top - lineTop;
          rawContent = Math.max(rawContent, Math.abs(delta));
          content = Math.max(content, Math.abs(delta - offset));
        }
      }
      const below = field?.isConnected
        ? view.top + view.height - field.getBoundingClientRect().bottom
        : null;
      if (field && field === active && below !== null) {
        if (start && start.width !== innerWidth) start = null;
        if (start && panel && view.height <= start.height + 1) {
          const drop = panel.getBoundingClientRect().top - view.top - start.top;
          dip = Math.max(dip ?? 0, drop);
        }
        minimum = Math.min(minimum ?? below, below);
      }
      write(height.current, view.height);
      if (shift.current) write(shift.current, Math.max(header, content));
      if (performance.now() < watchUntil) frame = requestAnimationFrame(measure);
      if (below == null) return;
      write(gap.current, below);
      const covered = String(below < -0.5);
      if (gap.current.dataset.covered !== covered) gap.current.dataset.covered = covered;
    }
    function schedule() {
      // Keep short-lived browser offsets even if they settle before paint.
      recordViewport();
      // A previous resize may already have queued a reading. Move it behind
      // the panel's latest layout update, still in the same animation frame.
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    dialog.addEventListener("focusin", begin, options);
    dialog.addEventListener("focusout", watchTransition, options);
    dialog.addEventListener("scroll", schedule, { ...options, capture: true });
    window.addEventListener("resize", schedule, options);
    window.addEventListener("scroll", schedule, { ...options, capture: true });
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
      if (!dialog.isConnected || !dialog.open)
        report({
          shift: Math.round(window.scrollY - initialY),
          peak: Math.round(Math.max(header, content)),
          header: Math.round(header),
          content: Math.round(content),
          rawHeader: Math.round(rawHeader),
          rawContent: Math.round(rawContent),
          scroll: Math.round(scroll),
          pan: Math.round(pan),
          dip: dip === null ? null : Math.round(dip),
          gap: minimum === null ? null : Math.round(minimum),
        });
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
      <span
        title={t(
          "Largest movement of the article or header",
          "본문 또는 상단 메뉴의 최대 이동",
        )}
      >
        {t("Peak", "최대 이동")} <b ref={shift}>0 px</b>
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
