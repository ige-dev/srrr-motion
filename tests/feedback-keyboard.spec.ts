import { test, expect } from "@playwright/test";
import { hydrate } from "./hydrate";

test.use({ hasTouch: true });
for (const keyboard of ["visual", "overlay", "resize"] as const) {
  test(
    "Snackbar keeps the " + keyboard + " keyboard, field and sheet actions free",
    async ({ page }) => {
      const errors = await hydrate(page, "feedbackFixture");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 390, height: 800 });
      await page.evaluate((keyboard) => {
        const viewport = Object.assign(new EventTarget(), {
          width: innerWidth,
          height: innerHeight,
          offsetTop: 0,
          offsetLeft: 0,
          scale: 1,
        });
        Object.defineProperty(window, "visualViewport", {
          configurable: true,
          value: keyboard === "resize" ? null : viewport,
        });
        if (keyboard === "overlay")
          Object.defineProperty(navigator, "virtualKeyboard", {
            configurable: true,
            value: Object.assign(new EventTarget(), {
              boundingRect: new DOMRect(),
              overlaysContent: true,
            }),
          });
        document.body.style.height = "2200px";
        document.querySelector("main")!.style.paddingTop = "600px";
        scrollTo(0, 600);
      }, keyboard);
      await page.getByRole("button", { name: "Edit note" }).tap();
      const field = page.getByRole("textbox");
      await field.tap();
      const snack = page.locator("dialog [data-sf-notice=snackbar]");
      await expect(snack).toBeVisible();
      if (keyboard === "resize") await page.setViewportSize({ width: 390, height: 330 });
      else
        await page.evaluate((kind) => {
          if (kind === "overlay") {
            const vk = (
              navigator as Navigator & {
                virtualKeyboard: EventTarget & { boundingRect: DOMRect };
              }
            ).virtualKeyboard;
            vk.boundingRect = new DOMRect(0, 396, innerWidth, innerHeight - 396);
            vk.dispatchEvent(new Event("geometrychange"));
          } else {
            Object.assign(visualViewport!, { height: 396, offsetTop: 36 });
            visualViewport!.dispatchEvent(new Event("resize"));
          }
        }, keyboard);
      const top = keyboard === "visual" ? 36 : 0;
      await expect
        .poll(() =>
          page.evaluate((top) => {
            const bottom = top + Math.min(innerHeight, 396) + 1;
            const notice = document
              .querySelector("[data-sf-notice=snackbar]")!
              .getBoundingClientRect();
            const toast = document
              .querySelector("[data-sf-notice=toast]")!
              .getBoundingClientRect();
            const input = document
              .querySelector("input[name=reply]")!
              .getBoundingClientRect();
            const actions = document
              .querySelector("[data-vf-footer]")!
              .getBoundingClientRect();
            const free = (rect: DOMRect) =>
              notice.bottom <= rect.top + 1 || notice.top >= rect.bottom - 1;
            return {
              view:
                notice.top >= top - 1 &&
                notice.bottom <= bottom &&
                toast.top >= top - 1 &&
                toast.bottom <= bottom,
              separate: free(toast),
              input: free(input) && input.bottom <= bottom,
              footer: free(actions) && actions.bottom <= bottom,
            };
          }, top),
        )
        .toEqual({ view: true, separate: true, input: true, footer: true });
      await expect(field).toBeFocused();
      await field.fill("안녕하세요");
      await snack.getByRole("button", { name: "Close", exact: true }).tap();
      await expect(snack).toHaveCount(0);
      await expect(field).toHaveValue("안녕하세요");
      await page.getByRole("button", { name: "Cancel", exact: true }).tap();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(600);
      expect(errors).toEqual([]);
    },
  );
}

for (const trigger of ["Sheet", "Change"]) {
  test(
    trigger + " keeps a 135% text field and save buttons within a 122px landscape viewport",
    async ({ page }) => {
      const errors = await hydrate(page, "controlledFeedbackFixture");
      await page.setViewportSize({ width: 864, height: 359 });
      await page.addStyleTag({ content: "html{font-size:135%}" });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.getByRole("button", { name: trigger, exact: true }).tap();
      const panel = page.locator("dialog[open]");
      const field = panel.getByRole("textbox");
      await field.tap();
      await field.fill("Morning");
      await page.setViewportSize({ width: 864, height: 122 });
      await expect
        .poll(() =>
          panel.evaluate((dialog) => {
            const input = dialog.querySelector("input")!.getBoundingClientRect();
            const buttons = dialog.querySelectorAll("[data-sf-actions] button");
            return [input, ...Array.from(buttons, (b) => b.getBoundingClientRect())].map(
              (r) => ({
                visible:
                  r.top >= 0 &&
                  r.bottom <= innerHeight + 1 &&
                  r.left >= 0 &&
                  r.right <= innerWidth,
                usable: r.height >= 44 && r.width >= 44,
              }),
            );
          }),
        )
        .toEqual(Array(3).fill({ visible: true, usable: true }));
      await expect(field).toBeFocused();
      await page.setViewportSize({ width: 864, height: 359 });
      await expect(panel.locator("[data-sf-title]")).toBeInViewport();
      await expect(field).toHaveValue("Morning");
      await page.setViewportSize({ width: 864, height: 122 });
      await panel.locator("[data-sf-primary]").tap();
      await expect(panel).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
}
