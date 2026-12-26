import type { Page } from "@playwright/test";
import { renderToString } from "react-dom/server";
import { browserBundle } from "./browser-bundle";
import * as fixtures from "./fixture";

export async function hydrate(page: Page, name: keyof typeof fixtures) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => {
    if (entry.type() === "error") errors.push(entry.text());
  });
  const content = await browserBundle(
    `
    import { hydrateRoot } from "react-dom/client";
    import { ${name} as fixture } from "./tests/fixture";
    window.changes=[];
    window.renders=0;
    window.progressLog=[];
    const root=hydrateRoot(document.querySelector("main"),fixture);
    window.releaseFixture=()=>root.unmount();
  `,
    "development",
  );
  await page.setViewportSize({ width: 500, height: 800 });
  await page.setContent(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main>${renderToString(fixtures[name])}</main>`,
  );

  await page.addScriptTag({ content });
  return errors;
}
