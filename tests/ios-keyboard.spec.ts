import { expect, test, type Page } from "@playwright/test";
import { hydrate } from "./hydrate";

// Browser engines on a desktop don't reproduce the out-of-process keyboard.
// Move the page *before* the scroll event and measure real content, not just
// window.scrollY after an event handler has put it back.
async function readingPosition(page: Page) {
  const errors = await hydrate(page, "keyboardFixture");
  await page.evaluate(() => {
    document.body.style.cssText = "margin:0; overflow-x:clip; scroll-behavior:smooth";
    document.documentElement.style.setProperty("min-height", "100%", "important");
    const main = document.querySelector("main")!;
    main.style.paddingTop = "1320px";
    // The article stays on the page when the React fixture is removed.
    main.style.minHeight = "3300px";
    const mark = document.createElement("p");
    mark.id = "reading";
    mark.style.margin = "0";
    mark.textContent = "Keep this line in place";
    mark.style.height = "40px";
    main.prepend(mark);
    const header = document.createElement("header");
    header.style.cssText =
      "position:fixed;top:var(--vf-viewport-top,0px);height:60px;width:100%";
    document.body.prepend(header);
    window.scrollTo({ top: 1170, behavior: "instant" });
  });
  return errors;
}

test.describe("iPhone keyboard", () => {
  test.use({
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 CriOS/135.0 Mobile/15E148 Safari/604.1",
  });

  test("the shade still covers a delayed fixed layer on both keyboard edges", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    for (const name of ["Default", "Modal", "Drawer", "Custom"]) {
      await page.getByRole("button", { name, exact: true }).tap();
      const dialog = page.getByRole("dialog");
      const field = dialog.getByLabel(name === "Custom" ? "End" : "Reply");
      await expect(dialog).toHaveAttribute("data-vf-ios-editing", "");
      await field.focus();
      await expect(field).toBeFocused();
      if (name === "Custom") {
        const edges = await dialog.evaluate((el) => {
          const style = getComputedStyle(el, "::backdrop");
          return [style.top, style.bottom].map(parseFloat);
        });
        expect(edges.every((edge) => edge < 0)).toBe(true);
      } else {
        const covered = await dialog.locator("[data-vf-backdrop]").evaluate((el) => {
          return [174, 47, -174, -47].map((shift) => {
            el.style.translate = "0 " + shift + "px";
            const y = shift > 0 ? 2 : innerHeight - 2;
            // The bottom sheet can be in front of the shade at the lower edge.
            return document.elementsFromPoint(innerWidth - 2, y).includes(el);
          });
        });
        expect(covered).toEqual([true, true, true, true]);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });

  test("the page follows a confirmed viewport pan and ignores a stale offset", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.getByRole("button", { name: "Modal", exact: true }).tap();
    await page.getByLabel("Reply").focus();
    const positions = await page.evaluate(() => {
      const view = visualViewport!;
      const header = document.querySelector("header")!;
      const article = document.querySelector("#reading")!;
      const y = window.scrollY;
      const start = article.getBoundingClientRect().top;
      const samples = [
        // height, reported offset, verified movement, event
        [405, 174, 0, "resize"],
        [405, 174, 174, "scroll"],
        [405, 174, 47, "scroll"],
        [405, 47, 47, "resize"],
        [800, 24, 0, "resize"],
      ] as const;
      return samples.map(([height, offsetTop, pan, event]) => {
        Object.defineProperties(view, {
          height: { value: height, configurable: true },
          offsetTop: { value: offsetTop, configurable: true },
          pageTop: { value: y + pan, configurable: true },
        });
        view.dispatchEvent(new Event(event));
        return [
          article.getBoundingClientRect().top - pan - start,
          header.getBoundingClientRect().top - pan,
          scrollY - y,
        ];
      });
    });
    expect(positions).toEqual(positions.map(() => [0, 0, 0]));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.body.style.getPropertyValue("--vf-viewport-top")),
    ).toBe("");
    expect(errors).toEqual([]);
  });

  test("instant dismissal tracks a late keyboard and yields to a new gesture", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const move = (pan: number) =>
      page.evaluate((top) => {
        const view = visualViewport!;
        Object.defineProperties(view, {
          height: { configurable: true, value: top ? 405 : 800 },
          offsetTop: { configurable: true, value: top },
          pageTop: { configurable: true, value: 1170 + top },
        });
        view.dispatchEvent(new Event("resize"));
        return [
          document.querySelector("#reading")!.getBoundingClientRect().top - top,
          document.querySelector("header")!.getBoundingClientRect().top - top,
          scrollY,
        ];
      }, pan);
    for (const end of ["dismiss", "touch", "timeout"]) {
      await page.getByRole("button", { name: "Default", exact: true }).tap();
      await page.getByLabel("Reply").focus();
      expect(await move(174)).toEqual([150, 0, 1170]);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      if (end === "dismiss") {
        expect(await move(47)).toEqual([150, 0, 1170]);
        expect(await move(0)).toEqual([150, 0, 1170]);
      } else if (end === "touch") {
        await page.evaluate(() => window.dispatchEvent(new Event("touchstart")));
        expect(await page.evaluate(() => document.body.style.position)).toBe("");
      }
      await expect(page.locator("body")).toHaveCSS("position", "static");
      expect(await move(0)).toEqual([150, 0, 1170]);
    }
    expect(errors).toEqual([]);
  });

  test("the first keyboard resize cannot push a stationary screen down for a frame", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    for (const name of ["Drawer", "Modal", "Default", "Custom", "Headless"]) {
      await page.getByRole("button", { name, exact: true }).tap();
      const dialog = page.getByRole("dialog");
      const field = dialog.getByLabel(
        name === "Custom" || name === "Headless" ? "End" : "Reply",
      );
      await field.tap();
      const result = await field.evaluate(
        async (input, split) => {
          const visual = visualViewport!;
          const header = document.querySelector("header")!;
          const article = document.querySelector("#reading")!;
          const dialog = input.closest("dialog")!;
          const y = scrollY;
          const initial = article.getBoundingClientRect().top;
          const frame = () => new Promise(requestAnimationFrame);
          function report(height: number, top: number) {
            Object.defineProperties(visual, {
              height: { configurable: true, value: height },
              offsetTop: { configurable: true, value: top },
              pageTop: { configurable: true, value: y + top },
            });
          }
          // A 139-device-pixel strip at 3x. Both reported offsets can agree
          // before the visible screen moves. Do not subtract either one from
          // the observed geometry when the real screen origin is still zero.
          const read = () => ({
            bar: header.getBoundingClientRect().top,
            article: article.getBoundingClientRect().top - initial,
            panel: dialog.getBoundingClientRect().top,
            bottom: input.getBoundingClientRect().bottom,
            focused: input === document.activeElement,
          });
          if (split) {
            report(405, 0);
            visual.dispatchEvent(new Event("resize"));
          }
          report(405, 139 / 3);
          if (!split) visual.dispatchEvent(new Event("resize"));
          visual.dispatchEvent(new Event("scroll"));
          const samples = [read()];
          await frame();
          samples.push(read());
          // A second resize notification isn't guaranteed.
          report(405, 0);
          await frame();
          await frame();
          samples.push(read());
          report(800, 0);
          visual.dispatchEvent(new Event("resize"));
          return samples;
        },
        name === "Modal" || name === "Custom",
      );
      for (const item of result) {
        expect(item.bar).toBe(0);
        expect(item.article).toBe(0);
        expect(item.panel).toBeCloseTo(result[2].panel, 0);
        expect(item.bottom).toBeLessThanOrEqual(406);
        expect(item.focused).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });

  test("a real pan that lasts beyond the first resize still reveals the active field", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.getByRole("button", { name: "Drawer", exact: true }).tap();
    const field = page.getByLabel("Reply");
    await field.tap();
    const [after, settled, released] = await field.evaluate(async (input) => {
      const visual = visualViewport!;
      const read = () => [
        document.querySelector("header")!.getBoundingClientRect().top,
        input.closest("dialog")!.getBoundingClientRect().top,
        input.getBoundingClientRect().bottom,
      ];
      Object.defineProperties(visual, {
        height: { configurable: true, value: 405 },
        offsetTop: { configurable: true, value: 89 },
        pageTop: { configurable: true, value: scrollY + 89 },
      });
      visual.dispatchEvent(new Event("resize"));
      for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
      const panned = read();
      // Native keyboard transitions can finish without a final scroll event.
      Object.defineProperty(visual, "pageTop", { configurable: true, value: scrollY + 18 });
      await new Promise(requestAnimationFrame);
      const settled = read();
      Object.defineProperties(visual, {
        offsetTop: { configurable: true, value: 0 },
        pageTop: { configurable: true, value: scrollY },
      });
      await new Promise(requestAnimationFrame);
      return [panned, settled, read()];
    });
    expect(after.slice(0, 2)).toEqual([89, 89]);
    expect(after[2]).toBeLessThanOrEqual(405 + 89);
    expect(settled.slice(0, 2)).toEqual([18, 18]);
    expect(released.slice(0, 2)).toEqual([0, 0]);
    expect(released[2]).toBeLessThanOrEqual(405);
    expect(errors).toEqual([]);
  });

  test("a continuous pan can begin at the resting height without a delayed first step", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.getByRole("button", { name: "Drawer", exact: true }).tap();
    const field = page.getByLabel("Reply");
    await field.tap();
    const positions = await field.evaluate(async (input) => {
      const visual = visualViewport!;
      const header = document.querySelector("header")!;
      const article = document.querySelector("#reading")!;
      const initial = article.getBoundingClientRect().top;
      const dialog = input.closest("dialog")!;
      const positions = [];
      for (const [height, top] of [
        [visual.height, 0],
        [497, 25],
        [479, 47],
        [405, 73],
        [405, 0],
      ]) {
        Object.defineProperties(visual, {
          height: { configurable: true, value: height },
          offsetTop: { configurable: true, value: top },
          pageTop: { configurable: true, value: scrollY + top },
        });
        visual.dispatchEvent(new Event("resize"));
        visual.dispatchEvent(new Event("scroll"));
        await new Promise(requestAnimationFrame);
        positions.push([
          header.getBoundingClientRect().top - top,
          article.getBoundingClientRect().top - top - initial,
          dialog.getBoundingClientRect().top - top,
          Math.max(0, input.getBoundingClientRect().bottom - height - top),
        ]);
      }
      return positions;
    });
    expect(positions).toEqual(positions.map(() => [0, 0, 0, 0]));
    expect(errors).toEqual([]);
  });

  test("the toolbar can resize before a receding, unannounced keyboard offset", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.getByRole("button", { name: "Drawer", exact: true }).tap();
    const field = page.getByLabel("Reply");
    await field.tap();
    const positions = await field.evaluate(async (input) => {
      const visual = visualViewport!;
      const header = document.querySelector("header")!;
      const dialog = input.closest("dialog")!;
      const positions = [];
      for (const [height, top] of [
        [779, 0],
        [405, 46.33],
        [405, 38],
        [405, 25],
        [405, 8],
        [405, 0],
        [405, 0],
      ]) {
        Object.defineProperties(visual, {
          height: { configurable: true, value: height },
          offsetTop: { configurable: true, value: top },
          pageTop: { configurable: true, value: scrollY + top },
        });
        if (top > 40 || height === 779) visual.dispatchEvent(new Event("resize"));
        await new Promise(requestAnimationFrame);
        positions.push([
          header.getBoundingClientRect().top,
          dialog.getBoundingClientRect().top,
          Math.max(0, input.getBoundingClientRect().bottom - height),
        ]);
      }
      return positions;
    });
    expect(positions).toEqual(positions.map(() => [0, 0, 0]));
    expect(errors).toEqual([]);
  });

  test("a blank editor takes focus once without a second native reveal or a lost click", async ({
    page,
  }) => {
    const errors = await readingPosition(page);
    await page.getByRole("button", { name: "Drawer", exact: true }).tap();
    const field = page.getByLabel("Reply");
    await field.evaluate((el) => {
      el.style.opacity = "0.85";
    });
    await expect(field).toHaveCSS("opacity", "0.85");
    await field.evaluate((el) => {
      el.style.transition = "opacity 0.5s";
      el.addEventListener("click", () => window.changes.push("click"));
      el.addEventListener("focus", () => window.changes.push("focus"));
      window.addEventListener("mousedown", (event) => {
        if (event.target === el)
          window.changes.push(event.defaultPrevented ? "claimed" : "native");
      });
    });
    await field.tap();
    await expect(field).toBeFocused();
    expect(await page.evaluate(() => window.changes)).toEqual(["focus", "claimed", "click"]);
    const visible = await field.evaluate(async (el) => {
      await new Promise(requestAnimationFrame);
      return [el.style.opacity, getComputedStyle(el).opacity, el.style.transition];
    });
    expect(visible[0]).toBe("0.85");
    expect(Number(visible[1])).toBeCloseTo(0.85);
    expect(visible[2]).toContain("opacity");
    await field.fill("한글 편집");
    await field.tap();
    expect(await page.evaluate(() => window.changes.slice(-2))).toEqual(["native", "click"]);
    await expect(field).toHaveValue("한글 편집");
    expect(errors).toEqual([]);
  });

  test("sticky navigation and document margins stay in place on iPad", async ({ page }) => {
    const errors = await readingPosition(page);
    await page.evaluate(() => {
      Object.defineProperties(navigator, {
        platform: { value: "MacIntel", configurable: true },
        maxTouchPoints: { value: 5, configurable: true },
        userAgent: {
          value:
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Safari/605",
          configurable: true,
        },
      });
      document.documentElement.style.padding = "10px";
      document.body.style.margin = "8px";
      document.querySelector("header")!.style.position = "sticky";
    });
    const snapshot = () =>
      page.evaluate(() => {
        const line = document.querySelector("#reading")!.getBoundingClientRect();
        return [
          line.left,
          line.top,
          document.querySelector("header")!.getBoundingClientRect().top,
        ];
      });
    const before = await snapshot();
    await page.getByRole("button", { name: "Modal", exact: true }).tap();
    await expect(page.locator("body")).toHaveCSS("position", "fixed");
    await page.getByLabel("Reply").focus();
    expect(await snapshot()).toEqual(before);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await snapshot()).toEqual(before);
    expect(errors).toEqual([]);
  });

  test("wide media leaves the document width alone on vertical pages", async ({ page }) => {
    const errors = await readingPosition(page);
    await page.evaluate(() => {
      document.body.style.overflowX = "visible";
      document.querySelector<HTMLElement>("#reading")!.style.width = "150vw";
    });
    const article = page.locator("#reading");
    const before = await article.evaluate((el) => el.getBoundingClientRect().top);
    await page.getByRole("button", { name: "Default", exact: true }).tap();
    expect(await page.evaluate(() => document.documentElement.style.minWidth)).toBe("");
    expect(await article.evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(
      before,
      0,
    );
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("late editors pin once and release inline styles on unmount", async ({ page }) => {
    const errors = await readingPosition(page);
    await page.evaluate(() => {
      document.body.style.setProperty("margin-bottom", "8px", "important");
      document.body.style.setProperty("padding-bottom", "4px");
    });
    const original = await page.evaluate(() => document.body.style.cssText);
    await page.getByRole("button", { name: "Read", exact: true }).tap();
    const dialog = page.getByRole("dialog");
    expect(await page.evaluate(() => document.body.style.position)).toBe("");
    await dialog.evaluate((el) => {
      const first = document.createElement("input");
      const second = document.createElement("textarea");
      el.append(first, second);
      first.focus({ preventScroll: true });
      second.focus({ preventScroll: true });
    });
    await expect(page.locator("body")).toHaveCSS("position", "fixed");
    await page.evaluate(() => window.releaseFixture());
    expect(await page.evaluate(() => document.body.style.cssText)).toBe(original);
    expect(await page.evaluate(() => scrollY)).toBe(1170);
    expect(errors).toEqual([]);
  });

  for (const name of ["Default", "Modal", "Drawer", "Custom", "Headless"]) {
    test(
      name + " keeps the page still before a focus scroll can be corrected",
      async ({ page }) => {
        const errors = await readingPosition(page);
        const trigger = page.getByRole("button", { name, exact: true });
        const snapshot = () =>
          page.evaluate(() => ({
            y: scrollY,
            text: document.querySelector("#reading")!.getBoundingClientRect().top,
            bar: document.querySelector("header")!.getBoundingClientRect().top,
            minHeight: document.documentElement.style.minHeight,
            priority: document.documentElement.style.getPropertyPriority("min-height"),
            body: document.body.style.cssText,
          }));
        const before = await snapshot();
        await trigger.tap();
        const dialog = page.getByRole("dialog");
        const field = dialog.getByLabel(
          ["Custom", "Headless"].includes(name) ? "End" : "Reply",
        );
        await field.focus();
        await field.fill("스르르");
        const frames = await page.evaluate(async (y) => {
          const line = document.querySelector("#reading")!;
          const result = [];
          for (const [delta, height] of [
            [-174, 668],
            [-47, 405],
            [174, 405],
            [0, 800],
          ]) {
            window.scrollTo({ top: y + delta, behavior: "instant" });
            const viewport = visualViewport!;
            Object.defineProperty(viewport, "height", { value: height, configurable: true });
            viewport.dispatchEvent(new Event("resize"));
            result.push(line.getBoundingClientRect().top);
            await new Promise(requestAnimationFrame);
            result.push(line.getBoundingClientRect().top);
          }
          return result;
        }, before.y);
        expect(frames).toEqual(Array(frames.length).fill(before.text));
        await expect(field).toHaveValue("스르르");
        await expect(field).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
        await expect.poll(snapshot).toEqual(before);
        expect(errors).toEqual([]);
      },
    );
  }
});

test("Android uses its existing viewport and does not restyle the page", async ({ page }) => {
  const errors = await readingPosition(page);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value:
        "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36",
    });
    Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: 5 });
    Object.defineProperty(navigator, "platform", {
      configurable: true,
      value: "Linux armv8l",
    });
  });
  const initial = await page.evaluate(() => document.body.style.cssText);
  await page.getByRole("button", { name: "Default", exact: true }).click();
  await page.getByLabel("Reply").focus();
  expect(await page.evaluate(() => document.body.style.cssText)).toBe(initial);
  await expect(page.locator("[data-vf-ios-editing]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});
