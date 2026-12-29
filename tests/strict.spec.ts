import { test, expect } from "@playwright/test";
import { hydrate } from "./hydrate";

test("Modal reports one backdrop dismissal and honors explicit opt-outs", async ({
  page,
}) => {
  const errors = await hydrate(page, "modalFixture");
  const dialog = page.getByRole("dialog");
  const backdrop = dialog.locator("[data-vf-backdrop]");
  const openAndClickBackdrop = async (name: string) => {
    await page.getByRole("button", { name }).click();
    await expect(dialog.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
    await backdrop.click({ position: { x: 8, y: 8 } });
  };

  await openAndClickBackdrop("Default");
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => window.changes)).toEqual(["trigger", "backdrop"]);

  await openAndClickBackdrop("Ignore backdrop");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await openAndClickBackdrop("Explicit only");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("hydrate a visible sheet, interrupt closing and keep pointer motion out of React commits", async ({
  page,
}) => {
  const errors = await hydrate(page, "fixture");
  const events = () => page.evaluate(() => window.changes);
  await expect.poll(events).toEqual(["open"]);
  const renderCount = () => page.evaluate(() => window.renders);
  const start = await renderCount();
  expect(start).toBeGreaterThan(0);
  const handle = page.locator("[data-vf-handle]");
  expect((await handle.boundingBox())!.y).toBeCloseTo(480, 0);
  await page.mouse.move(220, 492);
  await page.mouse.down();
  await page.mouse.move(220, 208, { steps: 36 });
  expect((await handle.boundingBox())!.y).toBeCloseTo(196, 0);
  expect(await renderCount()).toBe(start);
  await page.mouse.up();
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await expect(page.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
  await page.evaluate(() => window.openPanel(false));
  await expect(page.locator('[data-state="closing"]')).toHaveCount(1);
  await page.evaluate(() => window.openPanel(true));
  await expect.poll(events).toEqual(["open", "open"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    )
    .toBe(true);
  await page.getByText("Close", { exact: true }).click();
  await expect.poll(events).toEqual(["open", "open", "closed-"]);
  await page.getByText("Open", { exact: true }).click();
  expect(await page.locator("[data-vf-panel]").evaluate((el) => el.style.willChange)).toBe(
    "auto",
  );
  expect(errors).toEqual([]);
});

test("losing the window during a captured drag cancels it and accepts the next drag", async ({
  page,
}) => {
  const errors = await hydrate(page, "fixture");
  await expect.poll(() => page.evaluate(() => window.changes)).toEqual(["open"]);
  const grip = page.locator("[data-vf-handle]");
  const top = async () => Math.round((await grip.boundingBox())!.y);
  await page.mouse.move(240, 490);
  await page.mouse.down();
  await page.mouse.move(240, 260, { steps: 10 });
  expect(await top()).toBe(250);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.mouse.up();
  await expect.poll(top).toBe(480);
  await page.mouse.move(240, 490);
  await page.mouse.down();
  await page.mouse.move(240, 145, { steps: 11 });
  await page.mouse.up();
  await expect(grip).toHaveAttribute("aria-valuetext", "90%");
  expect(errors).toEqual([]);
});

test("headless springs interrupt cleanly and never trigger a React commit per frame", async ({
  page,
}) => {
  const errors = await hydrate(page, "customFixture");
  const state = () => page.evaluate(() => window.changes);
  await expect.poll(() => page.evaluate(() => window.renders)).toBeGreaterThan(0);
  const initial = await page.evaluate(() => window.renders);
  await page.getByText("Retarget").click();
  await expect.poll(state).toEqual(["rest-30", "complete"]);
  await page.getByText("Stop").click();
  await page.getByText("Read").click();
  await page.getByText("Jump").click();
  await page.getByText("Read").click();
  expect(await state()).toEqual(["rest-30", "complete", "value-30", "value-7"]);
  expect(await page.evaluate(() => window.renders)).toBe(initial);
  await page.getByText("Retarget").click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(state)
    .toEqual(["rest-30", "complete", "value-30", "value-7", "rest-30", "complete"]);
  expect(errors).toEqual([]);
});

test("custom presence keeps the dialog modal through reversal and respects native form close", async ({
  page,
}) => {
  const time = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time });
  const errors = await hydrate(page, "customFixture");
  const events = () => page.evaluate(() => window.changes);
  await page.getByText("Launch").click();
  await expect.poll(events).toEqual(["entered"]);

  // Reverse four frames into the exit, independent of automation latency.
  await page.clock.pauseAt(new Date(time.getTime() + 30000));
  await page.keyboard.press("Escape");
  await page.clock.runFor(64);
  expect(await events()).toEqual(["entered", "escape"]);
  const progress = await page.evaluate(() => window.lastFrame);
  expect(progress).toBeGreaterThan(0);
  expect(progress).toBeLessThan(1);
  await page.evaluate(() => window.openPanel(true));
  await page.clock.resume();
  await expect.poll(events).toEqual(["entered", "escape", "entered"]);
  await expect(page.locator("dialog")).toHaveCount(1);
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.getByText("Finish").click();
  await expect.poll(events).toEqual(["entered", "escape", "entered", "close", "exited-"]);
  await expect(page.locator("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const fallback of [false, true]) {
  test(
    "custom backdrop survives veto, reverse and cleanup" +
      (fallback ? " without pseudo-element animations" : ""),
    async ({ page }) => {
      const errors = await hydrate(page, "customFixture");
      await page.addStyleTag({
        content: "dialog::backdrop { background: rgb(30 28 50 / 60%); opacity: .7 }",
      });
      if (fallback)
        await page.evaluate(() => Reflect.deleteProperty(window, "KeyframeEffect"));
      const launch = page.getByRole("button", { name: "Launch" });
      const dialog = page.locator("dialog");
      const shade = () => dialog.evaluate((el) => getComputedStyle(el, "::backdrop").opacity);
      const events = () => page.evaluate(() => window.changes);
      await launch.focus();
      await launch.press("Enter");
      await expect.poll(events).toEqual(["entered"]);
      await page.evaluate(() => {
        window.rejectClose = true;
      });
      await page.mouse.click(10, 20);
      await page.keyboard.press("Escape");
      expect(await events()).toEqual(["entered", "escape"]);
      expect(await shade()).toBe("0.7");
      await dialog.getByRole("button", { name: "Action" }).click();
      expect(await events()).toEqual(["entered", "escape", "action"]);

      await page.evaluate(() => {
        window.rejectClose = false;
      });
      await page.keyboard.press("Escape");
      expect(await shade()).toBe("0");
      await page.evaluate(() => window.openPanel(true));
      await expect.poll(events).toEqual(["entered", "escape", "action", "escape", "entered"]);
      expect(await shade()).toBe("0.7");
      await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
      await dialog.getByRole("button", { name: "Finish" }).click();
      expect(await shade()).toBe("0");
      await expect(dialog).toHaveCount(0);
      await expect(launch).toBeFocused();
      expect((await events()).slice(-2)).toEqual(["close", "exited-"]);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
      expect(await page.locator("style").allTextContents()).toEqual([
        "dialog::backdrop { background: rgb(30 28 50 / 60%); opacity: .7 }",
      ]);
      expect(errors).toEqual([]);
    },
  );
}

test("an instant close during entry never completes the interrupted open", async ({
  page,
}) => {
  const errors = await hydrate(page, "customFixture");
  await page.getByText("Launch").click();
  await page
    .getByText("Close instantly")
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(page.locator("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => window.changes)).toEqual(["exited-"]);
  expect(await page.evaluate(() => window.lastFrame ?? 0)).toBe(0);
  expect(errors).toEqual([]);
});

test("the headless drag path avoids React commits and keeps its embedded button usable", async ({
  page,
}) => {
  const errors = await hydrate(page, "customFixture");
  await page.getByText("Launch").click();
  await expect.poll(() => page.evaluate(() => window.changes)).toEqual(["entered"]);
  const commits = await page.evaluate(() => window.renders);
  const grip = (await page.getByText("Swipe", { exact: false }).boundingBox())!;
  await page.mouse.move(grip.x + 4, grip.y + 10);
  await page.mouse.down();
  await page.mouse.move(grip.x + 4, grip.y + 70, { steps: 18 });
  expect(await page.evaluate(() => window.lastFrame)).toBeCloseTo(0.75, 1);
  expect(await page.evaluate(() => window.renders)).toBe(commits);
  await page.mouse.move(grip.x + 4, grip.y + 10, { steps: 8 });
  await page.mouse.up();
  await page.getByText("Action", { exact: true }).click();
  expect(await page.evaluate(() => window.changes)).toEqual(["entered", "action"]);
  expect(errors).toEqual([]);
});

test("a controlled slider accepts, rejects and cancels gestures without re-rendering on each pointer move", async ({
  page,
}) => {
  const errors = await hydrate(page, "advancedFixture");
  const slider = page.getByRole("slider");
  const events = () => page.evaluate(() => window.changes);
  const value = () => page.evaluate(() => window.snapValue);
  await expect.poll(events).toEqual(["settled-1"]);
  await page.waitForFunction(() => window.renders > 0);
  const commits = await page.evaluate(() => window.renders);
  await page.mouse.move(190, 40);
  await page.mouse.down();
  await page.mouse.move(430, 40, { steps: 36 });
  expect(await value()).toBeGreaterThan(150);
  expect(await value()).toBeLessThan(170);
  expect(await page.evaluate(() => window.renders)).toBe(commits);
  await page.mouse.up();
  await expect.poll(events).toEqual(["settled-1", "request-2", "settled-2"]);
  expect(await value()).toBe(150);
  await page.evaluate(() => {
    window.rejectClose = true;
  });
  await page.mouse.move(300, 45);
  await page.mouse.down();
  await page.mouse.move(56, 45, { steps: 15 });
  await page.mouse.up();
  await expect.poll(events).toEqual(["settled-1", "request-2", "settled-2", "request-0"]);
  await expect.poll(value).toBe(150);
  await page.evaluate(() => {
    window.rejectClose = false;
  });
  await page.mouse.move(280, 45);
  await page.mouse.down();
  await page.mouse.move(135, 45, { steps: 10 });
  expect(await value()).toBeCloseTo(5, 0);
  await page.evaluate(() => window.setDisabled(true));
  await expect(slider).toHaveAttribute("aria-disabled", "true");
  await page.mouse.up();
  await expect.poll(value).toBe(150);
  await page.getByText("First").click();
  expect((await events()).length).toBe(4);
  await page.evaluate(() => window.setDisabled(false));
  await expect(slider).toHaveAttribute("tabindex", "0");
  await slider.press("Home");
  await expect.poll(value).toBe(-90);
  await expect(slider).toHaveAttribute("aria-valuenow", "1");
  await page.evaluate(() => window.testSnap(1));
  await expect.poll(value).toBe(0);
  expect((await events()).slice(-3)).toEqual(["request-0", "settled-0", "settled-1"]);
  expect(errors).toEqual([]);
});

test("a sequence can be stopped, replaced, jumped, validated and unmounted while waiting", async ({
  page,
}) => {
  const errors = await hydrate(page, "advancedFixture");
  await page.waitForFunction(() => Boolean(window.steps));
  const events = () => page.evaluate(() => window.changes);
  const invalid = await page.evaluate(() => {
    const { sequence, stop, jump, start } = window.steps;
    const stale = () => window.changes.push("stale");
    sequence([{ to: 4, delay: 0.04 }], stale);
    stop();
    sequence([{ to: 17, delay: 0.05 }, { to: 18 }], stale);
    jump(5);
    sequence([{ to: 19, delay: 0.06 }], stale);
    start(0, { onComplete: stale });
    const valid = [{ to: 6, delay: 0.06 }, { to: 7 }];
    sequence(valid, () => window.changes.push("done"));
    valid[1].to = 88;
    const plans = [
      [],
      [{ to: 1, delay: -1 }],
      [{ to: 1, delay: Infinity }],
      [{ to: 1 }, { to: NaN }],
      [{ to: 0, velocity: Infinity }],
      [{ to: 3, spring: { mass: 0 } }],
    ];
    return plans.every((plan) => {
      try {
        sequence(plan);
        return false;
      } catch (error) {
        return error instanceof RangeError;
      }
    });
  });
  expect(invalid).toBeTruthy();
  await expect.poll(events).toEqual(["settled-1", "rest-7", "done"]);
  expect(await page.evaluate(() => window.steps.value.get())).toBe(7);
  await page.evaluate(() => {
    const steps = Array.from({ length: 12000 }, () => ({ to: 7 }));
    window.steps.sequence(steps, () => window.changes.push("duplicates"));
    window.steps.sequence([{ to: 9, delay: 0.05 }], () => window.changes.push("stale"));
    window.releaseFixture();
  });
  await expect(page.locator("main")).toBeEmpty();
  await page.waitForTimeout(150);
  expect(await events()).toEqual(["settled-1", "rest-7", "done", "rest-7", "duplicates"]);
  expect(await page.evaluate(() => window.steps.value.get())).toBe(7);
  expect(errors).toEqual([]);
});

test("enabling reduced motion while a sequence waits goes directly to the final target once", async ({
  page,
}) => {
  const errors = await hydrate(page, "advancedFixture");
  await page.waitForFunction(() => Boolean(window.steps));
  await page.evaluate(() => {
    window.steps.sequence(
      [
        { to: 11, delay: 4 },
        { to: 15, delay: 4 },
        { to: 26, delay: 4 },
      ],
      () => window.changes.push("complete"),
    );
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => page.evaluate(() => window.changes))
    .toEqual(["settled-1", "rest-26", "complete"]);
  expect(await page.evaluate(() => window.progressLog)).toEqual([26]);
  await page.evaluate(() => {
    window.steps.sequence(
      [
        { to: 3, delay: 4 },
        { to: 12, delay: 4 },
      ],
      () => window.changes.push("done"),
    );
  });
  expect(await page.evaluate(() => window.progressLog)).toEqual([26, 12]);
  expect(await page.evaluate(() => window.changes.slice(-2))).toEqual(["rest-12", "done"]);
  expect(errors).toEqual([]);
});

test("non-dismissible headless dialogs can resize and only announce a new settled index", async ({
  page,
}) => {
  const errors = await hydrate(page, "stopsFixture");
  const events = () => page.evaluate(() => window.changes);
  await expect.poll(events).toEqual(["opened", "settled-0"]);
  await page.keyboard.press("Escape");
  const handle = (await page.getByText("Grab").boundingBox())!;
  await page.mouse.move(handle.x + 90, handle.y + 24);
  await page.mouse.down();
  await page.mouse.move(handle.x + 90, handle.y - 150, { steps: 20 });
  await page.mouse.up();
  await expect.poll(events).toEqual(["opened", "settled-0", "request-2", "settled-2"]);
  expect(await page.evaluate(() => window.lastFrame)).toBe(1);
  await page.evaluate(() => {
    window.rejectClose = true;
  });
  await page.getByText("Middle").click();
  await expect(page.getByText("Stop 2")).toBeVisible();
  await page.evaluate(() => {
    window.rejectClose = false;
  });
  await page.getByText("Middle").click();
  await expect
    .poll(events)
    .toEqual([
      "opened",
      "settled-0",
      "request-2",
      "settled-2",
      "request-1",
      "request-1",
      "settled-1",
    ]);
  await page.getByText("Close").click();
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.evaluate(() => window.openPanel(true));
  await expect
    .poll(async () => (await events()).slice(-3))
    .toEqual(["closed", "opened", "settled-1"]);
  expect(errors).toEqual([]);
});
test("free pan coasts the right distance, stops on contact and stays bounded when resized", async ({
  page,
}) => {
  const errors = await hydrate(page, "panFixture");
  await page.waitForFunction(() => Boolean(window.pan));
  const position = () => page.evaluate(() => window.pan.value.get());
  const events = () => page.evaluate(() => window.changes);
  expect(await position()).toBe(40);
  const renders = await page.evaluate(() => window.renders);
  await page.evaluate(() => window.pan.fling(500));
  await expect.poll(events).toEqual(["rest-100"]);
  expect(await position()).toBe(100);
  await page.evaluate(() => window.pan.fling(1500));
  await expect.poll(position).toBeGreaterThan(104);
  await page.mouse.move(200, 50);
  await page.mouse.down();
  const caught = await position();
  await page.waitForTimeout(90);
  expect(await position()).toBe(caught);
  await page.mouse.move(440, 50, { steps: 18 });
  expect(await position()).toBeGreaterThan(340);
  expect(await position()).toBeLessThan(368);
  await page.mouse.up();
  await expect.poll(events).toEqual(["rest-100", "rest-340"]);
  expect(await page.evaluate(() => window.renders)).toBe(renders);
  await page.evaluate(() => window.pan.fling(-6000));
  await expect.poll(events).toEqual(["rest-100", "rest-340", "rest--80"]);
  await page.evaluate(() => {
    window.pan.jump(290);
    window.setUpper(180);
  });
  await expect.poll(position).toBe(180);
  await page.evaluate(() => window.setDisabled(true));
  await page.waitForFunction(() => window.renders >= 4);
  await page.evaluate(() => {
    window.pan.jump(-40);
    window.pan.fling(-500);
    window.pan.start(1);
  });
  await page.waitForTimeout(90);
  expect(await position()).toBe(180);
  expect(errors).toEqual([]);
});

test("pan respects reduced motion without coasting and cancels a pointer gesture to its start", async ({
  page,
}) => {
  const errors = await hydrate(page, "panFixture");
  await page.waitForFunction(() => Boolean(window.pan));
  const position = () => page.evaluate(() => window.pan.value.get());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => window.renders > 2);
  const grip = page.getByText("Move");
  await grip.evaluate((el) => {
    el.addEventListener(
      "pointerdown",
      (event) => {
        el.setAttribute("data-pointer", String((event as PointerEvent).pointerId));
      },
      { once: true },
    );
  });
  await page.mouse.move(40, 60);
  await page.mouse.down();
  await page.mouse.move(200, 60, { steps: 10 });
  expect(await position()).toBe(200);
  await grip.evaluate((el) => {
    // A lost capture is handled through the same cancellation path as pointercancel.
    const id = Number(el.getAttribute("data-pointer"));
    if (!el.hasPointerCapture(id)) throw new Error("Expected an active drag.");
    el.releasePointerCapture(id);
  });
  await page.mouse.move(220, 60);
  await page.mouse.up();
  await expect.poll(position).toBe(40);
  await page.evaluate(() => window.pan.fling(1000));
  expect(await position()).toBe(40);
  await page.evaluate(() => window.pan.start(999));
  expect(await position()).toBe(340);
  await page.mouse.move(30, 60);
  await page.mouse.down();
  await page.mouse.move(180, 60);
  expect(await position()).toBe(340);
  await page.mouse.up();
  expect(errors).toEqual([]);
});
