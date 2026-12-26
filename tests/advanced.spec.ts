import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function open(page: Page, slug: string) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => {
    if (entry.type() === "error") errors.push(entry.text());
  });
  await page.goto("/" + slug);
  await page.waitForLoadState("networkidle");
  return errors;
}

test("wallet supports keyboard, profile-specific code and multiple accessible dialog stops", async ({
  page,
}) => {
  const errors = await open(page, "motion-lab");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const slider = page.getByRole("slider", { name: "Travel cards" });
  await expect(slider).toHaveAttribute("aria-valuetext", /HND/);
  await slider.press("Home");
  await expect(button("Zurich")).toHaveAttribute("aria-pressed", "true");
  await slider.press("ArrowRight");
  await slider.press("End");
  await expect(button("Next pass")).toBeDisabled();
  await button("Android").click();
  const projection = page.getByRole("slider", { name: "Projection (ms)" });
  await expect(projection).toHaveValue("120");
  const adjacent = page.getByRole("switch", { name: "One stop at a time" });
  await expect(adjacent).toBeChecked();
  await projection.press("ArrowLeft");
  await adjacent.click();
  await button("View code").click();
  const code = page.locator(".lab-code pre");
  await expect(code).toContainText("motionPresets.android.snapSpring");
  await expect(code).toContainText("projection: 0.11");
  await expect(code).toContainText('snapMode: "projected"');
  await expect(code).toContainText("rubberBand: 20");
  await button("Preview").click();
  await expect(slider).toHaveAttribute("aria-valuetext", /DPS/);
  await button("Open pass").click();
  const dialog = page.getByRole("dialog", { name: "Boarding pass" });
  await expect(dialog).toContainText("Bali");
  const height = dialog.getByRole("slider", { name: "Pass height" });
  const panel = dialog.locator("[data-vf-surface]");
  const y = () => panel.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
  await expect.poll(y).toBe(128);
  await height.press("Home");
  await expect(button("Compact")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(y).toBe(202);
  await button("Full pass").click();
  await expect.poll(y).toBe(0);
  await expect(height).toHaveAttribute("aria-valuenow", "3");
  await button("Close pass").click();
  await expect(dialog).toHaveCount(0);
  await button("Reset lab").click();
  await expect(projection).toHaveValue("180");
  await expect(slider).toHaveAttribute("aria-valuetext", /HND/);
  expect(errors).toEqual([]);
});

test("swipe to reveal is exclusive, reversible, keyboard accessible and ignores embedded controls", async ({
  page,
}) => {
  const errors = await open(page, "snap-motion");
  const rows = page.locator(".mail-row");
  const action = page.getByRole("button", { name: "Mark read", exact: true });
  await expect(action).toHaveCount(0);
  const first = rows.nth(0).locator(".mail-slide");
  const box = (await first.boundingBox())!;
  const x = box.x + box.width * 0.6;
  await page.mouse.move(x, box.y + 24);
  await page.mouse.down();
  await page.mouse.move(x - 93, box.y + 24, { steps: 16 });
  await page.mouse.up();
  await expect(action).toHaveCount(1);
  await expect
    .poll(() => first.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41))
    .toBe(-104);
  const toggle = rows.nth(0).locator(".mail-slide button");
  await action.click();
  await expect(first).toHaveAttribute("data-read", "true");
  await expect(toggle).toBeFocused();
  await toggle.press("Enter");
  const undo = page.getByRole("button", { name: "Mark unread", exact: true });
  await expect(undo).toBeEnabled();
  await undo.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.press("Enter");
  const second = rows.nth(1).locator(".mail-slide button");
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(undo).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await undo.click();
  await expect(first).toHaveAttribute("data-read", "false");
  expect(errors).toEqual([]);
});

