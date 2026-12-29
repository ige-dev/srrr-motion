import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createTimeSlots, nearestTime } from "srrr-motion/core";
import {
  Toast,
  Snackbar,
  Confirm,
  Dialog,
  SrrrMotionProvider,
  useFeedback,
  TimePicker,
  TimeWheel,
  playFeedback,
  playFeedbackSound,
} from "srrr-motion";
import { renderCue } from "../packages/frame/dist/cue.js";

test("the default clock exposes all 1,440 minutes in chronological order", () => {
  const minutes = createTimeSlots().flatMap(({ hour, minutes }) =>
    minutes.map((minute) => hour * 60 + minute),
  );
  assert.deepEqual(
    minutes,
    Array.from({ length: 1440 }, (_, minute) => minute),
  );
});

test("time slots combine inclusive bounds, gaps, overrides and midnight", () => {
  const slots = createTimeSlots({
    min: "22:40",
    max: "02:10",
    step: 15,
    minuteOptions: { 0: [], 23: [50, 10, 50], 2: [10, 20] },
  });
  assert.deepEqual(slots, [
    { hour: 1, minutes: [0, 15, 30, 45] },
    { hour: 2, minutes: [10] },
    { hour: 22, minutes: [45] },
    { hour: 23, minutes: [10, 50] },
  ]);
  assert.equal(nearestTime("23:30", slots), "23:10");
  assert.equal(nearestTime("02:20", slots), "02:10");
  assert.equal(nearestTime("23:59", createTimeSlots()), "23:59");
  assert.equal(
    nearestTime("00:01", createTimeSlots({ min: "00:00", max: "00:00" })),
    "00:00",
  );
  assert.equal(createTimeSlots({ step: 60 }).length, 24);
});

test("invalid application data fails before a wheel is displayed", () => {
  for (const rules of [
    { min: "24:00" },
    { max: "12:60" },
    { step: 0 },
    { step: 1.5 },
    { step: 61 },
    { min: "9:30" },
    { minuteOptions: { 24: [0] } },
    { minuteOptions: { 1: [-3] } },
    { minuteOptions: { 1: [NaN] } },
    { min: "11:01", max: "11:02", step: 5 },
  ])
    assert.throws(() => createTimeSlots(rules), RangeError);
  assert.throws(() => nearestTime("12:60", createTimeSlots()), RangeError);
  assert.throws(() => nearestTime("01:02", []), RangeError);
});

test("feedback triggers and wheel values render on the server without access to the browser", async () => {
  const children = [Toast, Snackbar, Confirm, Dialog, TimePicker].map((Component, index) =>
    createElement(Component, {
      key: index,
      trigger: "open-" + index,
      title: "Example",
      message: "Message",
    }),
  );
  const html = renderToString(
    createElement(
      SrrrMotionProvider,
      null,
      ...children,
      createElement(TimeWheel, {
        defaultValue: "19:17",
        step: 5,
        name: "time",
        hourCycle: 12,
      }),
    ),
  );
  for (let index = 0; index < children.length; index++)
    assert.ok(html.includes("open-" + index));
  assert.match(html, /value="19:15"/);
  assert.match(html, /aria-valuetext="07"/);
  assert.match(html, /role="spinbutton"/);
  let haptics = 0;
  assert.equal(await playFeedback("error", { haptics: () => haptics++ }), false);
  assert.equal(haptics, 0);
  assert.equal(await playFeedbackSound("success"), false);
  assert.equal(await playFeedbackSound("error", false), false);
});

test("the provider merges shared, component and instance settings during SSR", () => {
  const html = renderToString(
    createElement(
      SrrrMotionProvider,
      {
        lang: "ko",
        theme: { fieldRadius: 20, buttonRadius: 999, selection: "#eee" },
        themes: { timePicker: { selection: "#e1f3e8", buttonRadius: 24 } },
      },
      createElement(TimeWheel, { theme: { buttonRadius: 12 } }),
    ),
  );
  assert.match(html, /aria-label="시"/);
  assert.match(html, /--sf-field-radius:20px/);
  assert.match(html, /--sf-selection:#e1f3e8/);
  assert.match(html, /--sf-button-radius:12px/);
});

test("a feedback hook outside its provider names the component to mount", () => {
  function MissingProvider() {
    useFeedback();
    return null;
  }
  assert.throws(
    () => renderToString(createElement(MissingProvider)),
    /Render <SrrrMotionProvider>/,
  );
});

test("success and error earcons fade to zero without clipping at device sample rates", () => {
  for (const rate of [22050, 44100, 48000, 96000]) {
    const a = renderCue("success", rate);
    const b = renderCue("error", rate);
    assert.notEqual(a.length, b.length);
    for (const wave of [a, b]) {
      assert.equal(Math.abs(wave[0]) + Math.abs(wave.at(-1)), 0);
      assert.ok(wave.every((v) => Number.isFinite(v) && Math.abs(v) < 1));
      assert.ok(wave.some((v) => Math.abs(v) > 0.3));
      assert.ok(wave.length / rate < 0.35);
    }
  }
});
