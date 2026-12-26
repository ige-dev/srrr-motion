import { expect, test } from "@playwright/test";
import { hydrate } from "./hydrate";

for (const kind of ["Sheet", "Drawer", "Modal", "Custom"]) {
  test(
    kind + " adds SimpleBar only on overflow and keeps the native scroll element",
    async ({ page }) => {
      const errors = await hydrate(page, "scrollFixture");
      await page.getByRole("button", { name: kind, exact: true }).click();
      const dialog = page.getByRole("dialog");
      const thumbs = dialog.locator(".simplebar-vertical .simplebar-scrollbar");
      const field = dialog.getByLabel("Draft");
      if (kind === "Custom") {
        // A headless frame keeps the browser's native dialog paint.
        const colors = await dialog.evaluate((el) => {
          const native = document.createElement("dialog");
          document.body.append(native);
          native.showModal();
          const values = [el, native].map(
            (node) => getComputedStyle(node, "::backdrop").backgroundColor,
          );
          native.close();
          native.remove();
          return values;
        });
        expect(colors[0]).toBe(colors[1]);
      } else {
        await expect(dialog.locator("[data-vf-backdrop]")).toHaveCSS(
          "background-color",
          kind === "Sheet" ? "rgba(3, 6, 9, 0.5)" : "rgba(0, 0, 0, 0.4)",
        );
      }
      await field.fill("preserve");
      const viewport = dialog.locator("[data-vf-body],[data-vf-surface]");
      await expect(thumbs).toHaveCount(0);
      const original = await viewport.elementHandle();
      await dialog.getByText("Toggle rows").click();
      await expect(thumbs).toBeVisible();
      await expect(field).toHaveValue("preserve");
      expect(await original!.evaluate((el) => el.isConnected)).toBeTruthy();
      await expect(viewport).toHaveAttribute("tabindex", "0");
      const thumbColor = await thumbs.evaluate(
        (el) => getComputedStyle(el, "::before").backgroundColor,
      );
      expect(thumbColor).toBe(kind === "Sheet" ? "rgb(40, 136, 88)" : "rgb(0, 0, 0)");
      if (kind === "Sheet") {
        await expect(thumbs.locator("..")).toHaveCSS("visibility", "visible");
      }
      if (kind === "Drawer") await expect(thumbs).toHaveClass(/simplebar-visible/);
      const before = await thumbs.evaluate((el) => el.getBoundingClientRect().top);
      // SimpleBar removes its visible class 175 ms after input. Observe it in
      // the scroll event so a slow browser round trip cannot miss that window.
      const visibleDuringScroll = await viewport.evaluate(
        (el) =>
          new Promise<boolean>((resolve) => {
            el.addEventListener(
              "scroll",
              () => {
                const thumb = el
                  .closest("dialog")
                  ?.querySelector(".simplebar-vertical .simplebar-scrollbar");
                resolve(thumb?.classList.contains("simplebar-visible") ?? false);
              },
              { once: true },
            );
            el.scrollTop = 600;
          }),
      );
      expect(visibleDuringScroll).toBe(true);
      await expect
        .poll(() => thumbs.evaluate((el) => el.getBoundingClientRect().top))
        .toBeGreaterThan(before + 15);
      if (kind !== "Drawer") await expect(thumbs).not.toHaveClass(/simplebar-visible/);
      else await expect(thumbs).toHaveClass(/simplebar-visible/);
      if (kind === "Sheet") await expect(dialog.getByText("Done")).toBeInViewport();
      await dialog.getByText("Toggle rows").click();
      await expect(thumbs).toHaveCount(0);
      await expect(field).toHaveValue("preserve");
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
}
test("ScrollArea changes mode without replacing the children or resetting scroll", async ({
  page,
}) => {
  const errors = await hydrate(page, "scrollFixture");
  const region = page.getByRole("region", { name: "Notes" });
  await region.getByText("Toggle rows").click();
  const rails = page.locator("[data-srrr-rails]");
  await expect(rails).toHaveAttribute("data-srrr-rails", "auto");
  await region.evaluate((el) => (el.scrollTop = 240));
  await page.getByText("Always", { exact: true }).click();
  await expect(rails).toHaveAttribute("data-srrr-rails", "always");
  await page.getByText("Native", { exact: true }).click();
  await expect(rails).toHaveCount(0);
  expect(await region.evaluate((el) => el.scrollTop)).toBe(240);
  await expect(region).not.toHaveAttribute("data-srrr-scroll", "");
  await page.getByText("Auto", { exact: true }).click();
  await expect(rails).toHaveCount(1);
  await page.evaluate(() => window.releaseFixture());
  await expect(page.locator(".simplebar-track")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("horizontal overflow keeps the native scrollLeft and a proportional thumb", async ({
  page,
}) => {
  const errors = await hydrate(page, "scrollFixture");
  await page.getByRole("button", { name: "Always" }).click();
  const region = page.getByRole("region", { name: "Timeline" });
  await region.getByText("Widen").click();
  const track = page.locator(".simplebar-horizontal");
  const thumb = track.locator(".simplebar-scrollbar");
  await expect(thumb).toBeVisible();
  await expect(page.locator(".simplebar-vertical")).toHaveCSS("visibility", "hidden");
  const before = await thumb.evaluate((el) => el.getBoundingClientRect().left);
  await region.evaluate((el) => (el.scrollLeft = el.scrollWidth));
  await expect
    .poll(() => thumb.evaluate((el) => el.getBoundingClientRect().left))
    .toBeGreaterThan(before + 100);
  await page.getByRole("button", { name: "Native" }).click();
  await expect(thumb).toHaveCount(0);
  expect(await region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(1000);
  expect(errors).toEqual([]);
});
test("native panel content can scroll from the keyboard without custom rails", async ({
  page,
}) => {
  const errors = await hydrate(page, "scrollFixture");
  await page.getByRole("button", { name: "Native" }).click();
  await page.getByRole("button", { name: "Sheet" }).click();
  const dialog = page.getByRole("dialog");
  const region = dialog.locator("[data-vf-body]");
  await dialog.getByText("Toggle rows").click();
  await expect(region).toHaveAttribute("tabindex", "0");
  await expect(dialog.locator(".simplebar-track")).toHaveCount(0);
  await region.focus();
  await expect(region).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
  await dialog.getByText("Toggle rows").click();
  await expect(region).not.toHaveAttribute("tabindex", "0");
  expect(errors).toEqual([]);
});
test("forced colors restore the browser thumb without losing scroll", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Only Chromium emulates forced colors.");
  const errors = await hydrate(page, "scrollFixture");
  const region = page.getByRole("region", { name: "Notes" });
  await region.getByText("Toggle rows").click();
  await expect(page.locator("[data-srrr-rails]")).toHaveCount(1);
  await region.evaluate((el) => (el.scrollTop = 180));
  await page.emulateMedia({ forcedColors: "active" });
  await expect(region).not.toHaveAttribute("data-srrr-scroll", "");
  await expect(page.locator(".simplebar-track")).toHaveCount(0);
  await page.emulateMedia({ forcedColors: "none" });
  await expect(page.locator("[data-srrr-rails]")).toHaveCount(1);
  expect(await region.evaluate((el) => el.scrollTop)).toBe(180);
  expect(errors).toEqual([]);
});
test.describe("fine pointer", () => {
  test.use({ hasTouch: false, isMobile: false });
  test("drag the thumb and close during capture without swallowing subsequent clicks", async ({
    page,
  }) => {
    const errors = await hydrate(page, "scrollFixture");
    const trigger = page.getByRole("button", { name: "Drawer", exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText("Toggle rows").click();
    const thumb = dialog.locator(".simplebar-vertical .simplebar-scrollbar");
    await expect(thumb).toBeVisible();
    const rect = (await thumb.boundingBox())!;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 180, { steps: 8 });
    await expect
      .poll(() => dialog.locator("[data-vf-body]").evaluate((el) => el.scrollTop))
      .toBeGreaterThan(250);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await page.mouse.up();
    await trigger.click();
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test("a filling scrollbar resizes with its viewport before the next frame", async ({
  page,
}) => {
  const errors = await hydrate(page, "scrollFixture");
  const region = page.getByRole("region", { name: "Notes" });
  await region.getByText("Toggle rows").click();
  await expect(page.locator(".simplebar-vertical")).toBeVisible();
  const measurements = await region.evaluate((viewport) => {
    const parent = viewport.parentElement!;
    const rails = parent.querySelector<HTMLElement>("[data-srrr-rails]")!;
    // Change both axes before requestAnimationFrame or ResizeObserver can run.
    return [
      [230, 120],
      [340, 220],
      [250, 160],
    ].map(([width, height]) => {
      parent.style.width = width + "px";
      parent.style.height = height + "px";
      return [
        rails.offsetWidth - viewport.clientWidth,
        rails.offsetHeight - viewport.clientHeight,
        parent.scrollWidth - parent.clientWidth,
      ];
    });
  });
  expect(measurements).toEqual([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]);
  expect(errors).toEqual([]);
});

for (const name of ["Animated panel", "Animated custom"]) {
  test(
    name + " keeps native scrolling through entry, then attaches SimpleBar",
    async ({ page }) => {
      const errors = await hydrate(page, "scrollFixture");
      const trigger = page.getByRole("button", { name, exact: true });
      for (let i = 0; i < 2; i++) {
        await page.locator("body").evaluate((el) => delete el.dataset.entryRail);
        await trigger.click();
        await expect(page.locator("body")).toHaveAttribute("data-entry-rail", "deferred");
        const dialog = page.getByRole("dialog");
        await expect(dialog.locator(".simplebar-vertical")).toBeVisible();
        const viewport = dialog.locator("[data-vf-body],[data-vf-surface]");
        await viewport.evaluate((el) => (el.scrollTop = 101));
        await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBe(101);
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
      }
      expect(errors).toEqual([]);
    },
  );
}
