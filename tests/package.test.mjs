import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");
const pkg = JSON.parse(read("packages/frame/package.json"));
const repository = "https://github.com/ige-dev/srrr-motion";
const docsOrigin = "https://srrr-motion.vercel.app";

test("only the library workspace is publishable and its public entry points exist", () => {
  assert.ok(JSON.parse(read("package.json")).private);
  const docs = JSON.parse(read("apps/docs/package.json"));
  assert.ok(docs.private);
  assert.equal(pkg.name, "srrr-motion");
  assert.equal(docs.dependencies[pkg.name], pkg.version);
  assert.equal(pkg.license, "UNLICENSED");
  assert.ok(!pkg.private);
  assert.equal(pkg.publishConfig.access, "public");
  assert.ok(pkg.files.includes("README.md"));
  assert.equal(pkg.repository.url, "git+" + repository + ".git");
  assert.equal(pkg.repository.directory, "packages/frame");
  assert.equal(pkg.homepage, docsOrigin + "/");
  assert.equal(pkg.bugs.url, repository + "/issues");
  for (const entry of Object.values(pkg.exports)) {
    for (const target of Object.values(entry))
      assert.ok(existsSync("packages/frame/" + target), target);
  }
});

test("provider entry points and legacy documentation links agree", () => {
  for (const extension of ["js", "d.ts"]) {
    const entry = read("packages/frame/dist/index." + extension);
    assert.match(entry, /SrrrMotionProvider/);
    assert.ok(existsSync("packages/frame/dist/SrrrMotionProvider." + extension));
  }
  const types = read("packages/frame/dist/index.d.ts");
  assert.match(types, /SrrrMotionProviderProps/);
  const { redirects } = JSON.parse(read("vercel.json"));
  for (const prefix of ["", "/ko"]) {
    const route = redirects.find((item) => item.source === prefix + "/feedback-provider");
    assert.equal(route?.destination, prefix + "/srrr-motion-provider");
    assert.equal(route.permanent, true);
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
  assert.ok(preview.includes(pkg.homepage));
  assert.ok(existsSync("assets/github-preview.png"));
});

test("GitHub and npm READMEs link to live documentation in the reader's language", () => {
  for (const lang of ["en", "ko"]) {
    const file = lang === "ko" ? "README.ko.md" : "README.md";
    const home = lang === "ko" ? docsOrigin + "/ko" : docsOrigin + "/";
    const base = lang === "ko" ? home : docsOrigin;
    for (const path of [file, "packages/frame/" + file]) {
      const content = read(path);
      const intro = content.split("\n## ")[0];
      if (path.startsWith("packages/")) {
        assert.ok(intro.startsWith("# "), path);
        assert.ok(
          intro.includes(`[${lang === "ko" ? "공식 문서" : "Documentation"}](${home})`),
          path,
        );
        assert.ok(!intro.includes("<h1"), path);
      } else {
        assert.ok(intro.includes(`href="${home}"`), path);
      }
      assert.ok(intro.includes(`](${home})`), path);
      assert.ok(intro.includes(`](${base}/playground)`), path);
      for (const route of [
        "api",
        "styling",
        "examples",
        "keyboard#device",
        "hero",
        "fade-zoom",
        "srrr-motion-provider#options",
        "srrr-motion-provider#calls",
        "srrr-motion-provider#theme",
        "toast",
        "snackbar",
        "confirm",
        "dialog",
        "time-picker",
      ]) {
        assert.ok(content.includes(base + "/" + route), path + " → " + route);
      }
    }
  }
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
    assert.ok(local.includes("brand/srrr.svg"));
    assert.ok(
      published.includes(
        `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/brand/srrr-npm.svg`,
      ),
    );
    assert.ok(published.includes(repository + "/blob/main/"));
    assert.deepEqual(
      published.match(/^## .+$/gm),
      local.match(/^## .+$/gm),
      "All README sections must be included on npm",
    );
  }
});

test("the npm logo keeps its contrast independent of the operating system", () => {
  const logo = "brand/srrr-npm.svg";
  assert.ok(pkg.files.includes(logo));
  const image = read("packages/frame/" + logo);
  assert.doesNotMatch(image, /currentColor|prefers-color-scheme|<style>/i);
  assert.match(image, /<rect [^>]*fill="#fff"/);
  assert.match(image, /stroke="#14241c"/);
  assert.deepEqual(
    image.match(/<path[^>]+>/g),
    read("packages/frame/brand/srrr.svg").match(/<path[^>]+>/g),
  );
});
