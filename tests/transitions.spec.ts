import { test, expect, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

const events = (page: Page) => page.evaluate(() => window.changes);
const show = (page: Page, shown: boolean) =>
  page.evaluate((state) => window.openPanel(state), shown);

test("all four effects share a reversible spring and clean up their authored styles", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.waitForFunction(() => !!window.openPanel);
  const hero = page.getByTestId("hero");
  const thumb = page.getByTestId("thumb");
  await show(page, true);
  const frames = await page.evaluate(async () => {
    const node = (id: string) =>
      document.querySelector<HTMLElement>('[data-testid="' + id + '"]')!;
    const samples = [];
    let start = performance.now();
    while (performance.now() - start < 1600) {
      await new Promise(requestAnimationFrame);
      if (!node("hero")) continue;
      const p = Number(node("fade").style.opacity);
      if (p > 0.05 && p < 0.85) {
        const rect = node("hero").getBoundingClientRect();
        samples.push({
          p,
          x: rect.x,
          y: rect.y,
          w: rect.width,
          h: rect.height,
          zoom: new DOMMatrix(getComputedStyle(node("zoom")).transform).a,
          lift: new DOMMatrix(getComputedStyle(node("lift")).transform).m42,
          renders: window.renders,
        });
      }
      if (samples.length === 5) break;
    }
    return samples;
  });
  expect(frames.length).toBeGreaterThanOrEqual(2);
  for (const f of frames) {
    expect(f.x).toBeCloseTo(50 - 10 * f.p, 0);
    expect(f.y).toBeCloseTo(60 + 140 * f.p, 0);
    expect(f.w).toBeCloseTo(80 + 220 * f.p, 0);
    expect(f.h).toBeCloseTo(60 + 120 * f.p, 0);
    expect(f.zoom).toBeCloseTo(0.8 + 0.2 * f.p, 1);
    expect(f.lift).toBeCloseTo(36 * (1 - f.p), 0);
    expect(f.renders).toBe(frames[0].renders);
  }
  await expect(thumb).toHaveCSS("visibility", "hidden");
  await expect.poll(() => events(page)).toEqual(Array(4).fill("1"));
  await expect(hero).toHaveCSS("transform", "none");
  await expect(hero).toHaveCSS("border-radius", "26px");
  await expect(page.getByTestId("lift")).toHaveCSS("transform", "none");
  await show(page, false);
  await expect(hero).toHaveJSProperty("inert", true);
  await expect(hero).toHaveCount(0);
  await expect(thumb).toBeVisible();
  expect(await events(page)).toEqual([...Array(4).fill("1"), ...Array(4).fill("0")]);
  expect(errors).toEqual([]);
});

test("reversing mid-transition keeps the same target and cancels stale completions", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.waitForFunction(() => !!window.openPanel);
  await show(page, true);
  const hero = page.getByTestId("hero");
  await expect(hero).toBeVisible();
  const node = await hero.elementHandle();
  await page.waitForFunction(
    () =>
      Number(document.querySelector<HTMLElement>("[data-testid=fade]")?.style.opacity) > 0.4,
  );
  await show(page, false);
  await expect(hero).toHaveJSProperty("inert", true);
  await show(page, true);
  await expect.poll(() => events(page)).toEqual(Array(4).fill("1"));
  expect(await node!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(hero).toHaveJSProperty("inert", false);
  await show(page, false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero).toHaveCount(0);
  await expect(page.getByTestId("thumb")).toBeVisible();
  expect((await events(page)).slice(4)).toEqual(Array(4).fill("0"));
  await show(page, true);
  await expect(hero).toHaveCSS("transform", "none");
  await page.evaluate(() => window.releaseFixture());
  expect(errors).toEqual([]);
});

test("a resized hero tracks its destination and fades safely with no source", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.getByText("Toggle").click();
  await page.setViewportSize({ width: 360, height: 690 });
  await expect.poll(() => events(page)).toHaveLength(4);
  const target = page.getByTestId("hero");
  expect((await target.boundingBox())?.width).toBeCloseTo(216, 0);
  await page.getByText("Source").click();
  await show(page, false);
  await page.waitForFunction(() => {
    const opacity = document.querySelector<HTMLElement>("[data-testid=hero]")?.style.opacity;
    return opacity && Number(opacity) > 0.1 && Number(opacity) < 0.88;
  });
  await expect(target).toHaveCSS("transform", "none");
  await expect(target).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByText("Source").click();
  await show(page, true);
  await expect(target).toBeVisible();
  await show(page, false);
  await expect(page.getByTestId("thumb")).toBeVisible();
  expect(errors).toEqual([]);
});

test("initial false preserves SSR styles and mounted invisible nodes are inert", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  const node = page.getByTestId("static");
  await expect(node).toHaveCSS("opacity", "0.95");
  await page.getByRole("button", { name: "Static" }).click();
  await expect(node).toHaveCSS("visibility", "hidden");
  await expect(node).toHaveJSProperty("inert", true);
  await page.getByRole("button", { name: "Static" }).click();
  await expect(node).toHaveCSS("opacity", "0.95");
  await expect(node).toHaveJSProperty("inert", false);
  await expect(node).toHaveCSS("transform", "matrix(1, 0, 0, 1, 3, 0)");
  expect(errors).toEqual([]);
});

