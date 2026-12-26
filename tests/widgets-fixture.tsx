import { StrictMode, useState } from "react";
import {
  BottomSheet,
  FrameClose,
  PullToRefresh,
  SwipeActions,
  SegmentedControl,
} from "srrr-motion";

declare global {
  interface Window {
    endRefresh: (fail: boolean) => void;
  }
}

function Widgets() {
  const [result, setResult] = useState("Initial");
  return (
    <BottomSheet
      label="Widgets"
      defaultOpen
      snapPoints={[0.8, 0.95]}
      motion="instant"
      footer={<FrameClose>Close</FrameClose>}
    >
      <SegmentedControl
        label="Selection"
        items={[
          { value: "a", label: "A" },
          { value: "b", label: "B", disabled: true },
          { value: "c", label: "C" },
        ]}
        onValueChange={(selected) => window.changes.push(selected)}
      />
      <SwipeActions
        label="Options"
        width={112}
        actions={
          <button style={{ flex: 1 }} onClick={() => setResult("Archived")}>
            Archive
          </button>
        }
      >
        Message
      </SwipeActions>
      <SwipeActions
        label="Left options"
        side="left"
        width={100}
        defaultOpen
        actions={<button>Pin</button>}
      >
        Thread
      </SwipeActions>
      <div role="status" data-result="">
        {result}
      </div>
      <PullToRefresh
        label="Entries"
        style={{ height: 260 }}
        threshold={68}
        onRefresh={(signal) =>
          new Promise<void>((resolve, reject) => {
            window.changes.push("request");
            signal.addEventListener("abort", () => window.changes.push("aborted"));
            window.endRefresh = (fail) => {
              if (fail) reject(new Error("retry"));
              else resolve();
            };
          })
        }
        onError={() => window.changes.push("error")}
      >
        <div style={{ height: 800 }}>Rows</div>
      </PullToRefresh>
    </BottomSheet>
  );
}

export const widgetsFixture = (
  <StrictMode>
    <Widgets />
  </StrictMode>
);
