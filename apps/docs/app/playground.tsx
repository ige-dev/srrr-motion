"use client";

import { useRef, useState } from "react";
import {
  CodeXml,
  Eye,
  Maximize,
  Minimize,
  RotateCcw,
  SlidersHorizontal,
  Palette,
} from "lucide-react";
import { BottomSheet, Drawer, Modal } from "srrr-motion";
import Link from "./doc-link";
import { href, translate, type Language } from "./language";
import { Code } from "./code";
import { Player, PlayerSettings, SaveTrack } from "./player";

import { tabs, Range, type Kind } from "./controls";
const heights = [0.25, 0.5, 0.9] as const;
const defaults = {
  stiffness: 380,
  damping: 36,
  draggable: true,
  backdrop: true,
  snap: 1,
  left: false,
};
type Settings = typeof defaults;

function snippet(kind: Kind, settings: Settings, lang: Language) {
  const t = translate(lang);
  const { stiffness, damping, draggable, backdrop, snap, left } = settings;
  const specific =
    kind === "BottomSheet"
      ? `      snapPoints={[0.25, 0.5, 0.9]}\n      defaultSnapIndex={${snap}}\n`
      : kind === "Drawer"
        ? `      side="${left ? "left" : "right"}"\n`
        : "";
  const drag = kind === "Modal" ? "" : `      draggable={${draggable}}\n`;
  return `import { ${kind}, FrameClose } from "srrr-motion";

export default function Example() {
  return (
    <${kind}
      label="${t("Track info", "음악 정보")}"
      trigger="${t("Open " + kind, kind + " 열기")}"
${specific}${drag}      closeOnBackdrop={${backdrop}}
      spring={{ stiffness: ${stiffness}, damping: ${damping} }}
    >
      <h2>Violet Horizon</h2>
      <p>srrr Studio</p>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </${kind}>
  );
}`;
}

function Toggle({
  name,
  value,
  onChange,
}: {
  name: string;
  value: boolean;
  onChange: () => void;
}) {
  return (
    <button className="toggle" role="switch" aria-checked={value} onClick={onChange}>
      {name}
      <span />
    </button>
  );
}

