import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function open(page: Page, url: string) {
  const response = await page.goto(url);
  expect(response?.ok(), url).toBe(true);
  await page.waitForLoadState("networkidle");
}

test("the English default and the Korean version preserve the active topic and demo", async ({
  page,
}) => {
  await open(page, "/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toHaveText("srrr");
  await expect(page.locator(".command code")).toContainText("npm i srrr-motion");
  await expect(page.locator(".prose")).not.toContainText("styles.css");
  await button(page, "Drawer").click();
  await page.getByRole("link", { name: "Open style studio" }).click();
  await expect(page).toHaveURL(/\/styling#Drawer$/);
  await expect(button(page, "Drawer")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("combobox", { name: "Language" }).selectOption("ko");
  await expect(page).toHaveURL(/\/ko\/styling#Drawer$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(page.locator("h1")).toHaveText("스타일 스튜디오");
  await expect(button(page, "Drawer")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("combobox", { name: "언어 선택" }).selectOption("en");
  await expect(page).toHaveURL(/\/styling#Drawer$/);
  await expect(page.locator("h1")).toHaveText("Style studio");
});

test("studio links switch the active preview on the same page and on back", async ({
  page,
}) => {
  await open(page, "/styling#Drawer");
  await expect(button(page, "Drawer")).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => {
    location.hash = "Modal";
  });
  await expect(button(page, "Modal")).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(button(page, "Drawer")).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => {
    location.hash = "BottomSheet";
  });
  await expect(button(page, "Bottom Sheet")).toHaveAttribute("aria-pressed", "true");
});

test("style studio changes hit area, custom indicator, actions and theme on every layout", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/styling");
  const panel = page.locator("[data-vf-panel]");
  const grip = page.locator("[data-vf-handle]");
  const indicator = page.locator("[data-vf-indicator]");
  const select = page.getByRole("combobox", { name: "Handle" });
  await expect(grip).toHaveCount(0);
  await expect(panel).toHaveCSS("border-radius", "28px");
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const initialBox = await panel.boundingBox();
  const stage = await page.locator(".studio-scene").boundingBox();
  expect(stage!.y + stage!.height - (initialBox!.y + initialBox!.height)).toBeCloseTo(16, 0);
  await select.selectOption("inline");
  await expect(grip).toHaveAttribute("data-vf-handle", "inline");
  await expect(grip).toHaveCSS("height", "32px");
  await expect(indicator).toHaveCSS("height", "4px");
  await expect(indicator).toHaveCSS("background-color", "rgb(204, 204, 204)");
  await page.getByLabel("Indicator", { exact: true }).fill("#128858");
  await expect(indicator).toHaveCSS("background-color", "rgb(18, 136, 88)");
  await page.getByRole("slider", { name: "Drag area" }).press("End");
  await expect(grip).toHaveCSS("height", "56px");
  await select.selectOption("overlay");
  await expect(grip).toHaveCSS("position", "absolute");
  await select.selectOption("invisible");
  await expect(grip).toBeVisible();
  await expect(indicator).toHaveCount(0);
  await select.selectOption("custom");
  await expect(indicator).toHaveText("•••");
  await button(page, "Midnight").click();
  for (const kind of ["Bottom Sheet", "Modal", "Drawer"]) {
    await button(page, kind).click();
    await expect(panel).toHaveCSS("background-color", "rgb(32, 29, 48)");
    await expect(panel).toHaveCSS("color", "rgb(250, 249, 255)");
    await expect(grip).toHaveCount(kind === "Modal" ? 0 : 1);
  }
  await expect(grip).toHaveCSS("width", "56px");
  await button(page, "Bottom Sheet").click();
  await page.getByLabel("Surface", { exact: true }).fill("#f8f9fa");
  await expect(panel).toHaveCSS("background-color", "rgb(248, 249, 250)");
  await button(page, "Actions").click();
  await expect(grip).toHaveCount(0);
  await expect(panel).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  const body = await page.locator("[data-vf-body]").boundingBox();
  const footer = await page.locator("[data-vf-footer]").boundingBox();
  expect(footer!.y - body!.y - body!.height).toBeCloseTo(8, 0);
  await button(page, "Cancel").click();
  await expect(panel).toHaveCount(0);
  await button(page, "Open preview").click();
  await button(page, "View code").click();
  const source = page.locator(".workspace code");
  await expect(source).toContainText('variant="actions"');
  await expect(source).toContainText("handle={false}");
  await expect(source).toContainText('surface: "#f8f9fa"');
  await expect(source).not.toContainText("styles.css");
});

test("a client-opened action list receives styles automatically, with a separate cancel group", async ({
  page,
}) => {
  await open(page, "/bottom-sheet");
  await expect(page.locator("style[data-precedence=srrr]")).toHaveCount(0);
  const openActions = button(page, "Open actions");
  await openActions.click();
  const layer = page.locator('[data-variant="actions"]');
  await expect(layer).toBeVisible();
  await expect(layer).toHaveCSS("display", "flex");
  await expect(layer.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
  await expect(layer.locator("[data-vf-handle]")).toHaveCount(0);
  await expect(layer.locator("[data-vf-footer]")).toHaveCSS("margin-top", "8px");
  await button(page, "Cancel").click();
  await expect(layer).toHaveCount(0);
  await button(page, "Open playlist").click();
  await expect(page.locator("style[data-precedence=srrr]")).toHaveCount(1);
  await expect(page.locator("[data-vf-handle]")).toBeVisible();
});

test("custom dialog has independent DOM, restores focus, handles Escape and supports swipe", async ({
  page,
}) => {
  await open(page, "/motion-frame");
  const launcher = button(page, "Open custom card");
  await launcher.focus();
  await launcher.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Now playing" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("section")).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-vf-layer],style[data-precedence=srrr]")).toHaveCount(0);
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(launcher).toBeFocused();
  await launcher.click();
  await expect(dialog.locator("section")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  const grip = await dialog.locator(".native-grip").boundingBox();
  const x = grip!.x + 24,
    y = grip!.y + 18;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 165, y, { steps: 12 });
  expect(
    Number(await dialog.locator("section").evaluate((el) => el.style.opacity)),
  ).toBeLessThan(0.5);
  await page.mouse.up();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("unitless motion can be stopped, reversed, reset and reduced", async ({ page }) => {
  await open(page, "/native-motion");
  const reading = page.locator(".motion-example strong");
  await button(page, "Move").click();
  await expect(reading).not.toHaveText("0.0 px");
  await button(page, "Stop").click();
  const halted = await reading.textContent();
  await page.waitForTimeout(120);
  expect(await reading.textContent()).toEqual(halted);
  await button(page, "Return").click();
  await expect(reading).toHaveText("0.0 px");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches))
    .toBe(true);
  await button(page, "Move").click();
  expect(await reading.textContent()).toBe("160.0 px");
  await button(page, "Reset").click();
  expect(await reading.textContent()).toBe("0.0 px");
  await expect(page.locator("style[data-precedence=srrr]")).toHaveCount(0);
});

test("English style studio and custom dialog meet automated contrast and naming checks", async ({
  page,
}) => {
  for (const route of ["/", "/styling", "/motion-frame"]) {
    await open(page, route);
    if (route === "/motion-frame") {
      await button(page, "Open custom card").click();
      await expect(page.locator(".native-dialog section")).toHaveCSS("opacity", "1");
    }
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        report.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
        ]),
        route,
      )
      .toEqual([]);
  }
});
test("server-configured MotionFrame supports a signed vertical drag and explicit close", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/custom-dialog")).text();
  expect(html).toContain("Open timer card");
  await open(page, "/custom-dialog");
  const launch = button(page, "Open timer card");
  await launch.focus();
  await launch.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Sleep timer" });
  const surface = dialog.locator("[data-vf-surface]");
  await expect(surface).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await expect(surface).toHaveCSS("opacity", "1");
  await expect(page.locator("style[data-precedence=srrr]")).toHaveCount(0);
  const grip = await dialog.locator("[data-vf-drag]").boundingBox();
  const x = grip!.x + 40,
    y = grip!.y + 18;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 84, { steps: 10 });
  expect(Number(await surface.evaluate((el) => el.style.opacity))).toBeCloseTo(0.3, 1);
  await page.mouse.up();
  await expect(dialog).toHaveCount(0);
  await expect(launch).toBeFocused();
  await launch.click();
  await expect(surface).toHaveCSS("opacity", "1");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});
