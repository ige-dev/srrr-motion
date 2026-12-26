import { expect, test, type Locator, type Page } from "@playwright/test";

type ExitTrace = {
  firstOpacity: string;
  stayedClear: boolean;
  animated: boolean;
  lockedWhileVisible: boolean;
};

declare global {
  interface Window {
    exitTrace: Promise<ExitTrace>;
  }
}

// Sample from the input event, before the next paint. Waiting for a dialog to
// disappear alone would miss an opaque backdrop lingering over an empty page.
async function observeExit(dialog: Locator, event: "click" | "cancel" | "pointerup") {
  await dialog.evaluate((element, input) => {
    const surface = element.querySelector<HTMLElement>("[data-vf-surface], section")!;
    window.exitTrace = new Promise((resolve) => {
      const result: ExitTrace = {
        firstOpacity: "",
        stayedClear: true,
        animated: false,
        lockedWhileVisible: true,
      };
      function sample() {
        if (!element.isConnected) {
          resolve(result);
          return;
        }
        const opacity = getComputedStyle(element, "::backdrop").opacity;
        result.firstOpacity ||= opacity;
        result.stayedClear &&= opacity === "0";
        result.animated ||=
          Number(surface.style.opacity) > 0 && Number(surface.style.opacity) < 1;
        result.lockedWhileVisible &&=
          element.matches(":modal") && document.documentElement.style.overflow === "hidden";
        requestAnimationFrame(sample);
      }
      document.addEventListener(input, () => requestAnimationFrame(sample), {
        once: true,
        capture: true,
      });
    });
  }, event);
}

const examples = [
  { route: "/custom-dialog", name: "Open timer card", dx: 0, dy: -78 },
  { route: "/motion-frame", name: "Open custom card", dx: 152, dy: 0 },
];

async function swipe(page: Page, dialog: Locator, dx: number, dy: number) {
  const box = (await dialog.locator("[data-vf-drag],.native-grip").boundingBox())!;
  const x = box.x + 52;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 10 });
  await page.mouse.up();
}

for (const { route, name, dx, dy } of examples) {
  test(
    route + " clears the backdrop on the first exit frame for every dismissal path",
    async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const trigger = page.getByRole("button", { name, exact: true });
      const dialog = page.locator("dialog[open]");
      const surface = dialog.locator("[data-vf-surface],section");
      for (const action of ["close", "escape", "backdrop", "drag"]) {
        await test.step(action, async () => {
          await trigger.click();
          await expect(surface).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
          expect(
            await dialog.evaluate((el) => getComputedStyle(el, "::backdrop").opacity),
          ).toBe("1");
          await observeExit(
            dialog,
            action === "escape" ? "cancel" : action === "drag" ? "pointerup" : "click",
          );
          if (action === "close") await dialog.getByRole("button", { name: "Close" }).click();
          if (action === "escape") await page.keyboard.press("Escape");
          if (action === "backdrop") await page.mouse.click(10, 85);
          if (action === "drag") await swipe(page, dialog, dx, dy);
          await expect(dialog).toHaveCount(0);
          expect(await page.evaluate(() => window.exitTrace)).toEqual({
            firstOpacity: "0",
            stayedClear: true,
            animated: true,
            lockedWhileVisible: true,
          });
          await expect(trigger).toBeFocused();
          await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
        });
      }
    },
  );

  test(
    route + " keeps inside presses safe and releases instantly with reduced motion",
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const trigger = page.getByRole("button", { name, exact: true });
      await trigger.click();
      const dialog = page.locator("dialog[open]");
      const heading = (await dialog.locator("h2").boundingBox())!;
      await page.mouse.move(heading.x + 8, heading.y + 6);
      await page.mouse.down();
      await page.mouse.move(8, 80, { steps: 5 });
      await page.mouse.up();
      await expect(dialog).toHaveCount(1);
      await page.mouse.click(12, 84);
      expect(await dialog.count()).toBe(0);
      await expect(trigger).toBeFocused();
      await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    },
  );
}

test("a custom three-stop pass keeps the backdrop while resizing and clears it on the first closing frame", async ({
  page,
}) => {
  await page.goto("/motion-lab");
  await page.waitForLoadState("networkidle");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Android").click();
  const trigger = button("Open pass");
  await trigger.focus();
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Boarding pass" });
  const panel = dialog.locator("[data-vf-surface]");
  const y = () => panel.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
  await expect.poll(y).toBe(128);
  await swipe(page, dialog, 0, 164);
  await expect.poll(y).toBe(202);
  expect(await page.evaluate(() => String(window.getSelection()))).toBe("");
  expect(await dialog.evaluate((el) => getComputedStyle(el, "::backdrop").opacity)).toBe("1");
  await observeExit(dialog, "pointerup");
  // The compact height is 40% of a 360 px track. Dismiss after crossing half.
  await swipe(page, dialog, 0, 95);
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => window.exitTrace)).toEqual({
    firstOpacity: "0",
    stayedClear: true,
    animated: true,
    lockedWhileVisible: true,
  });
  await expect(trigger).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});
