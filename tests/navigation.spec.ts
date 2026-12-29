import { expect, test, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

async function setup(page: Page) {
  await page.route("**/nav-test", (route) =>
    route.fulfill({ contentType: "text/html", body: "Ready" }),
  );
  await page.goto("/nav-test");
  return hydrate(page, "navigationFixture");
}
const changes = (page: Page) => page.evaluate(() => window.changes);
const trigger = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function open(page: Page, name: string) {
  await trigger(page, name).click();
  const dialog = page.getByRole("dialog", { name, exact: true });
  await expect(dialog).toBeVisible();
  const panel = dialog.locator("[data-vf-panel],[data-vf-surface]");
  if (name === "Raw") await page.waitForTimeout(450);
  else if (name === "Modal" || name === "MotionFrame")
    await expect(panel).toHaveCSS("opacity", "1");
  else await expect(panel).toHaveCSS("will-change", "auto");
  return dialog;
}

for (const kind of ["Drawer", "BottomSheet", "Modal", "MotionFrame", "Raw"]) {
  test(
    kind + " keeps the panel mounted until its link can safely navigate",
    async ({ page }) => {
      const errors = await setup(page);
      const dialog = await open(page, kind);
      const link = dialog.getByRole("link", { name: "Profile" });
      await link.focus();
      // Observe inside the page from the click onward. A driver round trip
      // can outlive a short exit, especially on a busy mobile browser.
      const frames = await link.evaluateHandle((link) => {
        const dialog = link.closest("dialog")!;
        const panel = dialog.querySelector("[data-vf-panel],[data-vf-surface]");
        const samples: {
          pose: string;
          state: string | null;
          hash: string;
          overflow: string;
        }[] = [];
        if (panel) {
          const sample = () => {
            if (!dialog.isConnected) return;
            const style = getComputedStyle(panel);
            samples.push({
              pose: style.opacity + style.transform,
              state: dialog.getAttribute("data-state"),
              hash: location.hash,
              overflow: document.documentElement.style.overflow,
            });
            requestAnimationFrame(sample);
          };
          link.addEventListener("click", () => requestAnimationFrame(sample), { once: true });
        }
        return samples;
      });
      await link.press("Enter");
      await expect(page).toHaveURL(/#arrived$/);
      await expect(dialog).toHaveCount(0);
      if (kind !== "Raw") {
        const samples = await frames.jsonValue();
        expect(new Set(samples.map(({ pose }) => pose)).size).toBeGreaterThanOrEqual(3);
        for (const { state, hash, overflow } of samples)
          expect([state, hash, overflow]).toEqual(["closing", "", "hidden"]);
      }
      await frames.dispose();
      await expect
        .poll(() => changes(page))
        .toEqual(
          kind === "Raw" ? ["closed", "destination"] : ["click", "closed", "destination"],
        );
      expect(errors).toEqual([]);
    },
  );
}

for (const kind of ["Drawer", "BottomSheet"]) {
  test(
    kind + " fades its backdrop with the panel from the first moving frame",
    async ({ page }) => {
      const errors = await setup(page);
      const dialog = await open(page, kind);
      const samples = await dialog.evaluate(async (node) => {
        const backdrop = node.querySelector<HTMLElement>("[data-vf-backdrop]")!;
        const panel = node.querySelector<HTMLElement>("[data-vf-panel]")!;
        const frames = [];
        const start = panel.getBoundingClientRect();
        const close = Array.from(node.querySelectorAll("button")).find(
          (button) => button.textContent === "Close",
        );
        close!.click();
        while (node.isConnected && frames.length < 120) {
          const rect = panel.getBoundingClientRect();
          const travel = Math.max(
            Math.abs(rect.left - start.left) / start.width,
            Math.abs(rect.top - start.top) / start.height,
          );
          frames.push({ travel, opacity: Number(backdrop.style.opacity) });
          await new Promise(requestAnimationFrame);
        }
        return frames;
      });
      const moving = samples.filter(({ travel }) => travel > 0.001 && travel < 0.999);
      expect(moving.length).toBeGreaterThan(1);
      for (const { travel, opacity } of moving) {
        expect(opacity).toBeLessThan(1);
        expect(Math.abs(1 - travel - opacity)).toBeLessThan(0.015);
      }
      await expect(dialog).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
}

test("a delayed first paint still shows the exit, while a suspended tab can finish", async ({
  page,
}) => {
  const time = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time });
  const errors = await setup(page);
  const dialog = await open(page, "Modal");
  await page.clock.pauseAt(new Date(time.getTime() + 30000));
  await dialog
    .getByRole("link", { name: "Profile" })
    .evaluate((link: HTMLElement) => link.click());
  await expect(dialog).toHaveAttribute("data-state", "closing");
  // Only a single animation frame runs across this simulated main-thread stall.
  await page.clock.fastForward(300);
  const opacity = await page.evaluate(() => {
    const panel = document.querySelector("dialog[open] [data-vf-panel]");
    return panel ? Number(getComputedStyle(panel).opacity) : 0;
  });
  expect(opacity).toBeGreaterThan(0.5);
  expect(opacity).toBeLessThan(1);
  expect(new URL(page.url()).hash).toBe("");
  await page.clock.runFor(112);
  await expect(page).toHaveURL(/#arrived$/);
  await expect(dialog).toHaveCount(0);
  await trigger(page, "Drawer").evaluate((button: HTMLElement) => button.click());
  await page.clock.runFor(1000);
  const drawer = page.getByRole("dialog", { name: "Drawer" });
  await drawer.getByText("Close").evaluate((button: HTMLElement) => button.click());
  await page.clock.fastForward(5000);
  await expect(drawer).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a document navigation runs after unlocking, with the full destination", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.route("**/landing?tab=2", (route) =>
    route.fulfill({ contentType: "text/html", body: "Profile loaded" }),
  );
  const dialog = await open(page, "Drawer");
  await dialog.getByText("Page", { exact: true }).click();
  await expect(page).toHaveURL(/\/landing\?tab=2#top$/);
  await expect(page.locator("body")).toHaveText("Profile loaded");
  expect(await page.evaluate(() => sessionStorage.getItem("closed"))).toBe("closed");
  expect(errors).toEqual([]);
});

test("a cancelled click, modifier, download or new tab never queues a close", async ({
  page,
}) => {
  const errors = await setup(page);
  const dialog = await open(page, "Drawer");
  await dialog.getByText("Veto").click();
  const results = await dialog.evaluate((node) => {
    const outcomes: boolean[] = [];
    for (const config of [
      { target: "_blank" },
      { download: "a.txt" },
      { href: "mailto:a@example.com" },
      { ctrlKey: true },
      { metaKey: true },
      { altKey: true },
      { button: 1 },
      { shiftKey: true },
    ]) {
      const a = document.createElement("a");
      a.href = "#other";
      Object.assign(a, config);
      node.append(a);
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...config });
      document.addEventListener(
        "click",
        (e) => {
          outcomes.push(e.defaultPrevented);
          e.preventDefault();
        },
        { once: true },
      );
      a.dispatchEvent(event);
      a.remove();
    }
    return outcomes;
  });
  expect(results).toEqual(Array(8).fill(false));
  await expect(dialog).toHaveAttribute("data-state", "open");
  await dialog.getByText("Close").click();
  await expect(dialog).toHaveCount(0);
  expect(await changes(page)).toEqual(["closed"]);
  expect(errors).toEqual([]);
});

test("a veto or reversal cancels stale work, while closeThen runs once after cleanup", async ({
  page,
}) => {
  const errors = await setup(page);
  const dialog = await open(page, "Drawer");
  await page.evaluate(() => (window.rejectClose = true));
  await dialog.getByText("Profile").click();
  await expect(dialog).toHaveAttribute("data-state", "open");
  await page.evaluate(() => (window.rejectClose = false));
  await dialog.getByText("Profile").click();
  await expect(dialog).toHaveAttribute("data-state", "closing");
  await page.evaluate(() => window.openPanel(true));
  await expect(dialog).toHaveAttribute("data-state", "open");
  await expect(dialog.locator("[data-vf-panel]")).toHaveCSS("will-change", "auto");
  await dialog.getByText("After exit").click();
  await expect(dialog).toHaveCount(0);
  expect(await changes(page)).toEqual(["click", "click", "closed", "task"]);
  await expect(page).toHaveURL(/nav-test$/);
  expect(errors).toEqual([]);
});

test("opt-out preserves ordinary hash links, instant mode still releases focus first", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = await open(page, "Normal");
  await dialog.getByText("Profile").click();
  await expect(page).toHaveURL(/#arrived$/);
  await expect(dialog).toHaveAttribute("data-state", "open");
  await dialog.getByText("Close").click();
  const next = await open(page, "BottomSheet");
  await next.getByText("After exit").click();
  await expect(next).toHaveCount(0);
  expect((await changes(page)).slice(-2)).toEqual(["closed", "task"]);
  expect(errors).toEqual([]);
});

test("theme covers each panel, grip direction, actions and slot spacing without CSS", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const kind of ["BottomSheet", "Modal", "Drawer", "MotionFrame"]) {
    const dialog = await open(page, kind);
    const surface = dialog.locator("[data-vf-panel],[data-vf-surface]");
    await expect(surface).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(surface).toHaveCSS("background-color", "rgb(27, 25, 48)");
    await expect(surface).toHaveCSS("width", "360px");
    await expect(surface).toHaveCSS("border-top-left-radius", "16px");
    await expect(surface).toHaveCSS("border-top-width", "1px");
    await expect(surface).toHaveCSS("line-height", "25.6px");
    if (kind === "MotionFrame") {
      await expect(surface).toHaveCSS("padding", "14px");
      expect(
        await dialog.evaluate((el) => getComputedStyle(el, "::backdrop").backgroundColor),
      ).toBe("rgba(0, 0, 0, 0.54)");
    } else {
      await expect(dialog.locator("[data-vf-body]")).toHaveCSS("padding-left", "17px");
      await expect(dialog.locator("[data-vf-header]")).toHaveCSS("padding-bottom", "9px");
      await expect(dialog.locator("[data-vf-footer]")).toHaveCSS("padding", "11px");
      if (kind !== "Modal") {
        const bar = dialog.locator("[data-vf-indicator]");
        await expect(bar).toHaveCSS(
          "background-color",
          kind === "Drawer" ? "rgb(209, 209, 216)" : "rgb(204, 204, 204)",
        );
        await expect(bar).toHaveCSS("width", kind === "Drawer" ? "6px" : "56px");
        await expect(bar).toHaveCSS("height", kind === "Drawer" ? "56px" : "6px");
        await expect(bar).toHaveCSS("border-radius", "3px");
        await expect(dialog.locator("[data-vf-footer]")).toHaveCSS("margin-bottom", "12px");
      }
    }
    await dialog.getByText("Close", { exact: true }).click();
    await expect(dialog).toHaveCount(0);
  }
  const actions = await open(page, "Actions");
  await expect(actions.locator("[data-vf-footer]")).toHaveCSS("margin-top", "16px");
  await expect(actions.getByText("Move")).toHaveCSS("box-shadow", /197, 206, 222/);
  await expect(actions).toHaveCSS("padding-bottom", "12px");
  expect(errors).toEqual([]);
});
