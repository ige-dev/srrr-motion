"use client";

import { useRef, useState } from "react";
import {
  Ellipsis,
  Inbox,
  MailCheck,
  Mail,
  Plane,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { springFromResponse } from "srrr-motion";
import { useNativeMotion, useSnapMotion } from "srrr-motion/motion";
import { translate, type Language } from "./language";
import { Range } from "./controls";

const messages = [
  {
    name: ["Boarding gate changed", "탑승구 변경 안내"],
    text: ["Tokyo · Gate 28", "도쿄 · 28번 게이트"],
    image: "tokyo",
  },
  {
    name: ["Your seat is confirmed", "좌석 배정 완료"],
    text: ["Bali · Seat 2D", "발리 · 2D 좌석"],
    image: "bali",
  },
  {
    name: ["Check-in is open", "체크인 시작 안내"],
    text: ["Zurich · VL 212", "취리히 · VL 212"],
    image: "alps",
  },
] as const;

function MailRow({
  lang,
  message,
  open,
  change,
}: {
  lang: Language;
  message: (typeof messages)[number];
  open: boolean;
  change: (next: boolean) => void;
}) {
  const t = translate(lang);
  const [read, setRead] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const { dragProps, snapTo } = useSnapMotion({
    snapPoints: [-104, 0],
    snapIndex: open ? 0 : 1,
    rubberBand: 14,
    onSnapChange: (index) => change(index === 0),
    onUpdate: (x) => {
      if (card.current) card.current.style.transform = "translate3d(" + x + "px,0,0)";
    },
  });
  const title = t(message.name[0], message.name[1]);
  const action = read ? t("Mark unread", "안 읽음") : t("Mark read", "읽음");
  return (
    <div
      className="mail-row"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          snapTo(1);
          toggle.current?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="mail-slide" ref={card} {...dragProps} data-read={read}>
        <span
          className="mail-picture"
          style={{ backgroundImage: "url(/" + message.image + ".svg)" }}
        />
        <div className="mail-copy">
          <strong>{title}</strong>
          <span>{t(message.text[0], message.text[1])}</span>
        </div>
        <button
          aria-label={t("Actions for ", "작업 열기 · ") + title}
          aria-expanded={open}
          onClick={() => snapTo(open ? 1 : 0)}
          ref={toggle}
        >
          <Ellipsis size={20} />
        </button>
      </div>
      <button
        className="mail-action"
        disabled={!open}
        aria-hidden={!open}
        onClick={() => {
          setRead(!read);
          snapTo(1);
          toggle.current?.focus({ preventScroll: true });
        }}
      >
        {read ? <Mail size={20} /> : <MailCheck size={20} />}
        {action}
      </button>
    </div>
  );
}

export function InboxDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="playground motion-inbox">
      <div className="lab-bar">
        <strong>
          <Inbox size={18} />
          {t("Travel inbox", "여행 알림함")}
        </strong>
        <span>{t("Swipe left or tap •••", "왼쪽으로 밀거나 ••• 누르기")}</span>
      </div>
      {messages.map((message, i) => (
        <MailRow
          lang={lang}
          key={message.image}
          message={message}
          open={active === i}
          change={(open) => setActive(open ? i : null)}
        />
      ))}
    </div>
  );
}

// Two quadratic arcs. The plane follows the tangent, even while the spring overshoots.
function planePose(progress: number) {
  const segment = progress < 1 ? 0 : 1;
  const u = progress - segment;
  const angle = (Math.atan2(160 * u - 80, 178) * 180) / Math.PI;
  return (
    "translate(" +
    (42 + 178 * progress) +
    " " +
    (78 - 80 * u * (1 - u)) +
    ") rotate(" +
    (angle + 45) +
    ")"
  );
}
export function SequenceDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [status, setStatus] = useState<"ready" | "flying" | "stopped" | "arrived">("ready");
  const [delay, setDelay] = useState(300);
  const [damping, setDamping] = useState(86);
  const plane = useRef<SVGGElement>(null);
  const { sequence, jump, stop } = useNativeMotion(0, {
    onUpdate(progress) {
      plane.current?.setAttribute("transform", planePose(progress));
    },
  });
  const label = {
    ready: t("Ready for takeoff", "출발 대기"),
    flying: t("In transit", "이동 중"),
    stopped: t("Stopped", "중지됨"),
    arrived: t("Arrived in Bali", "발리 도착"),
  };
  function play() {
    jump(0);
    setStatus("flying");
    const spring = springFromResponse(0.53, damping / 100);
    sequence(
      [
        { to: 1, spring },
        { to: 2, spring, delay: delay / 1000 },
      ],
      () => setStatus("arrived"),
    );
  }
  return (
    <div className="playground travel-sequence">
      <div className="lab-bar">
        <strong>
          <Plane size={17} />
          {t("Two flights", "두 구간 비행")}
        </strong>
        <span role="status">{label[status]}</span>
      </div>
      <div className="sequence-stage">
        <svg viewBox="0 0 440 128" aria-hidden="true" width="100%">
          <path
            d="M42 78q89 -80 178 0q89 -80 178 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeDasharray="4 5"
          />
          {["ICN", "HND", "DPS"].map((code, i) => (
            <g key={code}>
              <circle cx={42 + 178 * i} cy="78" r="5" fill="currentColor" />
              <text
                x={42 + 178 * i}
                y="116"
                fontWeight="630"
                fontSize="14"
                textAnchor="middle"
                fill="currentColor"
              >
                {code}
              </text>
            </g>
          ))}
          <g transform={planePose(0)} ref={plane}>
            <circle r="20" fill="#288858" />
            <Plane x="-11" y="-11" size="22" color="#fff" />
          </g>
        </svg>
      </div>
      <div className="sequence-controls">
        <Range
          name={t("Layover (ms)", "환승 대기 (ms)")}
          value={delay}
          min={0}
          max={1500}
          onChange={setDelay}
        />
        <Range
          name={t("Damping ratio (%)", "감쇠비 (%)")}
          value={damping}
          min={55}
          max={100}
          onChange={setDamping}
        />
      </div>
      <div className="lab-actions">
        <button className="primary" onClick={play}>
          <Play size={15} />
          {status === "ready" ? t("Play", "재생") : t("Replay", "다시 재생")}
        </button>
        <button
          disabled={status !== "flying"}
          onClick={() => {
            stop();
            setStatus("stopped");
          }}
        >
          <Square size={14} />
          {t("Stop", "중지")}
        </button>
        <button
          onClick={() => {
            jump(0);
            setStatus("ready");
          }}
        >
          <RotateCcw size={16} />
          {t("Reset", "초기화")}
        </button>
      </div>
    </div>
  );
}
