import type { MetadataRoute } from "next";
import { getPages } from "./routes";
import { localizedUrls } from "./site-meta";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return getPages("en").flatMap(({ slug }) => {
    const languages = localizedUrls(slug);
    return [languages.en, languages.ko].map((url) => ({ url, alternates: { languages } }));
  });
}
