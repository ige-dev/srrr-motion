import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { MotionFrame, FrameSnap, motionPresets, springFromResponse } from "srrr-motion";
import { motionValue } from "motion";
import { beginGesture } from "../packages/frame/dist/gesture.js";
import {
  gestureSettings,
  pixelStops,
  snapStops,
  releaseTarget,
  resistedPosition,
  springOptions,
} from "../packages/frame/dist/physics.js";
import { resolvePose, resolvePath, pathStyle } from "../packages/frame/dist/pose.js";

test("platform-inspired profiles serialize on the server and preserve mass ratios", () => {
  for (const profile of Object.values(motionPresets)) {
    assert.deepEqual(JSON.parse(JSON.stringify(profile)), profile);
    for (const spring of [profile.spring, profile.snapSpring, profile.exitSpring]) {
      assert.ok(springOptions(spring).stiffness > 0);
    }
    assert.ok(gestureSettings(profile.gesture).projection > 0);
  }
  const spring = springFromResponse(Math.PI, 0.8, 2);
  assert.deepEqual(spring, { mass: 2, stiffness: 8, damping: 6.4 });
  for (const bad of [0, -1, Infinity, NaN]) {
    assert.throws(() => springFromResponse(bad), RangeError);
    assert.throws(() => springFromResponse(0.4, bad), RangeError);
    assert.throws(() => springFromResponse(0.4, 0.8, bad), RangeError);
  }
});

test("projection and adjacent mode have independent, bounded dismissal behavior", () => {
  const points = [0.25, 0.5, 0.75, 1];
  const adjacent = gestureSettings({ snapMode: "adjacent" });
  assert.equal(releaseTarget(0.31, 4, points, true, adjacent, 0), 1);
  assert.equal(releaseTarget(0.31, 4, points, true, gestureSettings(), 0), 3);
  assert.equal(
    releaseTarget(0.31, 4, points, true, gestureSettings({ projection: 0 }), 0),
    0,
  );
  assert.equal(releaseTarget(0.02, -4, points, true, adjacent, 3), 2);
  assert.equal(releaseTarget(0.02, -4, points, true, adjacent, 0), -1);
  assert.equal(
    releaseTarget(0.1, 0, points, true, gestureSettings({ dismissThreshold: 0.75 })),
    0,
  );
  assert.equal(releaseTarget(0.1, 0, points, false), 0);
  for (const invalid of [
    { projection: Infinity },
    { projection: -1 },
    { projection: 0.51 },
    { dismissThreshold: NaN },
    { dismissThreshold: 1.2 },
    { snapMode: "invalid" },
  ])
    assert.throws(() => gestureSettings(invalid), RangeError);
});

test("pixel anchors accept negative positions and elastic overscroll remains bounded", () => {
  const points = Object.freeze([-128, 0, 64]);
  assert.equal(pixelStops(points), points);
  const sparse = [0.25, , 0.9];
  assert.throws(() => pixelStops(sparse), RangeError);
  assert.throws(() => snapStops(sparse), RangeError);
  for (const bad of [
    [],
    [0],
    [1, 1],
    [0, -1],
    [NaN, 0],
    [0, Infinity],
    [-Number.MAX_VALUE, Number.MAX_VALUE],
  ])
    assert.throws(() => pixelStops(bad), RangeError);
  assert.equal(resistedPosition(12, -10, 50, 10), 12);
  assert.equal(resistedPosition(111, -10, 50, 0), 50);
  assert.equal(resistedPosition(-20, -10, 50, 10), -15);
  assert.ok(resistedPosition(10000, -10, 50, 10) < 60);
});

