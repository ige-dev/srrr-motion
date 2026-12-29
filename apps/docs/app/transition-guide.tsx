import { Options } from "./options";
import Link from "./doc-link";
import { Drawer, Modal, MotionFrame, FrameClose, ScrollArea } from "srrr-motion";
import { href, translate, type Language } from "./language";
import { Table } from "./api-table";
import { Code } from "./code";
import { HeroDemo, EffectsDemo } from "./effect-demos";
import { KeyboardTools } from "./keyboard-tools";
import { KeyboardDemo } from "./keyboard-demo";
import { transitionSamples } from "./transition-samples";

function DeliveryFields({ lang }: { lang: Language }) {
  const t = translate(lang);
  return (
    <div className="delivery-form">
      <label>
        {t("Recipient", "받는 분")}
        <input autoComplete="off" />
      </label>
      <label>
        {t("Email", "이메일")}
        <input type="email" autoComplete="off" />
      </label>
      <label>
        {t("Phone", "연락처")}
        <input type="tel" autoComplete="off" />
      </label>
      <label>
        {t("Postal code", "우편번호")}
        <input inputMode="numeric" autoComplete="off" />
      </label>
      <label>
        {t("Street", "도로명 주소")}
        <input autoComplete="off" />
      </label>
      <label>
        {t("Apartment", "상세 주소")}
        <input autoComplete="off" />
      </label>
      <label>
        {t("Instructions", "배송 요청 사항")}
        <textarea rows={3} />
      </label>
    </div>
  );
}

function Forms({ lang }: { lang: Language }) {
  const t = translate(lang);
  const close = <FrameClose className="primary">{t("Done", "완료")}</FrameClose>;
  const controls = (
    <div className="delivery-controls">
      <KeyboardTools lang={lang} />
      {close}
    </div>
  );
  const shared = {
    triggerProps: { className: "secondary" },
    header: <strong>{t("Delivery details", "배송지 정보")}</strong>,
    footer: controls,
    classNames: { header: "delivery-heading", footer: "delivery-actions" },
    theme: { surface: "var(--bg)", color: "var(--text)" },
    children: <DeliveryFields lang={lang} />,
  };
  return (
    <div className="demo-row">
      <Modal {...shared} label={t("Delivery modal", "배송지 모달")} trigger="Modal" />
      <Drawer
        {...shared}
        label={t("Delivery drawer", "배송지 드로어")}
        trigger="Drawer"
        handle={false}
      />
      <MotionFrame
        label={t("Custom delivery form", "커스텀 배송지 폼")}
        trigger="MotionFrame"
        triggerProps={shared.triggerProps}
        from={{ y: 30, scale: 0.94 }}
        className="keyboard-form-surface"
        theme={{
          ...shared.theme,
          width: "min(360px, calc(100vw - 42px))",
          padding: "14px 16px",
          radius: 18,
        }}
      >
        <ScrollArea label={t("Delivery details", "배송지 정보")} style={{ minHeight: 100 }}>
          <DeliveryFields lang={lang} />
        </ScrollArea>
        {controls}
      </MotionFrame>
    </div>
  );
}

