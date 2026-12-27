import { test, expect, type Page } from "@playwright/test";
import { createSpring, motionPresets } from "srrr-motion/core";
import AxeBuilder from "@axe-core/playwright";

async function openGuide(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test("the first search shortcut survives a slow start", async ({ page }) => {
  let resume!: () => void;
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await paused;
    await route.continue();
  });
  const search = page.getByRole("textbox", { name: "Search", exact: true });
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator(".search-button")).toBeAttached();
    await page.keyboard.press("Control+k");
  } finally {
    resume();
  }
  await expect(search).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(search).toHaveCount(0);
  await page.keyboard.press("Meta+k");
  await expect(search).toBeFocused();
});

test("a search for useReorder finds a shared route that can also be edited in Korean", async ({
  page,
}) => {
  await openGuide(page, "/");
  await page.keyboard.press("Control+k");
  const query = page.getByRole("textbox", { name: "Search", exact: true });
  await query.fill("useReorder");
  await query.press("Enter");
  await expect(page).toHaveURL(/\/reorder$/);
  await page.getByRole("combobox", { name: "Language" }).selectOption("ko");
  await expect(page).toHaveURL(/\/ko\/reorder$/);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "시트에서 편집" }).click();
  const sheet = page.getByRole("dialog", { name: "토요일 서울 여행" });
  const handle = sheet.getByRole("button", { name: "필드 커피 순서 변경" });
  await handle.press("Space");
  await handle.press("ArrowDown");
  await handle.press("Enter");
  await expect(sheet.getByRole("listitem").nth(1)).toContainText("필드 커피");
  await sheet.getByRole("button", { name: "일정 닫기" }).click();
  await expect(sheet).toHaveCount(0);
  const preview = page.getByRole("region", { name: "경로 미리보기" });
  await expect(preview.getByRole("listitem").nth(1)).toContainText("필드 커피");
  await page.locator(".widget-notes").getByText("초기화", { exact: true }).click();
  await expect(preview.getByRole("listitem").first()).toContainText("필드 커피");
});

test("the scroll guide applies the selected mode to each live panel", async ({ page }) => {
  await openGuide(page, "/scroll-area");
  const demo = page.locator(".widget-demo");
  await demo.getByRole("radio", { name: "Native", exact: true }).click();
  await expect(demo.locator("[data-srrr-rails]")).toHaveCount(0);
  await demo.getByRole("radio", { name: "Always", exact: true }).click();
  await expect(demo.locator("[data-srrr-rails]")).toHaveCount(1);
  for (const name of ["Modal", "Sheet", "Drawer", "MotionFrame"]) {
    await demo.getByRole("button", { name, exact: true }).click();
    const layer = page.getByRole("dialog", { name: "Nearby places" });
    await expect(layer.locator("[data-srrr-rails]")).toHaveAttribute(
      "data-srrr-rails",
      "always",
    );
    await expect(layer.locator(".simplebar-vertical")).toBeVisible();
    const bar = layer.locator(".simplebar-vertical .simplebar-scrollbar");
    expect(await bar.evaluate((el) => getComputedStyle(el, "::before").backgroundColor)).toBe(
      "rgb(0, 0, 0)",
    );
    const shade =
      name === "MotionFrame"
        ? await layer.evaluate((el) => getComputedStyle(el, "::backdrop").backgroundColor)
        : await layer
            .locator("[data-vf-backdrop]")
            .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(shade).toBe("rgba(0, 0, 0, 0.4)");
    await layer.getByRole("button", { name: "Done" }).click();
    await expect(layer).toHaveCount(0);
  }
});

test("the refresh list keeps a neutral scrollbar in both themes", async ({ page }) => {
  await openGuide(page, "/ko/pull-to-refresh");
  const bar = page.locator(".widget-card .simplebar-vertical .simplebar-scrollbar");
  const color = () => bar.evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
  const foreground = () =>
    page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "CanvasText";
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
  const light = await foreground();
  await expect.poll(color).toBe(light);
  await page.getByRole("button", { name: "테마 전환" }).click();
  await expect.poll(foreground).not.toBe(light);
  await expect.poll(color).toBe(await foreground());
});

test("inbox, feed and activity samples work on a narrow page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await openGuide(page, "/swipe-actions");
  const demo = page.locator(".widget-demo");
  await demo.getByRole("button", { name: "Studio visit actions" }).click();
  await demo.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(demo.getByText("Studio visit", { exact: true })).toHaveCount(0);
  await demo.getByRole("button", { name: "Undo" }).click();
  await expect(demo.getByText("Studio visit", { exact: true })).toBeVisible();
  await openGuide(page, "/pull-to-refresh");
  await demo.getByRole("checkbox").check();
  await demo.getByRole("button", { name: "Refresh", exact: true }).click();
  await demo.getByRole("button", { name: "Failed · Retry" }).click();
  await expect(demo.getByText("#109", { exact: true })).toBeVisible();
  await openGuide(page, "/ko/segmented-control");
  await demo.getByRole("radio", { name: "주간" }).press("ArrowRight");
  await expect(demo.getByRole("radio", { name: "월간" })).toBeChecked();
  await expect(demo.getByRole("status")).toContainText("212,360");
});

test("the spring lab plots the exported engine and permits scrubbing and resetting", async ({
  page,
}) => {
  await openGuide(page, "/core");
  const lab = page.locator(".core-lab");
  const output = lab.locator("output");
  const slider = lab.getByRole("slider", { name: "Elapsed milliseconds" });
  const position = (profile: "ios" | "android") =>
    createSpring({ from: 0, to: 1, spring: motionPresets[profile].spring })
      .sample(160)
      .value.toFixed(3);
  await expect(output).toHaveText("160 ms · " + position("ios"));
  await lab.getByRole("radio", { name: "Android" }).click();
  await expect(output).toHaveText("160 ms · " + position("android"));
  await slider.press("Home");
  await expect(output).toHaveText("0 ms · 0.000");
  await lab.getByRole("slider", { name: /Damping ratio/ }).press("Home");
  await expect(lab.getByRole("radio", { name: "Custom" })).toBeChecked();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await lab.getByRole("button", { name: "Replay spring" }).click();
  await expect(slider).toHaveValue("1000");
  await lab.getByRole("button", { name: "Reset spring" }).click();
  await expect(output).toHaveText("160 ms · " + position("ios"));
  await page.getByRole("main").locator('a[href="/core-api"]').first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("srrr-motion/core");
});

test("open widget interactions have no automated WCAG A/AA violations", async ({ page }) => {
  for (const path of ["/reorder", "/ko/swipe-actions", "/pull-to-refresh"]) {
    await openGuide(page, path);
    if (path === "/reorder") {
      await page.getByRole("button", { name: "Edit in a sheet" }).click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Reorder Field Coffee" })
        .press("Enter");
    }
    if (path === "/ko/swipe-actions")
      await page.getByRole("button", { name: "스튜디오 방문 작업" }).click();
    if (path === "/pull-to-refresh") {
      await page.locator(".widget-demo").getByRole("checkbox").check();
      await page
        .locator(".widget-demo")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await expect(page.getByRole("button", { name: "Failed · Retry" })).toBeVisible();
    }
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const errors = report.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.slice(0, 3).map((node) => [node.target, node.failureSummary]),
    }));
    expect(errors, path).toEqual([]);
  }
});