test("the same flick feels consistent at 60, 120 and 240 Hz and loses velocity on hold", () => {
  function release(hz, hold = 0, cancelled = false) {
    const progress = motionValue(0.3);
    let result,
      starts = 0;
    const gesture = beginGesture(400, 0, {
      progress,
      distance: 400,
      stops: [0.3, 0.6, 1],
      index: 0,
      dismissible: true,
      start() {
        starts++;
      },
      release(index, v) {
        result = { index, v };
      },
    });
    for (let i = 1; i <= hz / 5; i++) gesture.move(400 - (i * 600) / hz, (i * 1000) / hz);
    assert.equal(gesture.finish(200 + hold, cancelled), true);
    assert.equal(gesture.finish(200 + hold, false), false);
    assert.equal(starts, 1);
    return result;
  }
  for (const hz of [60, 120, 240]) {
    const { index, v } = release(hz);
    assert.equal(index, 2);
    assert.ok(Math.abs(v - 1.5) < 0.001);
    assert.deepEqual(release(hz, 100), { index: 1, v: 0 });
    assert.deepEqual(release(hz, 0, true), { index: 0, v: 0 });
  }
});

test("multi-pose paths meet exactly at stops and unspecified channels use the straight path", () => {
  const from = resolvePose({ y: 300, opacity: 0 });
  const to = resolvePose({ x: 100 });
  const via = Object.freeze([
    { at: 0.4, scale: 0.8, opacity: 1 },
    { at: 0.7, rotate: 9 },
  ]);
  const path = resolvePath(from, via, to);
  assert.equal(path[1].pose.y, 180);
  assert.match(pathStyle(path, 0.4).transform, /40px, 180px, 0.*scale\(0.8\)/);
  assert.equal(pathStyle(path, 0.2).opacity, 0.5);
  assert.equal(pathStyle(path, 0.4).opacity, 1);
  assert.equal(pathStyle(path, 1).opacity, 1);
  for (const invalid of [
    [{ at: 0 }],
    [{ at: 1 }],
    [{ at: 0.8 }, { at: 0.5 }],
    [{ at: NaN }],
    [{ at: 0.3, scale: -1 }],
  ])
    assert.throws(() => resolvePath(from, invalid, to), RangeError);
});

test("an RSC-friendly custom frame includes its initial slider and snap buttons during SSR", () => {
  const html = renderToString(
    h(
      MotionFrame,
      {
        ...motionPresets.ios,
        label: "Travel",
        defaultOpen: true,
        snapPoints: [0.4, 0.7, 1],
        defaultSnapIndex: 1,
        from: { y: 300 },
        via: [{ at: 0.4, opacity: 1 }],
        drag: { handle: "Pull", label: "Height" },
      },
      h(FrameSnap, { index: 1 }, "Middle"),
    ),
  );
  assert.match(html, /role="slider"/);
  assert.match(html, /aria-valuenow="2"/);
  assert.match(html, /aria-pressed="true"/);
  assert.doesNotMatch(html, /data-vf-panel|<style|<dialog[^>]* open=/);
});

test("adjacent drags do not expose unrelated stops or carry velocity through hard edges", () => {
  for (const [index, offset, expected, stop] of [
    [0, 330, 100, 1],
    [3, -430, 200, 2],
  ]) {
    const progress = motionValue(index * 100);
    const results = [];
    const gesture = beginGesture(0, 0, {
      progress,
      distance: -1,
      stops: [0, 100, 200, 300],
      index,
      gesture: { snapMode: "adjacent" },
      rubberBand: 0,
      dismissible: false,
      start() {},
      release: (...values) => results.push(values),
    });
    gesture.move(offset, 32);
    assert.equal(progress.get(), expected);
    gesture.finish(34, false);
    assert.deepEqual(results, [[stop, 0]]);
  }
  const progress = motionValue(0.7);
  const gesture = beginGesture(0, 0, {
    progress,
    distance: 400,
    stops: [0.4, 0.7, 1],
    index: 1,
    gesture: { snapMode: "adjacent" },
    dismissible: true,
    start() {},
    release: (index, velocity) => assert.deepEqual([index, velocity], [0, 0]),
  });
  gesture.move(400, 21);
  assert.equal(progress.get(), 0.4);
  gesture.finish(24, false);
});
