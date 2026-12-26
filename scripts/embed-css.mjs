import { readFile, writeFile, mkdir } from "node:fs/promises";
import { transform } from "esbuild";

const root = new URL("../packages/frame/", import.meta.url);
const css = await readFile(new URL("styles.css", root), "utf8");
const { version } = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
const { code } = await transform(css, { loader: "css", minify: true, target: "safari15.4" });
await mkdir(new URL("dist/", root), { recursive: true });
await writeFile(
  new URL("dist/stylesheet.js", root),
  `export const stylesheet=${JSON.stringify(code.trim())};\nexport const styleId="srrr-${version}";\n`,
);

const scroll = await readFile(new URL("scrollbar.css", root), "utf8");
const { code: rails } = await transform(scroll, {
  loader: "css",
  minify: true,
  target: "safari15.4",
});
await writeFile(
  new URL("dist/scrollbar-styles.js", root),
  `export const scrollbarStyles=${JSON.stringify(rails.trim())};\n`,
);
