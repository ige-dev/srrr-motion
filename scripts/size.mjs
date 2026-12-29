import { fileURLToPath } from "node:url";
import { basename } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const entries = [
  ["All exports", "*", "index"],
  ["BottomSheet + FrameClose", "{BottomSheet,FrameClose}", "index"],
  ["MotionFrame + FrameClose", "{MotionFrame,FrameClose}", "index"],
  ["ScrollArea", "{ScrollArea}", "index"],
  ["ReorderList", "{ReorderList}", "index"],
  ["SwipeActions", "{SwipeActions}", "index"],
  ["SegmentedControl", "{SegmentedControl}", "index"],
  ["Toast", "{Toast}", "index"],
  ["Snackbar", "{Snackbar}", "index"],
  ["Confirm", "{Confirm}", "index"],
  ["Dialog", "{Dialog}", "index"],
  ["TimeWheel", "{TimeWheel}", "index"],
  ["TimePicker", "{TimePicker}", "index"],
  ["SrrrMotionProvider + useFeedback", "{SrrrMotionProvider,useFeedback}", "index"],
  ["playFeedback", "{playFeedback}", "index"],
  ["playFeedbackSound", "{playFeedbackSound}", "index"],
  ["createTimeSlots + nearestTime", "{createTimeSlots,nearestTime}", "core"],
  ["PullToRefresh", "{PullToRefresh}", "index"],
  ["useReorder", "{useReorder}", "native"],
  ["usePullToRefresh", "{usePullToRefresh}", "native"],
  ["useMotionFrame", "{useMotionFrame}", "native"],
  ["useNativeMotion", "{useNativeMotion}", "native"],
  ["useHero", "{useHero}", "native"],
  ["useFade", "{useFade}", "native"],
  ["useFadeUp", "{useFadeUp}", "native"],
  ["useZoomUpDown", "{useZoomUpDown}", "native"],
  ["usePanMotion", "{usePanMotion}", "native"],
  ["useSnapMotion", "{useSnapMotion}", "native"],
  ["motionPresets + springFromResponse", "{motionPresets,springFromResponse}", "index"],
  ["srrr-motion/core", "*", "core"],
  ["createSpring", "{createSpring}", "core"],
  ["heroStyle", "{heroStyle}", "core"],
  ["resolveKeyboardViewport", "{resolveKeyboardViewport}", "core"],
  ["moveItem", "{moveItem}", "core"],
];

// Separate initial ESM from chunks reached only through import(). Keep
// React external and resolve npm dependencies even under an ancestor Yarn tree.
async function measure(names, entry, withMotion) {
  const { outputFiles, metafile } = await build({
    stdin: {
      contents: `export ${names} from "./packages/frame/dist/${entry}.js";`,
      resolveDir: process.cwd(),
    },
    write: false,
    minify: true,
    bundle: true,
    splitting: true,
    metafile: true,
    outdir: "bundle",
    format: "esm",
    platform: "browser",
    plugins: [
      {
        name: "npm-peers",
        setup(ctx) {
          ctx.onResolve({ filter: /^[a-z@]/ }, ({ path }) => {
            if (
              /^react(-dom)?(\/|$)/.test(path) ||
              (!withMotion && /^motion(\/|$)/.test(path))
            )
              return { path, external: true };
            return { path: fileURLToPath(import.meta.resolve(path)) };
          });
        },
      },
    ],
  });
  const root = Object.keys(metafile.outputs).find(
    (file) => metafile.outputs[file].entryPoint === "<stdin>",
  );
  if (!root) throw new Error("Cannot find initial bundle.");
  function chunks(includeLazy) {
    const files = new Set();
    function visit(file) {
      if (files.has(file)) return;
      files.add(file);
      for (const child of metafile.outputs[file].imports) {
        if (!child.external && (includeLazy || child.kind !== "dynamic-import"))
          visit(child.path);
      }
    }
    visit(root);
    return new Set([...files].map((file) => basename(file)));
  }
  const first = chunks(false);
  const emitted = chunks(true);
  const sizes = { bytes: 0, gzip: 0, lazyGzip: 0 };
  for (const file of outputFiles) {
    if (!emitted.has(basename(file.path))) continue;
    const gzip = gzipSync(file.contents).length;
    if (first.has(basename(file.path))) {
      if (file.text.includes("simplebar-dragging"))
        throw new Error("SimpleBar must stay lazy.");
      if (entry !== "index" && file.text.includes("[data-vf-layer]::backdrop"))
        throw new Error("Unexpected panel CSS in " + entry);
      sizes.bytes += file.contents.length;
      sizes.gzip += gzip;
    } else sizes.lazyGzip += gzip;
  }
  return sizes;
}

console.log(
  "Minified ESM in bytes. React/DOM external. Lazy gzip counts optional scrollbar chunks separately.",
);
for (const [label, names, entry] of entries) {
  const libraryOnly = await measure(names, entry, false);
  const withMotion = await measure(names, entry, true);
  if (entry !== "index" && withMotion.lazyGzip)
    throw new Error("Unexpected lazy dependency in " + label);
  console.log(label, JSON.stringify({ libraryOnly, withMotion }));
}
