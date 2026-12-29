import { expect, test, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

test.use({ hasTouch: true });

test("triggers keep focus without outlines after touch, Tab or Escape", async ({ page }) => {
  const errors = await hydrate(page, "keyboardFixture");
  await page.addStyleTag({ content: "button:focus-visible{outline:3px solid green}" });
  for (const kind of ["Default", "Drawer", "Modal", "Custom"]) {
    const trigger = page.getByRole("button", { name: kind, exact: true });
    for (const input of ["tap", "click"] as const) {
      await trigger[input]();
      const dialog = page.getByRole("dialog");
      const field = dialog.getByLabel("First", { exact: true });
      await field[input]();
      await expect(field).toBeFocused();
      await dialog.getByText("Close", { exact: true })[input]();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveCSS("outline-style", "none");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveCSS("outline-style", "none");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
    if (kind === "Drawer") {
      await trigger.tap();
      await page.locator("[data-vf-handle]").tap();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveCSS("outline-style", "none");
    }
    await trigger.press("Enter");
    const dialog = page.getByRole("dialog");
    if (kind === "Default") {
      const slider = dialog.getByRole("slider");
      await slider.press("ArrowUp");
      await expect(slider).toBeFocused();
      await expect(slider).toHaveCSS("outline-style", "none");
    }
    const close = dialog.getByText("Close", { exact: true });
    await close.focus();
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS("outline-style", "none");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS("outline-style", "none");
  }
  // The defaults belong to the components, never every button in the host app.
  const external = await page.evaluateHandle(() =>
    document.body.appendChild(document.createElement("button")),
  );
  await external.focus();
  await page.keyboard.press("ArrowRight");
  expect(await external.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
  expect(errors).toEqual([]);
});

test("a tap focuses in place and preserves text selection, cancelled taps stay cancelled", async ({
  page,
}) => {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "maxTouchPoints", { value: 5, configurable: true });
  });
  await page.getByRole("button", { name: "Drawer", exact: true }).tap();
  const field = page.getByLabel("Reply");
  await field.evaluate((el) => {
    const editor = el as HTMLInputElement;
    const original = editor.focus.bind(editor);
    editor.focus = (options) => {
      window.changes.push(options?.preventScroll ? "in place" : "scroll");
      original(options);
    };
    editor.addEventListener("mousedown", (event) => event.preventDefault(), { once: true });
    editor.addEventListener("click", () => window.changes.push("click"));
  });
  await field.tap();
  await expect(field).not.toBeFocused();
  await field.tap();
  await expect(field).toBeFocused();
  expect(await page.evaluate(() => window.changes)).toEqual(["click", "in place", "click"]);
  await field.fill("한글 입력");
  await field.evaluate((el) => (el as HTMLInputElement).setSelectionRange(1, 3));
  await field.evaluate(() => {
    Object.defineProperty(visualViewport!, "height", { value: 466, configurable: true });
    visualViewport!.dispatchEvent(new Event("resize"));
  });
  await expect(page.locator("dialog")).toHaveCSS("height", "466px");
  await expect(field).toHaveValue("한글 입력");
  expect(
    await field.evaluate((el) => {
      const input = el as HTMLInputElement;
      return [input.selectionStart, input.selectionEnd];
    }),
  ).toEqual([1, 3]);
  expect(errors).toEqual([]);
});

test("a collapsing toolbar cannot pull a reply down before the keyboard arrives", async ({
  page,
}) => {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "maxTouchPoints", { value: 5, configurable: true }),
  );
  await page.getByRole("button", { name: "Default", exact: true }).tap();
  const heights = await page.getByLabel("Reply").evaluate(async (el) => {
    const initial = el.getBoundingClientRect().bottom;
    el.focus({ preventScroll: true });
    const offsets = [];
    for (const height of [842, 858, 844, 790, 670, 568, 437]) {
      Object.defineProperty(window, "innerHeight", { value: 858, configurable: true });
      Object.defineProperty(visualViewport!, "height", { value: height, configurable: true });
      window.dispatchEvent(new Event("resize"));
      visualViewport!.dispatchEvent(new Event("resize"));
      await new Promise(requestAnimationFrame);
      offsets.push(el.getBoundingClientRect().bottom - initial);
    }
    return offsets;
  });
  expect(Math.max(...heights)).toBeLessThanOrEqual(1);
  expect(heights.at(-1)).toBeLessThan(-300);
  expect(errors).toEqual([]);
});

