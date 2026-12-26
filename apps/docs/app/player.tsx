"use client";

import { translate, type Language } from "./language";
import { useRef, useState, type CSSProperties } from "react";
import {
  AudioLines,
  Check,
  Heart,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { FrameClose } from "srrr-motion";

const chapters = [
  { name: "First Light", time: 0 },
  { name: "Violet Horizon", time: 14 },
  { name: "Afterglow", time: 28 },
];
const timestamp = (seconds: number) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

export function Player({ lang }: { lang: Language }) {
  const t = translate(lang);
  const media = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [liked, setLiked] = useState(false);
  const [time, setTime] = useState(14);
  const [error, setError] = useState(false);
  const chapter = time < 14 ? 0 : time < 28 ? 1 : 2;
  function seek(next: number) {
    setTime(next);
    if (media.current && media.current.readyState >= 1) media.current.currentTime = next;
  }
  async function play() {
    const audio = media.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setError(false);
    // WebKit can load metadata before hydration. Connect the source on first play.
    if (!audio.hasAttribute("src")) audio.src = "/horizon.mp3";
    try {
      await audio.play();
    } catch {
      setError(true);
    }
  }
  return (
    <div className="player">
      <audio
        ref={media}
        preload="none"
        muted={muted}
        loop={loop}
        onLoadedMetadata={(e) => {
          e.currentTarget.currentTime = time >= 42 ? 0 : time;
        }}
        onTimeUpdate={(e) => {
          if (e.currentTarget.readyState > 0) setTime(e.currentTarget.currentTime);
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <div className="track">
        <div className="cover" aria-hidden />
        <div>
          <strong>Violet Horizon</strong>
          <span>srrr Studio</span>
        </div>
        <button
          className="like"
          aria-label={t("Like", "좋아요")}
          aria-pressed={liked}
          onClick={() => setLiked(!liked)}
        >
          <Heart size={22} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
      <input
        type="range"
        aria-label={t("Playback position", "재생 위치")}
        aria-valuetext={timestamp(time)}
        min={0}
        max={42}
        step={0.1}
        style={{ "--fill": (time / 42) * 100 + "%" } as CSSProperties}
        value={time}
        onChange={(e) => seek(e.target.valueAsNumber)}
      />
      <div className="timeline">
        <span>{timestamp(time)}</span>
        <span>0:42</span>
      </div>
      <div className="transport">
        <button
          aria-label={t("Mute", "음소거")}
          aria-pressed={muted}
          onClick={() => setMuted(!muted)}
        >
          {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
        <button
          aria-label={t("Previous chapter", "이전 구간")}
          onClick={() => seek(chapters[(chapter + 2) % 3].time)}
        >
          <SkipBack fill="currentColor" size={22} />
        </button>
        <button
          className="play"
          aria-label={playing ? t("Pause", "일시 정지") : t("Play", "재생")}
          onClick={play}
        >
          {playing ? (
            <Pause fill="currentColor" size={20} />
          ) : (
            <Play fill="currentColor" size={21} />
          )}
        </button>
        <button
          aria-label={t("Next chapter", "다음 구간")}
          onClick={() => seek(chapters[(chapter + 1) % 3].time)}
        >
          <SkipForward fill="currentColor" size={22} />
        </button>
        <button
          aria-label={t("Repeat", "반복 재생")}
          aria-pressed={loop}
          onClick={() => setLoop(!loop)}
        >
          <Repeat size={18} />
        </button>
      </div>
      {error && (
        <p role="alert">
          {t(
            "Your browser could not play the audio.",
            "브라우저에서 음원을 재생할 수 없습니다.",
          )}
        </p>
      )}
      <div className="chapters">
        <strong>{t("Chapters", "구간 선택")}</strong>
        {chapters.map(({ name, time }, i) => (
          <button key={name} onClick={() => seek(time)} aria-pressed={chapter === i}>
            <AudioLines size={15} />
            {name}
            <span>{timestamp(time)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SaveTrack({
  saved,
  onSave,
  lang,
}: {
  saved: boolean;
  onSave: () => void;
  lang: Language;
}) {
  const t = translate(lang);
  return (
    <div className="save-track">
      <div className="cover" />
      <strong>
        {saved
          ? t("Remove from library?", "보관함에서 삭제할까요?")
          : t("Add to library?", "보관함에 추가할까요?")}
      </strong>
      <span>Violet Horizon · srrr Studio</span>
      <div>
        <FrameClose>{t("Cancel", "취소")}</FrameClose>
        <FrameClose onClick={onSave}>
          {saved ? t("Remove", "삭제") : t("Add", "추가")}
        </FrameClose>
      </div>
    </div>
  );
}

export function PlayerSettings({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [quality, setQuality] = useState(t("High", "고음질"));
  return (
    <div className="quality">
      <strong>
        {t("Playback settings", "재생 설정")}
        <FrameClose aria-label={t("Close drawer", "드로어 닫기")}>
          <X size={19} />
        </FrameClose>
      </strong>
      <p>{t("Streaming quality", "스트리밍 음질")}</p>
      {[
        t("Automatic", "자동"),
        t("Normal", "일반"),
        t("High", "고음질"),
        t("Lossless", "무손실"),
      ].map((value) => (
        <button
          key={value}
          aria-pressed={quality === value}
          onClick={() => setQuality(value)}
        >
          {value}
          {value === quality && <Check size={16} />}
        </button>
      ))}
      <small>
        {t(
          "This demo changes the selection only. Audio quality stays the same.",
          "선택 상태를 보여 주는 데모입니다. 원본 음질은 유지됩니다.",
        )}
      </small>
    </div>
  );
}
