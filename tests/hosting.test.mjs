import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");
const config = JSON.parse(read("vercel.json"));

test("the public site serves only the exported documentation", () => {
  assert.equal(config.framework, null);
  assert.equal(config.buildCommand, "npm run build:site");
  assert.equal(config.outputDirectory, "apps/docs/out");
  assert.ok(config.cleanUrls);
  assert.equal(config.rewrites, undefined);
  assert.equal(config.functions, undefined);
  assert.ok(read("apps/docs/app/doc-link.tsx").includes("prefetch={false}"));
  assert.ok(read("apps/docs/app/player.tsx").includes('preload="none"'));
});

test("immutable caching is reserved for hashed assets and the archive revalidates", () => {
  const headers = (source) =>
    Object.fromEntries(
      config.headers
        .find((rule) => rule.source === source)
        .headers.map(({ key, value }) => [key, value]),
    );
  const site = headers("/(.*)");
  assert.doesNotMatch(site["Cache-Control"], /immutable/);
  assert.match(site["Vercel-CDN-Cache-Control"], /max-age=86400/);
  assert.match(headers("/_next/static/(.*)")["Cache-Control"], /immutable/);
  const download = headers("/srrr-motion.tgz");
  for (const key of ["Cache-Control", "Vercel-CDN-Cache-Control"]) {
    assert.equal(download[key], "public, max-age=0, must-revalidate");
  }
  assert.equal(site["X-Content-Type-Options"], "nosniff");
  assert.equal(site["X-Frame-Options"], "DENY");
  for (const directive of [
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "connect-src 'self'",
  ]) {
    assert.ok(site["Content-Security-Policy"].includes(directive), directive);
  }
});
