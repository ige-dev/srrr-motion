"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useBrowserLayout } from "./browser.js";
import { useSnapMotion } from "./snap-motion.js";
import { Frame } from "./FrameSurface.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { surfaceStyle } from "./appearance.js";
import { Actions, FeedbackStyles, PromptBody, promptStyles } from "./FeedbackParts.js";
import {
  feedbackStyle,
  useFeedbackOptions,
  labels,
  promptTheme,
  type FeedbackOptions,
  type PromptProps,
} from "./feedback-theme.js";
import { usePrompt } from "./prompt.js";
import { wheel } from "./feedback-styles.js";
import { clamp } from "./physics.js";
import {
  closest,
  createTimeSlots,
  formatTime,
  nearestTime,
  twoDigits,
  type TimeConstraints,
  type TimeSlot,
} from "./time.js";

type TimeValue = TimeConstraints & {
  /** Values are always 24-hour HH:mm, including when the face uses AM/PM. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Defaults to 00–23. Set 12 to add an AM/PM control. Stored values stay HH:mm. */
  hourCycle?: 12 | 24;
  name?: string;
  disabled?: boolean;
};

export type TimeWheelProps = TimeValue & FeedbackOptions;
export type TimePickerProps = TimeValue &
  PromptProps & {
    title?: string;
    onResult?: (value: string | null) => void;
  };

const ROW = 44;

function WheelColumn({
  label,
  values,
  selected,
  render,
  select,
  disabled,
  motion,
  spring,
}: {
  label: string;
  values: readonly number[];
  selected: number;
  render: (n: number) => string;
  select: (n: number) => void;
  disabled?: boolean;
} & Pick<FeedbackOptions, "motion" | "spring">) {
  const host = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const index = values.indexOf(selected);
  const locked = disabled || values.length === 1;
  const position = (offset: number) => "translate3d(0," + -offset + "px,0)";
  // React paints the initial row on the server. Motion owns subsequent frames.
  const [initial] = useState(() => position(index * ROW));
  const { value, dragProps, snapTo } = useSnapMotion({
    axis: "y",
    reverse: true,
    disabled: locked,
    snapIndex: index,
    snapPoints: values.length > 1 ? values.map((_, i) => i * ROW) : [0, ROW],
    onSnapChange(next) {
      select(values[next]);
    },
    motion,
    spring: { stiffness: 475, damping: 39, ...spring },
    rubberBand: 22,
    gesture: { projection: 0.115 },
    onUpdate(offset) {
      if (track.current) track.current.style.transform = position(offset);
    },
  });

  const latest = useRef({ index, snapTo, count: values.length });
  const pending = useRef<number | null>(null);
  const frame = useRef<number | undefined>(undefined);

  function cancelWheel() {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = undefined;
    pending.current = null;
  }

  useBrowserLayout(() => {
    if (locked || latest.current.count !== values.length) cancelWheel();
    latest.current = { index, snapTo, count: values.length };
  });
  useBrowserLayout(() => {
    if (locked) return;
    const node = host.current!;
    let distance = 0;
    let lastEvent = -Infinity;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      event.preventDefault();
      if (
        event.timeStamp - lastEvent > 170 ||
        Math.sign(distance) !== Math.sign(event.deltaY)
      )
        distance = 0;
      lastEvent = event.timeStamp;
      distance += event.deltaY * (event.deltaMode === 0 ? 1 : ROW);
      if (Math.abs(distance) < ROW * 0.65) return;
      // Count each wheel notch, even when several arrive before React commits.
      // Clamp each step so reversing direction at a boundary works immediately.
      const current = pending.current ?? latest.current.index;
      pending.current = clamp(current + Math.sign(distance), 0, values.length - 1);
      distance = 0;
      if (frame.current !== undefined) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = undefined;
        const next = pending.current;
        if (next === null) return;
        pending.current = null;
        // The next frame or the other column can read the value immediately.
        // Commit only the selected row, never the continuous drag updates.
        flushSync(() => latest.current.snapTo(next));
      });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      node.removeEventListener("wheel", onWheel);
      // StrictMode reconnects the same column in this task. Keep the queued
      // step for that node, but cancel it if the column was actually removed.
      if (frame.current !== undefined) {
        queueMicrotask(() => {
          if (host.current !== node) cancelWheel();
        });
      }
    };
  }, [locked, values.length]);

  function keyDown(event: KeyboardEvent) {
    if (locked || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const current = pending.current ?? index;
    const choices: Record<string, number> = {
      ArrowUp: current + 1,
      ArrowDown: current - 1,
      Home: 0,
      End: values.length - 1,
      PageUp: current + 5,
      PageDown: current - 5,
    };
    if (!Object.hasOwn(choices, event.key)) return;
    event.preventDefault();
    cancelWheel();
    snapTo(clamp(choices[event.key], 0, values.length - 1));
  }

  return (
    <div
      ref={host}
      data-sf-column=""
      data-vf-no-drag=""
      role="spinbutton"
      aria-label={label}
      aria-valuemin={values[0]}
      aria-valuemax={values.at(-1)}
      aria-valuenow={selected}
      aria-valuetext={render(selected)}
      aria-disabled={locked || undefined}
      tabIndex={locked ? -1 : 0}
      {...dragProps}
      onKeyDown={keyDown}
      onClick={(event) => {
        if (locked || event.defaultPrevented || !event.detail) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const offset =
          (event.clientY - bounds.top - bounds.height / 2) *
          (event.currentTarget.offsetHeight / bounds.height);
        const next = Math.round((value.get() + offset) / ROW);
        if (next >= 0 && next < values.length) snapTo(next);
      }}
    >
      <div data-sf-track="" aria-hidden="true" ref={track} style={{ transform: initial }}>
        {values.map((item) => (
          <span key={item}>{render(item)}</span>
        ))}
      </div>
    </div>
  );
}

