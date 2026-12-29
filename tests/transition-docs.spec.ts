import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ hasTouch: true });

async function guide(page: Page, slug: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(slug);
  await page.waitForLoadState("networkidle");
  return errors;
}

async function keyboard(page: Page, height: number) {
  await page.evaluate((height) => {
    const view = window.visualViewport!;
    Object.defineProperty(view, "height", { value: height, configurable: true });
    view.dispatchEvent(new Event("resize"));
  }, height);
  if (height === 844) await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
  else await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
}

async function audit(page: Page) {
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}

test("menus and editors restore focus without outlines on touch, Tab or Escape", async ({
  page,
}) => {
  const errors = await guide(page, "/ko/keyboard#device");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const menu = button("목차 열기");
  for (const [open, close] of [
    ["목차 열기", "목차 닫기"],
    ["문서 검색", "검색 닫기"],
    ["댓글 열기", "닫기"],
    ["Modal", "완료"],
    ["Drawer", "완료"],
    ["MotionFrame", "완료"],
  ]) {
    const trigger = button(open);
    await trigger.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const dismiss = dialog.getByRole("button", { name: close, exact: true });
    if (open === "목차 열기") await expect(dismiss).toHaveCSS("outline-style", "none");
    const editable = dialog.locator("input,textarea").first();
    if (await editable.count()) {
      await editable.tap();
      await expect(editable).toBeFocused();
      await expect(editable).toHaveCSS("outline-style", "none");
      await editable.pressSequentially("srrr");
    }
    await dismiss.tap();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS("outline-style", "none");
  }
  await menu.tap();
  await button("목차 닫기").tap();
  await expect(menu).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS("outline-style", "none");
  await menu.press("Enter");
  await expect(button("목차 닫기")).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS("outline-style", "none");
  expect(errors).toEqual([]);
});

test("moving between header controls preserves the reading position", async ({ page }) => {
  const errors = await guide(page, "/ko/keyboard");
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 782 });
    const trigger = page.locator(width === 390 ? ".topbar .mobile-only" : ".search-button");
    const offset = await page.evaluate(() => {
      window.scrollTo(0, 1356);
      return window.scrollY;
    });
    expect(offset).toBeGreaterThan(780);
    await trigger.tap();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /목차 닫기|검색 닫기/ }).tap();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(offset);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS("outline-style", "none");
    expect(await page.evaluate(() => window.scrollY)).toBe(offset);
  }
  expect(errors).toEqual([]);
});

