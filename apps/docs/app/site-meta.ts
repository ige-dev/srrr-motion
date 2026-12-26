import type { Metadata } from "next";
import { href, type Language } from "./language";

export const origin = "https://srrr-motion.vercel.app";

export function localizedUrls(slug: string) {
  const en = origin + href("en", slug);
  return { en, ko: origin + href("ko", slug), "x-default": en };
}

export function pageMeta(lang: Language, slug: string): Metadata {
  const languages = localizedUrls(slug);
  const url = languages[lang];
  const image = {
    url: origin + "/srrr-motion.png",
    width: 1280,
    height: 640,
    alt:
      lang === "ko"
        ? "srrr-motion의 바텀시트와 모션 예제"
        : "srrr-motion sheets and gestures",
  };
  return {
    alternates: { canonical: url, languages },
    openGraph: {
      url,
      siteName: "srrr-motion",
      locale: lang === "ko" ? "ko_KR" : "en_US",
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}
