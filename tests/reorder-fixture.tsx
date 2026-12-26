import { StrictMode, useState } from "react";
import { BottomSheet, ReorderList, FrameClose } from "srrr-motion";
import { useReorder } from "srrr-motion/motion";

function Sortable() {
  const [items, setItems] = useState(Array.from({ length: 20 }, (_, i) => "Row " + (i + 1)));
  const [reject, setReject] = useState(false);
  return (
    <BottomSheet
      label="Sort"
      defaultOpen
      motion="instant"
      snapPoints={[0.6, 0.92]}
      header={<button onClick={() => setReject(!reject)}>Veto</button>}
      footer={<FrameClose>Done</FrameClose>}
    >
      <ReorderList
        label="Reading order"
        getKey={(i) => i}
        getLabel={(i) => i}
        items={items}
        isDisabled={(i) => i === "Row 5"}
        onReorder={(next, { from, to, item }) => {
          window.changes.push(item + ":" + from + "->" + to);
          if (!reject) setItems(next);
        }}
      >
        {(item) => <div style={{ height: item === "Row 1" ? 84 : 50 }}>{item}</div>}
      </ReorderList>
    </BottomSheet>
  );
}

function Horizontal() {
  const [items, setItems] = useState(["A", "B", "C"]);
  const { getHandleProps, getItemProps, accessibility } = useReorder({
    items,
    getKey: (i) => i,
    getLabel: (i) => i,
    axis: "x",
    onReorder: setItems,
    locale: "ko",
  });
  return (
    <>
      <div dir="rtl" style={{ display: "flex", gap: 8 }}>
        {items.map((item, i) => (
          <div key={item} {...getItemProps(i)}>
            <button
              {...getHandleProps(i)}
              style={{ ...getHandleProps(i).style, width: 72, height: 48 }}
            >
              {item}
            </button>
          </div>
        ))}
      </div>
      {accessibility}
    </>
  );
}

export const reorderFixture = (
  <StrictMode>
    <Horizontal />
    <Sortable />
  </StrictMode>
);
