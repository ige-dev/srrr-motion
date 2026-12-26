import type { MetadataRoute } from "next";
import { origin } from "./site-meta";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/srrr-motion.tgz"] },
    sitemap: origin + "/sitemap.xml",
  };
}
