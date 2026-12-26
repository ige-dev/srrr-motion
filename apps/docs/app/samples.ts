import type { Language } from "./language";

export function getSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    basic: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <BottomSheet
      label="${t("Track info", "곡 정보")}"
      trigger="${t("Open bottom sheet", "바텀시트 열기")}"
      snapPoints={[0.4, 0.9]}
      handleLabel="${t("Sheet height", "시트 높이")}"
    >
      <h2>Violet Horizon</h2>
      <p>srrr Studio</p>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </BottomSheet>
  );
}`,
    controlled: `"use client";

import { useState } from "react";
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Filter() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <>
      <button onClick={() => setOpen(true)}>${t("Filters", "필터")}</button>
      <BottomSheet
        label="${t("Search filters", "검색 필터")}"
        open={open}
        onOpenChange={setOpen}
        snapPoints={[0.35, 0.65, 0.95]}
        snapIndex={step}
        onSnapChange={setStep}
        header={<h2>${t("Search filters", "검색 필터")}</h2>}
        footer={<FrameClose>${t("Apply", "적용")}</FrameClose>}
      >
        <button onClick={() => setStep(2)}>${t("Show all filters", "모든 필터 보기")}</button>
      </BottomSheet>
    </>
  );
}`,
    modal: `import { Modal, FrameClose } from "srrr-motion";

export default function Confirm() {
  return (
    <Modal label="${t("Confirm save", "저장 확인")}" trigger="${t("Open dialog", "확인창 열기")}" dismissible={false}>
      <h2>${t("Review your changes", "변경 내용을 확인하세요")}</h2>
      <p>${t("Confirm when you are ready.", "검토가 끝났다면 아래 버튼을 눌러 주세요.")}</p>
      <FrameClose>${t("Confirm", "확인")}</FrameClose>
    </Modal>
  );
}`,
    drawer: `import { Drawer, FrameClose } from "srrr-motion";

export default function Menu() {
  return (
    <Drawer label="${t("Menu", "메뉴")}" side="left" trigger="${t("Open menu", "메뉴 열기")}"
      header={<h2>${t("My menu", "내 메뉴")}</h2>} footer={<FrameClose>${t("Close menu", "메뉴 닫기")}</FrameClose>}>
      <nav><a href="/">${t("Home", "홈")}</a></nav>
    </Drawer>
  );
}`,
    nextMenu: `"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Drawer, FrameClose, useFrame } from "srrr-motion";

function ProfileLink() {
  const router = useRouter();
  const { closeThen } = useFrame();
  const href = "/profile";
  return (
    <Link href={href} onNavigate={(event) => {
      event.preventDefault();
      closeThen(() => router.push(href));
    }}>
      ${t("My profile", "내 프로필")}
    </Link>
  );
}

export default function AccountMenu() {
  return (
    <Drawer label="${t("Account", "계정")}" trigger="${t("Open account", "계정 열기")}" side="left"
      footer={<FrameClose>${t("Close", "닫기")}</FrameClose>}>
      <ProfileLink />
    </Drawer>
  );
}`,
    frame: `import { Frame, FrameClose } from "srrr-motion";

export default function Details() {
  return (
    <Frame placement="bottom" label="${t("Details", "상세 정보")}" trigger="${t("View details", "정보 보기")}"
      header={<strong>${t("Album details", "앨범 정보")}</strong>}
      footer={<FrameClose>${t("Done", "완료")}</FrameClose>}>
      <p>Violet Horizon · srrr Studio</p>
    </Frame>
  );
}`,
    hook: `"use client";

import { BottomSheet, useFrame } from "srrr-motion";

function Controls() {
  const { snapTo, snapIndex, close } = useFrame();
  return (
    <div>
      <button onClick={() => snapTo(snapIndex === 0 ? 1 : 0)}>
        {snapIndex === 0 ? "${t("Expand", "펼치기")}" : "${t("Collapse", "접기")}"}
      </button>
      <button onClick={close}>${t("Close", "닫기")}</button>
    </div>
  );
}

