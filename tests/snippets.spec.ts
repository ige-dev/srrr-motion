import { test, expect, type Page } from "@playwright/test";
import { widgetSamples } from "../apps/docs/app/widget-samples";
import { browserBundle } from "./browser-bundle";
import { advancedSamples, labSample } from "../apps/docs/app/motion-samples";

test.use({ hasTouch: true, viewport: { width: 320, height: 720 } });

// Run the published snippets in an empty page without our documentation CSS.
async function mountExample(page: Page, component: string, source: string) {
  const content = await browserBundle(
    `${source}
    import { createRoot } from "react-dom/client";
    createRoot(document.querySelector("main")).render(<${component} />);
  `,
    "production",
  );
  await page.setContent(
    '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main></main>',
  );
  await page.addScriptTag({ content });
}

test("the wallet snippet keeps touch gestures and aligns cards without a CSS reset", async ({
  page,
}) => {
  await mountExample(
    page,
    "Wallet",
    labSample("ko", {
      profile: "android",
      projection: 120,
      stretch: 20,
      adjacent: true,
    }),
  );
  const track = page.getByRole("slider", { name: "여행 카드" });
  await expect(track).toHaveCSS("touch-action", /pan-y/);
  const offset = (code: string) =>
    page
      .getByText("ICN → " + code, { exact: true })
      .evaluate(
        (el) =>
          el.getBoundingClientRect().x -
          el.closest('[role="slider"]')!.getBoundingClientRect().x,
      );
  await expect.poll(() => offset("HND")).toBeCloseTo(0, 0);
  await track.press("End");
  await expect.poll(() => offset("DPS")).toBeCloseTo(0, 0);
  await page.setViewportSize({ width: 720, height: 320 });
  await expect.poll(() => offset("DPS")).toBeCloseTo(0, 0);
});

test("the panorama snippet keeps native vertical scrolling and horizontal panning", async ({
  page,
}) => {
  await mountExample(page, "Panorama", advancedSamples("en").pan);
  const scene = page.locator("main > div > div");
  await expect(scene).toHaveCSS("touch-action", /pan-y/);
  const position = () =>
    scene.locator("div").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  await expect.poll(position).toBe(-360);
  await page.mouse.move(200, 90);
  await page.mouse.down();
  await page.mouse.move(125, 90, { steps: 10 });
  await expect.poll(position).toBe(-435);
  await page.mouse.up();
  await page.getByRole("button", { name: "Right" }).tap();
  await expect.poll(position).toBe(-720);
});

test("the revealed action in the inbox snippet follows the toggle and restores focus", async ({
  page,
}) => {
  await mountExample(page, "InboxItem", advancedSamples("en").reveal);
  const toggle = page.getByRole("button", { name: "Actions" });
  const done = page.getByRole("button", { name: "Done" });
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(done).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.tap();
  await done.tap();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});
test("a sheet snippet scrolls to the last item with a pinned footer and no CSS import", async ({
  page,
}) => {
  await mountExample(page, "Page", widgetSamples("en").scroll);
  await page.getByRole("button", { name: "Open stops" }).tap();
  const dialog = page.getByRole("dialog");
  const area = dialog.locator("[data-vf-body]");
  await expect(dialog.locator(".simplebar-vertical")).toBeVisible();
  await area.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(dialog.getByText("Stop 40", { exact: true })).toBeInViewport();
  await dialog.getByRole("button", { name: "Done" }).tap();
  await expect(dialog).toHaveCount(0);
});
test("the playlist example supports two-tap moves without a drag", async ({ page }) => {
  await mountExample(page, "Playlist", widgetSamples("ko").reorder);
  await page.getByRole("button", { name: "Dawn 순서 변경" }).tap();
  await page.getByRole("button", { name: "Noon 순서 변경" }).tap();
  await expect(page.getByRole("listitem")).toHaveText(["Sunrise", "Noon", "Dawn"]);
});
test("the headless list example announces a keyboard preview", async ({ page }) => {
  await mountExample(page, "Stops", widgetSamples("en").headless);
  const handle = page.getByRole("button", { name: "Reorder Park" });
  await handle.press("Space");
  await handle.press("End");
  await expect(page.getByRole("status")).toContainText("Position 3 of 3");
  await handle.press("Space");
  await expect(page.getByRole("listitem").last()).toContainText("Park");
});
test("the swipe actions example exposes its action as a tab stop only when open", async ({
  page,
}) => {
  await mountExample(page, "Message", widgetSamples("en").swipe);
  const toggle = page.getByRole("button", { name: "Message actions" });
  await toggle.press("Space");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Save" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});
test("the feed example is operable without pull gestures", async ({ page }) => {
  await mountExample(page, "Feed", widgetSamples("ko").refresh);
  await page.getByRole("button", { name: "새로고침" }).tap();
  await expect(page.getByRole("status")).toHaveText("새로고침 중");
  await expect(page.getByText("새 소식 2 · 1", { exact: true })).toBeVisible();
});
test("the segmented example updates its content with the arrow keys", async ({ page }) => {
  await mountExample(page, "Period", widgetSamples("en").segments);
  await page.getByRole("radio", { name: "Week" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Month" })).toBeChecked();
  await expect(page.locator("p")).toHaveText("month");
});
test("the custom clock example can restart and finish in reduced motion", async ({
  page,
}) => {
  await mountExample(page, "Jump", widgetSamples("en").replay);
  const button = page.getByRole("button", { name: "Replay" });
  const dot = page.locator("main > div > div");
  await button.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  await expect
    .poll(() => dot.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41))
    .toBe(170);
});
