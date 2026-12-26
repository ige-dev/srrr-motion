"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { SegmentedControl } from "srrr-motion";
import { createSpring, motionPresets, springFromResponse } from "srrr-motion/core";
import { translate, type Language } from "./language";

type Profile = "ios" | "android" | "custom";
const x = (ms: number) => 28 + ms * 0.436;
const y = (value: number) => 189 - value * 122;

export function CoreLab({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [profile, setProfile] = useState<Profile>("ios");
  const [response, setResponse] = useState(330);
  const [ratio, setRatio] = useState(0.87);
  const dot = useRef<SVGCircleElement>(null);
  const timeLine = useRef<SVGLineElement>(null);
  const position = useRef<HTMLOutputElement>(null);
  const scrub = useRef<HTMLInputElement>(null);
  const animation = useRef(0);
  const paint = useRef<(ms: number) => void>(() => {});

  const spring = useMemo(
    () =>
      profile === "custom"
        ? springFromResponse(response / 1000, ratio)
        : motionPresets[profile].spring,
    [profile, response, ratio],
  );
  const plot = useMemo(() => {
    const curve = createSpring({ from: 0, to: 1, spring });
    const samples = Array.from({ length: 101 }, (_, i) => curve.sample(i * 10).value);
    const points = samples
      .map((p, i) => x(i * 10).toFixed(1) + "," + y(p).toFixed(2))
      .join(" ");
    return { points, first: samples[16], overshoot: Math.max(0, Math.max(...samples) - 1) };
  }, [spring]);

  const frequency = Math.sqrt(spring.stiffness);
  const currentResponse =
    profile === "custom" ? response : Math.round((2000 * Math.PI) / frequency);
  const currentRatio =
    profile === "custom" ? ratio : Math.round((50 * spring.damping) / frequency) / 100;

  useEffect(() => {
    const input = scrub.current!;
    const line = timeLine.current!;
    const marker = dot.current!;
    const output = position.current!;
    const curve = createSpring({ from: 0, to: 1, spring });

    paint.current = (ms: number) => {
      const value = curve.sample(ms).value;
      input.value = String(ms);
      output.value = ms + " ms · " + value.toFixed(3);
      const left = String(x(ms));
      line.setAttribute("x1", left);
      line.setAttribute("x2", left);
      marker.setAttribute("cx", left);
      marker.setAttribute("cy", String(y(value)));
    };
    paint.current(160);
    return () => cancelAnimationFrame(animation.current);
  }, [spring]);

  function replay() {
    cancelAnimationFrame(animation.current);
    const start = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick(now: number) {
      const ms = reduced ? 1000 : Math.max(0, Math.min(1000, Math.round(now - start)));
      paint.current(ms);
      if (ms < 1000) animation.current = requestAnimationFrame(tick);
    }
    animation.current = requestAnimationFrame(tick);
  }

  return (
    <div className="core-lab">
      <div className="curve-stage">
        <div className="curve-window">
          <div className="curve-caption">
            <span>{t("Spring response", "스프링 응답")}</span>
            <output aria-live="off" ref={position}>
              160 ms · {plot.first.toFixed(3)}
            </output>
          </div>
          <svg
            viewBox="-12 0 504 220"
            className="curve"
            role="img"
            aria-label={t("Spring position over the first second", "처음 1초의 스프링 위치")}
          >
            {[0, 0.5, 1].map((n) => (
              <g key={n}>
                <line
                  x1={28}
                  y1={y(n)}
                  x2={464}
                  y2={y(n)}
                  className={n === 1 ? "goal" : ""}
                />
                <text x={18} y={y(n) + 4} textAnchor="end">
                  {n}
                </text>
              </g>
            ))}
            {[0, 250, 500, 750, 1000].map((ms) => (
              <g key={ms}>
                <line x1={x(ms)} y1={20} x2={x(ms)} y2={189} />
                <text x={x(ms)} y={211} textAnchor="middle">
                  {ms}
                </text>
              </g>
            ))}
            <polygon
              fill="var(--brand)"
              opacity={0.08}
              points={plot.points + " 464,189 28,189"}
            />
            <polyline
              points={plot.points}
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <line
              className="cursor"
              ref={timeLine}
              x1={x(160)}
              x2={x(160)}
              y1="19"
              y2="189"
            />
            <circle
              ref={dot}
              cx={x(160)}
              cy={y(plot.first)}
              r="6.5"
              fill="currentColor"
              stroke="var(--bg)"
              strokeWidth={3}
            />
          </svg>
          <div className="curve-controls">
            <button
              className="icon"
              aria-label={t("Replay spring", "스프링 다시 재생")}
              onClick={replay}
            >
              <Play size={17} fill="currentColor" />
            </button>
            <input
              type="range"
              min={0}
              max={1000}
              defaultValue={160}
              ref={scrub}
              onInput={(e) => {
                cancelAnimationFrame(animation.current);
                paint.current(e.currentTarget.valueAsNumber);
              }}
              aria-label={t("Elapsed milliseconds", "경과 시간 밀리초")}
            />
          </div>
        </div>
      </div>
      <div className="curve-settings">
        <SegmentedControl<Profile>
          label={t("Spring profile", "스프링 프리셋")}
          value={profile}
          items={[
            { value: "ios", label: "iOS" },
            { value: "android", label: "Android" },
            { value: "custom", label: t("Custom", "직접 설정") },
          ]}
          onValueChange={(next) => {
            if (next === "custom") {
              setResponse(currentResponse);
              setRatio(currentRatio);
            }
            setProfile(next);
          }}
        />
        <label>
          {t("Response", "응답 주기")} <span>{currentResponse} ms</span>
          <input
            type="range"
            min={180}
            max={750}
            value={currentResponse}
            onChange={(e) => {
              setResponse(e.target.valueAsNumber);
              setRatio(currentRatio);
              setProfile("custom");
            }}
          />
        </label>
        <label>
          {t("Damping ratio", "감쇠비")} <span>{currentRatio.toFixed(2)}</span>
          <input
            type="range"
            min={0.32}
            max={1.3}
            step={0.01}
            value={currentRatio}
            onChange={(e) => {
              setRatio(e.target.valueAsNumber);
              setResponse(currentResponse);
              setProfile("custom");
            }}
          />
        </label>
        <div className="curve-foot">
          <span>
            {t("Peak overshoot", "최대 초과량")}{" "}
            <strong>{(plot.overshoot * 100).toFixed(1)}%</strong>
          </span>
          <button
            className="icon"
            aria-label={t("Reset spring", "스프링 초기화")}
            onClick={() => {
              cancelAnimationFrame(animation.current);
              paint.current(160);
              setProfile("ios");
              setRatio(0.87);
              setResponse(330);
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
