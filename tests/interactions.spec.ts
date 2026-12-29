import { test, expect, type Page, type Locator } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const dialog = (page: Page, name: string) => page.getByRole("dialog", { name, exact: true });
async function load(page: Page, path = "/") {
  await page.goto(path === "/" ? "/ko" : "/ko" + path);
  await page.waitForLoadState("networkidle");
}
async function waitForRest(panel: Locator) {
  await expect(panel).toHaveCSS("will-change", "auto");
}
async function drag(page: Page, handle: Locator, dx: number, dy: number) {
  const box = await handle.boundingBox();
  if (!box) throw Error("The drag handle is missing");
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 12 });
  await page.mouse.up();
}

test("sheet tracks pointer, snaps, dismisses and can reopen", async ({ page }) => {
  await load(page);
  const handle = page.getByRole("slider", { name: "시트 높이" });
  const panel = page.locator(".player-sheet");
  await waitForRest(panel);
  await drag(page, handle, 0, -150);
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await waitForRest(panel);
  await handle.press("Home");
  await expect(handle).toHaveAttribute("aria-valuetext", "25%");
  await waitForRest(panel);
  // Keep the release within the browser on short desktop windows, too.
  const grip = (await handle.boundingBox())!;
  const room = page.viewportSize()!.height - grip.y - grip.height / 2 - 2;
  await drag(page, handle, 0, Math.min(90, room));
  await expect(panel).toHaveCount(0);
  await button(page, "Bottom Sheet 열기").click();
  await waitForRest(panel);
  await expect(handle).toHaveAttribute("aria-valuetext", "25%");
  await handle.press("ArrowUp");
  await expect(handle).toHaveAttribute("aria-valuetext", "50%");
  await waitForRest(panel);
  await handle.click();
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
});

