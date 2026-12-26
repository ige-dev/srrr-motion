import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { basename } from "node:path";
import { createRequire } from "node:module";

const resolve = createRequire(import.meta.url).resolve;

// Serve the actual split package from memory. A bundled single-file fixture
// would exercise import() without showing whether it fetched code too early.
async function splitApp() {
  const { outputFiles, metafile } = await build({
    stdin: {
      contents: `
        import { createRoot } from "react-dom/client";
        import { scrollFixture } from "./tests/scroll-fixture";
        createRoot(document.querySelector("main")).render(scrollFixture);
      `,
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    bundle: true,
    write: false,
    format: "esm",
    splitting: true,
    jsx: "automatic",
    platform: "browser",
    outdir: "test-app",
    metafile: true,
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [
      {
        name: "workspace",
        setup(ctx) {
          ctx.onResolve({ filter: /^[a-z@]/ }, ({ path }) => ({ path: resolve(path) }));
        },
      },
    ],
  });
  const files = new Map(outputFiles.map((file) => [basename(file.path), file.text]));
  const entry = Object.keys(metafile.outputs).find(
    (name) => metafile.outputs[name].entryPoint === "<stdin>",
  );
  const lazy = Object.keys(metafile.outputs).find((name) =>
    metafile.outputs[name].entryPoint?.endsWith("/scrollbar.js"),
  );
  if (!entry || !lazy) throw new Error("Expected a separate scrollbar module.");
  return { files, entry: basename(entry), lazy: basename(lazy) };
}

for (const fail of [false, true]) {
  test(
    fail
      ? "a blocked SimpleBar request keeps the native scroll area usable"
      : "only the first auto-mode overflow requests SimpleBar",
    async ({ page }) => {
      const { files, entry, lazy } = await splitApp();
      let requests = 0;
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route("**/__srrr__/**", async (route) => {
        const name = basename(new URL(route.request().url()).pathname);
        if (name === "index.html")
          return route.fulfill({
            contentType: "text/html",
            body:
              '<!doctype html><meta name="viewport" content="width=device-width"><main></main><script type="module" src="./' +
              entry +
              '"></script>',
          });
        if (name === lazy) {
          requests++;
          if (fail) return route.abort("failed");
        }
        const body = files.get(name);
        if (!body) return route.fulfill({ status: 404 });
        return route.fulfill({ body, contentType: "application/javascript" });
      });
      await page.goto("/__srrr__/index.html");
      const region = page.getByRole("region", { name: "Notes" });
      await region.getByLabel("Draft").fill("kept");
      await page.getByRole("button", { name: "Native", exact: true }).click();
      await region.getByText("Toggle rows").click();
      await expect.poll(() => region.evaluate((el) => el.scrollHeight)).toBeGreaterThan(1800);
      expect(requests).toBe(0);
      await page.getByRole("button", { name: "Auto", exact: true }).click();
      await expect.poll(() => requests).toBe(1);
      if (fail) {
        await expect(page.locator(".simplebar-track")).toHaveCount(0);
        await expect(region).not.toHaveAttribute("data-srrr-scroll", "");
      } else {
        await expect(page.locator(".simplebar-vertical")).toBeVisible();
        await region.getByText("Toggle rows").click();
        await expect(page.locator(".simplebar-track")).toHaveCount(0);
        await region.getByText("Toggle rows").click();
        await expect(page.locator(".simplebar-vertical")).toBeVisible();
      }
      await region.evaluate((el) => (el.scrollTop = 140));
      expect(await region.evaluate((el) => el.scrollTop)).toBe(140);
      await expect(region.getByLabel("Draft")).toHaveValue("kept");
      expect(errors).toEqual([]);
      expect(requests).toBe(1);
    },
  );
}
