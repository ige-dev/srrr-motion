import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ hasTouch: true });
const open = async (page: Page, route: string) => {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
};
const examples = [
  "feedback-provider",
  "toast",
  "snackbar",
  "confirm",
  "dialog",
  "time-picker",
];

test("feedback guides stay inside narrow phones, landscape and tablet viewports", async ({
  page,
}) => {
  test.setTimeout(70000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of examples) {
    await open(page, "/ko/" + path);
    const audible = ["toast", "snackbar", "confirm"].includes(path);
    await expect(page.locator(".fb-toggle")).toHaveCount(audible ? 1 : 0);
    await expect(page.locator(".fb-haptics")).toHaveCount(
      audible || path === "dialog" ? 1 : 0,
    );
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [390, 844],
      [768, 1024],
      [1280, 810],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(page.locator(".fb-lab")).toBeVisible();
      const size = await page.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        clipped: [
          ...document.querySelectorAll<HTMLElement>(
            ".fb-lab button,.fb-row, .fb-card,.fb-lab select",
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
      }));
      expect(size, path + " at " + width).toEqual({ overflow: 0, clipped: [] });
    }
    await page.locator(".fb-tools [aria-pressed]").nth(1).tap();
    await expect(page.locator(".fb-stage")).toHaveAttribute("data-tone", "1");
  }
  expect(errors).toEqual([]);
});

test("feedback demo completes a picker, confirmation and undo without a page jump", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 710 });
  await open(page, "/ko/feedback-provider");
  const alarm = page.locator(".fb-card time");
  const initial = await page.evaluate(() => scrollY);
  await page.locator(".fb-main").tap();
  await page.getByRole("spinbutton", { name: "분", exact: true }).press("ArrowUp");
  await page.locator("[data-sf-primary]").tap();
  await expect(page.getByRole("dialog")).toContainText("08:31");
  await page.locator("[data-sf-primary]").tap();
  await expect(alarm).toHaveText("08:31");
  await page.getByRole("button", { name: "되돌리기" }).tap();
  await expect(alarm).toHaveText("08:30");
  await expect(page.locator("[data-sf-host],dialog[open]")).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(initial);
});

test("AM/PM and the selected row fit the sheet after rotation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/time-picker");
  await expect(page.locator("[data-sf-wheel]")).toHaveAttribute("data-hour-cycle", "24");
  await expect(page.getByRole("radio", { name: "AM" })).toHaveCount(0);
  await page.getByRole("combobox", { name: "Clock", exact: true }).selectOption("12");
  await page.getByRole("combobox", { name: "Interval", exact: true }).selectOption("5");
  const dial = page.locator("[data-sf-dial]");
  const selectedColor = () =>
    dial.evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
  await expect.poll(selectedColor).toBe("rgb(238, 238, 238)");
  await page.locator(".fb-tools [aria-pressed]").nth(1).tap();
  await expect.poll(selectedColor).toBe("rgb(65, 57, 94)");
  await page.locator(".fb-tools [aria-pressed]").first().tap();
  await expect.poll(selectedColor).toBe("rgb(238, 238, 238)");
  await page.locator(".fb-main").tap();
  const panel = page.getByRole("dialog");
  const column = panel.getByRole("spinbutton", { name: "Minute" });
  const mask = () => column.evaluate((el) => getComputedStyle(el).maskImage);
  const initialMask = await mask();
  await column.press("ArrowUp");
  await expect(column).toBeFocused();
  await expect(column).toHaveCSS("outline-style", "none");
  expect(await mask()).toBe(initialMask);
  expect(
    await panel
      .locator("[data-sf-dial]")
      .evaluate((el) => getComputedStyle(el, "::before").backgroundColor),
  ).toBe("rgb(238, 238, 238)");
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [320, 568],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(column).toHaveAttribute("aria-valuenow", "35");
    for (const control of [
      panel.getByRole("radio", { name: "AM" }),
      column,
      panel.getByRole("button", { name: "Done" }),
    ]) {
      await expect(control).toBeInViewport({ ratio: 0.98 });
    }
    await expect
      .poll(() =>
        column.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const active = [...el.querySelectorAll("span")]
            .find((span) => span.textContent === "35")!
            .getBoundingClientRect();
          return Math.abs((box.top + box.bottom - active.top - active.bottom) / 2);
        }),
      )
      .toBeLessThan(1);
  }
  await panel.getByRole("button", { name: "Done" }).tap();
  await expect(page.locator(".fb-card time")).toHaveText("08:35");
});

test("feedback examples and open panels pass automated WCAG A/AA checks", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/time-picker", "/ko/confirm", "/dialog", "/ko/snackbar", "/toast"]) {
    await open(page, path);
    if (path.includes("confirm")) await page.locator(".fb-toggle").click();
    if (path.includes("dialog"))
      await page.getByRole("button", { name: "Iris", exact: true }).click();
    if (path.endsWith("toast")) {
      await page.locator(".fb-main").click();
      await page.locator("[data-sf-notice]").hover();
    } else if (path.includes("confirm")) {
      await page.locator(".fb-buttons button").last().click();
      await page.locator("[data-sf-primary]").click();
      await expect(page.locator("[data-sf-error]")).toBeVisible();
    } else await page.locator(".fb-main").click();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const violations = report.violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    ]);
    expect(violations, path).toEqual([]);
  }
});
