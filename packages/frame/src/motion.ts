import type { MotionValue } from "motion";
import { animateValue } from "./spring.js";
import { fitSheet, sheetFraction, type KeyboardBehavior } from "./keyboard.js";
import { clamp, type Spring } from "./physics.js";
import type { Placement } from "./types.js";

// Animate at the largest stop. Resize the scroll area only when settling.
export function connectMotion(
  panel: HTMLElement,
  backdrop: HTMLElement | null,
  placement: Placement,
  progress: MotionValue<number>,
  minimum: number,
  largest?: number,
  floating = false,
) {
  const floatingMax = floating ? largest : undefined;
  const stack = panel.querySelector<HTMLElement>("[data-vf-stack]")!;
  const vertical = placement === "bottom";
  const body = vertical ? stack.querySelector<HTMLElement>(":scope > [data-vf-body]") : null;
  const sign = placement === "left" ? -1 : 1;
  const original = { maxHeight: panel.style.maxHeight, clipPath: panel.style.clipPath };
  let footer: HTMLElement | null = null;
  let height = 0;
  let resize: ResizeObserver | undefined;
  let moving = false;
  let opacity = 0;
  let fade: { from: number; to: number; opacity: number } | undefined;
  let gapStart: number | undefined;
  let fit: ReturnType<typeof fitSheet> | undefined;
  let cancel: (() => void) | undefined;

  const fraction = (value: number) =>
    sheetFraction(clamp(value, 0, 1), minimum, fit?.first ?? minimum);
  const dim = (visible: number) => Math.min(1, visible * (placement === "center" ? 1 : 2));

  function paint(value: number) {
    const visible = fraction(value);
    if (backdrop) {
      if (fade) {
        const t = clamp((value - fade.from) / (fade.to - fade.from), 0, 1);
        opacity = fade.opacity + (dim(fraction(fade.to)) - fade.opacity) * t;
      } else opacity = dim(visible);
      backdrop.style.opacity = String(opacity);
    }
    if (placement === "center") {
      panel.style.opacity = String(visible);
      panel.style.transform = `translate3d(0, ${(1 - visible) * 14}px, 0) scale(${0.95 + value * 0.05})`;
      return;
    }
    // A floating card keeps its bottom gap at every stop. Only cross the gap when
    // dismissing below the first stop. Clip the excess height while in motion.
    const restingCard = floatingMax && !moving && visible > 0;
    const hidden = restingCard ? 0 : 1 - visible;
    const gap = gapStart ?? fit?.first ?? minimum;
    const leaving = gap > 0 ? Math.max(0, 1 - visible / gap) : 0;
    const offset = `calc(${sign * hidden * 100}% + var(--vf-travel-gap, var(--vf-inset, 0px)) * ${sign * leaving})`;
    if (!vertical) {
      panel.style.transform = `translate3d(${offset},0,0)`;
      return;
    }
    panel.style.transform = `translate3d(0,${offset},0)`;
    if (!moving) return;
    const clipped = 1 - Math.max(visible, fit?.first ?? minimum);
    if (floatingMax)
      panel.style.clipPath = `inset(0 0 ${clipped * 100}% round var(--vf-radius,32px))`;
    if (footer) footer.style.transform = `translateY(${-clipped * height}px)`;
  }

  function start() {
    cancel?.();
    if (moving) return;
    moving = true;
    if (vertical) {
      footer = stack.querySelector<HTMLElement>(":scope > [data-vf-footer]");
      stack.style.height = "100%";
      if (floatingMax) panel.style.maxHeight = original.maxHeight;
      // Only a moving sheet with a pinned footer needs a pixel measurement.
      if (footer) {
        height = panel.offsetHeight;
        resize ??= new ResizeObserver(() => {
          const next = panel.offsetHeight;
          if (next === height) return;
          height = next;
          paint(progress.get());
        });
        resize.observe(panel);
      }
    }
    panel.style.willChange = "transform";
    paint(progress.get());
  }

  function rest(value: number) {
    const visible = fraction(value);
    if (floatingMax) {
      panel.style.clipPath = original.clipPath;
      panel.style.maxHeight = visible
        ? fit
          ? fit.height * visible + "px"
          : floatingMax * visible * 100 + "%"
        : original.maxHeight;
    } else if (vertical) stack.style.height = visible * 100 + "%";
    if (footer) footer.style.transform = "";
    paint(value);
  }

  function settle(
    target: number,
    spring: Required<Spring>,
    velocity: number,
    instant: boolean,
    done?: () => void,
  ) {
    if (target === 0 && gapStart === 0) gapStart = Math.max(0.001, fraction(progress.get()));
    // A full-height panel normally saturates the scrim halfway up. On exit
    // fade from its actual opacity, including a partial drag or a reversal.
    const from = progress.get();
    if (backdrop && (target === 0 || fade))
      fade = from === target ? undefined : { from, to: target, opacity };
    start();
    const finish = () => {
      // The moving sheet uses the tallest viewport. Preserve a scroll to the
      // last row when a shorter stop takes over, including during first entry.
      const atEnd =
        body &&
        target > 0 &&
        target < 1 &&
        body.scrollTop > 0 &&
        body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
      moving = false;
      fade = undefined;
      gapStart = undefined;
      resize?.disconnect();
      panel.style.willChange = "auto";
      rest(target);
      if (atEnd) body.scrollTop = body.scrollHeight;
      done?.();
    };
    cancel = animateValue(progress, target, spring, velocity, instant, finish, target === 0);
  }

  const unsubscribe = progress.on("change", paint);
  paint(progress.get());
  return {
    start() {
      // Cross a floating card's outer gap only after release. During the drag
      // the grip moves exactly one CSS pixel for each pixel of pointer travel.
      gapStart = 0;
      start();
    },
    settle,
    fitKeyboard(
      behavior: KeyboardBehavior,
      available: number,
      before: number,
      required: number,
    ) {
      if (!largest || (!fit && available === 0)) return;
      const next =
        available > 0
          ? fitSheet(behavior, available, before, minimum, largest, required)
          : undefined;
      if (next?.height === fit?.height && next?.first === fit?.first) return;
      fit = next;
      panel.style.height = fit ? fit.height + "px" : largest * 100 + "%";
      if (moving) paint(progress.get());
      else rest(progress.get());
    },
    travel() {
      if (!vertical) return { pixels: panel.offsetWidth, first: minimum };
      const portion = floatingMax && !moving ? fraction(progress.get()) || 1 : 1;
      return { pixels: panel.offsetHeight / portion, first: fit?.first ?? minimum };
    },
    dispose() {
      cancel?.();
      resize?.disconnect();
      unsubscribe();
      if (placement === "center") panel.style.opacity = "";
      if (vertical) stack.style.height = "";
      if (fit && largest && panel.style.height === fit.height + "px")
        panel.style.height = largest * 100 + "%";
      if (footer) footer.style.transform = "";
      if (floatingMax) Object.assign(panel.style, original);
    },
  };
}
