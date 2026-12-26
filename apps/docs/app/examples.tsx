"use client";

import { translate, type Language } from "./language";
import { useState } from "react";
import { BottomSheet, Modal, FrameClose, useFrame } from "srrr-motion";

function AdjustHeight({ lang }: { lang: Language }) {
  const t = translate(lang);
  const { snapIndex, snapTo, close } = useFrame();
  return (
    <div className="example-stack">
      <h2>
        {t("Current height", "현재 높이")} {snapIndex === 0 ? "30%" : "90%"}
      </h2>
      <div className="demo-row">
        <button onClick={() => snapTo(snapIndex === 0 ? 1 : 0)}>
          {snapIndex === 0 ? t("Expand", "펼치기") : t("Collapse", "접기")}
        </button>
        <button className="secondary" onClick={close}>
          {t("Close", "닫기")}
        </button>
      </div>
    </div>
  );
}

export function HeightDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  return (
    <BottomSheet
      label={t("Resize sheet", "높이 변경")}
      trigger={t("Change height", "높이 변경하기")}
      triggerProps={{ className: "primary" }}
      snapPoints={[0.3, 0.9]}
      handleLabel={t("Sheet height", "시트 높이")}
    >
      <AdjustHeight lang={lang} />
    </BottomSheet>
  );
}

export function EditDemo({ lang }: { lang: Language }) {
  const t = translate(lang);
  const [name, setName] = useState("srrr Studio");
  const [draft, setDraft] = useState(name);
  const [open, setOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  return (
    <div className="demo-row">
      <BottomSheet
        label={t("Edit profile", "프로필 수정")}
        trigger={t("Edit profile", "프로필 수정")}
        triggerProps={{ className: "primary" }}
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(name);
          if (next || !locked) setOpen(next);
        }}
        snapPoints={[0.55, 0.92]}
        handleLabel={t("Sheet height", "시트 높이")}
        header={<h2>{t("Edit profile", "프로필 수정")}</h2>}
      >
        <form
          className="example-stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            setName(draft.trim());
            setLocked(false);
            setOpen(false);
          }}
        >
          <label>
            {t("Display name", "표시 이름")}
            <input
              required
              maxLength={32}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <div className="demo-row">
            <Modal
              label={t("Help", "도움말")}
              trigger={t("Open help", "도움말 열기")}
              triggerProps={{ className: "secondary" }}
            >
              <div className="example-stack">
                <h2>{t("Help", "도움말")}</h2>
                <p>
                  {t(
                    "Your playlist shows this name. Enter up to 32 characters.",
                    "표시 이름은 재생 목록에서 보입니다. 32자까지 입력할 수 있습니다.",
                  )}
                </p>
                <FrameClose>{t("Back", "돌아가기")}</FrameClose>
              </div>
            </Modal>
            <button
              type="button"
              className="secondary"
              aria-pressed={locked}
              onClick={() => setLocked(!locked)}
            >
              {locked
                ? t("Unlock dismissal", "닫기 잠금 해제")
                : t("Lock dismissal", "닫기 잠금")}
            </button>
          </div>
          <div className="demo-row">
            <button type="submit" disabled={!draft.trim()}>
              {t("Save", "저장")}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setLocked(false);
                setOpen(false);
              }}
            >
              {t("Cancel", "취소")}
            </button>
          </div>
        </form>
      </BottomSheet>
      <span aria-live="polite">
        {t("Display name", "표시 이름")} · {name}
      </span>
    </div>
  );
}
