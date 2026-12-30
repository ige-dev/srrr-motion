# [<img src="https://cdn.jsdelivr.net/npm/srrr-motion@0.7.1/brand/srrr-npm.svg" width="200" height="60" alt="srrr-motion">](https://srrr-motion.vercel.app/ko)

[공식 문서](https://srrr-motion.vercel.app/ko) · [플레이그라운드](https://srrr-motion.vercel.app/ko/playground) · [API 레퍼런스](https://srrr-motion.vercel.app/ko/api) · [English](https://github.com/ige-dev/srrr-motion/blob/main/README.md) · [이슈](https://github.com/ige-dev/srrr-motion/issues)

**srrr-motion**은 iOS와 Android에서 익숙한 동작을 웹에서 구현하는 React 라이브러리입니다. 바텀시트를 끌어 올리거나 목록을 옆으로 밀어 메뉴를 열 수 있습니다. 같은 스프링과 제스처를 직접 만든 UI에도 적용할 수 있습니다.

[![바텀시트로 일정을 펼치고, 스와이프로 메뉴를 열고, 시간에 따른 스프링 위치를 확인하는 예시](https://raw.githubusercontent.com/ige-dev/srrr-motion/main/assets/interactions.png)](https://srrr-motion.vercel.app/ko/playground)

**설치 전에 직접 체험해 보세요.** [플레이그라운드](https://srrr-motion.vercel.app/ko/playground)에서 바텀시트를 끌었다가 놓아 보세요. **Damping** 값을 바꾸면 손을 뗀 뒤의 움직임이 달라집니다. **코드**를 누르면 설정이 반영된 TSX를 확인하고 복사할 수 있습니다.

[공식 문서](https://srrr-motion.vercel.app/ko)에서 단계별 사용법과 [실전 예제](https://srrr-motion.vercel.app/ko/examples)를 확인하세요. [스타일 스튜디오](https://srrr-motion.vercel.app/ko/styling)에서는 색상과 모서리, 손잡이를 바꿔 볼 수 있습니다.

## 설치하기

```sh
npm i srrr-motion
```

React와 React DOM은 18.3.1 또는 19.x의 같은 버전으로 맞추세요. 기본 npm 설정에서는 Motion도 함께 설치됩니다. 피어 의존성 자동 설치를 껐다면 `motion`을 별도로 설치하세요. 지원 범위는 12.23 이상 16 미만입니다. 단독 컴포넌트는 별도 CSS import나 프로바이더 설정 없이 동작합니다.

**로컬 빌드를 시험할 때는** 앱의 `package.json` 옆에 `srrr-motion.tgz`를 놓고 `npm i ./srrr-motion.tgz`를 실행하세요. 두 방식 모두 import 경로는 같습니다.

## 첫 바텀시트 만들기

Next.js의 `app/page.tsx`에 아래 코드를 붙여 넣으세요. 일반 React 프로젝트에서도 그대로 컴포넌트로 쓸 수 있습니다.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Trip() {
  return (
    <BottomSheet
      label="당일 여행"
      trigger="일정 보기"
      snapPoints={[0.4, 0.9]}
      handleLabel="시트 높이"
      footer={<FrameClose>완료</FrameClose>}
    >
      <h2>서울</h2>
      <p>09:00 · 성수에서 커피 한 잔</p>
      <p>11:00 · 서울숲 산책</p>
    </BottomSheet>
  );
}
```

**일정 보기**를 누르면 시트가 화면 높이의 40%까지 올라옵니다. 손잡이를 위로 끌거나 손잡이에 포커스를 두고 ↑ 키를 누르면 90%까지 펼쳐집니다. **완료**를 누르면 시트가 닫히고 포커스가 처음 누른 버튼으로 돌아옵니다.

Next.js App Router에서는 이 페이지를 서버 컴포넌트로 유지할 수 있습니다. 제스처, 스크롤, 포커스는 라이브러리 내부의 클라이언트 컴포넌트가 처리합니다. 직접 상태나 이벤트, 훅을 다루는 컴포넌트에만 `"use client"`를 붙이세요.

## 어디에서 가져오나요?

| 가져올 경로          | 용도                                       | Next.js에서 사용하는 곳                                   |
| -------------------- | ------------------------------------------ | --------------------------------------------------------- |
| `srrr-motion`        | 패널, 버튼, 스크롤 영역 등 완성된 컴포넌트 | 직렬화할 수 있는 속성으로 서버 컴포넌트에서 렌더링합니다. |
| `srrr-motion/motion` | 직접 제어하는 스프링, 제스처, 전환 효과    | 클라이언트 컴포넌트에서 훅을 호출합니다.                  |
| `srrr-motion/core`   | DOM을 사용하지 않는 값, 곡선, 영역 계산    | 서버와 브라우저 양쪽에서 계산할 수 있습니다.              |

## 용도별로 고르기

| 만들고 싶은 화면                                    | 사용할 기능                                      |
| --------------------------------------------------- | ------------------------------------------------ |
| 아래에서 올라오는 시트, 확인 창, 옆에서 나오는 메뉴 | `BottomSheet`, `Modal`, `Drawer`, `Frame`        |
| 화면 키보드 위에 고정되는 댓글 입력창               | `footer`, `keyboardBehavior`                     |
| 썸네일이 상세 화면으로 펼쳐지는 전환                | `useHero`                                        |
| 안내 문구와 알림의 등장·퇴장                        | `useFade`, `useFadeUp`, `useZoomUpDown`          |
| 밀어서 보관하는 메일함, 순서를 바꾸는 재생 목록     | `SwipeActions`, `ReorderList`, `PullToRefresh`   |
| 선택 탭이나 스크롤 목록                             | `SegmentedControl`, `ScrollArea`                 |
| 배치와 움직임을 직접 설계한 모달                    | `MotionFrame`, `useMotionFrame`                  |
| 카드 슬라이더, 손을 떼도 관성으로 움직이는 화면     | `useSnapMotion`, `usePanMotion`                  |
| 직접 그리는 애니메이션이나 서버에서의 계산          | `createSpring`, `createInertia`, `releaseTarget` |

## 피드백과 시간 선택

**아래 기능은 0.7.0부터 사용할 수 있습니다.** 이전 버전을 사용 중이라면 [로컬 패키지 설치 방법](https://srrr-motion.vercel.app/ko/installation#local)을 확인하세요. 서버 컴포넌트에서는 `trigger`에 버튼 문구를 지정하세요. 여러 화면에서 훅으로 호출할 때는 공통 레이아웃에 [`SrrrMotionProvider`](https://srrr-motion.vercel.app/ko/srrr-motion-provider)를 한 번 배치하세요. 컴포넌트 이름을 누르면 동작과 코드를 확인할 수 있습니다.

| 원하는 동작 | 컴포넌트 | 훅 |
| --- | --- | --- |
| 상단에 문구만 표시하는 알림 | [`Toast`](https://srrr-motion.vercel.app/ko/toast) | `useToast` |
| 되돌리기 버튼이 있는 하단 알림 | [`Snackbar`](https://srrr-motion.vercel.app/ko/snackbar) | `useSnackbar` |
| 하단 확인 카드, 재시도, 성공 체크 표시 | [`Confirm`](https://srrr-motion.vercel.app/ko/confirm) | `useConfirm` |
| 입력값과 시간 선택, 폼 검증 | [`Dialog`](https://srrr-motion.vercel.app/ko/dialog) | `useDialog` |
| 시트 또는 본문에서 시간 선택 | [`TimePicker`](https://srrr-motion.vercel.app/ko/time-picker) · `TimeWheel` | `useTimePicker` |

토스트에 아이콘을 넣으면 첫 줄의 글자와 나란히 정렬됩니다. 긴 알림은 자동으로 줄이 바뀌며 스크롤바는 보이지 않습니다. 토스트나 스낵바에 문구가 다 들어가지 않으면 본문을 밀어 나머지를 읽을 수 있습니다. 직접 닫을 때까지 유지하려면 `duration: 0`을 지정하세요.

아래 예제는 시간을 선택한 뒤 확인을 누르면 이 브라우저에 저장합니다. 취소하면 기존 시각이 유지됩니다. 저장 후에는 되돌리기로 복원할 수 있습니다. 기기 알람을 등록하거나 서버로 전송하지 않습니다.

```tsx
"use client";

import { SrrrMotionProvider, useFeedback } from "srrr-motion";

function Reminder() {
  const { pickTime, confirm, snackbar } = useFeedback();

  async function edit() {
    const time = await pickTime({ defaultValue: "08:30" });
    if (!time) return;

    const previous = localStorage.getItem("reminder");
    const saved = await confirm({
      title: "이 시간을 저장할까요?",
      description: time,
      onConfirm: () => localStorage.setItem("reminder", time),
      successMessage: "저장했어요",
    });
    if (!saved) return;

    snackbar("알림 시각을 저장했어요", {
      duration: 6000,
      action: {
        label: "되돌리기",
        onClick() {
          if (localStorage.getItem("reminder") !== time) return;
          if (previous === null) localStorage.removeItem("reminder");
          else localStorage.setItem("reminder", previous);
        },
      },
    });
  }

  return <button onClick={edit}>알림 시간 설정</button>;
}

export default function App() {
  return (
    <SrrrMotionProvider
      lang="ko"
      sound={{ volume: 0.28 }}
      haptics
      theme={{ fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 }}
      themes={{
        confirm: { accent: "#20784e", radius: 32, successSize: 86 },
        snackbar: { surface: "#18231f", color: "white", radius: 28 },
      }}
    >
      <Reminder />
    </SrrrMotionProvider>
  );
}
```

기본 시간 휠은 `00:00`부터 `23:59`까지 1분 단위로 선택합니다. `hourCycle={12}`를 넘기면 오전/오후가 나타납니다. `Dialog`에 `time`을 지정하면 같은 휠이 추가됩니다. 두 방식 모두 `form?.get("time")`으로 24시간제 `HH:mm`을 받습니다. 선택 행의 기본 배경색은 `#eee`이며 `theme.selection`으로 바꿀 수 있습니다.

`pickTime()`은 완료하면 `HH:mm` 문자열을, 취소하면 `null`을 반환합니다. 본문에 표시한 `TimeWheel`은 선택 즉시 값을 적용합니다.

`Confirm`은 기본으로 하단에 떠 있는 카드입니다. 체크를 누르면 저장을 시작하고, `onConfirm`이 `false`를 반환하거나 오류가 발생하면 다시 시도할 수 있습니다. 배경 조작을 막으려면 `placement="center"` 또는 `placement="bottom"`을 지정하세요.

공통 설정은 `theme`, 한 종류에만 적용할 값은 `themes.confirm`이나 `themes.snackbar`에 넣으세요. 개별 호출에 `theme`를 넣으면 지정한 키만 다시 바뀝니다. 예를 들어 위 설정에서 `snackbar("알림 시각을 저장했어요", { theme: { radius: 18 } })`을 호출하면 진한 배경과 흰 글씨를 유지하고 모서리만 18px로 바뀝니다.

[프로바이더 설정과 기본값](https://srrr-motion.vercel.app/ko/srrr-motion-provider#options) · [훅 결과와 취소 처리](https://srrr-motion.vercel.app/ko/srrr-motion-provider#calls) · [테마 속성별 예제](https://srrr-motion.vercel.app/ko/srrr-motion-provider#theme)

`Toast`, `Snackbar`, `Confirm`에 `status="success"` 또는 `status="error"`를 지정할 때만 효과음이 납니다. 토스트는 기본 아이콘 없이 표시됩니다. 상태를 생략하거나 `info`, `loading`을 쓰면 조용히 표시됩니다. 확인 질문, 폼 제출, 새로고침도 무음입니다. `sound={false}`로 효과음을, `haptics={false}`로 오류 진동을 따로 끌 수 있습니다. iOS Safari는 웹 진동 API를 지원하지 않습니다. 표시 순서, 폼 반환값, 시간 제한과 테마 설정은 [피드백 가이드](https://github.com/ige-dev/srrr-motion/blob/main/packages/frame/GUIDE.ko.md)를 참고하세요.

## 모양과 움직임 바꾸기

공통 디자인은 `theme`부터 설정하세요. `headerPadding`, `bodyPadding`, `footerPadding`으로 영역별 여백을 조절합니다. 바텀시트 손잡이의 기본색은 `#ccc`입니다. 색은 `theme.handleColor`로, 크기는 `handleLength`와 `handleThickness`로 변경하세요. `styles`와 `classNames`는 추가 스타일이 필요할 때만 사용하세요.

`{...motionPresets.ios}`와 `{...motionPresets.android}` 중 하나를 시트에 적용해 보세요. iOS 설정은 손을 뗄 때의 속도로 정지 위치를 예측하고, Android 설정은 한 번에 한 단계씩 이동합니다. 두 설정 모두 웹용 프리셋이라 기기 종류와 관계없이 직접 선택할 수 있습니다.

```tsx
import { BottomSheet, FrameClose, motionPresets } from "srrr-motion";

export default function Places() {
  return (
    <BottomSheet
      {...motionPresets.ios}
      label="저장한 장소"
      trigger="저장한 장소"
      variant="floating"
      handle={{ size: 44 }}
      handleLabel="저장한 장소 닫기"
      theme={{ radius: 28, surface: "#fff", color: "#18231e" }}
    >
      <h2>서울숲 산책</h2>
      <FrameClose>닫기</FrameClose>
    </BottomSheet>
  );
}
```

- `handle={false}`는 손잡이와 여백을 함께 없앱니다. `handle={{ indicator: false }}`는 막대만 숨기고 드래그 영역을 남깁니다.
- `Modal`, `BottomSheet`, `Drawer`는 기본적으로 배경을 클릭하거나 터치하면 닫힙니다. `closeOnBackdrop={false}`를 설정하면 배경을 눌러도 열린 상태를 유지하며 Esc 키로는 닫을 수 있습니다.
- 스크롤바는 중립색이고 기본 패널의 오버레이는 불투명도 40%의 검정입니다. `theme.scrollbarColor`와 `theme.backdrop`으로 각각 바꿀 수 있습니다. `MotionFrame`은 `theme.backdrop`을 생략하면 브라우저의 기본 배경을 사용합니다.
- 내용이 넘치면 SimpleBar를 불러옵니다. `scrollbar="native"`를 지정하면 브라우저 기본 스크롤바를 사용합니다. 키보드 조작과 운영체제의 동작 줄이기 설정도 지원합니다.

바텀시트와 드로어를 닫으면 패널이 움직일 때부터 배경도 함께 옅어집니다. 닫힐 때의 속도만 바꾸려면 `exitSpring={{ stiffness: 480, damping: 40 }}`을 지정하세요. 다음 화면으로의 이동은 닫기 애니메이션이 끝난 뒤 실행하세요.

## 링크를 누르면 닫힌 뒤 이동하기

```tsx
import { Drawer, FrameClose } from "srrr-motion";

export default function Menu() {
  return (
    <Drawer
      label="내 메뉴"
      trigger="메뉴 열기"
      side="left"
      handleLabel="메뉴 닫기"
      theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360 }}
      footer={<FrameClose>닫기</FrameClose>}
    >
      <a href="/profile">내 프로필</a>
    </Drawer>
  );
}
```

같은 탭에서 여는 일반 링크는 패널이 닫히고 포커스와 스크롤이 복원된 뒤 이동합니다. 새 탭, 다운로드, 앱에서 취소한 클릭은 그대로 둡니다. 자동 처리를 끄려면 `closeOnNavigate={false}`를 지정하세요. Next.js `Link`를 사용한다면 [페이지 이동 예제](https://srrr-motion.vercel.app/ko/drawer#links)에서 `onNavigate`와 `closeThen`을 함께 사용하는 방법을 확인하세요.

## 원하는 애니메이션 만들기

[공유 요소 전환](https://srrr-motion.vercel.app/ko/hero)과 [페이드·줌 데모](https://srrr-motion.vercel.app/ko/fade-zoom)에서 화면이 나타나고 사라지는 동작을 비교해 보세요.

`useHero`, `useFade`, `useFadeUp`, `useZoom`을 사용할 때는 `show`를 훅에 넘기고, JSX는 `effect.present`로 표시하세요. `fromOpacity`는 등장 시작값입니다. 퇴장할 때는 현재 불투명도에서 0까지 이어집니다. `useZoom`과 `useZoomUpDown`은 같은 훅입니다.

`srrr-motion/motion`의 훅을 직접 만든 화면에 연결할 수 있습니다. 아래 예제에서 **이동**을 누른 뒤 점이 멈추기 전에 **돌아오기**를 눌러 보세요. 위치를 Motion에 직접 연결하므로 매 프레임 React 상태를 갱신할 필요가 없습니다.

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function SpringDot() {
  const { value, start } = useNativeMotion(0);

  return (
    <div>
      <motion.div
        aria-hidden
        style={{ x: value, width: 20, height: 20, borderRadius: 10, background: "#288858" }}
      />
      <button onClick={() => start(120)}>이동</button>
      <button onClick={() => start(0)}>돌아오기</button>
    </div>
  );
}
```

렌더링을 직접 제어하려면 `srrr-motion/core`에서 `createSpring`을 가져오세요. `createSpring({ from: 0, to: 1 }).sample(120)`은 120ms 시점의 위치와 완료 여부를 반환합니다. 코어는 React나 브라우저 없이도 실행됩니다.

[상세 가이드](https://github.com/ige-dev/srrr-motion/blob/main/packages/frame/GUIDE.ko.md)에서 외부 상태 제어, 손잡이 교체, 키보드 정렬, 모션 시퀀스와 버전별 주의점을 확인할 수 있습니다.

## 패널 안에서 입력하기

댓글 입력창은 `footer`에 두고 메시지는 본문에 넣으세요. 기본값인 `keyboardBehavior="auto"`는 시트를 보이는 영역 안으로 올립니다. 대화를 넓게 보려면 `"expand"`, 스냅 비율을 유지하려면 `"resize"`를 사용하세요. 앱이 직접 처리할 때는 `"none"`을 지정합니다. 선택한 스냅 인덱스는 바뀌지 않습니다.

기본적으로 폼을 열면 입력칸을 누르거나 Tab 키로 이동할 때까지 기다립니다. 검색창은 `initialFocus="input"`으로 첫 입력칸에, 내용을 읽는 창은 `initialFocus="dialog"`로 창 자체에 포커스를 둘 수 있습니다. 창을 닫으면 페이지 위치를 복원하고 키보드가 늦게 내려가며 생기는 이동을 잠시 보정합니다. 다음 터치나 휠, 키 입력이 있으면 바로 보정을 멈춥니다. 직접 만든 `MotionFrame`에서는 긴 폼을 높이가 제한된 `ScrollArea`에 넣고 조작 버튼을 그 아래에 두세요.

패널은 보이는 화면과 브라우저가 제공하는 키보드 위치에 맞춰 움직입니다. 페이지의 키보드 설정은 그대로 두고, 하단 여백을 한 번 더 빼지 마세요. 직접 화면을 그린다면 `resolveKeyboardViewport`에 키보드 영역과 `screenWidth: window.screen.width`를 함께 넘겨 가로 모드의 카메라 영역까지 반영할 수 있습니다.

휴대폰에서 [키보드 데모](https://srrr-motion.vercel.app/ko/keyboard#device)를 열고 댓글 입력창이나 배송지 폼을 눌러 보세요. 패널을 닫으면 최대 배경 이동, 패널 하강, 입력칸 아래 최소 여백이 표시됩니다. **키보드 전환 기록**을 펼치면 본문과 메뉴의 실제 좌표 변화와 화면 이동 추정치를 비교할 수 있습니다. 순간적인 깜박임은 측정 사이에 생길 수 있으니 화면 녹화도 함께 확인하세요. 패널을 닫으면 열기 버튼으로 포커스가 돌아옵니다. 기본 테두리 없이 Tab과 방향키로 이동할 수 있습니다.

구현 방법은 [화면 키보드 가이드](https://srrr-motion.vercel.app/ko/keyboard)에서 확인하세요.

## 자주 겪는 문제

| 증상                                              | 확인할 내용                                                                                                                            |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 사라지는 애니메이션이 중간에 끊겨요.              | 표시 여부를 훅에 전달하고 `effect.present`가 참인 동안 `effect.ref`를 연결한 요소를 유지하세요. `useHero`는 원래 썸네일도 남겨 두세요. |
| 키보드 위에 빈 공간이 생겨요.                     | 앱에서 키보드 높이만큼 추가로 올리고 있는지 확인하세요. 앱이 직접 조정한다면 `keyboardBehavior="none"`을 사용하세요.                   |
| Next.js에서 경로를 바꾸면 드로어가 바로 사라져요. | 패널 안에서 링크의 `onNavigate` 기본 동작을 취소하고 `closeThen(() => router.push(href))`를 사용하세요.                                |
| 드래그하기가 어려워요.                            | 이름이 있는 닫기 버튼과 키보드나 탭으로 같은 동작을 하는 방법을 제공하세요. 동작 줄이기 설정도 확인하세요.                             |

문제를 제보할 때는 운영체제, 브라우저, 패키지 버전, 패널 종류와 간단한 재현 예제를 알려 주세요. 비밀번호, 토큰, 개인정보는 제외하고 예시 데이터를 사용하세요.

## 로컬에서 문서와 예제 실행하기

Node.js 22.18 이상에서 저장소 최상위 폴더를 열고 다음 명령을 실행하세요.

```sh
npm ci
npm run dev
```

`http://127.0.0.1:3210/ko`에서 한국어 문서를 볼 수 있습니다. 기본 언어는 영어입니다. 플레이그라운드에서 시작해 스타일 스튜디오와 스프링 그래프를 사용해 보세요. 설치 파일만 필요하다면 `npm run pack:local`을 실행하세요.

### 같은 Wi-Fi에서 테스트하기

```sh
npm run build
npm run start:lan
```

신뢰할 수 있는 같은 네트워크의 휴대폰에서 터미널에 표시된 주소를 열고 `/ko/keyboard#device`에서 테스트하세요. 키보드를 올리고 내릴 때 입력칸 아래 여백과 배경 이동량을 볼 수 있습니다. 어댑터가 여러 개면 `npm run start:lan -- <PC의 Wi-Fi IPv4 주소>`로 선택하세요. HTTP 연결에서는 테스트 값만 입력하세요. Ctrl+C로 공유를 중지합니다.

**관리자** · [MehMeh](https://www.npmjs.com/~mehmeh-moontaera)  
**라이선스** · UNLICENSED
