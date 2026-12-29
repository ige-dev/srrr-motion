import { Options } from "./options";
import Link from "./doc-link";
import { MapPin, MapPinned } from "lucide-react";
import { BottomSheet, FrameClose, motionPresets } from "srrr-motion";
import { Table } from "./api-table";
import { Code } from "./code";
import { href, translate, type Language } from "./language";
import { InboxDemo, SequenceDemo } from "./motion-examples";
import { advancedSamples } from "./motion-samples";

function Itinerary({ lang }: { lang: Language }) {
  const t = translate(lang);
  const places = [
    t("Haneda Airport", "하네다 공항"),
    t("Tokyo Station", "도쿄역"),
    t("Imperial Palace Gardens", "황궁 정원"),
    t("Hibiya Park", "히비야 공원"),
    t("Ginza", "긴자"),
    t("Tsukiji Market", "쓰키지 시장"),
    t("Hama-rikyu Gardens", "하마리큐 정원"),
    t("Tokyo Tower", "도쿄 타워"),
    t("Meiji Shrine", "메이지 신궁"),
    t("Yoyogi Park", "요요기 공원"),
    t("Omotesando", "오모테산도"),
    t("Shibuya Crossing", "시부야 스크램블 교차로"),
    t("Shinjuku Gyoen", "신주쿠 교엔"),
    t("Golden Gai", "골든가이"),
    t("Ueno Park", "우에노 공원"),
    t("Tokyo National Museum", "도쿄 국립박물관"),
    t("Ameyoko", "아메요코"),
    t("Senso-ji", "센소지"),
    t("Sumida Park", "스미다 공원"),
    t("Tokyo Skytree", "도쿄 스카이트리"),
  ];
  return (
    <BottomSheet
      {...motionPresets.android}
      label={t("Trip itinerary", "여행 일정")}
      trigger={
        <>
          <MapPinned size={18} />
          {t("Open itinerary", "일정 열기")}
        </>
      }
      triggerProps={{ className: "primary" }}
      snapPoints={[0.48, 0.92]}
      scrollBehavior="expand-first"
      handleLabel={t("Itinerary height", "일정 높이")}
      theme={{ width: 520 }}
      classNames={{ panel: "itinerary" }}
      header={
        <div className="itinerary-title">
          <h2>{t("Tokyo itinerary", "도쿄 여행 일정")}</h2>
          <span>{t("Swipe up on the list", "목록을 위로 밀어 보세요")}</span>
        </div>
      }
      footer={<FrameClose className="primary">{t("Done", "완료")}</FrameClose>}
    >
      <ol>
        {places.map((place, i) => (
          <li key={place}>
            <MapPin size={19} aria-hidden />
            <span>{place}</span>
            <small>
              {t("Day ", "여행 ")}
              {Math.floor(i / 4) + 1}
              {t("", "일 차")}
            </small>
          </li>
        ))}
      </ol>
    </BottomSheet>
  );
}

type Props = { lang: Language; topic: "motion-lab" | "snap-motion" | "sequences" };

