import { Options } from "./options";
import Link from "./doc-link";
import { pageMeta } from "./site-meta";
import { Download } from "lucide-react";
import { notFound } from "next/navigation";
import { Drawer, BottomSheet, Modal, Frame, FrameClose } from "srrr-motion";
import { getPages, type Topic } from "./routes";
import { href, translate, type Language } from "./language";
import { Intro, Pager } from "./intro";
import { Playground } from "./playground";
import { InstallCommand, Code } from "./code";
import { EditDemo, HeightDemo } from "./examples";
import { Table, Reference } from "./api-table";
import { getSamples } from "./samples";
import { Guide } from "./guides";
import { Studio } from "./studio";
import { MotionGuide } from "./motion-guide";
import { AdvancedGuide } from "./advanced-guide";
import { PanGuide } from "./pan-guide";
import { MotionLab } from "./motion-lab";
import { WidgetGuide } from "./widget-guide";
import { FeedbackGuide } from "./feedback-guide";
import "./feedback.css";
import { CoreGuide } from "./core-guide";
import { TransitionGuide } from "./transition-guide";
import "./advanced.css";
import "./widgets.css";
import "./transitions.css";

const descriptions = {
  "srrr-motion-provider": [
    "Show a message, ask a question or collect a time from a button anywhere in your app. One provider manages the order, language and theme.",
    "어느 화면에서든 버튼을 눌러 알림을 띄우고, 필요한 답이나 시간을 받아 보세요. 하나의 프로바이더가 표시 순서와 언어, 테마를 관리합니다.",
  ],
  toast: [
    "Show a short message at the top of the screen. Set status to success or error to play a result sound.",
    "화면 위쪽에 짧은 문구만 표시합니다. status에 success 또는 error를 지정하면 결과에 맞는 효과음이 납니다.",
  ],
  snackbar: [
    "Pair a message with one useful action at the bottom of the screen. Archive an item and try Undo before the bar closes.",
    "화면 아래쪽에 알림과 함께 바로 실행할 수 있는 버튼을 표시합니다. 항목을 보관한 다음 알림이 닫히기 전에 되돌려 보세요.",
  ],
  confirm: [
    "Ask for confirmation on a floating card. A check mark signals success. A failed request offers a retry and can vibrate on supported devices.",
    "하단 카드에서 변경을 확인합니다. 저장하면 체크가 나타나고 실패하면 다시 시도할 수 있습니다. 지원 기기에서는 오류를 진동으로도 알립니다.",
  ],
  dialog: [
    "Collect a name or time in a modal or sheet. Use a 24-hour wheel by default, or add AM/PM. Invalid entries stay editable.",
    "모달이나 바텀시트에서 이름과 시간을 입력받습니다. 기본 시간 휠은 24시간제이며 오전/오후도 선택할 수 있습니다. 오류가 나도 입력값은 유지됩니다.",
  ],
  "time-picker": [
    "Choose any minute from 00:00 to 23:59 by dragging, tapping or using the arrow keys. Switch to AM/PM or set a minute interval.",
    "휠을 끌거나 숫자를 눌러 00:00부터 23:59까지 선택하세요. 방향키로 조절하거나 오전/오후 표시와 분 간격을 바꿀 수 있습니다.",
  ],
  keyboard: [
    "Keep a reply field above the keyboard. Let a long form scroll to the active field and return the sheet to its original height after typing.",
    "키보드 위에 댓글 입력창을 고정합니다. 긴 폼에서는 선택한 입력칸이 보이도록 스크롤하고 키보드를 닫으면 원래 높이로 돌아갑니다.",
  ],
  hero: [
    "Expand a thumbnail into a detail view and bring it back. Two refs connect the elements, even when their sizes and corner radii differ.",
    "썸네일을 상세 화면으로 펼쳤다가 원래 자리로 돌려보세요. 크기와 모서리 반경이 달라도 ref 두 개로 연결할 수 있습니다.",
  ],
  "fade-zoom": [
    "Fade in a hint, lift a notification or zoom a card. Use one boolean to handle both entry and exit.",
    "안내 문구를 서서히 나타내거나 알림을 띄우고 카드를 확대하세요. 하나의 상태 값으로 등장과 퇴장을 제어합니다.",
  ],
  "scroll-area": [
    "Keep content scrolling naturally inside a frame or your own layout. Choose when a slim SimpleBar thumb appears.",
    "패널이나 직접 만든 화면 안에서 자연스럽게 스크롤하세요. 얇은 SimpleBar 표시가 나타나는 시점을 고를 수 있습니다.",
  ],
  "swipe-actions": [
    "Reveal row actions with a swipe or a button. Vertical scrolling, keyboard access and focus recovery stay available.",
    "행을 옆으로 밀거나 버튼을 눌러 작업을 꺼내세요. 세로 스크롤과 키보드 조작, 포커스 복귀도 지원합니다.",
  ],
  "pull-to-refresh": [
    "Pull down from the top of a list to request fresh data. Handle slow responses, retries and cancellation.",
    "목록 맨 위에서 아래로 당겨 데이터를 갱신하세요. 느린 응답, 재시도, 취소까지 다룹니다.",
  ],
  "segmented-control": [
    "Choose one option in a compact radio group. A spring moves the highlight to the selected value.",
    "작은 공간에서 항목 하나를 고르세요. 선택한 값에 맞춰 강조 표시가 부드럽게 움직입니다.",
  ],
  reorder: [
    "Rearrange a list by dragging, tapping or using the keyboard. Keep full control of the data and markup.",
    "끌기, 탭, 키보드로 목록의 순서를 바꾸세요. 데이터와 화면 구조는 직접 제어할 수 있습니다.",
  ],
  core: [
    "Sample the same springs used by srrr, trace a custom path and choose a resting point. The math runs on the server, too.",
    "srrr의 스프링으로 시간별 위치를 구하고 경로와 정지 지점을 만들어 보세요. 계산은 서버에서도 실행됩니다.",
  ],
  "core-api": [
    "A field guide to every function in srrr-motion/core. Check the input units, return values and edge cases before wiring up your own controls.",
    "srrr-motion/core에서 가져올 수 있는 함수를 모두 정리했습니다. 직접 컨트롤을 만들 때 입력 단위, 반환값, 경계 동작을 확인하세요.",
  ],
  installation: [
    "Add srrr-motion to an existing React or Next.js app using npm or a local build.",
    "기존 React 또는 Next.js 앱에 npm이나 로컬 파일로 srrr-motion을 설치합니다.",
  ],
  "quick-start": [
    "Open your first bottom sheet, then decide when to control its state yourself.",
    "첫 바텀시트를 만들고, 필요에 따라 열림 상태와 높이를 직접 제어합니다.",
  ],
  "bottom-sheet": [
    "Bring content up from the bottom. Let people drag the sheet between heights and scroll a long list inside it.",
    "아래에서 끌어 올리는 패널입니다. 원하는 높이에 멈추고 긴 본문은 독립적으로 스크롤합니다.",
  ],
  modal: [
    "Use a centered dialog for a single decision, such as confirming a change.",
    "중앙에 대화상자를 띄워 한 가지 작업이나 결정을 요청합니다.",
  ],
  drawer: [
    "Slide a menu or settings panel in from the left or right edge.",
    "화면의 왼쪽 또는 오른쪽에서 메뉴와 설정 패널을 엽니다.",
  ],
  frame: [
    "Compose a trigger, a backdrop and a panel with your own layout.",
    "열기 버튼, 배경과 패널을 조합해 원하는 구조로 만듭니다.",
  ],
  styling: [
    "Try a layout, tune its colors and handle, then copy the code for your app.",
    "형태를 고르고 색상과 손잡이를 조절한 뒤 바로 사용할 코드를 복사하세요.",
  ],
  "motion-lab": [
    "Swipe through boarding passes. Compare two spring profiles, tune the feel of a flick and open the selected pass at three heights.",
    "탑승권을 좌우로 밀어 두 가지 스프링의 차이를 느껴 보세요. 손을 뗀 뒤의 움직임을 조절하고 탑승권을 세 단계로 펼칠 수 있습니다.",
  ],
  "pan-motion": [
    "Drag a panorama, let it coast and touch it again to stop. Control the travel with a single pixel value.",
    "풍경을 밀어 관성으로 움직이다가 다시 터치해 멈춰 보세요. 픽셀 값 하나로 이동을 제어합니다.",
  ],
  "snap-motion": [
    "Build swipe actions, carousels and draggable controls with a single value measured in pixels.",
    "픽셀 단위의 값 하나로 밀어서 여는 메뉴, 카드 슬라이더, 드래그 컨트롤을 만들어 보세요.",
  ],
  sequences: [
    "Chain spring movements, interrupt them at any point and choose what happens on completion.",
    "여러 스프링 동작을 순서대로 재생하고, 도중에 멈추거나 완료 후 실행할 작업을 정하세요.",
  ],
  "custom-dialog": [
    "Design a dialog in a Server Component. Choose where it starts, how it moves and what appears inside.",
    "서버 컴포넌트에서 직접 만든 창의 시작 위치와 움직임, 내부 화면을 정하세요.",
  ],
  "motion-frame": [
    "Give your own dialog a spring, a drag gesture and a complete exit animation.",
    "직접 디자인한 대화상자에 스프링과 드래그, 닫기 애니메이션을 연결합니다.",
  ],
  "native-motion": [
    "Animate one number and use it for position, scale, opacity or any other visual property.",
    "숫자 하나를 부드럽게 바꾸고 위치, 크기나 투명도에 연결합니다.",
  ],
  "snap-points": [
    "Choose the heights where a bottom sheet comes to rest.",
    "시트가 멈출 높이를 정하고 드래그나 버튼으로 바꿉니다.",
  ],
  gestures: [
    "Learn when a gesture moves the sheet and when it scrolls the content.",
    "손잡이, 헤더, 본문에서 드래그와 스크롤이 어떻게 동작하는지 알아봅니다.",
  ],
  spring: [
    "Adjust how quickly the panel moves and how much it bounces before it settles.",
    "강성, 감쇠, 질량을 조절해 화면 전환의 속도와 반동을 결정합니다.",
  ],
  accessibility: [
    "Make each task possible with a keyboard, a screen reader and reduced motion.",
    "키보드와 화면 읽기 도구를 사용하거나 동작을 줄여도 모든 작업을 마칠 수 있게 설계합니다.",
  ],
  api: [
    "Find types, defaults and event details for each component.",
    "컴포넌트별 속성, 타입, 기본값과 콜백을 확인하세요.",
  ],
  "use-frame": [
    "Read the current height or close the nearest panel from a child component.",
    "패널 안에서 가장 가까운 프레임의 높이를 확인하고 동작을 제어합니다.",
  ],
  changelog: [
    "Review changes by version and learn how to update your app.",
    "버전별 변경 사항과 기존 프로젝트에 적용하는 방법을 확인하세요.",
  ],
  playground: [
    "Drag the handle, adjust the spring and open Code to copy your configuration.",
    "손잡이를 끌거나 설정을 조정한 뒤 코드 보기를 눌러 현재 구성을 복사하세요.",
  ],
  examples: [
    "Try a profile form, a nested dialog and keyboard controls for sheet height.",
    "폼과 중첩 모달, 높이 조절 버튼을 키보드와 터치로 확인하세요.",
  ],
} satisfies Record<Topic, [string, string]>;

