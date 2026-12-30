# srrr-motion 사용 가이드

[처음 시작하기](./README.ko.md) · [English](./GUIDE.md)

프로젝트에 `npm i srrr-motion`으로 설치하고 필요한 예제를 골라 복사하세요. 서버 컴포넌트에서는 기본 패널과 `srrr-motion/core`의 계산 함수를 바로 사용할 수 있습니다. 이벤트나 상태, 모션 훅이 필요한 예제에는 `"use client"`가 포함되어 있습니다.

## 어디서 시작할까요?

| 목표 | 사용할 API |
| --- | --- |
| 아래에서 끌어 올리는 패널이나 액션 목록 | `BottomSheet` |
| 중앙에서 한 가지 작업을 확인하는 창 | `Modal` |
| 왼쪽이나 오른쪽에서 나오는 메뉴 | `Drawer` |
| 메뉴가 닫힌 뒤 이동하기 | `closeOnNavigate` · `closeThen` |
| 원하는 위치와 고정 영역으로 패널 구성 | `Frame` |
| 댓글 입력창을 화면 키보드 위에 유지하기 | `footer` · `keyboardBehavior` |
| 썸네일을 상세 사진으로 펼치고 되돌리기 | `useHero` |
| 알림이 서서히 나타나거나 올라오고 확대되는 효과 | `useFade` · `useFadeUp` · `useZoomUpDown` |
| 서버 페이지에서 직접 디자인한 모션 대화상자 | `MotionFrame` |
| 직접 만든 마크업과 애니메이션 연결 | `useMotionFrame` |
| 숫자를 애니메이션으로 바꿔 임의의 효과 구현 | `useNativeMotion` |
| 카드 넘기기 또는 정해진 위치로 밀기 | `useSnapMotion` |
| 파노라마 또는 타임라인의 관성 이동 | `usePanMotion` |
| 여러 스프링 동작을 순서대로 재생 | `useNativeMotion` → `sequence` |
| 원하는 위치에 독립적인 스크롤 영역 만들기 | `ScrollArea` |
| 터치와 키보드로 목록 순서 바꾸기 | `ReorderList` · `useReorder` |
| 세로 스크롤을 유지하며 행을 밀어 작업 열기 | `SwipeActions` |
| 목록 맨 위에서 당겨 최신 데이터 불러오기 | `PullToRefresh` · `usePullToRefresh` |
| 짧은 선택 목록에 움직이는 표시 막대 추가하기 | `SegmentedControl` |
| 직접 그리는 화면에서 같은 물리 계산 사용하기 | `srrr-motion/core` |

## Next.js에서 첫 시트 만들기

`app/page.tsx`에 붙여 넣습니다. 버튼을 누르면 사용 가능한 높이의 40%에서 열립니다. 손잡이를 위로 끌면 90%까지 펼쳐지고 본문은 독립적으로 스크롤합니다.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <BottomSheet
      label="곡 정보"
      trigger="바텀시트 열기"
      snapPoints={[0.4, 0.9]}
      handleLabel="시트 높이"
    >
      <h2>Violet Horizon</h2>
      <p>srrr Studio</p>
      <FrameClose>닫기</FrameClose>
    </BottomSheet>
  );
}
```

단독 컴포넌트는 스타일 파일을 가져오거나 프로바이더를 추가하지 않아도 동작합니다. 기본 진입점은 서버 컴포넌트에서 배치와 테마를 결정합니다. 브라우저 동작은 내부 클라이언트 컴포넌트가 처리합니다. `children`, `header`, `footer`에 서버에서 만든 JSX를 넣을 수 있습니다. 상태와 이벤트 함수, 훅을 사용하는 파일에만 `"use client"`를 작성하세요.

서버에서 닫힌 패널은 열기 버튼만 출력합니다. `defaultOpen`을 지정하면 패널 마크업도 포함합니다. 하이드레이션 과정에서 브라우저가 대화상자를 표시하고 포커스를 옮깁니다. 최초 상태는 `window`에 의존하지 않게 정하세요.

## 색상과 손잡이

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function FloatingCard() {
  return (
    <BottomSheet
      label="음악 감상"
      trigger="카드 열기"
      variant="floating"
      inset={14}
      handle={{ size: 36, placement: "overlay" }}
      theme={{
        surface: "#17152a", color: "white", radius: 28,
        handleColor: "#b8aaff", backdrop: "rgb(16 12 32 / 55%)",
        handleLength: 52, handleThickness: 5,
        bodyPadding: "40px 24px 24px",
      }}
    >
      <h2>Violet Horizon</h2>
      <FrameClose>닫기</FrameClose>
    </BottomSheet>
  );
}
```

`variant="attached"`는 화면 끝에 붙고 `floating`은 여백을 두고 네 모서리를 둥글게 엽니다. `actions`는 취소 영역을 분리하고 손잡이를 기본으로 숨깁니다. 액션형은 하단 배치 전용입니다. 바깥 여백의 기본값은 각각 0, 16, 10px입니다. 양수 `inset`만 지정하면 플로팅형을 선택합니다.

| `handle` | 결과 |
| --- | --- |
| `false` | 손잡이와 해당 공간을 모두 제거합니다. |
| `true` | 드래그가 가능할 때 기본 막대를 표시합니다. |
| `{{ size: 44 }}` | 터치 영역을 44px로 만듭니다. 막대 크기는 유지합니다. |
| `{{ indicator: false }}` | 막대만 숨기고 드래그 영역과 키보드 조작은 유지합니다. |
| `{{ placement: "overlay" }}` | 본문에 겹쳐 놓습니다. 버튼이 가려지지 않도록 여백을 확보하세요. |
| `{{ indicator: <span>•••</span> }}` | 막대를 직접 만든 장식 요소로 대체합니다. |

드로어 손잡이는 항상 측면에 표시하며 `size`는 너비입니다. `draggable={false}`로 제스처 전체를 끌 수 있습니다. 손잡이만 없애면 헤더 드래그는 유지됩니다. 여러 높이의 시트에서 손잡이를 없앴다면 별도 높이 조절 버튼을 제공하세요.

### 테마를 한 번 만들고 공유하기

먼저 `theme`에 원하는 값만 넣어 보세요. 서버 컴포넌트에서 일반 객체를 전달할 수 있고, 같은 설정을 시트와 드로어, 모달에 재사용할 수 있습니다. 크기는 숫자로 쓰면 CSS 픽셀입니다. 상대 단위는 `"24rem"`처럼 문자열로 적으세요.

| 옵션 | 바뀌는 부분 |
| --- | --- |
| `surface`, `color`, `accent`, `backdrop` | 패널 바탕, 글자, 조작 요소의 강조색, 패널 뒤 배경색 |
| `width`, `radius`, `border`, `shadow` | 너비, 모서리, 테두리, 그림자 |
| `padding`, `lineHeight` | 기본 안쪽 여백과 줄 높이. 줄 높이에 쓴 숫자는 글자 크기에 곱하는 배수입니다. |
| `headerPadding`, `bodyPadding`, `footerPadding` | 헤더, 본문, 하단의 개별 여백 |
| `handleColor`, `handleLength`, `handleThickness`, `handleRadius` | 손잡이 막대의 색, 길이, 두께, 모서리를 조절합니다. 바텀시트의 기본색은 `#ccc`입니다. 터치 영역은 `handle.size`로 따로 정합니다. |
| `safeBottom`, `actionGap`, `divider` | 최소 하단 여백, 액션 그룹 사이 간격, 구분선 색 |
| `scrollbarColor` | 스크롤 막대의 색. 기본값은 무채색입니다. |

```tsx
import { BottomSheet, FrameClose, type FrameTheme } from "srrr-motion";

const menu = {
  surface: "#1b1930",
  color: "white",
  width: 360,
  radius: 16,
  safeBottom: 8,
  actionGap: 12,
  divider: "#ffffff36",
  lineHeight: 1.6,
  footerPadding: 4,
} satisfies FrameTheme;

export default function TrackMenu() {
  return (
    <BottomSheet label="곡 메뉴" trigger="곡 메뉴 열기"
      variant="actions" theme={menu}
      footer={<FrameClose>취소</FrameClose>}>
      <FrameClose>다음에 재생</FrameClose>
      <FrameClose>곡 저장</FrameClose>
    </BottomSheet>
  );
}
```

**CSS는 선택 사항입니다.** `styles`에는 인라인 스타일을, `classNames`에는 부위별 클래스를 전달합니다. 키는 `trigger`, `layer`, `backdrop`, `panel`, `handle`, `indicator`, `header`, `body`, `footer`입니다. 패널은 `style`과 `className`으로도 지정할 수 있습니다. 기본 규칙은 CSS의 `srrr` 레이어에 있어 일반 앱 클래스로 덮어쓸 수 있습니다. 패널의 transform과 배경의 opacity는 애니메이션이 사용합니다.