export function AdvancedGuide({ lang, topic }: Props) {
  const t = translate(lang);
  const samples = advancedSamples(lang);
  const head = [t("Option", "설정"), t("Behavior", "동작")];
  if (topic === "snap-motion")
    return (
      <>
        <InboxDemo lang={lang} />
        <h2>{t("Reveal an action", "밀어서 작업 열기")}</h2>
        <p>
          {t(
            "Slide a message to the left and mark it as read. Open the same row again to undo. You can also press the three dots, then Tab to the action. Escape closes the row.",
            "알림을 왼쪽으로 밀고 읽음 버튼을 누르세요. 같은 행을 다시 열면 안 읽은 상태로 되돌릴 수 있습니다. 점 세 개 버튼을 누르고 Tab으로 작업을 선택해도 됩니다. Esc로 행을 닫습니다.",
          )}
        </p>
        <p>
          {t(
            "In this smaller version, −96 exposes a 96 px button and 0 covers it. The hook moves a number. Motion applies that number to the row’s x position.",
            "아래 예제는 두 위치만 사용합니다. −96에서는 96px 너비의 버튼이 드러나고 0에서는 버튼을 가립니다. 훅이 숫자를 바꾸면 Motion이 그 값을 행의 가로 위치에 적용합니다.",
          )}
        </p>
        <Code name="InboxItem.tsx" source={samples.reveal} />
        <h2>{t("Choose the stops", "멈출 위치 선택하기")}</h2>
        <p>
          {t(
            "Copy fields into the object passed to useSnapMotion. Set a starting index with defaultSnapIndex: 1 or control it with snapIndex.",
            "useSnapMotion에 전달할 객체에 아래 설정을 넣으세요. 처음만 지정하려면 defaultSnapIndex에 1을 넣고, 계속 제어하려면 snapIndex를 쓰세요.",
          )}
        </p>
        <Options
          head={head}
          rows={[
            [
              "snapPoints",
              t(
                "At least two finite pixels in increasing order. Negative numbers and 0 work. Sheets use fractions.",
                "작은 값부터 순서대로 두 개 이상의 픽셀 값을 지정합니다. 음수와 0도 가능합니다. 시트에서는 비율을 사용합니다.",
              ),
              "snapPoints: [-96, 0, 96]",
            ],
            [
              "axis · reverse",
              t(
                "Drag right to increase x, down to increase y. Set reverse to true for left or up. The default is x.",
                "기본 축은 x입니다. 오른쪽이나 아래로 끌면 값이 커집니다. reverse를 켜면 왼쪽이나 위로 끌 때 커집니다.",
              ),
              'axis: "y", reverse: true',
            ],
            [
              "rubberBand",
              t(
                "Maximum stretch in pixels during a pull. 0 clamps the value. Reduced motion removes this stretch.",
                "끝을 넘겨 끌 때 늘어나는 거리의 상한입니다. 기본값은 0px이며 동작 줄이기 설정에서도 늘어나지 않습니다.",
              ),
              "rubberBand: 24",
            ],
            [
              "gesture",
              t(
                "Adjust projection in seconds or limit each release to one adjacent stop with snapMode.",
                "projection으로 속도를 반영할 시간(초)을 정하거나 snapMode로 한 번에 이동할 단계를 제한합니다.",
              ),
              'gesture: { projection: 0.12, snapMode: "adjacent" }',
            ],
            [
              "spring · motion",
              t(
                "Use a spring for releases, or set motion to instant to snap immediately.",
                "손을 떼면 스프링으로 이동합니다. motion을 instant로 정하면 즉시 이동합니다.",
              ),
              'spring: { stiffness: 460, damping: 36 }, motion: "system"',
            ],
            [
              "snapIndex · defaultSnapIndex",
              t(
                "Control the index from a parent or choose a starting point. The first stop is index 0.",
                "부모가 위치를 제어하거나 처음 위치만 정하세요. 첫 위치는 0번입니다.",
              ),
              "snapIndex: index, onSnapChange: setIndex",
            ],
            [
              "disabled",
              t(
                "Stops gesture, keyboard and snapTo requests. A controlled prop can still change the value.",
                "드래그와 키보드, snapTo 요청을 막습니다. 부모의 제어 값은 계속 반영됩니다.",
              ),
              "disabled: isSaving",
            ],
            [
              "onSnapChange",
              t(
                "Receive the requested zero-based index. When using snapIndex, update it here.",
                "이동을 요청한 위치를 0부터 시작하는 번호로 받습니다. snapIndex를 직접 제어한다면 여기서 상태를 바꾸세요.",
              ),
              "onSnapChange: (index) => setIndex(index)",
            ],
            [
              "onSnapComplete",
              t(
                "Use the index after settling to announce the new position.",
                "해당 위치에 정착한 뒤 인덱스를 받습니다. 새 위치를 안내할 때 유용합니다.",
              ),
              "onSnapComplete: (index) => console.log(index)",
            ],
            [
              "onUpdate",
              t(
                "Read each change in pixels. Store it in a ref for live previews.",
                "움직일 때마다 픽셀 값을 받습니다. 실시간 미리보기에는 ref에 기록하세요.",
              ),
              "onUpdate: (px) => { latest.current = px }",
            ],
          ]}
        />
        <h2>{t("Connect your own UI", "직접 만든 UI에 연결하기")}</h2>
        <Options
          head={["SnapMotionControls", t("Usage", "사용법")]}
          rows={[
            [
              "value",
              t("Read the live position in pixels.", "움직이는 동안 픽셀 위치를 읽습니다."),
              "value.get()",
            ],
            [
              "snapIndex",
              t(
                "The selected stop index, starting at zero.",
                "현재 선택한 위치의 번호입니다. 0부터 시작합니다.",
              ),
              "<output>{snapIndex + 1}</output>",
            ],
            [
              "snapTo(index)",
              t(
                "Move to the second stop from a button.",
                "버튼으로 두 번째 위치에 이동합니다.",
              ),
              t(
                "<button onClick={() => snapTo(1)}>Next</button>",
                "<button onClick={() => snapTo(1)}>다음</button>",
              ),
            ],
            [
              "dragProps · sliderProps",
              t(
                "Connect drag input and keyboard commands on a single slider.",
                "한 슬라이더에서 드래그와 키보드 입력을 함께 받습니다.",
              ),
              t(
                '<div {...dragProps} {...sliderProps} aria-label="Volume" />',
                '<div {...dragProps} {...sliderProps} aria-label="음량" />',
              ),
            ],
          ]}
        />
        <p>
          {t(
            "Spread dragProps onto the drag surface. Preserve its touchAction when adding styles. Buttons, links and form fields keep their own taps. A horizontal control still lets the page scroll vertically.",
            "드래그할 요소에 dragProps를 펼쳐 주세요. 스타일을 추가할 때 touchAction을 유지하세요. 내부 버튼, 링크, 입력창은 직접 누를 수 있고 가로 드래그 영역에서도 페이지를 세로로 스크롤할 수 있습니다.",
          )}
        </p>
        <p>
          {t(
            "For a standalone slider, also spread sliderProps and add an aria-label. The arrow keys move one stop. Home and End select the first and last stops. For a row of buttons use snapTo(index) and normal button semantics like the inbox.",
            "독립 슬라이더에는 sliderProps와 aria-label도 넣으세요. 방향키로 한 칸씩 움직이고 Home과 End로 처음과 끝에 갑니다. 버튼이 있는 행은 위 예제처럼 버튼과 snapTo(index)를 사용하세요.",
          )}
        </p>
        <p>
          {t(
            "Bind value directly to a motion element, or write transforms in onUpdate. Use onSnapChange to accept a request and onSnapComplete for a newly settled index, including the initial one. Keep React state changes out of the animation loop.",
            "value를 motion 요소에 직접 연결하거나 onUpdate에서 transform을 갱신하세요. 위치 요청은 onSnapChange에서 처리하고 처음을 포함해 새 위치에 정착했을 때 onSnapComplete를 사용하세요. 매 프레임 React 상태를 바꾸지 않아도 됩니다.",
          )}
        </p>
        <p>
          <Link href={href(lang, "motion-lab")}>
            {t("Try a three-card wallet", "탑승권 세 장으로 실습하기")}
          </Link>
          {" · "}
          <a href="https://motion.dev/docs/react-motion-value">MotionValue</a>
        </p>
      </>
    );
  if (topic === "sequences")
    return (
      <>
        <SequenceDemo lang={lang} />
        <h2>{t("Play, stop and start again", "재생하고 멈추고 다시 시작하기")}</h2>
        <p>
          {t(
            "Increase the layover and press Play. Stop while the plane waits in Tokyo. The second flight stays canceled. Replay starts from Seoul and uses your latest settings.",
            "환승 대기 시간을 늘리고 재생하세요. 도쿄에서 기다리는 중에 중지하면 다음 비행이 취소됩니다. 다시 재생하면 현재 설정으로 서울에서 출발합니다.",
          )}
        </p>
        <p>
          {t(
            "This example uses a straight path. Each step names a destination. The next step waits until the spring has settled, then waits for its own delay in seconds.",
            "아래는 직선으로 움직이는 예제입니다. 단계마다 목적지를 지정합니다. 앞 스프링이 멈추면 다음 단계의 delay에 지정한 시간(초)만큼 기다린 뒤 출발합니다.",
          )}
        </p>
        <Code name="Transfer.tsx" source={samples.sequence} />
        <h2>{t("Plan an interruptible sequence", "중간에 끊을 수 있는 동작 설계하기")}</h2>
        <Options
          head={head}
          rows={[
            [
              "sequence(steps, onComplete?)",
              t(
                "Run a non-empty list of MotionStep objects. Only the final target fires onRest and the completion callback.",
                "하나 이상의 MotionStep을 순서대로 실행합니다. 마지막 위치에 도착해야 onRest와 완료 콜백이 실행됩니다.",
              ),
              "sequence([{ to: 1 }, { to: 0 }], () => setDone(true))",
            ],
            [
              "to · velocity",
              t(
                "Target value and optional starting velocity in units per second. Each step starts at rest by default.",
                "목푯값과 선택적인 초당 시작 속도입니다. 각 단계의 기본 시작 속도는 0입니다.",
              ),
              "{ to: 160, velocity: 240 }",
            ],
            [
              "delay · spring",
              t(
                "Pause before the step, including the first. A per-step spring overrides the matching settings on the hook.",
                "첫 단계를 포함해 실행 전에 기다리는 시간과 스프링입니다. 단계별 설정이 훅의 같은 속성보다 우선합니다.",
              ),
              "{ to: 0, delay: 0.2, spring: { damping: 34 } }",
            ],
            [
              "stop() · jump(value)",
              t(
                "Cancel pending steps and timers. Stop holds the current position. Jump sets a new one immediately.",
                "대기 중인 단계와 타이머를 취소합니다. stop은 현재 위치를 유지하고 jump는 지정한 값으로 바로 이동합니다.",
              ),
              "stop()\njump(0)",
            ],
            [
              "start(to) · sequence(…)",
              t(
                "A new command replaces the previous plan. A canceled plan never runs its completion callback.",
                "새 명령이 기존 계획을 대체합니다. 취소된 계획의 완료 콜백은 실행되지 않습니다.",
              ),
              "start(120)",
            ],
          ]}
        />
        <h2>{t("Tune the spring by feel", "스프링의 반동 조절하기")}</h2>
        <p>
          {t(
            "Try springFromResponse(0.5, 0.85). The first number is the undamped period in seconds. A smaller number feels faster. The second is a damping ratio. Below 1 it can bounce, at 1 it settles without overshooting from rest, and above 1 it slows down. The optional third value sets mass.",
            "springFromResponse(0.5, 0.85)를 사용해 보세요. 첫 숫자는 감쇠가 없을 때 한 번 진동하는 시간(초)입니다. 작을수록 빠릅니다. 두 번째 숫자는 감쇠비입니다. 1보다 작으면 반동이 생길 수 있고 1이면 정지 상태에서 출발해 목표를 넘지 않습니다. 1보다 크면 더 천천히 접근합니다. 세 번째 값은 질량입니다.",
          )}
        </p>
        <p>
          {t(
            "Response is not a deadline. With reduced motion or motion set to instant, srrr skips the waits and goes straight to the last target. Keep essential data operations independent of a visual completion callback.",
            "실제 종료 시간은 달라질 수 있습니다. 기기에서 동작 줄이기를 켜거나 motion을 instant로 설정하면 대기를 건너뛰고 마지막 값으로 이동합니다. 데이터 저장 등 필수 작업은 애니메이션 완료 여부와 독립적으로 처리하세요.",
          )}
        </p>
        <p>
          <Link href={href(lang, "native-motion")}>useNativeMotion</Link>
          {" · "}
          <a href="https://developer.apple.com/videos/play/wwdc2023/10158/">
            {t("Apple’s introduction to springs", "Apple의 스프링 기초 강의")}
          </a>
        </p>
      </>
    );
  return (
    <>
      <h2>{t("Compare the same swipe", "같은 동작으로 차이 느껴 보기")}</h2>
      <p>
        {t(
          "Flick left from Zurich. Try it once with each profile. Then set projection to zero and release halfway. Open the pass and drag its grip, or choose a height with the buttons. Select View code to copy a minimal example with the current swipe settings.",
          "취리히에서 왼쪽으로 빠르게 밀어 보세요. 두 프리셋을 번갈아 쓰고 속도 반영 시간을 0으로 낮춰 중간에서 놓아 보세요. 탑승권을 열면 손잡이나 버튼으로 높이를 조절할 수 있습니다. 코드 보기에서 카드 이동 설정을 담은 예제를 복사할 수 있습니다.",
        )}
      </p>
      <Table
        head={[
          t("Profile", "프리셋"),
          t("Release behavior", "손을 뗐을 때"),
          t("Drag to close", "끌어서 닫기"),
        ]}
        rows={[
          [
            "motionPresets.ios",
            t(
              "Projects 180 ms ahead and may cross several stops.",
              "180ms 뒤의 위치를 예측해 여러 단계를 이동할 수 있습니다.",
            ),
            "46%",
          ],
          [
            "motionPresets.android",
            t(
              "Projects 120 ms ahead and moves one stop at a time.",
              "120ms 뒤의 위치를 예측해 한 단계씩 이동합니다.",
            ),
            "50%",
          ],
          [
            t("Default", "기본값"),
            t(
              "Projects 160 ms ahead with no limit on stops crossed.",
              "160ms 뒤의 위치를 예측하며 이동 단계에 제한이 없습니다.",
            ),
            "48%",
          ],
        ]}
      />
      <p>
        {t(
          "These are srrr’s own starting points. Choose either profile on any device. No OS detection runs. The edge stretch setting applies to the cards. Each profile supplies separate springs for opening, changing stops and closing.",
          "두 프리셋은 srrr에서 설계한 시작값입니다. 운영체제를 자동 판별하지 않고 어떤 기기에서든 원하는 설정을 고를 수 있습니다. 끝단 탄성은 카드에 적용됩니다. 프리셋에는 열기, 위치 변경, 닫기 동작에 쓸 스프링이 따로 있습니다.",
        )}
      </p>
      <h2>{t("Add stops to a custom dialog", "커스텀 창에 정지 위치 추가하기")}</h2>
      <p>
        {t(
          "Paste this into a Next.js Server Component. The middle stop opens first. The grip responds to dragging, arrow keys, Home and End. FrameSnap lets you move to any stop from a button inside the frame.",
          "Next.js 서버 컴포넌트에 붙여 넣으세요. 처음에는 중간 위치에서 열립니다. 손잡이는 드래그와 방향키, Home, End를 지원합니다. 프레임 안에서는 FrameSnap 버튼으로 원하는 위치로 이동할 수 있습니다.",
        )}
      </p>
      <Code source={samples.pass} name="app/page.tsx" />
      <Options
        head={head}
        rows={[
          [
            "via",
            t(
              "Intermediate poses along the path. Values of at must increase strictly between 0 and 1. Missing properties follow the straight line between from and to.",
              "이동 중 통과할 자세입니다. at은 0과 1 사이에서 순서대로 커져야 합니다. 빠진 속성은 from과 to를 직선으로 이은 값으로 채웁니다.",
            ),
            "via={[{ at: 0.45, y: -12, scale: 1.04 }]}",
          ],
          [
            "snapPoints",
            t(
              "Places to stop. The largest fraction maps to progress 1, so [0.4, 0.8] stops at 0.5 and 1. A via point alone does not pause the motion.",
              "실제로 멈추는 위치입니다. 가장 큰 비율이 진행률 1이므로 [0.4, 0.8]에서는 0.5와 1에 멈춥니다. via만 지정하면 그 지점을 지나갑니다.",
            ),
            "snapPoints={[0.4, 0.8]}",
          ],
          [
            "spring · snapSpring · exitSpring",
            t(
              "Set the opening spring first. Override only the values you want to change for snapping or closing.",
              "열 때 사용할 스프링을 지정하고, 위치를 바꾸거나 닫을 때 달라지는 속성만 따로 지정하세요.",
            ),
            "spring={{ stiffness: 390, damping: 34 }}\nsnapSpring={{ damping: 38 }} exitSpring={{ damping: 42 }}",
          ],
          [
            "gesture.projection",
            t(
              "How far to project release velocity, in seconds from 0 to 0.5. Zero selects by distance alone.",
              "손을 뗄 때 속도를 반영하는 시간입니다. 0~0.5초 범위에서 지정하며 0이면 거리만 사용합니다.",
            ),
            "gesture={{ projection: 0.14 }}",
          ],
          [
            "gesture.dismissThreshold",
            t(
              "Fraction of the smallest open stop to pull toward closed, including projected velocity. Range 0–1.",
              "가장 낮은 열린 위치에서 닫히는 쪽으로 끌어야 하는 비율입니다. 예측 이동을 포함하며 0~1 사이입니다.",
            ),
            "gesture={{ dismissThreshold: 0.55 }}",
          ],
          [
            "gesture.snapMode",
            t(
              "projected allows skipping. adjacent limits each gesture to one step, including dismissal. Buttons can still jump directly.",
              "projected는 여러 단계를 건너뜁니다. adjacent는 닫기를 포함해 한 단계씩 이동합니다. 버튼으로는 단계를 건너뛸 수 있습니다.",
            ),
            'gesture={{ snapMode: "adjacent" }}',
          ],
        ]}
      />
      <h2>{t("Expand before scrolling", "시트를 먼저 펼치고 스크롤하기")}</h2>
      <p>
        {t(
          "Open the itinerary on a touch screen. Swipe up from the first row and keep moving. Once the sheet is fully open, the remaining distance scrolls the list. The next swipe scrolls normally. Use the default content-first to keep upward swipes in the list.",
          "터치 화면에서 일정을 열고 첫 행부터 위로 길게 밀어 보세요. 시트가 다 펼쳐지면 남은 거리만큼 목록이 움직입니다. 그다음부터는 기본 스크롤로 동작합니다. 목록부터 스크롤하려면 기본값인 content-first를 사용하세요.",
        )}
      </p>
      <Itinerary lang={lang} />
      <Code name="Itinerary.tsx" source={samples.itinerary} />
      <p>
        <Link href={href(lang, "snap-motion")}>
          {t("Build swipe actions", "스와이프 작업 만들기")}
        </Link>
        {" · "}
        <Link href={href(lang, "pan-motion")}>
          {t("Try free panning", "자유롭게 밀어 보기")}
        </Link>
        {" · "}
        <Link href={href(lang, "sequences")}>
          {t("Chain spring movements", "스프링 동작 이어 붙이기")}
        </Link>
        {" · "}
        <a href="https://developer.android.com/develop/ui/compose/touch-input/pointer-input/drag-composables">
          {t("Android drag gestures", "Android의 드래그 동작")}
        </a>
      </p>
    </>
  );
}
