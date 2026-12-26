import { test } from "node:test";
import { resolvePose, poseStyle } from "../packages/frame/dist/pose.js";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  Frame,
  Modal,
  BottomSheet,
  Drawer,
  MotionFrame,
  FrameClose,
  useFrame,
} from "srrr-motion";
import {
  releaseTarget,
  snapStops,
  springOptions,
  validIndex,
} from "../packages/frame/dist/physics.js";

test("server entry keeps browser-only code behind internal client boundaries", () => {
  const entry = readFileSync(new URL(import.meta.resolve("srrr-motion")), "utf8");
  assert.doesNotMatch(entry, /["']use client["']/);
  assert.doesNotMatch(entry, /window\.|document\./);
  for (const path of ["Frame.js", "MotionFrame.js", "context.js", "native.js"]) {
    assert.match(
      readFileSync(new URL(path, import.meta.resolve("srrr-motion")), "utf8"),
      /^["']use client["']/,
    );
  }
  assert.ok(import.meta.resolve("srrr-motion/motion").endsWith("native.js"));
  assert.ok(import.meta.resolve("srrr-motion/styles.css").endsWith("styles.css"));
});

test("generated declarations use Motion's base value type across React versions", () => {
  const directory = new URL(".", import.meta.resolve("srrr-motion"));
  for (const file of readdirSync(directory).filter((name) => name.endsWith(".d.ts"))) {
    const declaration = readFileSync(new URL(file, directory), "utf8");
    assert.doesNotMatch(declaration, /["']motion\/react["']/, file);
  }
});

test("SSR renders a trigger without creating a hidden tree or reading window", () => {
  function NeverMounted() {
    throw Error("closed content should not run");
  }
  const html = renderToString(
    h(Modal, { label: "Details", trigger: "View" }, h(NeverMounted)),
  );
  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /<dialog/);
  assert.match(html, />View</);
});

test("SSR of an initially open sheet has deterministic markup and provides the hook", () => {
  function Child() {
    const { snapIndex, progress } = useFrame();
    return h(FrameClose, null, `Index ${snapIndex} - ${progress.get()}`);
  }
  const render = () =>
    renderToString(
      h(
        BottomSheet,
        { label: "Items", defaultOpen: true, snapPoints: [0.3, 0.85], defaultSnapIndex: 1 },
        h(Child),
      ),
    );
  const html = render();
  assert.equal(render(), html);
  assert.match(html, /aria-label="Items"/);
  assert.match(html, /height:85%/);
  assert.match(html, /Index 1 - 0/);
  assert.match(html, /aria-valuetext="85%"/);
  assert.doesNotMatch(html, /<dialog[^>]* open=/);
});

test("presets resolve to a single layout with no extra dialog for a contained frame", () => {
  for (const [component, placement] of [
    [Frame, "center"],
    [BottomSheet, "bottom"],
    [Modal, "center"],
    [Drawer, "right"],
  ]) {
    const html = renderToString(
      h(component, { label: "Local", scope: "container", open: true }, "OK"),
    );
    assert.match(html, new RegExp(`data-placement="${placement}"`));
    assert.match(html, /role="region"/);
    assert.doesNotMatch(html, /<dialog/);
  }
});

test("hooks fail with an actionable message outside a frame", () => {
  assert.throws(() => renderToString(h(FrameClose, null, "Bad")), /inside a srrr frame/);
});

test("snap points are finite, ordered, normalized, and never mutated", () => {
  const input = Object.freeze([0.2, 0.4, 0.8]);
  assert.deepEqual(snapStops(input), [0.25, 0.5, 1]);
  assert.deepEqual(input, [0.2, 0.4, 0.8]);
  for (const points of [[], [0], [0.5, 0.5], [0.6, 0.2], [-1], [Infinity], [NaN], [1.001]]) {
    assert.throws(() => snapStops(points), RangeError);
  }
  assert.equal(validIndex(-1, 2), 0);
  assert.equal(validIndex(9, 2), 1);
  assert.equal(validIndex(0.6, 2), 1);
  assert.equal(validIndex(NaN, 2), 0);
});

test("release considers speed, nearest stop and dismissal policy", () => {
  const stops = [0.25, 0.5, 1];
  assert.equal(releaseTarget(0.48, 0, stops, true), 1);
  assert.equal(releaseTarget(0.48, 2, stops, true), 2);
  assert.equal(releaseTarget(0.12, 0, stops, true), -1);
  assert.equal(releaseTarget(0.12, 0, stops, false), 0);
  assert.equal(releaseTarget(0.27, -4, stops, true), 0);
  assert.equal(releaseTarget(0.12, 1, stops, true), 0);
});

test("all physical parameters stay positive and partial options keep defaults", () => {
  assert.deepEqual(springOptions({ damping: 24 }), { stiffness: 380, damping: 24, mass: 1 });
  assert.equal(springOptions({ mass: undefined }).mass, 1);
  for (const bad of [0, NaN, Infinity, -1])
    assert.throws(() => springOptions({ mass: bad }), RangeError);
});
test("React 19 renders the built-in stylesheet once for two open panels", () => {
  const html = renderToString(
    h(
      "div",
      null,
      h(Modal, { label: "Info", defaultOpen: true }, "A"),
      h(Drawer, { label: "List", defaultOpen: true }, "B"),
    ),
  );
  assert.equal((html.match(/data-precedence="srrr"/g) ?? []).length, 1);
  assert.match(html, /\[data-vf-panel\]/);
  assert.doesNotMatch(
    renderToString(h(Modal, { label: "Info", trigger: "Click" }, "A")),
    /<style/,
  );
});

test("shape, grip and style overrides render in the correct slots", () => {
  const render = (props) =>
    renderToString(h(BottomSheet, { defaultOpen: true, label: "Demo", ...props }, "Text"))
      .split("</style>")
      .at(-1);
  const actions = render({ variant: "actions" });
  assert.match(actions, /--vf-inset:10px/);
  assert.doesNotMatch(actions, /data-vf-handle/);
  assert.doesNotMatch(render({ handle: false }), /data-vf-handle/);
  assert.doesNotMatch(render({ showHandle: false }), /data-vf-handle/);
  assert.match(render({ handle: true, showHandle: false }), /data-vf-handle="inline"/);
  const blank = render({ handle: { indicator: false, size: 40 } });
  assert.match(blank, /--vf-grip-size:40px/);
  assert.match(blank, /data-vf-handle/);
  assert.doesNotMatch(blank, /data-vf-indicator/);
  const html = render({
    inset: 12,
    theme: { surface: "#fefefe", radius: 18, width: "26rem" },
    handle: { placement: "overlay", indicator: h("i", null, "!!!") },
    style: { color: "red" },
    styles: { panel: { color: "blue" }, body: { padding: 2 } },
    classNames: { handle: "custom-handle", indicator: "dots", body: "inner" },
  });
  for (const marker of [
    'data-variant="floating"',
    "--vf-radius:18px",
    "--vf-bg:#fefefe",
    "--vf-width:26rem",
    'data-vf-handle="overlay"',
    'class="custom-handle"',
    'data-vf-indicator="custom"',
    'class="dots"',
    "<i>!!!</i>",
    'class="inner"',
    "padding:2px",
    "color:blue",
  ])
    assert.ok(html.includes(marker), marker);
  for (const invalid of [{ inset: NaN }, { inset: -1 }, { handle: { size: Infinity } }])
    assert.throws(() => render(invalid), RangeError);
  assert.throws(
    () => renderToString(h(Frame, { label: "actions", variant: "actions" }, "Children")),
    RangeError,
  );
});
test("MotionFrame uses a native dialog and no preset sheet markup", () => {
  const html = renderToString(
    h(
      MotionFrame,
      {
        label: "Custom",
        trigger: "Open",
        defaultOpen: true,
        from: { x: -75, scale: 0.95 },
        drag: { handle: "Grip", axis: "x", distance: -75 },
      },
      h(FrameClose, null, "Done"),
    ),
  );
  assert.match(html, /<dialog/);
  assert.match(html, /data-vf-motion/);
  assert.match(html, /data-vf-drag/);
  assert.match(html, />Done</);
  assert.doesNotMatch(html, /data-vf-panel|<style/);
  assert.throws(
    () =>
      renderToString(
        h(MotionFrame, { label: "invalid", drag: { handle: "Grip", distance: 0 } }, "Text"),
      ),
    RangeError,
  );
});

test("pose interpolation respects numeric and opacity limits", () => {
  const a = resolvePose({ x: 120, y: -60, rotate: 10, scale: 0.8 }, true);
  const b = resolvePose();
  assert.deepEqual(poseStyle(a, b, 0.5), {
    transform: "translate3d(60px, -30px, 0) rotate(5deg) scale(0.9)",
    opacity: 0.5,
  });
  assert.equal(poseStyle(a, b, 1.1).opacity, 1);
  assert.equal(poseStyle(a, b, -0.1).opacity, 0);
  for (const pose of [
    { opacity: -0.1 },
    { opacity: 2 },
    { y: Infinity },
    { x: NaN },
    { scale: -1 },
  ])
    assert.throws(() => resolvePose(pose), RangeError);
});
