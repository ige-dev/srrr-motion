import type { Page } from "@playwright/test";
export async function swipe(
  page: Page,
  x: number,
  y: number,
  distance: number | readonly number[],
  axis: "x" | "y" = "y",
) {
  const client = await page.context().newCDPSession(page);
  const points = (offset: number) => [
    { x: axis === "x" ? x + offset : x, y: axis === "y" ? y + offset : y, id: 1 },
  ];
  try {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: points(0),
    });
    const path =
      typeof distance === "number"
        ? Array.from({ length: 12 }, (_, i) => (distance * (i + 1)) / 12)
        : distance;
    for (const offset of path) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: points(offset),
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await client.detach();
  }
}
