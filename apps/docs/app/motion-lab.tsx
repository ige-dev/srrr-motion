"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronsLeftRight,
  CodeXml,
  Eye,
  Plane,
  RotateCcw,
  SlidersHorizontal,
  Ticket,
  X,
} from "lucide-react";
import { FrameClose, FrameSnap, MotionFrame, motionPresets } from "srrr-motion";
import { useSnapMotion } from "srrr-motion/motion";
import { translate, type Language } from "./language";
import { Code } from "./code";
import { Range } from "./controls";
import { labSample } from "./motion-samples";

const passes = [
  {
    image: "alps",
    code: "ZRH",
    city: ["Zurich", "취리히"],
    gate: "12",
    time: "08:15",
    seat: "4A",
    flight: "VL 212",
  },
  {
    image: "tokyo",
    code: "HND",
    city: ["Tokyo", "도쿄"],
    gate: "28",
    time: "10:40",
    seat: "7F",
    flight: "VL 304",
  },
  {
    image: "bali",
    code: "DPS",
    city: ["Bali", "발리"],
    gate: "36",
    time: "15:20",
    seat: "2D",
    flight: "VL 518",
  },
] as const;
type Pass = (typeof passes)[number];
type Profile = keyof typeof motionPresets;
const spacing = 1.02;

function cardTransform(distance: number) {
  const depth = Math.min(1, Math.abs(distance));
  return (
    "translate3d(" +
    distance * spacing * 100 +
    "%," +
    depth * 8 +
    "px,0) rotate(" +
    Math.max(-1, Math.min(distance, 1)) * 4 +
    "deg) scale(" +
    (1 - depth * 0.105) +
    ")"
  );
}

function FlightDetails({ pass, lang }: { pass: Pass; lang: Language }) {
  const t = translate(lang);
  return (
    <div className="flight-facts">
      <span>
        {t("Gate", "게이트")}
        <b>{pass.gate}</b>
      </span>
      <span>
        {t("Boarding", "탑승 시각")}
        <b>{pass.time}</b>
      </span>
      <span>
        {t("Seat", "좌석")}
        <b>{pass.seat}</b>
      </span>
    </div>
  );
}

function PassDialog({
  pass,
  lang,
  profile,
  projection,
  adjacent,
}: {
  pass: Pass;
  lang: Language;
  profile: Profile;
  projection: number;
  adjacent: boolean;
}) {
  const t = translate(lang);
  const preset = motionPresets[profile];
  return (
    <MotionFrame
      {...preset}
      label={t("Boarding pass", "탑승권")}
      trigger={
        <>
          <Ticket size={17} />
          {t("Open pass", "탑승권 열기")}
        </>
      }
      triggerProps={{ className: "primary flight-open" }}
      from={{ y: 360, scale: 0.9, opacity: 0 }}
      via={[
        { at: 0.4, y: 202, scale: 0.96, opacity: 1 },
        { at: 0.71, y: 128, scale: 0.99, opacity: 1 },
      ]}
      snapPoints={[0.4, 0.71, 1]}
      defaultSnapIndex={1}
      gesture={{
        ...preset.gesture,
        projection: projection / 1000,
        snapMode: adjacent ? "adjacent" : "projected",
      }}
      drag={{ distance: 360, label: t("Pass height", "탑승권 높이"), handle: <span /> }}
      classNames={{ layer: "flight-dialog", panel: "flight-detail", handle: "flight-grip" }}
    >
      <div className="flight-title">
        <div>
          <small>
            {pass.flight} · ICN – {pass.code}
          </small>
          <h2>{t(pass.city[0], pass.city[1])}</h2>
        </div>
        <FrameClose aria-label={t("Close pass", "탑승권 닫기")}>
          <X size={19} />
        </FrameClose>
      </div>
      <div className="flight-stops">
        <FrameSnap index={0}>{t("Compact", "요약")}</FrameSnap>
        <FrameSnap index={1}>{t("Details", "상세")}</FrameSnap>
        <FrameSnap index={2}>{t("Full pass", "전체")}</FrameSnap>
      </div>
      <FlightDetails pass={pass} lang={lang} />
      <div className="flight-barcode" aria-hidden="true" />
      <small>{t("Demo pass · Not valid for travel", "체험용 탑승권 · 실제 탑승 불가")}</small>
    </MotionFrame>
  );
}

