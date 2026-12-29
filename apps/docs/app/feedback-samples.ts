import type { Language } from "./language";

export type FeedbackTopic =
  "srrr-motion-provider" | "toast" | "snackbar" | "confirm" | "dialog" | "time-picker";

export function feedbackSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    srrrMotionProvider: `import { SrrrMotionProvider } from "srrr-motion";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="${lang}">
      <body>
        <SrrrMotionProvider
          lang="${lang}"
          sound={{ volume: 0.28 }}
          haptics
          theme={{ fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 }}
          themes={{
            confirm: { accent: "#20784e", radius: 32, successSize: 86 },
            snackbar: { surface: "#18231f", color: "white", radius: 28 },
          }}
        >
          {children}
        </SrrrMotionProvider>
      </body>
    </html>
  );
}`,
    feedbackRequest: `"use client";

import { useFeedback } from "srrr-motion";

export default function Reminder() {
  const { pickTime, confirm, toast } = useFeedback();

  async function choose() {
    const time = await pickTime({ defaultValue: "09:30" });
    if (!time) return;

    const accepted = await confirm({
      title: "${t("Set a reminder for ", "알림을 설정할까요? ")}" + time,
      onConfirm() {
        localStorage.setItem("reminder", time);
      },
      successMessage: "${t("Reminder saved", "알림을 저장했어요")}",
    });
    if (accepted) toast(time);
  }

  return <button onClick={choose}>${t("Choose time", "시간 선택")}</button>;
}`,
    toastBasic: `import { Toast } from "srrr-motion";

export default function Page() {
  return (
    <Toast
      lang="${lang}"
      trigger="${t("Show toast", "토스트 보기")}"
      message="${t("Added to favorites", "즐겨찾기에 추가했어요")}"
      duration={2400}
      theme={{ surface: "#18231f", color: "white" }}
    />
  );
}`,
    toastUpdate: `"use client";

import { useToast } from "srrr-motion";

export default function Save({ save }: { save: () => Promise<void> }) {
  const toast = useToast();

  async function handleClick() {
    const notice = toast("${t("Saving…", "저장 중…")}", { status: "loading" });
    try {
      await save();
      notice.update("${t("Saved", "저장했어요")}", { status: "success" });
    } catch {
      notice.update("${t("Could not save", "저장하지 못했어요")}", { status: "error", duration: 5000 });
    }
  }

  return <button onClick={handleClick}>${t("Save", "저장")}</button>;
}`,
    snackbarBasic: `"use client";

import { useState } from "react";
import { Snackbar } from "srrr-motion";

export default function Archive() {
  const [archived, setArchived] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button disabled={archived} onClick={() => {
        setArchived(true);
        setOpen(true);
      }}>
        {archived ? "${t("Archived", "보관됨")}" : "${t("Archive", "보관하기")}"}
      </button>
      <Snackbar
        lang="${lang}"
        open={open}
        onOpenChange={setOpen}
        duration={0}
        status="success"
        message="${t("Moved to archive", "보관함으로 옮겼어요")}"
        action={{ label: "${t("Undo", "되돌리기")}", onClick: () => setArchived(false) }}
      />
    </>
  );
}`,
    snackbarQueue: `"use client";

import { useSnackbar } from "srrr-motion";

export default function Archive({ undo }: { undo: () => void }) {
  const snackbar = useSnackbar();
  return (
    <button onClick={() => snackbar("${t("Archived", "보관했어요")}", {
      duration: 8000,
      action: { label: "${t("Undo", "되돌리기")}", onClick: undo },
    })}>
      ${t("Show snackbar", "스낵바 보기")}
    </button>
  );
}`,
    confirmBasic: `"use client";

import { Confirm } from "srrr-motion";

export default function Save({ save }: {
  save: (signal: AbortSignal) => Promise<boolean>
}) {
  return (
    <Confirm
      lang="${lang}"
      trigger="${t("Save", "저장")}"
      title="${t("Save your changes?", "변경 사항을 저장할까요?")}"
      confirmLabel="${t("Save", "저장")}"
      successMessage="${t("Changes saved", "저장했어요")}"
      errorMessage="${t("Could not save. Try again.", "저장하지 못했어요. 다시 시도해 주세요.")}"
      onConfirm={save}
      haptics
      successDuration={1200}
      theme={{ success: "#197144", danger: "#b5323a" }}
    />
  );
}`,
    confirmReport: `"use client";

import { useConfirm } from "srrr-motion";

export default function Report() {
  const confirm = useConfirm();
  return (
    <>
      <button onClick={() => confirm({
        status: "success",
        title: "${t("Export complete", "내보내기 완료")}",
        sound: { volume: 0.24 },
      })}>
        ${t("Show result", "결과 보기")}
      </button>
      <button onClick={() => confirm({
        status: "error",
        title: "${t("Could not export", "내보내지 못했어요")}",
        description: "${t("Check your connection and try again.", "연결 상태를 확인하고 다시 시도해 주세요.")}",
      })}>
        ${t("Show an error", "오류 표시")}
      </button>
    </>
  );
}`,
    dialogBasic: `"use client";

import { useState } from "react";
import { Dialog } from "srrr-motion";

export default function Rename() {
  const [name, setName] = useState("${t("Weekend", "주말")}");

  return (
    <Dialog
      lang="${lang}"
      placement="bottom"
      trigger={name}
      title="${t("Rename reminder", "알림 이름 변경")}"
      validate={data => String(data.get("name")).trim().length < 2
        ? "${t("Enter at least two characters.", "두 글자 이상 입력하세요.")}"
        : null}
      onResult={data => {
        if (data) setName(String(data.get("name")).trim());
      }}
    >
      <label>
        ${t("Name", "이름")}
        <input name="name" required maxLength={40} defaultValue={name} />
      </label>
    </Dialog>
  );
}`,
    dialogTime: `"use client";

import { useState } from "react";
import { Dialog } from "srrr-motion";

export default function Alarm() {
  const [time, setTime] = useState("08:30");
  function save(form: FormData | null) {
    if (form) setTime(String(form.get("time")));
  }

  return (
    <>
      <output>{time}</output>
      <Dialog
        lang="${lang}" title="${t("Choose a time", "시간 선택")}"
        trigger="${t("24-hour", "24시간")}"
        time={{ defaultValue: time }}
        onResult={save}
      />
      <Dialog
        lang="${lang}" title="${t("Choose a time", "시간 선택")}"
        trigger="${t("AM/PM", "오전/오후")}"
        time={{ defaultValue: time }}
        hourCycle={12}
        onResult={save}
      />
    </>
  );
}`,
    dialogRequest: `"use client";

import { useDialog } from "srrr-motion";

export default function Contact({ save }: {
  save: (form: FormData, signal: AbortSignal) => Promise<boolean>
}) {
  const dialog = useDialog();
  return (
    <button onClick={() => dialog({
      title: "${t("Contact details", "연락처")}",
      children: <label>${t("Email", "이메일")}<input type="email" name="email" required /></label>,
      onSubmit: save,
    })}>
      ${t("Edit", "수정")}
    </button>
  );
}`,
    pickerBasic: `import { TimePicker } from "srrr-motion";

export default function Page() {
  return (
    <form>
      <TimePicker
        lang="${lang}"
        name="alarm"
        trigger="${t("Choose a time", "시간 선택")}"
        defaultValue="09:30"
      />
    </form>
  );
}`,
    wheelBasic: `"use client";

import { useState } from "react";
import { TimeWheel } from "srrr-motion";

export default function Bedtime() {
  const [time, setTime] = useState("23:15");
  return (
    <>
      <TimeWheel
        lang="${lang}"
        value={time}
        onValueChange={setTime}
        hourCycle={12}
        min="21:00"
        max="02:00"
        step={15}
        theme={{ surface: "#1b1930", color: "white", selection: "#403961" }}
      />
      <output>{time}</output>
    </>
  );
}`,
    feedbackPreferences: `"use client";

import { useState } from "react";
import { SrrrMotionProvider, useFeedback } from "srrr-motion";

function Preview() {
  const { toast, snackbar } = useFeedback();
  return (
    <>
      <button onClick={() => toast("${t("Draft ready", "초안을 준비했어요")}")}>
        ${t("Plain message", "일반 메시지")}
      </button>
      <button onClick={() => snackbar("${t("Saved", "저장했어요")}", {
        status: "success",
        theme: { radius: 18 },
      })}>
        ${t("Report success", "성공 알림")}
      </button>
    </>
  );
}

export default function Preferences() {
  const [enabled, setEnabled] = useState(true);
  return (
    <SrrrMotionProvider
      lang="${lang}"
      sound={enabled ? { volume: 0.28 } : false}
      themes={{ snackbar: { surface: "#18231f", color: "white", radius: 28 } }}
    >
      <label>
        <input type="checkbox" checked={enabled}
          onChange={event => setEnabled(event.target.checked)} />
        ${t("Sound", "효과음")}
      </label>
      <Preview />
    </SrrrMotionProvider>
  );
}`,
    toastOffline: `"use client";

import { useEffect, useRef } from "react";
import { useToast, type NoticeHandle } from "srrr-motion";

export default function Connection() {
  const toast = useToast();
  const pending = useRef<NoticeHandle | null>(null);

  useEffect(() => {
    function offline() {
      pending.current = toast("${t("You’re offline", "연결이 끊겼어요")}", {
        duration: 0, closable: true, sound: false,
      });
    }
    function online() {
      pending.current?.dismiss();
      pending.current = null;
    }
    if (!navigator.onLine) offline();
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
      online();
    };
  }, [toast]);

  return null;
}`,
    snackbarNext: `"use client";

import { useSnackbar } from "srrr-motion";

export default function Queue() {
  const snackbar = useSnackbar();

  function show() {
    snackbar("${t("Draft saved", "초안을 저장했어요")}", {
      action: { label: "${t("Skip", "건너뛰기")}", onClick: () => next.dismiss() },
    });
    const next = snackbar("${t("Open Drafts to continue editing.", "임시 보관함에서 이어서 편집하세요.")}", {
      duration: 4000,
    });
  }

  return <button onClick={show}>${t("Show tips", "안내 보기")}</button>;
}`,
    confirmDelete: `"use client";

import { useState } from "react";
import { useConfirm } from "srrr-motion";

export default function ClearDraft() {
  const confirm = useConfirm();
  const [draft, setDraft] = useState("${t("Weekend plans", "주말 계획")}");

  async function clear() {
    const accepted = await confirm({
      placement: "center",
      title: "${t("Clear this draft?", "초안을 지울까요?")}",
      description: "${t("You can’t undo this.", "이 작업은 되돌릴 수 없어요.")}",
      confirmLabel: "${t("Clear", "지우기")}",
      destructive: true,
      successDuration: 650,
      theme: { danger: "#ae2637", onDanger: "white" },
    });
    if (accepted) setDraft("");
  }

  return (
    <>
      <textarea aria-label="${t("Draft", "초안")}" value={draft}
        onChange={event => setDraft(event.target.value)} />
      <button disabled={!draft} onClick={clear}>${t("Clear draft", "초안 지우기")}</button>
    </>
  );
}`,
    dialogReminder: `"use client";

import { useState } from "react";
import { useDialog } from "srrr-motion";

export default function Reminder() {
  const dialog = useDialog();
  const [summary, setSummary] = useState("${t("New reminder", "새 알림")}");

  async function edit() {
    const data = await dialog({
      title: "${t("Plan a reminder", "알림 설정")}",
      placement: "bottom",
      initialFocus: "dialog",
      keyboardBehavior: "expand",
      children: <label>${t("Title", "제목")}<input name="title" required maxLength={40} /></label>,
      time: { name: "alarm", defaultValue: "08:30", step: 15 },
      validate: form => String(form.get("title") ?? "").trim()
        ? null : "${t("Enter a title.", "제목을 입력하세요.")}",
    });
    if (!data) return;
    setSummary(String(data.get("title")).trim() + " · " + data.get("alarm"));
  }

  return <button onClick={edit}>{summary}</button>;
}`,
    pickerSlots: `"use client";

import { useState } from "react";
import { useTimePicker } from "srrr-motion";

export default function Appointment() {
  const pickTime = useTimePicker();
  const [time, setTime] = useState("09:30");

  async function choose() {
    const next = await pickTime({
      title: "${t("Book a visit", "방문 예약")}",
      defaultValue: time,
      min: "09:00",
      max: "18:00",
      step: 15,
      minuteOptions: { 12: [], 13: [10, 40] },
      hourCycle: 12,
    });
    if (next !== null) setTime(next);
  }

  return <button onClick={choose}>${t("Visit", "방문")} · {time}</button>;
}`,
    feedbackTheme: `import { Confirm } from "srrr-motion";

export default function Page() {
  return (
    <Confirm
      lang="${lang}"
      trigger="${t("Preview", "미리보기")}"
      title="${t("Save changes?", "변경 사항을 저장할까요?")}"
      theme={{
        surface: "#1b1930", color: "white", radius: 36, width: 360,
        accent: "#c9bcff", onAccent: "#231b43", muted: "#ccc8e0",
        success: "#85e9b6", danger: "#ffaaa3", onDanger: "#341213",
        subtle: "#322f4a", buttonRadius: 999, successSize: 92, offset: 24,
      }}
    />
  );
}`,
  };
}