test("preview tabs, spring controls, code view, reset, zoom, and close policies", async ({
  page,
}) => {
  await load(page);
  await button(page, "90%").click();
  await page.getByRole("slider", { name: "Stiffness" }).press("ArrowRight");
  await page.getByRole("switch", { name: "드래그 허용" }).click();
  await expect(page.locator("[data-vf-handle]")).toHaveCount(0);
  await page.getByRole("switch", { name: "배경 클릭으로 닫기" }).click();
  await page.locator(".scene").click({ position: { x: 8, y: 8 } });
  await expect(page.locator(".player-sheet")).toBeVisible();
  await button(page, "코드 보기").click();
  const code = page.locator(".workspace pre");
  await expect(code).toContainText("defaultSnapIndex={2}");
  await expect(code).toContainText("draggable={false}");
  await expect(code).toContainText("stiffness: 390");
  await button(page, "미리보기").click();
  await button(page, "설정 초기화").click();
  await expect(button(page, "50%")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Modal").click();
  await button(page, "추가").click();
  // The reopen button is below the outgoing panel until the exit completes.
  await expect(page.locator(".scene .demo-modal")).toHaveCount(0);
  await button(page, "Modal 열기").click();
  await expect(button(page, "삭제")).toBeVisible();
  await button(page, "Drawer").click();
  await button(page, "왼쪽").click();
  await expect(page.locator('[data-placement="left"]')).toBeVisible();
  await button(page, "일반").click();
  await expect(button(page, "일반")).toHaveAttribute("aria-pressed", "true");
  await button(page, "확대").click();
  await expect(dialog(page, "확대 미리보기")).toBeVisible();
  await button(page, "축소").click();
  await expect(dialog(page, "확대 미리보기")).not.toBeVisible();
});

test("content-sized panel fits a short message and keeps its footer visible", async ({
  page,
}) => {
  await load(page, "/frame");
  await button(page, "정보 보기").click();
  const panel = page.locator("[data-vf-panel]");
  await waitForRest(panel);
  const box = await panel.boundingBox();
  expect(box!.height).toBeLessThan(340);
  expect(box!.height).toBeGreaterThan(110);
  expect(box!.y + box!.height).toBeCloseTo(page.viewportSize()!.height, 0);
  await expect(button(page, "완료")).toBeInViewport();
  await button(page, "완료").click();
  await expect(panel).toHaveCount(0);
});

test.describe("Modal backdrop", () => {
  test.use({ hasTouch: true });

  for (const action of ["click", "tap"] as const) {
    test(`a ${action} closes the default modal only outside its panel`, async ({ page }) => {
      await load(page, "/modal");
      const sample = page.locator(".code-block pre").filter({ hasText: "<Modal" });
      await expect(sample).toHaveCount(1);
      await expect(sample).not.toContainText(/dismissible|closeOnBackdrop/);
      const open = button(page, "확인창 열기");
      await open[action]();
      const modal = dialog(page, "저장 확인");
      await waitForRest(modal.locator("[data-vf-panel]"));
      await modal.getByRole("heading")[action]();
      await expect(modal).toHaveAttribute("data-state", "open");
      await modal.locator("[data-vf-backdrop]")[action]({ position: { x: 8, y: 8 } });
      await expect(modal).toHaveCount(0);
      await expect(open).toBeFocused();
      await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    });
  }
});

test("modal closes with Escape and its explicit close button", async ({ page }) => {
  await load(page, "/modal");
  const open = button(page, "확인창 열기");
  await open.focus();
  await open.press("Enter");
  const modal = dialog(page, "저장 확인");
  await expect(modal).toBeVisible();
  await waitForRest(modal.locator("[data-vf-panel]"));
  await expect(button(page, "확인")).toBeFocused();
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await expect(open).toBeFocused();
  await open.press("Enter");
  await waitForRest(modal.locator("[data-vf-panel]"));
  await button(page, "확인").click();
  await expect(modal).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("nested focus, rejected close and form state survive transitions", async ({ page }) => {
  await load(page, "/examples");
  const trigger = button(page, "프로필 수정");
  await trigger.focus();
  await trigger.press("Enter");
  const sheet = dialog(page, "프로필 수정");
  const panel = sheet.locator("[data-vf-panel]").first();
  await waitForRest(panel);
  await page.getByLabel("표시 이름").fill("srrr Team");
  const help = button(page, "도움말 열기");
  await help.focus();
  await help.press("Enter");
  const nested = dialog(page, "도움말");
  await expect(nested).toBeVisible();
  await waitForRest(nested.locator("[data-vf-panel]"));
  await page.keyboard.press("Escape");
  await expect(nested).toHaveCount(0);
  await expect(help).toBeFocused();
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await expect(page.getByLabel("표시 이름")).toHaveValue("srrr Team");
  await button(page, "닫기 잠금").click();
  const handle = page.getByRole("slider", { name: "시트 높이" });
  const before = await handle.boundingBox();
  await drag(page, handle, 0, 300);
  await waitForRest(panel);
  await expect(handle).toBeVisible();
  expect((await handle.boundingBox())?.y).toBeCloseTo(before!.y, 0);
  await sheet.click({ position: { x: 4, y: 4 } });
  await expect(sheet).toHaveAttribute("data-state", "open");
  await button(page, "저장").click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText("표시 이름 · srrr Team")).toBeVisible();
  await expect(trigger).toBeFocused();
});

test("keyboard, fixed footer and screen resizing preserve a real scroll area", async ({
  page,
}) => {
  await load(page, "/bottom-sheet");
  await button(page, "목록 열기").click();
  const panel = page.locator("[data-vf-panel]");
  const body = page.locator("[data-vf-body]");
  const footer = page.locator("[data-vf-footer]");
  const handle = page.getByRole("slider", { name: "시트 높이" });
  await waitForRest(panel);
  const screen = page.viewportSize()!;
  const top = (await handle.boundingBox())!.y;
  expect(top).toBeCloseTo(screen.height * 0.55, 0);
  const original = (await footer.boundingBox())!.y;
  await body.evaluate((el) => {
    el.scrollTop = 180;
  });
  expect(await body.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  expect((await footer.boundingBox())!.y).toBeCloseTo(original, 0);
  await handle.press("End");
  await waitForRest(panel);
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await page.setViewportSize({ width: 480, height: 600 });
  await expect.poll(async () => Math.round((await handle.boundingBox())!.y)).toBe(60);
  await expect(button(page, "완료")).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("left drawer dismisses horizontally and viewport click dismisses sheet", async ({
  page,
}) => {
  await load(page, "/drawer");
  await button(page, "메뉴 열기").click();
  const panel = page.locator("[data-vf-panel]");
  await waitForRest(panel);
  await drag(page, page.locator("[data-vf-handle]"), -285, 0);
  await expect(panel).toHaveCount(0);
  await load(page, "/bottom-sheet");
  await button(page, "목록 열기").click();
  await waitForRest(panel);
  await page.locator("[data-vf-backdrop]").click({ position: { x: 8, y: 8 } });
  await expect(panel).toHaveCount(0);
});

test("reduced motion and useFrame controls work without a transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page, "/use-frame");
  await button(page, "높이 변경하기").click();
  const panel = page.locator("[data-vf-panel]");
  expect(await panel.evaluate((element) => element.style.willChange)).toBe("auto");
  await button(page, "펼치기").click();
  await expect(page.getByText("현재 높이 90%")).toBeVisible();
  expect(await panel.evaluate((element) => element.style.willChange)).toBe("auto");
  await button(page, "닫기").click();
  await expect(panel).toHaveCount(0);
});
