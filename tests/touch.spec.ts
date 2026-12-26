import { test, expect } from "@playwright/test";
import { swipe } from "./swipe";
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

test("a single mobile tap moves the grip exactly one stop", async ({ page }) => {
  await page.goto("/ko/bottom-sheet");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "목록 열기" }).tap();
  const panel = page.locator("[data-vf-panel]");
  const handle = page.getByRole("slider", { name: "시트 높이" });
  await expect(panel).toHaveCSS("will-change", "auto");
  await handle.tap();
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await expect(panel).toHaveCSS("will-change", "auto");
  await handle.tap();
  await expect(handle).toHaveAttribute("aria-valuetext", "45%");
});

test("touch grip, native scroll and top-edge pull are independent", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
  await page.goto("/ko/bottom-sheet");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "목록 열기" }).tap();
  const panel = page.locator("[data-vf-panel]");
  const body = page.locator("[data-vf-body]");
  const handle = page.getByRole("slider", { name: "시트 높이" });
  await expect(panel).toHaveCSS("will-change", "auto");
  const grip = await handle.boundingBox();
  await swipe(page, 190, grip!.y + 12, -275);
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await expect(panel).toHaveCSS("will-change", "auto");
  // Wait for the browser's inertial scroll to finish before starting a new pull.
  const scrollEnd = body.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        el.addEventListener("scrollend", () => resolve(), { once: true });
      }),
  );
  await swipe(page, 170, 580, -165);
  await scrollEnd;
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(60);
  await expect(handle).toHaveAttribute("aria-valuetext", "90%");
  await body.evaluate((el) => el.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);
  await test.step("a nested list keeps downward swipes until it reaches its own top", async () => {
    const box = await body.evaluate((el) => {
      const nested = document.createElement("div");
      nested.setAttribute("data-test-list", "");
      nested.style.cssText = "height:220px;overflow:auto;overscroll-behavior:contain";
      const items = document.createElement("div");
      items.style.height = "1200px";
      nested.append(items);
      el.prepend(nested);
      el.scrollTop = 0;
      nested.scrollTop = 350;
      const { x, y } = nested.getBoundingClientRect();
      return { x: x + 40, y: y + 20 };
    });
    const nested = body.locator("[data-test-list]");
    await swipe(page, box.x, box.y, 96);
    await expect.poll(() => nested.evaluate((el) => el.scrollTop)).toBeLessThan(345);
    await expect(handle).toHaveAttribute("aria-valuetext", "90%");
    await nested.evaluate((el) => el.remove());
  });
  await swipe(page, 170, 240, 280);
  await expect(handle).toHaveAttribute("aria-valuetext", "45%");
  await expect(panel).toHaveCSS("will-change", "auto");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await swipe(page, 170, 590, 235);
  await expect(panel).toHaveCount(0);
});

test("an upward pull expands the sheet before scrolling the remaining distance", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
  await page.goto("/motion-lab");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Open itinerary" }).tap();
  const sheet = page.locator(".itinerary");
  const list = sheet.locator("[data-vf-body]");
  const handle = sheet.getByRole("slider");
  await expect(sheet).toHaveCSS("will-change", "auto");
  await expect(handle).toHaveAttribute("aria-valuetext", "48%");
  const start = (await sheet.boundingBox())!.y;
  const pageTop = await page.evaluate(() => scrollY);
  const amount = 520;
  await swipe(page, 170, 705, -amount);
  await expect(handle).toHaveAttribute("aria-valuetext", "92%");
  await expect(sheet).toHaveCSS("will-change", "auto");
  const travel = start - (await sheet.boundingBox())!.y;
  const scrolled = await list.evaluate((el) => el.scrollTop);
  expect(scrolled).toBeGreaterThan(100);
  expect(Math.abs(travel + scrolled - amount)).toBeLessThan(6);
  // Chromium consumes the first tap during native momentum to stop scrolling.
  const idle = list.evaluate(
    (el, previous) =>
      new Promise<void>((resolve) => {
        function onEnd() {
          if (el.scrollTop <= previous) return;
          el.removeEventListener("scrollend", onEnd);
          resolve();
        }
        el.addEventListener("scrollend", onEnd);
      }),
    scrolled,
  );
  await swipe(page, 160, 610, -120);
  await idle;
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(scrolled + 60);
  await expect(handle).toHaveAttribute("aria-valuetext", "92%");
  expect(await page.evaluate(() => scrollY)).toBe(pageTop);
  await sheet.getByRole("button", { name: "Done" }).tap();
  await expect(sheet).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(pageTop);
});

test("a horizontal card accepts a swipe and lets vertical page scrolling pass through", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
  await page.goto("/ko/motion-lab");
  await page.waitForLoadState("networkidle");
  const slider = page.getByRole("slider", { name: "여행 카드" });
  const box = (await slider.boundingBox())!;
  await swipe(page, 305, box.y + 130, -217, "x");
  await expect(slider).toHaveAttribute("aria-valuetext", /DPS/);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await swipe(page, 210, box.y + 185, -156);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(65);
  await expect(slider).toHaveAttribute("aria-valuetext", /DPS/);
});

