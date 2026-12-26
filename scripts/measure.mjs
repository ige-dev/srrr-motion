import { build } from "esbuild";
import { chromium, webkit } from "@playwright/test";
import { createRequire } from "node:module";
import { strict as assert } from "node:assert";

const resolve = createRequire(import.meta.url).resolve;
const { outputFiles } = await build({
  entryPoints: ["tests/performance.tsx"],
  platform: "browser",
  write: false,
  bundle: true,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "workspace",
      setup(build) {
        build.onResolve({ filter: /^[a-z@]/ }, ({ path, kind }) =>
          kind === "entry-point"
            ? undefined
            : { path: resolve(path === "react-dom/client" ? "react-dom/profiling" : path) },
        );
      },
    },
  ],
});

// Replay visual-only viewport resizing and panning in both directions.
async function measureKeyboard(page) {
  const result = await page.evaluate(async () => {
    const field = document.querySelector("input");
    const view = visualViewport;
    const next = () => new Promise((resolve) => requestAnimationFrame(resolve));
    field.focus({ preventScroll: true });
    await next();
    await next();
    window.sample.commits = 0;
    const initialY = window.scrollY;
    let minimumGap = Infinity;
    let maxShift = 0;
    let updates = 0;
    const frames = 180;
    for (let i = 0; i < frames; i++) {
      const inset = Math.round(414 * Math.sin((i / (frames - 1)) * Math.PI));
      const top = Math.round(inset * 0.16);
      Object.defineProperties(view, {
        height: { value: innerHeight - inset, configurable: true },
        offsetTop: { value: top, configurable: true },
      });
      view.dispatchEvent(new Event("resize"));
      view.dispatchEvent(new Event("scroll"));
      await next();
      const rect = field.getBoundingClientRect();
      minimumGap = Math.min(minimumGap, top + view.height - rect.bottom);
      maxShift = Math.max(maxShift, Math.abs(window.scrollY - initialY));
      if (
        Math.abs(
          document.querySelector("dialog").getBoundingClientRect().height - view.height,
        ) <= 1
      )
        updates++;
    }
    return { frames, updates, minimumGap, maxShift, commits: window.sample.commits };
  });
  assert.equal(result.commits, 0, "React rendered during a keyboard transition");
  assert.equal(result.updates, result.frames);
  assert.ok(result.minimumGap >= -1 && result.maxShift <= 1, JSON.stringify(result));
  return result;
}

async function measure(browser, name, selector) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.setContent(
      `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body data-scenario="${name}"><main></main></body>`,
    );
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.waitForFunction(() => window.sample.ready);
    if (name === "Keyboard") {
      return {
        browser: browser.browserType().name(),
        name,
        ...(await measureKeyboard(page)),
      };
    }
    const box = await page.locator(selector).first().boundingBox();
    const horizontal = selector === "[data-track]" || name === "SwipeActions";
    const x = box.x + (name === "SwipeActions" ? 86 : horizontal ? 24 : box.width / 2);
    const y = box.y + box.height / 2;
    // WebKit can dispatch hundreds of synthetic moves before a single paint.
    // Pace both engines so the frame-coalesced sort preview gets a fair sample.
    let previous = 0;
    async function move(target, steps) {
      for (let i = 1; i <= steps; i++) {
        const offset = previous + ((target - previous) * i) / steps;
        await page.mouse.move(
          x + (horizontal ? offset : 0),
          y + (name === "BottomSheet" ? -1 : 1) * (horizontal ? 0 : offset),
        );
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
        );
      }
      previous = target;
    }
    await move(0, 1);
    await page.mouse.down();
    await move(12, 3);
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    assert.ok(
      await page.evaluate(() => window.sample.commits > 0),
      "React profiling must be active",
    );
    // Measure capture through bubble, excluding input dispatch and painting.
    await page.evaluate(() => {
      const sample = window.sample;
      sample.updates = sample.commits = 0;
      sample.handlers = [];
      sample.frames = [];
      let start;
      document.addEventListener(
        "pointermove",
        () => {
          start = performance.now();
        },
        true,
      );
      document.addEventListener("pointermove", () =>
        sample.handlers.push(performance.now() - start),
      );
      const frame = (now) => {
        sample.frames.push(now);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    for (let i = 0; i < 2; i++) {
      await move(196, 48);
      await move(12, 48);
    }
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
    );
    const { updates, commits, handlers, frames } = await page.evaluate(() => window.sample);
    await page.mouse.up();
    assert.equal(commits, 0, name + " rendered during a continuous drag");
    assert.ok(
      handlers.length === 192 && updates > 170 && handlers.length >= updates,
      name +
        " did not exercise the gesture " +
        JSON.stringify({ moves: handlers.length, updates }),
    );
    const p95 = (values) =>
      values.length
        ? +values.sort((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1].toFixed(2)
        : null;
    const intervals = frames.slice(1).map((timestamp, index) => timestamp - frames[index]);
    return {
      browser: browser.browserType().name(),
      name,
      moves: handlers.length,
      updates,
      commits,
      handlerP95ms: p95(handlers),
      rafSamples: intervals.length,
      rafIntervalP95ms: p95(intervals),
    };
  } finally {
    await page.close();
  }
}

console.log(
  "390 x 844, headless, pointer input. React DOM production profiling. Updates count value changes or style mutation batches. Timings depend on the host and timer resolution.",
);
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const [name, selector] of [
      ["Keyboard", "input"],
      ["BottomSheet", "[data-vf-handle]"],
      ["MotionFrame", "[data-vf-drag]"],
      ["useSnapMotion", "[data-track]"],
      ["usePanMotion", "[data-track]"],
      ["SwipeActions", "[data-srrr-row]"],
      ["useReorder", "[data-srrr-handle]"],
    ]) {
      console.log(JSON.stringify(await measure(browser, name, selector)));
    }
  } finally {
    await browser.close();
  }
}
