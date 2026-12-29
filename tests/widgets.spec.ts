import { test, expect } from "@playwright/test";
import { hydrate } from "./hydrate";
import { swipe } from "./swipe";

test.use({ hasTouch: true });

test("segment and row actions keep focus without outlines on tap, Tab and arrow keys", async ({
  page,
}) => {
  const errors = await hydrate(page, "widgetsFixture");
  await page.addStyleTag({ content: "button:focus-visible {outline:2px solid green}" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const target = page.getByRole("radio", { name: "C", exact: true });
  await target.tap();
  await expect(target).toHaveCSS("outline-style", "none");
  const button = page.getByRole("button", { name: "Options", exact: true });
  await button.tap();
  await page.getByRole("button", { name: "Archive" }).tap();
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Shift+Tab");
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS("outline-style", "none");
  await target.press("ArrowLeft");
  const previous = page.getByRole("radio", { name: "A", exact: true });
  await expect(previous).toBeFocused();
  await expect(previous).toBeChecked();
  await expect(previous).toHaveCSS("outline-style", "none");
  expect(errors).toEqual([]);
});

test("segmented control skips disabled choices, wraps and supports reduced motion", async ({
  page,
}) => {
  const errors = await hydrate(page, "widgetsFixture");
  const group = page.getByRole("radiogroup");
  const a = group.getByRole("radio", { name: "A" });
  const c = group.getByRole("radio", { name: "C" });
  await expect(a).toHaveAttribute("aria-checked", "true");
  await a.focus();
  await page.keyboard.press("ArrowRight");
  await expect(c).toBeFocused();
  await expect(c).toHaveAttribute("aria-checked", "true");
  const indicator = group.locator("[data-srrr-indicator]");
  await expect
    .poll(async () =>
      Math.abs((await c.boundingBox())!.x - (await indicator.boundingBox())!.x),
    )
    .toBeLessThan(0.3);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("ArrowRight");
  await expect(a).toBeFocused();
  await expect(a).toHaveAttribute("aria-checked", "true");
  expect(
    Math.abs((await a.boundingBox())!.x - (await indicator.boundingBox())!.x),
  ).toBeLessThan(0.3);
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  expect(await page.evaluate(() => window.changes)).toEqual(["c", "a", "c", "a"]);
  expect(errors).toEqual([]);
});

test("a mouse swipe reveals actions, Escape only closes the row, and activation returns focus", async ({
  page,
}) => {
  const errors = await hydrate(page, "widgetsFixture");
  const button = page.getByRole("button", { name: "Options", exact: true });
  const action = page.getByRole("button", { name: "Archive" });
  await expect(action).toHaveCount(0);
  const rect = (await page.getByText("Message", { exact: true }).boundingBox())!;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(rect.x + 210, y);
  await page.mouse.down();
  await page.mouse.move(rect.x + 92, y, { steps: 9 });
  await page.mouse.up();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await action.focus();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await action.click();
  await expect(page.locator("[data-result]")).toHaveText("Archived");
  await expect(button).toBeFocused();
  await expect(action).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pin" })).toBeVisible();
  await page.getByRole("button", { name: "Left options" }).click();
  await expect(page.getByRole("button", { name: "Pin" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("refresh handles retry and cancellation without racing or duplicating requests", async ({
  page,
}) => {
  const errors = await hydrate(page, "widgetsFixture");
  const button = page.locator("[data-srrr-refresh] > button");
  await button.click();
  await expect(button).toHaveText("Refreshing");
  await button.evaluate((el: HTMLButtonElement) => {
    el.click();
    el.click();
  });
  expect(await page.evaluate(() => window.changes)).toEqual(["request"]);
  await page.evaluate(() => window.endRefresh(true));
  await expect(button).toHaveText("Failed · Retry");
  await button.click();
  await page.evaluate(() => window.endRefresh(false));
  await expect(button).toHaveText("Refresh");
  await button.click();
  await page.getByText("Close", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.evaluate(() => window.endRefresh(false));
  expect(await page.evaluate(() => window.changes)).toEqual([
    "request",
    "error",
    "request",
    "request",
    "aborted",
  ]);
  expect(errors).toEqual([]);
});

test("native touch scroll, swipe and pull-to-refresh stay separate inside a sheet", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Continuous touch input uses CDP.");
  const errors = await hydrate(page, "widgetsFixture");
  const body = page.getByRole("region", { name: "Entries" });
  const rect = (await body.boundingBox())!;
  await body.evaluate((el) => (el.scrollTop = 100));
  await swipe(page, rect.x + 100, rect.y + 38, 90);
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeLessThan(100);
  await expect(page.locator("[data-srrr-refresh]")).toHaveAttribute("data-state", "idle");
  await body.evaluate((el) => (el.scrollTop = 0));
  await swipe(page, rect.x + 100, rect.y + 38, 42);
  expect(await page.evaluate(() => window.changes)).toEqual([]);
  await swipe(page, rect.x + 100, rect.y + 38, 106);
  await expect.poll(() => page.evaluate(() => window.changes)).toEqual(["request"]);
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuenow", "1");
  await page.evaluate(() => window.endRefresh(false));
  const message = (await page.getByText("Message", { exact: true }).boundingBox())!;
  await swipe(page, message.x + 190, message.y + 8, -110, "x");
  await expect(page.getByRole("button", { name: "Archive" })).toBeVisible();
  expect(errors).toEqual([]);
});
test("turning on reduced motion stops the spinner and clears a settled refresh offset", async ({
  page,
}) => {
  const errors = await hydrate(page, "widgetsFixture");
  const button = page.locator("[data-srrr-refresh] > button");
  const rows = page.locator("[aria-busy]");
  await button.click();
  await expect(button).toHaveText("Refreshing");
  await expect
    .poll(() => rows.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBe(38);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(rows).toHaveCSS("transform", "none");
  await expect(button.locator("svg")).toHaveCSS("transform", "none");
  await expect(button).toHaveText("Refreshing");
  await page.evaluate(() => window.endRefresh(false));
  await expect(button).toHaveText("Refresh");
  await expect(rows).toHaveCSS("transform", "none");
  expect(errors).toEqual([]);
});
