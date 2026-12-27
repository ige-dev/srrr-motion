import type { Metadata, Viewport } from "next";
import { pageMeta } from "./site-meta";
import "@fontsource-variable/inter";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { translate, type Language } from "./language";
import "./site.css";
import "./demo.css";
import "./studio.css";
import { Navigation } from "./navigation";

export function metadataFor(lang: Language): Metadata {
  const t = translate(lang);
  return {
    ...pageMeta(lang, ""),
    title: {
      default: t(
        "srrr-motion · iOS and Android gestures for React and Next.js",
        "srrr-motion · React와 Next.js용 iOS·Android 제스처와 애니메이션",
      ),
      template: "%s · srrr-motion",
    },
    description: t(
      "Build native-feeling bottom sheets, modals, drawers and swipe actions for the web. Try iOS and Android motion presets, touch gestures and spring animations in React and Next.js.",
      "React와 Next.js 웹에서 네이티브 앱처럼 움직이는 바텀시트, 모달, 드로어와 스와이프를 만드세요. iOS와 Android 모션 프리셋, 터치 제스처와 스프링 애니메이션을 예제로 확인하세요.",
    ),
    applicationName: "srrr-motion",
    keywords: [
      "srrr-motion",
      "React",
      "Next.js",
      "iOS",
      "Android",
      "TypeScript",
      "useHero",
      "useFadeUp",
      "useZoomUpDown",
      t("on-screen keyboard", "화면 키보드"),
      t("bottom sheet", "바텀시트"),
      t("modal", "모달"),
      t("drawer", "드로어"),
      t("spring animation", "스프링 애니메이션"),
      t("touch gestures", "터치 제스처"),
    ],
  };
}
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#288858",
};

// The server-rendered search button can appear before the client bundle arrives.
// Keep a single pending toggle for React. No typed text is buffered.
const boot = `
  try {
    if (localStorage.getItem("srrr-theme") === "dark") document.documentElement.dataset.theme = "dark";
  } catch {}
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.isComposing || !(event.metaKey || event.ctrlKey)) return;
    if (event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    if (event.repeat) return;
    document.documentElement.toggleAttribute("data-search-request");
    document.dispatchEvent(new Event("srrr:search"));
  });
`;

export function Shell({ lang, children }: { lang: Language; children: React.ReactNode }) {
  const t = translate(lang);
  return (
    <html lang={lang} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <a href="#main" className="skip">
          {t("Skip to content", "본문으로 이동")}
        </a>
        <Navigation lang={lang} />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
