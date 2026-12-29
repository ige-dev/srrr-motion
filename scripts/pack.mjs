import { copyFile, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const manifest = JSON.parse(await readFile("packages/frame/package.json", "utf8"));
// npm passes the CLI path to lifecycle scripts on Windows, macOS and Linux.
const output = execFileSync(
  process.execPath,
  [process.env.npm_execpath, "pack", "-w", manifest.name, "--json"],
  { encoding: "utf8" },
);
const reports = JSON.parse(output);
// npm 12 keys the report by workspace name. Earlier versions return a list.
const pack = reports[manifest.name] ?? reports[0] ?? reports;
const files = new Set(pack.files.map(({ path }) => path));
const required = [
  "package.json",
  "README.md",
  "README.ko.md",
  "GUIDE.md",
  "GUIDE.ko.md",
  "brand/srrr.svg",
  "brand/srrr-npm.svg",
  ...Object.values(manifest.exports).flatMap((entry) =>
    Object.values(entry).map((path) => path.slice(2)),
  ),
];
for (const path of required) {
  if (!files.has(path)) throw new Error("Missing from package: " + path);
}
for (const path of files) {
  if (!required.includes(path) && !/^dist\/[\w-]+\.(?:js|d\.ts)$/.test(path))
    throw new Error("Unexpected package entry: " + path);
}
const archive = manifest.name + ".tgz";
await copyFile(pack.filename, archive);
await copyFile(pack.filename, "apps/docs/public/" + archive);
await copyFile("packages/frame/brand/srrr.svg", "apps/docs/public/srrr.svg");
console.log(`${pack.filename} → ${archive} (${pack.size} bytes)`);