test("a settled effect lets React update styles without measuring the hero again", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.getByText("Toggle").click();
  await expect.poll(() => events(page)).toHaveLength(4);
  await page.getByTestId("hero").evaluate((el) => {
    const getRect = el.getBoundingClientRect.bind(el);
    el.getBoundingClientRect = () => {
      el.dataset.read = "yes";
      return getRect();
    };
  });
  await page.getByText("Restyle").click();
  const hero = page.getByTestId("hero");
  expect(await hero.getAttribute("data-read")).toBeNull();
  await expect(hero).toHaveCSS("border-radius", "42px");
  await expect(page.getByTestId("fade")).toHaveCSS("opacity", "0.75");
  await expect(page.getByTestId("thumb")).toHaveCSS("visibility", "hidden");
  await show(page, false);
  await expect(hero).toHaveCount(0);
  await expect(page.getByTestId("thumb")).toBeVisible();
  expect(errors).toEqual([]);
});

test("fade, zoom and hero finish visibly before unmount, even with authored opacity", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.getByText("Restyle").click();
  await show(page, true);
  await expect.poll(() => events(page)).toHaveLength(4);
  const frames = await page.evaluate(async () => {
    const find = (id: string) =>
      document.querySelector<HTMLElement>('[data-testid="' + id + '"]');
    const opacity = (node: HTMLElement | null) =>
      node ? Number(getComputedStyle(node).opacity) : null;
    const frames = [];
    window.openPanel(false);
    for (let i = 0; i < 260; i++) {
      await new Promise(requestAnimationFrame);
      const hero = find("hero"),
        fade = find("fade"),
        zoom = find("zoom");
      if (!hero && !fade && !zoom) break;
      frames.push({
        hero: opacity(hero),
        fade: opacity(fade),
        zoom: opacity(zoom),
        source: getComputedStyle(find("thumb")!).visibility,
      });
    }
    return frames;
  });
  for (const effect of ["hero", "fade", "zoom"] as const) {
    const alpha = frames.map((f) => f[effect]).filter((v): v is number => v != null);
    expect(alpha.length).toBeGreaterThan(2);
    expect(alpha.at(-1), effect + " final opacity").toBeLessThan(0.025);
    for (let i = 1; i < alpha.length; i++)
      expect(alpha[i]).toBeLessThanOrEqual(alpha[i - 1] + 0.005);
  }
  expect(frames.some((f) => f.source === "visible" && f.hero !== null && f.hero < 0.5)).toBe(
    true,
  );
  await expect(page.getByTestId("hero")).toHaveCount(0);
  await expect(page.getByTestId("thumb")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a partially faded view reverses without jumping back to its entry opacity", async ({
  page,
}) => {
  const errors = await hydrate(page, "transitionFixture");
  await page.getByText("Restyle").click();
  await show(page, true);
  await expect.poll(() => events(page)).toHaveLength(4);
  const opacity = await page.evaluate(async () => {
    const node = document.querySelector<HTMLElement>("[data-testid=fade]")!;
    const value = () => Number(getComputedStyle(node).opacity);
    window.openPanel(false);
    for (let i = 0; i < 120 && value() > 0.35; i++) await new Promise(requestAnimationFrame);
    const before = value();
    window.openPanel(true);
    await new Promise(requestAnimationFrame);
    return { before, after: value(), retained: node.isConnected };
  });
  expect(opacity.retained).toBe(true);
  expect(opacity.before).toBeLessThanOrEqual(0.35);
  expect(opacity.after).toBeLessThan(0.57);
  await expect(page.getByTestId("fade")).toHaveCSS("opacity", "0.75");
  await expect(page.getByTestId("fade")).toHaveCSS("transition-property", "opacity");
  expect(errors).toEqual([]);
});

test("a hero that resumes after a suspended frame leaves only the destination visible", async ({
  page,
}) => {
  const time = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time });
  const errors = await hydrate(page, "transitionFixture");
  await page.waitForFunction(() => !!window.openPanel);
  await page.clock.pauseAt(new Date(time.getTime() + 30000));
  await page.evaluate(() => document.querySelector("button")!.click());
  const hero = page.getByTestId("hero");
  await expect(hero).toHaveCount(1);
  // The next paint can come after the whole spring when a tab is backgrounded.
  await page.clock.fastForward(5000);
  await expect(hero).toHaveCSS("transform", "none");
  await expect(page.getByTestId("thumb")).toHaveCSS("visibility", "hidden");
  await page.evaluate(() => document.querySelector("button")!.click());
  await page.clock.fastForward(5000);
  await expect(hero).toHaveCount(0);
  await expect(page.getByTestId("thumb")).toHaveCSS("visibility", "visible");
  expect(errors).toEqual([]);
});