test("a short custom dialog stays in place when the phone toolbar retracts", async ({
  page,
}) => {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "maxTouchPoints", { value: 5, configurable: true }),
  );
  await page.getByRole("button", { name: "Editor first" }).tap();
  const field = page.getByLabel("First", { exact: true });
  const start = await field.evaluate((el) => {
    el.focus({ preventScroll: true });
    // Inspect the first layout before the component's resize callback can run.
    window.addEventListener(
      "resize",
      () => {
        el.setAttribute("data-first-bottom", String(el.getBoundingClientRect().bottom));
      },
      { capture: true, once: true },
    );
    return el.getBoundingClientRect().bottom;
  });
  await page.setViewportSize({ width: 500, height: 856 });
  const held = await field.evaluate(async (el) => {
    await new Promise(requestAnimationFrame);
    return el.getBoundingClientRect().bottom;
  });
  expect(held).toBeCloseTo(start, 0);
  await expect(field).toHaveAttribute("data-first-bottom", /\d/);
  expect(Number(await field.getAttribute("data-first-bottom"))).toBeCloseTo(start, 0);
  // With a hardware keyboard no further resize arrives. Eventually reclaim the space.
  await expect
    .poll(() => field.evaluate((el) => el.getBoundingClientRect().bottom))
    .toBeCloseTo(start + 28, 0);
  expect(errors).toEqual([]);
});

for (const type of ["Drawer", "Modal", "Default", "Custom", "Headless"]) {
  test(
    type + " follows the keyboard without exposing the page between frames",
    async ({ page }) => {
      const errors = await hydrate(page, "keyboardFixture");
      const trigger = page.getByRole("button", { name: type, exact: true });
      await page.evaluate(() => {
        document.querySelector("main")!.style.paddingTop = "1140px";
        window.scrollTo(0, 1020);
      });
      await trigger.tap();
      const field = page.getByLabel(
        type === "Custom" || type === "Headless" ? "End" : "Reply",
        { exact: true },
      );
      await field.evaluate((el) => el.focus({ preventScroll: true }));
      const frames = await field.evaluate(async (el) => {
        const dialog = el.closest("dialog")!;
        const panel = dialog.querySelector("[data-vf-panel],[data-vf-surface]") ?? dialog;
        const backdrop = dialog.querySelector("[data-vf-backdrop]");
        const visual = window.visualViewport!;
        const initial = window.scrollY;
        const samples = [];
        // offsetTop and pageTop can be delivered in different frames. Only
        // a pan confirmed by document coordinates should move a fixed panel.
        for (const [height, offsetTop, pan] of [
          [800, 0, 0],
          [736, 0, 0],
          [590, 176, 0],
          [487, 222, 0],
          [418, 0, 0],
          [396, 45, 45],
          [396, 180, 45],
          [396, 0, 0],
          [501, 151, 0],
          [753, 24, 0],
          [800, 24, 0],
        ]) {
          Object.defineProperties(visual, {
            height: { value: height, configurable: true },
            offsetTop: { value: offsetTop, configurable: true },
            pageTop: { value: initial + pan, configurable: true },
          });
          visual.dispatchEvent(new Event("resize"));
          visual.dispatchEvent(new Event("scroll"));
          await new Promise(requestAnimationFrame);
          const rect = panel.getBoundingClientRect();
          const field = el.getBoundingClientRect();
          const dim = backdrop?.getBoundingClientRect();
          samples.push({
            shift: window.scrollY - initial,
            y: rect.top - pan,
            gap: pan + height - field.bottom,
            uncovered: dim ? Math.max(dim.top, innerHeight - dim.bottom, 0) : 0,
            focus: document.activeElement === el,
          });
        }
        return samples;
      });
      for (const [i, sample] of frames.entries()) {
        expect(sample.shift).toBe(0);
        expect(sample.focus).toBe(true);
        expect(sample.gap).toBeGreaterThanOrEqual(-1);
        expect(sample.uncovered).toBeLessThanOrEqual(1);
        if (i > 0 && i <= 7) expect(sample.y).toBeLessThanOrEqual(frames[i - 1].y + 1);
      }
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      expect(errors).toEqual([]);
    },
  );
}

