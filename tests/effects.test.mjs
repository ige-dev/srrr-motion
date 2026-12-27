import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  heroStyle,
  fadeStyle,
  fadeUpStyle,
  zoomUpDownStyle,
  resolveKeyboardViewport,
} from "srrr-motion/core";
import * as root from "srrr-motion";
import * as hooks from "srrr-motion/motion";

test("editor geometry respects panning, zoom, and simultaneous viewport and keyboard reports", () => {
  const layout = { width: 390, height: 844 };
  const visual = { width: 390, height: 520, offsetTop: 30 };
  const keyboard = { x: 0, y: 550, width: 390, height: 294 };
  const expected = { top: 30, left: 0, width: 390, height: 520 };
  assert.deepEqual(resolveKeyboardViewport({ ...layout, visual }), expected);
  assert.deepEqual(resolveKeyboardViewport({ ...layout, visual, keyboard }), expected);
  assert.deepEqual(resolveKeyboardViewport({ ...layout, keyboard }), {
    ...expected,
    top: 0,
    height: 550,
  });
  assert.deepEqual(
    resolveKeyboardViewport({
      ...layout,
      visual: { height: 422, width: 195, scale: 2, offsetTop: 50 },
    }),
    { ...layout, top: 0, left: 0 },
  );
  assert.deepEqual(
    resolveKeyboardViewport({
      ...layout,
      visual: { height: 300, width: 195, scale: 2, offsetLeft: 25, offsetTop: 70 },
    }),
    { width: 195, height: 300, top: 70, left: 25 },
  );
  assert.deepEqual(
    resolveKeyboardViewport({
      ...layout,
      visual: { width: 390, height: 520, offsetTop: 900 },
    }),
    { ...expected, top: 324 },
  );
  assert.deepEqual(
    resolveKeyboardViewport({
      ...layout,
      keyboard: { x: 28, y: 90, width: 250, height: 120 },
    }),
    { ...layout, top: 210, left: 0, height: 634 },
  );
  assert.deepEqual(
    resolveKeyboardViewport({ ...layout, keyboard: { ...keyboard, x: 500 } }),
    { ...layout, top: 0, left: 0 },
  );
  for (const input of [
    { ...layout, width: 0 },
    { ...layout, screenWidth: NaN },
    { ...layout, height: NaN },
    { ...layout, visual: { ...visual, scale: 0 } },
    { ...layout, keyboard: { ...keyboard, height: -1 } },
  ]) {
    assert.throws(() => resolveKeyboardViewport(input), RangeError);
  }
});

test("a docked overlay with a misplaced origin uses the measured height once", () => {
  const phone = { width: 411, height: 784, screenWidth: 412 };
  const keyboard = { x: 0, y: 51, width: 411, height: 311 };
  const view = (changes) =>
    resolveKeyboardViewport({ ...phone, visual: phone, keyboard, ...changes });
  const expected = { left: 0, top: 0, width: 411, height: 473 };
  assert.deepEqual(view({}), expected);
  assert.deepEqual(view({ keyboard: { ...keyboard, y: 473 } }), expected);
  assert.deepEqual(view({ visual: { ...phone, height: 473 } }), expected);
  // A floating keyboard and a zoomed view retain their actual coordinates.
  assert.deepEqual(view({ keyboard: { ...keyboard, x: 51, width: 360 } }), {
    left: 0,
    top: 362,
    width: 411,
    height: 422,
  });
  assert.deepEqual(view({ visual: { width: 274, height: 520, scale: 1.5 } }), {
    left: 0,
    top: 362,
    width: 274,
    height: 158,
  });
  for (const x of [0, 51]) {
    const wide = { width: 864, height: 303 };
    assert.deepEqual(
      resolveKeyboardViewport({
        ...wide,
        screenWidth: 915,
        visual: wide,
        keyboard: { x, y: 29, width: 864 - x, height: 236 },
      }),
      { left: 0, top: 0, width: 864, height: 67 },
    );
  }
});

