import { test, expect, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";
import { swipe } from "./swipe";

test.use({ hasTouch: true });
test("a tap reorder keeps focus without leaving a ring after the drop", async ({ page }) => {
  const errors = await hydrate(page, "reorderFixture");
  await page.addStyleTag({ content: "button:focus-visible {outline: 2px solid green}" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const first = lift(page, 1);
  await first.tap();
  await expect(first).toHaveCSS("outline-style", "none");
  await lift(page, 2).tap();
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(first).toBeFocused();
  await page.keyboard.press("Space");
  await expect(first).toHaveCSS("outline-style", "none");
  await first.press("ArrowDown");
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "none");
  await first.press("Escape");
  expect(errors).toEqual([]);
});
const lift = (page: Page, n: number) =>
  page.getByRole("button", { name: "Reorder Row " + n, exact: true });
const events = (page: Page) => page.evaluate(() => window.changes);
const topRows = (page: Page) =>
  page
    .getByRole("listitem")
    .evaluateAll((els) => els.slice(0, 4).map((el) => el.textContent));

test("keyboard commits once, retains focus and cancels Escape before the native dialog", async ({
  page,
}) => {
  const errors = await hydrate(page, "reorderFixture");
  const first = lift(page, 1);
  await expect(lift(page, 5)).toBeDisabled();
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("dialog").getByRole("status")).toContainText(
    "Position 3 of 20",
  );
  await expect.poll(() => events(page)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect.poll(() => topRows(page)).toEqual(["Row 2", "Row 3", "Row 1", "Row 4"]);
  await expect(first).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
  const box = await first.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(
    (await page.locator("[data-vf-body]").boundingBox())!.y - 1,
  );
  await expect.poll(() => events(page)).toEqual(["Row 1:0->2"]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("mouse drags variable-height rows, auto-scrolls the SimpleBar viewport, and supports veto", async ({
  page,
}) => {
  const errors = await hydrate(page, "reorderFixture");
  const panel = page.locator("[data-vf-body]");
  await expect(page.locator(".simplebar-vertical")).toBeVisible();
  const first = lift(page, 1);
  const origin = (await first.boundingBox())!;
  const x = origin.x + 20,
    y = origin.y + 20;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 90, { steps: 8 });
  await expect(page.locator("[data-srrr-dragging]")).toHaveCount(1);
  expect(await events(page)).toEqual([]);
  await page.mouse.up();
  await expect.poll(() => topRows(page)).toEqual(["Row 2", "Row 3", "Row 1", "Row 4"]);
  expect(await events(page)).toEqual(["Row 1:0->2"]);
  await page.getByRole("button", { name: "Veto" }).click();
  await lift(page, 2).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect.poll(() => topRows(page)).toEqual(["Row 2", "Row 3", "Row 1", "Row 4"]);
  const box = (await panel.boundingBox())!;
  await lift(page, 2).hover();
  await page.mouse.down();
  await page.mouse.move(x, box.y + box.height - 6, { steps: 12 });
  await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(65);
  await page.mouse.up();
  await expect(page.locator("[data-srrr-dragging]")).toHaveCount(0);
  expect((await events(page)).length).toBe(3);
  expect(errors).toEqual([]);
});

test("two taps reorder without dragging and headless RTL rows follow physical arrow direction", async ({
  page,
}) => {
  const errors = await hydrate(page, "reorderFixture");
  await lift(page, 1).tap();
  await expect(lift(page, 1)).toHaveAttribute("aria-pressed", "true");
  await lift(page, 3).tap();
  await expect.poll(() => topRows(page)).toEqual(["Row 2", "Row 3", "Row 1", "Row 4"]);
  await page.getByRole("button", { name: "Done" }).click();
  const a = page.getByLabel("A 순서 변경");
  await a.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(page.locator("[data-srrr-item]")).toHaveText(["B", "A", "C"]);
  await expect(a).toBeFocused();
  expect(errors).toEqual([]);
});

test("touch reorder owns just the grip and does not dismiss a sheet", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Touch path injection uses CDP.");
  const errors = await hydrate(page, "reorderFixture");
  const first = lift(page, 1);
  const rect = (await first.boundingBox())!;
  await swipe(page, rect.x + 20, rect.y + 20, 90);
  await expect.poll(() => topRows(page)).toEqual(["Row 2", "Row 3", "Row 1", "Row 4"]);
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuenow", "1");
  expect(await events(page)).toEqual(["Row 1:0->2"]);
  expect(errors).toEqual([]);
});
test("Escape, loss of focus, and component teardown cancel a live pointer reorder", async ({
  page,
}) => {
  const errors = await hydrate(page, "reorderFixture");
  const first = lift(page, 1);
  const rect = (await first.boundingBox())!;
  const x = rect.x + 20,
    y = rect.y + 20;
  for (const event of ["escape", "blur", "unmount"]) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 16, { steps: 3 });
    await expect(first).toHaveAttribute("aria-pressed", "true");
    if (event === "escape") await page.keyboard.press("Escape");
    if (event === "blur") await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    if (event === "unmount") await page.evaluate(() => window.releaseFixture());
    await page.mouse.up();
    await expect(page.locator("[data-srrr-dragging]")).toHaveCount(0);
    if (event !== "unmount") {
      await expect(first).toHaveAttribute("aria-pressed", "false");
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    expect(await events(page)).toEqual([]);
  }
  expect(errors).toEqual([]);
});
test("an unavailable row cannot be lifted and changing focus cancels a keyboard move", async ({
  page,
}) => {
  const errors = await hydrate(page, "reorderFixture");
  const disabled = lift(page, 5);
  const rect = (await disabled.boundingBox())!;
  await page.mouse.move(rect.x + 20, rect.y + 20);
  await page.mouse.down();
  await page.mouse.move(rect.x + 20, rect.y - 80, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("[data-srrr-dragging]")).toHaveCount(0);
  const first = lift(page, 1);
  await first.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(lift(page, 2)).toBeFocused();
  expect(await events(page)).toEqual([]);
  expect(errors).toEqual([]);
});
