"use client";

import Link from "./doc-link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Drawer, FrameClose, MotionFrame, ScrollArea, useFrame } from "srrr-motion";
import {
  ArrowUpRight,
  ChevronDown,
  CornerDownLeft,
  Search,
  Sun,
  Moon,
  Menu,
  Globe,
  X,
} from "lucide-react";
import { getPages, releaseVersion } from "./routes";
import { type Language, href, translate } from "./language";

function MenuLink({ href, ...props }: ComponentPropsWithoutRef<"a"> & { href: string }) {
  const router = useRouter();
  const { closeThen } = useFrame();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        closeThen(() => router.push(href));
      }}
    />
  );
}

function Sidebar({
  lang,
  path,
  mobile = false,
}: {
  lang: Language;
  path: string;
  mobile?: boolean;
}) {
  const Item = mobile ? MenuLink : Link;
  const t = translate(lang);
  const pages = getPages(lang);
  const groups = Array.from(new Set(pages.map((p) => p.group)));
  return (
    <nav className="sections" aria-label={t("Documentation", "문서 목차")}>
      {groups
        .filter((group) => group !== t("Examples", "예제"))
        .map((group) => (
          <div className="group" key={group}>
            <h2>{group}</h2>
            {pages
              .filter((page) => page.group === group)
              .map(({ slug, title, icon: Icon }) => (
                <Item
                  key={slug}
                  href={href(lang, slug)}
                  aria-current={path === "/" + slug ? "page" : undefined}
                >
                  <Icon size={17} />
                  {title}
                </Item>
              ))}
          </div>
        ))}
    </nav>
  );
}

