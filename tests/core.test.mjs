import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import {
  beginGesture,
  createInertia,
  createSpring,
  createMotionPath,
  pathStyle,
  createVelocityTracker,
  clamp,
  nearestStop,
  motionPresets,
  releaseTarget,
  snapStops,
  moveItem,
  reorderIndex,
  reorderOffsets,
  edgeVelocity,
} from "srrr-motion/core";

test("core works under the React server condition without importing React, browser widgets or CSS", async () => {
  const output = execFileSync(
    process.execPath,
    [
      "--conditions=react-server",
      "--input-type=module",
      "-e",
      "import {createSpring} from 'srrr-motion/core'; console.log(createSpring({from:0,to:1}).sample(5000).value)",
    ],
    { encoding: "utf8" },
  );
  assert.equal(output.trim(), "1");
  const { outputFiles } = await build({
    stdin: {
      contents: "export * from './packages/frame/dist/core.js'",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: "esm",
    external: ["motion"],
  });
  assert.doesNotMatch(
    outputFiles[0].text,
    /from ["']react|simplebar-core|\[data-vf-panel\]|motion\/react|document\./,
  );
});

test("public samplers preserve previous samples, units and exact final values", () => {
  const spring = createSpring({ from: 0, to: 1, spring: motionPresets.ios.spring });
  const first = spring.sample(0);
  const mid = spring.sample(80);
  assert.ok(mid.value > 0 && mid.value < 1);
  assert.deepEqual(spring.sample(5000), { value: 1, done: true });
  assert.deepEqual(first, { value: 0, done: false });
  assert.equal(spring.target, 1);
  assert.throws(() => spring.sample(NaN), RangeError);
  assert.throws(() => createSpring({ from: 0, to: NaN }), RangeError);
  assert.throws(() => createSpring({ from: 1, to: 0, spring: { mass: -1 } }), RangeError);
  const coast = createInertia({
    from: 20,
    velocity: 1000,
    min: 0,
    max: 120,
    timeConstant: 280,
  });
  assert.equal(coast.target, 120);
  assert.ok(Math.abs(coast.sample(100).value - (120 - 100 / Math.E)) < 0.01);
  assert.equal(coast.sample(3000).value, 120);
  assert.equal(
    createInertia({ from: 20, velocity: -50, min: 0, max: 120, timeConstant: 200 }).target,
    10,
  );
  assert.deepEqual(
    createInertia({ from: 20, velocity: -50, min: 0, max: 120, timeConstant: 0 }).sample(0),
    { value: 20, done: true },
  );
  for (const value of [-1, Infinity, NaN])
    assert.throws(
      () => createInertia({ from: 0, velocity: 5, min: 0, max: 100, timeConstant: value }),
      RangeError,
    );
});

test("an app can run the actual gesture and pose pipeline with just a get/set object", () => {
  const stops = snapStops([0.2, 0.4, 0.6, 0.8]);
  let progress = 0.25;
  const calls = [];
  const gesture = beginGesture(400, 0, {
    progress: {
      get: () => progress,
      set: (n) => {
        progress = n;
      },
    },
    distance: 400,
    stops,
    index: 0,
    dismissible: true,
    gesture: { snapMode: "adjacent" },
    start: () => calls.push("start"),
    release: (index, velocity) => calls.push([index, velocity]),
  });
  gesture.move(398, 2);
  assert.equal(calls.length, 0);
  gesture.move(0, 15);
  gesture.finish(20);
  gesture.move(-200, 25);
  assert.equal(gesture.finish(30), false);
  assert.deepEqual(calls, ["start", [1, 0]]);
  assert.equal(progress, 0.5);
  assert.equal(releaseTarget(0.35, 3, stops, true, { snapMode: "adjacent" }, 0), 1);
  const tracker = createVelocityTracker(40, 0);
  tracker.update(0, 40);
  assert.ok(tracker.read(50) < -900);
  assert.equal(tracker.read(150), 0);
  const path = createMotionPath({
    from: { x: -50 },
    via: [{ at: 0.5, rotate: 10, opacity: 1 }],
  });
  assert.deepEqual(pathStyle(JSON.parse(JSON.stringify(path)), progress), {
    transform: "translate3d(-25px, 0px, 0) rotate(10deg) scale(1)",
    opacity: 1,
  });
  assert.throws(() => pathStyle([], 0), RangeError);
});

test("variable rows, unequal gaps and scroll edges produce a stable, immutable order", () => {
  const values = Object.freeze([{ id: 1 }, { id: 2 }, { id: 3 }]);
  const result = moveItem(values, 0, 2);
  assert.deepEqual(
    result.map((x) => x.id),
    [2, 3, 1],
  );
  assert.equal(result[2], values[0]);
  assert.deepEqual(
    values.map((x) => x.id),
    [1, 2, 3],
  );
  for (const bad of [-1, 3, NaN, 0.5])
    assert.throws(() => moveItem(values, bad, 0), RangeError);
  const geometry = [
    { start: 10, end: 90 },
    { start: 94, end: 124 },
    { start: 134, end: 154 },
  ];
  assert.equal(reorderIndex(geometry, 0, 18), 0);
  assert.equal(reorderIndex(geometry, 0, 19), 1);
  assert.equal(reorderIndex(geometry, 0, 54), 2);
  assert.equal(reorderIndex(geometry, 2, -84), 0);
  assert.deepEqual(reorderOffsets(geometry, 0, 2), [64, -84, -90]);
  assert.deepEqual(reorderOffsets(geometry, 2, 0), [24, 30, -124]);
  assert.equal(edgeVelocity(100, 0, 200), 0);
  assert.equal(edgeVelocity(250, 0, 200), 720);
  assert.equal(edgeVelocity(24, 0, 200), -180);
});
test("the public core rejects invalid inputs even for a stationary gesture", () => {
  assert.equal(clamp(4, 3, 3), 3);
  assert.throws(() => clamp(4, 5, 3), RangeError);
  assert.throws(() => clamp(NaN, 0, 1), RangeError);
  assert.equal(nearestStop(0.5, [0, 1]), 0);
  for (const stops of [[], [0, NaN], [1, 0], [0, 0], Array(3)]) {
    assert.throws(() => nearestStop(0, stops), RangeError);
    assert.throws(() => releaseTarget(0, -3, stops, true, {}, 0), RangeError);
  }
  assert.throws(() => releaseTarget(0, 1, [0, 1], false, {}, -1), RangeError);
  assert.throws(() => releaseTarget(0, 1, [0, 1], false, {}, 0, 0), RangeError);
  const stationary = createInertia({ from: 5, velocity: 0, min: 0, max: 10 });
  assert.throws(() => stationary.sample(NaN), RangeError);
  assert.deepEqual(stationary.sample(1), { value: 5, done: true });
  for (const item of [
    { start: 3, end: 1 },
    { start: NaN, end: 0 },
    { start: 0, end: Infinity },
  ]) {
    assert.throws(() => reorderOffsets([item], 0, 0), RangeError);
    assert.throws(() => reorderIndex([item], 0, 0), RangeError);
  }
});