export function TransitionGuide({
  topic,
  lang,
}: {
  topic: "keyboard" | "hero" | "fade-zoom";
  lang: Language;
}) {
  const t = translate(lang);
  const samples = transitionSamples(lang);
  const head = [t("Option", "옵션"), t("Default", "기본값"), t("What it does", "동작")];
  if (topic === "keyboard")
    return (
      <>
        <KeyboardDemo lang={lang}>
          <Forms lang={lang} />
        </KeyboardDemo>
        <h2>{t("Choose a keyboard policy", "키보드가 올라올 때 높이 정하기")}</h2>
        <p>
          {t(
            "Start with auto. All modes except none fit the visible screen and reveal focused fields. A temporary fit does not request a snap change.",
            "처음에는 auto를 사용하세요. none을 제외한 모든 모드가 보이는 영역에 맞춰 입력칸을 노출합니다. 입력 중 임시로 바뀐 높이는 스냅 변경을 요청하지 않습니다.",
          )}
        </p>
        <Options
          head={[
            "keyboardBehavior",
            t("Use for", "추천 상황"),
            t("What changes", "화면 변화"),
          ]}
          rows={[
            [
              "auto",
              t("Default · Replies", "기본값 · 댓글"),
              t(
                "Keep the sheet’s resting height where it fits. Cap tall panels at the top of the available window.",
                "기존 시트 높이를 최대한 유지해 위로 올립니다. 큰 패널은 남은 화면 높이까지만 표시합니다.",
              ),
              'keyboardBehavior="auto"',
            ],
            [
              "expand",
              t("Long threads", "긴 대화"),
              t(
                "Fill the available height of a bottom sheet while typing. The selected stop stays unchanged.",
                "입력하는 동안 바텀시트가 남은 공간을 채웁니다. 선택한 스냅 위치는 그대로입니다.",
              ),
              'keyboardBehavior="expand"',
            ],
            [
              "resize",
              t("Partial sheets", "일부만 펼친 시트"),
              t(
                "Recalculate snap heights as fractions of the remaining screen. Keep room for the editor and fixed slots.",
                "남은 화면을 기준으로 스냅 비율을 다시 계산합니다. 입력칸과 고정 영역에 필요한 최소 높이는 확보합니다.",
              ),
              'keyboardBehavior="resize"',
            ],
            [
              "none",
              t("Manual positioning", "앱이 직접 제어"),
              t(
                "Skip viewport fitting and automatic field scrolling. The browser still controls its own viewport.",
                "가용 높이 계산과 입력칸 자동 스크롤을 끕니다. 브라우저 자체의 화면 크기 조절은 유지됩니다.",
              ),
              'keyboardBehavior="none"',
            ],
          ]}
        />
        <h2>{t("When should typing start?", "입력을 언제 시작할까요?")}</h2>
        <p>
          {t(
            'By default, a form opens with focus on the dialog. Tap a field or press Tab to move into the form. A search panel can request the first editable field with initialFocus="input". The browser decides when it can display a keyboard.',
            '기본적으로 폼을 열면 창에 먼저 포커스를 둡니다. 입력칸을 누르거나 Tab 키로 이동하세요. 검색창처럼 바로 입력받으려면 initialFocus="input"으로 첫 입력칸에 포커스를 요청할 수 있습니다. 실제 키보드를 띄울지는 브라우저가 결정합니다.',
          )}
        </p>
        <p>
          {t(
            "In a custom MotionFrame, place long forms inside a ScrollArea with a bounded height. Keep the action buttons outside that area. Allow the whole panel to scroll in very short windows.",
            "직접 만든 MotionFrame에서는 긴 폼을 높이가 제한된 ScrollArea에 넣고 조작 버튼은 그 아래에 두세요. 화면 높이가 아주 짧을 때는 패널 전체를 스크롤할 수 있게 하세요.",
          )}
        </p>
        <h2>{t("Try the last field", "마지막 입력칸으로 이동해 보기")}</h2>
        <p>
          {t(
            "Open a panel and focus Instructions. Switch to Email while the keyboard is still visible. Try the same steps with a hardware keyboard using Tab and Shift + Tab. The example discards the form when you close it.",
            "창을 열고 배송 요청 사항을 누르세요. 키보드를 연 채로 이메일 칸으로 이동합니다. 하드웨어 키보드에서는 Tab과 Shift + Tab으로도 시도해 보세요. 창을 닫으면 예제 폼은 초기화됩니다.",
          )}
        </p>
        <p>
          <a href="#device">{t("Back to the device controls", "실기기 테스트로 돌아가기")}</a>
        </p>
        <Code name="Delivery.tsx" source={samples.keyboardForm} />
        <h2>{t("Connect over Wi-Fi", "같은 Wi-Fi에서 접속하기")}</h2>
        <p>
          {t(
            "On your computer, build the docs once. Run the second command to start the local preview. Connect your phone to the same trusted network and open the printed Keyboard address in Safari or Chrome. Use the computer’s Wi-Fi address if you have several adapters.",
            "PC에서 문서를 한 번 빌드한 뒤 두 번째 명령으로 미리보기를 시작하세요. 같은 신뢰할 수 있는 Wi-Fi에 연결한 휴대폰의 Safari나 Chrome에서 터미널에 표시된 Keyboard 주소를 여세요. 연결된 어댑터가 여러 개면 PC의 Wi-Fi 주소를 선택하세요.",
          )}
        </p>
        <Code name="Terminal" source={"npm run build\nnpm run start:lan"} />
        <p>
          {t(
            "The preview uses HTTP. Some secure-context APIs may be unavailable. Use sample data only. Press Ctrl+C in the terminal to stop sharing.",
            "로컬 미리보기는 HTTP로 연결되므로 일부 보안 컨텍스트 전용 기능은 제한될 수 있습니다. 테스트용 값만 입력하세요. 터미널에서 Ctrl+C를 누르면 공유가 끝납니다.",
          )}
        </p>
        <h2>{t("Check the result on your phone", "휴대폰에서 동작 확인하기")}</h2>
        <Table
          head={[
            t("Try this", "확인할 동작"),
            t("Expected result", "기대하는 결과"),
            t("What to check", "구현 팁"),
          ]}
          rows={[
            [
              t("Reply while reading", "댓글 읽다가 답장하기"),
              t(
                "The input stays above the keyboard. Earlier messages stay in place unless you were already at the end.",
                "입력창이 키보드 위로 올라옵니다. 마지막 댓글을 보고 있었다면 끝을 따라가고, 중간을 읽던 중이라면 읽던 위치를 유지합니다.",
              ),
              t(
                "Put the input in footer. Keep the same input and React key as the window resizes.",
                "입력창은 footer에 두고, 높이가 바뀔 때도 같은 입력 요소와 React key를 유지하세요.",
              ),
            ],
            [
              t("Send a reply in Korean", "한글 댓글 보내기"),
              t(
                "Type a Korean word and tap the arrow without adding a space. Try again with the keyboard’s Send key. Each reply should appear once with its final syllable intact.",
                "‘한글’을 입력하고 공백 없이 화살표를 누르세요. 이번에는 자판의 보내기 키로 시도하세요. 각각 마지막 글자까지 한 번씩만 올라와야 합니다.",
              ),
              t(
                "Use form submission for the keyboard action. If the keyboard is still composing, wait for compositionend. Pressing Enter to confirm a character alone should keep the draft.",
                "자판 전송은 폼의 submit에서 처리하세요. 글자 조합 중에 전송 요청이 오면 compositionend까지 기다립니다. 글자를 확정하기만 한 경우에는 초안을 유지하세요.",
              ),
            ],
            [
              t("Rotate while typing", "입력 중 가로로 돌리기"),
              t(
                "In a short window, the header and footer can scroll with the body. A tall text area scrolls internally while you type, then returns to its original height.",
                "공간이 좁으면 헤더와 하단도 본문과 함께 스크롤됩니다. 긴 입력칸은 입력 중 내부에서 스크롤되고 공간이 생기면 원래 높이로 돌아옵니다.",
              ),
              t(
                "Let the form shrink. For a custom flex layout, start with min-height: 0 and overflow-y: auto.",
                "폼의 높이가 줄어들 수 있어야 합니다. 직접 만든 flex 레이아웃에는 min-height: 0과 overflow-y: auto를 적용해 보세요.",
              ),
            ],
            [
              t("Close the keyboard", "키보드만 닫기"),
              t(
                "The panel returns to its selected height and keeps the draft.",
                "시트가 선택한 높이로 돌아가고 작성 중인 내용은 남습니다.",
              ),
              t(
                "Remove any second keyboard offset or bottom padding added by the app.",
                "앱이 키보드 높이만큼 아래쪽 여백이나 이동 거리를 한 번 더 더하고 있는지 확인하세요.",
              ),
            ],
          ]}
        />
        <p>
          {t(
            "Built-in panels default to text fields of at least 16 CSS pixels on touch screens. Your own CSS takes precedence. If you use useMotionFrame, choose a readable font size yourself and keep page zoom available.",
            "터치 화면에서는 기본 패널의 입력 글자가 16px 이상으로 표시됩니다. 앱에서 지정한 CSS가 우선합니다. useMotionFrame을 쓴다면 읽기 편한 글자 크기를 직접 지정하고 페이지 확대를 허용하세요.",
          )}
        </p>
        <p>
          {t(
            "While a modal is open, the page and its scrolling containers keep their reading position. After an edit, a new tap, keystroke or scroll gesture immediately returns control to you. Page shift should read 0 px if the page layout has stayed the same.",
            "패널이 열리면 배경 페이지와 바깥 스크롤 영역의 위치를 기억합니다. 입력 후 닫을 때 페이지 구성이 같으면 배경 이동량은 0px입니다. 화면을 다시 터치하거나 스크롤, 키 입력을 시작하면 위치 보정이 끝납니다.",
          )}
        </p>
        <h2>{t("What the browser reports", "브라우저가 알려 주는 범위")}</h2>
        <p>
          {t(
            "Some browsers report the keyboard size only after it slides in. On the first tap the panel waits for that measurement. Try hiding the keyboard and tapping again. For the same window size, the panel can start moving with a recently measured text keyboard. A new measurement always takes priority. Keyboard navigation and reduced motion skip this early movement.",
            "일부 브라우저는 키보드가 다 올라온 뒤에야 높이를 알려 줍니다. 첫 탭에서는 이 값을 기다립니다. 키보드를 내린 뒤 같은 화면에서 다시 입력칸을 눌러 보세요. 직전에 측정한 글자 키보드 높이로 먼저 움직이다가 새 값이 오면 바로 맞춥니다. Tab으로 이동하거나 동작 줄이기를 켜면 미리 움직이지 않습니다.",
          )}
        </p>
        <p>
          {t(
            "Frame, BottomSheet, Drawer and Modal follow the visible part of the page. MotionFrame and useMotionFrame adjust their native dialog while editing. A container stays inside its positioned parent. Give custom content a scrollable area and avoid a fixed minimum height larger than the screen.",
            "Frame, BottomSheet, Drawer, Modal은 실제로 보이는 화면에 맞춥니다. MotionFrame과 useMotionFrame은 편집 중 대화상자 위치를 보정합니다. container는 부모 범위 안에 머무릅니다. 직접 만든 본문은 스크롤을 허용하고 화면을 넘는 고정 최소 높이는 피하세요.",
          )}
        </p>
        <p>
          {t(
            "The library reads VisualViewport, window resize events and keyboard geometry when available. It leaves page zoom and the global keyboard policy alone. If a browser reports neither a changed viewport nor a keyboard rectangle, a floating or split keyboard cannot be located reliably.",
            "VisualViewport, 창 크기 변경 이벤트와 사용 가능한 키보드 영역 정보를 읽습니다. 페이지 확대와 전역 키보드 설정은 바꾸지 않습니다. 브라우저가 화면 변화와 키보드 위치를 모두 알리지 않으면 분리형·플로팅 키보드의 정확한 위치를 알 수 없습니다.",
          )}
        </p>
        <Code name="layout.ts" source={samples.keyboardMath} />
        <p>
          {t(
            "If your app lets the keyboard cover the page, pass its rectangle and screenWidth from window.screen.width. For a keyboard spanning the screen, the helper can use its measured height when the reported top is too high. A narrower floating keyboard keeps its own position. The built-in panels handle these readings automatically.",
            "키보드가 페이지를 덮도록 설정했다면 키보드 영역과 함께 screenWidth에 window.screen.width를 넘기세요. 화면 폭을 채우는 키보드의 시작점이 너무 높게 보고되면 측정된 높이를 기준으로 맞춥니다. 폭이 좁은 플로팅 키보드는 원래 좌표를 사용합니다. 기본 패널에는 이 처리가 자동으로 적용됩니다.",
          )}
        </p>
        <p>
          {t(
            "Read window.scrollY and window.visualViewport together. Here pageTop is 624 px and the page has scrolled 600 px, confirming a 24 px pan. The visible area ends at 544 px. Use the returned height of 520 px directly. Subtracting the keyboard again would leave a gap.",
            "window.scrollY와 window.visualViewport를 같은 시점에 읽으세요. 예제에서는 pageTop 624px에서 페이지 스크롤 600px을 빼면 실제 이동량이 24px입니다. 위에서 24px부터 544px까지 보이므로 반환된 높이 520px을 그대로 쓰세요. 키보드 높이를 또 빼면 빈 공간이 생깁니다.",
          )}
        </p>
        <p>
          <a href="https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport">
            VisualViewport
          </a>{" "}
          ·{" "}
          <a href="https://developer.mozilla.org/en-US/docs/Web/API/VirtualKeyboard/boundingRect">
            VirtualKeyboard.boundingRect
          </a>{" "}
          · <Link href={href(lang, "snap-points")}>{t("Snap points", "스냅 포인트")}</Link>
        </p>
      </>
    );

  const hero = topic === "hero";
  return (
    <>
      {hero ? (
        <>
          <HeroDemo lang={lang} />
          <h2>{t("Connect two elements", "두 요소 연결하기")}</h2>
          <p>
            {t(
              "Keep the small item in layout. Attach sourceRef to its visual content, then render the larger target while hero.present is true. Use a wrapper for any transform you already have.",
              "작은 요소가 차지하는 공간을 유지하세요. 작은 그림에는 sourceRef를 연결하고 hero.present가 참인 동안 큰 요소를 렌더링하세요. 기존 transform은 바깥 요소에 적용합니다.",
            )}
          </p>
          <Code name="Gallery.tsx" source={samples.hero} />
          <h2>{t("How the transition works", "크기와 위치를 맞추는 원리")}</h2>
          <p>
            {t(
              "The hook measures both rectangles, moves the destination to the source, then animates it back to its own layout. No copies or duplicate IDs are created. If the source is missing or has no size, the target fades. Keep both boxes in the same unscaled coordinate space and outside clipping ancestors.",
              "두 요소의 위치를 재고 도착 요소를 출발점에 맞춘 뒤 제자리까지 움직입니다. 요소와 ID를 복제하지 않습니다. 출발 요소가 없거나 크기가 0이면 페이드로 전환합니다. 두 요소를 확대·축소되지 않은 동일한 좌표계에 놓고 부모의 잘림 설정을 확인하세요.",
            )}
          </p>
        </>
      ) : (
        <>
          <EffectsDemo lang={lang} />
          <h2>{t("Pick the right effect", "효과 선택하기")}</h2>
          <Options
            head={[t("Hook", "훅"), t("Default", "기본 설정"), t("Use for", "사용 예")]}
            rows={[
              [
                "useFade",
                "fromOpacity = 0",
                t(
                  "Hints and captions. Only opacity changes.",
                  "도움말과 사진 설명에 어울립니다. 투명도만 바뀝니다.",
                ),
                "const note = useFade(visible, { fromOpacity: 0.2 })",
              ],
              [
                "useFadeUp",
                "distance = 20",
                t(
                  "Move up from 20 CSS pixels below. A negative value starts above the destination.",
                  "아래에서 20px 올라옵니다. 음수이면 위에서 출발합니다.",
                ),
                "const note = useFadeUp(visible, { distance: 28 })",
              ],
              [
                "useZoomUpDown",
                "fromScale = 0.92",
                t(
                  "Scale to 1. Use a positive value above 1 to shrink into place.",
                  "크기 1로 돌아옵니다. 시작 크기가 1보다 크면 줄어들면서 나타납니다.",
                ),
                "const note = useZoomUpDown(visible, { fromScale: 0.86 })",
              ],
              [
                "useZoom",
                "fromScale = 0.92",
                t(
                  "An alias of useZoomUpDown. Start larger than 1 to shrink into view.",
                  "useZoomUpDown과 같은 훅입니다. 1보다 크게 시작하면 크기가 줄어들며 나타납니다.",
                ),
                "const note = useZoom(visible, { fromScale: 1.08 })",
              ],
            ]}
          />
          <p>
            {t(
              "fromOpacity sets the start of an entrance, from 0 to 1. On exit the element fades from its current opacity all the way to zero. Try 0.8, then reverse before the animation ends. useZoom is a short name for useZoomUpDown.",
              "fromOpacity는 처음 나타날 때의 불투명도입니다. 0부터 1 사이로 정하세요. 숨길 때는 현재 불투명도에서 0까지 내려갑니다. 0.8로 설정한 뒤 퇴장 도중 다시 표시해 보세요. useZoom은 useZoomUpDown을 짧게 부르는 이름입니다.",
            )}
          </p>
        </>
      )}
      <h2>{t("Connect the returned values", "반환값 연결하기")}</h2>
      <Options
        head={[t("Control", "반환값"), t("Usage", "사용법")]}
        rows={[
          ...(hero
            ? [
                [
                  "sourceRef",
                  t(
                    "Attach to a thumbnail that stays mounted during the return.",
                    "돌아오는 동안 화면에 남아 있는 썸네일에 연결합니다.",
                  ),
                  '<img ref={hero.sourceRef} src="/cover.jpg" alt="" />',
                ],
                [
                  "targetRef",
                  t(
                    "Attach to the destination element. Keep it mounted until present becomes false.",
                    "도착 요소에 연결하고 present가 false가 될 때까지 유지하세요.",
                  ),
                  '<img ref={hero.targetRef} src="/cover.jpg" alt="" />',
                ],
              ]
            : [
                [
                  "ref",
                  t(
                    "Connect the animated element. Put other transforms on a wrapper.",
                    "움직일 요소에 연결하세요. 추가 변환은 바깥 요소에 지정합니다.",
                  ),
                  "<div ref={note.ref}>{message}</div>",
                ],
              ]),
          [
            "present",
            t(
              "Render while entering, visible or exiting. Using the original boolean here can cut off the closing frames.",
              "진입, 표시, 퇴장 중에는 요소를 유지합니다. 이 위치에 열림 상태를 직접 사용하면 닫기 효과가 끊길 수 있습니다.",
            ),
            hero
              ? "{hero.present && <div ref={hero.targetRef}>{details}</div>}"
              : "{note.present && <div ref={note.ref}>{message}</div>}",
          ],
          [
            "progress",
            t(
              "Read the MotionValue to drive another effect without re-rendering React on every frame.",
              "매 프레임 React를 다시 렌더링하지 않고 다른 효과에 연결할 진행률을 읽습니다.",
            ),
            hero ? "hero.progress.get()" : "note.progress.get()",
          ],
        ]}
      />
      <h2>{t("Options and lifecycle", "옵션과 동작 순서")}</h2>
      <p>
        {t(
          "Call the hook at the top of a Client Component. Pass a boolean and an optional settings object. Read progress as a MotionValue and use present for conditional rendering so the exit can finish.",
          "클라이언트 컴포넌트 최상단에서 훅을 호출하세요. 첫 인자로 보일지 여부를, 두 번째 인자로 설정을 넘깁니다. progress는 MotionValue이며 present로 조건부 렌더링해야 퇴장 효과를 끝까지 볼 수 있습니다.",
        )}
      </p>
      <Options
        head={head}
        rows={[
          ...(hero
            ? [
                [
                  "hideSource",
                  "true",
                  t(
                    "Hide the thumbnail under the expanded view and blend it back near the end of the return. Attach this ref to the image inside the button.",
                    "이미지가 펼쳐지면 썸네일을 숨기고, 돌아오는 마지막 구간에 두 이미지를 부드럽게 겹칩니다. 버튼 안쪽 그림에 ref를 연결하세요.",
                  ),
                  "hideSource: false",
                ],
              ]
            : [
                [
                  "fromOpacity",
                  "0",
                  t(
                    "Start with any opacity from 0 to 1 on entry. The exit still ends at zero.",
                    "등장 시 처음 불투명도를 0~1로 지정합니다. 퇴장 시에는 0까지 사라집니다.",
                  ),
                  "fromOpacity: 0.15",
                ],
                [
                  "distance",
                  "20 px",
                  t(
                    "Only for useFadeUp. Use a negative distance to enter from above.",
                    "useFadeUp 전용입니다. 음수는 위쪽에서 출발합니다.",
                  ),
                  "distance: -16",
                ],
                [
                  "fromScale",
                  "0.92",
                  t(
                    "Only for useZoom and useZoomUpDown. Use a positive scale. 0.8 starts at 80% of the final size.",
                    "useZoom과 useZoomUpDown 전용입니다. 양수를 넣으세요. 0.8은 최종 크기의 80%에서 시작합니다.",
                  ),
                  "fromScale: 0.8",
                ],
              ]),
          [
            "initial",
            "true",
            t(
              "Set false to display content already visible on the server without replaying entry during hydration.",
              "처음부터 서버에 보이는 콘텐츠는 false로 지정하면 하이드레이션 시 등장 효과를 재생하지 않습니다.",
            ),
            "initial: false",
          ],
          [
            "spring · exitSpring",
            "380 / 36 / 1",
            t(
              "Stiffness, damping and mass. The exit inherits spring unless overridden. Toggle during motion to reverse it.",
              "강성, 감쇠, 질량입니다. 퇴장은 기본적으로 spring을 따릅니다. 도중에 상태를 바꾸면 움직임이 반전됩니다.",
            ),
            "spring: { stiffness: 420, damping: 38 },\nexitSpring: { stiffness: 540, damping: 44 }",
          ],
          [
            "motion",
            "system",
            t(
              "Respects reduced motion. Use instant for an immediate transition regardless of preference.",
              "시스템의 동작 줄이기를 따릅니다. instant로 설정하면 항상 즉시 전환합니다.",
            ),
            'motion: "instant"',
          ],
          [
            "onUpdate · onRest",
            "—",
            t(
              "Receive the progress as a number. A replaced spring does not report a stale completion.",
              "진행률을 숫자로 받습니다. 도중에 교체된 스프링은 완료를 알리지 않습니다.",
            ),
            "onUpdate: (n) => { latest.current = n },\nonRest: (n) => setVisibleAmount(n)",
          ],
        ]}
      />
      <h2>{t("Compute the same styles without React", "React 없이 같은 스타일 계산하기")}</h2>
      <p>
        {t(
          "These pure functions run on the server. Pass both boxes in CSS pixels and sample them with a progress value from 0 to 1.",
          "서버에서도 사용할 수 있는 순수 함수입니다. 좌표와 크기는 CSS 픽셀로, 진행률은 0부터 1까지 입력하세요.",
        )}
      </p>
      <Code name="frames.ts" source={samples.transitionMath} />
      <p>
        <Link href={href(lang, hero ? "fade-zoom" : "hero")}>
          {hero ? t("Fade and zoom", "페이드와 줌") : "useHero"}
        </Link>{" "}
        · <Link href={href(lang, "core-api") + "#effects"}>srrr-motion/core</Link>
      </p>
    </>
  );
}
