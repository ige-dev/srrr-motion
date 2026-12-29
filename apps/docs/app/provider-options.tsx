import Link from "./doc-link";
import { translate, href, type Language } from "./language";
import { Options } from "./options";

export function ProviderOptions({ lang }: { lang: Language }) {
  const t = translate(lang);
  const head = [
    t("Prop", "속성"),
    t("Type", "타입"),
    t("Default", "기본값"),
    t("Behavior", "동작"),
  ];
  const optional = t("Unset", "지정 안 함");
  const preset = t("Varies by component", "컴포넌트별 기본값");
  return (
    <>
      <h2 id="options">{t("Provider options", "프로바이더 옵션과 기본값")}</h2>
      <p>
        {t(
          "Start with children alone. Copy any setting below into the opening tag of ",
          "children만으로 시작할 수 있습니다. 바꾸고 싶은 설정만 복사해서 ",
        )}
        <code>&lt;SrrrMotionProvider&gt;</code>
        {t(
          ". For typed settings, import SrrrMotionProviderProps.",
          "의 여는 태그에 넣으세요. 설정을 따로 관리할 때는 SrrrMotionProviderProps 타입을 가져오세요.",
        )}
      </p>
      <Options
        head={head}
        rows={[
          [
            "children",
            "ReactNode",
            t("Required", "필수"),
            t(
              "Wrap the components that call feedback hooks. A nested provider has its own settings and queues. Place it in a persistent layout to keep requests alive across pages.",
              "훅을 호출하는 컴포넌트를 감싸세요. 프로바이더를 중첩하면 각각 별도 설정과 대기열을 가집니다. 페이지 이동 중에도 요청을 유지하려면 공통 레이아웃에 두세요.",
            ),
            "<SrrrMotionProvider>{children}</SrrrMotionProvider>",
          ],
          [
            "lang",
            '"en" | "ko"',
            '"en"',
            t(
              "Set the language of built-in buttons and time labels. Supply your own titles and messages in the language of your app.",
              '기본 버튼과 시간 단위의 언어를 정합니다. "ko"를 주면 Confirm 버튼이 ‘확인’으로 바뀝니다. 제목과 메시지는 직접 작성하세요.',
            ),
            'lang="ko"',
          ],
          [
            "theme",
            "FeedbackTheme",
            optional,
            t(
              "Set shared colors, sizes and type for Toast, Snackbar, Confirm, Dialog, TimePicker and TimeWheel. Pass a theme directly to BottomSheet, Modal or Drawer.",
              "토스트, 스낵바, 확인창, 대화상자, 시간 선택기와 휠에 공통으로 적용합니다. BottomSheet, Modal, Drawer에는 각 컴포넌트의 theme를 지정하세요.",
            ),
            'theme={{ fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 }}',
          ],
          [
            "themes",
            'SrrrMotionProviderProps["themes"]',
            optional,
            t(
              "Override specific keys for toast, snackbar, confirm, dialog or timePicker. TimeWheel also uses timePicker. Settings on one request win over these defaults.",
              "toast, snackbar, confirm, dialog, timePicker 중 바꾸고 싶은 항목만 넣으세요. TimeWheel도 timePicker를 따릅니다. 개별 호출의 theme가 가장 먼저 적용됩니다.",
            ),
            'themes={{\n  confirm: { accent: "#20784e", radius: 32, successSize: 86 },\n  snackbar: { surface: "#18231f", color: "white", radius: 28 },\n}}',
          ],
          [
            "motion",
            '"system" | "instant"',
            '"system"',
            t(
              "Respect the device’s reduced motion setting, or use instant to skip transitions. Callbacks and return values still work.",
              "system은 기기의 동작 줄이기 설정을 따릅니다. instant는 전환을 생략하며 콜백과 결과 반환은 그대로 동작합니다.",
            ),
            'motion="instant"',
          ],
          [
            "spring",
            "Spring",
            preset,
            t(
              "Tune entry and wheel movement. Stiffness pulls toward the target, damping limits bounce and mass controls the weight. Values are positive numbers.",
              "열릴 때와 휠을 움직일 때의 탄성을 정합니다. stiffness가 크면 더 빠르게 당겨지고 damping이 크면 덜 튕깁니다. mass는 무게입니다. 세 값 모두 양수를 쓰세요.",
            ),
            "spring={{ stiffness: 420, damping: 38, mass: 1 }}",
          ],
          [
            "exitSpring",
            "Spring",
            preset,
            t(
              "Tune only the exit. A stiffer spring can shorten the wait before an awaited prompt resolves. Inline TimeWheel has no exit.",
              "닫힐 때의 탄성만 조절합니다. 더 단단한 스프링을 설정하면 결과를 받기까지의 시간을 줄일 수 있습니다. 화면에 고정된 TimeWheel에는 닫기 동작이 없습니다.",
            ),
            "exitSpring={{ stiffness: 560, damping: 44 }}",
          ],
          [
            "sound",
            "FeedbackSound",
            "true",
            t(
              "Allow cues for an explicit success or error status. Set false to mute both. A sound option on a single request replaces the whole provider sound setting.",
              "명시적으로 success 또는 error 상태를 보낼 때 효과음을 허용합니다. false로 둘 다 끌 수 있습니다. 개별 요청에 sound를 주면 공통 sound 설정 전체를 대체합니다.",
            ),
            "sound={{ volume: 0.28 }}",
          ],
          [
            "sound.volume",
            "number",
            "0.34",
            t(
              "Choose a level from 0 to 1. Zero mutes audio without changing error vibration.",
              "0부터 1 사이로 음량을 정하세요. 0으로 설정해도 오류 진동은 별도로 동작합니다.",
            ),
            "sound={{ volume: 0.15 }}",
          ],
          [
            "sound.success",
            "boolean",
            "true",
            t(
              "Set false to hear only errors. Keep volume in the same object to change it too.",
              "false로 두면 오류음만 들립니다. 음량도 바꾸려면 같은 객체에 volume을 넣으세요.",
            ),
            "sound={{ success: false, volume: 0.28 }}",
          ],
          [
            "sound.error",
            "boolean",
            "true",
            t(
              "Set false to keep success cues and show errors silently. Use haptics to control vibration separately.",
              "false로 두면 성공음만 남습니다. 오류 진동도 끄려면 haptics를 따로 설정하세요.",
            ),
            "sound={{ error: false }}",
          ],
          [
            "haptics",
            'boolean | ((outcome: "error") => unknown)',
            "true",
            t(
              "Request two short pulses on errors where supported. Pass false to turn them off. A Client Component can provide an error callback for a native bridge.",
              "지원 기기에서 오류 시 짧은 진동을 두 번 요청합니다. false로 끌 수 있습니다. 앱의 진동 기능에 연결할 때는 클라이언트 컴포넌트에서 콜백을 전달하세요.",
            ),
            "haptics={false}",
          ],
        ]}
      />
      <h2 id="calls">{t("Calls and return values", "훅 호출과 반환값")}</h2>
      <p>
        {t("Call ", "클라이언트 컴포넌트의 최상단에서 ")}
        <code>const feedback = useFeedback()</code>
        {t(
          " at the top of a Client Component. Use these snippets inside an async click handler. The three prompts run one at a time and resolve after closing.",
          "을 호출하세요. 아래 코드는 async 클릭 함수 안에서 사용합니다. 확인창, 대화상자, 시간 선택기는 호출 순서대로 하나씩 열리고 닫힌 뒤에 결과를 돌려줍니다.",
        )}
      </p>
      <Options
        head={[t("Method", "메서드"), t("Returns", "반환값"), t("Usage", "사용법")]}
        rows={[
          [
            "toast(message, options?)",
            "NoticeHandle",
            t(
              "Show a short message at the top. A new toast replaces the current one. Use useToast() for just this method.",
              "화면 위에 짧게 표시합니다. 새 토스트가 오면 이전 토스트를 교체합니다. 이 기능만 필요하면 useToast()를 쓰세요.",
            ),
            t(
              'const notice = feedback.toast("Saving…", { status: "loading" })',
              'const notice = feedback.toast("저장 중…", { status: "loading" })',
            ),
          ],
          [
            "snackbar(message, options?)",
            "NoticeHandle<SnackbarOptions>",
            t(
              "Queue an action at the bottom. Its timer starts when it appears. useSnackbar() returns the same function.",
              "하단에 동작 버튼을 포함할 수 있는 알림을 차례대로 띄웁니다. 화면에 나타날 때부터 시간을 셉니다. useSnackbar()로 따로 가져올 수 있습니다.",
            ),
            t(
              'feedback.snackbar("Archived", { duration: 6000 })',
              'feedback.snackbar("보관했어요", { duration: 6000 })',
            ),
          ],
          [
            "notice.update(message, options?)",
            "void",
            t(
              "Keep the same toast or snackbar, replacing its text and only the supplied options. A previous duration of zero needs a new timeout.",
              "같은 토스트나 스낵바의 문구와 지정한 설정만 바꿉니다. 이전에 duration을 0으로 넣었다면 사라질 시간도 함께 바꾸세요.",
            ),
            t(
              'notice.update("Saved", { status: "success", duration: 2400 })',
              'notice.update("저장했어요", { status: "success", duration: 2400 })',
            ),
          ],
          [
            "notice.dismiss()",
            "void",
            t(
              "Close that message early or remove it from the queue before it appears.",
              "해당 알림을 즉시 닫거나 아직 화면에 나타나지 않았다면 대기열에서 제거합니다.",
            ),
            "notice.dismiss()",
          ],
          [
            "confirm(options)",
            "Promise<boolean>",
            t(
              "Use useConfirm() for a yes or no decision. Continue on true. Cancellation returns false. A rejected save keeps the question open for another try.",
              "useConfirm()으로 선택을 받습니다. true일 때만 다음 단계로 진행하세요. 취소하면 false입니다. 저장에 실패하면 창을 유지해 다시 시도할 수 있습니다.",
            ),
            t(
              'const ok = await feedback.confirm({ title: "Save changes?" })',
              'const ok = await feedback.confirm({ title: "변경 사항을 저장할까요?" })',
            ),
          ],
          [
            "dialog(options)",
            "Promise<FormData | null>",
            t(
              "Use useDialog() for a form. Read named fields from FormData. Closing without submitting returns null.",
              "useDialog()로 폼을 열고 name이 있는 입력값을 FormData에서 읽습니다. 제출하지 않고 닫으면 null입니다.",
            ),
            t(
              'const data = await feedback.dialog({\n  title: "Alarm", time: true,\n})\nconst alarm = data?.get("time")',
              'const data = await feedback.dialog({\n  title: "알림", time: true,\n})\nconst alarm = data?.get("time")',
            ),
          ],
          [
            "pickTime(options?)",
            "Promise<string | null>",
            t(
              'Use useTimePicker() to pick a time. Choosing 8:30 PM returns "20:30" even with a 12-hour clock. Cancellation returns null.',
              'useTimePicker()로 시각을 선택합니다. 12시간제에서도 오후 8시 30분은 "20:30"으로 받습니다. 취소하면 null입니다.',
            ),
            'const time = await feedback.pickTime({\n  defaultValue: "20:30", hourCycle: 12, step: 15,\n})',
          ],
        ]}
      />
      <p>
        {t(
          "Hook calls manage their own visibility. Leave out trigger, triggerProps, open, defaultOpen, onOpenChange and onResult. Read the returned value instead. pickTime also omits name.",
          "훅으로 호출하면 열림 상태를 자동으로 관리합니다. trigger, triggerProps, open, defaultOpen, onOpenChange, onResult는 생략하고 반환값을 사용하세요. pickTime에서는 name도 생략합니다.",
        )}
      </p>
      <nav className="option-jumps" aria-label={t("Options by component", "컴포넌트별 옵션")}>
        {Object.entries({
          toast: "Toast",
          snackbar: "Snackbar",
          confirm: "Confirm",
          dialog: "Dialog",
          "time-picker": "TimePicker",
        }).map(([slug, name]) => (
          <Link key={slug} href={href(lang, slug) + "#options"}>
            {name}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function ThemeOptions({ lang }: { lang: Language }) {
  const t = translate(lang);
  const preset = t("Varies by component", "컴포넌트별 기본값");
  return (
    <>
      <p>
        {t(
          "The provider combines theme, then themes for the selected component, then the theme on the component or hook call. Each layer replaces only the keys you set. A width of 360 means 360 CSS pixels.",
          "공통 theme에 themes의 해당 컴포넌트 설정을 덮어쓰고, 마지막으로 개별 컴포넌트나 훅의 theme를 적용합니다. 지정한 키만 바뀝니다. 너비에 360을 쓰면 CSS 기준 360px입니다.",
        )}
      </p>
      <Options
        head={[
          "FeedbackTheme",
          t("Type", "타입"),
          t("Default", "기본값"),
          t("Usage", "사용법"),
        ]}
        rows={[
          [
            "fontFamily",
            "string",
            t("System font", "시스템 글꼴"),
            t(
              "Use the surrounding font, or pass a CSS font stack. For a portal, set the font on the document or supply its name here.",
              "부모의 글꼴을 따르거나 글꼴 이름을 지정합니다. 포털에서도 같은 글꼴을 쓰려면 문서에 적용하거나 여기에 글꼴 이름을 넣으세요.",
            ),
            'theme={{ fontFamily: "inherit" }}',
          ],
          [
            "surface",
            "string",
            preset,
            t(
              "Choose a card background. Pair dark backgrounds with a light text color.",
              "카드 배경을 정합니다. 배경이 어두우면 밝은 글자색도 함께 지정하세요.",
            ),
            'theme={{ surface: "#18231f", color: "white" }}',
          ],
          [
            "color",
            "string",
            preset,
            t(
              "Set the primary text color. Buttons have separate label colors.",
              "제목과 본문 글자색을 설정합니다. 버튼의 글자색은 따로 정합니다.",
            ),
            'theme={{ color: "#17241e" }}',
          ],
          [
            "width",
            "number | string",
            preset,
            t(
              "Use pixels or a CSS width. A floating confirmation starts at 340px, a modal confirmation at 360px, Dialog at 420px and TimePicker at 410px. Check narrower screens too.",
              "숫자는 px입니다. 기본 너비는 플로팅 확인창 340px, 모달 확인창 360px, Dialog 420px, TimePicker 410px입니다. 작은 화면도 고려해 주세요.",
            ),
            'theme={{ width: "min(360px, 100%)" }}',
          ],
          [
            "radius",
            "number | string",
            preset,
            t(
              "Round the outside of the card. Defaults are 999px for Toast, 28px for Snackbar and 32px for prompts.",
              "카드 바깥 모서리를 둥글게 합니다. 기본값은 Toast 999px, Snackbar 28px, 확인창과 입력창은 32px입니다.",
            ),
            "theme={{ radius: 24 }}",
          ],
          [
            "accent",
            "string",
            preset,
            t(
              "Color primary actions, including the Snackbar action label. Pair a light button with a dark onAccent value.",
              "주요 버튼이나 스낵바 동작의 색입니다. 버튼 색이 밝다면 onAccent에 어두운 글자색을 넣으세요.",
            ),
            'themes={{ confirm: { accent: "#20784e" } }}',
          ],
          [
            "onAccent",
            "string",
            "white",
            t("Text on a filled primary button.", "채워진 기본 버튼의 글자색입니다."),
            'theme={{ accent: "#bdf6d0", onAccent: "#133621" }}',
          ],
          [
            "muted",
            "string",
            preset,
            t(
              "Change supporting text like the description under a title.",
              "제목 아래 설명처럼 보조 문구의 색을 바꿉니다.",
            ),
            'theme={{ muted: "#52675a" }}',
          ],
          [
            "subtle",
            "string",
            preset,
            t(
              "Tint secondary buttons and field surfaces.",
              "취소 버튼이나 입력란의 배경색입니다.",
            ),
            'theme={{ subtle: "#f1f5f2" }}',
          ],
          [
            "success",
            "string",
            preset,
            t(
              "Change the success mark on a confirmation or snackbar. This color does not set a status.",
              "확인창이나 스낵바의 성공 표시 색입니다. 색만 바꿔도 상태나 효과음은 바뀌지 않습니다.",
            ),
            'themes={{ confirm: { success: "#17874e" } }}',
          ],
          [
            "danger",
            "string",
            preset,
            t(
              "Set the error color and the fill of destructive actions.",
              "오류 표시와 삭제 같은 주의가 필요한 버튼의 배경색입니다.",
            ),
            'theme={{ danger: "#b32636" }}',
          ],
          [
            "onDanger",
            "string",
            "white",
            t(
              "Text on a destructive action. Check contrast with danger.",
              "주의가 필요한 버튼의 글자색입니다. danger와 함께 대비를 확인하세요.",
            ),
            'theme={{ danger: "#ffbbb2", onDanger: "#39080c" }}',
          ],
          [
            "buttonRadius",
            "number | string",
            "999px",
            t(
              "Choose a radius for actions separately from the card.",
              "카드와 별개로 버튼의 모서리를 조절합니다.",
            ),
            "theme={{ buttonRadius: 16 }}",
          ],
          [
            "fieldRadius",
            "number | string",
            "20px",
            t(
              "Set the corner radius of form inputs and the time controls.",
              "폼 입력란과 시간 선택 영역에 적용할 모서리 반경입니다.",
            ),
            "themes={{ dialog: { fieldRadius: 14 } }}",
          ],
          [
            "successSize",
            "number | string",
            "86px",
            t(
              "Size the compact floating success card. This applies when the success view closes automatically. Use radius for a full card.",
              "자동으로 닫히는 플로팅 확인창의 성공 원 크기입니다. 일반 카드의 모서리는 radius로 조절하세요.",
            ),
            "themes={{ confirm: { successSize: 72 } }}",
          ],
          [
            "selection",
            "string",
            "#eee",
            t(
              "Highlight the selected time row. The same key works for an inline TimeWheel.",
              "선택한 시각 뒤의 강조 영역을 바꿉니다. 단독으로 쓰는 TimeWheel에도 적용됩니다.",
            ),
            'themes={{ timePicker: { selection: "#e1f3e8" } }}',
          ],
          [
            "offset",
            "number | string",
            preset,
            t(
              "Leave a gap from the safe edge. Defaults are 12px above a toast, 16px below a snackbar and 20px below a floating confirmation.",
              "안전 영역과 띄울 간격입니다. 토스트는 위 12px, 스낵바는 아래 16px, 플로팅 확인창은 아래 20px이 기본입니다.",
            ),
            "themes={{ snackbar: { offset: 24 } }}",
          ],
          [
            "safeBottom",
            "number | string",
            "0px",
            t(
              "Reserve extra room for a bottom bar. The larger of this minimum and the safe inset wins.",
              "하단 탭 바가 있으면 최소 간격을 지정하세요. 기기의 안전 영역과 비교해 더 큰 간격을 사용합니다.",
            ),
            "themes={{ snackbar: { safeBottom: 56 } }}",
          ],
          [
            "backdrop",
            "string",
            "rgb(0 0 0 / 40%)",
            t(
              "Dim the page behind center and bottom prompts. Floating cards have no backdrop.",
              "중앙·하단 모달 뒷배경을 어둡게 합니다. 플로팅 카드에는 오버레이가 없습니다.",
            ),
            'themes={{ dialog: { backdrop: "rgb(0 0 0 / 32%)" } }}',
          ],
        ]}
      />
      <p>
        {t("See ", "모달의 여백, 구분선, 스크롤바, 손잡이는 ")}
        <Link href={href(lang, "styling") + "#theme"}>
          {t("Frame theme options", "프레임 테마 설정")}
        </Link>
        {t(
          " for padding, dividers, scrollbars and handles on modal panels.",
          "에서 확인하세요.",
        )}
      </p>
    </>
  );
}
