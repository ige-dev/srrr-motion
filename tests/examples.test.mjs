import { test } from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { advancedSamples, labSample } from "../apps/docs/app/motion-samples.ts";
import { widgetSamples } from "../apps/docs/app/widget-samples.ts";
import { feedbackSamples } from "../apps/docs/app/feedback-samples.ts";
import {
  transitionSamples,
  replySample,
  effectSample,
} from "../apps/docs/app/transition-samples.ts";
import { getSamples } from "../apps/docs/app/samples.ts";

import { designCode, initialDesign } from "../apps/docs/app/design.ts";

test("all TSX examples compile against the local package exports", () => {
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    noUncheckedSideEffectImports: true,
  };
  const host = ts.createCompilerHost(options);
  const read = host.readFile;
  const key = (path) => resolve(path).replaceAll("\\", "/");
  const files = new Map();
  for (const lang of ["en", "ko"]) {
    for (const [name, source] of Object.entries({
      ...getSamples(lang),
      ...widgetSamples(lang),
      ...feedbackSamples(lang),
      ...transitionSamples(lang),
      ...advancedSamples(lang),
    })) {
      files.set(key("tests/" + lang + "-" + name + ".tsx"), source);
    }
    for (const mode of ["auto", "expand", "resize", "none"]) {
      files.set(key(`tests/${lang}-keyboard-${mode}.tsx`), replySample(lang, mode));
    }
    for (const name of ["useFade", "useFadeUp", "useZoomUpDown"]) {
      files.set(key(`tests/${lang}-${name}.tsx`), effectSample(lang, name, 32));
    }
    for (const profile of ["ios", "android"]) {
      files.set(
        key("tests/" + lang + "-" + profile + ".tsx"),
        labSample(lang, {
          profile,
          projection: 140,
          stretch: 28,
          adjacent: profile === "android",
        }),
      );
    }
    for (const kind of ["BottomSheet", "Drawer", "Modal"]) {
      for (const handle of ["none", "inline", "overlay", "invisible", "custom"]) {
        for (const variant of kind === "BottomSheet"
          ? ["attached", "floating", "actions"]
          : ["attached", "floating"]) {
          files.set(
            key(`tests/${lang}-${kind}-${handle}-${variant}.tsx`),
            designCode(kind, { ...initialDesign, variant, handle }, lang),
          );
        }
      }
    }
  }
  for (const path of [
    "README.md",
    "README.ko.md",
    "packages/frame/README.md",
    "packages/frame/README.ko.md",
    "packages/frame/GUIDE.md",
    "packages/frame/GUIDE.ko.md",
  ]) {
    const markdown = readFileSync(path, "utf8");
    assert.doesNotMatch(markdown, /(?:from\s+["']|npm i (?:\.\/)?)srrr(?=["'./`\s])/, path);
    const snippets = markdown.matchAll(/```tsx\r?\n([\s\S]*?)```/g);
    for (const [i, match] of Array.from(snippets).entries()) {
      files.set(key(`${path}-${i}.tsx`), match[1]);
    }
  }
  for (const [path, source] of files) {
    assert.doesNotMatch(source, /from\s+["']srrr["'/]/, path);
  }
  host.readFile = (path) => files.get(key(path)) ?? read(path);
  const program = ts.createProgram([...files.keys()], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics, host));
});
