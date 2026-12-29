"use client";

import { useEffect, useState } from "react";
import { AudioLines, Check, CodeXml, Eye, Palette, RotateCcw, X } from "lucide-react";
import { BottomSheet, Drawer, FrameClose, Modal } from "srrr-motion";
import { translate, type Language } from "./language";
import { Range, tabs, type Kind } from "./controls";
import {
  initialDesign,
  palettes,
  designTheme,
  handleSettings,
  designCode,
  type Design,
  type Colors,
} from "./design";
import { Code } from "./code";

type PreviewProps = {
  lang: Language;
  kind: Kind;
  design: Design;
  open: boolean;
  setOpen: (open: boolean) => void;
};

function Preview({ lang, kind, design, open, setOpen }: PreviewProps) {
  const t = translate(lang);
  const [mode, setMode] = useState(0);
  const [draft, setDraft] = useState(0);
  const options = [
    t("Original mix", "오리지널 믹스"),
    t("Studio", "스튜디오"),
    t("Night mode", "야간 모드"),
  ];
  const theme = designTheme(kind, design);
  const handle = handleSettings(design);
  const common = {
    theme,
    open,
    scope: "container" as const,
    inset: design.inset,
    onOpenChange(next: boolean) {
      setOpen(next);
    },
    label: t("Listening mode", "감상 모드"),
  };
  const handleLabel = t("Close", "닫기");
  const isActions = kind === "BottomSheet" && design.variant === "actions";
  const variant = design.variant === "actions" ? "floating" : design.variant;
  const card = {
    ...common,
    variant,
    className: "listen-card",
    header: (
      <>
        <div className="listen-title">
          <span>
            <AudioLines size={24} />
          </span>
          <FrameClose aria-label={handleLabel}>
            <X size={18} />
          </FrameClose>
        </div>
        <h2>{common.label}</h2>
        <p>Violet Horizon · srrr Studio</p>
      </>
    ),
    children: (
      <div className="listen-options">
        {options.map((value, i) => (
          <button key={value} aria-pressed={draft === i} onClick={() => setDraft(i)}>
            {value}
            <span>{draft === i && <Check size={14} />}</span>
          </button>
        ))}
      </div>
    ),
    footer: (
      <div className="listen-actions">
        <FrameClose>{t("Cancel", "취소")}</FrameClose>
        <FrameClose onClick={() => setMode(draft)}>{t("Apply", "적용")}</FrameClose>
      </div>
    ),
  } as const;
  return (
    <div className="studio-scene">
      {!open && (
        <button
          className="open-demo"
          onClick={() => {
            setDraft(mode);
            setOpen(true);
          }}
        >
          {t("Open preview", "미리보기 열기")}
        </button>
      )}
      {isActions ? (
        <BottomSheet
          {...common}
          label={t("Track actions", "곡 메뉴")}
          variant="actions"
          handle={handle}
          handleLabel={handleLabel}
          footer={<FrameClose>{t("Cancel", "취소")}</FrameClose>}
        >
          <FrameClose>{t("Play next", "다음에 재생")}</FrameClose>
          <FrameClose>{t("Add to queue", "대기열에 추가")}</FrameClose>
          <FrameClose>{t("View album", "앨범 보기")}</FrameClose>
        </BottomSheet>
      ) : kind === "BottomSheet" ? (
        <BottomSheet {...card} handle={handle} handleLabel={handleLabel} />
      ) : kind === "Modal" ? (
        <Modal {...card} />
      ) : (
        <Drawer {...card} handle={handle} handleLabel={handleLabel} />
      )}
    </div>
  );
}