test("a stale visual offset cannot move a fixed layer down over the keyboard", () => {
  const screen = { width: 390, height: 668, scrollY: 960 };
  const visual = { width: 390, height: 443, offsetTop: 222, pageTop: 960 };
  const read = (changes) =>
    resolveKeyboardViewport({ ...screen, visual: { ...visual, ...changes } }).top;
  assert.equal(read({}), 0);
  assert.equal(read({ pageTop: 1182 }), 222);
  assert.equal(read({ pageTop: 996 }), 36);
  assert.equal(read({ pageTop: 1181.6 }), 222);
  assert.equal(read({ pageTop: 940 }), 0);
  assert.equal(read({ pageTop: undefined }), 222);
  assert.equal(read({ height: 264, scale: 1.5 }), 222);
  assert.throws(() => read({ pageTop: NaN }), RangeError);
});

test("hero maps the target onto the source and counter-scales the corner radius", () => {
  const from = Object.freeze({ x: 36, y: 48, width: 80, height: 60, radius: 12 });
  const to = { x: 16, y: 208, width: 320, height: 120, radius: 20 };
  assert.deepEqual(heroStyle(from, to, 0), {
    transformOrigin: "0 0",
    transform: "translate3d(20px, -160px, 0) scale(0.25, 0.5)",
    borderRadius: "48px / 24px",
  });
  assert.equal(
    heroStyle(from, to, 0.5).transform,
    "translate3d(10px, -80px, 0) scale(0.625, 0.75)",
  );
  assert.equal(heroStyle(from, to, 1).transform, "translate3d(0px, 0px, 0) scale(1, 1)");
  assert.equal(heroStyle(from, to, 1.04).borderRadius, "20px / 20px");
  for (const box of [
    { ...from, x: NaN },
    { ...from, height: 0 },
    { ...to, radius: -1 },
    { ...to, width: Infinity },
  ]) {
    assert.throws(() => heroStyle(box, to, 0.5), RangeError);
  }
});

test("fade, lift and zoom have exact endpoints, bounded opacity and finite inputs", () => {
  assert.ok(Math.abs(fadeStyle(0.5, { fromOpacity: 0.2 }).opacity - 0.6) < 1e-12);
  assert.deepEqual(fadeUpStyle(0), { opacity: 0, transform: "translate3d(0, 20px, 0)" });
  assert.deepEqual(fadeUpStyle(0.5, { distance: -48 }), {
    opacity: 0.5,
    transform: "translate3d(0, -24px, 0)",
  });
  assert.deepEqual(zoomUpDownStyle(0, { fromScale: 1.3 }), {
    opacity: 0,
    transform: "scale(1.3)",
  });
  assert.deepEqual(zoomUpDownStyle(1), { opacity: 1, transform: "scale(1)" });
  for (const sample of [fadeStyle, fadeUpStyle, zoomUpDownStyle]) {
    assert.equal(sample(1.1).opacity, 1);
    assert.equal(sample(-0.1).opacity, 0);
    assert.throws(() => sample(NaN), RangeError);
    assert.throws(() => sample(0, { fromOpacity: 2 }), RangeError);
  }
  assert.throws(() => fadeUpStyle(0, { distance: Infinity }), RangeError);
  assert.throws(() => zoomUpDownStyle(0, { fromScale: 0 }), RangeError);
});

test("server rendering needs no browser globals or extra style sheets for transition hooks", () => {
  for (const key of ["useHero", "useFade", "useFadeUp", "useZoomUpDown"]) {
    assert.equal(root[key], hooks[key]);
    function Preview({ open }) {
      const effect = hooks[key](open, { initial: false });
      return effect.present
        ? h("article", { ref: effect.ref ?? effect.targetRef }, effect.progress.get())
        : null;
    }
    assert.equal(renderToString(h(Preview, { open: true })), "<article>1</article>");
    assert.equal(renderToString(h(Preview, { open: false })), "");
  }
});