async function measureTextKeyboard(page: Page, bottomInset = 0) {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "maxTouchPoints", { value: 5, configurable: true }),
  );
  await page.getByRole("button", { name: "Default", exact: true }).tap();
  const field = page.getByLabel("Reply");
  const layer = page.getByRole("dialog");
  if (bottomInset)
    await layer.evaluate((el, px) => {
      el.style.setProperty("--vf-bottom-safe", px + "px");
    }, bottomInset);
  const resize = (height: number) =>
    layer.evaluate(async (el, value) => {
      Object.defineProperty(visualViewport!, "height", { value, configurable: true });
      visualViewport!.dispatchEvent(new Event("resize"));
      await new Promise(requestAnimationFrame);
      // Read in this frame. A second browser round trip can outlive the
      // short grace period for the system navigation bar.
      return el.clientHeight;
    }, height);
  // No keyboard size is assumed until the browser reports an actual resize.
  await field.tap();
  await page.waitForTimeout(130);
  await expect(layer).toHaveCSS("height", "800px");
  await resize(460);
  await expect(layer).toHaveCSS("height", "460px");
  await field.blur();
  await resize(800);
  await expect(layer).toHaveCSS("height", "800px");
  return { errors, field, layer, resize };
}

test("a delayed phone keyboard can lead the next tap, never a keyboard focus or reduced motion", async ({
  page,
}) => {
  const { errors, field, layer, resize } = await measureTextKeyboard(page);
  await field.focus();
  await page.waitForTimeout(120);
  await expect(layer).toHaveCSS("height", "800px");
  await field.blur();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await field.tap();
  await page.waitForTimeout(120);
  await expect(layer).toHaveCSS("height", "800px");
  await field.blur();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await field.evaluate((el) => el.setAttribute("inputmode", "numeric"));
  await field.tap();
  await page.waitForTimeout(120);
  await expect(layer).toHaveCSS("height", "800px");
  await field.blur();
  await field.evaluate((el) => el.removeAttribute("inputmode"));
  await field.tap();
  await expect
    .poll(() => layer.evaluate((el) => el.clientHeight), { intervals: [20] })
    .toBeLessThan(790);
  await resize(442);
  await expect(layer).toHaveCSS("height", "442px");
  expect(await layer.evaluate((el) => getComputedStyle(el, "::after").top)).toBe("442px");
  await field.blur();
  await resize(800);
  await expect(layer).toHaveCSS("height", "800px");
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

test("a returning keyboard leaves room for the system animation before the field settles", async ({
  page,
}) => {
  const time = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time });
  const { errors, field, layer } = await measureTextKeyboard(page);
  await page.clock.pauseAt(new Date(time.getTime() + 30000));
  await field.tap();
  // Some phones pause painting during keyboard startup. The first three
  // frames need to clear the lower keys without racing up the whole screen.
  await page.clock.runFor(48);
  const height = await layer.evaluate((el) => el.clientHeight);
  const progress = (800 - height) / (800 - 460);
  expect(progress).toBeGreaterThan(0.45);
  expect(progress).toBeLessThan(0.75);
  await page.clock.runFor(200);
  await expect(layer).toHaveCSS("height", "460px");
  await expect(field).toBeFocused();
  expect(errors).toEqual([]);
});

