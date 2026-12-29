import { Options } from "./options";
import Link from "./doc-link";
import { Table } from "./api-table";
import { Code } from "./code";
import { CoreLab } from "./core-lab";
import { href, translate, type Language } from "./language";
import { widgetSamples } from "./widget-samples";

export function CoreGuide({ lang, reference }: { lang: Language; reference: boolean }) {
  const t = translate(lang);
  const samples = widgetSamples(lang);
  if (!reference)
    return (
      <>
        <CoreLab lang={lang} />
        <h2>{t("Read the curve", "그래프 읽기")}</h2>
        <p>
          {t(
            "The horizontal axis shows elapsed milliseconds. The vertical axis shows position, where 0 is the start and 1 is the destination. Move the slider below the chart to inspect one moment. The peak estimate uses 10 ms samples over the first second.",
            "가로축은 시작 후 경과한 시간(ms), 세로축은 위치입니다. 0에서 출발해 1에 도착합니다. 그래프 아래 막대를 움직이면 한 시점의 값을 읽을 수 있습니다. 최대 초과량은 첫 1초를 10ms 간격으로 계산한 근삿값입니다.",
          )}
        </p>
        <p>
          {t(
            "Lower the damping ratio below 1 to see the spring overshoot. Increase the response period to slow the motion. The profiles are tuning presets you can use on any platform. They do not inspect the device.",
            "감쇠비를 1보다 낮춰 목표 지점을 넘었다가 돌아오는 움직임을 확인하세요. 응답 주기를 늘리면 천천히 움직입니다. 두 프리셋은 어느 환경에서나 선택할 수 있고 기기를 자동으로 판별하지 않습니다.",
          )}
        </p>
        <h2>{t("Which import do I need?", "어디에서 가져오나요?")}</h2>
        <Table
          head={[
            t("Import", "가져올 경로"),
            t("Use it for", "용도"),
            t("In Next.js", "Next.js에서"),
          ]}
          rows={[
            [
              "srrr-motion",
              t(
                "Ready-made panels and interaction components.",
                "완성된 패널과 조작 컴포넌트",
              ),
              t(
                "Render with serializable props from a Server Component.",
                "직렬화 가능한 속성으로 서버 컴포넌트에서 사용",
              ),
            ],
            [
              "srrr-motion/motion",
              t(
                "Hooks that bind motion and gestures to your React markup.",
                "직접 만든 화면에 모션과 제스처를 연결하는 훅",
              ),
              t("Call hooks in a Client Component.", "클라이언트 컴포넌트 안에서 훅 호출"),
            ],
            [
              "srrr-motion/core",
              t(
                "Springs, inertia, paths, drag input and order calculations.",
                "스프링, 관성, 경로, 드래그 입력, 순서 계산",
              ),
              t(
                "Sample on the server or run your own client clock.",
                "서버에서 계산하거나 브라우저에서 직접 재생",
              ),
            ],
          ]}
        />
        <h2>{t("1. Compute one frame", "1. 한 시점의 모양 계산하기")}</h2>
        <p>
          {t(
            "A spring turns time into a position. A motion path turns that position into a CSS transform and opacity. This example renders a still frame at 120 ms and needs no browser APIs.",
            "스프링으로 시간에 따른 위치를 구한 다음 모션 경로를 통해 CSS 변환과 투명도로 바꿉니다. 아래 예제는 브라우저 API 없이 120ms 시점의 모습만 그립니다.",
          )}
        </p>
        <Code name="app/page.tsx" source={samples.core} />
        <h2>{t("2. Play it in the browser", "2. 브라우저에서 재생하기")}</h2>
        <p>
          {t(
            "Click Replay to start a new run. Pass elapsed time to sample(), apply the result to a ref and stop at done. With your own clock you own cleanup and reduced motion, too.",
            "다시 재생을 누르면 처음부터 실행합니다. sample()에 경과 시간을 넣고 결과를 ref에 적용하다가 done이 참이면 멈춥니다. 직접 재생할 때는 화면 제거와 동작 줄이기도 함께 처리하세요.",
          )}
        </p>
        <Code name="Jump.tsx" source={samples.replay} />
        <h2>{t("3. Pick a stop from a drag", "3. 드래그가 끝날 위치 구하기")}</h2>
        <p>
          {t(
            "A 320 px panel starts halfway open. The finger moves from y = 360 to 224. Positive distance means upward travel increases progress. The release selects index 1, the higher of the two stops.",
            "320px 높이의 패널이 절반 열린 상태에서 손가락이 y = 360에서 224까지 움직입니다. distance가 양수이면 위로 움직일 때 진행률이 커집니다. 놓으면 두 번째 지점인 인덱스 1을 선택합니다.",
          )}
        </p>
        <Code name="drag.ts" source={samples.gesture} />
        <p>
          {t(
            "For live input, create one session on pointerdown. Pass clientY and timeStamp on each move, finish on pointerup and pass true as the second argument to finish on cancellation. To have React handle pointer capture for you, use ",
            "실제 입력은 pointerdown에서 세션을 만들고 move마다 clientY와 timeStamp를 넘깁니다. pointerup에서 finish를 호출하고 취소 시 두 번째 인수로 true를 전달하세요. 포인터 캡처까지 자동으로 처리하려면 ",
          )}
          <Link href={href(lang, "snap-motion")}>useSnapMotion</Link>
          {t(".", "을 사용하세요.")}
        </p>
        <div className="demo-row">
          <Link href={href(lang, "core-api")}>
            {t("See every core export →", "모든 코어 함수 보기 →")}
          </Link>
        </div>
      </>
    );

  const head = [t("Export", "이름"), t("Result", "반환값"), t("Contract", "사용 규칙")];
  return (
    <>
      <p>
        {t(
          "Use named imports. Motion supplies the spring and inertia generators. No React hooks, stylesheet, browser event listeners or dialog markup are needed by this entry.",
          "이름으로 골라 가져오세요. 스프링과 관성의 시간별 계산에는 Motion을 사용합니다. 코어를 사용할 때는 React 훅, 스타일시트, 브라우저 이벤트 리스너나 대화상자 구조가 필요 없습니다.",
        )}{" "}
        <Link href={href(lang, "core")}>{t("Inspect a curve", "그래프에서 확인하기")}</Link>
      </p>
      <Code
        name="motion.ts"
        source={`import { createInertia, moveItem } from "srrr-motion/core";

const glide = createInertia({
  from: 20, velocity: 1000, min: 0, max: 120, timeConstant: 280
});
const sample = glide.sample(100);
const reordered = moveItem(["A", "B", "C"], 0, 2);`}
      />
      <p>
        {t(
          "The glide targets 120 px. At 100 ms its value is about 83.21 px. The new order is B, C, A. The original array stays intact.",
          "관성 이동의 목표는 120px이고 100ms 시점의 값은 약 83.21px입니다. 새 순서는 B, C, A이며 원본 배열은 유지됩니다.",
        )}
      </p>
      <p>
        {t("Import the functions used in each snippet from ", "각 예제에서 쓰는 함수는 ")}
        <code>srrr-motion/core</code>
        {t(
          ". Test each snippet on its own. Position is measured in CSS pixels, velocity in units per second and elapsed time in milliseconds.",
          "에서 가져오세요. 항목별 코드는 독립된 예제입니다. 위치는 CSS 픽셀, 속도는 초당 이동량, 경과 시간은 밀리초입니다.",
        )}
      </p>
      <h2 id="time">{t("Time and springs", "시간과 스프링")}</h2>
      <Options
        head={head}
        rows={[
          [
            "createSpring(options)",
            "Trajectory",
            t(
              "Set from, to, initial velocity per second and a spring. Set unit to px for pixel rest tolerances. The default is progress.",
              "from, to와 초당 초기 속도 velocity, spring을 지정합니다. 픽셀 위치에는 unit을 px로 지정하세요. 기본값 progress는 더 작은 오차에서 멈춥니다.",
            ),
            'const spring = createSpring({\n  from: 0, to: 240, unit: "px", velocity: 100,\n  spring: { stiffness: 420, damping: 38, mass: 1 },\n})\nspring.sample(120)',
          ],
          [
            "createInertia(options)",
            "Trajectory",
            t(
              "Use from within min and max, velocity in px/s and timeConstant in ms (280 by default). Decay shortens near an edge. Zero stops in place.",
              "min과 max 사이의 from, 초당 픽셀 속도 velocity와 timeConstant를 지정합니다. 기본 280ms이고 경계 가까이에서는 감속 시간이 짧아집니다. 0이면 즉시 정지합니다.",
            ),
            "const glide = createInertia({\n  from: 80, velocity: 600, min: 0, max: 360, timeConstant: 280,\n})\nglide.target",
          ],
          [
            "trajectory.sample(ms)",
            "{ value, done }",
            t(
              "Pass elapsed milliseconds since the start. Each result is a snapshot. trajectory.target is the exact final position.",
              "시작부터의 경과 시간(ms)을 입력합니다. 각 반환값은 독립적이며 trajectory.target은 최종 위치입니다.",
            ),
            "const trajectory = createSpring({ from: 0, to: 1 })\nconst { value, done } = trajectory.sample(180)",
          ],
          [
            "springFromResponse(period, ratio?, mass?)",
            "Required<Spring>",
            t(
              "Period in seconds, damping ratio and mass. Defaults for ratio and mass are both 1. Period describes the undamped cycle.",
              "초 단위의 무감쇠 주기, 감쇠비, 질량입니다. 감쇠비와 질량의 기본값은 각각 1입니다.",
            ),
            "springFromResponse(0.35, 0.9, 1)",
          ],
          [
            "springOptions(spring?)",
            "Required<Spring>",
            t(
              "Fill stiffness, damping, mass with 380, 36, 1. Values must be finite and positive.",
              "누락된 stiffness, damping, mass를 각각 380, 36, 1로 채웁니다. 각 값은 유한한 양수여야 합니다.",
            ),
            "springOptions({ damping: 32 })",
          ],
          [
            "motionPresets",
            "ios · android",
            t(
              "Each profile includes spring, snapSpring, exitSpring and gesture. Spread a profile into a frame or choose a single field.",
              "각 프리셋에 spring, snapSpring, exitSpring, gesture가 있습니다. 패널에 펼쳐 넣거나 속성 하나씩 고르세요.",
            ),
            "const { spring, gesture } = motionPresets.ios",
          ],
        ]}
      />
      <h2 id="path">{t("Paths and boundaries", "경로와 경계")}</h2>
      <Options
        head={head}
        rows={[
          [
            "createMotionPath({ from, via, to })",
            "PosePoint[]",
            t(
              "Compile a serializable path. Use CSS pixels, degrees, non-negative scale and opacity from 0 to 1. Intermediate at values increase strictly between 0 and 1.",
              "직렬화 가능한 경로를 만듭니다. 좌표는 CSS 픽셀, 회전은 도 단위입니다. scale은 0 이상, opacity는 0~1입니다. 중간 at은 0과 1 사이에서 증가해야 합니다.",
            ),
            "const path = createMotionPath({\n  from: { y: 80, opacity: 0 },\n  via: [{ at: 0.65, scale: 1.04 }],\n  to: { y: 0, opacity: 1, scale: 1 },\n})",
          ],
          [
            "pathStyle(path, progress)",
            "{ transform, opacity }",
            t(
              "Sample a compiled path. Overshoot can extend the position. Opacity and scale stay in bounds.",
              "생성한 경로를 계산합니다. 위치는 목표를 넘어갈 수 있습니다. 투명도와 크기는 유효 범위에 머뭅니다.",
            ),
            "const path = createMotionPath({ from: { y: 80 }, to: { y: 0 } })\npathStyle(path, 0.5)",
          ],
          [
            "clamp(n, min, max)",
            "number",
            t(
              "Clamp a finite value to ordered limits.",
              "유한한 값을 작은 경계와 큰 경계 사이로 제한합니다.",
            ),
            "clamp(1.2, 0, 1) // 1",
          ],
          [
            "resistedPosition(n, min, max, limit)",
            "number",
            t(
              "Apply diminishing stretch beyond a bound. Use a positive limit in the same unit, or zero for a hard edge.",
              "경계를 넘어갈수록 더 적게 움직입니다. 같은 단위의 양수로 한계를 지정하고 완전히 막으려면 0을 씁니다.",
            ),
            "resistedPosition(120, 0, 100, 24)",
          ],
        ]}
      />
      <h2 id="input">{t("Input and stops", "입력과 정지 지점")}</h2>
      <Options
        head={head}
        rows={[
          [
            "createVelocityTracker(position, ms)",
            "update · read",
            t(
              "Call update(position, ms) per sample and read(ms) on release. Velocity is per second and clears after an 85 ms hold.",
              "각 입력에 update(위치, ms)를 호출하고 놓을 때 read(ms)를 사용합니다. 초당 속도를 반환하고 85ms 넘게 정지하면 0입니다.",
            ),
            "const speed = createVelocityTracker(0, 0)\nspeed.update(15, 16)\nspeed.update(38, 32)\nspeed.read(40)",
          ],
          [
            "snapStops(points)",
            "number[]",
            t(
              "Increasing fractions in (0, 1] normalized by the last point. [0.4, 0.8] becomes [0.5, 1].",
              "0보다 크고 1 이하인 오름차순 비율을 마지막 값으로 나눕니다. [0.4, 0.8]은 [0.5, 1]이 됩니다.",
            ),
            "snapStops([0.4, 0.8]) // [0.5, 1]",
          ],
          [
            "pixelStops(points)",
            "readonly number[]",
            t(
              "Validate two or more increasing pixel positions. Negative values and zero are allowed.",
              "엄격하게 증가하는 픽셀 위치 두 개 이상을 확인합니다. 음수와 0도 사용합니다.",
            ),
            "pixelStops([-120, 0, 160])",
          ],
          [
            "nearestStop(position, stops)",
            "index",
            t(
              "Index of the closest stop. Ties favor the earlier item.",
              "가장 가까운 위치의 인덱스입니다. 같을 때는 앞의 항목을 선택합니다.",
            ),
            "nearestStop(68, [0, 60, 120]) // 1",
          ],
          [
            "gestureSettings(options?)",
            "Required<GestureSettings>",
            t(
              "Projection in seconds (0 to 0.5), dismissThreshold (0 to 1), snapMode projected or adjacent. Defaults are 0.16, 0.48, projected.",
              "projection은 0~0.5초, dismissThreshold는 0~1, snapMode는 projected 또는 adjacent입니다. 기본값은 0.16, 0.48, projected입니다.",
            ),
            'gestureSettings({ projection: 0.14, snapMode: "adjacent" })',
          ],
          [
            "releaseTarget(position, speed, stops, dismissible, settings?, startIndex?, range?)",
            "index · −1",
            t(
              "Use position units per second. Pass the starting index for adjacent mode. Range caps velocity at 4 times the span per second. Use range 1 for progress. −1 means dismiss.",
              "초당 위치 단위로 속도를 넣습니다. adjacent에는 시작 인덱스를 넘깁니다. 속도 한계는 초당 범위의 4배입니다. 정규화한 진행률에는 범위 1을 쓰며 −1은 닫기입니다.",
            ),
            'releaseTarget(0.65, 0.4, [0.4, 1], true, { snapMode: "adjacent" }, 0)',
          ],
          [
            "DRAG_THRESHOLD",
            "4",
            t(
              "Minimum travel in CSS pixels before a drag starts.",
              "드래그를 시작하기 위한 최소 이동 거리(CSS 픽셀)입니다.",
            ),
            "const started = Math.abs(16 - 10) >= DRAG_THRESHOLD",
          ],
          [
            "beginGesture(origin, ms, options)",
            "move · finish · moving",
            t(
              "Supply progress.get/set, signed pixels per unit as distance, stops, dismissible, start and release. Set rubberBand (even 0) for pixel stops. With free, release receives a position. Cancellation uses finish(ms, true).",
              "progress.get/set, 부호 있는 단위당 픽셀 거리 distance, stops, dismissible, start와 release를 넣습니다. 픽셀 위치에는 rubberBand를 0 이상으로 지정합니다. free이면 위치를 반환하며 취소할 때는 finish(ms, true)를 씁니다.",
            ),
            'let value = 1\nconst drag = beginGesture(0, 0, {\n  progress: { get: () => value, set: n => { value = n } },\n  stops: [0.5, 1], distance: 240, index: 1, dismissible: true,\n  start: () => console.log("start"),\n  release: (index, speed) => console.log(index, speed),\n})\ndrag.move(82, 100)\ndrag.finish(140)',
          ],
        ]}
      />
      <h2 id="effects">{t("Keyboard and visual transitions", "화면 키보드와 전환 효과")}</h2>
      <Options
        head={head}
        rows={[
          [
            "resolveKeyboardViewport(input)",
            "top · left · width · height",
            t(
              "Use layout width and height in CSS pixels. Pass scrollY with visual.pageTop to check for a stale offset. If you read a keyboard rectangle, include screenWidth from window.screen.width to account for a landscape cutout.",
              "CSS 픽셀 단위로 화면 width와 height를 넘기세요. scrollY와 visual.pageTop을 함께 넘기면 입력 직후의 위치 오차를 보정합니다. keyboard를 쓴다면 screenWidth에 window.screen.width를 넘겨 가로 화면의 카메라 영역까지 반영하세요.",
            ),
            "resolveKeyboardViewport({\n  width: 390, height: 844,\n  visual: { width: 390, height: 510, offsetTop: 0 },\n})",
          ],
          [
            "heroStyle(from, to, progress)",
            "transform · transformOrigin · borderRadius",
            t(
              "Use x, y, width, height and optional radius in CSS pixels. Width and height must be positive. Apply the style to the destination.",
              "CSS 픽셀 단위로 x, y, width, height와 선택 값 radius를 입력합니다. 너비와 높이는 양수여야 합니다. 도착 요소에 스타일을 적용하세요.",
            ),
            "heroStyle(\n  { x: 16, y: 48, width: 72, height: 72, radius: 12 },\n  { x: 0, y: 0, width: 390, height: 390, radius: 0 },\n  0.5,\n)",
          ],
          [
            "fadeStyle(p, options?)",
            "opacity",
            t(
              "Progress runs from 0 to 1. fromOpacity defaults to 0 and must be within that range.",
              "진행률은 0부터 1까지입니다. fromOpacity의 기본값은 0이며 0부터 1까지 허용합니다.",
            ),
            "fadeStyle(0.5, { fromOpacity: 0.2 })",
          ],
          [
            "fadeUpStyle(p, options?)",
            "transform · opacity",
            t(
              "Add a vertical distance in pixels. The default is 20 and negative values start above the final position.",
              "세로 이동 거리 distance의 기본값은 20px입니다. 음수를 넣으면 위쪽에서 시작합니다.",
            ),
            "fadeUpStyle(0.5, { distance: 24, fromOpacity: 0 })",
          ],
          [
            "zoomUpDownStyle(p, options?)",
            "transform · opacity",
            t(
              "Set a positive fromScale, default 0.92. Values above 1 start enlarged.",
              "양수인 fromScale을 설정하세요. 기본값은 0.92이고 1을 넘기면 확대된 상태에서 시작합니다.",
            ),
            "zoomUpDownStyle(0.5, { fromScale: 0.9 })",
          ],
        ]}
      />
      <h2 id="order">{t("List geometry", "목록의 위치 계산")}</h2>
      <Options
        head={head}
        rows={[
          [
            "moveItem(items, from, to)",
            "T[]",
            t(
              "Move an existing item to a zero-based destination in a new array.",
              "원본 항목을 0부터 시작하는 목적지로 옮겨 새 배열을 반환합니다.",
            ),
            'moveItem(["A", "B", "C"], 0, 2) // ["B", "C", "A"]',
          ],
          [
            "reorderIndex(bounds, from, delta)",
            "index",
            t(
              "Pass ordered { start, end } positions measured before dragging. The moving edge crosses each neighbor’s midpoint.",
              "시작 전 측정한 { start, end }를 순서대로 넣습니다. 이동하는 쪽의 가장자리가 이웃의 중심점을 지날 때 위치가 바뀝니다.",
            ),
            "const bounds = [{ start: 0, end: 48 }, { start: 56, end: 108 }]\nreorderIndex(bounds, 0, 56)",
          ],
          [
            "reorderOffsets(bounds, from, to)",
            "number[]",
            t(
              "Get preview offsets in original item order. Each item keeps its size. Gaps stay with the slots.",
              "원래 항목 순서로 미리보기 이동량을 반환합니다. 항목 크기와 각 위치의 간격이 유지됩니다.",
            ),
            "const bounds = [{ start: 0, end: 48 }, { start: 56, end: 108 }]\nreorderOffsets(bounds, 0, 1)",
          ],
          [
            "edgeVelocity(point, start, end, margin?, maxSpeed?)",
            "px/s",
            t(
              "Auto-scroll near an edge. Default margin 48 px, maximum 720 px/s. Multiply by elapsed seconds for a frame step.",
              "가장자리에서 자동으로 스크롤합니다. 기본 여백 48px, 최대 초당 720px입니다. 한 프레임의 경과 시간(초)을 곱하면 이동 거리입니다.",
            ),
            "edgeVelocity(286, 0, 300, 48, 720)",
          ],
        ]}
      />
      <h2>{t("Local times", "시간 선택")}</h2>
      <Options
        head={["API", t("Returns", "반환값"), t("How it works", "사용법")]}
        rows={[
          [
            "createTimeSlots(options?)",
            "TimeSlot[]",
            t(
              "Build selectable hours and minutes from inclusive min and max, step and minuteOptions. Empty schedules throw RangeError.",
              "min, max 경계와 step, minuteOptions로 가능한 시와 분을 만듭니다. 결과가 비면 RangeError가 발생합니다.",
            ),
            'const slots = createTimeSlots({\n  min: "09:00", max: "18:00", step: 15,\n  minuteOptions: { 12: [], 13: [10, 40] },\n})',
          ],
          [
            "nearestTime(value, slots)",
            "string",
            t(
              "Find the closest valid HH:mm on a 24-hour clock. A tie chooses the earlier value.",
              "24시간제 HH:mm에서 가장 가까운 값을 찾습니다. 거리가 같으면 더 이른 시각을 선택합니다.",
            ),
            'const slots = createTimeSlots({ step: 15 })\nnearestTime("09:14", slots) // "09:15"',
          ],
        ]}
      />
      <h2>TypeScript</h2>
      <p>
        {t(
          "Import types from the same entry with import type.",
          "같은 경로에서 import type으로 타입을 가져올 수 있습니다.",
        )}
      </p>
      <Code
        name="types.ts"
        source={`import type {
  Gesture, GestureSettings, InertiaOptions, ItemBounds,
  HeroBox, FadeEffect, FadeUpEffect, ZoomEffect, KeyboardViewport,
  MotionKeyframe, MotionPath, MotionPose, MotionProfile,
  MotionSample, PosePoint, Spring, SpringOptions, TimeConstraints, TimeSlot, Trajectory
} from "srrr-motion/core";`}
      />
    </>
  );
}