export default function Details() {
  return (
    <BottomSheet label="${t("Details", "상세 정보")}" trigger="${t("Details", "자세히")}" snapPoints={[0.3, 0.9]}>
      <Controls />
    </BottomSheet>
  );
}`,
    spring: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Library() {
  return (
    <BottomSheet label="${t("Library", "보관함")}" trigger="${t("Open library", "보관함 열기")}"
      spring={{ stiffness: 420, damping: 38, mass: 1 }}>
      <h2>${t("Library", "보관함")}</h2>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </BottomSheet>
  );
}`,
    style: `import { Modal, FrameClose } from "srrr-motion";

export default function CustomModal() {
  return (
    <Modal
      label="${t("Notification", "알림")}"
      trigger="${t("Open notification", "알림 열기")}"
      theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360 }}
    >
      <h2>${t("Playback finished.", "재생이 끝났습니다.")}</h2>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </Modal>
  );
}`,
    themeParts: `import { BottomSheet, FrameClose, type FrameTheme } from "srrr-motion";

const menu = {
  surface: "#1b1930",
  color: "white",
  width: 360,
  radius: 16,
  safeBottom: 8,
  actionGap: 12,
  divider: "#ffffff36",
  lineHeight: 1.6,
  footerPadding: 4,
} satisfies FrameTheme;

export default function TrackMenu() {
  return (
    <BottomSheet label="${t("Track menu", "곡 메뉴")}" trigger="${t("Open menu", "곡 메뉴 열기")}"
      variant="actions" theme={menu}
      footer={<FrameClose>${t("Cancel", "취소")}</FrameClose>}>
      <FrameClose>${t("Play next", "다음에 재생")}</FrameClose>
      <FrameClose>${t("Save track", "곡 저장")}</FrameClose>
    </BottomSheet>
  );
}`,
    scroll: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Playlist() {
  return (
    <BottomSheet label="${t("Playlist", "재생 목록")}" trigger="${t("Open playlist", "목록 열기")}"
      snapPoints={[0.45, 0.9]}
      header={<h2>${t("Playlist", "재생 목록")}</h2>}
      footer={<FrameClose>${t("Done", "완료")}</FrameClose>}>
      <ol>
        {Array.from({ length: 40 }, (_, i) => <li key={i}>${t("Track", "트랙")} {i + 1}</li>)}
      </ol>
    </BottomSheet>
  );
}`,
    server: `import { Modal, FrameClose } from "srrr-motion";

async function ServerDetails() {
  const title = await Promise.resolve("Violet Horizon");
  return <p>${t("Track from the server ·", "서버에서 읽은 곡 이름은")} {title}${t("", "입니다.")}</p>;
}

export default function Page() {
  return (
    <Modal label="${t("Track details", "곡 상세")}" trigger="${t("Show server data", "서버 데이터 보기")}">
      <ServerDetails />
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </Modal>
  );
}`,
    nested: `import { BottomSheet, Modal, FrameClose } from "srrr-motion";

