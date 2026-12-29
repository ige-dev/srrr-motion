import type { Language } from "./language";

export type FeedbackTopic =
  "feedback-provider" | "toast" | "snackbar" | "confirm" | "dialog" | "time-picker";

export function feedbackSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    feedbackProvider: `import { FeedbackProvider } from "srrr-motion";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="${lang}">
      <body>
        <FeedbackProvider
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
        </FeedbackProvider>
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
