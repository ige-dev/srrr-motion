# 데모 리소스

패키지에는 워드마크 SVG가 포함됩니다. 데모 미디어와 문서용 폰트, 미리보기 이미지는 설치 파일에 포함되지 않습니다.

| 파일 | 제작 및 용도 |
| --- | --- |
| `apps/docs/public/horizon.webp` | 내장 이미지 생성 도구로 만든 일러스트를 WebP로 인코딩했습니다. 배경과 앨범 커버가 같은 파일을 사용합니다. |
| `apps/docs/public/horizon.mp3` | Sound로 만든 42초 길이의 오리지널 연주곡 Violet Horizon입니다. 사용자가 재생 버튼을 누르면 재생합니다. |
| `apps/docs/public/alps.svg`, `tokyo.svg`, `bali.svg` | 모션 랩의 탑승권과 알림 목록용으로 직접 그린 벡터 풍경입니다. 외부 이미지 요청 없이 동작합니다. |
| `apps/docs/public/ridge.svg`, `shore.svg` | 자유 드래그와 원근감을 보여주기 위해 산과 호수, 숲 풍경을 두 장의 SVG로 직접 그렸습니다. |
| `apps/docs/app/icon.svg`, `packages/frame/brand/srrr.svg` | 10번 시안의 벡터 심볼과 워드마크입니다. 세 곡선의 색은 `#5CBD81`, `#288858`, `#1C6646`이며 글자는 외부 폰트에 의존하지 않습니다. 패키징할 때 워드마크를 `apps/docs/public/srrr.svg`로 복사합니다. |
| `assets/interactions.png`, `assets/github-preview.png` | 실제 BottomSheet와 SwipeActions를 렌더링하고 createSpring으로 위치를 계산해 그린 화면입니다. 지도는 예제용으로 그린 도식입니다. |

Inter Variable과 Pretendard Variable은 npm 패키지에서 제공하며 인터페이스 아이콘은 Lucide React를 사용합니다. 폰트 및 아이콘의 라이선스는 각 패키지를 참고하세요.

## 이미지 생성 프롬프트

```text
Use case: illustration-story
Asset type: full bleed horizontal 3:2 scenic background art for an instrumental album, no typography anywhere.
Primary request: Create a striking atmospheric alpine mountain lake at violet dusk. Contemporary Japanese landscape illustration meets a refined screenprint art poster. Layered silhouettes of indigo and periwinkle mountains and tree-covered slopes, a few tall silhouetted fine firs arching up at the far left and far right, a glowing pale apricot round sun just above a distant central mountain saddle, three tiny delicate black birds gracefully flying to the upper right of it. A wide still lake reflecting the sun in delicate ripples. Sky gradients from rich cornflower violet to lilac to warm blush pink and soft apricot along the horizon, thin long painterly pink wisps of clouds, a few specks of stars. Deep blue-purple forest foreground. Airy and majestic. Subtle very fine grain and richly detailed edges, beautifully layered, deliberate horizontal shapes. Dreamy, luminous and restrained, not photoreal.
Composition: Horizon at 45% of frame height, sun centered at x 50% y 28%, sky fills top third, iconic central silhouette visible within top half. Central lower half should be deep violet water and reflections, flanked by dark wooded banks at sides. No people, no boats, no buildings, no text, no design elements, no logo, no watermark, no borders.
```
