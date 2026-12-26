import { expect, test, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

async function moveViewport(page: Page, y: number, height: number, top = 0) {
  await page.evaluate(
    ({ y, height, top }) => {
      const view = window.visualViewport!;
      Object.defineProperties(view, {
        height: { value: height, configurable: true },
        offsetTop: { value: top, configurable: true },
      });
      view.dispatchEvent(new Event("resize"));
      view.dispatchEvent(new Event("scroll"));
      window.scrollTo({ top: y, behavior: "instant" });
    },
    { y, height, top },
  );
}

const y = (page: Page) => page.evaluate(() => scrollY);
async function setup(page: Page) {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() => {
    const main = document.querySelector("main")!;
    main.style.paddingTop = "1270px";
    document.documentElement.style.scrollBehavior = "smooth";
    window.scrollTo({ top: 1140, behavior: "instant" });
  });
  return errors;
}

for (const kind of ["Default", "Modal", "Drawer", "Custom", "Headless"]) {
  test(
    kind + " keeps the background through focus panning, keyboard dismissal and late events",
    async ({ page }) => {
      const errors = await setup(page);
      const trigger = page.getByRole("button", { name: kind, exact: true });
      const start = await y(page);
      await trigger.click();
      const field = page.getByLabel(
        kind === "Custom" || kind === "Headless" ? "End" : "Reply",
      );
      await field.focus();
      await field.fill("가나다");
      await moveViewport(page, start + 327, 427, 64);
      await expect.poll(() => y(page)).toBe(start);
      await expect(field).toBeFocused();
      await field.blur();
      await moveViewport(page, start + 434, 800);
      await expect.poll(() => y(page)).toBe(start);
      await field.focus();
      await moveViewport(page, start + 283, 420);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await moveViewport(page, start + 387, 800);
      await expect.poll(() => y(page)).toBe(start);
      await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
      await page.evaluate(() => {
        window.dispatchEvent(new Event("touchstart"));
        window.scrollTo({ top: 713, behavior: "instant" });
      });
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await y(page)).toBeCloseTo(713, 0);
      expect(errors).toEqual([]);
    },
  );
}

test("scroll containers surrounding dialogs recover without locking dialog content", async ({
  page,
}) => {
  const errors = await setup(page);
  const host = page.locator("main");
  await host.evaluate((el) => {
    Object.assign(el.style, {
      paddingTop: "0",
      marginTop: "1270px",
      height: "550px",
      overflowY: "auto",
    });
    const space = document.createElement("div");
    space.style.height = "520px";
    el.prepend(space);
    el.scrollTop = 413;
  });
  const inner = () => host.evaluate((el) => el.scrollTop);
  const start = await inner();
  await page.getByRole("button", { name: "Default", exact: true }).click();
  await page.getByLabel("Reply").focus();
  await host.evaluate((el) => (el.scrollTop += 253));
  await expect.poll(inner).toBe(start);
  const list = page.locator("[data-vf-body]");
  await list.evaluate((el) => (el.scrollTop = 140));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await inner()).toBe(start);
  expect(errors).toEqual([]);
});

test("a normal close without an editor leaves post-close application scroll alone", async ({
  page,
}) => {
  const errors = await setup(page);
  await page.getByRole("button", { name: "Default", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: 707, behavior: "instant" }));
  await page.evaluate(() => new Promise(requestAnimationFrame));
  expect(await y(page)).toBeCloseTo(707, 0);
  expect(errors).toEqual([]);
});

test("unlock preserves separate overflow axes, inline priorities and live page styles", async ({
  page,
}) => {
  const errors = await setup(page);
  const html = page.locator("html");
  await html.evaluate((el) => {
    el.style.setProperty("overflow-x", "clip", "important");
    el.style.setProperty("padding-right", "7px", "important");
  });
  const read = () =>
    html.evaluate((el) =>
      ["overflow-x", "overflow-y", "padding-right"].map((name) => [
        el.style.getPropertyValue(name),
        el.style.getPropertyPriority(name),
      ]),
    );
  const initial = await read();
  await page.getByRole("button", { name: "Default", exact: true }).click();
  await expect(html).toHaveCSS("overflow-y", "hidden");
  await html.evaluate((el) => el.style.setProperty("--live-page", "updated"));
  await page.getByLabel("Reply").focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(read).toEqual(initial);
  expect(await html.evaluate((el) => el.style.getPropertyValue("--live-page"))).toBe(
    "updated",
  );
  expect(errors).toEqual([]);
});
