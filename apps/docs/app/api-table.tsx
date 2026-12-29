import { translate, href, type Language } from "./language";
import Link from "./doc-link";
export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((value, i) => (
                <td key={i}>
                  <span className="column-name" aria-hidden="true">
                    {head[i]}
                  </span>
                  <span>{value}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Reference({ lang }: { lang: Language }) {
  const t = translate(lang);
  const required = t("Required", "필수");
  const local = t("Internal", "내부 상태");
  const head = [
    t("Prop", "속성"),
    t("Type", "타입"),
    t("Default", "기본값"),
    t("Description", "설명"),
  ];
  return (
    <>
      <h2>{t("Shared props", "공통 속성")}</h2>
      <p>
        {t(
          "Frame, BottomSheet, Modal and Drawer share these props. Import FrameProps, BottomSheetProps, ModalProps or DrawerProps for their TypeScript definitions.",
          "Frame, BottomSheet, Modal, Drawer에서 사용할 수 있습니다. 타입은 FrameProps, BottomSheetProps, ModalProps, DrawerProps로 가져오세요.",
        )}
      </p>
      <Table
        head={head}
        rows={[
          [
            "label",
            "string",
            required,
            t(
              "Accessible name of the dialog or region.",
              "대화상자 또는 영역의 접근 가능한 이름입니다.",
            ),
          ],
          [
            "children",
            "ReactNode",
            required,
            t(
              "Scrollable content between the header and footer.",
              "제목과 푸터 사이의 스크롤 본문입니다.",
            ),
          ],
          [
            "trigger",
            "ReactNode",
            "—",
            t(
              "Content of the built-in launch button. Avoid nested buttons.",
              "열기 버튼의 내용입니다. 다른 버튼을 중첩하지 마세요.",
            ),
          ],
          [
            "triggerProps",
            "button props",
            "—",
            t(
              "Additional button props. Call preventDefault() in onClick to cancel opening.",
              "열기 버튼 속성입니다. onClick에서 preventDefault()로 열기를 취소할 수 있습니다.",
            ),
          ],
          [
            "open",
            "boolean",
            local,
            t(
              "The parent controls visibility when supplied.",
              "지정하면 부모가 열림 상태를 제어합니다.",
            ),
          ],
          [
            "defaultOpen",
            "boolean",
            "false",
            t("Initial visibility when uncontrolled.", "처음 마운트될 때의 열림 상태입니다."),
          ],
          [
            "onOpenChange",
            "(open, reason) => void",
            "—",
            t(
              "Reports user requests. Updating open directly does not trigger it.",
              "사용자 요청을 알립니다. 부모가 open을 직접 바꿀 때는 호출하지 않습니다.",
            ),
          ],
          [
            "onAfterOpen",
            "() => void",
            "—",
            t("Fires when entry finishes.", "열기 애니메이션을 마치면 호출합니다."),
          ],
          [
            "onAfterClose",
            "() => void",
            "—",
            t("Fires after exit and cleanup.", "닫기 애니메이션과 정리가 끝나면 호출합니다."),
          ],
          [
            "header / footer",
            "ReactNode",
            "—",
            t(
              "Pinned content above and below the scroll area.",
              "스크롤 영역 위와 아래에 유지할 내용입니다.",
            ),
          ],
          [
            "dismissible",
            "boolean",
            "true",
            t(
              "Set false to block Escape, backdrop and swipe dismissal. Close buttons still work.",
              "false는 Esc, 배경, 드래그 닫기를 차단합니다. 닫기 버튼은 계속 작동합니다.",
            ),
          ],
          [
            "backdrop",
            "boolean",
            "true",
            t(
              "Hide the backdrop with false. In container scope, outside pointer events pass through.",
              "false로 배경을 제거합니다. container에서는 패널 밖의 요소도 조작할 수 있습니다.",
            ),
          ],
          [
            "closeOnBackdrop",
            "boolean",
            "true",
            t("Close on a backdrop click or tap.", "배경을 클릭하거나 터치하면 닫힙니다."),
          ],
          [
            "closeOnNavigate",
            "boolean",
            "true",
            t(
              "Wait for exit before following an ordinary same-tab link. See Drawer for Next.js Link.",
              "같은 탭의 일반 링크는 퇴장 후 이동합니다. Next.js Link 예제는 Drawer 문서에서 확인하세요.",
            ),
          ],
          [
            "spring",
            "Spring",
            "380 / 36 / 1",
            t(
              "Positive finite stiffness, damping and mass.",
              "stiffness, damping, mass에 각각 유한한 양수를 지정합니다.",
            ),
          ],
          [
            "snapSpring",
            "Spring",
            "spring",
            t(
              "Override spring properties when moving to a stop.",
              "다른 위치로 이동할 때 스프링 속성을 덮어씁니다.",
            ),
          ],
          [
            "exitSpring",
            "Spring",
            "620 / 44 / 1",
            t(
              "With no spring props, panels close faster than they open. An explicit spring applies both ways. Partial exitSpring values override the base spring.",
              "기본 패널은 열릴 때보다 빠르게 닫힙니다. spring을 지정하면 양쪽에 적용됩니다. exitSpring은 기본 스프링에서 지정한 속성만 바꿉니다.",
            ),
          ],
          [
            "gesture",
            "GestureSettings",
            "0.16 / 0.48 / projected",
            t(
              "Projection in seconds, dismissal threshold and stop selection. Applies to drag gestures.",
              "속도 반영 시간(초), 닫기 기준과 위치 선택 규칙입니다. 드래그할 때 적용합니다.",
            ),
          ],
          [
            "motion",
            '"system" | "instant"',
            "system",
            t(
              "Follow reduced motion or complete every animation immediately.",
              "시스템의 동작 줄이기를 따르거나 모든 전환을 즉시 마칩니다.",
            ),
          ],
          [
            "initialFocus",
            '"auto" | "dialog" | "input"',
            "auto",
            t(
              "Keep forms quiet on entry. Focus the dialog or request its first enabled text field.",
              "폼을 열 때 창에 먼저 포커스를 둡니다. input으로 첫 번째 편집 가능한 입력칸을 선택할 수 있습니다.",
            ),
          ],
          [
            "keyboardBehavior",
            "KeyboardBehavior",
            "auto",
            t(
              "Keep fields in view. Choose auto, expand, resize or none. Snap heights only apply to sheets.",
              "입력칸이 보이도록 맞춥니다. auto, expand, resize, none 중 선택하세요. 스냅 높이 조절은 시트에만 적용됩니다.",
            ),
          ],
          [
            "scope",
            '"viewport" | "container"',
            "viewport",
            t(
              "Modal browser dialog or non-modal region in a positioned parent.",
              "화면 전체 모달 또는 부모 내부의 비모달 영역을 사용합니다.",
            ),
          ],
        ]}
      />
      <h2 id="appearance">{t("Appearance", "디자인")}</h2>
      <Table
        head={head}
        rows={[
          [
            "variant",
            '"attached" | "floating" | "actions"',
            "attached",
            t(
              "Floating rounds all corners. Only bottom sheets support actions. A positive inset alone selects floating.",
              "floating은 모든 모서리를 둥글게 합니다. actions는 하단 전용입니다. 양수 inset만 주면 floating이 됩니다.",
            ),
          ],
          [
            "inset",
            "number",
            "0 / 16 / 10",
            t(
              "Outer gap in CSS pixels for attached, floating and actions, respectively.",
              "바깥 여백의 픽셀 값입니다. 기본값은 attached, floating, actions 순서입니다.",
            ),
          ],
          [
            "scrollbar",
            '"auto" | "always" | "native"',
            "auto",
            t(
              "Load SimpleBar on overflow. Choose native to keep the browser thumb. Also available on MotionFrame.",
              "넘치는 내용에 SimpleBar를 적용합니다. native는 브라우저 기본 막대를 유지합니다. MotionFrame에서도 사용할 수 있습니다.",
            ),
          ],
          [
            "theme",
            "FrameTheme",
            "—",
            t(
              "Start here for colors, dimensions, border, spacing per section, grip and menu dividers.",
              "색상, 크기, 테두리, 영역별 여백, 손잡이, 메뉴 구분선은 이 옵션부터 설정하세요.",
            ),
          ],
          [
            "classNames",
            "FrameClassNames",
            "—",
            t(
              "A class per part, including the trigger and backdrop.",
              "열기 버튼과 배경을 포함한 부위별 클래스입니다.",
            ),
          ],
          [
            "styles",
            "FrameStyles",
            "—",
            t(
              "Optional per-part overrides. Set theme first.",
              "부위별 추가 설정입니다. theme로 먼저 디자인하고 필요할 때만 사용하세요.",
            ),
          ],
          [
            "className / style",
            "string / FrameStyle",
            "—",
            t(
              "Panel shortcuts. styles.panel takes priority over style.",
              "패널에 적용합니다. styles.panel이 style보다 우선합니다.",
            ),
          ],
        ]}
      />
      <p>
        <Link href={href(lang, "styling")}>
          {t("Try the theme tokens and see every part →", "테마와 전체 부위 이름 확인하기 →")}
        </Link>
      </p>
      <h2>{t("Placement and drag", "배치와 제스처")}</h2>
      <Table
        head={head}
        rows={[
          [
            "placement",
            '"center" | "bottom" | "left" | "right"',
            "center",
            t(
              "Frame only. Other components choose placement for you.",
              "Frame 전용입니다. 나머지는 위치가 정해져 있습니다.",
            ),
          ],
          [
            "side",
            '"left" | "right"',
            "right",
            t(
              "Drawer only. Swipe toward that edge to close.",
              "Drawer 전용입니다. 선택한 가장자리로 밀어 닫습니다.",
            ),
          ],
          [
            "draggable",
            "boolean",
            "true",
            t(
              "Enable gestures on sheets and drawers.",
              "시트와 드로어의 드래그를 활성화합니다.",
            ),
          ],
          [
            "handle",
            "boolean | HandleOptions",
            "true¹",
            t(
              "False removes the entire area. The actions layout omits it by default.",
              "false는 영역까지 제거합니다. actions는 기본적으로 표시하지 않습니다.",
            ),
          ],
          [
            "handle.size",
            "number",
            "28 / 22",
            t(
              "Height of a sheet grip or width of a drawer grip in pixels.",
              "시트 손잡이 높이 또는 드로어 손잡이 너비입니다. 단위는 px입니다.",
            ),
          ],
          [
            "handle.placement",
            '"inline" | "overlay"',
            "inline",
            t(
              "Overlay skips layout space. Drawer grips always sit on the edge.",
              "overlay는 공간을 차지하지 않습니다. 드로어는 항상 측면에 겹칩니다.",
            ),
          ],
          [
            "handle.indicator",
            "ReactNode",
            t("Bar", "막대"),
            t(
              "Use false for an invisible drag area or supply a decorative icon.",
              "false로 표시만 숨기거나 장식용 아이콘을 넣으세요.",
            ),
          ],
          [
            "handleLabel",
            "string",
            "Resize sheet / Close",
            t(
              "Name for the slider or close button.",
              "높이 조절 슬라이더나 닫기 버튼의 접근 가능한 이름입니다.",
            ),
          ],
          [
            "showHandle",
            "boolean",
            "—",
            t(
              "Legacy fallback. Prefer handle.",
              "이전 버전 호환용입니다. handle을 권장합니다.",
            ),
          ],
        ]}
      />
      <p>
        {t(
          "¹ Handles appear only when dragging is enabled and the panel can close or change height. Centered modals have no handle.",
          "¹ 드래그할 수 있고 닫거나 높이를 바꿀 수 있는 경우에만 손잡이를 표시합니다. 중앙 모달에는 손잡이가 없습니다.",
        )}
      </p>
      <h2>{t("Sheet height", "바텀시트 높이")}</h2>
      <Table
        head={head}
        rows={[
          [
            "snapPoints",
            "readonly number[]",
            t("Content", "콘텐츠 높이"),
            t(
              "Strictly increasing fractions greater than 0 and at most 1.",
              "0 초과 1 이하 비율을 오름차순으로 지정합니다.",
            ),
          ],
          [
            "snapIndex",
            "number",
            local,
            t(
              "Zero-based controlled position.",
              "부모가 관리하는 위치입니다. 첫 인덱스는 0입니다.",
            ),
          ],
          [
            "defaultSnapIndex",
            "number",
            "0",
            t("Initial stop on each fresh open.", "새로 열 때의 초기 위치입니다."),
          ],
          [
            "scrollBehavior",
            '"content-first" | "expand-first"',
            "content-first",
            t(
              "Expand from the top of the body before scrolling upward on touch.",
              "터치 화면에서 본문 맨 위를 위로 밀면 시트를 먼저 펼칠 수 있습니다.",
            ),
          ],
          [
            "onSnapComplete",
            "(index: number) => void",
            "—",
            t(
              "Called after the opening stop and each new settled index. Interrupted targets do not complete.",
              "열릴 때 처음 정착한 위치와 이후 새 위치에 도달했을 때 호출합니다. 중간에 취소된 목표는 제외됩니다.",
            ),
          ],
          [
            "onSnapChange",
            "(index: number) => void",
            "—",
            t(
              "Called when a user requests a different stop.",
              "다른 위치로 이동을 요청하면 호출합니다.",
            ),
          ],
        ]}
      />
      <p>
        {t(
          "MotionFrame and useMotionFrame also accept the snap and gesture options. scrollBehavior is specific to the bottom sheet body.",
          "MotionFrame과 useMotionFrame에서도 위치와 제스처 옵션을 사용할 수 있습니다. scrollBehavior는 바텀시트 본문 전용입니다.",
        )}{" "}
        <Link href={href(lang, "motion-lab")}>
          {t("Try motion profiles", "프리셋 체험하기")}
        </Link>
      </p>
      <h2>{t("Interaction components", "조작 컴포넌트")}</h2>
      <p>
        {t(
          "Each page includes an interactive example, the matching hook where available and a table of props.",
          "각 문서에 직접 실행할 수 있는 예제와 관련 훅, 속성표가 있습니다.",
        )}
      </p>
      <ul>
        <li>
          <Link href={href(lang, "scroll-area")}>ScrollArea</Link> ·{" "}
          {t("Automatic and native scrollbars", "자동 스크롤바와 기본 스크롤바")}
        </li>
        <li>
          <Link href={href(lang, "reorder")}>ReorderList · useReorder</Link> ·{" "}
          {t("Sorting and keyboard controls", "목록 순서와 키보드 조작")}
        </li>
        <li>
          <Link href={href(lang, "swipe-actions")}>SwipeActions</Link> ·{" "}
          {t("Actions on either side of a row", "행의 왼쪽이나 오른쪽에 작업 표시")}
        </li>
        <li>
          <Link href={href(lang, "pull-to-refresh")}>PullToRefresh · usePullToRefresh</Link> ·{" "}
          {t("Async refresh with cancellation", "취소 가능한 비동기 새로고침")}
        </li>
        <li>
          <Link href={href(lang, "segmented-control")}>SegmentedControl</Link> ·{" "}
          {t("Single selection", "단일 선택")}
        </li>
        <li>
          <Link href={href(lang, "core-api")}>srrr-motion/core</Link> ·{" "}
          {t("Functions, units and TypeScript types", "함수와 단위, TypeScript 타입")}
        </li>
      </ul>
      <h2>{t("Feedback and time selection", "피드백과 시간 선택")}</h2>
      <p>
        {t(
          "Import these components and hooks from srrr-motion. The provider is optional when you use components directly.",
          "컴포넌트와 훅은 srrr-motion에서 가져오세요. 컴포넌트만 사용한다면 프로바이더를 생략할 수 있습니다.",
        )}
      </p>
      <ul>
        <li>
          <Link href={href(lang, "feedback-provider")}>FeedbackProvider · useFeedback</Link>
        </li>
        <li>
          <Link href={href(lang, "toast")}>Toast · useToast</Link> ·{" "}
          {t("Brief updates", "상단 알림")}
        </li>
        <li>
          <Link href={href(lang, "snackbar")}>Snackbar · useSnackbar</Link> ·{" "}
          {t("Actions and undo", "동작 버튼과 실행 취소")}
        </li>
        <li>
          <Link href={href(lang, "confirm")}>
            Confirm · useConfirm · playFeedback · playFeedbackSound
          </Link>
        </li>
        <li>
          <Link href={href(lang, "dialog")}>Dialog · useDialog</Link> ·{" "}
          {t("Time fields and validation", "시간 선택과 폼 검증")}
        </li>
        <li>
          <Link href={href(lang, "time-picker")}>TimePicker · TimeWheel · useTimePicker</Link>
        </li>
      </ul>
      <h2>{t("Events and controls", "이벤트와 내부 컨트롤")}</h2>
      <p>
        <code>FrameSnap</code>{" "}
        {t(
          "accepts an index and button props. Its aria-pressed state reflects the current selection. Click handlers may cancel the move with preventDefault().",
          "버튼에는 index와 버튼 속성을 지정합니다. aria-pressed는 선택된 위치를 표시합니다. 클릭 이벤트에서 preventDefault()로 이동을 막을 수 있습니다.",
        )}
      </p>
      <p>
        <code>ChangeReason</code> · trigger, close, backdrop, escape, drag.
      </p>
      <p>
        {t(
          "FrameClose accepts button props and requests dismissal from the nearest frame. Calling preventDefault() on the click cancels the request. Pass functions from a Client Component. If a controlled parent rejects a drag, the panel returns to its previous stop.",
          "FrameClose는 버튼 속성을 받고 가장 가까운 프레임에 닫기를 요청합니다. 클릭 이벤트에서 preventDefault()를 호출하면 요청을 취소합니다. 이벤트 함수는 클라이언트 컴포넌트에서 전달하세요. 부모가 드래그를 거부하면 패널이 기존 위치로 복귀합니다.",
        )}
      </p>
    </>
  );
}
