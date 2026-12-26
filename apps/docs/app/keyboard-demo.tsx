"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { KeyboardTools, ReportMovement } from "./keyboard-tools";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { BottomSheet, FrameClose, type KeyboardBehavior } from "srrr-motion";
import { resolveKeyboardViewport } from "srrr-motion/core";
import { translate, type Language } from "./language";
import { Code } from "./code";
import { replySample } from "./transition-samples";

function notes(lang: Language) {
  const t = translate(lang);
  return [
    ["Mina", t("What time did you reach the lake?", "호수에는 몇 시쯤 도착했어요?")],
    [
      "Jun",
      t(
        "Just before sunset. The last light was incredible.",
        "해 지기 직전이요. 마지막 햇살이 정말 예뻤어요.",
      ),
    ],
    [
      "Ari",
      t("The reflection looks like a watercolor.", "물에 비친 모습이 꼭 수채화 같네요."),
    ],
    ["Sora", t("Is there a quiet spot to sit?", "조용히 앉아 쉴 곳도 있을까요?")],
    [
      "Jun",
      t(
        "Take the trail on the right. There's a bench past the bridge.",
        "오른쪽 산책로로 가세요. 다리를 지나면 벤치가 있어요.",
      ),
    ],
    ["Noah", t("Adding this to my autumn trip!", "가을 여행 일정에 추가할게요!")],
    ["Sol", t("I love the colors here.", "이곳 특유의 색감이 좋아요.")],
    ["Han", t("Can you get there by bus?", "버스로도 갈 수 있나요?")],
    [
      "Mina",
      t("Yes, it's a short walk from the last stop.", "네, 종점에서 조금만 걸으면 돼요."),
    ],
    ["Leo", t("Thanks for sharing the route.", "경로 공유해 주셔서 고마워요.")],
  ];
}

