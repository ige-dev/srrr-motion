import { test, expect, type Page, type Locator } from "@playwright/test";
import { hydrate } from "./hydrate";

async function open(
  page: Page,
  kind: string,
  source: "visual" | "overlay" | "window" = "visual",
) {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate((source) => {
    const viewport = Object.assign(new EventTarget(), {
      width: innerWidth,
      height: innerHeight,
      offsetTop: 0,
      offsetLeft: 0,
      scale: 1,
    });
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: source === "window" ? null : viewport,
    });
    if (source === "overlay")
      Object.defineProperty(navigator, "virtualKeyboard", {
        configurable: true,
        value: Object.assign(new EventTarget(), {
          boundingRect: new DOMRect(),
          overlaysContent: true,
        }),
      });
  }, source);
  await page.getByRole("button", { name: kind, exact: true }).click();
  return errors;
}

async function visual(page: Page, height: number, offsetTop = 0, scale = 1) {
  await page.evaluate(
    ({ height, offsetTop, scale }) => {
      Object.assign(visualViewport!, { height, offsetTop, scale, width: innerWidth / scale });
      visualViewport!.dispatchEvent(new Event("resize"));
      visualViewport!.dispatchEvent(new Event("scroll"));
    },
    { height, offsetTop, scale },
  );
}

async function overlay(page: Page, top: number, height?: number) {
  await page.evaluate(
    ({ y, height }) => {
      const keyboard = (
        navigator as Navigator & { virtualKeyboard: EventTarget & { boundingRect: DOMRect } }
      ).virtualKeyboard;
      keyboard.boundingRect = new DOMRect(0, y, innerWidth, height ?? innerHeight - y);
      keyboard.dispatchEvent(new Event("geometrychange"));
    },
    { y: top, height },
  );
}

const top = (node: Locator) =>
  node.evaluate((el) => Math.round(el.getBoundingClientRect().top));

async function visible(field: Locator, start: number, end: number) {
  await expect
    .poll(() =>
      field.evaluate(
        (el, [start, end]) => {
          const rect = el.getBoundingClientRect();
          for (let p = el.parentElement; p; p = p.parentElement) {
            if (getComputedStyle(p).overflowY === "visible") continue;
            const box = p.getBoundingClientRect();
            start = Math.max(start, box.top);
            end = Math.min(end, box.bottom);
          }
          return {
            top: Math.round(Math.min(0, rect.top - start)),
            bottom: Math.round(Math.max(0, rect.bottom - end)),
          };
        },
        [start, end],
      ),
    )
    .toEqual({ top: 0, bottom: 0 });
}

