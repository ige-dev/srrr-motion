import { readFile, writeFile } from "node:fs/promises";

// Keep GitHub's centered header in the repository. Use a Markdown heading
// and absolute links for package viewers outside the source tree.
const root = new URL("../", import.meta.url);
const pkg = new URL("packages/frame/", root);
const { name, homepage, repository } = JSON.parse(
  await readFile(new URL("package.json", pkg), "utf8"),
);
const repo = new URL(repository.url.replace(/^git\+/, "").replace(/\.git$/, ""));
const assets = `https://raw.githubusercontent.com${repo.pathname}/main`;
const logo = `${assets}/${repository.directory}/brand/srrr.svg`;
const preview = `${assets}/assets/interactions.png`;
const source = `${repo.origin}${repo.pathname}/blob/main/`;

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
  const heading = `# [<img src="${logo}" width="180" height="48" alt="${name}">](${home})`;
  const body = input
    .slice(bodyStart)
    .replaceAll("./assets/interactions.png", preview)
    .replaceAll("](./", `](${source}`);
  const output = [heading, links.join(" · "), body].join("\n\n");
  await writeFile(new URL(filename, pkg), output);
}