function Messages({ lang, sent }: { lang: Language; sent: string[] }) {
  const rows = [...notes(lang), ...sent.map((line) => [lang === "ko" ? "나" : "You", line])];
  return (
    <div className="reply-messages">
      {rows.map(([name, line], index) => (
        <div key={index} className="reply-line">
          <span aria-hidden="true">{name[0]}</span>
          <div>
            <b>{name}</b>
            <div>{line}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// A labeled diagram for desktops. Only the real sheet below receives input.
function Diagram({
  lang,
  mode,
  raised,
}: {
  lang: Language;
  mode: KeyboardBehavior;
  raised: boolean;
}) {
  const t = translate(lang);
  const height = 420;
  const view = resolveKeyboardViewport({
    width: 280,
    height,
    keyboard: raised ? { x: 0, y: 286, width: 280, height: 134 } : null,
  });
  const visible = !raised
    ? height * 0.62
    : mode === "expand"
      ? view.height
      : mode === "resize"
        ? view.height * 0.62
        : Math.min(view.height, height * 0.62);
  return (
    <div className="reply-sketch" aria-hidden="true">
      <div
        className="reply-sketch-sheet"
        style={{ height: visible, bottom: height - view.height }}
      >
        <b>{t("Comments", "댓글")}</b>
        <div className="reply-peek">
          <Messages lang={lang} sent={[]} />
        </div>
        <div className="reply-prompt">
          <span>{t("Write a reply…", "댓글을 남겨 보세요…")}</span>
          <ArrowUp size={20} />
        </div>
      </div>
      <div className="reply-keys" data-raised={raised}>
        {(lang === "ko"
          ? ["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ", "ㅋㅌㅊㅍㅠㅜㅡ"]
          : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
        ).map((row) => (
          <div key={row}>
            {Array.from(row, (key) => (
              <span key={key}>{key}</span>
            ))}
          </div>
        ))}
        <div>
          <span>123</span>
          <span>{t("space", "간격")}</span>
          <span>↵</span>
        </div>
      </div>
    </div>
  );
}

export function KeyboardDemo({ lang, children }: { lang: Language; children: ReactNode }) {
  const t = translate(lang);
  const [mode, setMode] = useState<KeyboardBehavior>("auto");
  const [raised, setRaised] = useState(true);
  const [measure, setMeasure] = useState(false);
  useEffect(() => {
    function enableForDeviceLink() {
      if (location.hash === "#device") setMeasure(true);
    }
    enableForDeviceLink();
    window.addEventListener("hashchange", enableForDeviceLink);
    return () => window.removeEventListener("hashchange", enableForDeviceLink);
  }, []);
  const [movement, setMovement] = useState<number | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const title = t("Comments", "댓글");
  const label = t("Your reply", "댓글 입력");

  function send() {
    if (composing.current || !draft.trim()) return;
    setSent((previous) => [...previous, draft.trim()]);
    setDraft("");
    field.current?.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      const list = log.current?.parentElement;
      if (list) list.scrollTop = list.scrollHeight;
    });
  }
  return (
    <>
      <ReportMovement.Provider value={measure ? setMovement : null}>
        <div className="widget-demo kb-demo">
          <div className="widget-stage">
            <Diagram lang={lang} mode={mode} raised={raised} />
          </div>
          <div className="widget-notes" id="device">
            <h2>{t("Reply without losing your place", "읽던 자리에서 답장하기")}</h2>
            <p>
              {t(
                "Open a panel, tap a field and type. Turn on measurements to see the gap below the field and dismiss the keyboard without closing the panel.",
                "패널을 열고 입력칸을 누르세요. 실시간 측정을 켜면 입력칸 아래 여백을 확인하고 키보드만 내릴 수 있습니다.",
              )}
            </p>
            <label className="transition-select">
              {t("Sheet height", "시트 높이")}
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as KeyboardBehavior)}
              >
                <option value="auto">{t("Auto · Lift", "자동 · 위로 이동")}</option>
                <option value="expand">
                  {t("Expand · Fill space", "확장 · 공간 채우기")}
                </option>
                <option value="resize">
                  {t("Resize · Keep ratio", "크기 조절 · 비율 유지")}
                </option>
              </select>
            </label>
            <label className="demo-switch">
              <input
                type="checkbox"
                checked={measure}
                onChange={(e) => {
                  setMovement(null);
                  setMeasure(e.target.checked);
                }}
              />
              {t("Live measurements", "실시간 측정")}
            </label>
            <label className="demo-switch">
              <input
                type="checkbox"
                checked={raised}
                onChange={(e) => setRaised(e.target.checked)}
              />
              {t("Preview keyboard", "키보드 미리보기")}
            </label>
            <div className="widget-actions">
              <BottomSheet
                label={title}
                trigger={
                  <>
                    <MessageCircle size={17} />
                    {t("Open comments", "댓글 열기")}
                  </>
                }
                triggerProps={{ className: "primary" }}
                handleLabel={t("Sheet height", "시트 높이")}
                keyboardBehavior={mode}
                snapPoints={[0.62, 0.96]}
                theme={{
                  width: 520,
                  surface: "var(--bg)",
                  color: "var(--text)",
                  padding: 0,
                  handleColor: "var(--muted)",
                }}
                classNames={{ panel: "reply-sheet" }}
                header={
                  <div className="reply-heading">
                    {title}
                    <FrameClose aria-label={t("Close", "닫기")}>
                      <X size={19} />
                    </FrameClose>
                  </div>
                }
                footer={
                  <>
                    <KeyboardTools lang={lang} />
                    <form
                      className="reply-compose"
                      onSubmit={(e) => {
                        e.preventDefault();
                        send();
                      }}
                    >
                      <input
                        ref={field}
                        value={draft}
                        aria-label={label}
                        placeholder={t("Write a reply…", "댓글을 남겨 보세요…")}
                        maxLength={300}
                        enterKeyHint="send"
                        autoComplete="off"
                        onCompositionStart={() => {
                          composing.current = true;
                        }}
                        onCompositionEnd={() => {
                          composing.current = false;
                        }}
                        onChange={(e) => setDraft(e.target.value)}
                      />
                      <button
                        disabled={!draft.trim()}
                        onPointerDown={(e) => e.preventDefault()}
                        aria-label={t("Send reply", "댓글 보내기")}
                      >
                        <ArrowUp size={20} />
                      </button>
                    </form>
                  </>
                }
              >
                <div ref={log} role="log" aria-label={title} aria-relevant="additions">
                  <Messages lang={lang} sent={sent} />
                </div>
              </BottomSheet>
            </div>
            {children}
            <span className="widget-feedback" role="status">
              {measure && movement != null
                ? t(
                    `Page shift on close · ${movement} px`,
                    `닫은 뒤 배경 이동 · ${movement} px`,
                  )
                : t(
                    "Replies stay on this page only.",
                    "작성한 댓글은 이 페이지에만 남습니다.",
                  )}
            </span>
          </div>
        </div>
      </ReportMovement.Provider>
      <p>
        {t(
          "The gap is measured from the last active field to the bottom of the visible area. Negative values indicate overlap. The keyboard button lets you hide it and then tap the field again. Rotate your phone and check that your draft stays put.",
          "입력칸 아래 값은 마지막으로 누른 입력칸 하단에서 보이는 화면 끝까지의 거리입니다. 음수이면 입력칸이 가려진 상태입니다. 키보드 아이콘을 눌러 내린 뒤 다시 입력하고, 가로로 돌려 초안이 유지되는지 확인하세요.",
        )}
      </p>
      <h2>{t("Pin the input to the footer", "입력창을 하단에 고정하기")}</h2>
      <p>
        {t(
          "Put messages in the body and the input in footer. The example uses the mode you chose above.",
          "메시지는 본문에, 입력창은 footer에 넣으세요. 아래 코드는 위에서 선택한 높이 설정을 따릅니다.",
        )}
      </p>
      <Code name="app/page.tsx" source={replySample(lang, mode)} />
    </>
  );
}