test("sequence replay replaces an in-flight plan and reset keeps the starting pose", async ({
  page,
}) => {
  const errors = await open(page, "ko/sequences");
  const demo = page.locator(".travel-sequence");
  const status = demo.locator(".lab-bar [role=status]");
  const plane = demo.locator(".sequence-stage > svg > g").last();
  const pose = await plane.getAttribute("transform");
  await demo.getByRole("slider", { name: "환승 대기 (ms)" }).press("End");
  await demo.getByText("재생", { exact: true }).click();
  await expect(plane).toHaveAttribute("transform", /^translate\(220 78\)/);
  await demo.getByText("중지", { exact: true }).click();
  await expect(status).toHaveText("중지됨");
  await demo.getByRole("slider", { name: "환승 대기 (ms)" }).press("Home");
  await demo.getByText("다시 재생").click();
  await expect(status).toHaveText("발리 도착");
  await expect(plane).toHaveAttribute("transform", /^translate\(398 78\)/);
  await demo.getByText("다시 재생").click();
  await demo.getByText("초기화").click();
  await expect(plane).toHaveAttribute("transform", pose!);
  await expect(status).toHaveText("출발 대기");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await demo.getByRole("slider", { name: "환승 대기 (ms)" }).press("End");
  await demo.getByText("재생", { exact: true }).click();
  await expect(status).toHaveText("발리 도착", { timeout: 700 });
  expect(errors).toEqual([]);
});

test("advanced examples meet automated accessibility checks in light and dark mode", async ({
  page,
}) => {
  test.setTimeout(55000);
  async function check() {
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        report.violations.map((v) => [
          v.id,
          v.nodes.map((n) => [n.target, n.failureSummary]).slice(0, 4),
        ]),
        page.url(),
      )
      .toEqual([]);
  }
  await open(page, "motion-lab");
  await check();
  await page.getByRole("button", { name: "Open pass", exact: true }).click();
  await expect(page.locator("[data-vf-surface]")).toHaveCSS("opacity", "1");
  await check();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-vf-motion]")).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem("srrr-theme", "dark"));
  await open(page, "snap-motion");
  await page.locator(".mail-slide button").first().click();
  await check();
  await open(page, "pan-motion");
  await check();
  await open(page, "ko/sequences");
  await check();
});
test("panorama moves two layers from one position and retains keyboard control with motion reduced", async ({
  page,
}) => {
  const errors = await open(page, "pan-motion");
  const pos = page.getByRole("slider", { name: "View position (px)" });
  const coast = page.getByRole("slider", { name: "Coast time (ms)" });
  await expect(pos).toHaveValue("360");
  await coast.press("Home");
  await expect(coast).toHaveValue("0");
  const rect = (await page.locator(".pan-scene").boundingBox())!;
  const x = rect.x + rect.width / 2;
  await page.mouse.move(x, rect.y + 130);
  await page.mouse.down();
  await page.mouse.move(x - 100, rect.y + 135, { steps: 12 });
  await page.mouse.up();
  await expect(pos).toHaveValue("460");
  const transform = (selector: string) =>
    page
      .locator(selector)
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  expect(await transform(".pan-trees")).toBeCloseTo(-100, 1);
  expect(await transform(".pan-mountains")).toBeCloseTo(-35, 1);
  await pos.press("Home");
  await expect(pos).toHaveValue("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Pan right" }).click();
  await expect(pos).toHaveValue("180");
  await page.getByRole("button", { name: "Recenter" }).click();
  await expect(pos).toHaveValue("360");
  expect(errors).toEqual([]);
});

test("a responsive wallet follows the finger one pixel per pixel and preserves the selected city after rotation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 730 });
  const errors = await open(page, "motion-lab");
  const deck = page.locator(".lab-track");
  const selected = page.locator(".flight-card").nth(1);
  const center = async () =>
    selected.evaluate((element) => {
      const card = element.getBoundingClientRect();
      const track = element.parentElement!.getBoundingClientRect();
      return card.x + card.width / 2 - track.x - track.width / 2;
    });
  await expect.poll(center).toBeCloseTo(0, 0);
  const box = (await deck.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 64, y, { steps: 14 });
  expect(await center()).toBeCloseTo(-64, 0);
  await page.mouse.move(x, y, { steps: 14 });
  // Pause before release so the return stroke cannot be interpreted as a flick.
  await page.waitForTimeout(110);
  await page.mouse.up();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(center).toBeCloseTo(0, 0);
  await expect(deck).toHaveAttribute("aria-valuetext", /HND/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(center).toBeCloseTo(0, 0);
  expect(errors).toEqual([]);
});
