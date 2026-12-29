import { Options } from "./options";
import Link from "./doc-link";
import { Table } from "./api-table";
import { Code } from "./code";
import { translate, href, type Language } from "./language";
import { widgetSamples } from "./widget-samples";
import { ReorderDemo, ScrollDemo, SwipeDemo, RefreshDemo, SegmentDemo } from "./widget-demos";

type Widget =
  "reorder" | "scroll-area" | "swipe-actions" | "pull-to-refresh" | "segmented-control";

export function WidgetGuide({ topic, lang }: { topic: Widget; lang: Language }) {
  const t = translate(lang);
  const samples = widgetSamples(lang);
  const head = [
    t("Prop", "속성"),
    t("Type or default", "타입 또는 기본값"),
    t("How it works", "사용법"),
  ];
  const common = [
    [
      "motion",
      "system · instant",
      t(
        "System follows reduced motion. Instant skips transitions.",
        "system은 기기의 동작 줄이기 설정을 따릅니다. instant는 전환을 생략합니다.",
      ),
      'motion="instant"',
    ],
    [
      "className · style",
      "string · CSSProperties",
      t(
        "Style the outer element. Put the widget inside a container wide enough for the controls.",
        "최상위 요소를 꾸밉니다. 버튼이 들어갈 만큼 충분히 넓은 영역을 확보하세요.",
      ),
      'className="compact" style={{ maxWidth: 420 }}',
    ],
  ];
  const surface = [
    "theme",
    "SurfaceTheme",
    t(
      "Set the surface, text, padding and radius directly. Numeric lengths are pixels.",
      "배경, 글자색, 여백, 모서리를 지정하세요. 숫자 길이는 px입니다.",
    ),
    'theme={{ surface: "#f4f7f5", color: "#18231f", radius: 20, padding: 12 }}',
  ];
  const client = t(
    'Put this example in a file with "use client" at the top. Import that file from your server page.',
    '파일 첫 줄에 "use client"를 적고 아래 예제를 저장하세요. 서버 페이지에서 해당 컴포넌트만 불러오면 됩니다.',
  );
  const details = t("Props and defaults", "속성과 기본값");
  const example = t("Start with this example", "예제로 시작하기");

  if (topic === "scroll-area")
    return (
      <>
        <ScrollDemo lang={lang} />
        <h2>{t("Inside a frame", "패널 내부에 적용하기")}</h2>
        <p>
          {t(
            "Use a normal list as the body of a BottomSheet, Modal, Drawer or MotionFrame. When it overflows, srrr loads SimpleBar Core and draws a slim thumb over the existing scroll element. This keeps browser momentum, text selection and your form state.",
            "BottomSheet, Modal, Drawer, MotionFrame 안에 목록을 넣으세요. 영역을 넘치면 SimpleBar Core를 불러와 기존 스크롤 요소 위에 얇은 막대를 그립니다. 브라우저의 관성 스크롤과 텍스트 선택, 폼 상태가 유지됩니다.",
          )}
        </p>
        <Code name="app/page.tsx" source={samples.scroll} />
        <p>
          {t(
            "The header and footer stay outside the scrolling body. Keep the default body when you need sheet expansion and scroll handoff. No extra CSS import or provider is required.",
            "헤더와 푸터는 스크롤 영역 밖에 고정됩니다. 시트 확장과 본문 스크롤을 이어서 사용하려면 기본 본문을 유지하세요. 별도 CSS나 프로바이더는 필요하지 않습니다.",
          )}
        </p>
        <h2>{t("In your own layout", "직접 만든 화면에 적용하기")}</h2>
        <p>
          {t(
            "Give ScrollArea a label and a finite height or maxHeight. It can render from a Server Component. Inside a flex layout, allow the parent to shrink with min-height set to zero.",
            "ScrollArea에 접근성 이름과 height 또는 maxHeight를 지정하세요. 서버 컴포넌트에서 바로 사용할 수 있습니다. flex 레이아웃이라면 부모의 min-height를 0으로 설정해 내부 영역이 줄어들도록 하세요.",
          )}
        </p>
        <Code name="Notes.tsx" source={samples.standalone} />
        <h2>{details}</h2>
        <Options
          head={head}
          rows={[
            [
              "scrollbar",
              '"auto" | "always" | "native"',
              t(
                "Show the thumb during scrolling or pointer hover, then fade it out.",
                "스크롤하거나 막대 위에 포인터를 올리면 나타났다가 사라집니다.",
              ),
              'scrollbar="auto"',
            ],
            [
              t("Keep visible", "항상 표시"),
              "always",
              t(
                "Keep the thumb visible while there is overflow.",
                "내용이 넘칠 때만 막대를 계속 표시합니다.",
              ),
              'scrollbar="always"',
            ],
            [
              t("Browser style", "브라우저 스타일"),
              "native",
              t(
                "Keep the browser scrollbar and skip SimpleBar. Forced colors also use the native path.",
                "브라우저 스크롤바를 사용하고 SimpleBar를 불러오지 않습니다. 강제 색상 모드에서도 기본 스크롤바를 씁니다.",
              ),
              'scrollbar="native"',
            ],
            [
              "label",
              "string",
              t(
                "Name the region so users can distinguish it from other scroll areas.",
                "다른 스크롤 영역과 구분할 이름을 지정하세요.",
              ),
              t('label="Trip notes"', 'label="여행 메모"'),
            ],
            [
              "children",
              "ReactNode",
              t(
                "Place the overflowing content inside. Use style.height or a constrained parent to make scrolling possible.",
                "스크롤할 본문입니다. style.height 또는 부모 높이를 지정해야 내용이 넘칠 때 스크롤됩니다.",
              ),
              "<ul>{notes.map(note => <li key={note.id}>{note.text}</li>)}</ul>",
            ],
            [
              "viewportRef",
              "RefObject",
              t(
                "Pass a div ref from a client to read scrollTop or call scrollTo on the native viewport.",
                "클라이언트에서 div 참조를 넘기면 실제 영역의 scrollTop을 읽거나 scrollTo를 호출할 수 있습니다.",
              ),
              "viewportRef={viewport}",
            ],
            [
              "theme.scrollbarColor",
              "CSS color",
              t(
                "Uses the system foreground at 38% opacity. Pass theme.scrollbarColor to a panel, ScrollArea, PullToRefresh or MotionFrame. Optional CSS can adjust --vf-scrollbar-opacity.",
                "기본 막대는 불투명도 38%의 시스템 전경색입니다. 패널, ScrollArea, PullToRefresh, MotionFrame에서는 theme.scrollbarColor로 바꾸세요. 필요하면 CSS에서 --vf-scrollbar-opacity를 조절할 수 있습니다.",
              ),
              'theme={{ scrollbarColor: "#747474" }}',
            ],
            surface,
            common[1],
          ]}
        />
        <h2>{t("If the thumb does not appear", "막대가 보이지 않을 때")}</h2>
        <p>
          {t(
            "Check that the element has less visible height than its content. Avoid wrapping the same list in two scroll areas. If the optional chunk cannot load, browser scrolling still works.",
            "보이는 높이가 내용보다 작은지 확인하세요. 같은 목록을 스크롤 영역 두 개로 감싸지 마세요. 추가 코드가 로드되지 않아도 브라우저 스크롤은 동작합니다.",
          )}
        </p>
        <p>
          <Link href={href(lang, "gestures")}>
            {t("Sheet gestures and scroll handoff", "시트 동작과 스크롤 전환")}
          </Link>{" "}
          · <a href="https://github.com/Grsmto/simplebar">SimpleBar</a>
        </p>
      </>
    );

  if (topic === "reorder")
    return (
      <>
        <ReorderDemo lang={lang} />
        <h2>{example}</h2>
        <p>
          {client}{" "}
          {t(
            "Give every item a stable key. Here each song has a unique name. For a real playlist, use the database ID.",
            "항목마다 바뀌지 않는 고유 키를 주세요. 예제는 곡명이 모두 달라 이름을 사용합니다. 실제 재생 목록에는 데이터베이스의 ID를 쓰세요.",
          )}
        </p>
        <Code name="Playlist.tsx" source={samples.reorder} />
        <h2>{t("Move one item", "항목 하나 옮기기")}</h2>
        <Table
          head={[t("Input", "입력"), t("Action", "조작법")]}
          rows={[
            [
              t("Pointer or touch", "마우스 또는 터치"),
              t(
                "Drag the grip. Pause near the edge to scroll. The rest of the row keeps its own clicks and scrolling.",
                "손잡이를 끄세요. 가장자리에 머물면 자동으로 스크롤됩니다. 나머지 행에서는 클릭과 스크롤을 그대로 사용합니다.",
              ),
            ],
            [
              t("Two taps", "두 번 탭"),
              t(
                "Tap a grip, then tap the destination grip. Tap the same one again to leave the order unchanged.",
                "손잡이를 한 번 누르고 이동할 위치의 손잡이를 누르세요. 같은 손잡이를 다시 누르면 순서가 유지됩니다.",
              ),
            ],
            [
              "Space · Enter",
              t(
                "Lift the focused item, then press again to drop it.",
                "포커스된 항목을 집고 다시 눌러 놓습니다.",
              ),
            ],
            [
              "← → · ↑ ↓ · Home · End",
              t(
                "Move along the list axis or jump to an end. Horizontal lists follow the text direction.",
                "목록 방향으로 이동하거나 처음과 끝으로 이동합니다. 가로 목록은 글자 방향을 따릅니다.",
              ),
            ],
            [
              "Escape",
              t(
                "Cancel the current move. The surrounding sheet stays open.",
                "이동만 취소합니다. 바깥 시트는 열린 채로 유지됩니다.",
              ),
            ],
          ]}
        />
        <h2>{t("Build your own rows with useReorder", "useReorder로 원하는 행 만들기")}</h2>
        <p>
          {t(
            "Keep the rows as direct siblings in data order. Spread the item props onto each row and the handle props onto a button. Keep the supplied touchAction style and render accessibility once after the list for spoken instructions and position changes.",
            "같은 부모 아래에 데이터 순서대로 행을 배치하세요. 행에 getItemProps를, 버튼에 getHandleProps를 펼쳐 넣으세요. 전달받은 touchAction을 유지하고 목록 뒤에는 accessibility를 한 번 렌더링해 사용법과 위치 변경을 읽어 줍니다.",
          )}
        </p>
        <Code name="Stops.tsx" source={samples.headless} />
        <h2>{details}</h2>
        <Options
          head={head}
          rows={[
            [
              "items",
              "readonly T[]",
              t(
                "Pass the current order. Use a state array to keep each change.",
                "현재 순서로 정렬한 배열입니다. 이동한 순서를 유지하려면 상태에 저장하세요.",
              ),
              "items={items}",
            ],
            [
              "getKey",
              "(item) => string | number",
              t(
                "Return a stable ID. Indices change when the user moves an item.",
                "순서를 바꿔도 유지되는 ID를 반환합니다. 이동하면 달라지는 인덱스는 피하세요.",
              ),
              "getKey={item => item.id}",
            ],
            [
              "getLabel",
              "(item) => string",
              t(
                "Return short readable text for the handle and screen reader announcements.",
                "손잡이 이름과 이동 안내로 읽을 짧은 문구를 반환하세요.",
              ),
              "getLabel={item => item.name}",
            ],
            [
              "onReorder",
              "(next, change) => void",
              t(
                "Runs once after a changed drop. Save next in state. The change includes item, from and to with zero-based indices.",
                "위치가 달라졌을 때 놓는 순간 한 번 호출합니다. next를 상태에 저장하세요. change에는 item, 0부터 시작하는 from과 to가 들어 있습니다.",
              ),
              "onReorder={(next, { from, to }) => {\n  setItems(next)\n  console.log(from, to)\n}}",
            ],
            [
              "axis",
              "y · x",
              t(
                "One vertical column or one horizontal row. Each item may have a different size.",
                "한 열의 세로 목록이나 한 줄의 가로 목록에 사용합니다. 항목마다 크기가 달라도 됩니다.",
              ),
              'axis="x"',
            ],
            [
              "disabled",
              "false",
              t(
                "Lock all handles while saving a new order.",
                "새 순서를 저장하는 동안 전체 손잡이를 잠급니다.",
              ),
              "disabled={isSaving}",
            ],
            [
              "isDisabled",
              "(item) => boolean",
              t(
                "Stop this item being picked up. Other items can still move past it.",
                "특정 항목을 잡지 못하게 합니다. 다른 항목이 그 자리를 지나갈 수는 있습니다.",
              ),
              "isDisabled={item => item.locked}",
            ],
            [
              "locale",
              "en · ko",
              t(
                "Localize the handle, instructions and live announcements.",
                "손잡이 이름, 사용 안내와 위치 알림 언어입니다.",
              ),
              'locale="ko"',
            ],
            [
              "label",
              "string",
              t(
                "Name the ReorderList for screen reader users.",
                "화면 읽기 프로그램에서 정렬할 목록을 구분하는 이름입니다.",
              ),
              t('label="Play queue"', 'label="재생 순서"'),
            ],
            [
              "handle",
              "ReactNode",
              t(
                "Replace the grip inside the existing button. Keep it non-interactive.",
                "기존 버튼 안의 손잡이 아이콘입니다. 버튼을 중첩하지 마세요.",
              ),
              'handle={<span aria-hidden="true">☰</span>}',
            ],
            [
              "children",
              "(item, index) => ReactNode",
              t(
                "Render custom row content. Without a renderer, the list uses getLabel.",
                "행을 직접 그립니다. 생략하면 getLabel이 반환한 이름을 표시합니다.",
              ),
              "children={(item, i) => <span>{i + 1}. {item.name}</span>}",
            ],
            [
              "activeIndex · cancel()",
              "useReorder",
              t(
                "The original index of the lifted row, or null. Cancel restores the previous order.",
                "집어 든 항목의 원래 위치입니다. 평소에는 null입니다. cancel()은 기존 순서로 되돌립니다.",
              ),
              "if (sort.activeIndex !== null) sort.cancel()",
            ],
            [
              "getItemProps(index)",
              "useReorder",
              t(
                "For a custom list, spread the returned props onto the row with the matching index.",
                "직접 만든 목록에서 해당 인덱스의 행에 펼쳐 넣으세요.",
              ),
              "<li {...sort.getItemProps(i)}>{item.name}</li>",
            ],
            [
              "getHandleProps(index)",
              "useReorder",
              t(
                "Attach the drag and keyboard handlers to a button inside that row.",
                "해당 행 안의 버튼에 드래그와 키보드 동작을 연결합니다.",
              ),
              t(
                "<button {...sort.getHandleProps(i)}>Move</button>",
                "<button {...sort.getHandleProps(i)}>이동</button>",
              ),
            ],
            [
              "accessibility",
              "useReorder",
              t(
                "Render once outside the list so a screen reader announces instructions and position updates.",
                "사용 안내와 바뀐 위치를 읽을 수 있도록 목록 바깥에 한 번 렌더링합니다.",
              ),
              "{sort.accessibility}",
            ],
            surface,
            ...common,
          ]}
        />
        <p>
          {t(
            "All rows must be mounted while dragging. Put extra transforms on an inner element. For a custom grid or virtualized list, start with the geometry functions in ",
            "정렬 중에는 모든 행이 화면 구조에 있어야 합니다. 별도 변환 효과는 내부 요소에 적용하세요. 격자나 가상화 목록을 직접 구현할 때는 다음 계산 함수를 참고하세요. ",
          )}
          <Link href={href(lang, "core-api") + "#order"}>srrr-motion/core</Link>
        </p>
      </>
    );

  if (topic === "swipe-actions")
    return (
      <>
        <SwipeDemo lang={lang} />
        <h2>{example}</h2>
        <p>
          {client}{" "}
          {t(
            "Put the row content inside SwipeActions. Put actual buttons in actions. Releasing the row only reveals a choice. The action runs when the user activates a button.",
            "SwipeActions 안에 행 내용을 넣고 actions에는 버튼을 넣으세요. 밀고 놓으면 선택지가 보입니다. 실제 작업은 버튼을 눌렀을 때 실행됩니다.",
          )}
        </p>
        <Code name="Message.tsx" source={samples.swipe} />
        <h2>{details}</h2>
        <Options
          head={head}
          rows={[
            [
              "label",
              "string",
              t(
                "Name the reveal button. Mention which row the button acts on.",
                "작업을 펼치는 버튼의 이름입니다. 어떤 행을 위한 동작인지 포함하세요.",
              ),
              t('label="Actions for this message"', 'label="이 메시지의 작업"'),
            ],
            [
              "actions",
              "ReactNode",
              t(
                "Place interactive buttons behind the row. Buttons close the reveal after a click by default.",
                "행 뒤에 나타낼 버튼을 넣습니다. 기본적으로 작업을 누르면 행이 닫힙니다.",
              ),
              t(
                "actions={<button onClick={archive}>Archive</button>}",
                "actions={<button onClick={archive}>보관</button>}",
              ),
            ],
            [
              "children",
              "ReactNode",
              t(
                "The visible row that moves under your finger.",
                "손끝을 따라 움직이는 기본 행 내용입니다.",
              ),
              t("<span>Trip details</span>", "<span>여행 정보</span>"),
            ],
            [
              "width",
              "104 px",
              t(
                "Reserve the combined width of the actions in pixels. Keep 44px free for the reveal button.",
                "펼칠 버튼들의 너비를 합한 px 값입니다. 열기 버튼을 위한 여유 공간 44px도 남겨 두세요.",
              ),
              "width={112}",
            ],
            [
              "side",
              '"left" | "right"',
              t(
                "Place the actions on the right by default. Choose left to reveal them with a swipe to the right.",
                "기본 위치는 오른쪽입니다. left는 행을 오른쪽으로 밀 때 왼쪽 작업이 드러납니다.",
              ),
              'side="left"',
            ],
            [
              "trigger",
              "ReactNode",
              t(
                "Replace the dots with a non-interactive icon. The button keeps aria-expanded and aria-controls.",
                "점 세 개를 원하는 아이콘으로 바꾸세요. 버튼의 aria-expanded와 aria-controls는 유지됩니다.",
              ),
              'trigger={<span aria-hidden="true">•••</span>}',
            ],
            [
              "open",
              "boolean",
              t(
                "Use open and onOpenChange to let only one row expand at a time.",
                "open과 onOpenChange로 한 번에 한 행만 열리도록 제어할 수 있습니다.",
              ),
              "open={activeId === id}",
            ],
            [
              "defaultOpen",
              "false",
              t(
                "Use this alone to start with actions visible.",
                "열림 상태를 직접 관리하지 않고 처음부터 동작 버튼을 표시합니다.",
              ),
              "defaultOpen",
            ],
            [
              "onOpenChange",
              "(open) => void",
              t(
                "An action click closes the row unless the event was prevented. Escape returns focus to the trigger.",
                "작업을 누르면 닫힙니다. preventDefault()로 유지할 수 있습니다. Esc는 포커스를 열기 버튼으로 되돌립니다.",
              ),
              "onOpenChange={next => setActiveId(next ? id : null)}",
            ],
            [
              "disabled · spring",
              "false · Spring",
              t(
                "Disable the reveal or change the settling spring.",
                "펼치기를 끄거나 멈출 때의 스프링을 바꿉니다.",
              ),
              "disabled={isSaving} spring={{ stiffness: 460, damping: 38 }}",
            ],
            surface,
            ...common,
          ]}
        />
        <p>
          {t(
            "For a custom distance or more than two stops, use ",
            "두 개보다 많은 정지 지점이나 직접 그린 화면이 필요하다면 ",
          )}
          <Link href={href(lang, "snap-motion")}>useSnapMotion</Link>
          {t(".", "을 사용하세요.")}
        </p>
      </>
    );

  if (topic === "pull-to-refresh")
    return (
      <>
        <RefreshDemo lang={lang} />
        <h2>{example}</h2>
        <p>
          {client}{" "}
          {t(
            "Set a height. Return a promise from onRefresh so the indicator stays active until the data is ready. The button provides the same operation for mouse and keyboard users.",
            "높이를 지정하세요. onRefresh가 Promise를 반환하면 데이터가 준비될 때까지 표시가 유지됩니다. 마우스와 키보드로는 새로고침 버튼을 사용하세요.",
          )}
        </p>
        <Code name="Feed.tsx" source={samples.refresh} />
        <h2>{t("Connect your own request", "직접 만든 요청 연결하기")}</h2>
        <p>
          {t(
            "Replace /api/updates with a route from your app. Forward the signal to fetch. When a view closes or a request is cancelled, check signal.aborted before writing late results.",
            "/api/updates를 앱의 실제 경로로 바꾸세요. fetch에 signal을 전달하고, 화면이 닫히거나 취소됐을 때 늦게 도착한 응답을 반영하지 않도록 signal.aborted를 확인하세요.",
          )}
        </p>
        <Code name="Updates.tsx" source={samples.customRefresh} />
        <h2>{details}</h2>
        <Options
          head={head}
          rows={[
            [
              "onRefresh",
              "(signal) => void | Promise<void>",
              t(
                "One request at a time. The signal aborts on cancellation, disable or unmount.",
                "동시에 하나의 요청만 실행합니다. 취소, 비활성화, 화면 제거 시 취소 신호를 보냅니다.",
              ),
              'onRefresh={async (signal) => {\n  const response = await fetch("/api/feed", { signal })\n  if (!response.ok) throw new Error("Refresh failed")\n  setItems(await response.json())\n}}',
            ],
            [
              "onError",
              "(error) => void",
              t(
                "A rejected request enters the retry state. Aborted requests skip this callback.",
                "실패하면 재시도 상태가 됩니다. 취소한 요청은 오류 콜백을 실행하지 않습니다.",
              ),
              "onError={(error) => console.error(error)}",
            ],
            [
              "haptics",
              "FeedbackHaptics",
              t(
                "Request vibration on failure by default where supported. A refresh is always silent.",
                "새로고침에 실패하면 기본적으로 지원 기기에 진동을 요청합니다. 새로고침은 항상 무음입니다.",
              ),
              "haptics={false}",
            ],
            [
              "threshold · disabled",
              "80 px · false",
              t(
                "Release after this downward distance at scrollTop 0. Disable to suspend refresh.",
                "맨 위에서 이 거리 이상 당긴 뒤 놓으면 갱신합니다. disabled로 중지합니다.",
              ),
              "threshold={96} disabled={isOffline}",
            ],
            [
              "onUpdate · spring",
              "(n) => void · Spring",
              t(
                "Progress reaches 1 at the threshold. Small extra pulls are resisted. Style your own indicator with onUpdate.",
                "기준 거리에서 진행률은 1입니다. 더 당길 때는 저항이 생깁니다. onUpdate로 직접 만든 표시를 움직이세요.",
              ),
              "onUpdate={progress => { latest.current = progress }} spring={{ damping: 32 }}",
            ],
            [
              "label · locale · scrollbar",
              "string · en · auto",
              t(
                "Name the scrollable region, choose en or ko, and set the scroll thumb mode.",
                "스크롤 영역 이름, en 또는 ko 언어와 스크롤바 방식을 지정합니다.",
              ),
              t(
                'label="Activity" locale="en" scrollbar="auto"',
                'label="활동" locale="ko" scrollbar="auto"',
              ),
            ],
            [
              "children",
              "ReactNode",
              t(
                "Keep content inside a height-constrained viewport to allow pulling from its top.",
                "높이가 지정된 영역에 본문을 넣어 최상단에서 아래로 당길 수 있게 합니다.",
              ),
              "<ul>{items.map(item => <li key={item.id}>{item.title}</li>)}</ul>",
            ],
            [
              "usePullToRefresh",
              "srrr-motion/motion",
              t(
                "Attach viewportRef to the native scroll node. Read progress and state. Call refresh() or cancel().",
                "실제 스크롤 요소에 viewportRef를 연결합니다. progress와 state를 읽고 refresh()나 cancel()을 호출하세요.",
              ),
              "const feed = usePullToRefresh({ onRefresh: loadFeed })",
            ],
            [
              "viewportRef",
              "usePullToRefresh",
              t(
                "Attach the ref to the scrollable div or pass it to ScrollArea.",
                "스크롤할 div에 ref를 연결하거나 ScrollArea의 viewportRef로 전달합니다.",
              ),
              '<div ref={feed.viewportRef} style={{ overflowY: "auto", height: 240 }} />',
            ],
            [
              "progress · state",
              "usePullToRefresh",
              t(
                "Read the live progress with get(). Use idle, pulling, ready, refreshing or error for your button label.",
                "get()으로 진행률을 읽습니다. 버튼 문구에는 idle, pulling, ready, refreshing, error 중 현재 상태를 사용하세요.",
              ),
              "<output>{feed.state}</output>",
            ],
            [
              "refresh() · cancel()",
              "usePullToRefresh",
              t(
                "Start without dragging or cancel a pending request. Give keyboard users a button too.",
                "직접 당기지 않고 새로고침을 시작하거나 진행 중인 요청을 취소합니다. 키보드 사용자에게도 버튼을 제공하세요.",
              ),
              t(
                '<button onClick={() => feed.state === "refreshing" ? feed.cancel() : feed.refresh()}>\n  {feed.state === "refreshing" ? "Cancel" : "Refresh"}\n</button>',
                '<button onClick={() => feed.state === "refreshing" ? feed.cancel() : feed.refresh()}>\n  {feed.state === "refreshing" ? "취소" : "새로고침"}\n</button>',
              ),
            ],
            surface,
            ...common,
          ]}
        />
        <p>
          <code>idle → pulling → ready → refreshing → idle</code>
        </p>
        <p>
          {t(
            "A failed request ends at error. In a sheet, use the header or grip to move the panel. The refresh viewport owns top-edge pulls.",
            "실패하면 error 상태가 됩니다. 시트 안에서는 새로고침 영역이 맨 위에서 당기는 동작을 사용합니다. 시트는 헤더나 손잡이로 움직이세요.",
          )}
        </p>
      </>
    );

  return (
    <>
      <SegmentDemo lang={lang} />
      <h2>{example}</h2>
      <p>
        {t(
          "For a fixed choice, pass items and defaultValue from a Server Component. To update another part of the screen, keep value and onValueChange together in a small Client Component.",
          "단순 선택은 서버 컴포넌트에서 items와 defaultValue만 지정하세요. 화면의 다른 내용도 바꾸려면 작은 클라이언트 컴포넌트 안에서 value와 onValueChange를 연결하세요.",
        )}
      </p>
      <Code name="Period.tsx" source={samples.segments} />
      <h2>{details}</h2>
      <Options
        head={head}
        rows={[
          [
            "label",
            "string",
            t("Name the choices as a group.", "선택지 전체를 설명하는 이름입니다."),
            t('label="Period"', 'label="기간"'),
          ],
          [
            "items",
            "readonly Segment[]",
            t(
              "Use a unique string value and a label for each option. Mark an unavailable option disabled.",
              "각 항목에 고유한 문자열 value와 화면에 보여 줄 label을 넣습니다. 사용할 수 없는 항목에는 disabled를 설정하세요.",
            ),
            t(
              'items={[\n  { value: "day", label: "Day" },\n  { value: "week", label: "Week" },\n  { value: "month", label: "Month", disabled: true },\n]}',
              'items={[\n  { value: "day", label: "일" },\n  { value: "week", label: "주" },\n  { value: "month", label: "월", disabled: true },\n]}',
            ),
          ],
          [
            "defaultValue",
            "string",
            t(
              "Select the first enabled choice by default. Use value to control the selection.",
              "초기값은 선택 가능한 첫 항목입니다. 선택을 직접 제어하려면 value를 사용하세요.",
            ),
            'defaultValue="week"',
          ],
          [
            "value",
            "string",
            t(
              "Connect React state when another part of the screen also changes the selection.",
              "다른 영역에서도 선택을 바꾼다면 상태와 연결합니다.",
            ),
            "value={period} onValueChange={setPeriod}",
          ],
          [
            "onValueChange",
            "(value) => void",
            t(
              "Respond to a changed selection. Arrow keys wrap around and skip disabled options.",
              "선택이 바뀔 때 실행합니다. 방향키로 순환하고 비활성 항목은 건너뜁니다.",
            ),
            "onValueChange={setPeriod}",
          ],
          [
            "dir · disabled",
            "ltr · false",
            t(
              "Use rtl to reverse horizontal navigation. Home and End jump to the first and last available choice.",
              "rtl은 좌우 이동 방향을 뒤집습니다. Home과 End로 처음과 끝의 선택 가능한 항목으로 이동합니다.",
            ),
            'dir="rtl" disabled={isSaving}',
          ],
          [
            "indicatorStyle · spring",
            "FrameStyle · Spring",
            t(
              "Adjust the fill, radius and shadow of the moving highlight or tune the spring.",
              "강조 표시의 배경, 모서리, 그림자나 이동 스프링을 바꾸세요.",
            ),
            "indicatorStyle={{ borderRadius: 12 }} spring={{ stiffness: 500, damping: 38 }}",
          ],
          [
            "theme.selectedColor",
            "CSS color",
            t(
              "Set the selected text color. Choose a contrasting fill with theme.accent.",
              "선택한 항목의 글자색입니다. 배경색인 theme.accent와 대비되도록 정하세요.",
            ),
            'theme={{ accent: "#20784e", selectedColor: "white" }}',
          ],
          surface,
          ...common,
        ]}
      />
      <p>
        {t(
          "The control has radio group semantics. Keep labels short. Choose a tab pattern when each option owns an independent tab panel.",
          "하나를 선택하는 라디오 그룹입니다. 짧고 분명한 이름을 쓰세요. 각 선택지에 독립적인 탭 패널이 있으면 탭 패턴이 적합합니다.",
        )}
      </p>
    </>
  );
}