### 취소 버튼을 따로 배치하기

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Actions() {
  return (
    <BottomSheet
      label="곡 메뉴"
      trigger="메뉴 열기"
      variant="actions"
      theme={{ color: "#165acf", radius: 18 }}
      footer={<FrameClose>취소</FrameClose>}
    >
      <FrameClose>다음에 재생</FrameClose>
      <FrameClose>대기열에 추가</FrameClose>
    </BottomSheet>
  );
}
```

예제 버튼은 창을 닫습니다. 작업을 실행하려면 클라이언트 컴포넌트에서 `FrameClose`에 `onClick`을 연결하세요. `preventDefault()`를 호출하면 열린 상태를 유지합니다.

## 링크를 누르면 닫힌 뒤 이동하기

```tsx
import { Drawer, FrameClose } from "srrr-motion";

export default function Menu() {
  return (
    <Drawer label="내 메뉴" trigger="메뉴 열기" side="left"
      theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360 }}
      footer={<FrameClose>닫기</FrameClose>}>
      <a href="/profile">내 프로필</a>
    </Drawer>
  );
}
```

같은 탭에서 여는 일반 링크는 패널이 닫히고 포커스와 스크롤이 복원된 뒤 이동합니다. 새 탭, 다운로드, 앱에서 취소한 클릭은 그대로 둡니다. 자동 처리를 끄려면 `closeOnNavigate={false}`를 지정하세요.

Next.js App Router에서는 `onNavigate`에서 이동을 잠시 멈추고 닫기가 끝난 뒤 라우터를 호출하세요. `useFrame()`은 패널 안의 컴포넌트에서 호출합니다. `useMotionFrame`으로 직접 만든 창에서는 훅이 반환한 `closeThen`을 쓰세요. 외부 상태로 여닫을 때는 `onAfterClose`까지 패널을 렌더링하세요.

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Drawer, FrameClose, useFrame } from "srrr-motion";

function ProfileLink() {
  const router = useRouter();
  const { closeThen } = useFrame();
  const href = "/profile";
  return (
    <Link href={href} onNavigate={(event) => {
      event.preventDefault();
      closeThen(() => router.push(href));
    }}>
      내 프로필
    </Link>
  );
}

export default function AccountMenu() {
  return (
    <Drawer label="계정" trigger="계정 열기" side="left"
      footer={<FrameClose>닫기</FrameClose>}>
      <ProfileLink />
    </Drawer>
  );
}
```

## 화면 키보드

댓글 입력창은 `footer`에, 대화 내용은 본문에 넣으세요. 스냅 포인트로 처음 열리는 높이를 정합니다. 화면 크기가 바뀌어도 입력 요소를 다시 만들지 않습니다.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Comments() {
  return (
    <BottomSheet
      label="댓글"
      trigger="댓글 열기"
      snapPoints={[0.62, 0.96]}
      keyboardBehavior="auto"
      header={<FrameClose>완료</FrameClose>}
      footer={
        <input
          aria-label="댓글 입력"
          placeholder="댓글을 남겨 보세요…"
          style={{ width: "100%", boxSizing: "border-box", fontSize: 16 }}
        />
      }
    >
      {Array.from({ length: 24 }, (_, index) => (
        <p key={index}>댓글 {index + 1}</p>
      ))}
    </BottomSheet>
  );
}
```

| keyboardBehavior | 동작 |
| --- | --- |
| `auto` (기본값) | 시트를 위로 밀고 기존 높이를 가능한 한 유지합니다. |
| `expand` | 입력 중 바텀시트가 남은 공간을 채웁니다. |
| `resize` | 남은 높이에 스냅 비율을 적용하고 입력칸에 필요한 공간을 확보합니다. |
| `none` | 라이브러리의 화면 크기 측정과 자동 스크롤 보정을 끕니다. |

### 키보드를 열 시점 정하기

기본값인 `initialFocus="auto"`에서는 텍스트 입력칸이 있는 창을 열면 창 자체에 먼저 포커스를 둡니다. 입력칸을 누르거나 Tab 키로 이동하면 입력이 시작됩니다. 검색창처럼 첫 입력칸에 곧바로 포커스를 두려면 `initialFocus="input"`을 쓰세요. 내용을 읽는 창은 `initialFocus="dialog"`로 지정할 수 있습니다. 실제 키보드를 띄울지는 브라우저가 결정합니다. `scope="container"`는 페이지의 포커스를 가져오지 않습니다.

대화 기록은 본문에, 입력창은 `footer`에 넣으세요. 창을 열기 직전의 페이지 위치를 기억하고 브라우저가 입력칸을 화면에 맞추거나 닫힌 뒤 키보드를 정리할 때도 그 위치를 지킵니다. 이후 사용자가 다시 터치하거나 휠이나 키보드를 움직이면 위치 보정을 종료합니다. 페이지를 바꿀 때는 `closeThen`으로 닫기가 끝난 뒤 이동하세요.

**여러 줄을 편집할 때** 가로 모드에서 키보드 때문에 입력칸보다 작은 공간만 남으면 입력칸 내부에서 스크롤할 수 있습니다. 글 끝에 입력할 때는 마지막 줄을 따라가고 중간을 편집할 때는 커서를 유지합니다. 공간이 생기면 원래 높이 설정으로 돌아갑니다. 같은 입력 요소를 유지하고 한글 조합이 끝난 뒤에만 Enter로 전송하세요.

**휴대폰에서 확인하기** 프로젝트에서 `npm run build`를 실행한 뒤 `npm run start:lan`을 실행하세요. 같은 신뢰할 수 있는 Wi-Fi에 연결한 휴대폰에서 표시된 주소 뒤에 `/ko/keyboard#device`를 붙여 여세요. 입력, 입력칸 전환, 회전, 키보드 내리기, 패널 닫기를 순서대로 해 보세요. 입력칸 아래 여백이 음수가 되지 않고 원래 방향으로 돌아왔을 때 배경 이동이 0px인지 확인하세요. 예제는 화면 좌표를 기기 안에서 측정합니다. 테스트용 문구를 쓰세요.

**iPhone에서 확인할 점** iOS의 입력칸이 있는 대화 상자는 열릴 때 배경을 잠시 고정합니다. 같은 입력칸을 처음 누를 때와 다시 누를 때를 비교하세요. 패널을 닫은 뒤 **키보드 전환 기록**을 펼치면 본문과 상단 메뉴의 이동량, 문서 스크롤 변화, 보이는 영역의 이동량을 따로 볼 수 있습니다. 브라우저가 화면을 조정해도 본문과 상단 메뉴가 제자리에 있으면 정상입니다. 짧은 움직임은 브라우저가 좌표를 알리기 전에 끝날 수 있으므로 화면도 함께 확인하세요.

페이지에서 `position: fixed`로 별도 상단 메뉴를 만들었다면 `style={{ top: "var(--vf-viewport-top, 0px)" }}`을 적용할 수 있습니다. iOS가 보이는 영역을 옮겼을 때 메뉴가 본문을 따라갑니다. 일반 본문과 `position: sticky` 메뉴는 자동으로 처리됩니다.

`Frame`, `Modal`, `Drawer`, `MotionFrame`, `useMotionFrame`도 키보드에 대응합니다. 스냅 높이 설정은 바텀시트에만 적용됩니다. 키보드가 열려도 선택한 스냅 위치는 바뀌지 않습니다. container는 부모 영역 안에 머뭅니다. 긴 폼에서는 입력칸을 감싼 스크롤 영역을 움직여 입력칸이 보이도록 합니다. 커스텀 창에는 세로 스크롤을 허용하고 화면보다 높은 고정 최소 높이를 피하세요.

화면 크기 변화, 실제로 보이는 영역, 브라우저가 제공하는 키보드 위치를 읽어 배치를 조정합니다. 이 정보가 전혀 바뀌지 않는 브라우저에서는 플로팅 키보드 위치를 정확히 알 수 없습니다. 로컬 문서 `/ko/keyboard`와 대상 기기에서 화면 회전, 입력칸 전환, 키보드 닫기와 한글 조합을 확인하세요.

첫 입력과 재입력을 비교해 보세요. 글자 키보드가 올라온 뒤에야 화면 높이를 한 번에 알려 주는 브라우저에서는 다음 터치 때 직전 높이를 최대 1분 동안 활용합니다. 창 크기가 같을 때만 적용하며 새 측정값이 들어오면 즉시 그 값을 따릅니다. 크기는 이 페이지의 메모리에서만 사용하며 입력 내용은 기록하지 않습니다. Tab 이동, 숫자 입력칸, 동작 줄이기, 화면 확대 중에는 미리 움직이지 않습니다.

