import Link from "./doc-link";
import { translate, type Language, href } from "./language";
import { advancedSamples } from "./motion-samples";
import { Code } from "./code";
import { Table } from "./api-table";
import { Panorama } from "./panorama";

export function PanGuide({ lang }: { lang: Language }) {
  const t = translate(lang);
  return (
    <>
      <Panorama lang={lang} />
      <h2>{t("Let go between points", "정해진 위치 사이에서 멈추기")}</h2>
      <p>
        {t(
          "Slide the view and let go. A slow drag stays close to where you left it. A quick flick glides farther. Touch the scene again to catch it, or use the range input below it. Change the coast time to zero and try the same swipe.",
          "풍경을 좌우로 밀고 손을 떼세요. 천천히 움직이면 놓은 곳 가까이, 빠르게 밀면 더 멀리 이동해 멈춥니다. 이동 중에 다시 터치하거나 아래 위치 슬라이더로 제어할 수 있습니다. 감속 시간을 0으로 바꾼 뒤 같은 동작을 해 보세요.",
        )}
      </p>
      <p>
        {t(
          "Use this for a timeline or a custom camera that can stop at any pixel. The scene draws foreground trees at full speed and the mountains at 35% of that speed. Both layers read the same value.",
          "타임라인이나 카메라처럼 어느 픽셀에서든 멈추는 화면에 적합합니다. 예제에서는 하나의 값을 사용하여 앞의 나무는 원래 속도로, 뒤의 산은 35% 속도로 움직입니다.",
        )}
      </p>
      <Code source={advancedSamples(lang).pan} name="Panorama.tsx" />
      <h2>{t("Tune the release", "손을 뗀 뒤의 이동 조절하기")}</h2>
      <p>
        {t(
          "At 500 px/s with a 280 ms time constant, the unbounded travel is 500 × 0.28 = 140 px. The hook shortens the glide near the edge. The time constant describes how quickly velocity decays, so the animation may run longer than 280 ms.",
          "초당 500px로 밀고 감속 시간을 280ms로 두면 예상 이동 거리는 500 × 0.28 = 140px입니다. 경계에 가까우면 더 짧게 이동합니다. 감속 시간은 속도가 줄어드는 정도를 정하므로 전체 애니메이션은 280ms보다 길 수 있습니다.",
        )}
      </p>
      <Table
        head={[t("Option", "설정"), t("Behavior", "동작")]}
        rows={[
          [
            "min · max · initial",
            t(
              "Two finite pixel bounds with min below max. initial defaults to 0 and is clamped into the range.",
              "유한한 픽셀 범위로 min이 max보다 작아야 합니다. initial 기본값은 0이며 범위에 맞게 조정됩니다.",
            ),
          ],
          [
            "axis · reverse",
            t(
              "Drag right on x or down on y to increase the value. Reverse flips the direction. Defaults to x and false.",
              "기본값은 x와 false입니다. 오른쪽 또는 아래로 끌면 값이 커지고 reverse를 켜면 방향이 바뀝니다.",
            ),
          ],
          [
            "timeConstant",
            t(
              "Decay time in milliseconds, 280 by default. 0 disables momentum.",
              "감속 시간입니다. 기본값은 280ms이고 0이면 관성 이동을 끕니다.",
            ),
          ],
          [
            "rubberBand · spring",
            t(
              "Maximum stretch during a pull in pixels, initially 0. A spring returns the view from an overscroll and drives start().",
              "끌 때 경계를 넘는 거리의 상한입니다. 기본값은 0px입니다. 경계 복귀와 start() 이동에 스프링을 사용합니다.",
            ),
          ],
          [
            "motion · disabled",
            t(
              "Reduced motion or instant skips momentum and stretch. disabled ignores input and movement commands. Changing bounds stops motion and clamps the current value.",
              "동작 줄이기와 instant는 관성 이동 및 끝단 탄성을 생략합니다. disabled는 입력과 이동 명령을 무시합니다. 범위 변경 시 동작을 멈추고 현재 위치를 조정합니다.",
            ),
          ],
          [
            "onUpdate · onRest",
            t(
              "Read changing pixels or receive a settled position. Use value.get() to read the initial position. stop and jump do not call onRest.",
              "움직이는 중의 위치 또는 정착한 위치를 받습니다. 처음 위치는 value.get()으로 읽습니다. stop과 jump는 onRest를 호출하지 않습니다.",
            ),
          ],
        ]}
      />
      <h2>{t("Control it from outside", "버튼과 키보드 연결하기")}</h2>
      <p>
        {t(
          "Spread dragProps onto the surface and bind value to your visual layer. Call start(px) for a spring, jump(px) for direct input, fling(pxPerSecond) to coast, or stop() to hold the current value. Give keyboard users a range input or buttons. Keep long text lists on native scrolling.",
          "움직일 영역에 dragProps를 펼치고 value를 시각 요소에 연결하세요. start(px)는 스프링, jump(px)는 즉시 이동, fling(초당 픽셀)은 관성 이동, stop()은 현재 위치에서 정지합니다. 키보드 사용자를 위해 범위 입력이나 버튼도 제공하세요. 긴 글 목록은 브라우저 기본 스크롤을 권장합니다.",
        )}
      </p>
      <p>
        <Link href={href(lang, "snap-motion")}>
          {t(
            "Need fixed stops? Try useSnapMotion.",
            "고정 위치에 멈추려면 useSnapMotion을 사용하세요.",
          )}
        </Link>
        {" · "}
        <a href="https://motion.dev/docs/react-transitions#inertia">
          {t("Motion inertia", "Motion의 관성 전환")}
        </a>
      </p>
    </>
  );
}