test("opening a form does not raise the keyboard until the user chooses an editor", async ({
  page,
}) => {
  const errors = await open(page, "Editor first");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("First", { exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.getByRole("button", { name: "Editor first" })).toBeFocused();
  await page.getByRole("button", { name: "Headless", exact: true }).click();
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Headless" })).toBeFocused();
  expect(errors).toEqual([]);
});
test("initialFocus selects the requested input or dialog without leaving an autofocus attribute", async ({
  page,
}) => {
  const errors = await open(page, "Write");
  await expect(page.getByLabel("Message")).toBeFocused();
  await expect(page.locator("[autofocus]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Read", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeFocused();
  await expect(page.locator("[autofocus]")).toHaveCount(0);
  expect(errors).toEqual([]);
});
for (const [kind, height] of [
  ["Default", 320],
  ["Expand", 480],
  ["Resize", 192],
  ["Floating", 307],
] as const) {
  test(
    kind + " keeps the reply pinned through keyboard panning, edits and restoration",
    async ({ page }) => {
      const errors = await open(page, kind);
      const panel = page.locator("[data-vf-panel]");
      const field = page.getByLabel("Reply");
      const original = await top(panel);
      await field.fill("안녕하세요");
      const before = await page.evaluate(() => window.changes);
      const gap = kind === "Floating" ? 16 : 0;
      await visual(page, 480, 36);
      await expect.poll(() => top(panel)).toBe(516 - gap - height);
      await visible(field, 36, 516);
      await expect(field).toBeFocused();
      await expect
        .poll(() =>
          page
            .locator("[data-vf-footer]")
            .evaluate((el) => Math.round(el.getBoundingClientRect().bottom)),
        )
        .toBe(516 - gap);
      await visual(page, 380);
      await expect(page.getByRole("dialog")).toHaveCSS("height", "380px");
      await visible(field, 0, 380);
      await visual(page, 800);
      await expect.poll(() => top(panel)).toBe(original);
      await expect(field).toHaveValue("안녕하세요");
      await expect(field).toBeFocused();
      expect(await page.evaluate(() => window.changes)).toEqual(before);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
      expect(errors).toEqual([]);
    },
  );
}

for (const kind of [
  "Default",
  "Content",
  "Modal",
  "Drawer",
  "Custom",
  "Headless",
  "Inline",
]) {
  test(
    kind + " reveals the actual field across nested scroll areas and editor changes",
    async ({ page }) => {
      const errors = await open(page, kind);
      const field = page.getByLabel("End", { exact: true });
      await field.evaluate((el) => el.focus({ preventScroll: true }));
      const background = await page.evaluate(() => scrollY);
      await visual(page, 360, 24);
      await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
      await visible(field, 24, 384);
      for (const label of ["First", "Notes", "Rich text", "End"]) {
        const next = page.getByLabel(label, { exact: true });
        await next.evaluate((el) => el.focus({ preventScroll: true }));
        await visible(next, 24, 384);
        await expect(next).toBeFocused();
      }
      expect(await page.evaluate(() => scrollY)).toBe(background);
      await page.evaluate(() => window.releaseFixture());
      await visual(page, 800);
      await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
      expect(errors).toEqual([]);
    },
  );
}

for (const kind of ["Default", "Expand", "Floating"]) {
  test(kind + " has one-to-one handle travel with the keyboard raised", async ({ page }) => {
    const errors = await open(page, kind);
    const grip = page.locator("[data-vf-handle]");
    await page.getByLabel("Reply").focus();
    await visual(page, 480);
    await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
    const y = await top(grip);
    await page.mouse.move(220, y + 12);
    await page.mouse.down();
    await page.mouse.move(220, y + 76, { steps: 8 });
    await expect.poll(() => top(grip)).toBe(y + 64);
    await page.mouse.move(220, y + 12, { steps: 8 });
    await page.waitForTimeout(115);
    await page.mouse.up();
    await expect(grip).toHaveAttribute("aria-valuenow", "1");
    await visual(page, 800);
    await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("a fast release past the last move still dismisses a sheet above the keyboard", async ({
  page,
}) => {
  const errors = await open(page, "Expand");
  const grip = page.locator("[data-vf-handle]");
  await page.getByLabel("Reply").focus();
  await visual(page, 480);
  await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
  const y = await top(grip);
  await page.mouse.move(220, y + 12);
  await grip.evaluate((el) =>
    el.addEventListener(
      "pointerdown",
      (event) => {
        if (event instanceof PointerEvent) el.dataset.pointer = String(event.pointerId);
      },
      { once: true },
    ),
  );
  await page.mouse.down();
  // A busy mobile browser may coalesce move events. Only release
  // carries the final coordinate when the second sample is dropped.
  await page.mouse.move(220, y + 26);
  await grip.evaluate((el) =>
    el.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: Number(el.dataset.pointer),
        clientX: 220,
        clientY: 468,
        isPrimary: true,
      }),
    ),
  );
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("keyboard animation preserves a mid-list reading position and follows the last reply only at the end", async ({
  page,
}) => {
  const errors = await open(page, "Default");
  const messages = page.locator("[data-vf-body]");
  const panel = page.locator("[data-vf-panel]");
  await page.getByLabel("Reply").focus();
  await messages.evaluate((el) => (el.scrollTop = 225));
  for (const height of [792, 756, 690, 480, 350, 420, 724, 800]) {
    await visual(page, height);
    await expect.poll(() => top(panel)).toBe(height - 320);
    expect(await messages.evaluate((el) => el.scrollTop)).toBe(225);
  }
  await messages.evaluate((el) => (el.scrollTop = el.scrollHeight));
  for (const height of [280, 240, 290, 800]) {
    await visual(page, height);
    await expect(page.locator("dialog")).toHaveCSS("height", height + "px");
    await expect
      .poll(() =>
        messages.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop)),
      )
      .toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});

for (const kind of ["Default", "Modal", "Drawer", "Custom"]) {
  test(
    kind + " follows a docked overlay even when its origin is misplaced",
    async ({ page }) => {
      const errors = await open(page, kind, "overlay");
      const field = page.getByLabel("End", { exact: true });
      await field.evaluate((node) => node.focus({ preventScroll: true }));
      const y = await page.evaluate(() => scrollY);
      await overlay(page, 51, 311);
      await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
      await visible(field, 0, 489);
      await visual(page, 489);
      await visible(field, 0, 489);
      await overlay(page, 800);
      await visual(page, 800);
      await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
      await expect(field).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(y);
      expect(errors).toEqual([]);
    },
  );
}

test.describe("touch overlay keyboard", () => {
  test.use({ hasTouch: true });

  test("a second tap can follow a delayed docked overlay before its geometry arrives", async ({
    page,
  }) => {
    const errors = await open(page, "Default", "overlay");
    const field = page.getByLabel("Reply");
    const dialog = page.getByRole("dialog");
    await field.tap();
    await page.waitForTimeout(140);
    await expect(dialog).toHaveCSS("height", "800px");
    await overlay(page, 51, 311);
    await expect(dialog).toHaveCSS("height", "489px");
    await field.blur();
    await overlay(page, 800);
    await expect(dialog).toHaveCSS("height", "800px");
    await field.tap();
    await expect(dialog).toHaveCSS("height", "489px", { timeout: 900 });
    await overlay(page, 51, 330);
    await expect(dialog).toHaveCSS("height", "470px");
    await visible(field, 0, 470);
    expect(errors).toEqual([]);
  });
});

test("keyboard geometry and visual resize do not double the inset", async ({ page }) => {
  const errors = await open(page, "Default", "overlay");
  await page.getByLabel("Reply").focus();
  await overlay(page, 460);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCSS("height", "460px");
  await visual(page, 460);
  await expect.poll(() => top(page.locator("[data-vf-panel]"))).toBe(140);
  await overlay(page, 800);
  await visual(page, 800);
  await expect(dialog).toHaveCSS("height", "800px");
  expect(
    await page.evaluate(
      () =>
        (navigator as Navigator & { virtualKeyboard: { overlaysContent: boolean } })
          .virtualKeyboard.overlaysContent,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("resizes-content without VisualViewport preserves the stop and resets on rotation", async ({
  page,
}) => {
  const errors = await open(page, "Default", "window");
  const field = page.getByLabel("Reply");
  await field.fill("Still here");
  const panel = page.locator("[data-vf-panel]");
  await page.setViewportSize({ width: 500, height: 440 });
  await expect.poll(() => top(panel)).toBe(120);
  await visible(field, 0, 440);
  await page.setViewportSize({ width: 800, height: 420 });
  await expect.poll(() => top(panel)).toBe(252);
  await page.setViewportSize({ width: 500, height: 800 });
  await expect.poll(() => top(panel)).toBe(480);
  await expect(field).toHaveValue("Still here");
  expect(errors).toEqual([]);
});

test("a very short landscape window can scroll exceptionally tall pinned content", async ({
  page,
}) => {
  const errors = await open(page, "Small");
  const field = page.getByLabel("Reply");
  await field.evaluate((el) => el.focus({ preventScroll: true }));
  await visual(page, 166);
  await expect(page.locator("[data-vf-compact]")).toHaveCount(1);
  await visible(field, 0, 166);
  await visual(page, 800);
  await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
  await visible(field, 0, 800);
  await field.blur();
  await expect(page.locator("[data-vf-compact]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("navigation bars resize the viewport without triggering keyboard expansion", async ({
  page,
}) => {
  const errors = await open(page, "Expand", "window");
  const field = page.getByLabel("Reply");
  await field.fill("안녕하세요");
  const layer = page.getByRole("dialog");
  for (const height of [776, 800, 488, 776, 800]) {
    await page.setViewportSize({ width: 500, height });
    await expect(layer).toHaveCSS("height", height + "px");
    await expect(page.locator("[data-vf-keyboard]")).toHaveCount(height === 488 ? 1 : 0);
    await expect
      .poll(() => top(page.locator("[data-vf-panel]")))
      .toBe(height === 488 ? 0 : Math.round(height * 0.6));
    await visible(field, 0, height);
  }
  await expect(field).toHaveValue("안녕하세요");
  expect(errors).toEqual([]);
});

for (const kind of ["Default", "Modal", "Drawer"]) {
  test(
    kind + " keeps the focused field reachable after rotation with the keyboard still open",
    async ({ page }) => {
      const errors = await open(page, kind, "window");
      const field = page.getByLabel("Reply");
      await field.fill("Still editing");
      for (const [width, height] of [
        [500, 480],
        [800, 132],
        [500, 800],
      ]) {
        await page.setViewportSize({ width, height });
        await expect(page.getByRole("dialog")).toHaveCSS("height", height + "px");
        await visible(field, 0, height);
        await expect(field).toBeFocused();
        await expect(field).toHaveValue("Still editing");
      }
      await expect(page.locator("[data-vf-compact]")).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
}

test("pinch zoom alone leaves snap geometry alone, and opting out preserves authored layout", async ({
  page,
}) => {
  const errors = await open(page, "Default");
  await page.getByLabel("Reply").focus();
  await visual(page, 400, 80, 2);
  const dialog = page.getByRole("dialog");
  await expect.poll(() => top(page.locator("[data-vf-panel]"))).toBe(480);
  await expect(dialog).toHaveCSS("width", "500px");
  await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Manual" }).click();
  await page.getByLabel("Reply").focus();
  await visual(page, 360);
  await expect(dialog).toHaveCSS("height", "800px");
  expect(errors).toEqual([]);
});

for (const kind of ["Custom", "Default"]) {
  test(
    kind + " keeps touch defaults readable, preserves CSS overrides and permits zoom",
    async ({ page }) => {
      const errors = await open(page, kind);
      const field = page.getByLabel("Search");
      if (await page.evaluate(() => matchMedia("(any-pointer: coarse)").matches)) {
        const size = await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(size).toBeGreaterThanOrEqual(16);
      }
      await expect(page.getByLabel("Custom font")).toHaveCSS("font-size", "18px");
      await page.addStyleTag({ content: "input {font-size: 19px}" });
      await expect(field).toHaveCSS("font-size", "19px");
      await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
        "content",
        "width=device-width,initial-scale=1",
      );
      expect(errors).toEqual([]);
    },
  );
}

for (const kind of ["Modal", "Drawer", "Default", "Custom", "Headless"]) {
  test(
    kind + " constrains a tall multiline editor in a landscape keyboard and restores it",
    async ({ page }) => {
      const errors = await open(page, kind);
      const field = page.getByLabel("Notes");
      const height = await field.evaluate((el) => {
        Object.assign(el.style, {
          height: "180px",
          minHeight: "145px",
          maxHeight: "215px",
          overflowY: "hidden",
        });
        el.focus({ preventScroll: true });
        return el.getBoundingClientRect().height;
      });
      const value = "첫 줄\n다음 줄\n한글 입력 중\n마지막 줄";
      await field.fill(value);
      await visual(page, 66, 18);
      await visible(field, 18, 84);
      await expect(field).toHaveCSS("overflow-y", "auto");
      await expect(field).toBeFocused();
      await expect(field).toHaveValue(value);
      const fitted = await field.evaluate((el) => el.getBoundingClientRect().height);
      expect(fitted).toBeGreaterThan(38);
      const more = value + "\n한 줄 더\n마지막 추가";
      await field.fill(more);
      await expect
        .poll(() => field.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop))
        .toBeLessThanOrEqual(1);
      await field.evaluate((el) => {
        const textarea = el as HTMLTextAreaElement;
        textarea.setSelectionRange(1, 1);
        textarea.scrollTop = 0;
        textarea.dispatchEvent(new Event("compositionend", { bubbles: true }));
      });
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await field.evaluate((el) => el.scrollTop)).toBe(0);
      expect(await field.evaluate((el) => (el as HTMLTextAreaElement).selectionStart)).toBe(
        1,
      );
      await field.fill(value);
      for (const top of [4, 28, 18]) {
        await visual(page, 66, top);
        await visible(field, top, top + 66);
        expect(await field.evaluate((el) => el.getBoundingClientRect().height)).toBe(fitted);
      }
      await visual(page, 800);
      await expect
        .poll(() => field.evaluate((el) => el.getBoundingClientRect().height))
        .toBe(height);
      await expect(field).toHaveCSS("min-height", "145px");
      await expect(field).toHaveCSS("max-height", "215px");
      await expect(field).toHaveCSS("overflow-y", "hidden");
      await expect(field).toHaveValue(value);
      expect(errors).toEqual([]);
    },
  );
}
