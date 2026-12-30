import { Options } from "./options";
import Link from "./doc-link";
import { MapDemo } from "./map-demo";
import { Table } from "./api-table";
import { Code } from "./code";
import { HeightDemo } from "./examples";
import { href, translate, type Language } from "./language";
import { getSamples } from "./samples";

type GuideTopic =
  | "snap-points"
  | "gestures"
  | "spring"
  | "styling"
  | "accessibility"
  | "use-frame"
  | "changelog";

export function Guide({ topic, lang }: { topic: GuideTopic; lang: Language }) {
  const t = translate(lang);
  const samples = getSamples(lang);
  const behavior = t("Behavior", "동작");
  switch (topic) {
    case "styling":
      return (
        <>
          <h2>{t("Start with a theme", "theme로 디자인하기")}</h2>
          <p>
            {t(
              "Pass one object to theme. Start with the background, text, corner radius and width. The same values work in BottomSheet, Modal, Drawer and MotionFrame, including in a Server Component.",
              "배경, 글자색, 모서리 반경, 너비부터 theme에 넣어 보세요. 서버 컴포넌트에서도 BottomSheet, Modal, Drawer, MotionFrame에 같은 설정을 쓸 수 있습니다.",
            )}
          </p>
          <Code name="CustomModal.tsx" source={samples.style} />
          <h2>{t("Choose a shape", "형태 고르기")}</h2>
          <p>
            {t(
              "Choose Attached to meet the screen edge, Floating for a card with space around it, or Actions for a sheet with a separate cancel button. Click Code to copy a small example with your current design. Replace its contents with your own.",
              "밀착형은 화면 끝에 붙고 플로팅형은 바깥 여백이 있는 카드로 열립니다. 액션형은 취소 버튼이 따로 있는 시트입니다. 코드 보기에서 현재 디자인을 담은 간단한 예제를 복사하고 내부 내용을 원하는 화면으로 교체하세요.",
            )}
          </p>
          <Code name="FloatingCard.tsx" source={samples.floating} />
          <h2 id="handle">
            {t("Show, hide or replace the handle", "손잡이와 드래그 영역 바꾸기")}
          </h2>
          <Options
            head={["handle", behavior]}
            rows={[
              [
                "false",
                t(
                  "Remove the button and its space. The header can still start a drag.",
                  "버튼과 자리까지 없앱니다. 헤더에서는 여전히 끌 수 있습니다.",
                ),
                "handle={false}",
              ],
              [
                "true",
                t(
                  "Show the standard grip, including in Actions.",
                  "액션형을 포함해 기본 손잡이를 표시합니다.",
                ),
                "handle={true}",
              ],
              [
                "{ size: 44 }",
                t(
                  "Reserve a 44px hit area. The visible bar stays the same size.",
                  "44px의 터치 영역을 확보합니다. 막대 굵기는 그대로입니다.",
                ),
                "handle={{ size: 44 }}",
              ],
              [
                '{ placement: "overlay" }',
                t(
                  "Float over the content. Leave enough space above buttons and text.",
                  "본문에 겹쳐 놓습니다. 버튼과 글자가 가려지지 않게 윗여백을 주세요.",
                ),
                'handle={{ placement: "overlay" }}',
              ],
              [
                "{ indicator: false }",
                t(
                  "Keep the drag area and keyboard control without drawing a bar.",
                  "막대만 숨기고 드래그 영역과 키보드 조작을 유지합니다.",
                ),
                "handle={{ indicator: false }}",
              ],
              [
                "{ indicator: <span>•••</span> }",
                t(
                  "Replace the bar with a decorative node. Keep controls outside it.",
                  "막대 대신 장식 요소를 넣습니다. 다른 버튼은 손잡이 바깥에 두세요.",
                ),
                'handle={{ indicator: <span aria-hidden="true">•••</span> }}',
              ],
            ]}
          />
          <p>
            {t(
              "For a non-draggable panel, set draggable={false}. When you remove a multi-stop handle, add buttons that call snapTo so keyboard users can still resize the sheet.",
              "드래그 전체를 끄려면 draggable={false}를 사용하세요. 여러 높이가 있는 시트에서 손잡이를 없앨 때는 키보드 사용자도 높이를 바꿀 수 있도록 snapTo 버튼을 제공하세요.",
            )}
          </p>
          <h2 id="theme">{t("Theme options", "테마 옵션")}</h2>
          <p>
            {t(
              "These examples apply to frames. For button colors, success size and the time wheel see ",
              "프레임용 테마 설정입니다. 버튼 글자색, 성공 카드 크기와 시간 휠은 ",
            )}
            <Link href={href(lang, "srrr-motion-provider") + "#theme"}>
              {t("feedback themes", "피드백 테마")}
            </Link>
            {t(".", "에서 확인하세요.")}
          </p>
          <p>
            {t(
              "Numbers are CSS pixels for lengths. Strings accept CSS units. For lineHeight a number is a multiple of the font size. Omit a property to keep the default.",
              "길이를 숫자로 쓰면 px로 처리하고 문자열에는 rem이나 % 같은 단위를 쓸 수 있습니다. lineHeight의 숫자는 글자 크기에 대한 배수입니다. 생략한 항목은 기본값을 유지합니다.",
            )}
          </p>
          <Options
            head={["theme", t("Example", "예시"), t("Controls", "적용 대상")]}
            rows={[
              [
                "surface · color",
                '"#1b1930" · "white"',
                t(
                  "Set a background and readable text color together.",
                  "패널 배경과 글자색을 함께 지정해 대비를 유지합니다.",
                ),
                'theme={{ surface: "#1b1930", color: "white" }}',
              ],
              [
                "width · radius",
                "360 · 16",
                t(
                  "Set a preferred width and corner radius. Narrow screens limit the width.",
                  "원하는 너비와 모서리 반경입니다. 좁은 화면에서는 너비가 줄어듭니다.",
                ),
                "theme={{ width: 360, radius: 16 }}",
              ],
              [
                "border · shadow",
                '"1px solid #ccc" · "none"',
                t(
                  "Use a CSS border to separate a flat card from the page. Set shadow to none to remove its shadow.",
                  "경계선으로 배경과 카드를 구분합니다. shadow에 none을 넣으면 그림자가 사라집니다.",
                ),
                'theme={{ border: "1px solid #ccc", shadow: "none" }}',
              ],
              [
                "accent",
                '"#288858"',
                t(
                  "Form controls and focus. Also available as var(--vf-accent).",
                  "폼 요소와 포커스 색입니다. 자식 요소에서는 var(--vf-accent)로 참조합니다.",
                ),
                'theme={{ accent: "#288858" }}',
              ],
              [
                "backdrop",
                '"rgb(0 0 0 / 40%)"',
                t(
                  "Shade behind the dialog. Custom dialogs keep the browser default unless set.",
                  "패널 뒤의 배경입니다. MotionFrame은 지정할 때만 기본 배경을 바꿉니다.",
                ),
                'theme={{ backdrop: "rgb(0 0 0 / 40%)" }}',
              ],
              [
                "scrollbarColor",
                '"#878790"',
                t(
                  "SimpleBar thumb. Defaults to the system foreground.",
                  "SimpleBar 막대 색입니다. 기본값은 시스템 전경색입니다.",
                ),
                'theme={{ scrollbarColor: "#878790" }}',
              ],
              [
                "padding · lineHeight",
                "20 · 1.6",
                t(
                  "Numeric padding uses CSS pixels. A numeric lineHeight multiplies the font size.",
                  "padding에 숫자를 넣으면 px입니다. lineHeight의 숫자는 글자 크기에 곱할 배율입니다.",
                ),
                "theme={{ padding: 20, lineHeight: 1.6 }}",
              ],
              [
                "headerPadding · bodyPadding · footerPadding",
                '"12px 20px"',
                t("Replace padding in one section only", "지정한 영역의 안쪽 여백만 교체"),
                'theme={{ headerPadding: "12px 20px", bodyPadding: 20, footerPadding: "8px 20px" }}',
              ],
              [
                "handleColor · handleRadius",
                '"#b8aaff" · 4',
                t(
                  "Bar color and rounding. The bottom sheet handle defaults to #ccc.",
                  "손잡이 막대의 색과 둥글기입니다. 바텀시트의 기본 손잡이 색은 #ccc입니다.",
                ),
                'theme={{ handleColor: "#b8aaff", handleRadius: 4 }}',
              ],
              [
                "handleLength · handleThickness",
                "52 · 5",
                t(
                  "Visible bar only. A drawer rotates its long axis. Use handle.size for the hit area.",
                  "막대의 길이와 두께입니다. 드로어에서는 긴 쪽이 세로입니다. 터치 영역은 handle.size로 조절합니다.",
                ),
                "theme={{ handleLength: 52, handleThickness: 5 }}",
              ],
              [
                "safeBottom",
                "8",
                t(
                  "Minimum bottom gap in the viewport. Device safe areas take priority.",
                  "화면 하단 최소 여백입니다. 기기 안전 영역이 더 크면 그 값을 사용합니다.",
                ),
                "theme={{ safeBottom: 8 }}",
              ],
              [
                "actionGap · divider",
                '12 · "#ffffff36"',
                t(
                  "Cancel group gap and line color between action buttons",
                  "액션 시트의 취소 그룹 간격과 버튼 사이 구분선 색",
                ),
                'theme={{ actionGap: 12, divider: "#ffffff36" }}',
              ],
            ]}
          />
          <h2>{t("Style an action sheet", "액션 시트의 간격과 색 바꾸기")}</h2>
          <p>
            {t(
              "Change actionGap to move the Cancel group. Set divider to transparent to remove the separators. The same theme can be shared across screens.",
              "actionGap으로 취소 버튼과 목록 사이를 띄워 보세요. 구분선을 숨기려면 divider를 transparent로 지정하세요. 한 번 만든 테마는 여러 화면에서 공유할 수 있습니다.",
            )}
          </p>
          <Code name="TrackMenu.tsx" source={samples.themeParts} />
          <h2>{t("Reuse a theme across widgets", "위젯에 같은 테마 적용하기")}</h2>
          <p>
            {t(
              "MotionFrame accepts surface settings, backdrop and scrollbarColor. ScrollArea and PullToRefresh share surface and scroll settings. ReorderList, SwipeActions and SegmentedControl take surface settings. For SegmentedControl use accent for the selected pill and selectedColor for its label.",
              "MotionFrame은 공통 표면 설정과 backdrop, scrollbarColor를 받습니다. ScrollArea와 PullToRefresh에는 표면과 스크롤 설정을, ReorderList, SwipeActions, SegmentedControl에는 표면 설정을 공유하세요. SegmentedControl은 accent로 선택된 배경을, selectedColor로 선택된 글자색을 바꿉니다.",
            )}
          </p>
          <h2>{t("Optional overrides", "필요할 때만 부위별로 재정의하기")}</h2>
          <p>
            {t(
              "Use styles for an inline override or classNames to attach a CSS class. Inline overrides win over theme. Preset panels expose trigger, layer, backdrop, panel, handle, indicator, header, body and footer. MotionFrame exposes trigger, layer, panel and handle.",
              "추가 설정이 필요할 때만 styles로 인라인 속성을 덮어쓰거나 classNames로 CSS 클래스를 연결하세요. 인라인 속성은 theme보다 우선합니다. 기본 패널의 부위는 trigger, layer, backdrop, panel, handle, indicator, header, body, footer입니다. MotionFrame은 trigger, layer, panel, handle을 제공합니다.",
            )}
          </p>
          <p>
            {t(
              "The animation controls the panel transform and backdrop opacity. Apply additional transforms to a child. Tab and arrow keys work without a focus outline.",
              "패널의 transform과 배경의 opacity는 애니메이션이 관리합니다. 추가 변환은 자식에 적용하세요. 포커스 테두리 없이도 Tab과 방향키로 조작할 수 있습니다.",
            )}
          </p>
        </>
      );
    case "snap-points":
      return (
        <>
          <HeightDemo lang={lang} />
          <h2>{t("Height and index", "높이와 인덱스")}</h2>
          <p>
            <code>[0.3, 0.9]</code>
            {t(
              " defines two stops at 30% and 90% of the available height. The first has index 0 and the second has index 1. In a 700px container they are 210px and 630px.",
              "는 사용 가능한 높이의 30%와 90%에서 멈춘다는 뜻입니다. 첫 번째는 인덱스 0, 두 번째는 인덱스 1입니다. 높이가 700px라면 각각 210px와 630px입니다.",
            )}
          </p>
          <p>
            {t(
              "Use increasing numbers greater than 0 and at most 1. Closing is a separate action. Leave enough room at the smallest stop for the header, controls and footer.",
              "0보다 크고 1 이하인 값을 작은 순서대로 넣습니다. 닫기는 별도 동작입니다. 가장 낮은 위치에서도 제목, 조작 버튼과 푸터가 보이도록 높이를 확보하세요.",
            )}
          </p>
          <Code name="Details.tsx" source={samples.hook} />
          <p>
            {t(
              "Use FrameSnap with a zero-based index to add buttons in a Server Component. onSnapChange reports a request. onSnapComplete runs once the first position or a different stop is reached.",
              "서버 컴포넌트에서 버튼을 만들려면 FrameSnap에 0부터 시작하는 index를 지정하세요. onSnapChange는 변경 요청을 전달하고 onSnapComplete는 처음 위치나 새로운 위치에 정착했을 때 실행됩니다.",
            )}{" "}
            <Link href={href(lang, "motion-lab")}>
              {t("See the three-stop example", "3단계 예제 보기")}
            </Link>
          </p>
          <h2>{t("Remember a height", "상태 유지")}</h2>
          <p>
            {t(
              "Set defaultSnapIndex for a new opening. To retain height after closing, store snapIndex in the parent and update it with onSnapChange. Values outside the available index range are clamped.",
              "처음 열 위치는 defaultSnapIndex로 정합니다. 닫은 뒤에도 높이를 기억하려면 부모에 snapIndex를 저장하고 onSnapChange로 갱신하세요. 범위를 벗어난 인덱스는 가장 가까운 위치로 조정됩니다.",
            )}
          </p>
          <Link href={href(lang, "quick-start")}>
            {t("See the controlled example →", "상태 제어 예제 보기 →")}
          </Link>
        </>
      );
    case "gestures":
      return (
        <>
          <MapDemo lang={lang} />
          <h2>{t("Keep the background interactive", "배경 화면도 함께 조작하기")}</h2>
          <p>
            {t(
              "Select either map pin while the sheet is open. Drag the grip up or down, then turn Floating off to attach the panel to the bottom. The map is a local illustration.",
              "시트를 열어 둔 채 지도 핀을 선택하세요. 손잡이를 위아래로 끌고 플로팅을 끄면 시트가 하단에 붙습니다. 지도는 실습용 그림입니다.",
            )}
          </p>
          <p>
            {t(
              'Use scope="container" with backdrop={false} to let pointer events pass through the uncovered area. The parent needs a position and height. Viewport dialogs remain modal even when the backdrop is hidden.',
              'scope="container"와 backdrop={false}를 함께 사용하면 패널 바깥 영역을 조작할 수 있습니다. 부모에 위치 기준과 높이를 지정하세요. viewport는 배경을 숨겨도 모달로 동작합니다.',
            )}
          </p>
          <Code name="MapPanel.tsx" source={samples.map} />
          <h2>{t("Where can I drag?", "어디서 끌 수 있나요?")}</h2>
          <Options
            head={[t("Area", "영역"), behavior]}
            rows={[
              [
                t("Handle", "손잡이"),
                t(
                  "Drag with touch, pen or mouse. A click cycles through stops or closes a single-stop panel.",
                  "터치, 펜, 마우스로 끕니다. 누르면 높이가 순환하거나 한 단계 패널이 닫힙니다.",
                ),
                "handle={{ size: 44 }}",
              ],
              [
                t("Header", "헤더"),
                t(
                  "Drag empty space or text. Links, buttons, inputs and data-vf-no-drag regions stay interactive.",
                  "빈 곳이나 글자를 끌 수 있습니다. 링크, 버튼, 입력창, data-vf-no-drag 영역은 제외됩니다.",
                ),
                t(
                  'header={<div data-vf-no-drag="">Fixed area</div>}',
                  'header={<div data-vf-no-drag="">드래그 제외 영역</div>}',
                ),
              ],
              [
                t("Sheet body", "시트 본문"),
                t(
                  "A downward pull moves the sheet only when both the body and the list under your finger are scrolled to the top.",
                  "손가락 아래의 목록과 시트 본문이 모두 맨 위에 있을 때만 아래로 당겨 시트를 움직일 수 있습니다.",
                ),
                'scrollBehavior="content-first"',
              ],
              [
                t("Drawer", "드로어"),
                t(
                  "Drag the side grip or header outward to dismiss. Body scrolling stays vertical.",
                  "측면 손잡이나 헤더를 바깥으로 밀어 닫습니다. 본문은 세로로 스크롤합니다.",
                ),
                'side="right" draggable',
              ],
            ]}
          />
          <h2>{t("Keep scrolling predictable", "스크롤 목록 구성")}</h2>
          <p>
            {t(
              "Use the built-in body as your main scroll area. For a map, carousel or list that must keep all gestures even at its top edge, add data-vf-no-drag to its wrapper.",
              "기본 본문을 주 스크롤 영역으로 사용하세요. 맨 위에서도 시트를 끌지 않으려면 지도, 캐러셀, 목록을 감싸는 요소에 data-vf-no-drag를 추가하세요.",
            )}
          </p>
          <Code name="Playlist.tsx" source={samples.scroll} />
          <h3>{t("Let the sheet expand first", "스크롤 전에 시트 펼치기")}</h3>
          <p>
            {t(
              "The default content-first lets an upward swipe scroll the list immediately. Set scrollBehavior to expand-first to prioritize a partial sheet when a touch starts at the top. Once fully expanded, extra travel goes to the body. Nested scrolling lists keep their own upward gestures.",
              "기본값 content-first는 위로 밀면 즉시 목록을 스크롤합니다. scrollBehavior를 expand-first로 바꾸면 본문 맨 위에서 시작한 터치로 시트를 먼저 펼칩니다. 다 펼치고 남은 거리는 본문에 전달됩니다. 안쪽의 독립 스크롤 목록은 위로 미는 동작을 직접 처리합니다.",
            )}{" "}
            <Link href={href(lang, "motion-lab")}>
              {t("Try the itinerary", "여행 일정으로 실습하기")}
            </Link>
          </p>
          <h2>{t("Control dismissal", "닫기 정책")}</h2>
          <p>
            {t(
              "The release position and recent speed determine the next stop. Set dismissible={false} to keep the sheet open while switching heights. Set draggable={false} to turn off drag entirely.",
              "손을 뗀 위치와 최근 속도로 다음 높이를 결정합니다. dismissible={false}는 높이 변경을 유지하고 닫기만 막습니다. draggable={false}는 드래그 전체를 끕니다.",
            )}
          </p>
        </>
      );
    case "spring":
      return (
        <>
          <h2>{t("Three spring settings", "세 가지 물리 속성")}</h2>
          <Options
            head={[
              t("Setting", "속성"),
              t("Default", "기본값"),
              t("Increase to…", "값을 높이면"),
            ]}
            rows={[
              [
                "stiffness",
                "380",
                t(
                  "Pull toward the target more strongly.",
                  "목표 위치로 당기는 힘이 강해집니다.",
                ),
                "spring={{ stiffness: 440 }}",
              ],
              [
                "damping",
                "36",
                t("Reduce bounce and oscillation.", "반동과 흔들림이 줄어듭니다."),
                "spring={{ damping: 40 }}",
              ],
              [
                "mass",
                "1",
                t("Add inertia for a heavier feel.", "관성이 커져 더 묵직하게 움직입니다."),
                "spring={{ mass: 1.2 }}",
              ],
            ]}
          />
          <p>
            {t(
              "Try changing only damping first. If the panel feels slow, increase stiffness a little. Use positive, finite numbers for all three settings.",
              "먼저 감쇠만 바꿔 보세요. 패널이 느리다면 강성을 조금 높입니다. 세 속성은 모두 유한한 양수를 사용하세요.",
            )}
          </p>
          <Code name="Library.tsx" source={samples.spring} />
          <h3>{t("Tune by phase", "단계별 스프링 설정")}</h3>
          <p>
            {t(
              "By default panels use stiffness 380 and damping 36 to open, then 620 and 44 to close. Mass is 1. Set spring to share a profile both ways, snapSpring to tune movement between stops, or exitSpring to change only the close.",
              "패널을 열 때 기본 강성과 감쇠는 380과 36, 닫을 때는 620과 44입니다. 질량은 1입니다. 양쪽에 같은 설정을 쓰려면 spring을 지정하세요. 정지 위치 간 이동은 snapSpring으로, 닫을 때는 exitSpring으로 따로 조절할 수 있습니다.",
            )}{" "}
            <Link href={href(lang, "sequences")}>
              {t("Try a different damping ratio", "감쇠비 조절하기")}
            </Link>
          </p>
          <p>
            {t(
              "New settings apply on the next transition. Motion’s spring generator drives position. The system reduced-motion preference completes the transition immediately.",
              "설정은 다음 전환부터 적용됩니다. Motion 스프링이 위치를 계산합니다. 시스템에서 동작 줄이기를 켜면 이동이 즉시 끝납니다.",
            )}
          </p>
          <p>
            <Link href={href(lang, "playground")}>
              {t("Tune the spring in the playground", "플레이그라운드에서 조절하기")} →
            </Link>
          </p>
          <p>
            <a href="https://motion.dev/docs/spring">
              {t("Motion spring guide", "Motion 스프링 가이드")} ↗
            </a>
          </p>
        </>
      );
    case "accessibility":
      return (
        <>
          <h2>{t("Give every panel a name and an exit", "접근 가능한 이름과 닫기")}</h2>
          <p>
            {t(
              "Use a short label describing the task. Provide a visible close button even if the panel accepts a swipe. Use handleLabel to name the grip in the user’s language.",
              "할 일을 설명하는 짧은 label을 넣습니다. 밀어서 닫을 수 있어도 닫기 버튼을 제공하세요. 손잡이 이름은 handleLabel로 사용자 언어에 맞춥니다.",
            )}
          </p>
          <Table
            head={[t("Key", "키"), behavior]}
            rows={[
              [
                "Tab / Shift + Tab",
                t(
                  "Move through the controls in the modal dialog.",
                  "모달 대화상자 안에서 조작할 항목을 이동합니다.",
                ),
              ],
              [
                "Escape",
                t(
                  "Dismiss the topmost dismissible dialog.",
                  "닫을 수 있는 최상단 창을 닫습니다.",
                ),
              ],
              [
                "↑ / → · ↓ / ←",
                t(
                  "Move up or down a stop when the slider has focus.",
                  "높이 조절 손잡이에 포커스가 있을 때 한 단계 높이거나 낮춥니다.",
                ),
              ],
              [
                "Home / End",
                t(
                  "Select the lowest or highest stop.",
                  "가장 낮거나 높은 위치로 이동합니다.",
                ),
              ],
              [
                "Enter / Space",
                t(
                  "Activate a button or cycle through stops on the grip.",
                  "버튼을 누르거나 손잡이에서 높이를 순환합니다.",
                ),
              ],
            ]}
          />
          <h2>{t("Focus and motion", "포커스와 모션")}</h2>
          <p>
            {t(
              "Viewport dialogs use the browser’s modal focus behavior. After exit, focus returns to the previous element if it still exists. A container preview allows interaction with the surrounding page.",
              "화면 모달은 브라우저의 기본 포커스 관리를 사용합니다. 퇴장 후 이전 요소가 남아 있다면 포커스가 돌아갑니다. 컨테이너 예제는 주변 페이지 조작도 허용합니다.",
            )}
          </p>
          <p>
            {t(
              "Test keyboard navigation, text zoom and reduced motion. With system motion reduction enabled, both presets and motion hooks complete springs immediately. Keep direct dragging available as a user action.",
              "키보드, 텍스트 확대와 동작 줄이기로 확인하세요. 시스템 동작 줄이기를 켜면 기본 컴포넌트와 모션 훅 모두 스프링을 즉시 완료합니다. 사용자가 직접 끄는 동작은 유지됩니다.",
            )}
          </p>
          <Link href={href(lang, "examples")}>
            {t("Try a nested dialog →", "중첩 대화상자 예제 →")}
          </Link>
        </>
      );
    case "use-frame":
      return (
        <>
          <HeightDemo lang={lang} />
          <h2>{t("Return values", "반환 값")}</h2>
          <p>
            {t(
              "Inside the frame, read the controls at the top of a Client Component.",
              "프레임 안의 클라이언트 컴포넌트 최상단에서 아래와 같이 꺼내 쓰세요.",
            )}
          </p>
          <Code
            name="useFrame"
            source="const { close, closeThen, snapTo, snapIndex, progress } = useFrame()"
          />
          <p>
            {t(
              "Call useFrame inside a Client Component rendered in the panel. It reads the nearest frame. Calling it outside a frame throws an error.",
              "패널 안에 렌더링하는 클라이언트 컴포넌트에서 useFrame을 호출하세요. 가장 가까운 프레임을 사용하며 프레임 밖에서 호출하면 오류가 발생합니다.",
            )}
          </p>
          <Options
            head={[t("Field", "이름"), t("Type", "타입"), behavior]}
            rows={[
              [
                "close",
                "() => void",
                t("Request an explicit close.", "명시적으로 닫기를 요청합니다."),
                "close()",
              ],
              [
                "closeThen",
                "(run: () => void) => void",
                t(
                  "Close, restore focus and scroll, then run the callback once. Reopening cancels it.",
                  "닫기와 포커스, 스크롤 복원이 끝난 뒤 한 번 실행합니다. 다시 열면 취소됩니다.",
                ),
                'closeThen(() => router.push("/library"))',
              ],
              [
                "snapTo",
                "(index: number) => void",
                t(
                  "Request a stop by its zero-based index.",
                  "0부터 시작하는 인덱스로 높이를 요청합니다.",
                ),
                "snapTo(1)",
              ],
              [
                "snapIndex",
                "number",
                t("Index of the current target.", "현재 목표 높이의 인덱스입니다."),
                "const isFirst = snapIndex === 0",
              ],
              [
                "progress",
                "MotionValue<number>",
                t(
                  "Closed is 0. The highest stop is 1. Read the value without setting it.",
                  "닫힘은 0이고 최대 높이는 1입니다. 읽기 전용으로 사용하세요.",
                ),
                "const current = progress.get()",
              ],
            ]}
          />
          <Code name="Details.tsx" source={samples.hook} />
          <h2>{t("Connect a visual effect", "애니메이션 연결")}</h2>
          <p>
            {t(
              "Map progress to a child’s opacity with useTransform from motion/react. The MotionValue updates between React renders. For snap points [0.3, 0.9] the first stop has progress 0.3 / 0.9.",
              "motion/react의 useTransform으로 progress를 자식의 투명도에 연결하세요. MotionValue는 React 렌더링 사이에도 바뀝니다. [0.3, 0.9]에서 첫 위치의 progress는 0.3 / 0.9입니다.",
            )}
          </p>
          <Link href={href(lang, "motion-frame")}>
            {t("Start from your own markup →", "직접 만든 마크업으로 시작하기 →")}
          </Link>
        </>
      );
    case "changelog":
      return (
        <>
          <h2>{t("v0.7.1 · Toast layout and scrolling", "v0.7.1 · 토스트 정렬과 스크롤")}</h2>
          <p>
            {t(
              "Custom toast icons line up with the first line of text as fonts load or the message wraps. Long messages scroll without a visible scrollbar. Swipe from the edge of the notification to dismiss it.",
              "웹폰트가 로드되거나 문구가 여러 줄로 바뀌어도 토스트 아이콘은 첫 줄의 글자와 나란히 정렬됩니다. 긴 알림은 스크롤바 없이 본문을 밀어 읽고, 가장자리에서 밀어 닫을 수 있습니다.",
            )}
          </p>
          <p>
            {t(
              'Dialog, TimePicker and modal Confirm hide scrollbars by default. Pass scrollbar="auto" to show a bar while scrolling.',
              'Dialog, TimePicker와 모달 형태의 Confirm도 기본적으로 스크롤바를 숨깁니다. 스크롤할 때만 표시하려면 scrollbar="auto"를 지정하세요.',
            )}
          </p>
          <Link href={href(lang, "toast")}>
            {t("See Toast options →", "토스트 옵션 보기 →")}
          </Link>
          <h2>{t("v0.7.0 · Feedback and time selection", "v0.7.0 · 피드백과 시간 선택")}</h2>
          <p>
            {t(
              "Use a text-only Toast, an actionable Snackbar or a floating Confirm card. Dialog and TimePicker share the 24-hour wheel with optional AM/PM. Feedback settings control result sounds and error vibration.",
              "문구만 표시하는 Toast, 실행 취소가 가능한 Snackbar, 하단에 뜨는 Confirm을 제공합니다. Dialog와 TimePicker는 24시간제와 오전/오후를 지원합니다. 결과음과 오류 진동은 각각 조절할 수 있습니다.",
            )}
          </p>
          <p>
            {t(
              "Sheets and drawers now fade the backdrop as soon as the panel moves to close. The shorter default exit releases the page and advances queued snackbars sooner. The time wheel counts fast consecutive scroll steps, including reversals at the ends.",
              "시트와 드로어를 닫으면 첫 움직임부터 배경이 함께 옅어집니다. 기본 닫기 시간이 줄어 페이지를 더 일찍 조작할 수 있고 다음 스낵바도 더 빨리 표시됩니다. 시간 휠은 연속 스크롤과 양 끝에서 방향을 바꾸는 동작을 반영합니다.",
            )}
          </p>
          <Link href={href(lang, "srrr-motion-provider")}>
            {t("Try the feedback controls →", "피드백 기능 체험하기 →")}
          </Link>
          <h2>{t("v0.6.1 · npm README", "v0.6.1 · npm 사용 안내")}</h2>
          <p>
            {t(
              "The npm README links to the playground, API reference and examples. The components and hooks are unchanged from 0.6.0.",
              "npm README에서 플레이그라운드와 API 레퍼런스, 실전 예제를 바로 열 수 있습니다. 컴포넌트와 훅은 0.6.0과 동일합니다.",
            )}
          </p>
          <h2>
            {t(
              "v0.6.0 · Keyboard, navigation and themes",
              "v0.6.0 · 키보드, 페이지 이동과 테마",
            )}
          </h2>
          <ul>
            <li>
              <Link href={href(lang, "keyboard") + "#device"}>
                {t(
                  "Measure the input gap and restore the reading position when the keyboard closes.",
                  "입력칸 아래 여백을 측정하고 키보드를 닫은 뒤 읽던 위치로 돌아갑니다.",
                )}
              </Link>
            </li>
            <li>
              <Link href={href(lang, "drawer") + "#links"}>
                {t(
                  "Follow links after exit. Use closeThen with a router.",
                  "퇴장이 끝난 뒤 링크로 이동합니다. 라우터에는 closeThen을 연결하세요.",
                )}
              </Link>
            </li>
            <li>
              <Link href={href(lang, "styling") + "#theme"}>
                {t(
                  "Share a theme across panels and widgets. The bottom sheet grip defaults to #ccc. Set theme.handleColor to change it.",
                  "패널과 위젯에서 테마를 공유합니다. 바텀시트 손잡이의 기본 색상은 #ccc이며 theme.handleColor로 바꿀 수 있습니다.",
                )}
              </Link>
            </li>
            <li>
              <Link href={href(lang, "modal")}>
                {t(
                  "Try the default Modal behavior in the updated example. Click or tap outside the panel to close it.",
                  "수정된 예제에서 Modal의 기본 동작을 확인하세요. 패널 바깥을 클릭하거나 터치하면 닫힙니다.",
                )}
              </Link>
            </li>
            <li>
              <Link href={href(lang, "fade-zoom")}>
                {t(
                  "Complete the fade on exit and blend a returning hero into the thumbnail.",
                  "닫을 때 완전히 투명해지고 Hero가 썸네일에 자연스럽게 겹쳐집니다.",
                )}
              </Link>
            </li>
          </ul>
          <h2>{t("v0.5.0 · Typing and transitions", "v0.5.0 · 화면 키보드와 전환 효과")}</h2>
          <p>
            {t(
              "Existing panels adapt to the visible screen when you edit a field. The original snap selection is preserved. Set keyboardBehavior to none if your app already owns the keyboard layout.",
              "기존 패널도 입력 중에 보이는 화면에 맞춰집니다. 선택한 스냅 위치는 유지됩니다. 앱에서 키보드 배치를 직접 처리한다면 keyboardBehavior를 none으로 지정하세요.",
            )}
          </p>
          <ul>
            <li>
              <Link href={href(lang, "keyboard")}>
                {t("Comments and forms", "댓글과 입력 폼")}
              </Link>{" "}
              · keyboardBehavior · resolveKeyboardViewport
            </li>
            <li>
              <Link href={href(lang, "hero")}>useHero</Link> · heroStyle
            </li>
            <li>
              <Link href={href(lang, "fade-zoom")}>useFade · useFadeUp · useZoomUpDown</Link>
            </li>
          </ul>
          <h2>{t("v0.4.0 · srrr and native UI", "v0.4.0 · srrr와 네이티브 UI")}</h2>
          <p>
            {t(
              "The package name is srrr-motion. If you used an earlier preview, update your imports to srrr-motion, srrr-motion/motion and srrr-motion/core. Existing --vf-* variables and data-vf-* selectors still work.",
              "패키지 이름은 srrr-motion입니다. 이전 미리보기 버전을 쓰셨다면 가져오는 경로를 srrr-motion, srrr-motion/motion, srrr-motion/core로 바꾸세요. 기존 --vf-* 변수와 data-vf-* 선택자는 그대로 쓸 수 있습니다.",
            )}
          </p>
          <ul>
            <li>
              <Link href={href(lang, "scroll-area")}>ScrollArea</Link> ·{" "}
              {t(
                'Panels now load SimpleBar on overflow. Use scrollbar="native" to keep browser scrollbars.',
                '패널 안에 내용이 넘칠 때 SimpleBar를 불러옵니다. 브라우저 기본 막대를 원하면 scrollbar="native"를 지정하세요.',
              )}
            </li>
            <li>
              <Link href={href(lang, "reorder")}>ReorderList · useReorder</Link> ·{" "}
              {t(
                "Add touch and keyboard sorting to a list.",
                "목록을 터치와 키보드로 정렬합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "swipe-actions")}>SwipeActions</Link> ·{" "}
              <Link href={href(lang, "pull-to-refresh")}>PullToRefresh</Link> ·{" "}
              <Link href={href(lang, "segmented-control")}>SegmentedControl</Link>
            </li>
            <li>
              <Link href={href(lang, "core")}>srrr-motion/core</Link> ·{" "}
              {t(
                "Use the frame’s own springs, inertia, input tracking and order math without React hooks.",
                "프레임의 스프링, 관성, 입력 추적과 정렬 계산을 React 훅 없이 사용할 수 있습니다.",
              )}
            </li>
          </ul>
          <h2>{t("v0.3.0 · Custom motion", "v0.3.0 · 커스텀 모션 확장")}</h2>
          <p>
            {t(
              "Existing components keep their previous defaults. Add a profile or one option at a time. All new visual examples run locally.",
              "기존 컴포넌트의 기본값을 유지했습니다. 필요한 설정부터 하나씩 추가하거나 프리셋을 적용하세요. 새 예제는 모두 로컬에서 작동합니다.",
            )}
          </p>
          <ul>
            <li>
              <Link href={href(lang, "motion-lab")}>{t("Motion lab", "모션 랩")}</Link>
              {" · "}
              {t(
                "Compare profiles and tune velocity projection, edge stretch and one-step gestures.",
                "프리셋을 비교하고 속도 반영 시간, 끝단 탄성, 한 단계씩 이동을 조정합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "custom-dialog")}>MotionFrame</Link>
              {" · "}
              {t(
                "Add intermediate poses, multiple stops and FrameSnap buttons to a Server Component.",
                "서버 컴포넌트에 중간 자세와 여러 정지 위치, FrameSnap 버튼을 추가합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "snap-motion")}>useSnapMotion</Link>
              {" · "}
              {t(
                "Control a pixel value with a gesture, keys or buttons.",
                "드래그, 키보드, 버튼으로 픽셀 값을 제어합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "pan-motion")}>usePanMotion</Link>
              {" · "}
              {t(
                "Pan freely with interruptible momentum and elastic edges.",
                "관성 이동과 끝단 탄성으로 자유롭게 움직이고 진행 중에 다시 터치해 정지합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "sequences")}>useNativeMotion</Link>
              {" · "}
              {t(
                "Queue spring targets, interrupt delays and skip straight to the end with reduced motion.",
                "스프링 동작을 이어 재생하고 대기를 취소합니다. 동작 줄이기를 켜면 마지막 값으로 바로 이동합니다.",
              )}
            </li>
            <li>
              <Link href={href(lang, "gestures")}>expand-first</Link>
              {" · "}
              {t(
                "Expand a sheet and scroll its list in one upward swipe.",
                "한 번의 위쪽 스와이프로 시트를 펼친 뒤 목록을 스크롤합니다.",
              )}
            </li>
          </ul>
          <h2>{t("v0.2.1 · Dialog dismissal", "v0.2.1 · 창 닫기 개선")}</h2>
          <ul>
            <li>
              {t(
                "MotionFrame and useMotionFrame clear the backdrop as soon as closing starts. Reopening restores the original color and opacity.",
                "MotionFrame과 useMotionFrame에서 닫기가 시작되는 즉시 배경이 사라집니다. 퇴장 중 다시 열면 원래 색과 투명도를 복원합니다.",
              )}
            </li>
            <li>
              {t(
                "Sheets, modals, drawers and custom dialogs release focus and scrolling at the end of the visible exit. Standalone numeric springs keep their full range.",
                "시트, 모달, 드로어와 커스텀 창은 화면에서 사라지는 시점에 포커스와 스크롤을 돌려줍니다. 숫자 스프링은 계속 전체 범위에서 동작합니다.",
              )}
            </li>
            <li>
              {t(
                "Opt into background clicks with onBackdropClick in useMotionFrame. Starting a press inside a card and releasing outside keeps it open.",
                "useMotionFrame에 onBackdropClick을 연결하면 배경 클릭을 처리할 수 있습니다. 카드 안에서 누른 채 바깥으로 나가 손을 떼어도 창이 유지됩니다.",
              )}
            </li>
            <li>
              {t(
                "A downward swipe scrolls a nested list first. The sheet can move once the list and body reach the top.",
                "아래로 쓸어내리면 안쪽 목록이 먼저 스크롤됩니다. 목록과 본문이 모두 맨 위에 도달하면 시트를 끌 수 있습니다.",
              )}
            </li>
            <li>
              {t(
                "If you switch to instant motion and close during entry, only the completed exit triggers a callback.",
                "열리는 도중 즉시 닫기로 전환하면 닫기 완료 콜백만 실행합니다.",
              )}
            </li>
          </ul>
          <h2>{t("v0.2.0 · Local preview", "v0.2.0 · 로컬 개발 버전")}</h2>
          <ul>
            <li>
              {t(
                "Automatic styles and a server-compatible entry with an internal client boundary.",
                "기본 스타일을 자동으로 적용하고 서버 호환 진입점 안으로 클라이언트 경계를 옮겼습니다.",
              )}
            </li>
            <li>
              {t(
                "Three sheet layouts, customizable handles, shared themes and per-part styling.",
                "시트 형태 3종, 손잡이 설정, 공통 테마와 부위별 스타일을 지원합니다.",
              )}
            </li>
            <li>
              {t(
                "Build independent animated UI with useMotionFrame and useNativeMotion.",
                "useMotionFrame과 useNativeMotion으로 직접 애니메이션 UI를 만들 수 있습니다.",
              )}
            </li>
            <li>
              {t(
                "English and Korean guides, a style studio and a version-free local archive name.",
                "영어와 한국어 문서, 스타일 스튜디오, 버전 없는 로컬 패키지 파일 이름을 추가했습니다.",
              )}
            </li>
          </ul>
          <h2>{t("Upgrading from v0.1", "이전 버전에서 변경하기")}</h2>
          <p>
            {t(
              "Remove the old stylesheet import and replace showHandle={false} with handle={false}. The old prop and CSS path remain available for compatibility.",
              "기존 스타일 파일 import를 지우고 showHandle={false}를 handle={false}로 바꾸세요. 이전 속성과 CSS 경로는 호환을 위해 유지합니다.",
            )}
          </p>
          <Link href={href(lang, "installation")}>
            {t("Installation guide →", "설치 가이드 →")}
          </Link>
        </>
      );
  }
}