키보드가 움직여도 같은 입력 요소를 유지하세요. 댓글 입력창은 `footer`에 두고, 본문만 스크롤하도록 구성하세요. 가로 화면에서 고정 영역이 남은 높이보다 크면 패널 안에서 헤더와 하단까지 스크롤할 수 있습니다. 터치 화면에서 기본 패널에 들어가는 텍스트 입력창은 글자 크기가 최소 16 CSS px입니다. 앱의 CSS로 바꿀 수 있습니다. `useMotionFrame`으로 직접 창을 만들 때는 입력창 스타일도 지정하세요.

직접 화면을 그린다면 `resolveKeyboardViewport`에 CSS 픽셀 단위로 측정값을 넘기세요. 반환하는 위치는 레이아웃 뷰포트 기준입니다. 브라우저가 줄어든 화면 크기와 키보드 위치를 함께 알려 줄 때도 반환된 높이를 그대로 사용하면 됩니다.

```tsx
import { resolveKeyboardViewport } from "srrr-motion/core";

const view = resolveKeyboardViewport({
  width: 390,
  height: 844,
  screenWidth: 390,
  scrollY: 600,
  visual: { width: 390, height: 520, offsetTop: 24, pageTop: 624 },
  keyboard: { x: 0, y: 544, width: 390, height: 300 },
});
// { top: 24, left: 0, width: 390, height: 520 }
```

브라우저에서 직접 계산할 때는 `visual: window.visualViewport`와 `scrollY: window.scrollY`를 같은 시점에 넘기세요. 위 예제에서는 문서 기준 624px에서 스크롤 600px을 빼면 실제 이동량이 24px입니다. 입력 직후 `offsetTop`만 먼저 커져도 이 두 값으로 이동량을 확인할 수 있습니다. 기본 패널은 이 과정을 자동으로 처리합니다.

페이지가 키보드에 가려지는 방식이라면 `screenWidth: window.screen.width`도 함께 넘기세요. 키보드가 화면 폭을 채우고 시작 위치가 실제보다 높게 전달되면 측정된 높이로 위치를 보정합니다. 가로 화면의 카메라 영역을 고려하며 폭이 좁은 플로팅 키보드와 확대 중인 화면은 보고된 위치를 따릅니다.

## 패널과 독립 목록의 스크롤

