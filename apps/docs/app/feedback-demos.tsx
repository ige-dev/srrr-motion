"use client";

import { useRef, useState, type CSSProperties } from "react";
import {
  AlarmClock,
  Archive,
  ArrowRight,
  BellRing,
  Check,
  ChevronRight,
  Clock3,
  CloudUpload,
  FileText,
  FolderClosed,
  PenLine,
  RefreshCcw,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SrrrMotionProvider, useFeedback, TimeWheel, type FeedbackTheme } from "srrr-motion";
import { translate, type Language } from "./language";
import type { FeedbackTopic } from "./feedback-samples";

const palettes = [
  {
    surface: "#ffffff",
    color: "#17241e",
    accent: "#20784e",
    onAccent: "#ffffff",
    muted: "#525f58",
    success: "#20784e",
    danger: "#b73042",
    subtle: "#eff4f1",
  },
  {
    surface: "#1b1930",
    color: "#ffffff",
    accent: "#c9bcff",
    onAccent: "#231b43",
    muted: "#ccc8e0",
    success: "#85e9b6",
    danger: "#ffaaa3",
    onDanger: "#341213",
    subtle: "#322f4a",
    selection: "#41395e",
  },
  {
    surface: "#fff6ed",
    color: "#43271b",
    accent: "#a4411a",
    onAccent: "#ffffff",
    muted: "#73523e",
    success: "#196742",
    danger: "#ae2543",
    subtle: "#f6e7da",
    selection: "#f7e0ce",
  },
] satisfies FeedbackTheme[];
type Props = { lang: Language; topic: FeedbackTopic };

export function FeedbackDemo({ lang, topic }: Props) {
  const [tone, setTone] = useState(0);
  const [muted, setMuted] = useState(false);
  const [vibrate, setVibrate] = useState(true);
  const t = translate(lang);
  const theme = palettes[tone];
  const noticeTheme =
    tone === 0 ? undefined : tone === 1 ? theme : { ...theme, border: "1px solid #ead0bb" };
  const names = [t("Forest", "포레스트"), t("Iris", "아이리스"), t("Apricot", "애프리콧")];
  const withSound = topic === "toast" || topic === "snackbar" || topic === "confirm";
  return (
    <section
      className="fb-lab"
      aria-label={t("Interactive example", "동작 예제")}
      data-topic={topic}
    >
      <div className="fb-tools">
        <span>{t("Theme", "테마")}</span>
        <div role="group" aria-label={t("Choose a theme", "테마 선택")}>
          {palettes.map((palette, i) => (
            <button
              key={i}
              type="button"
              title={names[i]}
              aria-pressed={tone === i}
              aria-label={names[i]}
              onClick={() => setTone(i)}
            >
              <span style={{ background: palette.accent, color: palette.onAccent }}>
                {tone === i && <Check size={15} />}
              </span>
            </button>
          ))}
        </div>
        {withSound && (
          <button
            className="fb-toggle"
            type="button"
            aria-pressed={!muted}
            aria-label={t("Sound", "효과음")}
            title={t("Result sounds", "결과 효과음")}
            onClick={() => setMuted((value) => !value)}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>{t("Sound", "효과음")}</span>
          </button>
        )}
        {(withSound || topic === "dialog") && (
          <button
            className="fb-haptics"
            type="button"
            aria-pressed={vibrate}
            aria-label={t("Vibration", "진동")}
            title={t("Error vibration on supported devices", "지원 기기에서 오류 시 진동")}
            onClick={() => setVibrate((value) => !value)}
          >
            {vibrate ? <Vibrate size={18} /> : <VibrateOff size={18} />}
            <span>{t("Vibration", "진동")}</span>
          </button>
        )}
      </div>
      <div
        className="fb-stage"
        data-tone={tone}
        style={
          {
            "--preview-fg": theme.color,
            "--preview-surface": theme.surface,
            "--preview-muted": theme.muted,
            "--preview-accent": theme.accent,
            "--preview-label": theme.onAccent,
            "--preview-subtle": theme.subtle,
          } as CSSProperties
        }
      >
        <SrrrMotionProvider
          theme={{ fontFamily: "inherit" }}
          lang={lang}
          sound={withSound && !muted ? { volume: 0.28 } : false}
          haptics={vibrate}
          themes={{
            confirm: theme,
            dialog: theme,
            timePicker: theme,
            snackbar: noticeTheme,
            toast: noticeTheme,
          }}
        >
          <Example topic={topic} lang={lang} theme={theme} muted={muted} />
        </SrrrMotionProvider>
      </div>
    </section>
  );
}

