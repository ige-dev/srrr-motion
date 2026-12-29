import { Options } from "./options";
import Link from "./doc-link";
import { MotionFrame, FrameClose } from "srrr-motion";
import { MoonStar, ChevronUp } from "lucide-react";
import { translate, href, type Language } from "./language";
import { CustomDialog, NumberDemo } from "./motion-demo";
import { getSamples } from "./samples";
import { Code } from "./code";

export function MotionGuide({
  topic,
  lang,
}: {
  topic: "custom-dialog" | "motion-frame" | "native-motion";
  lang: Language;
}) {
  const t = translate(lang);
  const samples = getSamples(lang);
  const head = [t("Name", "이름"), t("Type", "타입"), t("How to use it", "사용법")];
  const options = [
    [
      "spring",
      "Spring",
      t(
        "Optional stiffness, damping and mass. Defaults to 380, 36 and 1.",
        "강성, 감쇠, 질량입니다. 기본값은 380, 36, 1입니다.",
      ),
      "spring: { stiffness: 420, damping: 38 }",
    ],
    [
      "motion",
      '"system" | "instant"',
      t(
        "Respect reduced motion by default. Use instant to skip the animation.",
        "기본적으로 시스템의 동작 줄이기를 따릅니다. instant로 전환을 생략합니다.",
      ),
      'motion: "instant"',
    ],
    [
      "onUpdate",
      "(value: number) => void",
      t(
        "Runs on value changes. Write to an element ref for a custom effect.",
        "값이 바뀔 때 호출합니다. 직접 효과를 그리려면 요소의 ref에 적용하세요.",
      ),
      "onUpdate: (value) => { latest.current = value }",
    ],
  ];
  const stops = [
    [
      "snapPoints",
      "readonly number[]",
      t(
        "Increasing fractions above 0 through 1. The last stop maps to progress 1.",
        "0 초과 1 이하의 오름차순 비율입니다. 마지막 위치의 진행률은 1입니다.",
      ),
      topic === "custom-dialog" ? "snapPoints={[0.4, 1]}" : "snapPoints: [0.4, 1]",
    ],
    [
      "snapIndex / defaultSnapIndex",
      "number",
      t(
        "Control the zero-based index, or set the starting stop for each opening.",
        "0부터 시작하는 위치를 제어하거나 열릴 때 사용할 초기 위치를 설정합니다.",
      ),
      topic === "custom-dialog" ? "defaultSnapIndex={1}" : "defaultSnapIndex: 1",
    ],
    [
      "onSnapChange / onSnapComplete",
      "(index: number) => void",
      t(
        "Handle a requested position or a newly reached position, including the initial stop for onSnapComplete.",
        "위치 변경 요청 또는 새 위치에 정착한 시점에 실행합니다. onSnapComplete에는 처음 위치도 포함됩니다.",
      ),
      topic === "custom-dialog"
        ? "onSnapChange={setIndex} onSnapComplete={console.log}"
        : "onSnapChange: setIndex, onSnapComplete: console.log",
    ],
    [
      "snapSpring / exitSpring",
      "Spring",
      t(
        "Override the base spring for snapping and closing.",
        "위치를 옮길 때와 닫을 때 기본 스프링을 변경합니다.",
      ),
      topic === "custom-dialog"
        ? "snapSpring={{ damping: 36 }} exitSpring={{ damping: 42 }}"
        : "snapSpring: { damping: 36 }, exitSpring: { damping: 42 }",
    ],
    [
      "gesture",
      "GestureSettings",
      t(
        "Set projection, dismissThreshold and snapMode. Spread motionPresets.ios or motionPresets.android for a complete profile.",
        "projection, dismissThreshold와 snapMode를 정합니다. motionPresets.ios 또는 motionPresets.android를 펼쳐서 한 번에 설정할 수 있습니다.",
      ),
      topic === "custom-dialog"
        ? 'gesture={{ projection: 0.14, snapMode: "adjacent" }}'
        : 'gesture: { projection: 0.14, snapMode: "adjacent" }',
    ],
  ];
  if (topic === "custom-dialog")
    return (
      <>
        <div className="motion-example">
          <MotionFrame
            label={t("Sleep timer", "취침 타이머")}
            trigger={t("Open timer card", "타이머 카드 열기")}
            triggerProps={{ className: "primary" }}
            from={{ y: -120, scale: 0.92, rotate: -5, opacity: 0 }}
            to={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
            spring={{ stiffness: 330, damping: 29 }}
            drag={{
              axis: "y",
              distance: -120,
              handle: (
                <div className="timer-handle">
                  {t("Swipe up to close", "위로 밀어 닫기")}
                  <ChevronUp size={18} />
                </div>
              ),
            }}
            classNames={{ layer: "timer-dialog", panel: "timer-card" }}
          >
            <div className="timer-body">
              <MoonStar size={40} aria-hidden />
              <h2>{t("Sleep timer", "취침 타이머")}</h2>
              <p>{t("Playback ends in 30 minutes.", "30분 후에 재생이 끝납니다.")}</p>
              <FrameClose>{t("Close", "닫기")}</FrameClose>
            </div>
          </MotionFrame>
        </div>
        <h2>{t("Your design, two positions", "직접 디자인하고 두 위치 정하기")}</h2>
        <p>
          {t(
            "Try opening the timer card, then swipe its top strip upward. This demo shows a transition only. It does not start a timer. The example below uses a plain background so you can paste it straight into a server page.",
            "타이머 카드를 열고 위쪽 영역을 위로 밀어 보세요. 화면 전환을 체험하는 예제이므로 타이머는 시작되지 않습니다. 아래 코드는 서버 페이지에 바로 붙여 넣을 수 있도록 단색 배경으로 만들었습니다.",
          )}
        </p>
        <Code name="app/page.tsx" source={samples.custom} />
        <h2>{t("How the frame works", "동작 원리")}</h2>
        <p>
          {t(
            "Pass these props to MotionFrame. Find label, trigger, open, scrollbar, motion and callbacks in the ",
            "아래 설정은 MotionFrame의 여는 태그에 넣습니다. label, trigger, open, scrollbar, motion과 콜백은 ",
          )}
          <Link href={href(lang, "api") + "#shared"}>{t("shared props", "공통 속성")}</Link>
          {t(" section.", "에서 확인하세요.")}
        </p>
        <p>
          {t(
            "srrr creates a native dialog with a surface for your content. It animates from the closed pose to the open pose and reverses on exit. The server prepares the poses and children. A small client boundary handles the spring, gestures, Escape, focus and scroll locking.",
            "srrr는 직접 만든 내용을 담는 기본 dialog와 내부 요소를 만듭니다. 닫힌 위치에서 열린 위치로 이동하다가 닫을 때 반대로 움직입니다. 위치와 콘텐츠는 서버에서 준비하고 내부 클라이언트 컴포넌트가 스프링, 제스처, Esc, 포커스와 스크롤 잠금을 처리합니다.",
          )}
        </p>
        <p>
          {t(
            "Close the card with the button, Escape, a swipe or a click outside it. As soon as the dialog starts closing, the backdrop disappears. The card continues moving until it leaves. Set closeOnBackdrop={false} to ignore outside clicks.",
            "닫기 버튼, Esc, 위로 밀기 또는 배경 클릭으로 닫아 보세요. 닫기가 시작되면 배경이 바로 사라지고 카드만 퇴장 모션을 마칩니다. 배경을 눌러도 창을 유지하려면 closeOnBackdrop={false}를 지정하세요.",
          )}
        </p>
        <Options
          head={head}
          rows={[
            [
              "from / to",
              "MotionPose",
              t(
                "Closed and open poses. By default the surface fades from transparent to opaque.",
                "닫힌 상태와 열린 상태입니다. 기본 동작은 투명도 0에서 1까지의 전환입니다.",
              ),
              "from={{ opacity: 0, y: 64 }} to={{ opacity: 1, y: 0 }}",
            ],
            [
              "x / y",
              "number",
              t(
                "Horizontal and vertical translation in pixels. Both default to 0.",
                "가로와 세로 이동입니다. 픽셀 단위이고 기본값은 0입니다.",
              ),
              "from={{ x: -80, y: 20 }}",
            ],
            [
              "scale / rotate",
              "number",
              t(
                "Scale factor and rotation in degrees. Defaults are 1 and 0.",
                "배율과 회전 각도입니다. 기본값은 각각 1과 0도입니다.",
              ),
              "from={{ scale: 0.94, rotate: -4 }}",
            ],
            [
              "opacity",
              "number",
              t("A number between 0 and 1.", "0부터 1까지의 투명도입니다."),
              "from={{ opacity: 0 }} to={{ opacity: 1 }}",
            ],
            [
              "via",
              "readonly MotionKeyframe[]",
              t(
                "Intermediate poses with increasing at values between 0 and 1. Current progress selects a segment.",
                "시작과 끝 사이에 통과할 자세입니다. at을 0과 1 사이에서 점차 크게 지정합니다.",
              ),
              "via={[{ at: 0.6, scale: 1.03 }]}",
            ],
            ...stops,
            [
              "drag",
              "{ handle, label?, axis?, distance? }",
              t(
                "Optional custom grip. Use a signed distance in pixels. A negative value dismisses upward or left.",
                "선택한 손잡이 영역에서 끌 수 있습니다. 축과 픽셀 거리를 지정하세요. 음수는 위쪽 또는 왼쪽으로 닫힙니다.",
              ),
              t(
                'drag={{ handle: "Swipe down", axis: "y", distance: 240 }}',
                'drag={{ handle: "아래로 밀기", axis: "y", distance: 240 }}',
              ),
            ],
            [
              "drag.label",
              "string",
              t(
                "Give the grip an accessible name. Use the same direction in the hint and the drag distance.",
                "손잡이를 설명하는 접근 가능한 이름입니다. 안내 문구와 끄는 방향이 일치해야 합니다.",
              ),
              t(
                'drag={{ handle: "←", label: "Swipe left to close", axis: "x", distance: -280 }}',
                'drag={{ handle: "←", label: "왼쪽으로 밀어 닫기", axis: "x", distance: -280 }}',
              ),
            ],
            [
              "closeOnBackdrop",
              "boolean",
              t(
                "By default an outside tap dismisses the panel. Set false to keep it open and provide a close button.",
                "기본적으로 외부를 누르면 닫힙니다. false로 바꾸면 닫기 버튼을 따로 제공하세요.",
              ),
              "closeOnBackdrop={false}",
            ],
            [
              "keyboardBehavior",
              "KeyboardBehavior",
              t(
                "The default auto fits the panel to the visible area. Use resize to keep its proportions while typing.",
                "기본값 auto는 보이는 화면에 패널을 맞춥니다. 입력 중 비율을 유지하려면 resize를 쓰세요.",
              ),
              'keyboardBehavior="resize"',
            ],
            [
              "theme",
              "MotionFrameTheme",
              t(
                "Start with surface, color, width, radius, padding and backdrop. The maximum width adapts to the viewport.",
                "surface, color, width, radius, padding, backdrop부터 설정하세요. 최대 너비는 화면에 맞춰 조절됩니다.",
              ),
              'theme={{ width: 340, radius: 24, backdrop: "rgb(0 0 0 / 35%)" }}',
            ],
            [
              "closeOnNavigate",
              "boolean",
              t(
                "Ordinary links wait for exit by default. For a router use useFrame().closeThen in a child.",
                "일반 링크는 퇴장이 끝날 때까지 기다립니다. 라우터는 자식 컴포넌트에서 useFrame().closeThen으로 연결합니다.",
              ),
              "closeOnNavigate={false}",
            ],
            [
              "initialFocus",
              '"auto" | "dialog" | "input"',
              t(
                "Focus the form itself by default or request its first editable field.",
                "폼을 열 때 창에 먼저 포커스를 둡니다. input으로 첫 입력칸을 선택할 수 있습니다.",
              ),
              'initialFocus="input"',
            ],
            [
              "styles / classNames",
              "trigger, layer, panel, handle",
              t(
                "Start with theme.backdrop for the scrim. Override individual parts only when needed.",
                "뒷배경은 theme.backdrop으로 지정합니다. 필요한 경우에만 부위별 스타일을 추가하세요.",
              ),
              'styles={{ panel: { padding: 16 } }} classNames={{ handle: "grip" }}',
            ],
          ]}
        />
        <p>
          {t(
            "Use the same label, trigger, open, defaultOpen, onOpenChange, motion, spring, dismissible and completion props as Frame. Place FrameClose inside your content. Keep the surface transform and opacity available to the spring.",
            "label, trigger, open, defaultOpen, onOpenChange, motion, spring, dismissible과 완료 이벤트는 Frame과 같습니다. 본문에 FrameClose를 넣고 패널의 transform과 opacity는 스프링이 사용할 수 있게 두세요.",
          )}
        </p>
        <p>
          {t(
            "To choose your own elements or map the spring to more than one effect, use the hook directly.",
            "태그를 직접 정하거나 스프링 하나에 여러 효과를 연결하려면 아래 훅을 사용하세요.",
          )}
        </p>
        <p>
          <Link href={href(lang, "motion-lab")}>
            {t("Add a three-stop dialog", "3단계로 펼쳐지는 창 만들기")} →
          </Link>
        </p>
        <Link href={href(lang, "motion-frame")}>useMotionFrame →</Link>
      </>
    );
  if (topic === "motion-frame")
    return (
      <>
        <CustomDialog lang={lang} />
        <h2>{t("1. Start with your own markup", "1. 직접 만든 화면으로 시작하기")}</h2>
        <p>
          {t(
            "Open the card and drag the top strip to the right. The card moves horizontally and rotates as it closes. This example uses a plain dialog and a section, with no preset panel or srrr stylesheet.",
            "카드를 열고 상단 영역을 오른쪽으로 끌어 보세요. 수평으로 움직이면서 회전해 닫힙니다. 일반 dialog와 section으로 만든 예제라 기본 패널이나 srrr 스타일을 가져오지 않습니다.",
          )}
        </p>
        <p>
          {t(
            "Create a Client Component. The hook stays mounted while the dialog comes and goes. Use present to decide when to render it. That gives the closing spring time to finish.",
            "클라이언트 컴포넌트를 만들고 대화상자가 닫혀도 훅은 유지하세요. present가 참일 때만 대화상자를 그리면 닫기 스프링이 끝날 시간을 확보할 수 있습니다.",
          )}
        </p>
        <Code name="CustomDialog.tsx" source={samples.motionFrame} />
        <h2>
          {t("2. Map one value to several effects", "2. 값 하나를 여러 효과에 연결하기")}
        </h2>
        <p>
          {t(
            "Progress starts at 0 and reaches 1 at the highest stop. The example turns that range into 240 to 0 pixels of movement and 8 to 0 degrees of rotation. Change the output ranges or use scale instead. useTransform follows the same value during a drag.",
            "progress는 0에서 출발해 가장 높은 위치에서 1이 됩니다. 예제는 이 범위를 240px에서 0px까지의 이동과 8도에서 0도까지의 회전으로 바꿉니다. 출력 범위를 바꾸거나 scale에 연결해 보세요. 손으로 끌 때도 useTransform이 같은 값을 따라갑니다.",
          )}
        </p>
        <h2>{t("3. Connect the controls", "3. 조작 연결하기")}</h2>
        <Options
          head={head}
          rows={[
            [
              "present",
              "boolean",
              t(
                "True until the exit finishes. Render the dialog while true.",
                "퇴장이 끝날 때까지 참입니다. 이 값으로 표시 여부를 정합니다.",
              ),
              "if (!present) return null",
            ],
            [
              "progress",
              "MotionValue<number>",
              t(
                "Read or transform the spring position. A spring can overshoot.",
                "스프링 위치를 읽고 변환합니다. 반동으로 목표값을 넘을 수 있습니다.",
              ),
              "const amount = progress.get()",
            ],
            [
              "snapIndex / snapTo",
              "number / (index) => void",
              t(
                "Read the selected position or move to a zero-based index.",
                "현재 선택된 위치를 읽거나 0부터 시작하는 인덱스로 이동합니다.",
              ),
              "<button onClick={() => snapTo(1)}>{snapIndex + 1}</button>",
            ],
            [
              "dialogProps",
              "ref + events",
              t(
                "Optional. Spread on a native dialog for modal focus, scroll lock, Escape and method=dialog. Leave open unset.",
                "선택 사항입니다. dialog에 펼치면 모달 포커스, 스크롤 잠금, Esc, method=dialog를 처리합니다. open 속성은 생략하세요.",
              ),
              t(
                '<dialog {...dialogProps} aria-label="Player">…</dialog>',
                '<dialog {...dialogProps} aria-label="재생기">…</dialog>',
              ),
            ],
            [
              "dragProps",
              "style + pointer events",
              t(
                "Spread on a dedicated drag surface. Preserve its touchAction style. Supply a separate close button.",
                "드래그 전용 영역에 펼치세요. touchAction 스타일을 유지하고 별도 닫기 버튼도 제공하세요.",
              ),
              t("<div {...dragProps}>Drag</div>", "<div {...dragProps}>드래그</div>"),
            ],
          ]}
        />
        <h2>{t("4. Close and reopen", "4. 닫기와 다시 열기")}</h2>
        <p>
          {t(
            "With dialogProps, the backdrop disappears immediately when open becomes false. srrr keeps focus in the card until the visible exit ends, releases the scroll lock and returns focus before onAfterClose runs. Reopen during exit to restore your backdrop and cancel the pending close. If you ignore a close request, the backdrop stays visible.",
            "dialogProps를 사용하면 open이 false로 바뀌는 즉시 배경이 사라집니다. 카드가 화면에서 사라질 때까지 포커스를 안쪽에 유지합니다. 이후 스크롤 잠금을 풀고 포커스를 돌려준 다음 onAfterClose를 호출합니다. 퇴장 중 다시 열면 이전 닫기는 취소되고 배경이 복구됩니다. 닫기 요청을 무시하면 배경은 그대로 유지됩니다.",
          )}
        </p>
        <h2>MotionFrameOptions</h2>
        <p>
          {t(
            "Pass these entries inside useMotionFrame({ … }). Use closeThen on the returned controls.",
            "객체 설정은 useMotionFrame({ … }) 안에 넣습니다. closeThen은 훅이 반환한 함수로 호출하세요.",
          )}
        </p>
        <Options
          head={head}
          rows={[
            [
              "open",
              "boolean",
              t(
                "Required. Change it to animate entry or exit.",
                "필수입니다. 값을 바꾸면 열기 또는 닫기가 시작됩니다.",
              ),
              "open: isOpen",
            ],
            [
              "dismissible",
              "boolean",
              t(
                "False blocks Escape, backdrop and drag dismissal. A multi-stop grip can still move between stops.",
                "false이면 Esc, 배경 클릭과 드래그로 닫을 수 없습니다. 여러 위치 사이의 이동은 가능합니다.",
              ),
              "dismissible: false",
            ],
            ...stops,
            [
              "onDismiss",
              "(reason) => void",
              t(
                "Set open to false for drag, escape or close requests. Ignore a request to stay open.",
                "drag, escape, close 요청에 open을 false로 바꾸세요. 무시하면 열린 상태를 유지합니다.",
              ),
              "onDismiss: () => setOpen(false)",
            ],
            [
              "onBackdropClick",
              "() => void",
              t(
                "Optional. Called when a press starts and ends on the dialog background. Set open to false here to allow outside clicks to close the dialog.",
                "선택 사항입니다. 배경을 누르고 배경에서 손을 뗄 때 실행됩니다. 배경 클릭으로 닫으려면 여기서 open을 false로 바꾸세요.",
              ),
              "onBackdropClick: () => setOpen(false)",
            ],
            [
              "axis",
              '"x" | "y"',
              t("Drag axis. Defaults to y.", "드래그 축입니다. 기본값은 y입니다."),
              'axis: "x"',
            ],
            [
              "distance",
              "number",
              t(
                "Signed non-zero drag distance in pixels. Default 240. Negative means left or up.",
                "0이 아닌 드래그 거리입니다. 기본값은 240px이고 음수는 왼쪽이나 위쪽입니다.",
              ),
              "distance: -280",
            ],
            [
              "closeThen",
              "(run: () => void) => void",
              t(
                "Supply onDismiss and pass a router call to closeThen. It runs after exit. Set closeOnNavigate to false to opt out for normal links.",
                "onDismiss를 연결하고 closeThen에 라우터 호출을 넘기면 퇴장 후 실행합니다. 일반 링크의 자동 처리는 closeOnNavigate를 false로 지정하면 끌 수 있습니다.",
              ),
              'closeThen(() => router.push("/library"))',
            ],
            [
              "closeOnNavigate",
              "boolean",
              t(
                "Ordinary same-tab links wait for the exit by default. Turn this off if your app owns navigation.",
                "같은 탭 링크는 기본적으로 닫기 전환을 기다립니다. 라우터가 이동을 처리하면 끌 수 있습니다.",
              ),
              "closeOnNavigate: false",
            ],
            [
              "initialFocus",
              '"auto" | "dialog" | "input"',
              t(
                "Choose dialog to focus the panel first. Choose input to begin editing right away.",
                "dialog는 패널을, input은 편집 가능한 첫 입력칸을 선택합니다.",
              ),
              'initialFocus: "dialog"',
            ],
            [
              "keyboardBehavior",
              "KeyboardBehavior",
              t(
                "Keep the keyboard out of the way with auto. Choose none only when you adjust the panel yourself.",
                "입력칸이 가려지지 않게 하려면 기본값 auto를 사용하세요. 패널을 직접 조절할 때만 none을 선택하세요.",
              ),
              'keyboardBehavior: "auto"',
            ],
            [
              "onAfterOpen / onAfterClose",
              "() => void",
              t(
                "Called once after entry or exit finishes. Interrupted transitions skip their completion callback.",
                "열기 또는 닫기가 끝나면 한 번 호출합니다. 도중에 취소된 동작의 완료 콜백은 실행하지 않습니다.",
              ),
              'onAfterOpen: () => performance.mark("opened"),\nonAfterClose: () => performance.mark("closed")',
            ],
            ...options,
          ]}
        />
        <p>
          {t(
            "If you skip dialogProps, the hook only supplies motion and presence. Provide your own focus, dismissal and accessibility behavior. Keep the library hook in the client file and pass server-rendered children into it.",
            "dialogProps를 생략하면 모션과 표시 상태를 제공합니다. 포커스, 닫기와 접근성은 직접 처리하세요. 훅은 클라이언트 파일에 두고 서버에서 만든 내용을 자식으로 넣을 수 있습니다.",
          )}
        </p>
        <Link href={href(lang, "native-motion")}>
          {t("Control a spring directly →", "스프링을 직접 제어하기 →")}
        </Link>
      </>
    );
  return (
    <>
      <NumberDemo lang={lang} />
      <h2>{t("From zero to 160 pixels", "0에서 160픽셀까지")}</h2>
      <p>
        {t(
          "Press Move, then Return before the dot stops. The new target takes over from its current position. Stop holds the dot in place. Reset moves it straight back to zero.",
          "이동을 누른 후 점이 멈추기 전에 돌아오기를 누르세요. 현재 위치에서 새 목표를 향해 움직입니다. 멈춤은 위치를 유지하고 초기화는 즉시 0으로 돌아갑니다.",
        )}
      </p>
      <Code name="Slider.tsx" source={samples.native} />
      <h2>{t("Control the value", "값 제어하기")}</h2>
      <p>
        {t(
          "Pass a finite initial number as the first argument. The hook owns a MotionValue. Pass it to a Motion element, transform it with useTransform, or update a DOM ref with onUpdate. Avoid calling setState every frame.",
          "첫 인수는 유한한 초기 숫자입니다. 훅에서 받은 MotionValue를 Motion 요소에 전달하거나 useTransform으로 변환하거나 onUpdate에서 DOM ref를 갱신하세요. 매 프레임 setState를 호출할 필요가 없습니다.",
        )}
      </p>
      <Options
        head={head}
        rows={[
          [
            "value",
            "MotionValue<number>",
            t(
              "Read value.get() or subscribe with value.on('change', callback).",
              "value.get()으로 읽거나 value.on('change', callback)으로 구독합니다.",
            ),
            "const current = value.get()",
          ],
          [
            "start",
            "(target, options?) => void",
            t(
              "Move toward a finite target. Retargeting an active spring keeps its velocity by default.",
              "유한한 목표값으로 이동합니다. 동작 중 목표를 바꾸면 기본적으로 속도를 이어받습니다.",
            ),
            "start(160, { velocity: 120, spring: { damping: 32 } })",
          ],
          [
            "sequence",
            "(steps, onComplete?) => void",
            t(
              "Apply MotionStep targets in order with optional delays in seconds. The final rest completes the plan.",
              "MotionStep 배열을 순서대로 실행합니다. 대기 시간은 초 단위이며 마지막 위치에 정착하면 완료됩니다.",
            ),
            "sequence([{ to: 1 }, { to: 0, delay: 0.2 }])",
          ],
          [
            "stop",
            "() => void",
            t(
              "Cancel movement without a completion callback.",
              "완료 콜백 없이 움직임을 중지합니다.",
            ),
            "stop()",
          ],
          [
            "jump",
            "(value: number) => void",
            t(
              "Cancel and set the position immediately.",
              "동작을 중단하고 지정한 값으로 즉시 이동합니다.",
            ),
            "jump(0)",
          ],
        ]}
      />
      <p>
        <Link href={href(lang, "sequences")}>
          {t("Try an interruptible sequence", "중단 가능한 시퀀스 실습하기")} →
        </Link>
      </p>
      <h2>NativeMotionOptions</h2>
      <p>
        {t(
          "Pass these fields as the second argument in useNativeMotion(0, { … }).",
          "useNativeMotion(0, { … })의 두 번째 인수에 아래 항목을 넣으세요.",
        )}
      </p>
      <Options
        head={head}
        rows={[
          ...options,
          [
            "onRest",
            "(value: number) => void",
            t("Called after reaching a target.", "목표값에 도착했을 때 호출합니다."),
            "onRest: (value) => console.log(value)",
          ],
        ]}
      />
      <h2>MotionTarget</h2>
      <p>
        {t(
          "The second argument of start applies to a single movement. Override spring settings, pass a velocity in units per second or supply onComplete. Interrupted movements skip onComplete. The hook cancels pending frames when it unmounts.",
          "start의 두 번째 인수는 한 번의 이동에 적용됩니다. spring을 바꾸거나 초당 단위인 velocity, 완료 함수 onComplete를 넣을 수 있습니다. 중단된 이동은 완료 함수를 건너뜁니다. 훅이 해제될 때 예약한 프레임을 취소합니다.",
        )}
      </p>
      <Code
        name="start"
        source={
          "start(160, {\n  spring: { damping: 26 },\n  velocity: 120,\n  onComplete: () => console.log(value.get())\n})"
        }
      />
      <p>
        <a href="https://motion.dev/docs/react">
          {t("Read the Motion for React docs", "Motion for React 공식 문서 보기")} ↗
        </a>
      </p>
    </>
  );
}