test("a floating multi-stop card keeps its gap and leaves the map interactive", async ({
  page,
}) => {
  await open(page, "/gestures");
  const stage = page.locator(".map-area");
  const panel = stage.locator("[data-vf-panel]");
  const handle = stage.getByRole("slider", { name: "Place sheet height" });
  async function geometry(point: number, gap: number) {
    await expect(panel).toHaveCSS("will-change", "auto");
    const area = await stage.boundingBox();
    const card = await panel.boundingBox();
    const content = await panel.locator("[data-vf-stack]").boundingBox();
    expect(area!.y + area!.height - (content!.y + content!.height)).toBeCloseTo(gap, 0);
    expect(content!.height).toBeCloseTo((area!.height - 2 * gap) * point, 0);
    if (gap) expect(card!.height).toBeCloseTo(content!.height, 0);
  }
  await geometry(0.4, 14);
  await expect(stage.locator("[data-vf-backdrop]")).toHaveCount(0);
  await button(page, "Cedar Café").click();
  await expect(stage.locator(".place-heading")).toContainText("Cedar Café");
  const grip = await handle.boundingBox();
  await page.mouse.move(grip!.x + 70, grip!.y + 14);
  await page.mouse.down();
  await page.mouse.move(grip!.x + 70, grip!.y - 92, { steps: 10 });
  await page.waitForTimeout(105);
  await page.mouse.up();
  await expect(handle).toHaveAttribute("aria-valuenow", "2");
  await geometry(0.67, 14);
  await handle.press("End");
  await geometry(0.92, 14);
  await handle.press("Home");
  await geometry(0.4, 14);
  await page.getByRole("switch", { name: "Floating" }).click();
  await geometry(0.4, 0);
  await button(page, "Close details").click();
  await expect(panel).toHaveCount(0);
  await button(page, "Willow Park").click();
  await expect(panel).toBeVisible();
});
