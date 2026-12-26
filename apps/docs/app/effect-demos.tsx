"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookmarkCheck,
  MapPin,
  Eye,
  EyeOff,
} from "lucide-react";
import { useFade, useFadeUp, useHero, useZoomUpDown } from "srrr-motion/motion";
import { Code } from "./code";
import { translate, type Language } from "./language";
import { effectSample, type EffectName } from "./transition-samples";

export function HeroDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [open, setOpen] = useState(false);
  const hero = useHero(open);
  const caption = useFadeUp(open, { distance: 14 });
  const title = t("Violet Lake", "보랏빛 호수");
  const action = open ? t("Collapse photo", "사진 접기") : t("Expand photo", "사진 펼치기");
  return (
    <div className="widget-demo effect-example">
      <div className="widget-stage">
        <button className="hero-scene" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="hero-thumbnail" ref={hero.sourceRef} />
          <span className="hero-teaser">
            <b>{title}</b>
            <span>{t("Alpine trail", "산책로")} · 3.2 km</span>
          </span>
          <span className="hero-label">{action}</span>
          <ArrowUpRight size={20} />
          {hero.present && <span className="hero-full" ref={hero.targetRef} />}
          {caption.present && (
            <span className="hero-caption" ref={caption.ref} aria-hidden="true">
              <span>
                <MapPin size={14} />
                {t("Alpine trail", "산책로")}
              </span>
              <b>{title}</b>
            </span>
          )}
        </button>
      </div>
      <div className="widget-notes">
        <h2>{t("From thumbnail to scene", "작은 사진에서 풍경으로")}</h2>
        <p>
          {t(
            "Tap the photo. Tap again while it moves to reverse the spring. The caption uses useFadeUp.",
            "사진을 누르고 펼쳐지는 도중 다시 눌러 보세요. 스프링의 방향이 바뀝니다. 사진 설명에는 useFadeUp을 썼습니다.",
          )}
        </p>
        <div className="widget-actions">
          <button className="primary" onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

const defaults = { useFade: 0, useFadeUp: 24, useZoomUpDown: 80 };

export function EffectsDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [name, setName] = useState<EffectName>("useFadeUp");
  const [value, setValue] = useState(defaults.useFadeUp);
  const [visible, setVisible] = useState(true);
  const fade = useFade(visible && name === "useFade", {
    fromOpacity: name === "useFade" ? value / 100 : 0,
  });
  const lift = useFadeUp(visible && name === "useFadeUp", { distance: value });
  const zoom = useZoomUpDown(visible && name === "useZoomUpDown", {
    fromScale: name === "useZoomUpDown" ? value / 100 : 0.8,
  });
  const effect = { useFade: fade, useFadeUp: lift, useZoomUpDown: zoom }[name];
  const prop =
    name === "useFade" ? "fromOpacity" : name === "useFadeUp" ? "distance" : "fromScale";
  const px = name === "useFadeUp";
  return (
    <>
      <div className="widget-demo effect-example">
        <div className="widget-stage">
          <div className="effect-stage">
            {!effect.present && (
              <span className="effect-placeholder">{t("Hidden", "숨김")}</span>
            )}
            {effect.present && (
              <div className="effect-card" key={name} ref={effect.ref}>
                <span className="effect-picture" />
                <span>
                  <b>{t("Saved to your trip", "여행 일정에 저장했어요")}</b>
                  <span>{t("Violet Lake", "보랏빛 호수")}</span>
                </span>
                <BookmarkCheck size={23} />
              </div>
            )}
          </div>
        </div>
        <div className="widget-notes">
          <h2>{t("Try an effect", "효과 비교하기")}</h2>
          <label className="transition-select">
            {t("Hook", "훅")}
            <select
              value={name}
              onChange={(e) => {
                const next = e.target.value as EffectName;
                setName(next);
                setValue(defaults[next]);
                setVisible(true);
              }}
            >
              {Object.keys(defaults).map((hook) => (
                <option key={hook}>{hook}</option>
              ))}
            </select>
          </label>
          <label className="effect-slider">
            <span>
              {prop}
              <output>{px ? value + " px" : value / 100}</output>
            </span>
            <input
              type="range"
              min={name === "useZoomUpDown" ? 50 : 0}
              max={px ? 64 : name === "useFade" ? 90 : 140}
              step={px ? 2 : 5}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
            />
          </label>
          <div className="widget-actions">
            <button
              className="primary"
              aria-expanded={visible}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
              {visible ? t("Hide", "숨기기") : t("Show", "보기")}
            </button>
          </div>
        </div>
      </div>
      <h2>{t("Use your settings", "선택한 설정 적용하기")}</h2>
      <p>
        {t(
          "Change the value, then hide and show the card. The code updates with your choices.",
          "값을 바꾼 뒤 카드를 숨겼다가 다시 표시해 보세요. 아래 코드에도 선택한 설정이 반영됩니다.",
        )}
      </p>
      <Code name="Saved.tsx" source={effectSample(lang, name, value)} />
    </>
  );
}
