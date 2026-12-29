import { ProviderOptions, ThemeOptions } from "./provider-options";
import { FeedbackOptions } from "./feedback-options";
import { Options } from "./options";
import { Code } from "./code";
import Link from "./doc-link";
import { translate, href, type Language } from "./language";
import { FeedbackDemo } from "./feedback-demos";
import { feedbackSamples, type FeedbackTopic } from "./feedback-samples";

export function FeedbackGuide({ lang, topic }: { lang: Language; topic: FeedbackTopic }) {
  const t = translate(lang);
  const samples = feedbackSamples(lang);
  const provider = topic === "srrr-motion-provider";
  const notice = topic === "toast" || topic === "snackbar";
  function details() {
    switch (topic) {
      case "srrr-motion-provider":
        return {
          recipe: samples.feedbackPreferences,
          recipeFile: "Preferences.tsx",
          recipeTitle: t("Let the user mute sounds", "사용자가 효과음을 직접 끄게 하기"),
          recipeNote: t(
            "This example is self-contained. Separate the provider and its child so the hook can read settings. Toggle sound, then compare a plain message and a reported success.",
            "프로바이더와 훅을 쓰는 자식 컴포넌트를 나눈 전체 예제입니다. 소리를 켜고 끄며 일반 메시지와 성공 알림을 비교해 보세요.",
          ),
          lead: t(
            "Change the time, confirm it, then try Undo. The three prompts share one provider. Nothing is scheduled on your device.",
            "시간을 바꾸고 저장한 뒤 되돌리기를 눌러 보세요. 한 프로바이더로 세 단계를 이어 갑니다. 기기에 실제 알림을 등록하지 않습니다.",
          ),
          start: t("1. Wrap your app once", "1. 앱을 한 번 감싸기"),
          file: "app/layout.tsx",
          code: samples.srrrMotionProvider,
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
        };
      case "toast":
        return {
          recipe: samples.toastOffline,
          recipeFile: "Connection.tsx",
          recipeTitle: t(
            "Keep a notice until the connection returns",
            "다시 연결될 때까지 알림 유지하기",
          ),
          recipeNote: t(
            "Keep the handle in a ref. Dismiss only this message when the connection returns or the component unmounts.",
            "핸들을 ref에 보관합니다. 연결을 복구하거나 컴포넌트가 사라지면 이 알림만 닫습니다.",
          ),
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
            "Under SrrrMotionProvider, useToast returns a function. Hold onto its handle to update or dismiss just this request. A late response cannot replace a newer toast.",
            "SrrrMotionProvider 안에서 useToast가 반환한 함수를 호출합니다. 반환된 핸들로 해당 알림만 바꾸거나 닫으세요. 늦게 도착한 응답이 새 토스트를 덮어쓰지 않습니다.",
          ),
        };
      case "snackbar":
        return {
          recipe: samples.snackbarNext,
          recipeFile: "Queue.tsx",
          recipeTitle: t("Cancel a queued message", "대기 중인 메시지 취소하기"),
          recipeNote: t(
            "Start two messages together. Tap Skip while the first is visible to remove the second before its timer starts.",
            "두 알림을 연달아 요청합니다. 첫 알림이 보일 때 건너뛰기를 누르면 두 번째 알림은 타이머가 시작되기 전에 대기열에서 빠집니다.",
          ),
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
        };
      case "confirm":
        return {
          recipe: samples.confirmDelete,
          recipeFile: "ClearDraft.tsx",
          recipeTitle: t("Clear a draft only after approval", "확인한 경우에만 초안 지우기"),
          recipeNote: t(
            "Try canceling and approving the same action. Only the local text changes. This example uses the center placement to keep the page still while the user decides.",
            "같은 작업을 취소했다가 다시 승인해 보세요. 이 컴포넌트 안의 글만 바뀝니다. 선택 중 배경 조작을 막으려면 center를 사용하세요.",
          ),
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
        };
      case "dialog":
        return {
          recipe: samples.dialogReminder,
          recipeFile: "Reminder.tsx",
          recipeTitle: t("Combine a name and a time", "이름과 시각을 함께 받기"),
          recipeNote: t(
            "Use a named input together with a time wheel. Keep the previous value on cancellation and read both fields only after submission.",
            "이름 입력란과 시간 휠을 함께 엽니다. 취소하면 이전 값을 유지하고, 제출한 경우에만 두 값을 읽습니다.",
          ),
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
        };
      case "time-picker":
        return {
          recipe: samples.pickerSlots,
          recipeFile: "Appointment.tsx",
          recipeTitle: t(
            "Exclude lunch and offer special slots",
            "점심시간을 빼고 예약 가능 시각 정하기",
          ),
          recipeNote: t(
            "Most hours use 15-minute slots. Skip 12:00–12:59 and offer only 13:10 and 13:40 in the following hour. Cancel to keep the previous choice.",
            "기본 간격은 15분입니다. 12시대는 제외하고 13시대는 10분과 40분만 허용합니다. 취소하면 원래 선택한 시각을 유지합니다.",
          ),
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
        };
    }
  }
  const data = details();
  return (
    <>
      <FeedbackDemo lang={lang} topic={topic} />
      <p>{data.lead}</p>
      <nav
        className="option-jumps"
        aria-label={t("Jump to a section", "이 페이지에서 바로 가기")}
      >
        <a href="#start">{t("Setup", "시작하기")}</a>
        <a href="#recipe">{t("Practical example", "응용 예제")}</a>
        <a href="#options">{t("Options", "옵션과 기본값")}</a>
        {provider ? (
          <>
            <a href="#calls">{t("Hook results", "훅 반환값")}</a>
            <a href="#theme">{t("Theme", "테마")}</a>
          </>
        ) : (
          <>
            <a href="#control">{t("Open and close", "열고 닫기")}</a>
            {!notice && <a href="#panel">{t("Panel", "패널")}</a>}
            <a href="#appearance">{t("Appearance", "디자인")}</a>
          </>
        )}
      </nav>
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
      <h2 id="start">{data.start}</h2>
      <p>{data.note}</p>
      <Code source={data.code} name={data.file} />
      <h2>{data.second}</h2>
      <p>{data.hint}</p>
      {!provider && topic !== "time-picker" && (
        <p>
          <Link href={href(lang, "srrr-motion-provider")}>
            {t(
              "Set up SrrrMotionProvider for this hook →",
              "훅에 필요한 SrrrMotionProvider 설정하기 →",
            )}
          </Link>
        </p>
      )}
      <Code source={data.extra} name="Example.tsx" />
      <h2 id="recipe">{data.recipeTitle}</h2>
      <p>{data.recipeNote}</p>
      {!provider && (
        <p>
          {t("This example uses a hook inside ", "이 예제는 ")}
          <Link href={href(lang, "srrr-motion-provider") + "#start"}>SrrrMotionProvider</Link>
          {t(".", " 안에서 훅을 호출합니다.")}
        </p>
      )}
      <Code source={data.recipe} name={data.recipeFile} />
      {(provider || topic === "confirm") && (
        <>
          <h2 id="sound">{t("Sound and vibration", "효과음과 진동")}</h2>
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
      {topic === "srrr-motion-provider" ? (
        <ProviderOptions lang={lang} />
      ) : (
        <FeedbackOptions lang={lang} topic={topic} />
      )}
      {provider ? (
        <>
          <h2 id="theme">{t("Style each surface", "테마로 디자인 바꾸기")}</h2>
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
          <ThemeOptions lang={lang} />
        </>
      ) : null}
      {topic === "confirm" && (
        <>
          <h2 id="manual">{t("Trigger a cue manually", "결과음을 직접 호출하기")}</h2>
          <p>
            {t(
              "Import these optional functions from srrr-motion for your own controls. Call them from a user action. They use their own options. Avoid playing a second cue if you already set status.",
              "직접 만든 UI에만 필요한 경우 srrr-motion에서 아래 함수를 가져와 클릭 이벤트에서 실행하세요. 프로바이더 설정을 읽지 않으므로 옵션을 직접 넘기세요. status로 이미 소리를 냈다면 중복으로 호출하지 마세요.",
            )}
          </p>
          <Options
            head={[t("Function", "함수"), t("Returns", "반환값"), t("Behavior", "동작")]}
            rows={[
              [
                "playFeedbackSound(outcome, sound?)",
                "Promise<boolean>",
                t(
                  "Pass success or error. Resolves to true if the cue starts and false if sound is off, blocked or unavailable.",
                  "success 또는 error를 전달합니다. 소리가 시작되면 true, 꺼져 있거나 차단·미지원 상태이면 false입니다.",
                ),
                'await playFeedbackSound("success", { volume: 0.28 })',
              ],
              [
                "playFeedback(outcome, effects?)",
                "Promise<boolean>",
                t(
                  "Combines the sound with optional error vibration. The result tells you whether audio started. Vibration may still work when muted.",
                  "소리와 오류 진동을 함께 요청합니다. 반환값은 소리가 시작됐는지를 알려 줍니다. 소리를 꺼도 진동은 동작할 수 있습니다.",
                ),
                'await playFeedback("error", { sound: false, haptics: true })',
              ],
            ]}
          />
        </>
      )}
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
