import { Profiler, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BottomSheet,
  MotionFrame,
  SwipeActions,
  useFrame,
  useReorder,
  usePanMotion,
  useSnapMotion,
} from "srrr-motion";

// scripts/measure.mjs selects the production profiling build of React DOM.
const sample = { ready: false, updates: 0, commits: 0 };
Object.assign(window, { sample });

function Observer() {
  const { progress } = useFrame();
  useLayoutEffect(
    () =>
      progress.on("change", () => {
        sample.updates++;
      }),
    [progress],
  );
  return <div style={{ height: 180 }}>Travel pass</div>;
}

function Track({ pan }: { pan: boolean }) {
  const card = useRef<HTMLDivElement>(null);
  function onUpdate(x: number) {
    sample.updates++;
    if (card.current) card.current.style.transform = "translate3d(" + x + "px,0,0)";
  }
  const snap = useSnapMotion({ snapPoints: [0, 140, 280], onUpdate });
  const free = usePanMotion({ min: 0, max: 280, onUpdate });
  const { dragProps } = pan ? free : snap;
  useLayoutEffect(() => {
    sample.ready = true;
  }, []);
  return (
    <div {...dragProps} data-track="" style={{ ...dragProps.style, height: 110 }}>
      <div ref={card} style={{ width: 90, height: 90, background: "#288858" }} />
    </div>
  );
}

function Sortable() {
  const items = Array.from({ length: 10 }, (_, i) => "Stop " + (i + 1));
  const sort = useReorder({
    items,
    getKey: (item) => item,
    getLabel: (item) => item,
    onReorder: () => {},
  });
  return (
    <div>
      {items.map((item, i) => (
        <div key={item} {...sort.getItemProps(i)} style={{ height: 50 }}>
          <button {...sort.getHandleProps(i)}>{item}</button>
        </div>
      ))}
      {sort.accessibility}
    </div>
  );
}

function Widget({ swipe }: { swipe: boolean }) {
  useLayoutEffect(() => {
    const row = document.querySelector(swipe ? "[data-srrr-row]" : "[data-srrr-item]")!;
    // These widgets update DOM transforms directly. Count writes separately
    // from React commits, including when pointer events share one paint.
    const observer = new MutationObserver(() => {
      sample.updates++;
    });
    observer.observe(row, { attributes: true, attributeFilter: ["style"] });
    sample.ready = true;
    return () => observer.disconnect();
  }, [swipe]);
  return swipe ? (
    <SwipeActions side="left" label="Message" actions={<button>Save</button>} width={220}>
      Inbox
    </SwipeActions>
  ) : (
    <Sortable />
  );
}

const name = document.body.dataset.scenario;
const common = {
  label: "Test",
  defaultOpen: true,
  onAfterOpen() {
    sample.ready = true;
  },
};
function Example() {
  if (name === "Keyboard")
    return (
      <BottomSheet
        {...common}
        snapPoints={[0.62, 0.96]}
        footer={<input aria-label="Reply" style={{ height: 36 }} />}
      >
        <div style={{ height: 800 }}>Read the conversation</div>
      </BottomSheet>
    );
  if (name === "BottomSheet")
    return (
      <BottomSheet {...common} snapPoints={[0.4, 0.9]}>
        <Observer />
      </BottomSheet>
    );
  if (name === "MotionFrame")
    return (
      <MotionFrame
        {...common}
        snapPoints={[0.4, 1]}
        defaultSnapIndex={1}
        from={{ y: 400 }}
        via={[{ at: 0.4, y: 240, scale: 0.96, opacity: 1 }]}
        drag={{ handle: "Slide", distance: 400 }}
        styles={{ handle: { height: 44 }, panel: { width: 280, background: "white" } }}
      >
        <Observer />
      </MotionFrame>
    );
  if (name === "SwipeActions" || name === "useReorder")
    return <Widget swipe={name === "SwipeActions"} />;
  return <Track pan={name === "usePanMotion"} />;
}

createRoot(document.querySelector("main")!).render(
  <Profiler
    id="sample"
    onRender={() => {
      sample.commits++;
    }}
  >
    <Example />
  </Profiler>,
);
