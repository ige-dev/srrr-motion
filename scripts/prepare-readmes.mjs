import { readFile, writeFile } from "node:fs/promises";

// Keep GitHub's centered header in the repository. Use a Markdown heading
// and absolute links for package viewers outside the source tree.
const root = new URL("../", import.meta.url);
const pkg = new URL("packages/frame/", root);
const { name, version, homepage, repository } = JSON.parse(
  await readFile(new URL("package.json", pkg), "utf8"),
);
const repo = new URL(repository.url.replace(/^git\+/, "").replace(/\.git$/, ""));
const assets = `https://raw.githubusercontent.com${repo.pathname}/main`;
const logo = `https://cdn.jsdelivr.net/npm/${name}@${version}/brand/srrr-npm.svg`;
const preview = `${assets}/assets/interactions.png`;
const source = `${repo.origin}${repo.pathname}/blob/main/`;

// npm can render a white page while the OS prefers dark mode. Reuse the
// original paths, but keep the wordmark and its background together.
const brand = await readFile(new URL("brand/srrr.svg", pkg), "utf8");
const npmBrand = brand
  .replace('viewBox="0 0 90 24"', 'viewBox="-5 -3 100 30"')
  .replace(
    /<style>.*?<\/style>/s,
    '<rect x="-5" y="-3" width="100" height="30" rx="5" fill="#fff"/>',
  )
  .replace('stroke="currentColor"', 'stroke="#14241c"');
if (!npmBrand.includes("<rect ") || /currentColor|<style>/.test(npmBrand))
  throw new Error("Check the npm wordmark against the current logo");
await writeFile(new URL("brand/srrr-npm.svg", pkg), npmBrand);

for (const filename of ["README.md", "README.ko.md"]) {
  const input = await readFile(new URL(filename, root), "utf8");
  const bodyStart = input.indexOf(`**${name}**`);
  if (bodyStart < 0) throw new Error(`Missing introduction in ${filename}`);

  const ko = filename === "README.ko.md";
  const home = ko ? new URL("ko", homepage).href : homepage;
  const base = home.replace(/\/$/, "");
  const links = [
    `[${ko ? "공식 문서" : "Documentation"}](${home})`,
    `[${ko ? "플레이그라운드" : "Playground"}](${base}/playground)`,
    `[${ko ? "API 레퍼런스" : "API reference"}](${base}/api)`,
    ko ? `[English](${source}README.md)` : `[한국어](${source}README.ko.md)`,
    `[${ko ? "이슈" : "Issues"}](${repo.href}/issues)`,
  ];
  const heading = `# [<img src="${logo}" width="200" height="60" alt="${name}">](${home})`;
  const body = input
    .slice(bodyStart)
    .replaceAll("./assets/interactions.png", preview)
    .replaceAll("](./", `](${source}`);
  const output = [heading, links.join(" · "), body].join("\n\n");
  await writeFile(new URL(filename, pkg), output);
}
