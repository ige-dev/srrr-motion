import { expect, test, type Locator } from "@playwright/test";
import { hydrate } from "./hydrate";
import { swipe } from "./swipe";

test.use({ hasTouch: true });

async function expectNoScrollbar(element: Locator) {
  await expect(element).toHaveCSS("scrollbar-width", "none");
  const gutter = await element.evaluate((el: HTMLElement) => {
    const style = getComputedStyle(el);
    const borders = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    return el.offsetWidth - el.clientWidth - borders;
  });
  expect(Math.abs(gutter)).toBeLessThan(1);
}

async function expectFirstLineIcon(toast: Locator) {
  const { gap, width, height, lineHeight } = await toast.evaluate((el) => {
    const icon = el.querySelector("[data-sf-toast-icon] svg")!.getBoundingClientRect();
    const text = el.querySelector("[data-sf-message]")!;
    const bounds = text.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
    return {
      width: icon.width,
      height: icon.height,
      gap: bounds.left - icon.right,
      lineHeight,
    };
  });
  expect([width, height]).toEqual([18, 18]);
  expect(gap).toBeCloseTo(8, 1);
  // Compare painted pixels, independently of the layout engine's line box.
  const content = toast.locator("[data-sf-toast-content]");
  const png = await content.screenshot({ scale: "css" });
  const offset = await toast.page().evaluate(
    async ({ source, lineHeight }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = Math.round(lineHeight);
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const red = [];
      const white = [];
      for (let i = 0; i < data.length; i += 4) {
        const row = Math.floor(i / 4 / canvas.width);
        if (data[i] > 145 && data[i + 1] < 110) red.push(row);
        if (data[i + 1] > 145) white.push(row);
      }
      return (red[0] + red[red.length - 1] - white[0] - white[white.length - 1]) / 2;
    },
    { source: "data:image/png;base64," + png.toString("base64"), lineHeight },
  );
  expect(Math.abs(offset)).toBeLessThanOrEqual(1);
}

test("a larger custom font aligns to the first line across a font change", async ({
  page,
}) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.getByText("Custom font").tap();
  const toast = page.locator("[data-sf-notice=toast]");
  await expectFirstLineIcon(toast);
  await toast.evaluate((node) => {
    node.style.fontFamily = "Georgia, serif";
  });
  await expectFirstLineIcon(toast);
  expect(errors).toEqual([]);
});

test("icon toasts keep first-line alignment when canvas is unavailable", async ({ page }) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => {
      throw new Error("Canvas blocked");
    };
  });
  await page.getByText("Custom font").tap();
  const text = page.locator("[data-sf-message]");
  await expect(text).toContainText("Next item");
  const offset = await text.evaluate((label) => {
    const icon = label.previousElementSibling!.getBoundingClientRect();
    const firstLine =
      label.getBoundingClientRect().top + parseFloat(getComputedStyle(label).lineHeight) / 2;
    return firstLine - (icon.top + icon.height / 2);
  });
  expect(Math.abs(offset)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test("a one-line toast keeps its compact pill shape", async ({ page }) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.getByText("Short toast").tap();
  const toast = page.locator("[data-sf-notice=toast]");
  await expect(toast).toHaveCSS("height", "48px");
  await expect(toast).toHaveCSS("border-radius", "24px");
  await expect(toast).toHaveText("저장했어요.");
  await expectFirstLineIcon(toast);
  expect(errors).toEqual([]);
});

