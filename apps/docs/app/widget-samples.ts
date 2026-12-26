import type { Language } from "./language";

export function widgetSamples(lang: Language) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  return {
    scroll: `import { BottomSheet, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <BottomSheet label="${t("Stops", "정류장")}" trigger="${t("Open stops", "정류장 열기")}"
      snapPoints={[0.45, 0.9]} scrollbar="auto"
      header={<strong>${t("Route", "노선")}</strong>}
      footer={<FrameClose>${t("Done", "완료")}</FrameClose>}>
      {Array.from({ length: 40 }, (_, i) => (
        <p key={i}>${t("Stop", "정류장")} {i + 1}</p>
      ))}
    </BottomSheet>
  );
}`,
    standalone: `import { ScrollArea } from "srrr-motion";

export default function Notes() {
  return (
    <ScrollArea label="${t("Notes", "메모")}" scrollbar="always"
      style={{ maxHeight: 180 }}>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i}>${t("Note", "메모")} {i + 1}</p>
      ))}
    </ScrollArea>
  );
}`,
    reorder: `"use client";

import { useState } from "react";
import { ReorderList } from "srrr-motion";

export default function Playlist() {
  const [songs, setSongs] = useState(["Dawn", "Sunrise", "Noon"]);
  return (
    <ReorderList
      label="${t("Play next", "다음 재생")}" locale="${lang}"
      items={songs}
      getKey={song => song}
      getLabel={song => song}
      onReorder={setSongs}
    />
  );
}`,
    headless: `"use client";

import { useState } from "react";
import { useReorder } from "srrr-motion/motion";

export default function Stops() {
  const [items, setItems] = useState([
    { id: "park", name: "${t("Park", "공원")}" },
    { id: "pier", name: "${t("Pier", "선착장")}" },
    { id: "hill", name: "${t("Hill", "언덕")}" },
  ]);
  const sort = useReorder({
    items, locale: "${lang}",
    getKey: item => item.id,
    getLabel: item => item.name,
    onReorder: setItems,
  });

  return (
    <>
      <ul aria-label="${t("Route", "노선")}">
        {items.map((item, i) => (
          <li key={item.id} {...sort.getItemProps(i)}>
            {item.name}
            <button {...sort.getHandleProps(i)}>${t("Move", "이동")}</button>
          </li>
        ))}
      </ul>
      {sort.accessibility}
    </>
  );
}`,
    swipe: `"use client";

import { useState } from "react";
import { SwipeActions } from "srrr-motion";

export default function Message() {
  const [saved, setSaved] = useState(false);
  return (
    <SwipeActions label="${t("Message actions", "메시지 작업")}" width={96}
      actions={
        <button style={{ flex: 1 }} onClick={() => setSaved(!saved)}>
          {saved ? "${t("Undo", "취소")}" : "${t("Save", "저장")}"}
        </button>
      }>
      {saved ? "${t("Saved", "저장됨")}" : "${t("A new message", "새 메시지")}"}
    </SwipeActions>
  );
}`,
    refresh: `"use client";

import { useState } from "react";
import { PullToRefresh } from "srrr-motion";

export default function Feed() {
  const [version, setVersion] = useState(1);

  async function load(signal: AbortSignal) {
    await new Promise(resolve => setTimeout(resolve, 700));
    if (!signal.aborted) setVersion(v => v + 1);
  }

  return (
    <PullToRefresh label="${t("Activity", "활동")}" locale="${lang}"
      style={{ height: 260 }} onRefresh={load}>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>${t("Update", "새 소식")} {version} · {i + 1}</p>
      ))}
    </PullToRefresh>
  );
}`,
    customRefresh: `"use client";

import { ScrollArea } from "srrr-motion";
import { usePullToRefresh } from "srrr-motion/motion";

export default function Updates() {
  const { viewportRef, state, refresh, cancel } = usePullToRefresh({
    async onRefresh(signal) {
      const result = await fetch("/api/updates", { signal });
      if (!result.ok) throw new Error("Could not refresh");
      // ${t("Read the response and update your list here.", "여기서 응답을 읽고 목록을 갱신하세요.")}
    },
  });
  return (
    <>
      <button onClick={state === "refreshing" ? cancel : refresh}>
        {state === "refreshing" ? "${t("Cancel", "취소")}" : "${t("Refresh", "새로고침")}"}
      </button>
      <ScrollArea label="${t("Updates", "새 소식")}" style={{ height: 240 }}
        viewportRef={viewportRef}>
        <p role="status">{state}</p>
      </ScrollArea>
    </>
  );
}`,
    segments: `"use client";

import { useState } from "react";
import { SegmentedControl } from "srrr-motion";

export default function Period() {
  const [period, setPeriod] = useState("week");
  return (
    <>
      <SegmentedControl label="${t("Period", "기간")}" value={period}
        onValueChange={setPeriod}
        items={[
          { value: "day", label: "${t("Day", "일간")}" },
          { value: "week", label: "${t("Week", "주간")}" },
          { value: "month", label: "${t("Month", "월간")}" },
        ]}
      />
      <p>{period}</p>
    </>
  );
}`,
    core: `import { createSpring, createMotionPath, pathStyle, motionPresets } from "srrr-motion/core";

export default function Page() {
  const curve = createSpring({ from: 0, to: 1, spring: motionPresets.ios.spring });
  const path = createMotionPath({
    from: { y: 80, opacity: 0 },
    via: [{ at: 0.6, opacity: 1 }],
    to: { y: 0 },
  });
  const { value } = curve.sample(120);
  return <div style={pathStyle(path, value)}>${t("At 120 ms", "120ms 시점")}</div>;
}`,
    replay: `"use client";

import { useEffect, useRef } from "react";
import { createSpring, createMotionPath, pathStyle } from "srrr-motion/core";

const path = createMotionPath({
  from: { x: 0, scale: 0.8, opacity: 1 },
  via: [{ at: 0.5, y: -20 }],
  to: { x: 170 },
});

export default function Jump() {
  const dot = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function play() {
    cancelAnimationFrame(frame.current);
    const curve = createSpring({ from: 0, to: 1 });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    function tick(now: number) {
      const step = curve.sample(now - start);
      if (!dot.current) return;
      const pose = pathStyle(path, reduced ? 1 : step.value);
      dot.current.style.transform = pose.transform;
      if (!step.done && !reduced) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <div style={{ paddingTop: 24 }}>
      <div ref={dot} style={{ width: 24, height: 24, borderRadius: 12,
        background: "#288858", ...pathStyle(path, 0) }} />
      <button onClick={play}>${t("Replay", "다시 재생")}</button>
    </div>
  );
}`,
    gesture: `import { beginGesture, snapStops } from "srrr-motion/core";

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
}`,
  };
}