function WheelFace({
  slots,
  time,
  select,
  lang,
  hourCycle = 24,
  motion,
  spring,
  disabled,
}: {
  slots: TimeSlot[];
  time: string;
  select: (v: string) => void;
} & Pick<TimeWheelProps, "lang" | "hourCycle" | "motion" | "spring" | "disabled">) {
  const t = labels(lang);
  const hour = Number(time.slice(0, 2)),
    minute = Number(time.slice(3));
  const am = hour < 12;
  const twelve = hourCycle === 12;
  const available = twelve ? slots.filter((s) => s.hour < 12 === am) : slots;
  const hours = available.map((s) => s.hour);
  const { minutes } = available.find((s) => s.hour === hour)!;
  function changeHour(next: number) {
    const slot = slots.find((s) => s.hour === next)!;
    select(formatTime(next, closest(slot.minutes, minute)));
  }
  return (
    <div
      data-sf-wheel=""
      data-hour-cycle={hourCycle}
      lang={lang}
      data-vf-no-drag=""
      style={{ "--sf-row": ROW + "px" } as React.CSSProperties}
    >
      <FeedbackStyles name="wheel" css={wheel} />
      <div data-sf-dial="" dir="ltr">
        <WheelColumn
          label={t.hour}
          values={hours}
          selected={hour}
          render={(n) => twoDigits(twelve ? n % 12 || 12 : n)}
          select={changeHour}
          motion={motion}
          spring={spring}
          disabled={disabled}
        />
        <span data-sf-separator="" aria-hidden="true">
          :
        </span>
        <WheelColumn
          label={t.minute}
          values={minutes}
          selected={minute}
          render={twoDigits}
          select={(n) => select(formatTime(hour, n))}
          motion={motion}
          spring={spring}
          disabled={disabled}
        />
      </div>
      {twelve && (
        <SegmentedControl
          label={t.period}
          value={am ? "am" : "pm"}
          disabled={disabled}
          motion={motion}
          items={[
            { value: "am", label: t.am, disabled: !slots.some((s) => s.hour < 12) },
            { value: "pm", label: t.pm, disabled: !slots.some((s) => s.hour >= 12) },
          ]}
          onValueChange={(period) => {
            const choices = slots
              .map((s) => s.hour)
              .filter((h) => h < 12 === (period === "am"));
            changeHour(closest(choices, (hour % 12) + (period === "pm" ? 12 : 0)));
          }}
          theme={{
            surface: "var(--sf-subtle,rgba(125,125,135,.12))",
            color: "inherit",
            accent: "var(--sf-accent,#20784e)",
            selectedColor: "var(--sf-on-accent,white)",
            width: "100%",
            radius: "var(--sf-button-radius,999px)",
          }}
          style={{ maxWidth: 220, marginInline: "auto" }}
        />
      )}
    </div>
  );
}

function useTimeValue(props: TimeValue) {
  const { min, max, step, minuteOptions, value, defaultValue = "09:00" } = props;
  const slots = useMemo(
    () => createTimeSlots({ min, max, step, minuteOptions }),
    [min, max, step, minuteOptions],
  );
  const [local, setLocal] = useState(defaultValue);
  const time = useMemo(() => nearestTime(value ?? local, slots), [slots, value, local]);
  function commit(next: string) {
    if (props.disabled || time === next) return;
    if (value === undefined) setLocal(next);
    props.onValueChange?.(next);
  }
  const field = props.name && (
    <input type="hidden" name={props.name} value={time} disabled={props.disabled} />
  );
  return { time, slots, commit, field };
}

export function TimeWheel(options: TimeWheelProps) {
  const props = useFeedbackOptions("timePicker", options);
  const { time, slots, commit, field } = useTimeValue(props);
  return (
    <div
      data-sf-time=""
      className={props.className}
      style={{ ...surfaceStyle(props.theme), ...feedbackStyle(props.theme), ...props.style }}
    >
      <WheelFace {...props} slots={slots} time={time} select={commit} />
      {field}
    </div>
  );
}

export function TimePicker(options: TimePickerProps) {
  const props = useFeedbackOptions("timePicker", options);
  const { time, slots, commit, field } = useTimeValue(props);
  const [draft, setDraft] = useState<string>();
  const { theme, lang, placement = "bottom", disabled } = props;
  const t = labels(lang);
  const title = props.title ?? t.time;
  const { frame, finish } = usePrompt<string | null>(
    {
      ...props,
      onAfterClose() {
        setDraft(undefined);
        props.onAfterClose?.();
      },
    },
    null,
    () => setDraft(undefined),
  );
  const selected = useMemo(
    () => (draft === undefined ? time : nearestTime(draft, slots)),
    [draft, time, slots],
  );
  return (
    <>
      {field}
      <Frame
        {...props}
        {...frame}
        placement={placement}
        label={title}
        initialFocus={props.initialFocus ?? "dialog"}
        handleLabel={props.handleLabel ?? t.handle}
        theme={promptTheme(theme, 410)}
        style={promptStyles(props, props.styles)}
        triggerProps={{
          ...props.triggerProps,
          disabled: disabled || props.triggerProps?.disabled,
        }}
        footer={
          <Actions
            lang={lang}
            cancel={props.cancelLabel ?? t.cancel}
            primary={props.confirmLabel ?? t.done}
            disabled={disabled}
            onCancel={() => finish(null)}
            onSubmit={() => {
              commit(selected);
              finish(selected);
            }}
          />
        }
      >
        <PromptBody lang={lang} title={title}>
          <WheelFace {...props} time={selected} slots={slots} select={setDraft} />
        </PromptBody>
      </Frame>
    </>
  );
}
