import { test, expect, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

test.use({ hasTouch: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const changes = (page: Page) => page.evaluate(() => window.changes);

async function trackFeedback(page: Page) {
  await page.evaluate(() => {
    window.played = [];
    window.audioContexts = 0;
    window.pulses = [];
    Object.defineProperty(navigator, "vibrate", {
      configurable: true,
      value: (pattern: number[]) => {
        window.pulses.push(pattern);
        return true;
      },
    });
    // A deterministic sink even on headless hosts with no audio device.
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: class {
        constructor() {
          window.audioContexts++;
        }
        state = "running";
        sampleRate = 48000;
        createBuffer(_: number, length: number) {
          const samples = new Float32Array(length);
          return { getChannelData: () => samples, duration: length / this.sampleRate };
        }
        createGain() {
          return { gain: { value: 0 }, connect() {}, disconnect() {} };
        }
        createBufferSource() {
          return {
            buffer: { duration: 0 },
            connect() {},
            disconnect() {},
            start() {
              window.played.push(Math.round(this.buffer.duration * 1000));
            },
          };
        }
        async close() {}
      },
    });
  });
}
const cues = (page: Page) =>
  page.evaluate(() => ({ played: window.played, pulses: window.pulses }));

test("Dialog submits every minute in the day by default, and opts into AM/PM", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  const hour = page.getByRole("spinbutton", { name: "Hour" });
  const minute = page.getByRole("spinbutton", { name: "Minute" });
  for (const key of ["Home", "End"]) {
    await button(page, "Day").tap();
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeFocused();
    await expect(hour).toHaveCSS("outline-style", "none");
    await page.keyboard.press("Tab");
    await expect(hour).toBeFocused();
    await expect(hour).toHaveCSS("outline-style", "none");
    const dial = page.locator("[data-sf-dial]");
    expect(
      await dial.evaluate((el) => getComputedStyle(el, "::before").backgroundColor),
    ).toBe("rgb(238, 238, 238)");
    await expect(hour.locator("span")).toHaveCount(24);
    await expect(minute.locator("span")).toHaveCount(60);
    await expect(page.locator("[data-vf-panel]")).toHaveCSS("border-radius", "32px");
    await expect(button(page, "Confirm")).toHaveCSS("border-radius", "999px");
    await hour.press(key);
    await minute.press(key);
    await expect(minute).toBeFocused();
    await expect(minute).toHaveCSS("outline-style", "none");
    await button(page, "Confirm").tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await button(page, "Period").tap();
  await expect(hour).toHaveAttribute("aria-valuetext", "12");
  await expect(page.getByRole("radio", { name: "AM" })).toBeChecked();
  await page.getByRole("radio", { name: "AM" }).press("ArrowRight");
  const pm = page.getByRole("radio", { name: "PM" });
  await expect(pm).toBeFocused();
  await expect(pm).toBeChecked();
  await expect(pm).toHaveCSS("outline-style", "none");
  await expect(page.locator('input[name="alarm"]')).toHaveValue("12:00");
  await button(page, "Confirm").tap();
  await button(page, "Quick").tap();
  await expect(page.getByRole("radio", { name: "AM" })).toBeChecked();
  await hour.press("Home");
  await minute.press("ArrowUp");
  await button(page, "Confirm").tap();
  await expect.poll(() => changes(page)).toEqual(["00:00", "23:59", "12:00", "00:01"]);
  expect(errors).toEqual([]);
});

test("floating confirmation leaves the page usable, closes on an outside tap and Enter saves once", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  const card = page.locator("[data-sf-confirm]");
  await page.setViewportSize({ width: 375, height: 700 });
  await button(page, "Question").tap();
  await expect(card).toHaveAttribute("aria-modal", "false");
  await expect(card).toHaveCSS("border-radius", "32px");
  const check = card.locator("[data-sf-check]");
  const icon = check.locator("[data-sf-ring] > svg");
  await expect(icon).toHaveCSS("width", "28px");
  await expect(icon).toHaveCSS("height", "28px");
  await expect(icon).toHaveCSS("stroke-width", "1.5px");
  await expect(check).toHaveCSS("min-width", "44px");
  await expect(check).toHaveCSS("min-height", "44px");
  await expect(page.locator("dialog[open],[data-vf-backdrop]")).toHaveCount(0);
  await expect(card).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, 30));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(30);
  await button(page, "Other").tap();
  await expect(card).toHaveCount(0);
  await button(page, "Question").tap();
  await expect(card).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await button(page, "Question").tap();
  await expect(card).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card).toHaveAttribute("role", "status");
  await expect(card).toHaveCSS("height", "86px");
  await expect(card).toHaveCSS("width", "86px");
  await expect(card.locator("[data-sf-ring] > svg")).toHaveCSS("width", "48px");
  await expect(card.locator("button")).toHaveCount(0);
  await expect(card).toHaveCount(0);
  await expect.poll(() => changes(page)).toEqual(["false", "false", "true"]);
  expect(errors).toEqual([]);
});