export type ArticleProps = { params: Promise<{ slug: string }> };
export function articleParams() {
  return Object.keys(descriptions).map((slug) => ({ slug }));
}
export function articleMetadata(lang: Language, slug: string) {
  if (!Object.hasOwn(descriptions, slug)) notFound();
  return {
    ...pageMeta(lang, slug),
    title: getPages(lang).find((p) => p.slug === slug)?.title,
    description: translate(lang)(...descriptions[slug as Topic]),
  };
}

export function Article({ slug, lang }: { slug: string; lang: Language }) {
  if (!Object.hasOwn(descriptions, slug)) notFound();
  const topic = slug as Topic;
  return (
    <article>
      <Intro lang={lang} slug={topic} description={translate(lang)(...descriptions[topic])} />
      {topic === "playground" && <Playground lang={lang} />}
      {topic === "motion-lab" && <MotionLab lang={lang} />}
      {topic === "styling" && <Studio lang={lang} />}
      <section className="prose">
        <Content topic={topic} lang={lang} />
      </section>
      <Pager lang={lang} slug={topic} />
    </article>
  );
}

const triggerProps = { className: "primary" };

function Content({ topic, lang }: { topic: Topic; lang: Language }) {
  const t = translate(lang);
  const samples = getSamples(lang);
  switch (topic) {
    case "keyboard":
    case "hero":
    case "fade-zoom":
      return <TransitionGuide lang={lang} topic={topic} />;
    case "installation":
      return (
        <>
          <h2>{t("Install from npm", "npm으로 설치하기")}</h2>
          <p>
            {t(
              "Run the command below in the folder that contains your app’s package.json. To try the exact build used by this guide, download the ",
              "앱의 package.json이 있는 폴더에서 아래 명령을 실행하세요. 이 문서와 똑같은 버전을 시험하려면 ",
            )}
            <a href="#local">{t("local archive", "로컬 파일")}</a>
            {t(".", "을 사용하세요.")}
          </p>
          <InstallCommand />
          <p>
            {t(
              "npm installs a compatible version of Motion by default. If your package manager skips peer dependencies, add motion explicitly. Styles are included automatically.",
              "기본 npm 설정은 호환되는 Motion도 함께 설치합니다. 피어 의존성 설치를 끈 경우 motion을 직접 추가하세요. 스타일은 자동으로 적용됩니다.",
            )}
          </p>
          <p>
            <a href="https://www.npmjs.com/package/srrr-motion">
              {t("Package on npm", "npm 패키지")}
            </a>
            {" · "}
            <a href="https://github.com/ige-dev/srrr-motion">
              {t("Source on GitHub", "GitHub 소스")}
            </a>
          </p>
          <h2>{t("Check your setup", "설치 확인하기")}</h2>
          <Code name="Terminal" source="npm ls srrr-motion motion react react-dom" />
          <p>
            {t(
              "Look for one compatible React and React DOM pair. A missing Motion peer usually means automatic peer installation was disabled. See the compatibility table below.",
              "React와 React DOM의 버전이 같은지 확인하세요. Motion이 목록에 없다면 피어 의존성 자동 설치를 꺼 두었을 수 있습니다. 아래 지원 환경 표에서 버전을 확인하세요.",
            )}
          </p>
          <Table
            head={[t("Import path", "가져올 경로"), t("Use it for", "용도")]}
            rows={[
              [
                "srrr-motion",
                t(
                  "Start here for BottomSheet, Modal, Drawer and the other components.",
                  "BottomSheet, Modal, Drawer 같은 컴포넌트는 여기에서 가져오세요.",
                ),
              ],
              [
                "srrr-motion/motion",
                t(
                  "Build a custom interaction with client hooks such as useHero and useFadeUp.",
                  "useHero, useFadeUp 등 클라이언트 훅으로 원하는 모션을 만드세요.",
                ),
              ],
              [
                "srrr-motion/core",
                t(
                  "Calculate a spring, a snap target or a keyboard viewport without React.",
                  "React 없이 스프링, 스냅 위치, 키보드가 열린 화면 영역을 계산하세요.",
                ),
              ],
            ]}
          />
          <h2 id="local">{t("Install a local build", "로컬 파일로 설치하기")}</h2>
          <p>
            {t(
              "Download the file, place it next to your app’s package.json and run the command below. The imports are identical for both methods.",
              "아래 파일을 내려받아 앱의 package.json 옆에 놓고 명령을 실행하세요. 어느 방법으로 설치해도 import 경로는 같습니다.",
            )}
          </p>
          <div className="demo-row">
            <a
              href="/srrr-motion.tgz"
              download="srrr-motion.tgz"
              className="download-package"
            >
              <Download size={17} />
              {t("Download srrr-motion.tgz", "srrr-motion.tgz 다운로드")}
            </a>
          </div>
          <Code name="Terminal" source="npm i ./srrr-motion.tgz" />
          <div className="demo-row">
            <Link href={href(lang, "quick-start")}>
              {t("Build your first sheet →", "첫 시트 만들기 →")}
            </Link>
          </div>
          <h2>{t("Run the documentation locally", "로컬 문서 실행")}</h2>
          <p>
            {t(
              "With Node.js 22.18 or later, run these commands in the source workspace and open ",
              "Node.js 22.18 이상에서 소스 프로젝트의 최상위 폴더를 열고 아래 명령을 실행한 뒤 ",
            )}
            <code>http://127.0.0.1:3210{lang === "ko" ? "/ko" : ""}</code>
            {t(".", "에 접속하세요.")}
          </p>
          <Code name="Terminal" source={"npm ci\nnpm run dev"} />
          <p>
            {t(
              "To create only the local package, run npm run pack:local after npm ci.",
              "설치 파일만 만들려면 npm ci 이후 npm run pack:local을 실행하세요.",
            )}
          </p>
          <h2>{t("Compatibility", "지원 환경")}</h2>
          <Table
            head={[t("Requirement", "항목"), t("Supported", "조건")]}
            rows={[
              [
                "React / React DOM",
                t("Matching versions of 18.3.1 or 19.x", "18.3.1 또는 19.x의 같은 버전 조합"),
              ],
              ["Motion", t("12.23 or later, below 16", "12.23 이상, 16 미만")],
              [
                t("Browser", "브라우저"),
                "dialog.showModal(), Pointer Events, ResizeObserver",
              ],
              [
                t("Format", "형식"),
                t(
                  "ES modules, TypeScript declarations, automatic styles",
                  "ES 모듈, TypeScript 선언, 자동 스타일",
                ),
              ],
            ]}
          />
          <details>
            <summary>
              {t(
                "Using motion/react with an older project",
                "기존 앱에서 motion/react도 직접 사용한다면",
              )}
            </summary>
            <p>
              {t(
                "With React 18.3.1 and Motion 12.23.0, importing motion/react can produce TS2320 for pathLength in the upstream types. We reproduced it in a file that only imports Motion. The srrr APIs passed strict checks on that combination. If you need motion/react directly, our React 18 and 19 examples also passed with Motion 15.0.3.",
                "React 18.3.1과 Motion 12.23.0 조합에서 motion/react를 직접 가져오면 외부 타입의 pathLength 충돌로 TS2320이 발생할 수 있습니다. Motion만 가져온 파일에서도 재현됐고, 같은 환경에서 srrr API는 엄격한 타입 검사를 통과했습니다. motion/react를 직접 쓰는 경우에는 React 18과 19에서 모두 통과한 Motion 15.0.3 조합을 참고하세요.",
              )}
            </p>
          </details>
        </>
      );
    case "quick-start":
      return (
        <>
          <h2>{t("Start with a button", "버튼으로 시작하기")}</h2>
          <p>
            <code>trigger</code>
            {t(
              " is the text inside the launch button. Give the panel an accessible name with ",
              "에 열기 버튼의 문구를 넣습니다. 패널을 설명하는 이름은 ",
            )}
            <code>label</code>
            {t(
              ". Place a FrameClose button anywhere inside the sheet.",
              "에 넣습니다. 시트 안에 FrameClose를 넣으면 닫기 버튼이 됩니다.",
            )}
          </p>
          <Code name="app/page.tsx" source={samples.basic} />
          <BottomSheet
            label={t("Track info", "곡 정보")}
            trigger={t("Open bottom sheet", "바텀시트 열기")}
            triggerProps={triggerProps}
            snapPoints={[0.4, 0.9]}
            handleLabel={t("Sheet height", "시트 높이")}
          >
            <div className="example-stack">
              <h2>Violet Horizon</h2>
              <p>srrr Studio</p>
              <FrameClose>{t("Close", "닫기")}</FrameClose>
            </div>
          </BottomSheet>
          <h2>{t("Let a parent control it", "부모에서 상태 관리하기")}</h2>
          <p>
            {t(
              "Use open and onOpenChange together to open the sheet from another button. Keep snapIndex in the parent to remember the last height between visits.",
              "다른 버튼으로 열려면 open과 onOpenChange를 함께 사용하세요. 부모에서 snapIndex를 관리하면 닫고 다시 열 때 높이를 기억할 수 있습니다.",
            )}
          </p>
          <Code name="Filter.tsx" source={samples.controlled} />
          <p>
            {t(
              "Keep the component mounted during exit. Toggle open to false and wait for onAfterClose before removing the component.",
              "닫을 때 open을 false로 바꾸고 컴포넌트는 유지하세요. 퇴장 애니메이션과 onAfterClose가 끝난 다음 제거하면 됩니다.",
            )}
          </p>
        </>
      );
    case "bottom-sheet":
      return (
        <>
          <BottomSheet
            label={t("Playlist", "재생 목록")}
            trigger={t("Open playlist", "목록 열기")}
            triggerProps={triggerProps}
            snapPoints={[0.45, 0.9]}
            handleLabel={t("Sheet height", "시트 높이")}
            header={<h2>{t("Playlist", "재생 목록")}</h2>}
            footer={<FrameClose className="primary">{t("Done", "완료")}</FrameClose>}
          >
            <ol>
              {Array.from({ length: 40 }, (_, i) => (
                <li key={i}>
                  {t("Track", "트랙")} {i + 1}
                </li>
              ))}
            </ol>
          </BottomSheet>
          <h2>
            {t(
              "Keep the title and actions in place",
              "제목과 버튼은 고정하고 본문만 스크롤하기",
            )}
          </h2>
          <p>
            {t(
              "Use header and footer for content that stays visible while the list scrolls. Omit snapPoints for a short sheet that fits its content.",
              "목록을 내려도 보여야 할 제목과 버튼은 header와 footer에 넣으세요. 본문이 짧다면 snapPoints를 생략해 내용에 맞출 수 있습니다.",
            )}
          </p>
          <Code name="Playlist.tsx" source={samples.scroll} />
          <h2>{t("Separate the cancel button", "취소 버튼을 분리하기")}</h2>
          <p>
            {t(
              "The actions variant separates the footer and hides the handle by default. These buttons only close the preview. Connect your own actions in a Client Component.",
              "actions 형태는 푸터를 분리하고 손잡이를 기본으로 숨깁니다. 예제 버튼은 미리보기를 닫습니다. 실제 동작은 클라이언트 컴포넌트에서 연결하세요.",
            )}
          </p>
          <BottomSheet
            label={t("Track actions", "곡 메뉴")}
            trigger={t("Open actions", "메뉴 열기")}
            triggerProps={triggerProps}
            variant="actions"
            theme={{ color: "#165acf", radius: 18 }}
            footer={<FrameClose>{t("Cancel", "취소")}</FrameClose>}
          >
            <FrameClose>{t("Play next", "다음에 재생")}</FrameClose>
            <FrameClose>{t("Add to queue", "대기열에 추가")}</FrameClose>
          </BottomSheet>
          <Code name="Actions.tsx" source={samples.actions} />
          <Link href={href(lang, "styling")}>
            {t("Try more sheet styles →", "다른 시트 디자인 보기 →")}
          </Link>
        </>
      );
    case "modal":
      return (
        <>
          <Modal
            label={t("Confirm save", "저장 확인")}
            trigger={t("Open dialog", "확인창 열기")}
            triggerProps={triggerProps}
          >
            <div className="example-stack">
              <h2>{t("Review your changes", "변경 내용을 확인하세요")}</h2>
              <p>
                {t("Confirm when you are ready.", "검토가 끝났다면 아래 버튼을 눌러 주세요.")}
              </p>
              <FrameClose>{t("Confirm", "확인")}</FrameClose>
            </div>
          </Modal>
          <h2>{t("Close a modal", "모달 닫기")}</h2>
          <p>
            {t(
              "Click or tap outside the modal to close it. This is the default for Modal, BottomSheet and Drawer. You can also press Escape or select Confirm in this example.",
              "모달 바깥의 배경을 클릭하거나 터치하면 닫힙니다. 바텀시트와 드로어도 기본 동작이 같습니다. 이 예제에서는 Esc 키나 확인 버튼으로도 닫을 수 있습니다.",
            )}
          </p>
          <Code name="Confirm.tsx" source={samples.modal} />
          <p>
            {t(
              "Set closeOnBackdrop={false} to ignore clicks and taps outside the modal. Escape still works. To block Escape as well, use dismissible={false} and provide a FrameClose button.",
              "배경을 눌러도 모달을 유지하려면 closeOnBackdrop={false}를 설정하세요. Esc 키로는 닫을 수 있습니다. Esc 키도 막으려면 dismissible={false}를 설정하고 FrameClose 버튼을 제공하세요.",
            )}
          </p>
          <Link href={href(lang, "styling") + "#Modal"}>
            {t("Customize this modal →", "모달 디자인 변경하기 →")}
          </Link>
        </>
      );
    case "drawer":
      return (
        <>
          <Drawer
            label={t("Menu", "메뉴")}
            trigger={t("Open menu", "메뉴 열기")}
            triggerProps={triggerProps}
            side="left"
            handleLabel={t("Close menu", "메뉴 닫기")}
            header={<h2>{t("My menu", "내 메뉴")}</h2>}
            footer={
              <FrameClose className="primary">{t("Close menu", "메뉴 닫기")}</FrameClose>
            }
          >
            <nav
              className="drawer-destinations"
              aria-label={t("Destinations", "이동할 페이지")}
            >
              <a href={href(lang)}>{t("Home", "홈")}</a>
              <a href={href(lang, "keyboard")}>{t("Keyboard guide", "키보드 가이드")}</a>
              <a href={href(lang, "styling")}>{t("Styling guide", "테마 가이드")}</a>
            </nav>
          </Drawer>
          <h2>{t("Open from the left", "왼쪽 메뉴 만들기")}</h2>
          <p>
            {t(
              "The default side is right. For a left drawer, swipe the handle or header to the left to dismiss. A vertical list still scrolls independently.",
              "기본 방향은 오른쪽입니다. 왼쪽 메뉴는 손잡이나 헤더를 왼쪽으로 밀어 닫습니다. 긴 목록은 세로로 스크롤할 수 있습니다.",
            )}
          </p>
          <Code name="Menu.tsx" source={samples.drawer} />
          <h2 id="links">{t("Close before navigation", "닫힌 뒤 페이지 이동하기")}</h2>
          <p>
            {t(
              "Open the menu and choose Keyboard guide. A normal link in this tab waits for the panel to finish closing and release its scroll lock. This also works in Modal, BottomSheet, Frame and MotionFrame. The native link example can stay in a Server Component.",
              "메뉴를 열고 키보드 가이드를 눌러 보세요. 같은 탭에서 여는 일반 링크는 패널이 닫히고 스크롤 잠금이 풀린 뒤 이동합니다. Modal, BottomSheet, Frame, MotionFrame에서도 동일합니다. 일반 링크 예제는 서버 컴포넌트에 그대로 넣을 수 있습니다.",
            )}
          </p>
          <p>
            {t(
              "New tabs, modified clicks, downloads and cancelled clicks keep their original behavior. Set closeOnNavigate={false} for links that should keep a panel open.",
              "새 탭, 보조 키를 누른 클릭, 다운로드, 앱에서 취소한 클릭은 원래 동작을 유지합니다. 링크를 눌러도 패널을 열어 두려면 closeOnNavigate={false}를 지정하세요.",
            )}
          </p>
          <h2>{t("Keep Next.js routing", "Next.js 라우터 연결하기")}</h2>
          <p>
            {t(
              "Next.js Link manages client navigation. In onNavigate, cancel that navigation and give closeThen a callback. The mobile menu on this site uses this pattern. Put useFrame inside a child of the drawer.",
              "Next.js Link는 자체적으로 페이지를 이동합니다. onNavigate에서 기본 이동을 취소하고 closeThen에 실행할 함수를 넘기세요. 이 문서의 모바일 목차도 이 방식을 사용합니다. useFrame은 드로어 안쪽의 자식 컴포넌트에서 호출하세요.",
            )}
          </p>
          <Code name="AccountMenu.tsx" source={samples.nextMenu} />
          <p>
            {t(
              "Keep the frame mounted during exit. When controlling open, accept the close in onOpenChange. A rejected close or a reversal discards the pending action. With reduced motion it runs as soon as the panel releases focus.",
              "퇴장 중에는 컴포넌트를 유지하세요. open을 직접 제어하면 onOpenChange에서 닫기 요청을 반영하세요. 닫기를 거부하거나 도중에 다시 열면 예약한 동작을 취소합니다. 동작 줄이기 설정에서는 포커스가 돌아오는 즉시 실행합니다.",
            )}
          </p>
          <Link href={href(lang, "styling") + "#Drawer"}>
            {t("Customize this drawer →", "드로어 디자인 변경하기 →")}
          </Link>
        </>
      );
    case "frame":
      return (
        <>
          <Frame
            placement="bottom"
            label={t("Details", "상세 정보")}
            trigger={t("View details", "정보 보기")}
            triggerProps={triggerProps}
            handleLabel={t("Close", "닫기")}
            header={<strong>{t("Album details", "앨범 정보")}</strong>}
            footer={<FrameClose className="primary">{t("Done", "완료")}</FrameClose>}
          >
            <p>Violet Horizon · srrr Studio</p>
          </Frame>
          <h2>{t("Choose a placement", "배치 선택하기")}</h2>
          <p>
            {t(
              "Frame is the shared layout behind all three components. Set placement to bottom, center, left or right. This panel follows the height of its content.",
              "Frame은 세 컴포넌트가 공유하는 구조입니다. placement에 bottom, center, left, right를 넣을 수 있습니다. 예제 패널은 내용 높이에 맞춰 열립니다.",
            )}
          </p>
          <Code name="Details.tsx" source={samples.frame} />
          <h2>{t("Choose a scope", "렌더링 범위")}</h2>
          <Options
            head={["scope", t("Behavior", "동작")]}
            rows={[
              [
                "viewport",
                t(
                  "The default. A modal dialog keeps focus inside and locks page scrolling.",
                  "기본값입니다. 모달 대화상자로 열어 페이지의 포커스와 스크롤을 차단합니다.",
                ),
                'scope="viewport"',
              ],
              [
                "container",
                t(
                  "A non-modal region inside a positioned parent with a height. Outside content stays interactive.",
                  "position: relative와 높이가 있는 부모 안에 비모달 영역으로 그립니다. 바깥 포커스와 스크롤을 유지합니다.",
                ),
                'scope="container" backdrop={false}',
              ],
            ]}
          />
          <Link href={href(lang, "motion-frame")}>
            {t(
              "Build your own layout with useMotionFrame →",
              "useMotionFrame으로 직접 구조 만들기 →",
            )}
          </Link>
        </>
      );
    case "playground":
      return (
        <>
          <h2>{t("Compare two transitions", "동작 비교하기")}</h2>
          <p>
            {t(
              "Switch between 25% and 90%, then reduce damping and try again. Drag the handle and watch the selected height change. The next transition uses your updated settings.",
              "25%와 90%를 번갈아 선택한 뒤 감쇠를 줄여 다시 비교해 보세요. 손잡이를 끌면 선택한 높이도 바뀝니다. 설정은 다음 전환부터 적용됩니다.",
            )}
          </p>
          <p>
            {t(
              "Code shows a minimal example with your current settings. System reduced motion makes the transition immediate.",
              "코드 보기에서 설정을 담은 최소 예제를 복사할 수 있습니다. 시스템에서 동작 줄이기를 켜면 이동이 즉시 끝납니다.",
            )}
          </p>
          <Link href={href(lang, "examples")}>
            {t("Try forms and nested dialogs →", "폼과 중첩 모달 예제 →")}
          </Link>
        </>
      );
    case "examples":
      return (
        <>
          <h2>{t("Edit a profile with nested help", "입력 폼과 도움말")}</h2>
          <p>
            {t(
              "Edit the display name and open Help. Close it to return to the form with your draft intact. Lock dismissal to block closing by drag or backdrop. Saved names last until you leave the page.",
              "이름을 바꾼 뒤 도움말을 열어 보세요. 도움말을 닫으면 작성 중인 값과 포커스가 돌아옵니다. 닫기 잠금을 켜면 배경을 누르거나 시트를 내려도 편집 상태가 유지됩니다. 저장한 이름은 이 페이지에서만 유지됩니다.",
            )}
          </p>
          <EditDemo lang={lang} />
          <h3>{t("How nesting works", "중첩 구조")}</h3>
          <p>
            {t(
              "This example isolates the nested dialog. Each FrameClose closes its nearest frame.",
              "아래는 중첩에 필요한 부분만 보여 줍니다. 각 FrameClose는 가장 가까운 프레임을 닫습니다.",
            )}
          </p>
          <Code name="Profile.tsx" source={samples.nested} />
          <h2>{t("Change height with buttons", "키보드와 버튼으로 높이 바꾸기")}</h2>
          <HeightDemo lang={lang} />
          <Code name="Details.tsx" source={samples.hook} />
        </>
      );
    case "srrr-motion-provider":
    case "toast":
    case "snackbar":
    case "confirm":
    case "dialog":
    case "time-picker":
      return <FeedbackGuide lang={lang} topic={topic} />;
    case "core":
    case "core-api":
      return <CoreGuide lang={lang} reference={topic === "core-api"} />;
    case "reorder":
    case "scroll-area":
    case "swipe-actions":
    case "pull-to-refresh":
    case "segmented-control":
      return <WidgetGuide topic={topic} lang={lang} />;
    case "api":
      return <Reference lang={lang} />;
    case "pan-motion":
      return <PanGuide lang={lang} />;
    case "motion-lab":
    case "snap-motion":
    case "sequences":
      return <AdvancedGuide topic={topic} lang={lang} />;
    case "custom-dialog":
    case "motion-frame":
    case "native-motion":
      return <MotionGuide topic={topic} lang={lang} />;
    default:
      return <Guide topic={topic} lang={lang} />;
  }
}
