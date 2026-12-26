import { readFile, writeFile } from "node:fs/promises";

// Keep relative links in the repository. npm renders its README outside the
// source tree, so point links at the public repository and the packaged logo.
const root = new URL("../", import.meta.url);
const pkg = new URL("packages/frame/", root);
const { name, version, repository } = JSON.parse(
  await readFile(new URL("package.json", pkg), "utf8"),
);
const repo = new URL(repository.url.replace(/^git\+/, "").replace(/\.git$/, ""));
const logo = `https://cdn.jsdelivr.net/npm/${name}@${version}/brand/srrr.svg`;
const preview = `https://raw.githubusercontent.com${repo.pathname}/main/assets/interactions.png`;

for (const filename of ["README.md", "README.ko.md"]) {
  const input = await readFile(new URL(filename, root), "utf8");
  const output = input
    .replaceAll("./packages/frame/brand/srrr.svg", logo)
    .replaceAll("./assets/interactions.png", preview)
    .replaceAll('href="./', `href="${repo.origin}${repo.pathname}/blob/main/`)
    .replaceAll("](./", `](${repo.origin}${repo.pathname}/blob/main/`);
  await writeFile(new URL(filename, pkg), output);
}
