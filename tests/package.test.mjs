import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");
const pkg = JSON.parse(read("packages/frame/package.json"));
const repository = "https://github.com/ige-dev/srrr-motion";

test("only the library workspace is publishable and its public entry points exist", () => {
  assert.ok(JSON.parse(read("package.json")).private);
  const docs = JSON.parse(read("apps/docs/package.json"));
  assert.ok(docs.private);
  assert.equal(pkg.name, "srrr-motion");
  assert.equal(docs.dependencies[pkg.name], pkg.version);
  assert.equal(pkg.license, "UNLICENSED");
  assert.ok(!pkg.private);
  assert.equal(pkg.publishConfig.access, "public");
  assert.equal(pkg.repository.url, "git+" + repository + ".git");
  assert.equal(pkg.repository.directory, "packages/frame");
  assert.equal(pkg.homepage, repository + "#readme");
  assert.equal(pkg.bugs.url, repository + "/issues");
  for (const entry of Object.values(pkg.exports)) {
    for (const target of Object.values(entry))
      assert.ok(existsSync("packages/frame/" + target), target);
  }
});

test("discovery metadata describes mobile interactions on the web", () => {
  assert.equal(new Set(pkg.keywords).size, pkg.keywords.length);
  const preview = execFileSync(process.execPath, ["scripts/github-preview.mjs"], {
    encoding: "utf8",
  });
  const topics = preview.split("Topics\n")[1].split("\n")[0].split(" ");
  assert.ok(topics.length <= 20);
  for (const word of [
    "react",
    "nextjs",
    "ios",
    "android",
    "animation",
    "gestures",
    "bottom-sheet",
    "shared-element-transition",
  ]) {
    assert.ok(pkg.keywords.includes(word), word);
    assert.ok(topics.includes(word), word);
  }
  assert.ok(pkg.keywords.includes("virtual-keyboard"));
  assert.ok(preview.includes(pkg.description));
  assert.ok(existsSync("assets/github-preview.png"));
});

test("both languages use local images on GitHub and absolute URLs on npm", () => {
  for (const file of ["README.md", "README.ko.md"]) {
    const local = read(file);
    const published = read("packages/frame/" + file);
    for (const match of local.matchAll(/(?:src="|href="|\]\()(\.\/[^")]+)/g))
      assert.ok(existsSync(match[1]), match[1]);
    for (const source of [local, published]) {
      assert.match(source, /npm i srrr-motion\r?\n/);
      assert.match(source, /from "srrr-motion"/);
      assert.match(source, /from "srrr-motion\/motion"/);
      assert.ok(source.includes("srrr-motion/core"));
      assert.ok(source.includes('alt="srrr-motion"'));
    }
    assert.doesNotMatch(published, /(?:src="|href="|\]\()\.\//);
    assert.ok(published.includes(pkg.name + "@" + pkg.version + "/brand/srrr.svg"));
    assert.ok(published.includes(repository + "/blob/main/"));
  }
});