export function MotionLab({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [profile, setProfile] = useState<Profile>("ios");
  const [projection, setProjection] = useState(180);
  const [stretch, setStretch] = useState(48);
  const [adjacent, setAdjacent] = useState(false);
  const [code, setCode] = useState(false);
  const cards = useRef<Array<HTMLDivElement | null>>([]);
  const [stride, setStride] = useState(312 * spacing);
  useEffect(() => {
    const first = cards.current[0];
    if (!first) return;
    // Measure untransformed width only when the layout changes.
    const resize = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setStride(entry.contentRect.width * spacing);
    });
    resize.observe(first);
    return () => resize.disconnect();
  }, []);
  const { snapTo, snapIndex, dragProps, sliderProps } = useSnapMotion({
    snapPoints: [0, stride, stride * 2],
    defaultSnapIndex: 1,
    reverse: true,
    rubberBand: stretch,
    spring: motionPresets[profile].snapSpring,
    gesture: { projection: projection / 1000, snapMode: adjacent ? "adjacent" : "projected" },
    onUpdate(value) {
      cards.current.forEach((card, index) => {
        if (card) card.style.transform = cardTransform(index - value / stride);
      });
    },
  });
  const selected = passes[snapIndex];

  function choose(next: Profile) {
    const { gesture } = motionPresets[next];
    setProfile(next);
    setProjection(Math.round(gesture.projection * 1000));
    setAdjacent(gesture.snapMode === "adjacent");
    setStretch(next === "ios" ? 48 : 20);
  }

  return (
    <div className="playground motion-lab">
      <div className="lab-bar">
        <strong>
          <Ticket size={18} />
          {t("Travel wallet", "여행 지갑")}
        </strong>
        <button onClick={() => setCode(!code)}>
          {code ? <Eye size={16} /> : <CodeXml size={16} />}
          {code ? t("Preview", "미리보기") : t("View code", "코드 보기")}
        </button>
      </div>
      <div className="lab-grid">
        <div className="lab-stage" hidden={code}>
          <div
            className="lab-track"
            {...dragProps}
            {...sliderProps}
            aria-label={t("Travel cards", "여행 카드")}
            aria-valuetext={
              t(selected.city[0], selected.city[1]) +
              " · " +
              selected.code +
              " · " +
              selected.time
            }
          >
            {passes.map((pass, i) => (
              <div
                key={pass.code}
                aria-hidden="true"
                className="flight-card"
                ref={(el) => {
                  cards.current[i] = el;
                }}
                style={{ transform: cardTransform(i - 1) }}
              >
                <div
                  className="flight-art"
                  style={{ backgroundImage: "url(/" + pass.image + ".svg)" }}
                >
                  <span>
                    <Plane size={13} /> {pass.flight}
                  </span>
                </div>
                <div className="flight-route">
                  <div>
                    <b>ICN</b>
                    <span>{t("Seoul", "서울")}</span>
                  </div>
                  <div className="flight-line">
                    <Plane size={21} />
                  </div>
                  <div>
                    <b>{pass.code}</b>
                    <span>{t(pass.city[0], pass.city[1])}</span>
                  </div>
                </div>
                <FlightDetails pass={pass} lang={lang} />
              </div>
            ))}
          </div>
          <div className="pass-nav">
            <button
              aria-label={t("Previous pass", "이전 탑승권")}
              disabled={snapIndex === 0}
              onClick={() => snapTo(snapIndex - 1)}
            >
              <ArrowLeft size={17} />
            </button>
            {passes.map((pass, i) => (
              <button
                key={pass.code}
                aria-pressed={snapIndex === i}
                className="flight-dot"
                aria-label={t(pass.city[0], pass.city[1])}
                onClick={() => snapTo(i)}
              >
                <span />
              </button>
            ))}
            <button
              aria-label={t("Next pass", "다음 탑승권")}
              disabled={snapIndex === 2}
              onClick={() => snapTo(snapIndex + 1)}
            >
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="lab-hint">
            <ChevronsLeftRight size={16} />
            {t("Swipe or use the arrow keys", "좌우로 밀거나 방향키를 사용하세요")}
          </div>
        </div>
        {code && (
          <div className="lab-code">
            <Code
              source={labSample(lang, { profile, stretch, projection, adjacent })}
              name="Wallet.tsx"
            />
          </div>
        )}
        <div className="lab-controls">
          <div className="lab-bar">
            <strong>
              <SlidersHorizontal size={17} />
              {t("Motion settings", "모션 설정")}
            </strong>
            <button
              aria-label={t("Reset lab", "실험 설정 초기화")}
              onClick={() => {
                choose("ios");
                snapTo(1);
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <div className="lab-picker">
            <span>{t("Motion profile", "모션 프리셋")}</span>
            <div className="segmented">
              <button aria-pressed={profile === "ios"} onClick={() => choose("ios")}>
                iOS
              </button>
              <button aria-pressed={profile === "android"} onClick={() => choose("android")}>
                Android
              </button>
            </div>
          </div>
          <Range
            name={t("Projection (ms)", "속도 반영 시간 (ms)")}
            value={projection}
            min={0}
            max={300}
            onChange={setProjection}
          />
          <Range
            name={t("Edge stretch (px)", "끝단 탄성 (px)")}
            value={stretch}
            min={0}
            max={88}
            onChange={setStretch}
          />
          <button
            role="switch"
            aria-checked={adjacent}
            onClick={() => setAdjacent(!adjacent)}
            className="toggle"
          >
            {t("One stop at a time", "한 단계씩 이동")}
            <span />
          </button>
          <PassDialog
            lang={lang}
            pass={selected}
            profile={profile}
            projection={projection}
            adjacent={adjacent}
          />
        </div>
      </div>
    </div>
  );
}