`BottomSheet`, `Modal`, `Drawer`, `Frame`, `MotionFrame` 안에 내용이 넘칠 만큼 항목을 넣어 보세요. 브라우저가 스크롤과 관성, 포커스를 처리합니다. 기본값인 `scrollbar="auto"`는 내용이 처음 넘칠 때 [SimpleBar Core](https://github.com/Grsmto/simplebar)를 불러옵니다. 스타일시트를 따로 추가할 필요가 없고, 스크롤바가 나타나도 자식 컴포넌트의 상태와 포커스가 유지됩니다.

| 모드 | 동작 |
| --- | --- |
| `auto` | 조작할 때 표시하고 멈추면 천천히 숨깁니다. |
| `always` | 내용이 넘치는 동안 계속 표시합니다. |
| `native` | 브라우저의 스크롤바를 사용합니다. SimpleBar를 불러오지 않습니다. |

시스템에서 강제 색상을 사용하거나 추가 코드를 내려받지 못해도 기본 스크롤을 사용할 수 있습니다. 기본 스크롤바에는 불투명도 38%의 시스템 전경색을 쓰고, 오버레이에는 불투명도 40%의 검정을 씁니다. 강조색을 바꿔도 두 색은 유지됩니다. 직접 색을 지정하려면 `theme.scrollbarColor`와 `theme.backdrop`을 사용하세요. 독립 영역에서는 `--vf-scrollbar`와 `--vf-scrollbar-opacity`로 색과 불투명도를 지정할 수 있습니다. 스크롤될 높이를 정하려면 `height`나 `maxHeight`를 주세요.

```tsx
import { ScrollArea } from "srrr-motion";

export default function Notes() {
  return (
    <ScrollArea label="메모" scrollbar="always"
      style={{ maxHeight: 180 }}>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i}>메모 {i + 1}</p>
      ))}
    </ScrollArea>
  );
}
```

`viewportRef`로 내부 스크롤 요소의 `scrollTop`을 읽을 수 있습니다. 본문보다 시트를 먼저 펼치려면 `scrollBehavior="expand-first"`를 사용하세요. `MotionFrame`을 직접 디자인한다면 `styles.panel`에서 크기와 `overflow: "auto"`를 지정하세요.

## 손잡이로 목록 순서 바꾸기

클라이언트 컴포넌트에서 항목마다 고유한 키와 읽어 줄 이름을 정합니다. 순서를 바꿨을 때 새 배열을 저장할 함수도 연결하세요. 예제에서는 곡 제목이 모두 다릅니다. 같은 제목이 있을 때는 곡 ID처럼 바뀌지 않는 값을 키로 사용하세요.

```tsx
"use client";

import { useState } from "react";
import { ReorderList } from "srrr-motion";

export default function Playlist() {
  const [songs, setSongs] = useState(["Dawn", "Sunrise", "Noon"]);
  return (
    <ReorderList
      label="다음 재생" locale="ko"
      items={songs}
      getKey={song => song}
      getLabel={song => song}
      onReorder={setSongs}
    />
  );
}
```

- 손잡이를 목록 가장자리로 끌면 목록이 자동으로 스크롤됩니다. 손잡이를 한 번 선택하고 옮길 곳의 손잡이를 선택해도 됩니다.
- Space 또는 Enter로 집습니다. 방향키, Home, End로 옮긴 뒤 다시 누르면 놓습니다. Esc를 누르거나 목록 밖으로 포커스를 옮기면 취소됩니다.
- 실제로 순서가 달라졌을 때만 `onReorder(next, { item, from, to })`가 한 번 호출됩니다. 인덱스는 0부터 시작합니다. 원본 배열은 유지됩니다.
- 가로 목록은 `axis="x"`를 사용합니다. `isDisabled`는 해당 항목을 집지 못하게 합니다. 다른 항목은 그 위치를 지날 수 있습니다. `locale="ko"`는 한국어 안내를 제공합니다.

나만의 목록을 만들려면 `srrr-motion/motion`에서 `useReorder`를 가져오세요. 각 행에 `getItemProps`, 손잡이 버튼에 `getHandleProps`의 결과를 펼쳐 넣고 `accessibility`를 목록 다음에 한 번 렌더링합니다. 모든 항목이 화면에 보이는 순서대로 DOM에 있어야 합니다.

```tsx
"use client";

import { useState } from "react";
import { useReorder } from "srrr-motion/motion";

export default function Stops() {
  const [items, setItems] = useState([
    { id: "park", name: "공원" },
    { id: "pier", name: "선착장" },
    { id: "hill", name: "언덕" },
  ]);
  const sort = useReorder({
    items, locale: "ko",
    getKey: item => item.id,
    getLabel: item => item.name,
    onReorder: setItems,
  });

  return (
    <>
      <ul aria-label="노선">
        {items.map((item, i) => (
          <li key={item.id} {...sort.getItemProps(i)}>
            {item.name}
            <button {...sort.getHandleProps(i)}>이동</button>
          </li>
        ))}
      </ul>
      {sort.accessibility}
    </>
  );
}
```

## 피드백과 시간 선택

단독 컴포넌트는 자체 트리거를 제공합니다. 서버 페이지에 넣고 일반 값만 넘기면 필요한 시점에 브라우저가 패널을 엽니다. 기본 언어는 영어입니다. 한국어 버튼에는 `lang="ko"`를 지정하세요.

```tsx
import { TimePicker, Toast } from "srrr-motion";

export default function Page() {
  return (
    <form>
      <TimePicker
        lang="ko"
        name="start"
        trigger="시작 시간"
        defaultValue="09:30"
        min="08:00"
        max="20:00"
        step={5}
        minuteOptions={{ 12: [], 14: [0, 30] }}
        theme={{ radius: 24, selection: "#e0f3e9" }}
      />
      <Toast lang="ko" trigger="알림 보기" message="저장했어요" status="success" />
    </form>
  );
}
```

기본 범위는 `00:00`부터 `23:59`까지 1분 단위입니다. 시간 선택기는 완료할 때만 24시간제 문자열 `HH:mm`을 반영합니다. `hourCycle={12}`는 오전과 오후 표시를 켭니다. 변경 즉시 반영하려면 `TimeWheel`을 쓰세요. 매시 정각부터 분 간격을 계산합니다. 예제는 12시대를 비우고 14시에는 00분과 30분만 허용합니다. 22:00~02:00처럼 자정을 넘길 수도 있습니다. `srrr-motion/core`의 `createTimeSlots`와 `nearestTime`으로 서버에서도 같은 계산을 하세요. 형식이 틀리거나 가능한 시간이 없으면 RangeError가 발생합니다.

선택한 행의 기본 색은 `#eee`입니다. `theme.selection`으로 배경을 바꾸고 어두운 화면에서는 `theme.color`와의 대비를 확인하세요.

열을 끌거나 가까운 행을 누르거나 마우스 휠과 트랙패드로 스크롤하세요. 한 프레임에 여러 번 돌린 휠 입력은 합산합니다. 처음과 끝에서 방향을 바꾸면 바로 반대로 이동합니다. Tab으로 시와 분을 이동하고 방향키로 값을 바꿉니다. Home과 End는 양 끝으로, Page Up과 Page Down은 다섯 칸씩 이동합니다. [시간 선택기를 직접 사용해 보세요](https://srrr-motion.vercel.app/ko/time-picker).

하단 `Confirm`의 체크 아이콘은 28px이고 터치 영역은 44px입니다. 오류 아이콘은 32px, 성공 아이콘은 48px입니다. `theme.successSize`로 성공 카드의 크기를 바꿀 수 있습니다.

### 대화상자에 시간 선택 넣기

`<Dialog time ... />`은 24시간제입니다. `hourCycle={12}`를 추가하면 오전/오후가 보입니다. `time`에 객체를 전달하면 `TimeWheel`과 같은 설정을 적용할 수 있습니다. 필드 이름은 기본적으로 `time`입니다. 훅에서는 `await dialog({ title: "알림", time: true })`로 엽니다. 두 방식 모두 시간대 변환 없이 현지 시각을 반환합니다. 자정은 `00:00`이고 정오는 `12:00`입니다.

```tsx
"use client";

import { Dialog } from "srrr-motion";

export default function Alarm({ save }: { save: (time: string) => void }) {
  return (
    <Dialog
      lang="ko"
      title="알림"
      trigger="시간 선택"
      time={{ name: "alarm", defaultValue: "18:30" }}
      hourCycle={12}
      onResult={form => {
        if (form) save(String(form.get("alarm")));
      }}
    />
  );
}
```

### SrrrMotionProvider 설정하기

Next.js에서는 `app/layout.tsx`를 서버 컴포넌트로 유지하고, 알림과 입력창을 공유할 범위만 감싸세요. 아래 객체를 JSX에 펼치면 여러 레이아웃에서도 같은 설정을 재사용할 수 있습니다. 함수가 필요한 경우 클라이언트 컴포넌트에서 전달하세요.

```tsx
import type { ReactNode } from "react";
import { SrrrMotionProvider, type SrrrMotionProviderProps } from "srrr-motion";

const settings: Omit<SrrrMotionProviderProps, "children"> = {
  lang: "ko",
  sound: { volume: 0.28 },
  haptics: true,
  theme: { fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 },
  themes: {
    confirm: { accent: "#20784e", radius: 32, successSize: 86 },
    snackbar: { surface: "#18231f", color: "white", radius: 28 },
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <SrrrMotionProvider {...settings}>{children}</SrrrMotionProvider>
      </body>
    </html>
  );
}
```

| 설정 | 기본값 | 이렇게 사용하세요 |
| --- | --- | --- |
| `children` | 필수 | 훅을 호출할 자식 컴포넌트를 넣습니다. 중첩하면 가장 가까운 프로바이더의 설정과 대기열을 사용합니다. |
| `lang` | `"en"` | `"ko"`는 확인·취소 버튼과 시간 단위를 한국어로 표시합니다. 제목과 메시지는 직접 작성합니다. |
| `theme` | 각 컴포넌트의 기본값 | `{ buttonRadius: 16 }`은 피드백 버튼의 모서리를 바꿉니다. 바텀시트, 모달, 드로어의 테마는 각각 따로 지정합니다. |
| `themes` | 없음 | `toast`, `snackbar`, `confirm`, `dialog`, `timePicker`별로 설정합니다. TimeWheel은 `timePicker`를 사용합니다. |
| `sound` | `true`, 음량 `0.34` | `{ success: false, volume: 0.2 }`로 오류음만 작게 재생합니다. 개별 호출의 sound는 공통 sound 객체를 통째로 대체합니다. |
| `haptics` | `true` | 오류 진동만 끄려면 `false`를 넣습니다. 지원되는 앱 환경이라면 `"error"`를 받는 함수를 전달할 수 있습니다. |
| `motion` | `"system"` | 기기의 동작 줄이기 설정을 따릅니다. `"instant"`로 바꾸면 즉시 전환합니다. |
| `spring`, `exitSpring` | 컴포넌트마다 다름 | `spring: { damping: 38 }`로 진입을, `exitSpring: { stiffness: 520 }`으로 닫기를 조절합니다. |

공통 설정은 `theme`, 한 종류에만 적용할 값은 `themes.confirm`이나 `themes.snackbar`에 넣으세요. 개별 호출에 `theme`를 넣으면 지정한 키만 다시 바뀝니다. 예를 들어 위 설정에서 `snackbar("보관했어요", { theme: { radius: 18 } })`을 호출하면 진한 배경과 흰 글씨를 유지하고 모서리만 18px로 바뀝니다.

[프로바이더 설정과 기본값](https://srrr-motion.vercel.app/ko/srrr-motion-provider#options) · [훅 결과와 취소 처리](https://srrr-motion.vercel.app/ko/srrr-motion-provider#calls) · [테마 속성별 예제](https://srrr-motion.vercel.app/ko/srrr-motion-provider#theme)

`toast`와 `snackbar`는 알림을 변경하거나 닫는 핸들을 반환합니다. `confirm`은 승인 시 `true`, 취소 시 `false`입니다. `dialog`는 `FormData`, `pickTime`은 `HH:mm`을 돌려주며 둘 다 취소하면 `null`입니다. 훅 호출에서는 `trigger`, `open`, `onResult` 대신 반환값을 사용하세요.

### 여러 화면에서 호출하기

레이아웃의 body 안에 `<SrrrMotionProvider lang="ko">{children}</SrrrMotionProvider>`를 넣으세요. 레이아웃은 서버에 유지할 수 있습니다. 클라이언트 자식에서는 `useFeedback`으로 다섯 메서드를 얻거나 `useToast`, `useSnackbar`, `useConfirm`, `useDialog`, `useTimePicker`로 필요한 함수만 가져옵니다.

```tsx
"use client";

import { useFeedback } from "srrr-motion";

export default function Edit() {
  const { dialog, confirm, snackbar } = useFeedback();

  async function rename() {
    const previous = localStorage.getItem("name") ?? "";
    const data = await dialog({
      title: "이름 변경",
      children: <label>이름<input name="name" defaultValue={previous} required /></label>,
      validate: form => String(form.get("name")).trim().length < 2
        ? "두 글자 이상 입력하세요." : null,
    });
    if (!data) return;
    const name = String(data.get("name")).trim();
    const saved = await confirm({
      title: "이 이름을 저장할까요?",
      description: name,
      onConfirm: () => localStorage.setItem("name", name),
      theme: { accent: "#20784e", onAccent: "white", buttonRadius: 14 },
    });
    if (saved) {
      snackbar("이름을 저장했어요", {
        status: "success",
        sound: { volume: 0.25 },
        action: { label: "되돌리기", onClick: () => localStorage.setItem("name", previous) },
        duration: 8000,
      });
    }
  }

  return <button onClick={rename}>이름 변경</button>;
}
```

- Toast는 새 알림으로 교체됩니다. `const job = toast("저장 중", { status: "loading" })`을 호출한 뒤 `job.update("저장 완료", { status: "success" })`로 변경하거나 `job.dismiss()`로 닫으세요. Snackbar는 앞의 알림 퇴장 후 나타납니다. 누르고 있거나 포커스가 있으면 시간이 멈춥니다. `duration: 0`은 계속 표시합니다.
- Toast는 기본적으로 문구만 표시합니다. `icon`을 전달하면 첫 줄 글자에 맞춰 장식용 아이콘을 배치합니다. SVG와 이미지의 기본 크기는 18px이고 간격은 8px입니다. 웹폰트가 로드되면 정렬을 다시 맞춥니다.
- 긴 알림은 자동으로 줄이 바뀌고 스크롤바는 보이지 않습니다. 본문을 밀어 나머지를 읽거나 알림 가장자리에서 밀어 닫으세요. 하단에 떠 있는 Confirm 카드도 스크롤바를 숨깁니다.
- Dialog, TimePicker, 모달 형태의 Confirm은 기본적으로 스크롤바 없이 스크롤할 수 있습니다. 스크롤하는 동안만 표시하려면 `scrollbar="auto"`, 내용이 넘칠 때 계속 표시하려면 `scrollbar="always"`, 브라우저 기본 표시를 사용하려면 `scrollbar="native"`를 지정하세요.
- Confirm, Dialog, TimePicker는 요청 순서대로 열리고 퇴장 후 결과를 반환합니다. 취소하면 확인창은 `false`, 폼과 시간은 `null`을 받습니다. 단독 컴포넌트에서는 `onResult`를 쓰세요.
- `onConfirm(signal)`, `onSubmit(data, signal)`에서 false를 반환하거나 오류가 발생하면 재시도할 수 있습니다. 요청에 signal을 넘기세요. 창을 취소하면 중단 신호를 보냅니다. 입력값은 서버에서도 확인하세요.
- 기본 `Confirm`은 배경을 계속 조작할 수 있는 하단 카드입니다. 체크를 누르거나 Enter로 확인하세요. 질문은 바깥을 누르면 닫힙니다. 오류가 나면 다시 시도할 수 있습니다. 취소 버튼이 필요하면 `cancelLabel`을 지정하세요. 배경을 막으려면 `placement="center"` 또는 `"bottom"`을 선택하세요.
- 결과만 보여 주려면 `confirm({ status: "success" })` 또는 `confirm({ status: "error", title: "저장하지 못했어요" })`를 사용합니다. 성공 체크는 1.2초 뒤 사라집니다. `successDuration: 0`이면 제목과 닫기 버튼이 남습니다. `successIcon`과 `errorIcon`으로 아이콘을 바꿉니다.
- Toast는 직접 `icon`을 넣어야 아이콘이 보입니다. `status`는 효과음과 화면 읽기에도 쓰입니다. Snackbar는 기본 상태 아이콘을 표시하며 `icon={null}`로 숨길 수 있습니다.
- 가장 가까운 프로바이더의 설정을 JSX와 훅이 함께 사용합니다. `themes.timePicker`는 `TimeWheel`에도 적용됩니다. 각 컴포넌트와 개별 요청에서 지원하는 설정을 다시 지정할 수 있습니다. 앱 글꼴을 쓰려면 `theme.fontFamily`를 `"inherit"`로 지정하세요.
- 공통 색상은 프로바이더의 `theme`, 개별 설정은 `themes={{ toast: {...}, confirm: {...} }}`에 넣고 호출할 때 다시 조절할 수 있습니다. 기존 패널 테마에 `accent`, `onAccent`, `danger`, `onDanger`, `success`, `subtle`, `muted`, `selection`, `offset`, `fontFamily`, `buttonRadius`, `fieldRadius`, `successSize`를 사용할 수 있습니다. 모서리 반경은 기본 패널 32px, 스낵바 28px, 입력칸 20px입니다. 기본 글꼴은 각 기기의 시스템 글꼴입니다.
- 공식 문서의 **피드백**에서 예제를 체험하세요. 휴대폰에서는 입력 중 포커스 이동, 창을 연 채 화면 회전, 스와이프 놓기, 동작 줄이기를 켠 채 닫기도 점검하세요.

### 효과음과 진동

`Toast`, `Snackbar`, `Confirm`에 `status="success"` 또는 `status="error"`를 지정할 때만 효과음이 납니다. 상태를 생략하거나 `info`, `loading`을 쓰면 무음입니다. 로딩 알림을 결과로 바꾸면 효과음이 한 번 납니다. 같은 알림에 같은 상태를 다시 지정해도 반복되지 않습니다.

`onConfirm`을 쓰는 질문에서는 저장, 실패, 재시도 모두 조용히 처리됩니다. 소리로 결과를 알리려면 `confirm({ status: "success" })` 또는 `toast("저장했어요", { status: "success" })`를 호출하세요. `Dialog`, `TimePicker`, `PullToRefresh`에는 효과음이 없습니다. `sound={false}`로 음소거하거나 `sound={{ error: false }}`로 성공음만 남기세요. 오류 진동은 `haptics={false}`로 따로 끕니다.

탭이나 클릭에서 요청을 시작하세요. 브라우저 권한, 기기 설정, 백그라운드 상태에 따라 효과가 제한되므로 결과는 화면에도 표시하세요. iOS Safari는 [웹 진동 API](https://caniuse.com/vibration)를 지원하지 않습니다. 앱에 포함한 웹뷰에서는 클라이언트 컴포넌트에 앱의 네이티브 진동 함수를 넘길 수 있습니다.

```tsx
"use client";

import { SrrrMotionProvider } from "srrr-motion";
import type { ReactNode } from "react";

export default function AppFeedback({ children, pulse }: {
  children: ReactNode;
  pulse?: (event: "error") => void;
}) {
  return (
    <SrrrMotionProvider
      lang="ko"
      sound={{ volume: 0.25 }}
      haptics={pulse ?? true}
      theme={{ radius: 32, buttonRadius: 999, fieldRadius: 20 }}
      themes={{ snackbar: { radius: 28 }, confirm: { successSize: 86 } }}
    >
      {children}
    </SrrrMotionProvider>
  );
}
```

## 자주 쓰는 모바일 동작

### 밀어서 작업 열기

행을 왼쪽으로 밀거나 버튼을 누르면 작업이 나타납니다. `actions` 안의 버튼이나 링크를 누르면 행이 닫힙니다. Esc는 열려 있는 작업을 먼저 닫습니다. 반대쪽에서 열려면 `side="left"`를 지정합니다. `width`의 단위는 CSS 픽셀입니다. 한 번에 한 행만 열려면 상위 컴포넌트에서 열린 행의 ID를 기억하고 `open`과 `onOpenChange`로 제어하세요.

```tsx
"use client";

import { useState } from "react";
import { SwipeActions } from "srrr-motion";

export default function Message() {
  const [saved, setSaved] = useState(false);
  return (
    <SwipeActions label="메시지 작업" width={96}
      actions={
        <button style={{ flex: 1 }} onClick={() => setSaved(!saved)}>
          {saved ? "취소" : "저장"}
        </button>
      }>
      {saved ? "저장됨" : "새 메시지"}
    </SwipeActions>
  );
}
```

### 당겨서 새로고침

높이가 정해진 목록의 맨 위에서 아래로 80px 이상 당겼다가 놓거나 새로고침 버튼을 누르세요. 요청이 진행 중이면 중복 실행을 막습니다. 오류가 발생했을 때 다시 시도할 수 있도록 예외를 던지세요. `onError`에서 오류를 기록할 수 있습니다.

```tsx
"use client";

import { useState } from "react";
import { PullToRefresh } from "srrr-motion";

export default function Feed() {
  const [version, setVersion] = useState(1);

  async function load(signal: AbortSignal) {
    await new Promise(resolve => setTimeout(resolve, 700));
    if (!signal.aborted) setVersion(v => v + 1);
  }

  return (
    <PullToRefresh label="활동" locale="ko"
      style={{ height: 260 }} onRefresh={load}>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>새 소식 {version} · {i + 1}</p>
      ))}
    </PullToRefresh>
  );
}
```

`threshold`로 당길 거리의 기준을 CSS 픽셀 단위로 정합니다. `AbortSignal`을 `fetch`에 전달하면 취소하거나 화면을 벗어날 때 요청을 중단할 수 있습니다. 표시를 직접 만들려면 `usePullToRefresh`가 반환하는 `viewportRef`, `progress`, `state`, `refresh`, `cancel`을 사용하세요. ref는 실제 스크롤되는 요소에 연결합니다. 상태는 `idle`, `pulling`, `ready`, `refreshing`, `error`로 구분됩니다.

### 세그먼트 선택

서로 다른 문자열 값을 가진 짧은 선택 목록에 사용하세요. 화면 읽기 도구에는 라디오 버튼으로 전달됩니다. 방향키로 이동할 때 비활성 항목을 건너뜁니다. 오른쪽에서 왼쪽으로 읽는 화면에서는 `dir="rtl"`을 설정하세요. 선택 상태를 컴포넌트에 맡기려면 `defaultValue`로 시작 값을 지정합니다.

```tsx
"use client";

import { useState } from "react";
import { SegmentedControl } from "srrr-motion";

export default function Period() {
  const [period, setPeriod] = useState("week");
  return (
    <>
      <SegmentedControl label="기간" value={period}
        onValueChange={setPeriod}
        items={[
          { value: "day", label: "일간" },
          { value: "week", label: "주간" },
          { value: "month", label: "월간" },
        ]}
      />
      <p>{period}</p>
    </>
  );
}
```

## 공유 요소, 페이드와 줌

클라이언트 컴포넌트에서 훅에 표시 여부를 전달하고 `present`가 참인 동안 요소를 렌더링하세요. 퇴장하는 동안에도 요소가 유지됩니다. 도중에 표시 여부를 바꾸면 진행 중인 스프링이 새 목표를 향합니다.

```tsx
"use client";

import { useState } from "react";
import { useFadeUp } from "srrr-motion/motion";

export default function Saved() {
  const [show, setShow] = useState(false);
  const note = useFadeUp(show, { distance: 24 });

  return (
    <>
      <button onClick={() => setShow(!show)} aria-expanded={show}>
        {show ? "숨기기" : "보기"}
      </button>
      {note.present && (
        <div ref={note.ref}>여행 일정에 저장했어요.</div>
      )}
    </>
  );
}
```

| 훅 | 옵션 |
| --- | --- |
| `useFade` | `fromOpacity`는 0부터 1까지입니다. 기본값은 0입니다. |
| `useFadeUp` | `distance`의 기본값은 20px입니다. 음수이면 위에서 출발합니다. |
| `useZoomUpDown` | `fromScale`은 양수로 지정하세요. 기본값은 0.92이고 1을 넘기면 줄어들면서 나타납니다. |
| `useHero` | `sourceRef`와 `targetRef`로 요소를 연결합니다. `hideSource: false`로 출발 요소를 남길 수 있습니다. |

각 훅은 MotionValue인 `progress`를 반환합니다. `spring`, `exitSpring`, `onUpdate`, `onRest`, `motion`을 설정할 수 있습니다. motion은 기본적으로 시스템의 동작 줄이기를 따릅니다. `instant`는 즉시 전환합니다. 서버에서 이미 보이던 콘텐츠는 `initial: false`로 하이드레이션 중 움직임을 생략하세요. 기존 transform은 바깥 요소에 적용하세요.

`useZoom`은 `useZoomUpDown`의 짧은 이름입니다. `fromOpacity`는 나타나기 시작할 때의 불투명도입니다. 닫을 때는 현재 불투명도에서 0까지 서서히 사라집니다. `useHero`가 원래 이미지로 자연스럽게 돌아오도록 썸네일도 계속 렌더링하세요.

### 썸네일을 펼치는 전환

작은 그림이 차지하는 공간을 유지하세요. 버튼 안의 그림에 출발 ref를 연결하면 버튼의 포커스를 유지할 수 있습니다. 도착 요소는 잘리거나 확대·축소되지 않는 같은 좌표계에 두세요. 출발 요소를 측정할 수 없는 경우 페이드로 표시합니다.

```tsx
"use client";

import { useState } from "react";
import { useHero } from "srrr-motion/motion";

export default function Gallery() {
  const [open, setOpen] = useState(false);
  const hero = useHero(open);
  const art = {
    background: "linear-gradient(120deg, #9185e4, #ffc4ac)",
    display: "block",
  };

  return (
    <div style={{ position: "relative", minHeight: 240 }}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "접기" : "펼치기"}
      </button>
      <span ref={hero.sourceRef} style={{
        ...art, width: 60, height: 60, borderRadius: 14,
      }} />
      {hero.present && (
        <div ref={hero.targetRef} style={{
          ...art, position: "absolute", inset: "44px 0 0",
          borderRadius: 24,
        }} />
      )}
    </div>
  );
}
```

### 서버에서 스타일 계산하기

위치와 크기는 CSS 픽셀로, 진행률은 0부터 1까지 입력합니다. 각 스타일은 별도 요소에 적용하세요. 브라우저 전역 객체 없이 실행됩니다.

```tsx
import {
  heroStyle, fadeStyle, fadeUpStyle, zoomUpDownStyle,
} from "srrr-motion/core";

const thumb = { x: 16, y: 40, width: 72, height: 72, radius: 12 };
const detail = { x: 8, y: 80, width: 320, height: 240, radius: 24 };
const p = 0.5;

export const frames = {
  photo: heroStyle(thumb, detail, p),
  backdrop: fadeStyle(p),
  title: fadeUpStyle(p, { distance: 24 }),
  badge: zoomUpDownStyle(p, { fromScale: 0.8 }),
};
```

로컬 문서 `/ko/hero`와 `/ko/fade-zoom`에서 직접 조작할 수 있습니다.

## 모션 코어를 직접 사용하기

`srrr-motion/core`는 서버 컴포넌트, Node.js, 캔버스 애니메이션, 브라우저 이벤트 처리 함수에서 사용할 수 있습니다. React 런타임에 의존하지 않습니다. 스프링과 관성 계산에는 Motion을 사용합니다. `sample`에는 시작 후 지난 시간을 밀리초로 전달합니다. 속도는 1초 동안 움직이는 거리입니다. 픽셀 단위 스프링에는 `unit: "px"`를 지정해 멈춤 기준을 맞추세요.

```tsx
import { createSpring, createMotionPath, pathStyle, motionPresets } from "srrr-motion/core";

export default function Page() {
  const curve = createSpring({ from: 0, to: 1, spring: motionPresets.ios.spring });
  const path = createMotionPath({
    from: { y: 80, opacity: 0 },
    via: [{ at: 0.6, opacity: 1 }],
    to: { y: 0 },
  });
  const { value } = curve.sample(120);
  return <div style={pathStyle(path, value)}>120ms 시점</div>;
}
```

위 예제는 한 시점의 모습만 그립니다. 재생하려면 곡선을 한 번 만들고 `requestAnimationFrame`마다 `sample`로 위치를 읽어 화면에 적용합니다. `done`이 참이면 멈춥니다. 다시 시작할 때는 기존 프레임 요청을 취소하세요. 동작 줄이기가 켜져 있다면 도착점을 바로 그립니다. React에서는 `useNativeMotion`에 이 과정을 맡길 수 있습니다.

| 용도 | 가져올 API |
| --- | --- |
| 입력 폼에 사용할 수 있는 화면 영역 계산 | `resolveKeyboardViewport` |
| 공유 요소 전환과 등장 효과의 스타일 계산 | `heroStyle`, `fadeStyle`, `fadeUpStyle`, `zoomUpDownStyle` |
| 스프링과 관성 설정, 시간에 따른 위치 | `createSpring`, `createInertia`, `springOptions`, `springFromResponse`, `motionPresets` |
| 진행률을 CSS로 변환 | `createMotionPath`, `pathStyle` |
| 제스처와 속도 추적 | `createVelocityTracker`, `beginGesture`, `gestureSettings`, `DRAG_THRESHOLD` |
| 도착점과 경계 저항 계산 | `snapStops`, `pixelStops`, `nearestStop`, `releaseTarget`, `resistedPosition`, `clamp` |
| 정렬할 위치와 자동 스크롤 계산 | `moveItem`, `reorderIndex`, `reorderOffsets`, `edgeVelocity` |

다음 예제는 위로 136px 움직인 경우입니다. `snapStops([0.4, 0.8])`로 최대 높이에 맞춰 두 위치를 `[0.5, 1]`로 바꿉니다. `distance`가 양수이면 아래로 끌 때 진행률이 줄어듭니다. 예제에서 `finish`를 호출하면 인덱스 1을 제안합니다. 닫기를 허용하면 −1을 받을 수도 있습니다. 결과로 받은 도착점까지 스프링을 실행해 보세요.

```tsx
import { beginGesture, snapStops } from "srrr-motion/core";

export function sampleDrag() {
  let progress = 0.5;
  let target = 0;
  const session = beginGesture(360, 0, {
    progress: {
      get: () => progress,
      set: next => { progress = next; },
    },
    distance: 320,
    stops: snapStops([0.4, 0.8]),
    dismissible: false,
    start: () => {},
    release: index => { target = index; },
  });
  session.move(224, 100);
  session.finish(120);
  return { progress, target };
}
```

로컬 문서의 `/ko/core`에서 그래프를 보고 `/ko/core-api`에서 매개변수와 단위를 확인할 수 있습니다.

## 원하는 모션을 직접 만들기

### MotionFrame

페이지에서 클라이언트 코드를 작성하지 않고 닫힌 상태와 열린 상태를 정합니다. x와 y는 픽셀, rotate는 각도, scale은 배율, opacity는 0~1입니다. 드래그 거리가 음수면 위나 왼쪽으로 닫습니다. 아래 타이머는 동작을 보여 주는 예시입니다.

```tsx
import { MotionFrame, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      label="취침 타이머"
      trigger="타이머 카드 열기"
      from={{ y: -120, scale: 0.92, rotate: -5, opacity: 0 }}
      to={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      spring={{ stiffness: 330, damping: 29 }}
      drag={{
        axis: "y", distance: -120,
        handle: <div style={{ padding: 16 }}>위로 밀어 닫기 ↑</div>
      }}
      theme={{ surface: "#201c37", color: "#fff",
        radius: 28, width: "min(340px, 86vw)" }}
    >
      <div style={{ padding: 24 }}>
        <h2>취침 타이머</h2>
        <p>30분 후에 재생이 끝납니다.</p>
        <FrameClose>닫기</FrameClose>
      </div>
    </MotionFrame>
  );
}
```

바탕색과 글자색, 너비, 모서리, 뒷배경까지 `theme`으로 지정합니다. 예를 들어 `theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360, backdrop: "rgb(0 0 0 / 40%)" }}`을 전달하세요. 내용 안에 `FrameClose`를 넣으세요. 필요한 경우에만 `styles`와 `classNames`의 `trigger`, `layer`, `panel`, `handle`로 개별 조정합니다.

### useMotionFrame

마크업 전체를 직접 설계한다면 `srrr-motion/motion`에서 가져오세요. 이 진입점에는 기본 UI와 스타일이 포함되지 않습니다. 닫기 애니메이션이 끝날 때까지 `present`로 표시 여부를 결정합니다.

```tsx
"use client";

import { useState } from "react";
import { motion, useTransform } from "motion/react";
import { useMotionFrame } from "srrr-motion/motion";

export default function CustomDialog() {
  const [open, setOpen] = useState(false);
  const { present, progress, dialogProps, dragProps } = useMotionFrame({
    open,
    onDismiss: () => setOpen(false),
    onBackdropClick: () => setOpen(false),
    axis: "x",
    distance: 240,
    spring: { stiffness: 360, damping: 32 }
  });
  const x = useTransform(progress, [0, 1], [240, 0]);
  const rotate = useTransform(progress, [0, 1], [8, 0]);

  return (
    <>
      <button aria-haspopup="dialog" aria-expanded={open} onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        setOpen(true);
      }}>카드 열기</button>
      {present && (
        <dialog {...dialogProps} aria-label="재생 중"
          style={{ background: "transparent", border: 0, padding: 0, overflow: "visible" }}>
          <motion.section style={{ x, rotate, opacity: progress,
            background: "#201b40", color: "white", padding: 28, borderRadius: 24 }}>
            <div {...dragProps}>오른쪽으로 밀어 닫기 →</div>
            <h2>Violet Horizon</h2>
            <button onClick={() => setOpen(false)}>닫기</button>
          </motion.section>
        </dialog>
      )}
    </>
  );
}
```

`open`을 전달하고 드래그, Esc, 폼 닫기 요청을 `onDismiss`에서 처리합니다. dialog에 `dialogProps`를 펼치면 포커스, Esc, 스크롤을 관리합니다. 이때 HTML open 속성은 별도로 넣지 마세요. dialogProps를 쓰지 않는다면 접근성 처리를 직접 구현하세요. `dragProps`는 드래그 영역에 넣고 `touchAction`을 유지합니다.

`open`이 false가 되는 즉시 배경이 사라집니다. 카드의 퇴장 모션이 끝나면 스크롤 잠금을 풀고 포커스를 돌려준 뒤 `onAfterClose`를 호출합니다. 도중에 다시 열면 원래 배경이 복구되고 이전 닫기 완료 콜백은 취소됩니다. 부모가 닫기 요청을 거절하면 배경을 유지합니다.

`onBackdropClick`은 선택 사항입니다. 누른 곳과 손을 뗀 곳이 모두 대화상자 배경일 때 닫으려면 예제처럼 연결하세요. 생략하면 훅으로 만든 창은 배경을 눌러도 닫히지 않습니다. `MotionFrame`에서는 기본으로 켜져 있으며 `closeOnBackdrop={false}`로 끌 수 있습니다.

### useNativeMotion

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function Slider() {
  const { value, start, jump, stop } = useNativeMotion(0, {
    spring: { stiffness: 200, damping: 20 }
  });

  return (
    <div>
      <motion.div style={{ x: value, width: 32, height: 32,
        background: "#288858", borderRadius: 16 }} />
      <button onClick={() => start(160)}>이동</button>
      <button onClick={() => start(0)}>돌아오기</button>
      <button onClick={stop}>멈춤</button>
      <button onClick={() => jump(0)}>초기화</button>
    </div>
  );
}
```

`start(target, { spring, velocity, onComplete })`로 진행 중인 스프링의 목표를 바꿀 수 있습니다. 속도 단위는 초당 이동량입니다. `stop()`은 현재 값에서 멈추고 `jump(value)`는 움직임을 취소하고 즉시 값을 지정합니다. `onUpdate`나 `value.on('change', callback)`으로 변화를 구독하세요. `onRest`와 `onComplete`는 목표에 도달했을 때 실행합니다. Motion 요소나 ref에 값을 적용하면 프레임마다 React를 갱신할 필요가 없습니다.

## 심화 모션

### 서버 컴포넌트에서 프리셋과 정지 위치 설정하기

두 설정의 차이를 로컬 모션 랩(`/ko/motion-lab`)에서 비교하세요. srrr에서 설계한 프리셋으로 기기와 무관하게 직접 선택합니다.

| 설정 | 속도 반영 시간 | 닫기 기준 | 한 번에 이동하는 단계 |
| --- | --- | --- | --- |
| 기본값 | 160 ms | 48% | `projected` |
| `motionPresets.ios` | 180 ms | 46% | `projected` |
| `motionPresets.android` | 120 ms | 50% | `adjacent` |

```tsx
import { MotionFrame, FrameSnap, FrameClose, motionPresets } from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      {...motionPresets.ios}
      trigger="탑승권 보기"
      label="탑승권"
      from={{ y: 140, scale: 0.9 }}
      via={[{ at: 0.4, y: 62, scale: 0.96, opacity: 1 }]}
      snapPoints={[0.4, 0.7, 1]}
      defaultSnapIndex={1}
      drag={{ distance: 140, handle: "━", label: "탑승권 높이" }}
      theme={{ padding: 24, radius: 24, color: "#1b1b24", surface: "#fff" }}
      styles={{
        handle: { textAlign: "center", minHeight: 44 }
      }}
    >
      <h2>ICN → HND</h2>
      <FrameSnap index={0}>요약</FrameSnap>
      <FrameSnap index={2}>전체</FrameSnap>
      <FrameClose>닫기</FrameClose>
    </MotionFrame>
  );
}
```

MotionFrame은 닫힌 자세에서 `via`의 각 지점을 지나 열린 자세로 이동합니다. `at`은 0과 1 사이에서 점점 크게 지정합니다. 빠진 속성은 시작점과 끝점을 직선으로 이어 보간합니다. `snapPoints`로 멈출 위치를 고릅니다. 마지막 위치의 진행률은 1입니다. `MotionFrame`과 `useMotionFrame` 모두 바텀시트와 같은 위치 제어 및 제스처 옵션을 지원합니다.

- `gesture.projection`은 0~0.5초 범위로, 0이면 거리만으로 위치를 고릅니다. `gesture.snapMode`를 `adjacent`로 두면 닫기를 포함해 한 번에 한 단계씩 움직입니다.
- `gesture.dismissThreshold`는 가장 낮은 열린 위치에서 얼마나 내려야 닫히는지 정합니다. 놓을 때의 속도를 반영하며 0~1 사이의 값입니다.
- 스프링을 따로 지정하지 않으면 패널을 열 때 강성 380, 감쇠 36, 질량 1을 사용합니다. 닫을 때는 620, 44, 1을 사용합니다. 시트와 드로어의 배경은 패널이 닫히기 시작할 때부터 함께 옅어집니다.
- `spring`으로 열기와 닫기에 공통으로 쓸 값을 지정합니다. `snapSpring`과 `exitSpring`은 위치를 바꾸거나 닫을 때 지정한 속성만 덮어씁니다. 이전 버전의 닫기 속도를 유지하려면 `exitSpring={{ stiffness: 380, damping: 36, mass: 1 }}`을 지정하세요.
- `springFromResponse(0.45, 0.9)`는 감쇠가 없을 때 주기 0.45초와 감쇠비 0.9를 뜻합니다. 주기와 실제 정착 시간은 다릅니다. 세 번째 인수로 질량을 지정할 수 있습니다.

### 픽셀 단위로 드래그하기

고정 위치에 멈추려면 `useSnapMotion`을, 자유롭게 움직이려면 `usePanMotion`을 사용하세요. 두 훅 모두 MotionValue와 dragProps를 반환합니다. 스타일을 합칠 때 touchAction을 유지하고 키보드로 조작할 수 있는 수단도 제공하세요.

```tsx
"use client";

import { motion } from "motion/react";
import { useSnapMotion, usePanMotion } from "srrr-motion/motion";

export default function Tracks() {
  const snap = useSnapMotion({
    snapPoints: [0, 80, 160], rubberBand: 12,
    gesture: { snapMode: "adjacent" }
  });
  const pan = usePanMotion({ min: 0, max: 160, timeConstant: 280 });
  return (
    <>
      <div {...snap.dragProps} {...snap.sliderProps} aria-label="단계">
        <motion.div style={{ x: snap.value, width: 24 }}>●</motion.div>
      </div>
      <div {...pan.dragProps}>
        <motion.div style={{ x: pan.value, width: 24 }}>◆</motion.div>
      </div>
      <button onClick={() => pan.start(0)}>왼쪽</button>
      <button onClick={() => pan.start(160)}>오른쪽</button>
    </>
  );
}
```

픽셀 위치는 오름차순으로 두 개 이상 지정하며 음수와 0도 가능합니다. 버튼에서 `snapTo(index)`를 호출하거나 슬라이더에 `sliderProps`와 접근 가능한 이름을 추가해 키보드 조작을 지원하세요. `axis`의 기본값은 x입니다. `reverse`를 켜면 왼쪽이나 위로 끌 때 값이 커집니다. `rubberBand`는 끝에서 늘어나는 거리의 상한으로 기본값은 0px입니다.

자유 이동에서는 `pan.start(px)`, `pan.jump(px)`, `pan.stop()` 또는 `pan.fling(pxPerSecond)`를 사용하세요. 관성 이동의 감속 시간은 밀리초 단위입니다. `timeConstant: 0`으로 두면 감속 이동을 끕니다. 다시 누르면 진행 중인 이동이 멈춥니다. 동작 줄이기에서는 관성 이동과 끝단 탄성을 생략합니다.

### 시퀀스를 재생하기

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function Flight() {
  const { value, sequence, jump, stop } = useNativeMotion(0);
  function play() {
    jump(0);
    sequence([{ to: 80 }, { to: 160, delay: 0.25, spring: { damping: 32 } }]);
  }
  return (
    <>
      <motion.div style={{ x: value, width: 24 }}>✈</motion.div>
      <button onClick={play}>재생</button>
      <button onClick={stop}>중지</button>
    </>
  );
}
```

앞 단계가 끝난 뒤 각 단계의 delay(초)만큼 기다립니다. 마지막에 도착하면 onRest와 선택적인 완료 콜백이 호출됩니다. 새 계획과 start, jump, stop, 컴포넌트 제거는 대기와 나머지 단계를 취소합니다. 동작 줄이기에서는 마지막 위치로 곧바로 이동합니다.

## 상태와 조작

```tsx
"use client";

import { useState } from "react";
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Filter() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <>
      <button onClick={() => setOpen(true)}>필터</button>
      <BottomSheet
        label="검색 필터"
        open={open}
        onOpenChange={setOpen}
        snapPoints={[0.35, 0.65, 0.95]}
        snapIndex={step}
        onSnapChange={setStep}
        header={<h2>검색 필터</h2>}
        footer={<FrameClose>적용</FrameClose>}
      >
        <button onClick={() => setStep(2)}>모든 필터 보기</button>
      </BottomSheet>
    </>
  );
}
```

| 속성 | 동작 |
| --- | --- |
| `label` · `trigger` · `triggerProps` | 접근 가능한 이름, 열기 버튼 내용과 버튼 속성을 정합니다. 버튼을 중첩하지 마세요. |
| `open` · `defaultOpen` | 부모가 직접 제어하거나 초기 상태만 정합니다. 닫기 전환이 끝날 때까지 컴포넌트를 유지하세요. |
| `onOpenChange(open, reason)` | `trigger` · `close` · `backdrop` · `escape` · `drag` |
| `onAfterOpen` · `onAfterClose` | 열기나 닫기가 끝난 뒤 실행합니다. |
| `header` · `footer` | 스크롤 본문의 위와 아래에 영역을 고정합니다. |
| `snapPoints` | 바텀시트에 0 초과 1 이하 비율을 오름차순으로 넣습니다. 생략하면 내용에 맞춥니다. |
| `snapIndex` · `defaultSnapIndex` · `onSnapChange` | 첫 인덱스는 0입니다. 닫은 뒤 높이를 기억하려면 부모에 저장하세요. |
| `onSnapComplete(index)` | 처음 위치에 정착하거나 새로운 위치에 도달하면 한 번 실행합니다. |
| `scrollBehavior` | 터치로 본문 맨 위를 위로 밀면 기본값인 `content-first`는 목록을 스크롤합니다. `expand-first`는 시트를 먼저 펼치고 남은 거리만큼 스크롤합니다. |
| `side` · `placement` | Drawer는 오른쪽 또는 왼쪽, Frame은 중앙과 아래쪽도 지원합니다. |
| `dismissible` · `closeOnBackdrop` | 두 값 모두 기본은 `true`입니다. Modal, BottomSheet, Drawer 바깥을 클릭하거나 터치하면 닫힙니다. 배경으로 닫기만 막으려면 `closeOnBackdrop={false}`를, Esc 키와 스와이프로 닫기까지 막으려면 `dismissible={false}`를 설정하세요. 닫기 버튼은 항상 제공하세요. |
| `backdrop={false}` | 배경을 제거합니다. container에서만 패널 바깥의 지도나 버튼을 조작할 수 있습니다. |
| `initialFocus` | `auto`는 폼을 열 때 키보드가 갑자기 뜨는 것을 막습니다. `dialog`는 창에, `input`은 첫 번째 편집 가능한 입력칸에 포커스를 둡니다. |
| `closeOnNavigate` | 같은 탭의 일반 링크를 열기 전에 닫기가 끝날 때까지 기다립니다. 기본값은 true입니다. |
| `keyboardBehavior` | 입력 중 보이는 화면에 맞게 조절합니다. `auto` · `expand` · `resize` · `none` |
| `scope` | `viewport`는 모달 대화상자입니다. `container`는 높이와 위치 기준이 있는 부모 안에 비모달 영역을 표시합니다. |
| `spring` · `motion` | 강성, 감쇠, 질량은 양수이며 기본값은 380, 36, 1입니다. 시스템 동작 줄이기를 따르며 `instant`는 전환을 생략합니다. |

패널 안에서 `useFrame()`을 사용하면 `close`, `closeThen(run)`, `snapTo(index)`, `snapIndex`와 읽기 전용 `progress`를 받습니다. 최대 높이에서 progress는 1입니다. 방향키로 높이를 바꾸고 Home과 End로 가장 낮거나 높은 위치를 선택합니다. Esc는 닫을 수 있는 최상단 창을 닫습니다. 아래로 당기면 안쪽 목록이 먼저 스크롤됩니다. 목록과 시트 본문이 모두 맨 위에 있을 때 시트를 움직일 수 있습니다. 조작 요소와 `data-vf-no-drag` 영역은 고유 동작을 유지합니다.

## 업데이트와 호환성

**구버전 Motion의 타입 호환성**  
React 18.3.1, Motion 12.23.0, framer-motion 12.43.0, csstype 3.2.4 조합에서 `motion/react`를 직접 가져오면 엄격한 타입 검사 중 `pathLength` 충돌로 TS2320이 발생할 수 있습니다. Motion만 가져온 파일에서도 재현됐습니다. 같은 환경에서 srrr API는 통과했습니다. `motion/react`도 직접 사용한다면 React 18.3.1과 19.3.1에서 통과한 Motion 15.0.3 조합을 참고하세요.

0.7.0에서는 패널과 알림, 표시 상태를 바꾸는 전환 훅의 기본 닫기 시간이 짧아졌습니다. 직접 지정한 스프링과 iOS·Android 프리셋은 이전과 같습니다. 후속 동작은 패널의 `onAfterClose` 또는 전환 훅의 `present`를 기준으로 처리하면 애니메이션 시간에 맞춰 타이머를 둘 필요가 없습니다.

`--vf-*` CSS 변수와 `data-vf-*` 선택자, 정지 위치, import 경로는 그대로 사용할 수 있습니다. 스타일시트 import는 선택 사항입니다. 브라우저 기본 스크롤바는 `scrollbar="native"`로 선택할 수 있습니다. 기존 `showHandle`도 지원합니다. 새 코드에서는 `handle={false}`로 손잡이와 여백을 함께 지우세요.

기본 UI는 브라우저 모달 대화상자, Pointer Events, ResizeObserver와 CSS 레이어를 사용합니다. iOS와 Android 프리셋은 설정을 바꿀 수 있는 웹 모션입니다. 대상 기기에서 안전 영역, 가상 키보드, 화면 읽기 도구와 스크롤을 확인하세요.

[소스 프로젝트](https://github.com/ige-dev/srrr-motion#readme)에서 `npm ci`와 `npm run dev`를 실행하고 로컬 문서의 `/ko/styling`, `/ko/api`, `/ko/nextjs`에서 직접 실습하세요.