export function Studio({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [design, setDesign] = useState(initialDesign);
  const [kind, setKind] = useState<Kind>("BottomSheet");
  const [open, setOpen] = useState(true);
  const [code, setCode] = useState(false);
  const { handle, variant, size, colors, radius, inset } = design;

  function change(update: Partial<Design>) {
    setDesign((prev) => ({ ...prev, ...update }));
    setOpen(true);
  }
  function selectKind(kind: Kind) {
    setKind(kind);
    setOpen(true);
    setDesign((prev) => {
      if (kind === "Drawer" && prev.handle === "overlay")
        return {
          ...prev,
          handle: "inline",
          variant: prev.variant === "actions" ? "floating" : prev.variant,
        };
      if (kind !== "BottomSheet" && prev.variant === "actions")
        return { ...prev, variant: "floating" };
      return prev;
    });
  }
  useEffect(() => {
    function syncTab() {
      const tab = tabs.find((item) => item.kind === window.location.hash.slice(1));
      if (tab) selectKind(tab.kind);
    }
    syncTab();
    window.addEventListener("hashchange", syncTab);
    return () => window.removeEventListener("hashchange", syncTab);
  }, []);
  function layout(next: Design["variant"]) {
    if (next === "actions") change({ variant: next, inset: 10, radius: 18, handle: "none" });
    if (next === "attached")
      change({ variant: next, inset: 0, radius: 22, handle: "inline" });
    if (next === "floating") change({ variant: next, inset: 16, radius: 28, handle: "none" });
  }
  const colorsText: Record<keyof Colors, string> = {
    surface: t("Surface", "표면"),
    color: t("Text", "문자"),
    accent: t("Accent", "강조"),
    handleColor: t("Indicator", "손잡이"),
    backdrop: t("Backdrop", "배경"),
  };
  const themes = [
    t("Iris", "아이리스"),
    t("Midnight", "미드나이트"),
    t("Mint", "민트"),
    t("Apricot", "살구"),
  ];
  return (
    <section className="playground studio" aria-label={t("Style preview", "디자인 미리보기")}>
      <div className="toolbar">
        <div className="modes">
          {tabs.map((tab) => (
            <button
              key={tab.kind}
              id={tab.kind}
              aria-pressed={kind === tab.kind}
              onClick={() => {
                selectKind(tab.kind);
                window.history.replaceState(null, "", "#" + tab.kind);
              }}
            >
              <tab.icon size={17} />
              {tab.label}
            </button>
          ))}
        </div>
        <div className="tools">
          <button
            className="code-switch"
            onClick={() => setCode(!code)}
            aria-label={code ? t("Preview", "미리보기") : t("View code", "코드 보기")}
          >
            {code ? <Eye size={17} /> : <CodeXml size={17} />}
            <span>{code ? t("Preview", "미리보기") : t("Code", "코드")}</span>
          </button>
        </div>
      </div>
      <div className="workspace">
        {code ? (
          <Code name="Example.tsx" source={designCode(kind, design, lang)} />
        ) : (
          <Preview lang={lang} kind={kind} open={open} setOpen={setOpen} design={design} />
        )}
        <div className="settings">
          <div className="setting-heading">
            <Palette size={17} />
            <strong>{t("Appearance", "디자인 설정")}</strong>
            <button
              className="icon"
              aria-label={t("Reset appearance", "디자인 초기화")}
              onClick={() => change(initialDesign)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <div>
            <div className="setting-label">{t("Layout", "형태")}</div>
            <div className="segmented">
              <button
                aria-pressed={variant === "attached"}
                onClick={() => layout("attached")}
              >
                {t("Attached", "밀착")}
              </button>
              <button
                aria-pressed={variant === "floating"}
                onClick={() => layout("floating")}
              >
                {t("Floating", "플로팅")}
              </button>
              {kind === "BottomSheet" && (
                <button
                  aria-pressed={variant === "actions"}
                  onClick={() => layout("actions")}
                >
                  {t("Actions", "액션")}
                </button>
              )}
            </div>
          </div>
          <div className="theme-options">
            <span>{t("Palette", "팔레트")}</span>
            {palettes.map((palette, i) => (
              <button
                key={palette.surface}
                aria-label={themes[i]}
                title={themes[i]}
                aria-pressed={palette === colors}
                style={{
                  background:
                    "linear-gradient(135deg, " +
                    palette.surface +
                    " 50%, " +
                    palette.accent +
                    " 50%)",
                }}
                onClick={() => change({ colors: palette })}
              />
            ))}
          </div>
          <div className="color-options">
            {(Object.keys(colorsText) as Array<keyof Colors>)
              .filter((key) => kind !== "Modal" || key !== "handleColor")
              .map((key) => (
                <label key={key}>
                  <input
                    type="color"
                    value={colors[key]}
                    aria-label={colorsText[key]}
                    onChange={(e) => change({ colors: { ...colors, [key]: e.target.value } })}
                  />
                  {colorsText[key]}
                </label>
              ))}
          </div>
          {kind !== "Modal" && (
            <label className="handle-select">
              {t("Handle", "손잡이")}
              <select
                value={handle}
                onChange={(e) => change({ handle: e.target.value as Design["handle"] })}
              >
                <option value="none">{t("None", "제거")}</option>
                <option value="inline">
                  {kind === "Drawer" ? t("Edge", "측면") : t("Inline", "영역 포함")}
                </option>
                {kind === "BottomSheet" && (
                  <option value="overlay">{t("Overlay", "겹쳐 놓기")}</option>
                )}
                <option value="invisible">{t("Drag area only", "드래그 영역만")}</option>
                <option value="custom">{t("Custom dots", "사용자 지정 점")}</option>
              </select>
            </label>
          )}
          <Range
            name={t("Corner radius", "모서리 반경")}
            min={0}
            max={42}
            value={radius}
            onChange={(radius) => change({ radius })}
          />
          {variant !== "attached" && (
            <Range
              name={t("Inset", "바깥 여백")}
              min={0}
              max={36}
              value={inset}
              onChange={(inset) => change({ inset })}
            />
          )}
          {kind !== "Modal" && handle !== "none" && (
            <Range
              name={t("Drag area", "드래그 영역")}
              min={20}
              max={56}
              value={size}
              onChange={(size) => change({ size })}
            />
          )}
          {kind !== "Modal" && (handle === "inline" || handle === "overlay") && (
            <>
              <Range
                name={t("Bar length", "막대 길이")}
                min={20}
                max={72}
                value={design.handleLength}
                onChange={(handleLength) => change({ handleLength })}
              />
              <Range
                name={t("Bar thickness", "막대 두께")}
                min={2}
                max={10}
                value={design.handleThickness}
                onChange={(handleThickness) => change({ handleThickness })}
              />
            </>
          )}
          {variant === "actions" && (
            <Range
              name={t("Action gap", "버튼 그룹 간격")}
              min={0}
              max={28}
              value={design.actionGap}
              onChange={(actionGap) => change({ actionGap })}
            />
          )}
        </div>
      </div>
    </section>
  );
}
