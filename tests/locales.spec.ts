import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { getPages } from "../apps/docs/app/routes";
import { href } from "../apps/docs/app/language";

test("every localized document has a server-rendered title, body and same-language links", async ({
  request,
}) => {
  for (const lang of ["en", "ko"] as const) {
    const pages = getPages(lang);
    expect(new Set(pages.map((p) => p.slug)).size).toBe(pages.length);
    for (const { slug, title } of pages) {
      const url = href(lang, slug);
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      const html = await response.text();
      expect(html, url).toContain('<meta name="application-name" content="srrr-motion"');
      if (!slug) {
        expect(html, url).toMatch(/<title>srrr-motion.*iOS.*Android.*<\/title>/);
      }
      expect(html, url).toContain('<html lang="' + lang + '"');
      const origin = "https://srrr-motion.vercel.app";
      expect(html, url).toContain('rel="canonical" href="' + origin + url + '"');
      for (const language of ["ko", "en"] as const) {
        expect(html.toLowerCase(), url).toContain(
          'hreflang="' + language + '" href="' + origin + href(language, slug) + '"',
        );
      }
      const article = html.match(/<main id="main">([\s\S]+?)<\/main>/)?.[1] ?? "";
      expect(article, url).toContain("<h1>" + (slug ? title : "srrr") + "</h1>");
      if (lang === "en")
        expect(article.replace(/<script[\s\S]*?<\/script>/g, ""), url).not.toMatch(/[가-힣]/);
      else expect(article, url).toMatch(/[가-힣]/);
      for (const [, link] of article.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
        if (link === "/srrr-motion.tgz") continue;
        expect(
          pages.some((p) => href(lang, p.slug) === link.split("#")[0]),
          url + " → " + link,
        ).toBeTruthy();
      }
    }
  }
});

test("documentation download is the same version-free local archive", async ({ request }) => {
  const download = await request.get("/srrr-motion.tgz");
  expect(download.status()).toBe(200);
  expect((await download.body()).equals(await readFile("srrr-motion.tgz"))).toBeTruthy();
});

test("both languages are listed once in the public sitemap", async ({ request }) => {
  const origin = "https://srrr-motion.vercel.app";
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + origin + "/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  const urls = Array.from(
    (await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => match[1],
  );
  const pages = getPages("en");
  expect(urls).toHaveLength(pages.length * 2);
  for (const { slug } of pages) {
    expect(urls).toContain(origin + href("en", slug));
    expect(urls).toContain(origin + href("ko", slug));
  }
});

test("long previous and next links wrap into usable rows on narrow phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 280, height: 640 });
  for (const url of [
    "/pull-to-refresh",
    "/ko/motion-frame",
    "/snap-motion",
    "/ko/pan-motion",
  ]) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const pager = page.locator(".pager");
    const links = pager.getByRole("link");
    await expect(links).toHaveCount(2);
    await pager.scrollIntoViewIfNeeded();
    const bounds = await links.evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          height: rect.height,
        };
      }),
    );
    for (const link of bounds) {
      expect(link.left, url).toBeGreaterThanOrEqual(0);
      expect(link.right, url).toBeLessThanOrEqual(280);
      expect(link.height, url).toBeGreaterThanOrEqual(44);
    }
    const [prev, next] = bounds;
    expect(prev.right <= next.left || prev.bottom <= next.top, url).toBeTruthy();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBe(280);
  }
});