test("a late keyboard report cannot drop a raised field back behind the keyboard", async ({
  page,
}) => {
  const { errors, field, layer, resize } = await measureTextKeyboard(page);
  // A busy phone can take over 700 ms between the tap and the first resize.
  await field.tap();
  await expect(layer).toHaveCSS("height", "460px");
  await page.waitForTimeout(565);
  expect(await layer.evaluate((el) => el.clientHeight)).toBe(460);
  await resize(452);
  await expect(layer).toHaveCSS("height", "452px");
  await expect(field).toBeFocused();
  expect(errors).toEqual([]);
});

test("separate keyboard and navigation bar reports keep a raised field steady", async ({
  page,
}) => {
  const { errors, field, layer, resize } = await measureTextKeyboard(page, 24);
  await field.tap();
  await expect(layer).toHaveCSS("height", "460px");
  // Android may include the old navigation space in its first report.
  expect(await resize(484)).toBe(460);
  await resize(460);
  await expect(layer).toHaveCSS("height", "460px");
  expect(await layer.evaluate((el) => getComputedStyle(el, "::after").top)).toBe("460px");

  // A genuinely different keyboard size must win if no second report comes.
  await field.blur();
  await resize(800);
  await field.tap();
  await expect(layer).toHaveCSS("height", "460px");
  await resize(484);
  await expect(layer).toHaveCSS("height", "484px");
  await expect(field).toBeFocused();
  expect(errors).toEqual([]);
});

