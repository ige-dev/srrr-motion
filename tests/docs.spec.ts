import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("all guide URLs load; dynamic server page returns fresh values and hydrates", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const route = await request.get("/ko/nextjs");
  const html = await route.text();
  expect(html).toContain("서버 데이터 보기");
  const serverTime = html.match(/<time dateTime="([^"]+)"/i)?.[1];
  expect(serverTime).toBeTruthy();
  await page.goto("/ko/nextjs");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("time")).not.toHaveText(serverTime!);
  await page.getByRole("button", { name: "서버 데이터 보기" }).click();
  await expect(page.getByRole("dialog", { name: "곡 상세" })).toContainText("Violet Horizon");
  await page.getByRole("button", { name: "닫기", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const paths = await page
    .locator("nav a[href^='/']")
    .evaluateAll((nodes) => [...new Set(nodes.map((el) => el.getAttribute("href")!))]);
  expect(paths.length).toBeGreaterThanOrEqual(16);
  for (const href of [...paths, "/examples"]) {
    const doc = await request.get(href);
    expect(doc.status(), href).toBe(200);
    expect(await doc.text(), href).toContain("<h1");
  }
  expect((await request.get("/unknown-guide")).status()).toBe(404);
  expect(errors).toEqual([]);
});

test("keyboard search, no results, navigation, dark mode, package manager", async ({
  page,
}) => {
  await page.goto("/ko");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("textbox", { name: "검색어" });
  await search.fill("nothing-found");
  await expect(
    page.getByRole("dialog", { name: "문서 검색" }).getByRole("status"),
  ).toHaveText("일치하는 문서가 없습니다.");
  await search.fill("npm");
  await search.press("Enter");
  await expect(page).toHaveURL(/installation/);
  await page.getByRole("button", { name: "pnpm", exact: true }).click();
  await expect(page.locator(".command pre")).toContainText("pnpm add srrr-motion");
  await page.getByRole("button", { name: "테마 전환" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const version = page.locator(".version summary");
  const label = (await version.innerText()).trim();
  expect(label).toMatch(/^v\d+\.\d+\.\d+$/);
  await version.click();
  await page.locator(".version a").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("변경 내역");
  await expect(page.getByRole("heading", { level: 2, name: label })).toBeVisible();
});

test("audio is opt-in; transport and seeking do not move the panel", async ({
  page,
  browserName,
}) => {
  const decodesMp3 = await page.evaluate(() =>
    document.createElement("audio").canPlayType("audio/mpeg"),
  );
  test.skip(!decodesMp3, browserName + " does not include MP3 decoding in this environment.");
  await page.goto("/ko");
  await page.waitForLoadState("networkidle");
  const audio = page.locator("audio");
  expect(await audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  expect(await audio.getAttribute("src")).toBeNull();
  await page.getByRole("button", { name: "음소거" }).click();
  await page.getByRole("button", { name: "재생", exact: true }).click();
  await expect
    .poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(14.05);
  await page.getByRole("button", { name: "일시 정지" }).click();
  await page.getByRole("button", { name: "다음 구간" }).click();
  await expect
    .poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeCloseTo(28, 0);
  await page.getByRole("slider", { name: "재생 위치" }).press("Home");
  await expect
    .poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeLessThan(0.1);
  await expect(page.getByRole("slider", { name: "시트 높이" })).toHaveAttribute(
    "aria-valuetext",
    "50%",
  );
});

test("first view, a form and modal pass automated accessibility scans", async ({ page }) => {
  const check = async () => {
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const problems = report.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => [n.target, n.failureSummary]).slice(0, 6),
    }));
    expect.soft(problems).toEqual([]);
  };
  await page.goto("/ko");
  await page.waitForLoadState("networkidle");
  await check();
  await page.goto("/ko/examples");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "프로필 수정" }).click();
  await expect(page.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
  await check();
  await page.getByRole("button", { name: "도움말 열기" }).click();
  await expect(page.locator("[data-vf-panel]").last()).toHaveCSS("will-change", "auto");
  await check();
});

test("no horizontal document overflow across breakpoints", async ({ page }) => {
  for (const path of [
    "/",
    "/api",
    "/quick-start",
    "/installation",
    "/styling",
    "/native-motion",
    "/motion-lab",
    "/ko/motion-lab",
    "/sequences",
    "/snap-motion",
    "/pan-motion",
    "/motion-frame",
    "/ko",
  ]) {
    await page.goto(path);
    for (const width of [320, 375, 680, 800, 990, 1280, 1600]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect(overflow, path + " " + width).toBeLessThanOrEqual(1);
    }
  }
});

test("the mobile Next menu stays mounted until the exit finishes, then navigates once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ko/keyboard", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "목차 열기" }).click();
  const drawer = page.getByRole("dialog", { name: "탐색 메뉴" });
  await expect(drawer.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
  const start = await drawer.locator('a[href="/ko/drawer"]').evaluate((link) => {
    const current = link.closest("dialog")!;
    document.documentElement.dataset.sameDocument = "true";
    (link as HTMLAnchorElement).click();
    return { mounted: current.isConnected, route: location.pathname };
  });
  expect(start).toEqual({ mounted: true, route: "/ko/keyboard" });
  await expect(drawer).toHaveAttribute("data-state", "closing");
  await expect(page).toHaveURL(/\/ko\/drawer$/);
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-same-document", "true");
  await page.goBack();
  await expect(page).toHaveURL(/\/ko\/keyboard$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("search waits for IME composition and closing restores its place", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 680 });
  await page.goto("/ko/keyboard", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "문서 검색" });
  const before = await page.evaluate(() => {
    window.scrollTo({ top: 842, behavior: "instant" });
    return window.scrollY;
  });
  // Locator.click can scroll a sticky header before pointerdown. Hit its
  // actual screen coordinates to test the user's reading position.
  const point = await trigger.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
  const field = page.getByRole("textbox", { name: "검색어" });
  await expect(field).toBeFocused();
  await field.fill("스프링");
  await field.evaluate((el) =>
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }),
    ),
  );
  await expect(field).toBeFocused();
  await page.evaluate(() => {
    Object.defineProperty(visualViewport!, "height", { value: 231, configurable: true });
    visualViewport!.dispatchEvent(new Event("resize"));
    window.scrollTo(0, 1200);
  });
  await expect(page.locator("[data-vf-keyboard]")).toHaveCount(1);
  await expect
    .poll(() => field.evaluate((el) => el.getBoundingClientRect().bottom))
    .toBeLessThanOrEqual(231);
  await page.getByRole("button", { name: "검색 닫기" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
  await expect(trigger).toBeFocused();
});

test("a phone without clipboard access can select an installation command without its prompt", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }),
  );
  await page.goto("/installation", { waitUntil: "networkidle" });
  const command = page.locator(".command").first();
  await command.getByRole("button", { name: "Copy code" }).click();
  await expect(command.getByRole("status")).toHaveText("Code selected. Use Copy.");
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("npm i srrr-motion");
});
