import Link from "./doc-link";
import { translate, href, type Language } from "./language";
import type { FeedbackTopic } from "./feedback-samples";
import { Options } from "./options";

export function FeedbackOptions({
  lang,
  topic,
}: {
  lang: Language;
  topic: Exclude<FeedbackTopic, "srrr-motion-provider">;
}) {
  const t = translate(lang);
  const toast = topic === "toast";
  const notice = toast || topic === "snackbar";
  const confirm = topic === "confirm";
  const dialog = topic === "dialog";
  const picker = topic === "time-picker";
  const head = [
    t("Prop", "속성"),
    t("Type", "타입"),
    t("Default", "기본값"),
    t("Behavior", "동작"),
  ];
  const optional = t("Unset", "지정 안 함");
  const required = t("Required", "필수");

  function content() {
    if (notice)
      return [
        [
          "message",
          "string",
          required,
          t(
            "Pass the message as the first argument to the hook. Long text wraps. If space is tight, scroll the text without a visible scrollbar.",
            "훅을 쓸 때는 첫 번째 인수로 안내 문구를 보냅니다. 긴 문구는 자동으로 줄이 바뀝니다. 공간이 부족하면 스크롤바 없이 본문을 밀어 나머지를 읽을 수 있습니다.",
          ),
          t('message="Saved to drafts"', 'message="임시 저장했어요"'),
        ],
        [
          "status",
          '"info" | "loading" | "success" | "error"',
          '"info"',
          t(
            "Omit for a silent message. Loading stays until updated or closed. Only success and error can play sounds. Errors are announced as alerts.",
            "일반 안내에는 생략하세요. loading은 내용을 바꾸거나 닫을 때까지 남습니다. success와 error만 소리를 낼 수 있고 오류는 화면 읽기 프로그램에서 경고로 읽습니다.",
          ),
          'status="success"',
        ],
        [
          "duration",
          "number",
          toast ? "2400 ms" : "5500 ms",
          t(
            "How long the message stays, in milliseconds. Hover, focus or hold to pause. Zero keeps it open and is the default for loading.",
            "표시 시간은 밀리초 단위입니다. 마우스를 올리거나 포커스하거나 누르고 있으면 잠시 멈춥니다. 0은 직접 닫을 때까지 유지하며 loading의 기본값입니다.",
          ),
          "duration={4000}",
        ],
        [
          "closable",
          "boolean",
          toast ? t("Only if duration is 0", "duration이 0일 때만") : "true",
          t(
            "Show a close button. When a message has no timer, keep this available or provide a separate close action.",
            "닫기 버튼을 보여 줍니다. 자동으로 사라지지 않는 알림에는 사용자가 직접 닫을 방법을 남겨 주세요.",
          ),
          "closable={true}",
        ],
        [
          "dismissLabel",
          "string",
          t("Close", "닫기"),
          t(
            "Give the close button a name screen readers can announce.",
            "화면 읽기 프로그램이 닫기 버튼을 읽을 때 어떤 알림인지 구분하도록 이름을 붙입니다.",
          ),
          t('dismissLabel="Dismiss save message"', 'dismissLabel="저장 안내 닫기"'),
        ],
        [
          "swipe",
          "boolean",
          "true",
          toast
            ? t(
                "Swipe up to dismiss. When the message scrolls, swipe from the edge of the toast or use the close button.",
                "위로 밀어 닫습니다. 본문이 길어 스크롤되는 경우에는 토스트 가장자리에서 밀거나 닫기 버튼을 누르세요.",
              )
            : t(
                "Swipe down to dismiss. Start at the edge if the text scrolls. The action button also works with swipe disabled.",
                "아래로 밀어 닫습니다. 본문이 스크롤되면 스낵바 가장자리에서 밀어 주세요. 스와이프를 꺼도 동작 버튼은 사용할 수 있습니다.",
              ),
          "swipe={false}",
        ],
        [
          "icon",
          "ReactNode",
          toast ? optional : t("Status icon", "상태 아이콘"),
          toast
            ? t(
                "Toasts show text by default. A custom icon aligns with the first line, even when the text wraps. SVG and image icons default to 18px with an 8px gap.",
                "기본 토스트에는 문구만 표시합니다. 아이콘을 추가하면 여러 줄에서도 첫 줄의 글자와 나란히 정렬됩니다. SVG와 이미지의 기본 크기는 18px이고 글자와의 간격은 8px입니다.",
              )
            : t(
                "Replace the status icon or pass null to remove it.",
                "기본 상태 아이콘을 바꾸거나 null로 숨기세요.",
              ),
          toast ? 'icon={<span aria-hidden="true">✓</span>}' : "icon={null}",
        ],
        ...(!toast
          ? [
              [
                "action",
                "{ label: string, onClick: () => void }",
                optional,
                t(
                  "Offer one quick action. The snackbar closes after the click. Undo must restore the underlying change in your own handler.",
                  "빠르게 실행할 동작 하나를 넣습니다. 클릭 후 스낵바가 닫힙니다. 되돌리기 버튼을 누르면 실제 데이터도 복원하도록 처리하세요.",
                ),
                t(
                  'action={{ label: "Undo", onClick: () => setArchived(false) }}',
                  'action={{ label: "되돌리기", onClick: () => setArchived(false) }}',
                ),
              ],
            ]
          : []),
      ];
    if (picker)
      return [
        [
          "title",
          "string",
          t("Choose a time", "시간 선택"),
          t(
            "Label the TimePicker panel. An inline TimeWheel has no panel title.",
            "TimePicker에 표시할 제목입니다. 단독으로 사용하는 TimeWheel에는 패널 제목이 없습니다.",
          ),
          t('title="Departure time"', 'title="출발 시각"'),
        ],
        [
          "hourCycle",
          "12 | 24",
          "24",
          t(
            "Show hours 00–23 by default. Choose 12 to add AM/PM. Continue passing strings like 20:30 for both formats.",
            "기본으로 00시부터 23시까지 표시합니다. 12를 주면 오전과 오후를 선택할 수 있습니다. 입력값은 두 형식 모두 20:30처럼 전달합니다.",
          ),
          "hourCycle={12}",
        ],
        [
          "defaultValue",
          "string",
          '"09:00"',
          t(
            "Set the first selection with two-digit hours and minutes. If unavailable, the closest allowed time is used. Ties prefer the earlier time.",
            "첫 선택 시각입니다. 시와 분은 두 자리로 쓰세요. 선택할 수 없는 시각이면 가장 가까운 값으로 맞추고 거리가 같으면 이른 시각을 택합니다.",
          ),
          'defaultValue="07:30"',
        ],
        [
          "value",
          "string",
          t("Internal state", "내부 상태"),
          t(
            "Control the current value from React state. Update that state in onValueChange to keep the wheel in sync.",
            "React 상태로 선택값을 제어합니다. onValueChange에서 상태를 갱신해야 화면에도 새 값이 유지됩니다.",
          ),
          "value={time} onValueChange={setTime}",
        ],
        [
          "onValueChange",
          "(time: string) => void",
          optional,
          t(
            "TimeWheel emits a change on selection. TimePicker commits a changed value on Done. Use onResult if you also need cancellation or an unchanged choice.",
            "TimeWheel은 선택 시, TimePicker는 완료를 눌러 값이 바뀔 때 호출합니다. 취소와 같은 값의 재선택까지 확인하려면 onResult를 사용하세요.",
          ),
          "onValueChange={(value) => setTime(value)}",
        ],
        [
          "min",
          "string",
          '"00:00"',
          t(
            "Earliest allowed time, inclusive. If min is later than max, the interval crosses midnight.",
            "포함할 시작 시각입니다. min이 max보다 늦으면 자정을 넘어가는 범위가 됩니다.",
          ),
          'min="22:00" max="02:00"',
        ],
        [
          "max",
          "string",
          '"23:59"',
          t(
            "Include this end time if it matches the minute rules. Keep at least one selectable time in the range.",
            "종료 시각도 분 규칙에 맞으면 포함합니다. 범위에 선택 가능한 시각이 적어도 하나 있어야 합니다.",
          ),
          'max="18:30"',
        ],
        [
          "step",
          "number",
          "1",
          t(
            "Use an integer from 1 to 60, counted from each hour. With 15 the options are 00, 15, 30 and 45 even when min is 09:10.",
            "매시 정각부터 세는 1~60 사이의 정수입니다. 15를 넣으면 min이 09:10이어도 매시 00, 15, 30, 45분을 기준으로 허용합니다.",
          ),
          "step={15}",
        ],
        [
          "minuteOptions",
          "Partial<Record<number, readonly number[]>>",
          t("Follow step", "step 사용"),
          t(
            "Override individual hours using 24-hour keys 0–23 and minutes 0–59. This skips noon and limits the next hour to two appointments.",
            "0~23의 시를 키로, 0~59의 분을 목록으로 넣습니다. 해당 시에만 step 대신 적용됩니다. 예시는 12시를 제외하고 13시에는 두 시각만 허용합니다.",
          ),
          "minuteOptions={{ 12: [], 13: [10, 40] }}",
        ],
        [
          "name",
          "string",
          optional,
          t(
            "Include a hidden field in the surrounding form. Read data.get('alarm') as HH:mm. Omit name for the pickTime hook.",
            "부모 폼에 숨은 입력란을 추가합니다. data.get('alarm')으로 HH:mm을 읽을 수 있습니다. pickTime 훅에서는 name을 생략하세요.",
          ),
          'name="alarm"',
        ],
        [
          "disabled",
          "boolean",
          "false",
          t(
            "Lock the wheel and exclude its value from form submission. TimePicker also disables its trigger and confirmation.",
            "휠을 잠그고 폼 제출에서 제외합니다. TimePicker에서는 열기와 완료 버튼도 비활성화됩니다.",
          ),
          "disabled={isSaving}",
        ],
      ];
    return [
      [
        "title",
        "string",
        confirm ? t("Required except on success", "성공 상태 외 필수") : required,
        t(
          "State the decision or task in a few words. This also names the dialog for assistive technology.",
          "무엇을 결정하거나 입력할지 짧게 적습니다. 보조 기술이 읽는 대화상자 이름으로도 사용됩니다.",
        ),
        t('title="Save changes?"', 'title="변경 사항을 저장할까요?"'),
      ],
      [
        "description",
        "ReactNode",
        optional,
        t(
          "Explain what happens next. Include the affected item when an action cannot be undone.",
          "다음에 일어날 일을 안내합니다. 돌이킬 수 없는 작업은 대상도 명확하게 적으세요.",
        ),
        t(
          'description="This changes your daily reminder."',
          'description="매일 울리는 알림 시간이 바뀝니다."',
        ),
      ],
      [
        "icon",
        "ReactNode",
        optional,
        t(
          "Supply an illustration for the question. It should not be the only indicator of meaning.",
          "질문과 함께 보여 줄 아이콘입니다. 의미는 문구로도 전달해 주세요.",
        ),
        'icon={<span aria-hidden="true">✦</span>}',
      ],
      [
        "destructive",
        "boolean",
        "false",
        t(
          "Use the danger color for a risky action. Implement the actual action in your callback.",
          "삭제처럼 주의가 필요한 동작의 확인 버튼에 danger 색상을 씁니다. 실제 삭제 처리는 직접 작성하세요.",
        ),
        "destructive",
      ],
      [
        "pendingLabel",
        "string",
        t("Working…", "처리 중"),
        t(
          "Label the disabled primary action while the request runs. Repeated submissions are blocked until it finishes.",
          "저장 요청이 끝날 때까지 비활성화되는 버튼의 문구입니다. 처리 중에는 중복 제출할 수 없습니다.",
        ),
        t('pendingLabel="Saving…"', 'pendingLabel="저장 중…"'),
      ],
      [
        "errorMessage",
        "string",
        t("Built-in retry message", "기본 재시도 안내"),
        t(
          "Shown when the request returns false or throws. Tell the user how to recover. Avoid exposing raw server errors.",
          "요청이 false를 반환하거나 예외를 던지면 표시합니다. 서버 오류 원문보다 사용자가 다음에 할 수 있는 일을 알려 주세요.",
        ),
        t(
          'errorMessage="Check your connection and try again."',
          'errorMessage="연결 상태를 확인하고 다시 시도하세요."',
        ),
      ],
      ...(confirm
        ? [
            [
              "status",
              '"success" | "error"',
              t("Ask a question", "확인 질문"),
              t(
                "Set this only when you already know the outcome. A result card skips onConfirm. A success needs no title. An error needs a title and closes with false.",
                "이미 결과를 알 때만 지정하세요. 결과 카드에서는 onConfirm을 실행하지 않습니다. 성공은 제목을 생략할 수 있고 오류는 제목이 필요하며 닫으면 false를 반환합니다.",
              ),
              'status="success"',
            ],
            [
              "onConfirm",
              "(signal: AbortSignal) => void | boolean | Promise<void | boolean>",
              optional,
              t(
                "Run after approval. Return true or nothing to succeed, or false to offer a retry. Forward the signal to fetch so a close can stop the request.",
                "확인을 누르면 실행합니다. true를 반환하거나 반환값이 없으면 성공합니다. false면 다시 시도합니다. 창을 닫을 때 요청도 멈추도록 signal을 fetch에 전달하세요.",
              ),
              'onConfirm={async (signal) => {\n  const response = await fetch("/api/save", { method: "POST", signal })\n  return response.ok\n}}',
            ],
            [
              "successMessage",
              "string",
              t("Done", "완료했어요"),
              t(
                "Set the result title and accessible announcement. The compact floating card displays only the success icon.",
                "완료 제목과 화면 읽기 안내 문구입니다. 작은 플로팅 성공 카드에는 아이콘만 보입니다.",
              ),
              t('successMessage="Reminder saved"', 'successMessage="알림을 저장했어요"'),
            ],
            [
              "successDuration",
              "number",
              "1200 ms",
              t(
                "Time to show success before closing. Use 0 to keep a full card open until dismissed. The promise resolves after the exit.",
                "성공 표시 후 닫힐 때까지의 밀리초입니다. 0이면 직접 닫을 때까지 일반 카드를 유지합니다. 닫기 전환 뒤에 결과를 받습니다.",
              ),
              "successDuration={900}",
            ],
            [
              "successIcon",
              "ReactNode",
              t("Check mark", "체크 표시"),
              t(
                "Replace the check graphic. Set theme.successSize separately for the compact floating circle.",
                "완료 아이콘을 바꿉니다. 작은 플로팅 원의 크기는 theme.successSize로 정하세요.",
              ),
              'successIcon={<span aria-hidden="true">✓</span>}',
            ],
            [
              "errorIcon",
              "ReactNode",
              t("Cross", "오류 표시"),
              t(
                "Replace the error graphic. Pair it with a clear title or retry message.",
                "오류 아이콘을 바꿉니다. 원인을 이해할 수 있도록 제목이나 재시도 안내도 작성하세요.",
              ),
              'errorIcon={<span aria-hidden="true">!</span>}',
            ],
          ]
        : [
            [
              "children",
              "ReactNode",
              optional,
              t(
                "Provide labeled inputs with a name. A form already wraps them. Unnamed and disabled fields are omitted from FormData.",
                "입력란에 이름표와 name을 지정하세요. 내부에 이미 form이 있습니다. name이 없거나 비활성화된 입력란은 FormData에 포함되지 않습니다.",
              ),
              t(
                '<label>Email<input name="email" type="email" required /></label>',
                '<label>이메일<input name="email" type="email" required /></label>',
              ),
            ],
            [
              "time",
              "boolean | TimeWheelProps",
              t("Off unless hourCycle is set", "hourCycle 지정 시 활성화"),
              t(
                "Pass true to include a field named time. Pass an object to change the name, range or step. With time={false}, hourCycle cannot enable the wheel.",
                "true면 time이라는 입력값을 추가합니다. 객체로 이름과 시간 범위, 간격 등을 정합니다. false로 지정하면 hourCycle이 있어도 휠을 숨깁니다.",
              ),
              'time={{ name: "alarm", defaultValue: "07:30", step: 15 }}',
            ],
            [
              "hourCycle",
              "12 | 24",
              "24",
              t(
                "Enables the wheel. Choose 12 for AM/PM. This prop takes precedence over time.hourCycle. Submitted values stay in 24-hour HH:mm.",
                "휠을 추가하고 표시 형식을 정합니다. 12를 주면 오전·오후를 선택합니다. time.hourCycle보다 우선하며 제출값은 항상 24시간제 HH:mm입니다.",
              ),
              "hourCycle={12}",
            ],
            [
              "validate",
              "(data: FormData) => string | null | undefined",
              optional,
              t(
                "Runs after the browser checks required and type. Return a message to keep the form open, or null to submit.",
                "브라우저가 required와 type을 검사한 뒤 실행합니다. 문구를 반환하면 창에 오류를 표시하며, null을 반환하면 제출됩니다.",
              ),
              t(
                'validate={(data) => String(data.get("name") ?? "").trim() ? null : "Enter a name."}',
                'validate={(data) => String(data.get("name") ?? "").trim() ? null : "이름을 입력하세요."}',
              ),
            ],
            [
              "onSubmit",
              "(data: FormData, signal: AbortSignal) => void | boolean | Promise<void | boolean>",
              optional,
              t(
                "Save validated values. Return false or throw to keep input intact. Pass the signal to cancel a pending request on close.",
                "검증을 통과한 값을 저장합니다. false를 반환하거나 예외가 나면 입력값을 유지합니다. 닫을 때 요청이 취소되도록 signal을 넘기세요.",
              ),
              'onSubmit={async (data, signal) => {\n  const response = await fetch("/api/profile", { method: "POST", body: data, signal })\n  return response.ok\n}}',
            ],
            [
              "disabled",
              "boolean",
              "false",
              t(
                "Disable the primary action and built-in time field. Disable your own inputs separately when needed.",
                "제출 버튼과 내장 시간 휠을 비활성화합니다. 직접 넣은 입력란은 필요에 따라 별도로 비활성화하세요.",
              ),
              "disabled={isSaving}",
            ],
          ]),
    ];
  }
  return (
    <>
      <h2 id="options">{t("Options and defaults", "옵션과 기본값")}</h2>
      <p>
        {t(
          'Copy a setting into the component tag. Hooks take the same values in an object. For example, write lang="ko" in JSX or { lang: "ko" } in a hook call. Use callbacks in a Client Component.',
          '설정을 복사해 컴포넌트의 여는 태그에 넣으세요. 훅에는 같은 값을 객체로 전달합니다. 예를 들어 JSX는 lang="ko", 훅은 { lang: "ko" }로 씁니다. 함수는 클라이언트 컴포넌트에서 전달하세요.',
        )}
      </p>
      {picker && (
        <p>
          {t(
            "TimePicker and TimeWheel share the value and time range options. Only TimePicker opens a panel, has a title and waits for Done.",
            "TimePicker와 TimeWheel은 값과 시간 범위 설정을 공유합니다. 제목이 있는 패널을 열고 완료 버튼을 기다리는 것은 TimePicker입니다.",
          )}
        </p>
      )}
      <Options head={head} rows={content()} />
      {dialog && (
        <p>
          <Link href={href(lang, "time-picker") + "#options"}>
            {t("All options for the time field", "시간 입력란의 모든 설정 보기")} →
          </Link>
        </p>
      )}
      <h3 id="control">{t("Control the component directly", "컴포넌트를 직접 제어하기")}</h3>
      <p>
        {t(
          "Use these props in JSX. The provider handles opening, closing and return values for hook calls, so leave these props out of the options object.",
          "아래 속성은 JSX에서 사용합니다. 훅 호출 시 프로바이더에서 열고 닫기와 결과 반환을 처리하므로 옵션 객체에서는 생략하세요.",
        )}
      </p>
      <Options
        head={head}
        rows={[
          [
            "trigger",
            "ReactNode",
            optional,
            t(
              "Pass the text or icon inside the built-in opener. For an external button, control open instead.",
              "내장 열기 버튼 안에 들어갈 문구나 아이콘을 전달합니다. 외부 버튼을 쓰려면 open으로 제어하세요.",
            ),
            t('trigger="Open"', 'trigger="열기"'),
          ],
          [
            "triggerProps",
            t("Button attributes", "버튼 속성"),
            optional,
            t(
              "Customize the built-in button. Set an accessible name when the trigger contains only an icon.",
              "내장 버튼 속성입니다. 아이콘만 사용하면 화면 읽기 프로그램을 위해 이름을 붙이세요.",
            ),
            t(
              'triggerProps={{ "aria-label": "Open settings" }}',
              'triggerProps={{ "aria-label": "설정 열기" }}',
            ),
          ],
          [
            "defaultOpen",
            "boolean",
            "false",
            t(
              "Show on the first render and let the component track later changes. Leave open unset.",
              "처음부터 표시한 뒤 컴포넌트가 상태를 관리합니다. open은 생략하세요.",
            ),
            "defaultOpen",
          ],
          [
            "open",
            "boolean",
            t("Internal state", "내부 상태"),
            t(
              "Pass React state when you control visibility. Always handle the close request in onOpenChange.",
              "직접 열고 닫을 때 React 상태를 연결합니다. 닫기 요청에 맞춰 onOpenChange에서 갱신하세요.",
            ),
            "open={open} onOpenChange={setOpen}",
          ],
          [
            "onOpenChange",
            notice
              ? "(open: boolean, reason: NoticeReason) => void"
              : "(open: boolean, reason: ChangeReason) => void",
            optional,
            notice
              ? t(
                  "Track trigger, timeout, drag, action, close or escape. Use the first argument to update controlled state.",
                  "trigger, timeout, drag, action, close, escape 중 발생한 이유를 받습니다. 첫 번째 인수로 열림 상태를 갱신하세요.",
                )
              : t(
                  "Track trigger, close, backdrop, escape or drag. The result is delivered separately in onResult.",
                  "trigger, close, backdrop, escape, drag 중 발생한 이유를 받습니다. 선택 결과는 onResult에서 따로 받습니다.",
                ),
            "onOpenChange={(next, reason) => {\n  setOpen(next)\n  console.log(reason)\n}}",
          ],
          ...(!notice
            ? [
                [
                  "onResult",
                  confirm
                    ? "(accepted: boolean) => void"
                    : dialog
                      ? "(data: FormData | null) => void"
                      : "(time: string | null) => void",
                  optional,
                  confirm
                    ? t(
                        "Fires after the exit. Accepting returns true, cancellation or an error report returns false.",
                        "닫기 전환이 끝난 뒤 실행합니다. 성공하면 true, 취소하거나 오류 결과를 닫으면 false입니다.",
                      )
                    : dialog
                      ? t(
                          "After exit, read FormData on submit or null on cancellation.",
                          "닫힌 뒤 제출한 FormData를 받습니다. 취소했다면 null입니다.",
                        )
                      : t(
                          "TimePicker only. After exit receive the chosen HH:mm, including unchanged selections, or null on cancellation.",
                          "TimePicker 전용입니다. 닫힌 뒤 기존과 같은 시각을 선택해도 HH:mm을 받으며 취소하면 null입니다.",
                        ),
                  confirm
                    ? "onResult={(ok) => console.log(ok)}"
                    : dialog
                      ? 'onResult={(data) => console.log(data?.get("time"))}'
                      : "onResult={(time) => console.log(time)}",
                ],
              ]
            : []),
        ]}
      />
      {!notice && (
        <>
          <h3 id="panel">{t("Panel and controls", "위치와 패널 동작")}</h3>
          {confirm && (
            <p>
              {t(
                "Choose center or bottom to use Frame options such as focus, keyboard handling and scrollbars. A floating card keeps the page interactive and manages its own focus.",
                "포커스, 키보드 대응, 스크롤바 등 Frame 설정은 center 또는 bottom에서 사용하세요. 플로팅 카드는 페이지 조작을 허용하고 포커스를 자체 관리합니다.",
              )}
            </p>
          )}
          <Options
            head={head}
            rows={[
              [
                "placement",
                confirm ? '"floating" | "center" | "bottom"' : '"center" | "bottom"',
                confirm ? '"floating"' : dialog ? '"center"' : '"bottom"',
                confirm
                  ? t(
                      "The floating card keeps the page interactive. Use center for a modal or bottom for a sheet with a backdrop.",
                      "기본 하단 카드는 배경을 계속 조작할 수 있습니다. 배경을 가리려면 center로 중앙 모달을, bottom으로 바텀시트를 여세요.",
                    )
                  : t(
                      "Choose a centered modal for a short task, or a bottom sheet for thumb reach.",
                      "짧은 작업에는 중앙 모달을, 엄지로 조작하기 쉬운 위치에는 바텀시트를 선택하세요.",
                    ),
                'placement="bottom"',
              ],
              [
                "confirmLabel",
                "string",
                t(picker ? "Done" : "Confirm", picker ? "완료" : "확인"),
                t(
                  "Name the primary action so the user knows what will happen.",
                  "확인 버튼을 누른 뒤 수행할 동작이 분명하게 보이도록 이름을 바꿉니다.",
                ),
                t('confirmLabel="Save"', 'confirmLabel="저장"'),
              ],
              [
                "cancelLabel",
                "string",
                t("Cancel", "취소"),
                t(
                  "Change the secondary label. On a floating question, supplying a label makes the cancel action visible.",
                  "보조 버튼 문구를 바꿉니다. 플로팅 질문 카드에는 이 값을 주면 취소 버튼이 나타납니다.",
                ),
                t('cancelLabel="Later"', 'cancelLabel="나중에"'),
              ],
              [
                "dismissible",
                "boolean",
                "true",
                t(
                  "Control dismissal by Escape, a tap outside or a drag where supported. Always leave an explicit way to close.",
                  "Escape, 외부 탭과 지원되는 드래그로 닫기를 허용합니다. 끄면 취소 등 직접 닫을 방법을 남기세요.",
                ),
                "dismissible={false}",
              ],
              [
                "closeOnBackdrop",
                "boolean",
                confirm ? t("True for questions", "질문은 true") : "true",
                t(
                  "Disable outside taps without disabling Escape. Floating errors wait for a response by default. A floating success uses its own timer.",
                  "Escape는 유지한 채 바깥을 눌러 닫는 동작만 끌 수 있습니다. 플로팅 오류 카드는 기본으로 응답을 기다리고 성공 카드는 타이머를 따릅니다.",
                ),
                "closeOnBackdrop={false}",
              ],
              [
                "onAfterOpen",
                "() => void",
                optional,
                t(
                  "Run once after entry finishes. For instance, start measuring how long the prompt is visible.",
                  "열기 전환이 끝난 뒤 실행합니다. 예를 들어 사용자가 창을 본 시간을 측정할 수 있습니다.",
                ),
                'onAfterOpen={() => performance.mark("opened")}',
              ],
              [
                "closeOnNavigate",
                "boolean",
                "true",
                t(
                  "Finish closing before following an ordinary same-tab web link. Disable when handling navigation in your own router.",
                  "같은 탭에서 일반 웹 링크를 따라가기 전 닫기 전환을 끝냅니다. 직접 라우터로 이동한다면 끌 수 있습니다.",
                ),
                "closeOnNavigate={false}",
              ],
              [
                "initialFocus",
                '"auto" | "dialog" | "input"',
                dialog
                  ? t("auto, dialog for a wheel alone", "auto, 휠만 있는 경우 dialog")
                  : "dialog",
                t(
                  "Keep focus on the panel to avoid opening a keyboard immediately. Choose input when the first task is typing.",
                  "dialog는 패널에 먼저 포커스를 둬 키보드가 바로 열리지 않도록 합니다. 곧바로 입력할 폼에는 input을 선택하세요.",
                ),
                'initialFocus="dialog"',
              ],
              [
                "keyboardBehavior",
                '"auto" | "resize" | "expand" | "none"',
                '"auto"',
                t(
                  "Keep the active field in view. Expand gives a bottom sheet more room for a long form. Use none only if your layout tracks the keyboard itself.",
                  "입력란이 가려지지 않게 조절합니다. 긴 폼의 바텀시트에는 expand로 공간을 늘리고 직접 키보드를 처리할 때만 none을 쓰세요.",
                ),
                'keyboardBehavior="expand"',
              ],
              [
                "scrollbar",
                '"auto" | "always" | "native"',
                t("Hidden", "표시 안 함"),
                t(
                  "Long panels scroll without a visible bar by default. Choose auto to show it while scrolling, always to keep it visible on overflow, or native for the browser default.",
                  "기본적으로 긴 내용은 스크롤바 없이 스크롤됩니다. 스크롤 중에만 보이려면 auto, 내용이 넘칠 때 계속 보이려면 always, 브라우저 기본 표시를 쓰려면 native를 지정하세요.",
                ),
                'scrollbar="native"',
              ],
              [
                "inset",
                "number",
                t("By placement", "위치에 따라 다름"),
                t(
                  "Set the inset at the panel edges. For a floating confirmation, theme.offset takes precedence over inset.",
                  "패널과 화면 가장자리 사이의 간격입니다. 플로팅 확인창에서는 theme.offset이 inset보다 우선합니다.",
                ),
                "inset={16}",
              ],
              [
                "handle",
                "boolean | HandleOptions",
                t("Bottom sheet only", "바텀시트만 표시"),
                t(
                  "Pass false to remove the whole grip area from a sheet. Use indicator: false to keep the touch area without the bar.",
                  "false는 바텀시트의 손잡이 영역을 제거합니다. indicator만 false로 주면 막대만 숨기고 터치 범위는 남깁니다.",
                ),
                "handle={{ size: 44, indicator: false }}",
              ],
              [
                "handleLabel",
                "string",
                t("Sheet height", "시트 높이"),
                t(
                  "Give a resizable sheet handle an accessible label.",
                  "높이 조절 손잡이에 화면 읽기 프로그램이 안내할 이름을 지정합니다.",
                ),
                t('handleLabel="Adjust panel height"', 'handleLabel="패널 높이 조절"'),
              ],
              [
                "styles",
                "FrameStyles",
                optional,
                t(
                  "Apply an inline override to one panel part. Leave transforms to the animation.",
                  "부위별로 인라인 스타일을 적용합니다. 애니메이션이 사용하는 transform은 그대로 두세요.",
                ),
                "styles={{ body: { paddingInline: 24 } }}",
              ],
              [
                "classNames",
                "FrameClassNames",
                optional,
                t(
                  "Attach your own CSS class to a part. Floating confirmations only expose a subset of panel parts.",
                  "부위에 직접 정의한 CSS 클래스를 붙입니다. 플로팅 확인창은 일부 부위만 제공합니다.",
                ),
                'classNames={{ panel: "my-panel" }}',
              ],
            ]}
          />
        </>
      )}
      <h3 id="appearance">{t("Appearance and behavior", "디자인과 동작")}</h3>
      <p>
        {t(
          "These defaults apply when the nearest provider has no overrides. See ",
          "가장 가까운 프로바이더에서 따로 지정하지 않았을 때의 기본값입니다. ",
        )}
        <Link href={href(lang, "srrr-motion-provider") + "#theme"}>
          {t("all theme settings", "전체 테마 설정 보기")}
        </Link>
        .
      </p>
      <Options
        head={head}
        rows={[
          ...(notice || confirm
            ? [
                [
                  "sound",
                  "FeedbackSound",
                  "true",
                  t(
                    "Only explicit success and error statuses play cues. Use false to mute both or pass the full sound object for this request.",
                    "성공·오류 status를 직접 지정할 때만 소리가 납니다. false로 둘 다 끄거나 이 요청에 쓸 소리 설정 전체를 넣으세요.",
                  ),
                  "sound={{ volume: 0.28, success: false }}",
                ],
              ]
            : []),
          ...(!picker
            ? [
                [
                  "haptics",
                  "FeedbackHaptics",
                  "true",
                  t(
                    "Request short vibration on errors on supported devices. Pass false to disable it independently of sound.",
                    "지원 기기에서 오류가 발생하면 짧은 진동을 요청합니다. false로 두면 소리 설정과 별개로 진동을 끕니다.",
                  ),
                  "haptics={false}",
                ],
              ]
            : []),
          [
            "onAfterClose",
            "() => void",
            optional,
            t(
              "Run after the closing animation, for example to move to the next step. Keep the component mounted until then.",
              "닫기 애니메이션이 끝난 뒤 다음 단계로 넘어갈 때 사용하세요. 그때까지 컴포넌트를 화면에서 제거하지 마세요.",
            ),
            'onAfterClose={() => performance.mark("closed")}',
          ],
          [
            "lang",
            '"en" | "ko"',
            '"en"',
            t(
              "Override built-in labels for this component only. Messages and titles come from your app.",
              "현재 컴포넌트의 기본 버튼 문구만 바꿉니다. 메시지와 제목은 직접 작성하세요.",
            ),
            'lang="ko"',
          ],
          [
            "theme",
            "FeedbackTheme",
            t("Component defaults", "컴포넌트 기본값"),
            t(
              "Override individual provider colors or dimensions. Plain lengths use pixels. Unitless lineHeight is a multiplier.",
              "공통 설정에서 색과 크기 중 필요한 값만 바꿉니다. 숫자 길이는 px이며 lineHeight의 숫자는 배율입니다.",
            ),
            notice
              ? 'theme={{ surface: "#18231f", color: "white", radius: 28 }}'
              : picker
                ? 'theme={{ selection: "#eee", radius: 32 }}'
                : 'theme={{ surface: "#1b1930", color: "white", radius: 32 }}',
          ],
          [
            "motion",
            '"system" | "instant"',
            '"system"',
            t(
              "Honor reduced motion on the device or skip transitions entirely for this component.",
              "기기의 동작 줄이기 설정을 따르거나 현재 컴포넌트의 전환만 생략합니다.",
            ),
            'motion="instant"',
          ],
          [
            "spring",
            "Spring",
            t("Component preset", "컴포넌트별 설정"),
            t(
              "Tune entry and movement. Higher damping reduces bounce. Start with small adjustments.",
              "진입과 움직임의 탄성을 조절합니다. damping을 높이면 덜 튕깁니다. 조금씩 바꾸며 확인하세요.",
            ),
            "spring={{ stiffness: 420, damping: 38 }}",
          ],
          [
            "exitSpring",
            "Spring",
            t("Component preset", "컴포넌트별 설정"),
            t(
              "Give the exit its own speed and bounce. Inline TimeWheel has no exit.",
              "닫기 전환의 속도와 탄성을 따로 정합니다. 단독 TimeWheel에는 닫기 전환이 없습니다.",
            ),
            "exitSpring={{ stiffness: 540, damping: 42 }}",
          ],
          [
            "className",
            "string",
            optional,
            t(
              "Attach an existing CSS class to the rendered surface.",
              "표시되는 요소에 기존 CSS 클래스를 연결합니다.",
            ),
            'className="my-surface"',
          ],
          [
            "style",
            "CSSProperties",
            optional,
            t(
              "Fine-tune inline CSS when a theme key does not cover your design. Preserve the animated transform and opacity.",
              "theme로 조절하기 어려운 세부 값에 인라인 스타일을 적용합니다. 애니메이션에 쓰는 transform과 opacity는 유지하세요.",
            ),
            'style={{ letterSpacing: "-0.01em" }}',
          ],
        ]}
      />
    </>
  );
}