// Simulate only latency. No data leaves the demo. An aborted save exits early.
function delay(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 320);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

function Example({
  lang,
  topic,
  theme,
  muted,
}: Props & { theme: FeedbackTheme; muted: boolean }) {
  const t = translate(lang);
  const { confirm, dialog, pickTime, snackbar, toast } = useFeedback();
  const [name, setName] = useState(t("Morning walk", "아침 산책"));
  const [time, setTime] = useState("08:30");
  const [cycle, setCycle] = useState<12 | 24>(24);
  const [step, setStep] = useState(1);
  const [archived, setArchived] = useState(false);
  const [note, setNote] = useState("");
  const undo = useRef<ReturnType<typeof snackbar> | null>(null);
  async function editTime(hourCycle: 12 | 24) {
    const form = await dialog({
      title: t("Reminder time", "알림 시간"),
      time: { defaultValue: time },
      hourCycle,
      confirmLabel: t("Save", "저장"),
    });
    if (form) setTime(String(form.get("time")));
  }

  async function runSave(fail: boolean) {
    let attempts = 0;
    const saved = await confirm({
      title: t("Save this reminder?", "알림을 저장할까요?"),
      description: name + " · " + time,
      confirmLabel: t("Save", "저장"),
      successMessage: t("Reminder saved", "알림을 저장했어요"),
      errorMessage: t(
        "The first try failed. Your edits are safe.",
        "첫 저장이 실패했어요. 수정한 내용은 그대로예요.",
      ),
      onConfirm: async (signal) => {
        await delay(signal);
        return !signal.aborted && (!fail || attempts++ > 0);
      },
    });
    setNote(
      saved ? t("Saved in this demo", "예제에 저장했어요") : t("Cancelled", "취소했어요"),
    );
  }
  async function rename(placement: "center" | "bottom") {
    const form = await dialog({
      placement,
      title: t("Rename reminder", "알림 이름 변경"),
      confirmLabel: t("Save", "저장"),
      children: (
        <label>
          {t("Name", "이름")}
          <input
            type="text"
            name="name"
            autoComplete="off"
            required
            maxLength={32}
            defaultValue={name}
          />
        </label>
      ),
      validate: (data) =>
        String(data.get("name")).trim().length < 2
          ? t("Use at least two characters.", "두 글자 이상 입력하세요.")
          : null,
    });
    if (form) setName(String(form.get("name")).trim());
  }
  async function choose(withConfirmation: boolean) {
    const next = await pickTime({
      title: t("Reminder time", "알림 시간"),
      defaultValue: time,
      step,
      hourCycle: cycle,
    });
    if (!next) return;
    if (withConfirmation) {
      const save = await confirm({
        title: t("Use this time?", "이 시간으로 설정할까요?"),
        description: name + " · " + next,
        confirmLabel: t("Save", "저장"),
        successMessage: t("Time saved", "시간을 저장했어요"),
      });
      if (!save) return;
    }
    undo.current?.dismiss();
    const previous = time;
    setTime(next);
    if (withConfirmation)
      undo.current = snackbar(t("Reminder set for ", "알림 설정 · ") + next, {
        duration: 8000,
        action: { label: t("Undo", "되돌리기"), onClick: () => setTime(previous) },
      });
  }
  function toggleArchive() {
    undo.current?.dismiss();
    setArchived(!archived);
    if (archived) return;
    undo.current = snackbar(t("Moved to archive", "보관함으로 옮겼어요"), {
      status: "success",
      duration: 8000,
      action: { label: t("Undo", "되돌리기"), onClick: () => setArchived(false) },
    });
  }
  const timeDemo = topic === "time-picker";
  const alarm = timeDemo || topic === "srrr-motion-provider";
  const Icon = alarm
    ? AlarmClock
    : topic === "snackbar"
      ? archived
        ? FolderClosed
        : FileText
      : topic === "toast"
        ? CloudUpload
        : BellRing;
  return (
    <div className="fb-card">
      <div className="fb-row">
        <span className="fb-icon">
          <Icon size={23} />
        </span>
        <div>
          <span>
            {topic === "snackbar"
              ? archived
                ? t("Archive", "보관함")
                : t("Inbox", "받은 편지함")
              : topic === "toast"
                ? t("Last updated just now", "방금 업데이트됨")
                : alarm
                  ? t("Daily reminder", "매일 알림")
                  : t("Every day", "매일") + " · " + time}
          </span>
          <b>
            {topic === "snackbar"
              ? t("Weekend itinerary", "주말 여행 일정")
              : topic === "toast"
                ? t("My reminders", "내 알림")
                : name}
          </b>
        </div>
        {alarm && <time>{time}</time>}
      </div>

      {timeDemo && (
        <>
          <TimeWheel
            theme={{ ...theme, padding: 0 }}
            lang={lang}
            hourCycle={cycle}
            value={time}
            step={step}
            onValueChange={setTime}
          />
          <div className="fb-settings">
            <label>
              {t("Clock", "시간제")}
              <select
                value={cycle}
                onChange={(e) => setCycle(Number(e.target.value) as 12 | 24)}
              >
                <option value={24}>{t("24-hour", "24시간")}</option>
                <option value={12}>{t("AM/PM", "오전/오후")}</option>
              </select>
            </label>
            <label>
              {t("Interval", "간격")}
              <select
                value={step}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setStep(next);
                  const minute = Math.floor(Number(time.slice(-2)) / next) * next;
                  setTime(time.slice(0, 3) + String(minute).padStart(2, "0"));
                }}
              >
                {[1, 5, 15, 30].map((n) => (
                  <option value={n} key={n}>
                    {n}
                    {t(" min", "분")}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}

      <div className="fb-buttons">
        {topic === "toast" && (
          <>
            <button
              className="fb-main"
              onClick={() =>
                toast(t("Reminders synced", "동기화를 마쳤어요"), { status: "success" })
              }
            >
              <CloudUpload size={18} />
              {t("Sync now", "동기화")}
            </button>
            <button
              onClick={() =>
                toast(t("Could not sync", "동기화하지 못했어요"), { status: "error" })
              }
            >
              {t("Show error", "오류 보기")}
            </button>
          </>
        )}
        {topic === "snackbar" && (
          <>
            <button className="fb-main" onClick={toggleArchive}>
              {archived ? <RefreshCcw size={17} /> : <Archive size={17} />}
              {archived ? t("Reset example", "예제 초기화") : t("Archive item", "보관하기")}
            </button>
            <button
              onClick={() =>
                snackbar(t("Could not archive", "보관하지 못했어요"), { status: "error" })
              }
            >
              {t("Show error", "오류 보기")}
            </button>
          </>
        )}
        {topic === "confirm" && (
          <>
            <button className="fb-main" onClick={() => runSave(false)}>
              <Check size={18} />
              {t("Save", "저장")}
            </button>
            <button onClick={() => runSave(true)}>{t("Fail once", "실패 후 재시도")}</button>
          </>
        )}
        {topic === "dialog" && (
          <>
            <button className="fb-main" onClick={() => rename("center")}>
              <PenLine size={17} />
              {t("Modal", "모달")}
            </button>
            <button onClick={() => rename("bottom")}>{t("Bottom sheet", "바텀시트")}</button>
          </>
        )}
        {alarm && (
          <button className="fb-main" onClick={() => choose(!timeDemo)}>
            <Clock3 size={17} />
            {timeDemo
              ? t("Open time picker", "시간 선택 열기")
              : t("Change time", "시간 변경")}
            {timeDemo ? <ChevronRight size={16} /> : <ArrowRight size={16} />}
          </button>
        )}
      </div>
      {topic === "dialog" && (
        <div className="fb-listen">
          <button onClick={() => editTime(24)}>
            <Clock3 size={16} />
            {t("24-hour", "24시간")}
          </button>
          <button onClick={() => editTime(12)}>
            <Clock3 size={16} />
            {t("AM/PM", "오전/오후")}
          </button>
        </div>
      )}
      {topic === "confirm" && (
        <>
          <div className="fb-listen">
            <button
              onClick={() => confirm({ status: "success", title: t("Saved", "저장했어요") })}
            >
              <Check size={16} />
              {t("Success", "성공")}
            </button>
            <button
              onClick={() =>
                confirm({
                  status: "error",
                  title: t("Could not save", "저장하지 못했어요"),
                  description: t(
                    "Check your connection and try again.",
                    "연결 상태를 확인하고 다시 시도해 주세요.",
                  ),
                })
              }
            >
              <X size={16} />
              {t("Error", "오류")}
            </button>
          </div>
          <span role="status" className="fb-caption">
            {muted
              ? t("Result sounds off", "결과 효과음 꺼짐")
              : note ||
                t(
                  "Choose Success or Error to hear the cue",
                  "성공 또는 오류를 눌러 효과음을 들어 보세요",
                )}
          </span>
        </>
      )}
    </div>
  );
}