test("standalone reports fit small screens and honor theme and reduced motion", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await trackFeedback(page);
  await button(page, "Success").tap();
  const card = page.locator("[data-sf-confirm]");
  await expect(card).toHaveCSS("border-radius", "23px");
  await expect(card).toHaveCSS("height", "74px");
  await expect(card).toHaveAccessibleName("Done");
  await expect(card).toHaveCount(0);
  await button(page, "Failure").tap();
  await expect(card).toHaveCSS("animation-name", "none");
  await expect(card.locator("[data-sf-ring]")).toHaveCSS("color", "rgb(194, 27, 25)");
  const errorIcon = card.locator("[data-sf-ring] > svg");
  await expect(errorIcon).toHaveCSS("width", "32px");
  await expect(errorIcon).toHaveCSS("height", "32px");
  await expect(errorIcon).toHaveCSS("stroke-width", "1.5px");
  await expect(button(page, "Close")).toBeInViewport({ ratio: 0.99 });
  await button(page, "Other").tap();
  await expect(card).toBeVisible();
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(card).toBeInViewport({ ratio: 0.99 });
  expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await button(page, "Close").tap();
  await expect(card).toHaveCount(0);
  expect(await cues(page)).toEqual({ played: [320, 265], pulses: [[26, 42, 36]] });
  expect(errors).toEqual([]);
});

test("plain, informational, loading and muted notices do not initialize audio", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trackFeedback(page);
  for (const label of ["Plain", "Info", "Loading", "Muted result"]) {
    await button(page, label).tap();
    const notice = page.locator("[data-sf-notice]");
    await expect(notice).toBeVisible();
    await notice.locator("[data-sf-dismiss]").tap();
    await expect(notice).toHaveCount(0);
  }
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  expect(await cues(page)).toEqual({ played: [], pulses: [] });
  expect(errors).toEqual([]);
});

test("a queued toast plays just once when its status becomes success", async ({ page }) => {
  const errors = await hydrate(page, "feedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trackFeedback(page);
  await button(page, "Start toast").tap();
  await expect(page.locator("[data-sf-notice]")).toContainText("Saving");
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  await button(page, "Complete toast").tap();
  await expect(page.locator("[data-sf-notice]")).toContainText("Saved");
  await button(page, "Complete toast").tap();
  await button(page, "Replace toast").tap();
  await expect(page.locator("[data-sf-notice]")).toContainText("Latest");
  expect(await cues(page)).toEqual({ played: [320], pulses: [] });
  expect(errors).toEqual([]);
});

test("Toast stays plain, Snackbar keeps the status, error cues are independent of sound", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trackFeedback(page);
  const toast = page.locator("[data-sf-notice=toast]");
  const snack = page.locator("[data-sf-notice=snackbar]");
  await button(page, "Toast success").tap();
  await expect(toast).toHaveText("Saved");
  await expect(toast.locator("[data-sf-mark]")).toHaveCount(0);
  await button(page, "Toast error").tap();
  await expect(toast.getByRole("alert")).toHaveText("Failed");
  await expect(toast.locator("[data-sf-mark]")).toHaveCount(0);
  await button(page, "Snack error").tap();
  await expect(snack).toHaveCSS("border-radius", "28px");
  await expect(snack.locator("[data-sf-mark=error]")).toBeVisible();
  await snack.locator("[data-sf-dismiss]").tap();
  await button(page, "Snack success").tap();
  await expect(snack.locator("[data-sf-mark=success]")).toBeVisible();
  await button(page, "Quiet").tap();
  await expect(toast).toHaveText("Quiet");
  await button(page, "Bridge").tap();
  await expect(toast).toHaveText("Native");
  await expect.poll(() => changes(page)).toEqual(["error"]);
  expect(await cues(page)).toEqual({
    played: [320, 265, 265, 320],
    pulses: [
      [26, 42, 36],
      [26, 42, 36],
    ],
  });
  expect(errors).toEqual([]);
});

test("invalid fields and pull to refresh stay silent and vibrate once per failure", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trackFeedback(page);
  await button(page, "Required").tap();
  await expect(page.getByLabel("A", { exact: true })).toHaveCSS("border-radius", "9px");
  await button(page, "Confirm").tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect.poll(() => cues(page)).toEqual({ played: [], pulses: [[26, 42, 36]] });
  await button(page, "Confirm").tap();
  await expect
    .poll(() => cues(page))
    .toEqual({
      played: [],
      pulses: [
        [26, 42, 36],
        [26, 42, 36],
      ],
    });
  await page.getByLabel("A", { exact: true }).fill("a");
  await page.getByLabel("B", { exact: true }).fill("b");
  await button(page, "Confirm").tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Refresh").tap();
  await button(page, "Failed · Retry").tap();
  await expect(button(page, "Refresh")).toBeVisible();
  expect(await cues(page)).toEqual({
    played: [],
    pulses: [
      [26, 42, 36],
      [26, 42, 36],
      [26, 42, 36],
    ],
  });
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  expect(errors).toEqual([]);
});

test("a pending time dialog locks the wheel, preserves the draft on failure and submits it after retry", async ({
  page,
}) => {
  const errors = await hydrate(page, "defaultFeedbackFixture");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trackFeedback(page);
  await button(page, "Book").tap();
  const minute = page.getByRole("spinbutton", { name: "Minute" });
  await minute.press("ArrowUp");
  await button(page, "Confirm").tap();
  await expect(minute).toHaveAttribute("aria-disabled", "true");
  await minute.press("ArrowUp");
  await expect(minute).toHaveAttribute("aria-valuenow", "21");
  await page.evaluate(() => window.endUpload(false));
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(minute).not.toHaveAttribute("aria-disabled", "true");
  await minute.press("ArrowUp");
  await button(page, "Confirm").tap();
  await page.evaluate(() => window.endUpload(true));
  await expect.poll(() => changes(page)).toEqual(["18:22"]);
  expect(await cues(page)).toEqual({ played: [], pulses: [[26, 42, 36]] });
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  expect(errors).toEqual([]);
});