test("a two-line error toast fits when the keyboard leaves little height", async ({
  page,
}) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.addStyleTag({ content: "*::-webkit-scrollbar { width: 10px; height: 10px; }" });
  await page.getByText("Map error").tap();
  const toast = page.locator("[data-sf-notice=toast]");
  await expect(toast).toHaveCSS("column-gap", "12px");
  const text = page.getByRole("alert");
  await expect(text).toContainText("지도를 불러오지 못했어요.");
  await page.setViewportSize({ width: 335, height: 113 });
  await expect(page.locator("[data-sf-host]")).toHaveCSS("height", "113px");
  await expect(toast).toHaveCSS("column-gap", "6px");
  await expectFirstLineIcon(toast);
  await expect(toast).toHaveCSS("padding-block-start", "13px");
  await expect(toast).toHaveCSS("padding-block-end", "13px");
  await expect(text).toHaveCSS("word-break", "keep-all");
  await expectNoScrollbar(text);
  const webkitBar = await text.evaluate(
    (el) => getComputedStyle(el, "::-webkit-scrollbar").display,
  );
  if (webkitBar) expect(webkitBar).toBe("none");
  const size = await text.evaluate((el) => ({
    lines: el.clientHeight / parseFloat(getComputedStyle(el).lineHeight),
    overflow: el.scrollHeight - el.clientHeight,
  }));
  expect(size.lines).toBeCloseTo(2, 1);
  expect(size.overflow).toBe(0);
  // The word at the old wrap point must stay on one line.
  const wordLines = await text.evaluate((el) => {
    const range = document.createRange();
    const start = el.textContent!.indexOf("연결을");
    range.setStart(el.lastChild!, start);
    range.setEnd(el.lastChild!, start + "연결을".length);
    return range.getClientRects().length;
  });
  expect(wordLines).toBe(1);
  expect(errors).toEqual([]);
});

test("long notices scroll within the message without dismissing or moving the page", async ({
  page,
  browserName,
}) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.setViewportSize({ width: 320, height: 480 });
  for (const kind of ["toast", "snackbar"]) {
    await page.getByText("Long " + kind).tap();
    const notice = page.locator("[data-sf-notice=" + kind + "]");
    const text = notice.locator("[data-sf-message]");
    await expectNoScrollbar(text);
    const box = (await text.boundingBox())!;
    if (browserName === "chromium") {
      await swipe(page, box.x + box.width / 2, box.y + box.height * 0.8, -box.height * 0.6);
    } else if (browserName === "webkit") {
      // Playwright's mobile WebKit has no wheel or touch-drag input.
      await text.evaluate((el) => el.scrollBy(0, 120));
    } else {
      await text.hover();
      await page.mouse.wheel(0, 120);
    }
    await expect.poll(() => text.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    if (kind === "toast") {
      const shift = await text.evaluate((label) => {
        const top = label.getBoundingClientRect().top;
        document.fonts.dispatchEvent(new Event("loadingdone"));
        return label.getBoundingClientRect().top - top;
      });
      expect(Math.abs(shift)).toBeLessThanOrEqual(1);
    }
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(notice).toBeVisible();
    await notice.getByRole("button", { name: kind === "toast" ? "닫기" : "Retry" }).click();
    await expect(notice).toHaveCount(0);
  }
  expect(await page.evaluate(() => window.changes)).toEqual(["retry"]);
  expect(errors).toEqual([]);
});

test("feedback panels hide rails by default and honor explicit scrollbar options", async ({
  page,
}) => {
  const errors = await hydrate(page, "overflowFeedbackFixture");
  await page.setViewportSize({ width: 360, height: 540 });
  for (const trigger of ["Report", "Decision", "Form", "Clock"]) {
    await page.getByText(trigger, { exact: true }).tap();
    const area = page.locator(trigger === "Report" ? "[data-sf-confirm]" : "[data-vf-body]");
    await expectNoScrollbar(area);
    if (trigger === "Form")
      await expect(page.locator("[data-vf-panel]")).toHaveClass(/\bcustom\b/);
    const scrolled = await area.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop;
    });
    expect(scrolled).toBeGreaterThan(0);
    await expect(page.locator("[data-srrr-rails]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(area).toHaveCount(0);
  }
  await page.getByText("Rails").tap();
  await expect(page.locator("[data-srrr-rails]")).toHaveCount(1);
  expect(errors).toEqual([]);
});
