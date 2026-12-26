"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MountainSnow, RotateCcw } from "lucide-react";
import { usePanMotion } from "srrr-motion/motion";
import { translate, type Language } from "./language";
import { Range } from "./controls";

const midpoint = 360;
export function Panorama({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [coast, setCoast] = useState(280);
  const near = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const { dragProps, value, jump, start } = usePanMotion({
    min: 0,
    max: 720,
    initial: midpoint,
    reverse: true,
    timeConstant: coast,
    rubberBand: 30,
    onUpdate(value) {
      const offset = midpoint - value;
      if (near.current) near.current.style.transform = "translate3d(" + offset + "px,0,0)";
      if (far.current)
        far.current.style.transform = "translate3d(" + offset * 0.35 + "px,0,0)";
      const position = Math.round(Math.max(0, Math.min(720, value)));
      if (input.current) {
        input.current.value = String(position);
        input.current.style.setProperty("--fill", position / 7.2 + "%");
      }
      if (label.current) label.current.textContent = String(position);
    },
  });
  const position = t("View position (px)", "화면 위치 (px)");
  return (
    <div className="playground panorama">
      <div className="lab-bar">
        <strong>
          <MountainSnow size={18} />
          {t("Alpine lake", "알프스 호수")}
        </strong>
        <button
          onClick={() => {
            start(midpoint);
          }}
        >
          <RotateCcw size={15} />
          {t("Recenter", "중앙으로")}
        </button>
      </div>
      <div className="pan-scene" {...dragProps}>
        <div ref={far} className="pan-mountains" />
        <div ref={near} className="pan-trees" />
        <div className="pan-tip">{t("Swipe to explore", "좌우로 밀어 둘러보세요")}</div>
      </div>
      <div className="pan-controls">
        <button
          aria-label={t("Pan left", "왼쪽 보기")}
          onClick={() => start(value.get() - 180)}
        >
          <ArrowLeft size={18} />
        </button>
        <label className="range-setting">
          <span>
            {position}
            <span className="pan-number" aria-hidden="true" ref={label}>
              {midpoint}
            </span>
          </span>
          <input
            type="range"
            min="0"
            max="720"
            step="1"
            defaultValue={midpoint}
            ref={input}
            aria-label={position}
            onChange={(event) => jump(event.target.valueAsNumber)}
          />
        </label>
        <button
          aria-label={t("Pan right", "오른쪽 보기")}
          onClick={() => start(value.get() + 180)}
        >
          <ArrowRight size={18} />
        </button>
        <Range
          name={t("Coast time (ms)", "감속 시간 (ms)")}
          value={coast}
          min={0}
          max={600}
          onChange={setCoast}
        />
      </div>
    </div>
  );
}
