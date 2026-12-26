import { createRequire } from "node:module";
import { build } from "esbuild";

const resolve = createRequire(import.meta.url).resolve;

// Resolve bare imports in this workspace even when an ancestor has a Yarn manifest.
export async function browserBundle(contents: string, mode: "development" | "production") {
  const { outputFiles } = await build({
    stdin: { contents, loader: "tsx", resolveDir: process.cwd() },
    bundle: true,
    write: false,
    platform: "browser",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": JSON.stringify(mode) },
    plugins: [
      {
        name: "workspace",
        setup(ctx) {
          ctx.onResolve({ filter: /^[a-z@]/ }, ({ path }) => ({ path: resolve(path) }));
        },
      },
    ],
  });
  return outputFiles[0].text;
}