test("the attached edge stays covered while the OS finishes drawing its keyboard", async ({
  page,
}) => {
  const errors = await hydrate(page, "keyboardFixture");
  for (const kind of ["Default", "Drawer", "Floating", "Modal"]) {
    await page.getByRole("button", { name: kind, exact: true }).tap();
    const layer = page.getByRole("dialog");
    await page.getByLabel("Reply").tap();
    const edge = await layer.evaluate(async (el) => {
      // The visual viewport can finish resizing several frames before Gboard.
      Object.defineProperty(visualViewport!, "height", { value: 460, configurable: true });
      visualViewport!.dispatchEvent(new Event("resize"));
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const style = getComputedStyle(el, "::after");
      return {
        top: style.top,
        content: style.content,
        hit: style.pointerEvents,
        bottom: el.getBoundingClientRect().bottom,
      };
    });
    if (kind === "Default" || kind === "Drawer") {
      expect(edge.bottom).toBe(460);
      expect(edge.top).toBe("460px");
      expect(edge.hit).toBe("none");
    } else expect(["none", "normal"]).toContain(edge.content);
    if (kind === "Default") {
      // The keyboard can stay up long after the opening estimate expires.
      await page.waitForTimeout(1150);
      expect(await layer.evaluate((el) => getComputedStyle(el, "::after").top)).toBe("460px");
    }
    await page.getByLabel("Reply").blur();
    if (kind === "Default" || kind === "Drawer") {
      // On dismissal Gboard can move before the viewport starts expanding.
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await layer.evaluate((el) => getComputedStyle(el, "::after").top)).toBe("460px");
    }
    await page.evaluate(() => {
      Reflect.deleteProperty(visualViewport!, "height");
      visualViewport!.dispatchEvent(new Event("resize"));
    });
    await expect(layer).toHaveCSS("height", "800px");
    expect(
      await layer.evaluate((el) => el.style.getPropertyValue("--vf-keyboard-edge")),
    ).toBe("");
    await page.keyboard.press("Escape");
    await expect(layer).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

for (const source of ["key press", "timeout"]) {
  test(`a hardware keyboard retires the previous phone measurement on ${source}`, async ({
    page,
  }) => {
    const { errors, field, layer } = await measureTextKeyboard(page);
    await field.tap();
    await expect(layer).toHaveAttribute("data-vf-keyboard", "auto");
    if (source === "key press") {
      await page.keyboard.press("a");
      await expect(field).toHaveValue("a");
      await expect(layer).toHaveCSS("height", "800px", { timeout: 450 });
    }
    await expect(layer).not.toHaveAttribute("data-vf-keyboard");
    await expect(layer).toHaveCSS("height", "800px");
    await field.blur();
    await field.tap();
    await page.waitForTimeout(130);
    await expect(layer).toHaveCSS("height", "800px");
    await expect(field).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test("a disappearing system inset never pulls the field down before resize", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Requires the Chromium safe-area override.");
  const device = await page.context().newCDPSession(page);
  const inset = (bottom: number) =>
    device.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 23, bottom } });
  const errors = await hydrate(page, "keyboardFixture");
  for (const kind of ["Default", "Drawer", "Modal", "Editor first"]) {
    await inset(24);
    await page.getByRole("button", { name: kind, exact: true }).tap();
    const field = page.getByLabel(kind === "Editor first" ? "First" : "Reply", {
      exact: true,
    });
    const bottom = () =>
      field.evaluate(async (el) => {
        await new Promise(requestAnimationFrame);
        return el.getBoundingClientRect().bottom;
      });
    const start = await bottom();
    await field.tap();
    const focused = await bottom();
    expect.soft(focused, kind).toBeLessThanOrEqual(start + 1);
    await inset(0);
    expect.soft(await bottom(), kind).toBeLessThanOrEqual(focused + 1);
    await page.evaluate(() => {
      Object.defineProperty(visualViewport!, "height", { value: 424, configurable: true });
      visualViewport!.dispatchEvent(new Event("resize"));
    });
    expect(await bottom()).toBeLessThanOrEqual(424);
    await inset(24);
    await page.evaluate(() => {
      Reflect.deleteProperty(visualViewport!, "height");
      visualViewport!.dispatchEvent(new Event("resize"));
    });
    expect(await bottom()).toBeCloseTo(start, 0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await device.detach();
  expect(errors).toEqual([]);
});

test("home-indicator padding recedes at the same rate as the keyboard", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "The safe-area override is provided by Chromium CDP.",
  );
  const device = await page.context().newCDPSession(page);
  await device.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { top: 0, bottom: 34, left: 0, right: 0 },
  });
  const errors = await hydrate(page, "keyboardFixture");
  await page.getByRole("button", { name: "Default", exact: true }).tap();
  const field = page.getByLabel("Reply");
  await field.tap();
  const bottoms = await field.evaluate(async (el) => {
    const values = [];
    for (const height of [800, 798, 790, 774, 766, 750, 621, 448, 710, 766, 776, 793, 800]) {
      Object.defineProperty(visualViewport!, "height", { value: height, configurable: true });
      visualViewport!.dispatchEvent(new Event("resize"));
      await new Promise(requestAnimationFrame);
      values.push(el.getBoundingClientRect().bottom);
    }
    return values;
  });
  for (let i = 1; i < bottoms.length; i++) {
    const travel = bottoms[i] - bottoms[i - 1];
    if (i <= 7) expect(travel).toBeLessThanOrEqual(1);
    else expect(travel).toBeGreaterThanOrEqual(-1);
  }
  expect(bottoms.at(-1)).toBeCloseTo(bottoms[0], 0);
  await device.detach();
  expect(errors).toEqual([]);
});