export function Playground({
  initial = "BottomSheet",
  lang,
}: {
  initial?: Kind;
  lang: Language;
}) {
  const t = translate(lang);
  const [kind, setKind] = useState<Kind>(initial);
  const [settings, setSettings] = useState(defaults);
  const [showCode, setShowCode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(true);
  const [saved, setSaved] = useState(false);
  const [revision, setRevision] = useState(0);
  const outer = useRef<HTMLDialogElement>(null);
  const { snap, stiffness, damping, draggable, backdrop, left } = settings;
  const label = tabs.find((tab) => tab.kind === kind)!.label;

  function update(next: Partial<Settings>) {
    setSettings((prev) => ({ ...prev, ...next }));
  }
  function changeTab(next: Kind) {
    setKind(next);
    setOpen(true);
  }
  function reset() {
    setSettings(defaults);
    setRevision((n) => n + 1);
    setOpen(true);
    setSaved(false);
  }
  function toggleSize() {
    if (expanded) outer.current?.close();
    else {
      setExpanded(true);
      outer.current?.showModal();
    }
  }

  const common = {
    scope: "container" as const,
    open,
    onOpenChange: setOpen,
    spring: { stiffness, damping },
    closeOnBackdrop: backdrop,
  };
  const widget = (
    <section aria-label={t("Component preview", "컴포넌트 미리보기")} className="playground">
      <div className="toolbar">
        <div className="modes">
          {tabs.map(({ kind: tab, label, icon: Icon }) => (
            <button key={tab} onClick={() => changeTab(tab)} aria-pressed={kind === tab}>
              <Icon size={17} />
              {label}
            </button>
          ))}
        </div>
        <div className="tools">
          <Link
            className="studio-link"
            href={href(lang, "styling") + "#" + kind}
            aria-label={t("Open style studio", "스타일 스튜디오 열기")}
          >
            <Palette size={16} />
            <span>{t("Style", "스타일")}</span>
          </Link>
          <button
            className="code-switch"
            onClick={() => setShowCode(!showCode)}
            aria-label={showCode ? t("Preview", "미리보기") : t("View code", "코드 보기")}
          >
            {showCode ? <Eye size={17} /> : <CodeXml size={17} />}
            <span>{showCode ? t("Preview", "미리보기") : t("Code", "코드")}</span>
          </button>
          <span className="divider" />
          <button
            className="icon"
            title={expanded ? t("Minimize", "축소") : t("Expand", "확대")}
            aria-label={expanded ? t("Minimize", "축소") : t("Expand", "확대")}
            onClick={toggleSize}
          >
            {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
      </div>
      <div className="workspace">
        {showCode ? (
          <Code name="Example.tsx" source={snippet(kind, settings, lang)} />
        ) : (
          <div className="scene" key={revision} data-kind={kind}>
            {!open && (
              <button className="open-demo" onClick={() => setOpen(true)}>
                {t("Open " + label, label + " 열기")}
              </button>
            )}
            {kind === "BottomSheet" && (
              <BottomSheet
                {...common}
                label={t("Music player", "음악 플레이어")}
                draggable={draggable}
                handleLabel={t("Sheet height", "시트 높이")}
                snapPoints={heights}
                snapIndex={snap}
                onSnapChange={(snap) => update({ snap })}
                className="player-sheet"
              >
                <Player lang={lang} />
              </BottomSheet>
            )}
            {kind === "Modal" && (
              <Modal {...common} label={t("Library", "보관함")} className="demo-modal">
                <SaveTrack lang={lang} saved={saved} onSave={() => setSaved(!saved)} />
              </Modal>
            )}
            {kind === "Drawer" && (
              <Drawer
                {...common}
                label={t("Playback settings", "재생 설정")}
                draggable={draggable}
                side={left ? "left" : "right"}
                className="demo-drawer"
                handleLabel={t("Close drawer", "드로어 닫기")}
              >
                <PlayerSettings lang={lang} />
              </Drawer>
            )}
          </div>
        )}
        <div className="settings">
          <div className="setting-heading">
            <SlidersHorizontal size={17} />
            <strong>{t("Motion settings", "모션 설정")}</strong>
            <button
              className="icon"
              title={t("Reset settings", "설정 초기화")}
              aria-label={t("Reset settings", "설정 초기화")}
              onClick={reset}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          {kind === "BottomSheet" && (
            <div>
              <div className="setting-label">{t("Snap points", "스냅 포인트")}</div>
              <div className="segmented">
                {heights.map((point, i) => (
                  <button
                    key={point}
                    aria-pressed={i === snap}
                    onClick={() => {
                      update({ snap: i });
                      setOpen(true);
                    }}
                  >
                    {point * 100}%
                  </button>
                ))}
              </div>
            </div>
          )}
          {kind === "Drawer" && (
            <div>
              <div className="setting-label">{t("Open from", "열리는 방향")}</div>
              <div className="segmented">
                {[true, false].map((item) => (
                  <button
                    key={String(item)}
                    aria-pressed={item === left}
                    onClick={() => {
                      update({ left: item });
                      setOpen(true);
                    }}
                  >
                    {item ? t("Left", "왼쪽") : t("Right", "오른쪽")}
                  </button>
                ))}
              </div>
            </div>
          )}
          {kind === "Modal" && (
            <button
              className="again"
              onClick={() => {
                setRevision((n) => n + 1);
                setOpen(true);
              }}
            >
              {t("Replay modal", "모달 다시 열기")}
            </button>
          )}
          <Range
            name="Stiffness"
            min={80}
            max={700}
            value={stiffness}
            onChange={(stiffness) => update({ stiffness })}
          />
          <Range
            name="Damping"
            min={8}
            max={64}
            value={damping}
            onChange={(damping) => update({ damping })}
          />
          <div className="toggles">
            {kind !== "Modal" && (
              <Toggle
                name={t("Allow drag", "드래그 허용")}
                value={draggable}
                onChange={() => update({ draggable: !draggable })}
              />
            )}
            <Toggle
              name={t("Close on backdrop", "배경 클릭으로 닫기")}
              value={backdrop}
              onChange={() => update({ backdrop: !backdrop })}
            />
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <>
      {!expanded && widget}
      <dialog
        aria-label={t("Expanded preview", "확대 미리보기")}
        className="zoom"
        ref={outer}
        onClose={() => setExpanded(false)}
        onClick={(event) => {
          if (event.target === outer.current) outer.current.close();
        }}
      >
        {expanded && widget}
      </dialog>
    </>
  );
}