test("Korean replies survive composition, sending and closing the keyboard", async ({
  page,
}) => {
  const errors = await guide(page, "/ko/keyboard");
  const demo = page.locator(".kb-demo");
  const select = demo.getByLabel("시트 높이");
  await select.selectOption("expand");
  await expect(page.locator(".code-block pre").first()).toContainText(
    'keyboardBehavior="expand"',
  );
  await demo.getByLabel("키보드 미리보기").uncheck();
  await expect(page.locator(".reply-keys")).toHaveAttribute("data-raised", "false");
  const trigger = demo.getByRole("button", { name: "댓글 열기" });
  await trigger.click();
  await expect(page.locator('dialog[open] [data-vf-indicator="bar"]')).toHaveCSS(
    "background-color",
    "rgb(204, 204, 204)",
  );
  const field = page.getByLabel("댓글 입력");
  await field.fill("안녕");
  await keyboard(page, 487);
  const panel = page.locator(".reply-sheet");
  await expect
    .poll(() => panel.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
    .toBe(0);
  await expect
    .poll(() => field.evaluate((el) => el.getBoundingClientRect().bottom))
    .toBeLessThan(487);
  await field.dispatchEvent("compositionstart");
  const send = page.getByRole("button", { name: "댓글 보내기" });
  await field.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await field.dispatchEvent("compositionend");
  await expect(field).toHaveValue("안녕");
  await field.dispatchEvent("compositionstart");
  await field.evaluate((node) => (node as HTMLInputElement).form!.requestSubmit());
  await expect(field).toHaveValue("안녕");
  await field.dispatchEvent("compositionstart");
  await field.fill("안녕하세요");
  await field.dispatchEvent("compositionend");
  await expect(field).toHaveValue("");
  await expect(page.getByRole("log").getByText("안녕하세요", { exact: true })).toHaveCount(1);
  await field.fill("안녕하세요!");
  await field.dispatchEvent("compositionstart");
  await send.tap();
  await field.dispatchEvent("compositionend");
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await expect(page.getByRole("log").getByText("안녕하세요!")).toBeInViewport();
  await field.fill("다음 댓글");
  await field.press("Enter");
  await expect(page.getByRole("log").getByText("다음 댓글")).toHaveCount(1);
  await expect(field).toHaveValue("");
  await keyboard(page, 844);
  await expect(panel.getByRole("slider")).toHaveAttribute("aria-valuetext", "62%");
  await audit(page);
  await panel.getByRole("button", { name: "닫기" }).click();
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});

test("touch layouts respect the safe area before, during and after text entry", async ({
  page,
  browserName,
}) => {
  const errors = await guide(page, "/keyboard");
  // Chromium can also supply a camera cutout and a home indicator via CDP.
  const inset =
    browserName === "chromium"
      ? { top: 49, bottom: 34, left: 0, right: 0 }
      : { top: 0, bottom: 0, left: 0, right: 0 };
  const device = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  await device?.send("Emulation.setSafeAreaInsetsOverride", { insets: inset });
  const top = (el: HTMLElement | SVGElement) => el.getBoundingClientRect().top;
  const bottom = (el: HTMLElement | SVGElement) => el.getBoundingClientRect().bottom;
  await expect
    .poll(() => page.locator(".topbar .brand").evaluate(top))
    .toBeGreaterThanOrEqual(inset.top);
  await page.locator(".kb-demo .primary").tap();
  const input = page.locator(".reply-compose input");
  await expect.poll(() => input.evaluate(bottom)).toBeLessThanOrEqual(844 - inset.bottom);
  await input.tap();
  await keyboard(page, 408);
  await expect.poll(() => input.evaluate(bottom)).toBeGreaterThan(390);
  await expect.poll(() => input.evaluate(bottom)).toBeLessThan(408);
  await expect
    .poll(() => page.locator(".reply-sheet").evaluate(top))
    .toBeGreaterThanOrEqual(inset.top - 1);
  await keyboard(page, 844);
  await expect.poll(() => input.evaluate(bottom)).toBeLessThanOrEqual(844 - inset.bottom);
  await page.locator(".reply-heading button").tap();
  for (const name of ["Modal", "Drawer", "MotionFrame"]) {
    await page.getByRole("button", { name, exact: true }).tap();
    const dialog = page.getByRole("dialog");
    const first = dialog.getByLabel("Recipient");
    const last = dialog.getByLabel("Instructions");
    await expect.poll(() => first.evaluate(top)).toBeGreaterThanOrEqual(inset.top);
    await first.focus();
    await keyboard(page, 376);
    await expect.poll(() => first.evaluate(top)).toBeGreaterThanOrEqual(inset.top);
    await last.evaluate((el) => el.focus({ preventScroll: true }));
    await expect.poll(() => last.evaluate(top)).toBeGreaterThanOrEqual(inset.top);
    await expect.poll(() => last.evaluate(bottom)).toBeLessThanOrEqual(376);
    await keyboard(page, 844);
    await dialog.getByRole("button", { name: "Done" }).tap();
    await expect(dialog).toHaveCount(0);
  }
  await page.evaluate(() => Reflect.deleteProperty(window.visualViewport!, "height"));
  await page.setViewportSize({ width: 844, height: 390 });
  await device?.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { top: 0, bottom: 20, left: 49, right: 0 },
  });
  await page.locator(".kb-demo .primary").tap();
  await expect
    .poll(() => input.evaluate((el) => el.getBoundingClientRect().left))
    .toBeGreaterThanOrEqual(49);
  await device?.detach();
  expect(errors).toEqual([]);
});

