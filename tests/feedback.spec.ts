import { test, expect, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";
import { swipe } from "./swipe";

test.use({ hasTouch: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const changes = (page: Page) => page.evaluate(() => window.changes);

test("StrictMode reconnect drops cancelled entries and preserves new layout and effect order", async ({
  page,
}) => {
  const errors = await hydrate(page, "mountFeedbackFixture");
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAccessibleName("Mount 2");
  const notice = page.locator("[data-sf-notice=snackbar]");
  await expect(notice).toHaveText("Notice 2");
  const hosts = page.locator("[data-sf-host]");
  await expect(hosts).toHaveCount(2);
  await notice.getByRole("button").click();
  await expect(notice).toHaveCount(0);
  await expect(hosts).toHaveCount(1);
  await button(page, "Confirm").click();
  await expect(panel).toHaveAccessibleName("Form 2");
  await button(page, "Cancel").click();
  await expect(panel).toHaveCount(0);
  await expect
    .poll(() => changes(page))
    .toEqual(["confirm 1 false", "dialog 1 false", "confirm 2 true", "dialog 2 false"]);
  await button(page, "Next request").click();
  await expect(panel).toHaveAccessibleName("Later");
  await page.evaluate(() => window.releaseFixture());
  await expect(hosts).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a provider replaces stale toasts and queues actionable snackbars", async ({ page }) => {
  const errors = await hydrate(page, "feedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const toast = page.locator("[data-sf-notice=toast]");
  await button(page, "Start toast").tap();
  await expect(toast).toHaveText("Saving");
  await expect(toast).toHaveCSS("opacity", "1");
  await button(page, "Complete toast").tap();
  await expect(toast).toHaveText("Saved");
  await button(page, "Replace toast").tap();
  await button(page, "Dismiss old").tap();
  await expect(toast).toHaveText("Latest");
  await toast.getByRole("button").tap();
  await expect(toast).toHaveCount(0);
  await button(page, "Show notices").tap();
  const snack = page.locator("[data-sf-notice=snackbar]");
  await expect(snack).toHaveCSS("border-radius", "12px");
  await expect(snack).toContainText("Archived");
  await button(page, "Undo").tap();
  await expect(snack).toHaveText("Next");
  await snack.getByRole("button").focus();
  await page.keyboard.press("Escape");
  await expect(snack).toHaveCount(0);
  expect(await changes(page)).toEqual(["undo"]);
  expect(errors).toEqual([]);
});

test("touch hold pauses automatic dismissal, release resumes and fires once", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  await button(page, "Flash").tap();
  const toast = page.locator("[data-sf-notice=toast]");
  await expect(toast).toHaveCSS("opacity", "1");
  const box = (await toast.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.waitForTimeout(720);
  await expect(toast).toBeVisible();
  await page.mouse.up();
  await page.mouse.move(1, 310);
  await expect(toast).toHaveCount(0);
  expect(await changes(page)).toEqual(["trigger", "timeout", "gone"]);
  expect(errors).toEqual([]);
});

test("a top toast and bottom snackbar dismiss in opposite directions", async ({
  page,
  browserName,
}) => {
  const errors = await hydrate(page, "feedbackFixture");
  await page.setViewportSize({ width: 360, height: 650 });
  await button(page, "Start toast").tap();
  await button(page, "Show notices").tap();
  for (const kind of ["toast", "snackbar"]) {
    const notice = page.locator("[data-sf-notice=" + kind + "]");
    await expect(notice).toHaveCSS("opacity", "1");
    const bounds = (await notice.boundingBox())!;
    const x = bounds.x + 46,
      y = bounds.y + bounds.height * (kind === "toast" ? 0.78 : 0.22);
    const by = kind === "toast" ? -35 : 36;
    if (browserName === "chromium") await swipe(page, x, y, by);
    else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + by, { steps: 6 });
      await page.mouse.up();
    }
    if (kind === "toast") await expect(notice).toHaveCount(0);
    else await expect(notice).toHaveText("Next");
  }
  await page.evaluate(() => window.releaseFixture());
  await expect(page.locator("[data-sf-host]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Confirm prevents duplicate saves, aborts on dismissal and ignores stale completion", async ({
  page,
}) => {
  const errors = await hydrate(page, "feedbackFixture");
  await button(page, "Upload").click();
  const primary = button(page, "Confirm");
  await primary.evaluate((el) => {
    (el as HTMLButtonElement).click();
    (el as HTMLButtonElement).click();
  });
  await expect(button(page, "Working…")).toBeDisabled();
  await button(page, "Cancel").click();
  await expect.poll(() => changes(page)).toEqual(["upload", "abort", "upload:false"]);
  await page.evaluate(() => window.endUpload(true));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Upload").tap();
  await button(page, "Confirm").tap();
  await page.evaluate(() => window.endUpload(false));
  await expect(page.getByRole("alert")).toBeVisible();
  await button(page, "Try again").tap();
  await page.evaluate(() => window.endUpload(true));
  await expect(page.getByRole("heading", { name: "Done" })).toBeVisible();
  await button(page, "Close").tap();
  await expect
    .poll(() => changes(page))
    .toEqual(["upload", "abort", "upload:false", "upload", "upload", "upload:true"]);
  expect(errors).toEqual([]);
});

test("confirm, form and time requests resolve in order, cancellation settles pending promises", async ({
  page,
}) => {
  const errors = await hydrate(page, "feedbackFixture");
  await button(page, "Queue").focus();
  await page.keyboard.press("Enter");
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAccessibleName("First");
  await button(page, "Confirm").tap();
  await expect(panel).toHaveAccessibleName("Second");
  await page.getByRole("textbox").fill("Busan");
  await button(page, "Confirm").tap();
  await expect(panel).toHaveAccessibleName("Choose a time");
  await button(page, "Done").tap();
  await expect
    .poll(() => changes(page))
    .toEqual(["first:true", "second:Busan", "time:19:15"]);
  await expect(panel).toHaveCount(0);
  await expect(button(page, "Queue")).toBeFocused();
  await button(page, "Queue").click();
  await expect(panel).toHaveAccessibleName("First");
  await page.evaluate(() => window.releaseFixture());
  await expect
    .poll(() => changes(page))
    .toEqual([
      "first:true",
      "second:Busan",
      "time:19:15",
      "first:false",
      "second:null",
      "time:null",
    ]);
  expect(errors).toEqual([]);
});

test("form constraints and validation keep edits, notifications stay above a native dialog", async ({
  page,
}) => {
  const errors = await hydrate(page, "feedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button(page, "Form").tap();
  const field = page.getByLabel("Code");
  await button(page, "Confirm").tap();
  expect(await field.evaluate((el) => (el as HTMLInputElement).validity.valueMissing)).toBe(
    true,
  );
  await field.fill("22");
  await button(page, "Confirm").tap();
  await expect(page.getByRole("alert")).toHaveText("Use 123");
  await expect(field).toHaveValue("22");
  await button(page, "Show inside").tap();
  await expect(page.locator("dialog [data-sf-notice]")).toHaveText("Still editing");
  await field.fill("123");
  await field.press("Enter");
  await expect.poll(() => changes(page)).toEqual(["123"]);
  await expect(page.locator("body > [data-sf-host] [data-sf-notice]")).toHaveText(
    "Still editing",
  );
  await button(page, "Close").tap();
  await expect(page.locator("[data-sf-host]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("time selection respects hour exclusions, switches AM/PM and commits only on Done", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  await button(page, "Pick").tap();
  const hour = page.getByRole("spinbutton", { name: "Hour" });
  const minute = page.getByRole("spinbutton", { name: "Minute" });
  await hour.press("ArrowUp");
  await expect(hour).toHaveAttribute("aria-valuenow", "10");
  await expect(minute).toHaveAttribute("aria-valuenow", "20");
  await minute.press("End");
  await expect(minute).toHaveAttribute("aria-valuenow", "40");
  await page.getByRole("radio", { name: "PM" }).tap();
  await expect(hour).toHaveAttribute("aria-valuetext", "08");
  await expect(minute).toHaveAttribute("aria-disabled", "true");
  await button(page, "Cancel").tap();
  await expect.poll(() => changes(page)).toEqual(["picked:null"]);
  await expect(page.locator("[name=alarm]")).toHaveValue("09:30");
  await button(page, "Pick").tap();
  await expect(hour).toHaveAttribute("aria-valuenow", "9");
  await minute.press("ArrowUp");
  await button(page, "Done").tap();
  await expect.poll(() => changes(page)).toEqual(["picked:null", "picked:09:45"]);
  await expect(page.locator("[name=alarm]")).toHaveValue("09:45");
  expect(errors).toEqual([]);
});

test("the first wheel input survives StrictMode reconnect exactly once", async ({ page }) => {
  const errors = await hydrate(page, "firstWheelFixture");
  await expect(page.locator("[name=at]")).toHaveValue("13:26");
  expect(await changes(page)).toEqual(["13:25", "13:26"]);
  expect(errors).toEqual([]);
});

test("a burst of wheel notches preserves every step and can reverse at the limit", async ({
  page,
}) => {
  const errors = await hydrate(page, "themedFeedbackFixture");
  const minute = page.getByRole("spinbutton", { name: "분", exact: true });
  const burst = (deltas: number[]) =>
    minute.evaluate((node, steps) => {
      for (const deltaY of steps) {
        node.dispatchEvent(new WheelEvent("wheel", { deltaY, cancelable: true }));
      }
    }, deltas);
  await burst([100, 100, 100, 100]);
  await expect(page.locator("[name=at]")).toHaveValue("12:29");
  await burst([-100, -100, 100]);
  await expect(minute).toHaveAttribute("aria-valuenow", "28");
  await minute.press("End");
  await burst([100, 100, -100]);
  await expect(page.locator("[name=at]")).toHaveValue("12:58");
  expect(errors).toEqual([]);
});

test("wheel input survives consecutive frames, switching columns and a later key press", async ({
  page,
}) => {
  const errors = await hydrate(page, "themedFeedbackFixture");
  const field = page.locator("[name=at]");
  const wheel = page.locator("[data-sf-wheel]");
  await wheel.evaluate(async (el) => {
    const [hour, minute] = Array.from(el.querySelectorAll("[data-sf-column]"));
    const step = (node: Element) =>
      node.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, cancelable: true }));
    step(hour);
    for (let i = 0; i < 20; i++) {
      step(minute);
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(field).toHaveValue("13:45");
  const minute = page.getByRole("spinbutton", { name: "분", exact: true });
  for (const [key, expected] of [
    ["ArrowUp", "13:47"],
    ["End", "13:59"],
  ]) {
    await minute.evaluate(async (el, key) => {
      el.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, cancelable: true }));
      el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      await new Promise(requestAnimationFrame);
    }, key);
    await expect(field).toHaveValue(expected);
  }
  expect(errors).toEqual([]);
});

test("wheel handles tapping rows, small trackpad deltas, edge keys and touch without sheet drag", async ({
  page,
  browserName,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  const hour = page.getByRole("spinbutton", { name: "시", exact: true });
  const minute = page.getByRole("spinbutton", { name: "분", exact: true });
  const box = (await minute.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 + 44);
  await expect(minute).toHaveAttribute("aria-valuenow", "5");
  await hour.press("End");
  await expect(page.locator("[name=office]")).toHaveValue("14:00");
  await hour.press("ArrowUp");
  await hour.press("Home");
  await hour.evaluate((el) => {
    for (let i = 0; i < 4; i++)
      el.dispatchEvent(new WheelEvent("wheel", { deltaY: 8, cancelable: true }));
  });
  await expect(hour).toHaveAttribute("aria-valuenow", "13");
  await button(page, "Pick").tap();
  const col = page.getByRole("spinbutton", { name: "Minute" });
  await expect(page.locator("[data-vf-panel]")).toHaveCSS(
    "transform",
    /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/,
  );
  const b = (await col.boundingBox())!;
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  if (browserName === "chromium") await swipe(page, x, y, 78);
  else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 78, { steps: 10 });
    await page.mouse.up();
  }
  await expect(col).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors).toEqual([]);
});

test("controlled dialog can veto saving without retaining the old answer or blocking the next edit", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  await button(page, "Change").tap();
  const field = page.getByLabel("Value");
  await expect(field).toHaveCSS("font-family", /monospace/);
  await expect(button(page, "Confirm")).toHaveCSS("border-radius", "10px");
  await field.fill("keep");
  await field.press("Enter");
  await expect.poll(() => changes(page)).toEqual(["veto"]);
  await expect(field).toBeEditable();
  await page.keyboard.press("Escape");
  await expect.poll(() => changes(page)).toEqual(["veto", "cancelled"]);
  await button(page, "Change").tap();
  await field.fill("수정 완료");
  await button(page, "Confirm").tap();
  await expect.poll(() => changes(page)).toEqual(["veto", "cancelled", "수정 완료"]);
  expect(errors).toEqual([]);
});

test("long labels on a narrow phone never push the snackbar action off screen", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  await page.setViewportSize({ width: 320, height: 568 });
  await button(page, "Snack").tap();
  const snack = page.locator("[data-sf-notice=snackbar]");
  await expect(snack).toHaveCSS("opacity", "1");
  const restore = button(page, "Restore");
  // WebKit's intersection ratio can round down on high-DPI screens.
  for (const target of [snack, restore]) {
    const rect = (await target.boundingBox())!;
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(320);
    expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(rect.y + rect.height).toBeLessThanOrEqual(568);
  }
  await expect(restore).toHaveCSS("min-height", "44px");
  expect(await snack.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await restore.tap();
  await expect(snack).toHaveCount(0);
  expect(await changes(page)).toEqual(["restored"]);
  expect(errors).toEqual([]);
});

test("the snackbar timer pauses during keyboard focus and resumes on blur", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  await button(page, "Timed").tap();
  const action = button(page, "Undo");
  await action.focus();
  await page.waitForTimeout(1000);
  await expect(action).toBeFocused();
  await button(page, "Timed").focus();
  await expect(action).toHaveCount(0);
  expect(await changes(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("a wheel moves its track without React commits for each drag frame", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  const wheel = page.getByRole("spinbutton", { name: "분", exact: true });
  const box = (await wheel.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  const track = wheel.locator("[data-sf-track]");
  const before = await track.evaluate((el) => el.style.transform);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.evaluate(() => (window.renders = 0));
  await page.mouse.move(x, y - 82, { steps: 14 });
  await expect.poll(() => track.evaluate((el) => el.style.transform)).not.toBe(before);
  expect(await page.evaluate(() => window.renders)).toBe(0);
  await page.mouse.up();
  await expect(wheel).not.toHaveAttribute("aria-valuenow", "0");
  expect(errors).toEqual([]);
});

test("Confirm plays real audio only for an explicit success or error status", async ({
  page,
}) => {
  const errors = await hydrate(page, "controlledFeedbackFixture");
  const supported = await page.evaluate(
    () => typeof AudioBufferSourceNode !== "undefined" && typeof AudioContext !== "undefined",
  );
  if (!supported)
    test.info().annotations.push({
      type: "Audio",
      description: "This engine has no Web Audio output. Testing silent completion.",
    });
  await page.evaluate(() => {
    window.played = [];
    if (typeof AudioBufferSourceNode === "undefined") return;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const data = this.buffer!.getChannelData(0);
      if (!data.some((value) => value !== 0)) throw new Error("Empty audio");
      window.played.push(Math.round(this.buffer!.duration * 1000));
      return start.apply(this, args);
    };
  });
  await button(page, "Save").tap();
  await button(page, "Confirm").tap();
  await expect(button(page, "Try again")).toBeVisible();
  await button(page, "Try again").tap();
  await button(page, "Close").tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Silent").tap();
  await expect(page.locator("[data-sf-confirm]")).toHaveCount(0);
  expect(await page.evaluate(() => window.played)).toEqual([]);
  await button(page, "Known failure").tap();
  await expect.poll(() => page.evaluate(() => window.played)).toEqual(supported ? [265] : []);
  await button(page, "Close").tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Known success").tap();
  await expect
    .poll(() => page.evaluate(() => window.played))
    .toEqual(supported ? [265, 320] : []);
  await button(page, "Close").tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => window.played)).toEqual(supported ? [265, 320] : []);
  expect(errors).toEqual([]);
});

test("unavailable audio still permits success and an error-only report", async ({ page }) => {
  const errors = await hydrate(page, "feedbackFixture");
  await page.evaluate(() => {
    Object.defineProperty(window, "AudioContext", { value: undefined });
    Object.defineProperty(window, "webkitAudioContext", { value: undefined });
  });
  await button(page, "Error report").click();
  await button(page, "Close").click();
  await expect.poll(() => changes(page)).toEqual(["error:false"]);
  await button(page, "Theme").click();
  await expect(page.locator("[data-sf-confirm]")).toHaveCSS(
    "background-color",
    "rgb(40, 25, 66)",
  );
  await expect(button(page, "Close")).toHaveCSS("border-radius", "8px");
  await button(page, "Close").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("direct controls and hooks share provider language, sound and theme precedence", async ({
  page,
}) => {
  const errors = await hydrate(page, "themedFeedbackFixture");
  await page.evaluate(() => {
    window.played = [];
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: class {
        constructor() {
          window.played.push(1);
          throw new Error("Muted audio should not initialize");
        }
      },
    });
  });
  await expect(page.locator("[data-sf-wheel]")).toHaveAttribute("lang", "ko");
  await expect(page.locator("[data-sf-time]")).toHaveCSS("border-radius", "20px");
  await button(page, "Notice").tap();
  await expect(page.locator("[data-sf-notice]")).toHaveCSS(
    "background-color",
    "rgb(17, 34, 51)",
  );
  await button(page, "닫기").tap();
  await button(page, "Direct").tap();
  await expect(page.locator("[data-vf-panel]")).toHaveCSS("border-radius", "24px");
  await expect(page.locator("[data-vf-panel]")).toHaveCSS(
    "background-color",
    "rgb(246, 248, 255)",
  );
  await expect(page.locator("[data-sf-actions]")).toHaveAttribute("lang", "ko");
  await expect(button(page, "확인")).toHaveCSS("background-color", "rgb(0, 68, 34)");
  await button(page, "확인").tap();
  await button(page, "닫기").tap();
  await button(page, "Error report").tap();
  await expect(page.locator("[data-sf-confirm]")).toHaveCSS("border-radius", "24px");
  await button(page, "닫기").tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => window.played)).toEqual([]);
  expect(errors).toEqual([]);
});