test("reversing mid-swipe moves the list back before collapsing its sheet", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
  await page.goto("/motion-lab");
  await page.waitForLoadState("networkidle");
  const sheet = page.locator(".itinerary");
  const list = sheet.locator("[data-vf-body]");
  const handle = sheet.getByRole("slider");
  for (const [travel, end] of [
    [[-70, -160, -240, -330, -410, -485, -580, -524, -455], 455],
    [[30, 46, 0, -155, -235, -330, -430, -515], 515],
  ] as const) {
    await page.getByRole("button", { name: "Open itinerary" }).tap();
    await expect(sheet).toHaveCSS("will-change", "auto");
    const y = (await sheet.boundingBox())!.y;
    await swipe(page, 170, 705, travel);
    await expect(handle).toHaveAttribute("aria-valuetext", "92%");
    await expect(sheet).toHaveCSS("will-change", "auto");
    const consumed = y - (await sheet.boundingBox())!.y;
    const scrolled = await list.evaluate((el) => el.scrollTop);
    expect(scrolled).toBeGreaterThan(70);
    expect(Math.abs(consumed + scrolled - end)).toBeLessThan(6);
    await sheet.getByRole("button", { name: "Done" }).tap();
    await expect(sheet).toHaveCount(0);
  }
});

test("a second finger or touch cancellation resets an interrupted expansion", async ({
  page,
}) => {
  await page.goto("/motion-lab");
  await page.waitForLoadState("networkidle");
  const sheet = page.locator(".itinerary");
  const list = sheet.locator("[data-vf-body]");
  const handle = sheet.getByRole("slider");
  await page.getByRole("button", { name: "Open itinerary" }).tap();
  await expect(sheet).toHaveCSS("will-change", "auto");
  const start = (await sheet.boundingBox())!.y;

  // Replay just the events consumed by the sheet. This checks its cancellation
  // path on both engines independently of native scrolling or the CDP tests.
  for (const interrupt of ["touchcancel", "touchstart"] as const) {
    const during = await list.evaluate((body, interrupt) => {
      function send(type: string, ...positions: number[]) {
        const touches = positions.map((clientY) => ({ clientX: 170, clientY }));
        const event = new Event(type, { bubbles: true, cancelable: true });
        body.dispatchEvent(Object.assign(event, { touches }));
      }
      send("touchstart", 705);
      send("touchmove", 515);
      send("touchmove", 165);
      const offset = body.scrollTop;
      if (interrupt === "touchstart") send("touchstart", 165, 290);
      else send("touchcancel");
      send("touchend");
      return offset;
    }, interrupt);
    expect(during).toBeGreaterThan(100);
    await expect(sheet).toHaveCSS("will-change", "auto");
    await expect(handle).toHaveAttribute("aria-valuetext", "48%");
    expect((await sheet.boundingBox())!.y).toBeCloseTo(start, 0);
    expect(await list.evaluate((body) => body.scrollTop)).toBe(0);
  }
});

test("a fast swipe lets the very next tap activate the revealed button", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/snap-motion");
  await page.waitForLoadState("networkidle");
  const row = page.locator(".mail-row").first();
  const front = row.locator(".mail-slide");
  const box = (await front.boundingBox())!;
  const y = box.y + box.height / 2;
  await swipe(page, box.x + box.width - 90, y, -115, "x");
  // No wait after the swipe. Chromium can suppress this click as if it were
  // stopping a native fling even though the page itself never moved.
  await page.touchscreen.tap(box.x + box.width - 52, y);
  await expect(front).toHaveAttribute("data-read", "true");
  await expect(front.locator("button")).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test.describe("page zoom on a custom track", () => {
  test.use({ isMobile: true });

  test("pinching a card zooms the page without changing cards or leaving a listener", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Input.dispatchTouchEvent requires CDP.");
    await page.goto("/motion-lab");
    await page.waitForLoadState("networkidle");
    const track = page.getByRole("slider", { name: "Travel cards" });
    const box = (await track.boundingBox())!;
    const y = box.y + box.height / 2;
    const x = box.x + box.width / 2;
    const scale = () => page.evaluate(() => window.visualViewport!.scale);
    const before = await scale();
    const client = await page.context().newCDPSession(page);
    try {
      for (let i = 0; i <= 12; i++) {
        const radius = 36 + i * 6;
        await client.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : "touchMove",
          touchPoints: [
            { x: x - radius, y, id: 1 },
            { x: x + radius, y, id: 2 },
          ],
        });
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } finally {
      await client.detach();
    }
    await expect.poll(scale).toBeGreaterThan(before * 1.2);
    await expect(track).toHaveAttribute("aria-valuetext", /HND/);
    const allowed = await track.evaluate((element, y) => {
      const event = new Event("touchmove", { bubbles: true, cancelable: true });
      return element.dispatchEvent(
        Object.assign(event, { touches: [{ clientX: 42, clientY: y }] }),
      );
    }, y);
    expect(allowed).toBe(true);
  });
});