test("guide forms let the last field stay in view in a modal, drawer and custom dialog", async ({
  page,
}) => {
  const errors = await guide(page, "/keyboard");
  for (const type of ["Modal", "Drawer", "MotionFrame"]) {
    await page.getByRole("button", { name: type, exact: true }).click();
    const dialog = page.getByRole("dialog");
    const field = dialog.getByLabel("Instructions");
    await field.evaluate((el) => el.focus({ preventScroll: true }));
    await keyboard(page, 316);
    await expect
      .poll(() => field.evaluate((el) => el.getBoundingClientRect().bottom))
      .toBeLessThanOrEqual(317);
    await expect
      .poll(() => field.evaluate((el) => el.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(0);
    await dialog.getByLabel("Email").evaluate((el) => el.focus({ preventScroll: true }));
    await expect
      .poll(() => dialog.getByLabel("Email").evaluate((el) => el.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(0);
    await keyboard(page, 844);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("hero, fade and zoom previews stay keyboard accessible and generate the selected code", async ({
  page,
}) => {
  const errors = await guide(page, "/hero");
  const scene = page.locator(".hero-scene");
  await expect(scene).toHaveAccessibleName(/Violet Lake.*Expand photo/);
  await scene.press("Enter");
  await expect(page.locator(".hero-full")).toBeVisible();
  await expect(scene).toBeFocused();
  await audit(page);
  await scene.press("Space");
  await expect(page.locator(".hero-full")).toHaveCount(0);
  await page.goto("/ko/fade-zoom");
  await page.waitForLoadState("networkidle");
  const sample = page.locator(".code-block pre").first();
  for (const [name, setting] of [
    ["useFade", "fromOpacity: 0"],
    ["useFadeUp", "distance: 24"],
    ["useZoomUpDown", "fromScale: 0.8"],
  ]) {
    await page.getByRole("combobox", { name: "훅" }).selectOption(name);
    await expect(sample).toContainText(name + "(show, { " + setting + " })");
    await page.locator(".effect-slider input").press("ArrowRight");
    await expect(sample).not.toContainText(setting + " }");
    await page.getByRole("button", { name: "숨기기", exact: true }).click();
    await expect(page.locator(".effect-card")).toHaveCount(0);
    await page.getByRole("button", { name: "보기", exact: true }).click();
    await expect(page.locator(".effect-card")).toBeVisible();
  }
  await audit(page);
  expect(errors).toEqual([]);
});

test("a confirmed iOS pan leaves the header and article aligned on screen", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", {
      value: "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 CriOS/143.0 Mobile Safari/604.1",
      configurable: true,
    });
  });
  const errors = await guide(page, "/ko/keyboard#device");
  await page.getByRole("button", { name: "Modal", exact: true }).tap();
  const dialog = page.getByRole("dialog");
  const field = dialog.getByLabel("상세 주소", { exact: true });
  await field.evaluate(async (el) => {
    const view = visualViewport!;
    el.focus({ preventScroll: true });
    for (const [height, pan] of [
      [405, 174],
      [405, 47],
      [844, 0],
    ]) {
      Object.defineProperties(view, {
        height: { value: height, configurable: true },
        offsetTop: { value: pan, configurable: true },
        pageTop: { value: scrollY + pan, configurable: true },
      });
      view.dispatchEvent(new Event("resize"));
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    }
  });
  await dialog.getByRole("button", { name: "완료", exact: true }).tap();
  await page.getByText("키보드 전환 기록", { exact: true }).click();
  await expect(page.locator(".keyboard-details dd")).toHaveText([
    "0 px",
    "0 px",
    "0 px",
    "174 px",
    "174 px",
    "174 px",
  ]);
  await expect(page.locator(".keyboard-result dd").first()).toHaveText("0 px");
  expect(errors).toEqual([]);
});

test("the phone readout catches a transient header shift even when scrollY is constant", async ({
  page,
}) => {
  const errors = await guide(page, "/ko/keyboard#device");
  await expect(page.getByLabel("실시간 측정")).toBeChecked();
  await page.getByRole("button", { name: "댓글 열기", exact: true }).tap();
  const dialog = page.getByRole("dialog");
  const field = dialog.locator(".reply-compose input");
  // Emulate movement that finishes before the keyboard reports its size.
  const delta = await field.evaluate(async (el) => {
    const bar = document.querySelector<HTMLElement>(".topbar")!;
    const y = scrollY;
    el.focus({ preventScroll: true });
    bar.style.translate = "0 174px";
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    bar.style.removeProperty("translate");
    return scrollY - y;
  });
  expect(delta).toBe(0);
  await expect(dialog.locator(".device-readout b").last()).toHaveText("174 px");
  await dialog.getByRole("button", { name: "닫기", exact: true }).tap();
  await expect(page.locator(".keyboard-result dd").first()).toHaveText("174 px");
  await page.getByText("키보드 전환 기록", { exact: true }).click();
  await expect(page.locator(".keyboard-details dd").nth(1)).toHaveText("174 px");
  await expect(page.locator(".keyboard-details dd").nth(0)).toHaveText("0 px");
  await expect(page.locator(".keyboard-details dd").nth(5)).toHaveText("174 px");
  await expect(page.locator(".keyboard-details dd").nth(4)).toHaveText("0 px");
  await expect(page.locator(".widget-feedback").first()).toContainText(
    "닫은 뒤 배경 이동 · 0 px",
  );
  await audit(page);
  expect(errors).toEqual([]);
});

test("mobile keyboard tools, editors and actions remain reachable together at 320px", async ({
  page,
}) => {
  const errors = await guide(page, "/ko/keyboard#device");
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.getByLabel("실시간 측정")).toBeChecked();
  await page
    .getByRole("button", { name: "댓글 열기", exact: true })
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const before = await page.evaluate(() => window.scrollY);
  for (const name of ["댓글 열기", "Modal", "Drawer", "MotionFrame"]) {
    const trigger = page.getByRole("button", { name, exact: true });
    const point = await trigger.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    });
    await page.touchscreen.tap(point.x, point.y);
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeFocused();
    const field = dialog.locator(".reply-compose input, textarea");
    await field.evaluate((el) => el.focus({ preventScroll: true }));
    await keyboard(page, 226);
    const actions = dialog.locator(
      ".device-readout button, .reply-heading button, .delivery-controls .primary",
    );
    await expect(actions).toHaveCount(2);
    await expect
      .poll(() =>
        actions.evaluateAll((nodes) =>
          nodes.every((el) => {
            const { x, y, width, height, bottom } = el.getBoundingClientRect();
            return (
              y >= -1 &&
              bottom <= 227 &&
              el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
            );
          }),
        ),
      )
      .toBe(true);
    await expect
      .poll(() => field.evaluate((el) => el.getBoundingClientRect().bottom))
      .toBeLessThanOrEqual(227);
    await dialog.getByRole("button", { name: "키보드 내리기" }).tap();
    await expect(field).not.toBeFocused();
    await page.evaluate(() => {
      Reflect.deleteProperty(window.visualViewport!, "height");
      window.visualViewport!.dispatchEvent(new Event("resize"));
    });
    await expect(page.locator("[data-vf-keyboard]")).toHaveCount(0);
    await dialog
      .getByRole("button", { name: name === "댓글 열기" ? "닫기" : "완료", exact: true })
      .tap();
    await expect(dialog).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
    await expect(page.locator(".kb-demo .widget-feedback")).toContainText(
      "닫은 뒤 배경 이동 · 0 px",
    );
    const values = page.locator(".keyboard-result dd");
    await expect(values).toHaveCount(3);
    await expect(values.nth(0)).toHaveText("0 px");
    await expect(values.nth(1)).toHaveText("0 px");
    expect(parseFloat(await values.nth(2).innerText())).toBeGreaterThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("the first keyboard report keeps the landscape scroll anchor in place", async ({
  page,
}) => {
  const errors = await guide(page, "/ko/keyboard#device");
  await page.setViewportSize({ width: 844, height: 390 });
  const trigger = page.getByRole("button", { name: "댓글 열기", exact: true });
  const geometry = () =>
    trigger.evaluate((button) => ({
      height: button.closest(".kb-demo")!.getBoundingClientRect().height,
      top: button.getBoundingClientRect().top,
      scroll: window.scrollY,
    }));
  await expect(page.getByLabel("실시간 측정")).toBeChecked();
  await trigger.evaluate((button) =>
    button.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const before = await geometry();
  await trigger.tap();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("댓글 입력").tap();
  await dialog.getByRole("button", { name: "키보드 내리기" }).tap();
  await dialog.getByRole("button", { name: "닫기", exact: true }).tap();
  await expect(page.locator(".keyboard-result dd").first()).toHaveText("0 px");
  // A later scroll event can hide an intermediate jump. The report must fit
  // in the original height even before the browser restores the scroll offset.
  expect(await geometry()).toEqual(before);
  expect(errors).toEqual([]);
});