export default function Profile() {
  return (
    <BottomSheet label="${t("Edit profile", "프로필 수정")}" trigger="${t("Edit profile", "프로필 수정")}"
      snapPoints={[0.55, 0.92]}>
      <label>${t("Display name", "표시 이름")} <input defaultValue="srrr Studio" /></label>
      <Modal label="${t("Help", "도움말")}" trigger="${t("Open help", "도움말 열기")}">
        <p>${t("Your name appears in the playlist.", "표시 이름은 재생 목록에서 보입니다.")}</p>
        <FrameClose>${t("Back", "돌아가기")}</FrameClose>
      </Modal>
      <FrameClose>${t("Close editor", "편집 닫기")}</FrameClose>
    </BottomSheet>
  );
}`,

    actions: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Actions() {
  return (
    <BottomSheet
      label="${t("Track actions", "곡 메뉴")}"
      trigger="${t("Open actions", "메뉴 열기")}"
      variant="actions"
      theme={{ color: "#165acf", radius: 18 }}
      footer={<FrameClose>${t("Cancel", "취소")}</FrameClose>}
    >
      <FrameClose>${t("Play next", "다음에 재생")}</FrameClose>
      <FrameClose>${t("Add to queue", "대기열에 추가")}</FrameClose>
    </BottomSheet>
  );
}`,
    floating: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function FloatingCard() {
  return (
    <BottomSheet
      label="${t("Listening session", "음악 감상")}"
      trigger="${t("Open card", "카드 열기")}"
      variant="floating"
      inset={14}
      handle={{ size: 36, placement: "overlay" }}
      theme={{
        surface: "#17152a", color: "white", radius: 28,
        handleColor: "#b8aaff", backdrop: "rgb(16 12 32 / 55%)",
        handleLength: 52, handleThickness: 5,
        bodyPadding: "40px 24px 24px",
      }}
    >
      <h2>Violet Horizon</h2>
      <FrameClose>${t("Close", "닫기")}</FrameClose>
    </BottomSheet>
  );
}`,
    map: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function MapPanel() {
  return (
    <div style={{ position: "relative", height: 420 }}>
      <button>${t("Map controls", "지도 조작")}</button>
      <BottomSheet
        scope="container"
        backdrop={false}
        defaultOpen
        trigger="${t("Show places", "장소 보기")}"
        label="${t("Nearby", "주변 장소")}"
        snapPoints={[0.4, 0.67, 0.92]}
        variant="floating"
        inset={14}
        handle={{ size: 32 }}
        theme={{ handleColor: "#181d24", handleLength: 52 }}
      >
        <h2>${t("Willow Park", "버드나무 공원")}</h2>
        <FrameClose>${t("Close", "닫기")}</FrameClose>
      </BottomSheet>
    </div>
  );
}`,
    custom: `import { MotionFrame, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      label="${t("Sleep timer", "취침 타이머")}"
      trigger="${t("Open timer card", "타이머 카드 열기")}"
      from={{ y: -120, scale: 0.92, rotate: -5, opacity: 0 }}
      to={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      spring={{ stiffness: 330, damping: 29 }}
      drag={{
        axis: "y", distance: -120,
        handle: <div style={{ padding: 16 }}>${t("Swipe up to close", "위로 밀어 닫기")} ↑</div>
      }}
      theme={{ surface: "#201c37", color: "#fff",
        radius: 28, width: "min(340px, 86vw)" }}
    >
      <div style={{ padding: 24 }}>
        <h2>${t("Sleep timer", "취침 타이머")}</h2>
        <p>${t("Playback ends in 30 minutes.", "30분 후에 재생이 끝납니다.")}</p>
        <FrameClose>${t("Close", "닫기")}</FrameClose>
      </div>
    </MotionFrame>
  );
}`,
    motionFrame: `"use client";

import { useState } from "react";
import { motion, useTransform } from "motion/react";
import { useMotionFrame } from "srrr-motion/motion";

export default function CustomDialog() {
  const [open, setOpen] = useState(false);
  const { present, progress, dialogProps, dragProps } = useMotionFrame({
    open,
    onDismiss: () => setOpen(false),
    onBackdropClick: () => setOpen(false),
    axis: "x",
    distance: 240,
    spring: { stiffness: 360, damping: 32 }
  });
  const x = useTransform(progress, [0, 1], [240, 0]);
  const rotate = useTransform(progress, [0, 1], [8, 0]);

  return (
    <>
      <button aria-haspopup="dialog" aria-expanded={open} onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        setOpen(true);
      }}>${t("Open card", "카드 열기")}</button>
      {present && (
        <dialog {...dialogProps} aria-label="${t("Now playing", "재생 중")}"
          style={{ background: "transparent", border: 0, padding: 0, overflow: "visible" }}>
          <motion.section style={{ x, rotate, opacity: progress,
            background: "#201b40", color: "white", padding: 28, borderRadius: 24 }}>
            <div {...dragProps}>${t("Drag right to close", "오른쪽으로 밀어 닫기")} →</div>
            <h2>Violet Horizon</h2>
            <button onClick={() => setOpen(false)}>${t("Close", "닫기")}</button>
          </motion.section>
        </dialog>
      )}
    </>
  );
}`,
    native: `"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function Slider() {
  const { value, start, jump, stop } = useNativeMotion(0, {
    spring: { stiffness: 200, damping: 20 }
  });

  return (
    <div>
      <motion.div style={{ x: value, width: 32, height: 32,
        background: "#288858", borderRadius: 16 }} />
      <button onClick={() => start(160)}>${t("Move", "이동")}</button>
      <button onClick={() => start(0)}>${t("Return", "돌아오기")}</button>
      <button onClick={stop}>${t("Stop", "멈춤")}</button>
      <button onClick={() => jump(0)}>${t("Reset", "초기화")}</button>
    </div>
  );
}`,
  } as const;
}