function SearchContent({ lang }: { lang: Language }) {
  const pages = getPages(lang);
  const t = translate(lang);
  const { closeThen } = useFrame();
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const normalize = (text: string) => text.toLowerCase().replace(/\s/g, "");
  const results = pages.filter((page) =>
    normalize(page.title + page.slug + page.tags).includes(normalize(query)),
  );

  function choose(slug: string) {
    closeThen(() => router.push(href(lang, slug)));
  }
  return (
    <>
      <div className="search-input">
        <Search size={19} />
        <input
          aria-label={t("Search", "검색어")}
          placeholder={t("Search components and guides…", "컴포넌트 또는 가이드 검색…")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={(event) => {
            if (!results.length || event.nativeEvent.isComposing) return;
            if (event.key === "Enter") choose(results[index].slug);
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const next =
                (index + (event.key === "ArrowDown" ? 1 : -1) + results.length) %
                results.length;
              setIndex(next);
              list.current
                ?.querySelectorAll(".result")
                [next]?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        <FrameClose aria-label={t("Close search", "검색 닫기")}>
          <X size={17} />
        </FrameClose>
      </div>
      <ScrollArea
        viewportRef={list}
        className="results"
        label={t("Search results", "검색 결과")}
        style={{ minHeight: 56 }}
      >
        {results.map(({ slug, title, icon: Icon, group }, i) => (
          <button
            className="result"
            data-current={index === i}
            key={slug}
            onPointerMove={() => setIndex(i)}
            onClick={() => choose(slug)}
          >
            <Icon size={17} />
            {title}
            <span>{group}</span>
            {index === i && <CornerDownLeft size={14} />}
          </button>
        ))}
        {!results.length && (
          <p role="status">
            {t("No results. Try another keyword.", "일치하는 문서가 없습니다.")}
          </p>
        )}
      </ScrollArea>
    </>
  );
}

function DocSearch({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [open, setOpen] = useState(false);
  const label = t("Search docs", "문서 검색");
  useEffect(() => {
    function consumeShortcut() {
      const root = document.documentElement;
      if (!root.hasAttribute("data-search-request")) return;
      root.removeAttribute("data-search-request");
      if (open || !document.querySelector("dialog[open]")) setOpen(!open);
    }
    consumeShortcut();
    document.addEventListener("srrr:search", consumeShortcut);
    return () => document.removeEventListener("srrr:search", consumeShortcut);
  }, [open]);
  return (
    <MotionFrame
      label={label}
      open={open}
      onOpenChange={setOpen}
      initialFocus="input"
      from={{ y: -12, scale: 0.975, opacity: 0 }}
      theme={{
        surface: "var(--bg)",
        color: "var(--text)",
        width: "min(540px, 92vw)",
        radius: 18,
        border: "1px solid var(--line)",
        shadow: "0 16px 60px rgb(0 0 0 / 18%)",
      }}
      className="search-dialog"
      triggerProps={{ className: "search-button", "aria-keyshortcuts": "Control+k Meta+k" }}
      trigger={
        <>
          <Search size={17} />
          <span>{label}</span> <kbd aria-hidden="true">Ctrl K</kbd>
        </>
      }
    >
      <SearchContent lang={lang} />
    </MotionFrame>
  );
}

export function Navigation({ lang }: { lang: Language }) {
  const t = translate(lang);
  const path = usePathname().replace(/^\/ko(?=\/|$)/, "") || "/";
  const version = useRef<HTMLDetailsElement>(null);
  const isExample = path === "/playground" || path === "/examples";
  const isLab = path === "/motion-lab";
  const isApi = path === "/api" || path === "/use-frame" || path === "/core-api";
  const links = [
    { label: t("Docs", "문서"), href: "/", active: !isExample && !isApi && !isLab },
    { label: t("Playground", "플레이그라운드"), href: "/playground", active: isExample },
    { label: t("Motion lab", "모션 랩"), href: "/motion-lab", active: isLab },
    { label: t("API reference", "API 레퍼런스"), href: "/api", active: isApi },
  ];
  const topLinks = (Item: typeof Link | typeof MenuLink) =>
    links.map((link) => (
      <Item
        key={link.href}
        href={href(lang, link.href.slice(1))}
        aria-current={link.active ? "page" : undefined}
      >
        {link.label}
      </Item>
    ));
  useEffect(() => {
    const active = document.querySelector<HTMLElement>(".side [aria-current=page]");
    active?.scrollIntoView({ block: "nearest" });
  }, [path]);
  useEffect(() => {
    const root = document.documentElement;
    function onPointer(event: PointerEvent) {
      root.toggleAttribute("data-pointer", true);
      if (version.current && !version.current.contains(event.target as Node))
        version.current.open = false;
    }
    function onKey(event: KeyboardEvent) {
      if (!event.isComposing) root.removeAttribute("data-pointer");
    }
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey, true);
      root.removeAttribute("data-pointer");
    };
  }, []);
  function theme() {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("srrr-theme", root.dataset.theme);
    } catch {
      /* Storage is optional. */
    }
  }
  return (
    <>
      <header className="topbar">
        <div className="top-inner">
          <Drawer
            side="left"
            label={t("Navigation", "탐색 메뉴")}
            trigger={<Menu size={21} />}
            triggerProps={{
              className: "mobile-only icon",
              "aria-label": t("Open menu", "목차 열기"),
            }}
            theme={{
              width: 315,
              surface: "var(--bg)",
              color: "var(--text)",
              padding: 0,
              handleColor: "var(--muted)",
            }}
            handle={false}
            header={
              <div className="menu-top">
                <Wordmark />
                <FrameClose className="icon" aria-label={t("Close menu", "목차 닫기")}>
                  <X size={20} />
                </FrameClose>
              </div>
            }
          >
            <nav className="mobile-links" aria-label={t("Main navigation", "주 메뉴")}>
              {topLinks(MenuLink)}
            </nav>
            <Sidebar lang={lang} path={path} mobile />
          </Drawer>
          <Link href={href(lang)} className="brand" aria-label={t("srrr home", "srrr 홈")}>
            <Wordmark />
          </Link>
          <details
            ref={version}
            className="version"
            onKeyDown={(event) => {
              if (event.key === "Escape") event.currentTarget.open = false;
            }}
          >
            <summary>
              v{releaseVersion} <ChevronDown size={13} />
            </summary>
            <Link
              href={href(lang, "changelog")}
              onClick={() => {
                if (version.current) version.current.open = false;
              }}
            >
              {t("Changelog", "변경 내역")} <ArrowUpRight size={15} />
            </Link>
          </details>
          <nav className="top-links" aria-label={t("Main navigation", "주 메뉴")}>
            {topLinks(Link)}
          </nav>
          <div className="utilities">
            <DocSearch lang={lang} />
            <label className="language">
              <Globe size={16} />
              <span>{lang.toUpperCase()}</span>
              <ChevronDown size={13} />
              <select
                aria-label={t("Language", "언어 선택")}
                value={lang}
                onChange={(event) => {
                  const next = event.target.value === "ko" ? "ko" : "en";
                  window.location.assign(
                    href(next, path.slice(1)) + window.location.search + window.location.hash,
                  );
                }}
              >
                <option value="en" lang="en">
                  English
                </option>
                <option value="ko" lang="ko">
                  한국어
                </option>
              </select>
            </label>
            <span className="divider" />
            <button
              className="icon theme"
              onClick={theme}
              aria-label={t("Toggle theme", "테마 전환")}
              title={t("Toggle theme", "테마 전환")}
            >
              <Sun className="day" size={20} />
              <Moon className="night" size={19} />
            </button>
          </div>
        </div>
      </header>
      <aside className="side">
        <Sidebar lang={lang} path={path} />
      </aside>
    </>
  );
}

function Wordmark() {
  return (
    <svg className="wordmark" aria-hidden="true" viewBox="0 0 90 24" width="90" height="24">
      <use href="/srrr.svg#srrr" />
    </svg>
  );
}
