import Link from "./doc-link";
import {
  ArrowUpRight,
  Keyboard,
  Expand,
  Blend,
  Palette,
  Spline,
  TicketsPlane,
  ListOrdered,
  ChartSpline,
  PanelsTopLeft,
  BellRing,
  CircleCheck,
  AlarmClock,
} from "lucide-react";
import { BottomSheet, FrameClose } from "srrr-motion";
import { Intro, Pager } from "./intro";
import { Code, InstallCommand } from "./code";
import { Playground } from "./playground";
import { getSamples } from "./samples";
import { href, translate, type Language } from "./language";

export default function Home({ lang }: { lang: Language }) {
  const t = translate(lang);
  return (
    <article>
      <Intro
        lang={lang}
        slug=""
        title="srrr"
        description={t(
          "Bring iOS and Android gestures to React and Next.js with draggable sheets, swipe actions and spring animations.",
          "React와 Next.js에서 iOS와 Android처럼 부드럽게 움직이는 바텀시트, 스와이프 동작과 스프링 애니메이션을 만드세요.",
        )}
      />
      <Playground lang={lang} />
      <section className="prose">
        <h2 id="install">{t("Installation", "설치")}</h2>
        <p>
          {t(
            "Run this in your React or Next.js app. The default styles load automatically.",
            "React 또는 Next.js 앱에서 실행하세요. 기본 스타일은 따로 가져올 필요가 없습니다.",
          )}{" "}
          <Link href={href(lang, "installation") + "#local"}>
            {t("Local install", "로컬 설치")} <ArrowUpRight size={14} />
          </Link>
        </p>
        <InstallCommand />
        <h2 id="usage">{t("Your first sheet", "첫 바텀시트 만들기")}</h2>
        <p>
          {t(
            "Paste this into a Next.js page. Open the sheet and drag its handle from 40% to 90% of the screen. srrr adds the styles and handles the interaction for you.",
            "Next.js 페이지에 붙여 넣고 버튼을 누르세요. 손잡이를 위로 끌면 화면 높이의 40%에서 90%까지 펼쳐집니다. 스타일과 브라우저 동작은 srrr가 처리합니다.",
          )}
        </p>
        <Code name="app/page.tsx" source={getSamples(lang).basic} />
        <div className="demo-row">
          <BottomSheet
            trigger={t("Open bottom sheet", "바텀시트 열기")}
            triggerProps={{ className: "primary" }}
            label={t("Track info", "곡 정보")}
            snapPoints={[0.4, 0.9]}
            handleLabel={t("Sheet height", "시트 높이")}
          >
            <div className="example-stack">
              <h2>Violet Horizon</h2>
              <p>srrr Studio</p>
              <FrameClose className="primary">{t("Close", "닫기")}</FrameClose>
            </div>
          </BottomSheet>
          <Link href={href(lang, "quick-start")}>
            {t("Read the quick start", "빠른 시작 보기")} <ArrowUpRight size={14} />
          </Link>
        </div>
        <h2>{t("Make it yours", "원하는 디자인과 움직임 만들기")}</h2>
        <div className="next-paths">
          <Link href={href(lang, "keyboard")}>
            <Keyboard size={22} />
            <strong>{t("On-screen keyboard", "화면 키보드")}</strong>
            <span>
              {t(
                "Pin a reply above the keyboard or try a long form.",
                "키보드 위에 댓글 입력창을 고정하고 긴 폼을 작성하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "hero")}>
            <Expand size={22} />
            <strong>useHero</strong>
            <span>
              {t(
                "Open a thumbnail as a full card and return to its starting point.",
                "썸네일을 상세 카드로 펼쳤다가 원래 자리로 돌려보세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "fade-zoom")}>
            <Blend size={22} />
            <strong>{t("Fade and zoom", "페이드와 줌")}</strong>
            <span>
              {t(
                "Tune movement, scale and opacity for entry and exit.",
                "등장과 퇴장에 쓸 이동 거리, 크기와 투명도를 조절하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "styling")}>
            <Palette size={22} />
            <strong>{t("Style studio", "스타일 스튜디오")}</strong>
            <span>
              {t(
                "Choose a shape, adjust the handle and copy your theme.",
                "형태와 손잡이를 바꾸고 완성된 테마를 복사하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "motion-lab")}>
            <TicketsPlane size={22} />
            <strong>{t("Motion lab", "모션 랩")}</strong>
            <span>
              {t(
                "Swipe through a wallet and compare iOS and Android motion profiles.",
                "탑승권을 넘겨 보며 iOS와 Android 모션 설정을 비교하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "custom-dialog")}>
            <Spline size={22} />
            <strong>{t("Custom motion", "커스텀 모션")}</strong>
            <span>
              {t(
                "Start with your own markup and animate it with a spring.",
                "직접 만든 화면에 스프링 애니메이션을 연결하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "reorder")}>
            <ListOrdered size={22} />
            <strong>{t("Drag to reorder", "드래그 정렬")}</strong>
            <span>
              {t(
                "Move a stop on a trip using a grip, taps or the keyboard.",
                "여행 일정을 끌기, 탭, 키보드로 바꿔 보세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "swipe-actions")}>
            <PanelsTopLeft size={22} />
            <strong>{t("Native UI", "네이티브 UI")}</strong>
            <span>
              {t(
                "Try row actions, pull to refresh and spring-driven selection.",
                "행 밀기, 당겨서 새로고침, 선택 표시를 체험하세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "srrr-motion-provider")}>
            <BellRing size={22} />
            <strong>{t("Feedback", "피드백")}</strong>
            <span>
              {t(
                "Chain a question, a time and an Undo action in one example.",
                "한 예제에서 시간 선택과 확인, 실행 취소를 이어 봅니다.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "confirm")}>
            <CircleCheck size={22} />
            <strong>Confirm</strong>
            <span>
              {t(
                "Listen to success and error cues and retry a failed save.",
                "성공음과 실패음을 듣고 저장 실패 후 다시 시도해 보세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "time-picker")}>
            <AlarmClock size={22} />
            <strong>TimePicker</strong>
            <span>
              {t(
                "Spin the hour and minute wheels or change the interval.",
                "시와 분을 움직이고 휠의 시간 간격을 바꿔 보세요.",
              )}
            </span>
          </Link>
          <Link href={href(lang, "core")}>
            <ChartSpline size={22} />
            <strong>srrr-motion/core</strong>
            <span>
              {t(
                "Inspect a spring frame by frame and reuse it in your own UI.",
                "스프링을 시간별로 살펴보고 직접 만든 화면에 적용하세요.",
              )}
            </span>
          </Link>
        </div>
      </section>
      <Pager lang={lang} slug="" />
    </article>
  );
}
