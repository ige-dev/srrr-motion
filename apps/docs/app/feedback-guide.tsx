import { Table } from "./api-table";
import { Code } from "./code";
import Link from "./doc-link";
import { translate, href, type Language } from "./language";
import { FeedbackDemo } from "./feedback-demos";
import { feedbackSamples, type FeedbackTopic } from "./feedback-samples";

export function FeedbackGuide({ lang, topic }: { lang: Language; topic: FeedbackTopic }) {
  const t = translate(lang);
  const samples = feedbackSamples(lang);
  const provider = topic === "feedback-provider";
  const notice = topic === "toast" || topic === "snackbar";
  const common = [
    [
      "lang",
      "en · ko",
      t(
        "Sets built-in labels. Supply your own titles, messages and field labels.",
        "기본 버튼과 시간 단위의 언어입니다. 제목, 메시지와 입력칸 이름은 직접 작성하세요.",
      ),
    ],
    [
      "motion",
      "system · instant",
      t(
        "Follow the device’s reduced motion preference or skip animation entirely.",
        "기기의 동작 줄이기 설정을 따르거나 전환을 생략합니다.",
      ),
    ],
    [
      "spring · exitSpring",
      "Spring",
      t(
        "Tune the opening and closing springs separately.",
        "열기와 닫기 스프링을 각각 조절합니다.",
      ),
    ],
    [
      "theme",
      "FeedbackTheme",
      t(
        "Set surface, color, radius, width and accent. Numbers for lengths use CSS pixels.",
        "surface, color, radius, width, accent를 지정합니다. 숫자로 쓴 길이는 CSS 픽셀입니다.",
      ),
    ],
  ];
  const effects = [];
  if (provider || notice || topic === "confirm") {
    effects.push([
      "sound",
      "true · false · object",
      t(
        'Only status="success" or status="error" plays a sound. Set volume from 0 to 1 (default 0.34). Pass { success: false } for errors only.',
        "status에 success 또는 error를 지정할 때만 소리가 납니다. volume은 0~1이며 기본값은 0.34입니다. 오류음만 들으려면 { success: false }를 넘기세요.",
      ),
    ]);
  }
  if (topic !== "time-picker") {
    effects.push([
      "haptics",
      "true · false · callback",
      t(
        "An error requests two brief pulses on supported devices. Set false to disable vibration independently, or pass a function to call an app’s native haptic bridge.",
        "오류가 나면 지원 기기에 짧은 진동을 두 번 요청합니다. false로 진동만 끄거나 함수를 전달해 앱의 네이티브 진동 기능에 연결하세요.",
      ),
    ]);
  }
  const direct = [
    [
      "trigger",
      "ReactNode",
      t(
        "Pass the contents of the button. Add button attributes with triggerProps.",
        "버튼 안에 넣을 내용을 넘깁니다. 버튼 속성은 triggerProps에 지정하세요.",
      ),
    ],
    [
      "open · defaultOpen",
      "boolean",
      t(
        "Control visibility with open and onOpenChange, or set the initial state with defaultOpen.",
        "open과 onOpenChange로 직접 제어하거나 defaultOpen으로 초기 상태만 설정합니다.",
      ),
    ],
    [
      "onAfterClose",
      "() => void",
      t(
        "Runs once the exit has finished. Leave the component mounted during its exit.",
        "퇴장 애니메이션이 끝난 뒤 호출합니다. 전환 중에는 컴포넌트를 유지하세요.",
      ),
    ],
  ];
  const placement = [
    [
      "placement",
      topic === "confirm" ? "floating · center · bottom" : "center · bottom",
      topic === "confirm"
        ? t(
            "The floating card leaves the page interactive. Use center for a modal or bottom for a sheet with a backdrop.",
            "기본 하단 카드는 배경을 계속 조작할 수 있습니다. 배경을 가리려면 center로 중앙 모달을, bottom으로 바텀시트를 여세요.",
          )
        : t(
            "Dialog opens in the center by default. TimePicker opens in a bottom sheet.",
            "Dialog는 기본으로 중앙에, TimePicker는 바텀시트로 열립니다.",
          ),
    ],
    [
      "confirmLabel · cancelLabel",
      "string",
      t(
        "Replace the built-in primary and secondary labels.",
        "기본 확인 및 취소 버튼의 문구를 바꿉니다.",
      ),
    ],
    [
      "dismissible · closeOnBackdrop",
      "boolean",
      topic === "confirm"
        ? t(
            "An outside tap dismisses a floating question. Errors wait for a response by default. Pass cancelLabel to show a cancel button.",
            "기본 하단 질문 카드는 바깥을 누르면 닫힙니다. 오류 카드는 응답을 기다립니다. cancelLabel을 지정하면 취소 버튼이 보입니다.",
          )
        : t(
            "Control Escape, outside taps and swipe dismissal. Keep an explicit way to cancel.",
            "Escape, 외부 탭, 스와이프로 닫기를 설정합니다. 명시적인 취소 수단을 남겨 주세요.",
          ),
    ],
  ];
  const messages = [
    [
      "message",
      "string",
      t(
        "Use a short, self-contained sentence. Screen readers can announce updates without moving focus.",
        "포커스를 옮기지 않고 화면 읽기 프로그램이 읽을 수 있는 짧은 문장을 씁니다.",
      ),
    ],
    [
      "status",
      "info · success · error · loading",
      t(
        "Toast shows text only. Snackbar also shows an icon. Only success and error play cues. Errors use the alert role.",
        "Toast는 글자만, Snackbar는 아이콘도 표시합니다. 성공과 오류에만 효과음이 있고 오류는 alert로 읽습니다.",
      ),
    ],
    [
      "duration",
      topic === "toast" ? "2400 ms" : "5500 ms",
      t(
        "Zero keeps the message open. Loading waits by default. Hover, press, focus and hidden tabs pause the clock.",
        "0이면 계속 표시합니다. loading도 기본적으로 유지됩니다. 마우스 올림, 누름, 포커스, 탭 숨김 중에는 시간이 멈춥니다.",
      ),
    ],
    [
      "swipe",
      "true",
      t(
        "Swipe up on a Toast and down on a Snackbar to dismiss.",
        "Toast는 위로, Snackbar는 아래로 밀면 닫힙니다.",
      ),
    ],
    [
      "closable · dismissLabel",
      "boolean · string",
      t(
        "Snackbars and persistent toasts include a close button by default. Give it a localized accessible name.",
        "스낵바와 유지되는 토스트에는 닫기 버튼이 기본으로 있습니다. 접근성 이름을 직접 지정할 수 있습니다.",
      ),
    ],
    [
      "icon",
      "ReactNode",
      t(
        "Provide a custom symbol or pass null to hide it.",
        "기호를 직접 넣거나 null로 숨깁니다.",
      ),
    ],
  ];

  function details() {
    switch (topic) {
      case "feedback-provider":
        return {
          lead: t(
            "Change the time, confirm it, then try Undo. The three prompts share one provider. Nothing is scheduled on your device.",
            "시간을 바꾸고 저장한 뒤 되돌리기를 눌러 보세요. 한 프로바이더로 세 단계를 이어 갑니다. 기기에 실제 알림을 등록하지 않습니다.",
          ),
          start: t("1. Wrap your app once", "1. 앱을 한 번 감싸기"),
          file: "app/layout.tsx",
          code: samples.feedbackProvider,
          note: t(
            "A Next.js layout can stay on the server. Wrap the part of the page that needs feedback. Standalone components also work without a provider.",
            "Next.js 레이아웃은 서버 컴포넌트로 유지하세요. 피드백이 필요한 범위만 감싸면 됩니다. 단독 컴포넌트는 프로바이더 없이도 동작합니다.",
          ),
          second: t("2. Ask for a result", "2. 사용자에게 답 받기"),
          extra: samples.feedbackRequest,
          hint: t(
            "Call useFeedback in a Client Component below the provider. Each awaited result arrives after the exit. Cancellation returns false for confirm and null for the other prompts. Unmounting cancels any waiting requests.",
            "프로바이더 안쪽 클라이언트 컴포넌트에서 useFeedback을 호출하세요. 닫기 전환이 끝나면 결과가 반환됩니다. 취소하면 confirm은 false, 나머지 창은 null을 반환합니다. 프로바이더를 제거하면 대기하던 요청도 취소됩니다.",
          ),
          rows: [
            [
              "toast · snackbar",
              "NoticeHandle",
              t(
                "Use update(message, options) and dismiss(). Only the latest Toast stays. Snackbars wait their turn.",
                "update(message, options)와 dismiss()를 사용하세요. Toast는 최신 알림을 남기고 Snackbar는 순서대로 표시합니다.",
              ),
            ],
            [
              "confirm(options)",
              "Promise<boolean>",
              t(
                "Use useConfirm() when you only need a decision. The optional onConfirm receives an AbortSignal.",
                "확인만 필요할 때는 useConfirm()을 쓰세요. onConfirm은 AbortSignal을 받습니다.",
              ),
            ],
            [
              "dialog(options)",
              "Promise<FormData | null>",
              t(
                "Collect named input values with useDialog().",
                "useDialog()로 name이 있는 입력칸의 값을 받습니다.",
              ),
            ],
            [
              "pickTime(options?)",
              "Promise<string | null>",
              t(
                "useTimePicker() returns a function that resolves to HH:mm or null.",
                "useTimePicker()는 HH:mm 또는 null을 반환하는 함수를 제공합니다.",
              ),
            ],
            [
              "themes",
              "Partial<Record<…>>",
              t(
                "Start with theme. Override it with themes.toast, snackbar, confirm, dialog or timePicker. Individual props and hook options take priority.",
                "공통 theme 위에 themes의 toast, snackbar, confirm, dialog, timePicker 설정을 적용합니다. 컴포넌트나 훅에 직접 지정한 theme가 최우선입니다.",
              ),
            ],
          ],
        };
      case "toast":
        return {
          lead: t(
            "Try a successful sync and an error. Both show plain text. Hold the message to pause or swipe up to dismiss.",
            "동기화와 오류 보기를 눌러 보세요. 두 경우 모두 문구만 표시합니다. 길게 누르면 잠시 멈추고 위로 밀면 닫힙니다.",
          ),
          start: t("Show a single message", "한 줄 알림 띄우기"),
          file: "app/page.tsx",
          code: samples.toastBasic,
          note: t(
            "Use a Toast for short updates that need no decision. You can place this trigger directly in a Server Component.",
            "답이 필요 없는 짧은 상태 변화에 사용하세요. 서버 컴포넌트에 바로 넣을 수 있습니다.",
          ),
          second: t("Update a message in place", "같은 자리에서 상태 바꾸기"),
          extra: samples.toastUpdate,
          hint: t(
            "Under FeedbackProvider, useToast returns a function. Hold onto its handle to update or dismiss just this request. A late response cannot replace a newer toast.",
            "FeedbackProvider 안에서 useToast가 반환한 함수를 호출합니다. 반환된 핸들로 해당 알림만 바꾸거나 닫으세요. 늦게 도착한 응답이 새 토스트를 덮어쓰지 않습니다.",
          ),
          rows: messages,
        };
      case "snackbar":
        return {
          lead: t(
            "Archive the itinerary, then choose Undo within eight seconds. The bar has a 28 px corner radius. Change it with theme.radius.",
            "여행 일정을 보관하고 8초 안에 되돌리기를 눌러 보세요. 모서리 반경은 기본 28px이며 theme.radius로 조절합니다.",
          ),
          start: t("Add an action", "작업 버튼 넣기"),
          file: "Archive.tsx",
          code: samples.snackbarBasic,
          note: t(
            "Leave the component mounted and change open. Set duration to zero for actions that should wait. Always provide another way to recover important content.",
            "컴포넌트를 유지하고 open 값을 바꿉니다. 응답을 기다리려면 duration을 0으로 설정하세요. 중요한 내용은 알림이 사라진 뒤에도 복구할 수 있게 하세요.",
          ),
          second: t("Queue several messages", "여러 알림을 순서대로 표시하기"),
          extra: samples.snackbarQueue,
          hint: t(
            "useSnackbar queues calls under the nearest provider. The countdown starts when a message appears. Dismiss an item while it waits to remove it from the queue.",
            "useSnackbar는 가까운 프로바이더에 요청을 쌓습니다. 화면에 나타난 순간부터 시간을 셉니다. 대기 중인 알림에 dismiss()를 호출하면 순서에서 빠집니다.",
          ),
          rows: [
            [
              "action",
              "{ label, onClick }",
              t(
                "One keyboard-accessible button closes the bar and runs the action.",
                "키보드로 접근 가능한 버튼을 누르면 알림이 닫히고 작업이 실행됩니다.",
              ),
            ],
            ...messages,
          ],
        };
      case "confirm":
        return {
          lead: t(
            "Select Save and tap the check mark on the bottom card. Fail once lets you retry. Use Success or Error to preview a result directly.",
            "저장을 누르고 하단 카드의 체크 버튼을 눌러 보세요. 실패 후 재시도에서는 두 번째에 저장됩니다. 성공 또는 오류를 누르면 결과만 바로 볼 수 있습니다.",
          ),
          start: t("Confirm an asynchronous change", "비동기 작업 확인하기"),
          file: "Save.tsx",
          code: samples.confirmBasic,
          note: t(
            "Pass a save function from a Client Component. Return false or throw to keep the dialog open for a retry. Forward the signal to fetch so cancellation can stop the request.",
            "클라이언트 컴포넌트에서 저장 함수를 넘기세요. false를 반환하거나 예외가 발생하면 다시 시도할 수 있습니다. fetch에 signal을 전달하면 취소할 때 요청도 중단할 수 있습니다.",
          ),
          second: t("Show a result with sound", "결과와 효과음 함께 표시하기"),
          extra: samples.confirmReport,
          hint: t(
            "The demo simulates a short save locally. Your own onConfirm controls how long saving takes. Questions and retries stay silent. Set status for a known result and sound={false} to mute it.",
            "데모는 저장 과정을 기기 안에서 짧게 재현합니다. 실제 대기 시간은 onConfirm이 끝나는 시점에 따라 달라집니다. 질문과 재시도는 무음입니다. 결과음은 status를 지정하면 재생되고 sound={false}로 끌 수 있습니다.",
          ),
          rows: [
            [
              "onConfirm",
              "(signal) => boolean | void | Promise",
              t(
                "Only one request runs at a time. Cancellation signals abort and ignores late completions.",
                "한 번에 하나의 요청을 처리합니다. 취소하면 중단 신호를 보내고 늦게 도착한 결과는 무시합니다.",
              ),
            ],
            [
              "onResult",
              "(accepted: boolean) => void",
              t(
                "Runs once after closing. A failed attempt with retry is still pending.",
                "닫힌 후 한 번 실행됩니다. 실패 후 재시도가 가능하면 결과를 보류합니다.",
              ),
            ],
            [
              "status",
              "success · error",
              t(
                "Open directly at a final outcome, skipping the question.",
                "질문 단계를 건너뛰고 완료 또는 실패 상태를 보여 줍니다.",
              ),
            ],
            [
              "icon · successIcon · errorIcon",
              "ReactNode",
              t(
                "Replace the question, check or error symbol. The compact success card uses theme.successSize for both dimensions.",
                "질문, 성공, 오류 아이콘을 교체하세요. 작은 성공 카드의 너비와 높이는 theme.successSize로 조절합니다.",
              ),
            ],
            [
              "successDuration",
              "1200 ms",
              t(
                "The small check mark closes automatically. Set 0 for a title and a Close button.",
                "체크 표시가 잠시 보인 뒤 자동으로 닫힙니다. 0이면 제목과 닫기 버튼을 표시합니다.",
              ),
            ],
            [
              "pendingLabel · successMessage · errorMessage",
              "string",
              t(
                "Write clear progress and outcome text.",
                "진행 상태, 성공, 오류 문구를 변경합니다.",
              ),
            ],
            [
              "destructive",
              "false",
              t(
                "Use the danger color for actions such as deletion.",
                "삭제와 같은 작업에 위험 색상을 사용합니다.",
              ),
            ],
            ...placement,
          ],
        };
      case "dialog":
        return {
          lead: t(
            "Try the 24-hour and AM/PM buttons. For a text form, choose Modal or Bottom sheet and enter a single character to try validation.",
            "24시간과 오전/오후를 눌러 시간 표시를 비교하세요. 모달이나 바텀시트를 열고 이름을 한 글자만 입력하면 유효성 검사도 확인할 수 있습니다.",
          ),
          start: t("Read the submitted fields", "입력값 받기"),
          file: "Rename.tsx",
          code: samples.dialogBasic,
          note: t(
            "Dialog supplies the form. Put a label and a name on each input. The browser checks required fields first. Use type=button on extra buttons to avoid accidental submits.",
            "Dialog가 form을 만듭니다. 각 입력칸에 label과 name을 지정하세요. 브라우저가 필수 입력을 먼저 검사합니다. 추가 버튼에는 type=button을 지정해 의도하지 않은 제출을 피하세요.",
          ),
          second: t("Wait for a server response", "서버 응답을 기다리기"),
          extra: samples.dialogRequest,
          hint: t(
            "The useDialog promise resolves to FormData after saving and null on cancel. Forward signal to your save request. Errors leave the form editable.",
            "useDialog가 반환하는 Promise는 저장 후 FormData, 취소 시 null로 완료됩니다. 저장 요청에 signal을 전달하세요. 오류가 나도 입력을 수정할 수 있습니다.",
          ),
          rows: [
            [
              "time",
              "boolean · TimeWheelProps",
              t(
                "Add a time wheel with the name time. Pass an object to set name, defaultValue, step or limits. Omit both time and hourCycle for a plain form.",
                "time이라는 이름의 시간 휠을 추가합니다. 객체로 name, defaultValue, step과 범위를 지정하세요. time과 hourCycle이 모두 없으면 일반 폼입니다.",
              ),
            ],
            [
              "hourCycle",
              "24 · 12",
              t(
                "By default the wheel offers every minute from 00:00 to 23:59. Pass 12 to show AM/PM. The returned string always uses HH:mm.",
                "기본 휠은 00:00부터 23:59까지 1분씩 선택합니다. 12를 넘기면 오전/오후가 표시됩니다. 반환값은 항상 24시간제 HH:mm입니다.",
              ),
            ],
            [
              "validate",
              "(data) => string | null | undefined",
              t(
                "Return an error string or return null for a valid form.",
                "오류 문구를 반환하세요. 유효하면 null을 반환합니다.",
              ),
            ],
            [
              "onSubmit",
              "(data, signal) => boolean | void | Promise",
              t(
                "Return false or reject to keep editing. Pending requests block duplicate submissions.",
                "false를 반환하거나 실패하면 계속 수정합니다. 진행 중에는 중복 제출을 막습니다.",
              ),
            ],
            [
              "onResult",
              "(data: FormData | null) => void",
              t(
                "Called once on close. Disabled fields are omitted by FormData.",
                "닫히면 한 번 실행됩니다. 비활성 필드는 FormData에 포함되지 않습니다.",
              ),
            ],
            [
              "initialFocus",
              "auto · dialog · input",
              t(
                "Auto avoids opening the keyboard immediately. Input requests the first editable field.",
                "auto는 즉시 키보드가 뜨는 것을 피합니다. input은 첫 편집 필드에 포커스를 요청합니다.",
              ),
            ],
            [
              "keyboardBehavior",
              "auto",
              t(
                "The body scrolls to the focused field. Keep the primary action in the footer.",
                "선택한 입력칸까지 본문이 스크롤됩니다. 기본 동작 버튼은 하단에 유지됩니다.",
              ),
            ],
            ...placement,
          ],
        };
      case "time-picker":
        return {
          lead: t(
            "Set a time on the inline wheel. Open the sheet, change it and cancel. The original value stays in place until you choose Done.",
            "화면에 보이는 휠에서 시간을 맞추세요. 시트를 열어 변경한 뒤 취소해 보세요. 완료를 누르기 전까지 원래 값이 유지됩니다.",
          ),
          start: t("Choose a time in a sheet", "시트로 시간 받기"),
          file: "app/page.tsx",
          code: samples.pickerBasic,
          note: t(
            "The default clock spans 00:00–23:59 in one-minute steps. Set hourCycle={12} for AM/PM. A named picker adds the selected time to FormData as HH:mm, including 00:00 for midnight and 12:00 for noon.",
            "기본은 00:00~23:59를 1분 단위로 표시합니다. hourCycle={12}를 지정하면 오전/오후를 선택할 수 있습니다. name을 지정하면 FormData에 HH:mm으로 담깁니다. 자정은 00:00, 정오는 12:00입니다.",
          ),
          second: t("Embed the wheel directly", "화면에 휠 배치하기"),
          extra: samples.wheelBasic,
          hint: t(
            "TimeWheel applies the selection without a Done button. Drag a column, tap an adjacent row or scroll over it. Arrow Up increases the number and Arrow Down decreases it. Home and End jump to the first and last options. Page Up and Page Down move five steps.",
            "TimeWheel은 완료 버튼 없이 값을 반영합니다. 열을 끌거나 옆 행을 누르거나 마우스 휠로 선택하세요. 위쪽 방향키는 값을 늘리고 아래쪽 방향키는 줄입니다. Home과 End는 양 끝으로, Page Up과 Page Down은 다섯 칸씩 이동합니다.",
          ),
          rows: [
            [
              "value · defaultValue",
              "HH:mm · 09:00",
              t(
                "Pass value with onValueChange for controlled usage. Invalid formats throw RangeError.",
                "직접 제어하려면 value와 onValueChange를 함께 사용합니다. 잘못된 형식은 RangeError가 발생합니다.",
              ),
            ],
            [
              "name · disabled",
              "string · boolean",
              t(
                "Add a hidden form field. A disabled field is excluded from submission.",
                "숨은 폼 필드를 추가합니다. 비활성 상태의 값은 제출하지 않습니다.",
              ),
            ],
            [
              "hourCycle",
              "12 · 24",
              t(
                "Default 24. AM and PM change the display only.",
                "기본은 24시간입니다. 오전과 오후는 표시 방식에만 영향을 줍니다.",
              ),
            ],
            [
              "theme.selection",
              "CSS color",
              t(
                "The selected row defaults to #eee. Change the fill without changing the wheel text or value.",
                "선택한 행의 기본 배경은 #eee입니다. 숫자 색과 시간 값은 유지하면서 배경만 바꿀 수 있습니다.",
              ),
            ],
            [
              "min · max",
              "00:00 · 23:59",
              t(
                "Both ends are inclusive. Give a later min than max for an overnight range.",
                "양 끝을 포함합니다. min이 max보다 늦으면 자정을 넘기는 구간입니다.",
              ),
            ],
            [
              "step",
              "1–60",
              t(
                "Whole minutes counted from the start of each hour. Default 1.",
                "매시 정각부터 계산하는 분 간격입니다. 기본은 1분입니다.",
              ),
            ],
            [
              "minuteOptions",
              "Record<number, number[]>",
              t(
                "Overrides step by hour. An empty list disables the hour. Leave at least one valid time.",
                "시간별로 분 목록을 지정합니다. 빈 배열은 해당 시를 제외합니다. 유효한 시간이 하나 이상 있어야 합니다.",
              ),
            ],
            [
              "onResult",
              "(value: string | null) => void",
              t(
                "TimePicker only. Cancel returns null. The provider version is await pickTime(options).",
                "TimePicker 전용입니다. 취소하면 null을 받습니다. 프로바이더에서는 await pickTime(options)를 사용하세요.",
              ),
            ],
            ...placement,
          ],
        };
    }
  }
  const data = details();
  return (
    <>
      <FeedbackDemo lang={lang} topic={topic} />
      <p>{data.lead}</p>
      {topic === "dialog" && (
        <>
          <h2>{t("Add a time field", "시간 선택 추가하기")}</h2>
          <p>
            {t(
              "Pass time for a 24-hour wheel, or add hourCycle={12} for AM/PM. Both buttons below save into the same value. When using useDialog, pass { time: true } and read form?.get('time').",
              "time을 주면 24시간 휠이 나타납니다. hourCycle={12}를 추가하면 오전/오후를 선택합니다. 아래 두 버튼은 같은 값에 저장합니다. useDialog에서는 { time: true }를 넘기고 form?.get('time')으로 읽으세요.",
            )}
          </p>
          <Code source={samples.dialogTime} name="Alarm.tsx" />
        </>
      )}
      <h2>{data.start}</h2>
      <p>{data.note}</p>
      <Code source={data.code} name={data.file} />
      <h2>{data.second}</h2>
      <p>{data.hint}</p>
      {!provider && topic !== "time-picker" && (
        <p>
          <Link href={href(lang, "feedback-provider")}>
            {t(
              "Set up FeedbackProvider for this hook →",
              "훅에 필요한 FeedbackProvider 설정하기 →",
            )}
          </Link>
        </p>
      )}
      <Code source={data.extra} name="Example.tsx" />
      {(provider || topic === "confirm") && (
        <>
          <h2>{t("Sound and vibration", "효과음과 진동")}</h2>
          <p>
            {t(
              "Only Toast, Snackbar and Confirm play sounds, and only when you set status to success or error. Omit status for a silent message. Loading, info, form submissions, time selection and refresh stay silent. Error vibration has its own setting.",
              "Toast, Snackbar, Confirm에 status를 success 또는 error로 지정할 때만 효과음이 납니다. 상태를 생략하거나 info, loading을 쓰면 조용히 표시됩니다. 폼 제출, 시간 선택, 새로고침에도 소리가 나지 않습니다. 오류 진동은 따로 설정합니다.",
            )}
          </p>
          <p>
            {t(
              "Start from a tap or click. Some browsers block sound or vibration. Safari on iOS does not expose the Vibration API. Keep visual feedback enabled. In an embedded app, pass a haptics function from a Client Component to use an existing native bridge.",
              "탭이나 클릭으로 시작하세요. 브라우저 정책에 따라 소리나 진동이 제한될 수 있습니다. iOS Safari는 웹 진동 API를 지원하지 않으므로 시각적 안내를 유지하세요. 앱 안에서는 클라이언트 컴포넌트의 haptics 함수로 기존 네이티브 진동 기능에 연결할 수 있습니다.",
            )}
          </p>
        </>
      )}
      <h2>{t("Options and defaults", "옵션과 기본값")}</h2>
      <Table
        head={[t("Name", "이름"), t("Value", "값"), t("Behavior", "동작")]}
        rows={[...data.rows, ...(provider ? [] : direct), ...effects, ...common]}
      />
      {provider ? (
        <>
          <h2>{t("Style each surface", "테마로 디자인 바꾸기")}</h2>
          <p>
            {t(
              "Set the surface, label color and button fill separately. Check contrast in light and dark modes.",
              "배경, 글자색, 버튼 색상을 각각 조절할 수 있습니다. 밝은 화면과 어두운 화면에서 대비를 확인하세요.",
            )}
          </p>
          <p>
            {t(
              "The default font follows the operating system. To use your own typeface, set ",
              "기본 글꼴은 기기의 시스템 글꼴입니다. 앱에서 쓰는 글꼴로 바꾸려면 ",
            )}
            <code>theme.fontFamily</code>
            {t(' to a font stack or "inherit".', '에 글꼴 이름이나 "inherit"를 지정하세요.')}
          </p>
          <Code source={samples.feedbackTheme} name="Theme.tsx" />
          <p>
            {t(
              "Set radius for the card, fieldRadius for inputs, buttonRadius for actions and successSize for the check card. Use offset for floating cards and notices, selection for the time wheel, and backdrop for modal panels. Styles are included.",
              "카드에는 radius, 입력칸에는 fieldRadius, 버튼에는 buttonRadius, 성공 카드에는 successSize를 사용하세요. 하단 카드와 알림의 간격은 offset, 휠의 선택 배경은 selection, 모달 뒷배경은 backdrop으로 바꿀 수 있습니다. 별도 CSS는 필요하지 않습니다.",
            )}
          </p>
        </>
      ) : null}
      {notice && (
        <p>
          {t(
            "Choose theme.offset for the gap from the safe edge and theme.accent for the action. Keep the title short so it fits above the keyboard.",
            "theme.offset은 화면 안전 영역과의 거리, theme.accent는 동작 버튼 색상입니다. 화면 키보드 위에 들어가도록 문구를 짧게 쓰세요.",
          )}
        </p>
      )}
      <p>
        {t(
          "Available in 0.7.0. To test this exact build, ",
          "0.7.0부터 제공합니다. 이 문서와 같은 빌드는 ",
        )}
        <Link href={href(lang, "installation") + "#local"}>
          {t("install the local archive", "로컬 파일로 설치")}
        </Link>
        {t(".", "하세요.")}
      </p>
    </>
  );
}
