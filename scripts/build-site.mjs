import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const npm = process.env.npm_execpath;
if (!npm) throw new Error("Use npm run build:site.");
execFileSync(process.execPath, [npm, "run", "build"], {
  env: { ...process.env, SRRR_STATIC_DOCS: "1", NEXT_TELEMETRY_DISABLED: "1" },
  stdio: "inherit",
});

// The App Router inlines a different set of boot scripts for each page.
// Authorize only those exact bytes, without a request-time server or nonce.
function protectPage(html) {
  const scripts = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
  const hashes = new Set();
  for (const [, attributes, body] of scripts) {
    if (/\bsrc\s*=/i.test(attributes) || !body) continue;
    const digest = createHash("sha256").update(body.replace(/\r\n?/g, "\n")).digest("base64");
    hashes.add("'sha256-" + digest + "'");
  }
  if (!hashes.size || !html.includes("<head>")) throw new Error("Unexpected exported HTML.");
  const policy = [
    "default-src 'none'",
    "script-src 'self' " + [...hashes].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
  // Keep the character encoding declaration within the first 1,024 bytes.
  return html.replace(
    /<head>(?:<meta charset="utf-8"\s*\/?>)?/i,
    (start) => start + '<meta http-equiv="Content-Security-Policy" content="' + policy + '">',
  );
}

const output = "apps/docs/out";
await copyFile("assets/github-preview.png", join(output, "srrr-motion.png"));
const files = await readdir(output, { recursive: true });
let pages = 0;
for (const name of files) {
  if (/\.(map|pem|key)$|(^|[\\/])\.(npmrc|env)/.test(name)) {
    throw new Error("Private build file in site output " + name);
  }
  if (name.endsWith(".tgz") && name !== "srrr-motion.tgz") {
    throw new Error("Unexpected package archive in site output " + name);
  }
  if (!name.endsWith(".html")) continue;
  const file = join(output, name);
  const html = await readFile(file, "utf8");
  await writeFile(file, protectPage(html));
  pages++;
}
console.log("Protected " + pages + " exported HTML files.");