for (const kind of ["Default", "Drawer", "Modal", "Custom"]) {
  test(kind + " ignores a brief full viewport during keyboard startup", async ({ page }) => {
    const time = new Date("2026-01-01T12:00:00Z");
    await page.clock.install({ time });
    if (kind === "Modal") await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await hydrate(page, "keyboardFixture");
    await page.setViewportSize({ width: 411, height: 808 });
    await page.getByRole("button", { name: kind, exact: true }).tap();
    const field = page.getByLabel(kind === "Custom" ? "End" : "Reply", { exact: true });
    await field.scrollIntoViewIfNeeded();
    await page.clock.pauseAt(new Date(time.getTime() + 30000));
    const resize = async (height: number, layout = 808) => {
      await page.evaluate(
        ({ height, layout }) => {
          Object.defineProperty(window, "innerHeight", { value: layout, configurable: true });
          Object.defineProperty(visualViewport!, "height", {
            value: height,
            configurable: true,
          });
          visualViewport!.dispatchEvent(new Event("resize"));
        },
        { height, layout },
      );
      await page.clock.runFor(18);
      return field.evaluate((el) => el.getBoundingClientRect().bottom);
    };
    const dialog = page.getByRole("dialog");
    await field.tap();
    await page.clock.runFor(16);
    // Chrome and Gboard can briefly restore the toolbar and the entire window
    // while the same input is still focused and the keyboard is sliding up.
    const first = await resize(425, 784);
    expect(first).toBeLessThanOrEqual(426);
    expect(await resize(784, 784)).toBeCloseTo(first, 0);
    expect(await resize(808)).toBeCloseTo(first, 0);
    await page.clock.runFor(540);
    expect(await resize(472, 784)).toBeLessThanOrEqual(473);
    await expect(field).toBeFocused();
    await resize(808);
    await expect(dialog).not.toHaveAttribute("data-vf-keyboard");

    // A real dismissal may also arrive as a single step without a blur.
    await field.blur();
    await field.tap();
    await resize(472, 784);
    await resize(808);
    await page.clock.runFor(800);
    await expect(dialog).not.toHaveAttribute("data-vf-keyboard");
    await expect(field).toBeFocused();

    // Reopening can also start with a taller suggestion bar, even when
    // the navigation bar hasn't moved. Replay the late second resize.
    await field.blur();
    await field.tap();
    await page.clock.runFor(35);
    const provisional = await resize(449);
    await resize(808);
    await page.clock.runFor(1060);
    expect(await field.evaluate((el) => el.getBoundingClientRect().bottom)).toBeCloseTo(
      provisional,
      0,
    );
    expect(await resize(472, 784)).toBeLessThanOrEqual(473);
    await field.blur();
    await resize(808);
    await expect(dialog).not.toHaveAttribute("data-vf-keyboard");
    expect(errors).toEqual([]);
  });
}

for (const source of ["overlay", "visual"] as const) {
  test(`rotation restores the ${source} keyboard before the next frame without refocusing`, async ({
    page,
  }) => {
    const errors = await hydrate(page, "keyboardFixture");
    if (source === "overlay") {
      await page.evaluate(() => {
        Object.defineProperty(navigator, "virtualKeyboard", {
          configurable: true,
          value: Object.assign(new EventTarget(), {
            boundingRect: new DOMRect(),
            overlaysContent: true,
          }),
        });
      });
    }
    await page.getByRole("button", { name: "Drawer", exact: true }).tap();
    const layer = page.getByRole("dialog");
    const field = page.getByLabel("Reply");
    await field.tap();
    await expect(field).toBeFocused();
    // Rotation can leave focus intact while Android hides and restores Gboard.
    // The first animation frame can arrive hundreds of milliseconds later.
    for (const [width, height, visible] of [
      [864, 303, 67],
      [500, 800, 480],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(layer).toHaveCSS("height", height + "px");
      const bounds = await layer.evaluate(
        (el, { source, visible }) => {
          function report(space: number) {
            if (source === "overlay") {
              const keyboard = (
                navigator as Navigator & {
                  virtualKeyboard: EventTarget & { boundingRect: DOMRect };
                }
              ).virtualKeyboard;
              keyboard.boundingRect = new DOMRect(0, space, innerWidth, innerHeight - space);
              keyboard.dispatchEvent(new Event("geometrychange"));
            } else {
              Object.defineProperty(visualViewport!, "height", {
                configurable: true,
                value: space,
              });
              visualViewport!.dispatchEvent(new Event("resize"));
            }
          }
          report(visible);
          const measured = [el.clientHeight, el.getAttribute("data-vf-keyboard")];
          report(innerHeight);
          if (source === "visual") Reflect.deleteProperty(visualViewport!, "height");
          return measured;
        },
        { source, visible },
      );
      expect(bounds).toEqual([visible, "auto"]);
      await expect(layer).not.toHaveAttribute("data-vf-keyboard");
      await expect(field).toBeFocused();
    }
    expect(errors).toEqual([]);
  });
}
