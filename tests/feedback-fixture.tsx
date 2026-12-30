import { Profiler, StrictMode, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Confirm,
  PullToRefresh,
  Dialog,
  TimePicker,
  TimeWheel,
  SrrrMotionProvider,
  Snackbar,
  Toast,
  useFeedback,
  useToast,
  useSnackbar,
  useConfirm,
  useDialog,
  useTimePicker,
  type NoticeHandle,
} from "srrr-motion";

function Controls() {
  const api = useFeedback();
  const toast = useToast();
  const snackbar = useSnackbar();
  const confirm = useConfirm();
  const dialog = useDialog();
  const pickTime = useTimePicker();
  const job = useRef<NoticeHandle | null>(null);
  return (
    <>
      <button
        onClick={() => {
          job.current = toast("Saving", { status: "loading" });
        }}
      >
        Start toast
      </button>
      <button
        onClick={() => job.current?.update("Saved", { status: "success", duration: 0 })}
      >
        Complete toast
      </button>
      <button onClick={() => toast("Latest", { duration: 0 })}>Replace toast</button>
      <button onClick={() => job.current?.dismiss()}>Dismiss old</button>
      <button
        onClick={() => {
          snackbar("Archived", {
            duration: 0,
            action: { label: "Undo", onClick: () => window.changes.push("undo") },
          });
          const stale = snackbar("Skipped");
          snackbar("Next", { duration: 0 });
          stale.dismiss();
        }}
      >
        Show notices
      </button>
      <button
        onClick={() =>
          void confirm({
            title: "Upload?",
            successDuration: 0,
            sound: false,
            onConfirm: (signal) =>
              new Promise((resolve) => {
                window.changes.push("upload");
                signal.addEventListener("abort", () => window.changes.push("abort"));
                window.endUpload = resolve;
              }),
          }).then((value) => window.changes.push("upload:" + value))
        }
      >
        Upload
      </button>
      <button
        onClick={() => {
          void confirm({ title: "First", sound: false, successDuration: 20 }).then((value) =>
            window.changes.push("first:" + value),
          );
          void dialog({
            title: "Second",
            children: <input name="city" aria-label="City" />,
          }).then((data) => window.changes.push("second:" + (data?.get("city") ?? null)));
          void pickTime({ defaultValue: "19:15", step: 15 }).then((time) =>
            window.changes.push("time:" + time),
          );
        }}
      >
        Queue
      </button>
      <button
        onClick={() =>
          void dialog({
            title: "Note",
            placement: "bottom",
            children: (
              <label>
                Reply
                <input
                  name="reply"
                  onFocus={() => {
                    toast("Editing", { duration: 0 });
                    snackbar("Review changes", {
                      duration: 0,
                      action: { label: "Review", onClick: () => {} },
                    });
                  }}
                />
              </label>
            ),
          })
        }
      >
        Edit note
      </button>
      <button
        onClick={() =>
          void api
            .dialog({
              title: "Join",
              children: (
                <>
                  <label>
                    Code
                    <input name="code" required />
                  </label>
                  <button
                    type="button"
                    onClick={() => toast("Still editing", { duration: 0 })}
                  >
                    Show inside
                  </button>
                </>
              ),
              validate: (data) => (data.get("code") !== "123" ? "Use 123" : null),
            })
            .then((data) => window.changes.push(String(data?.get("code") ?? "cancelled")))
        }
      >
        Form
      </button>
      <button
        onClick={() =>
          void confirm({
            title: "Night",
            status: "success",
            sound: false,
            successDuration: 0,
            theme: { surface: "#281942", color: "white" },
          })
        }
      >
        Theme
      </button>
      <button
        onClick={() =>
          void api
            .confirm({ title: "Report error", status: "error" })
            .then((ok) => window.changes.push("error:" + ok))
        }
      >
        Error report
      </button>
    </>
  );
}

declare global {
  interface Window {
    endUpload: (accepted: boolean) => void;
    played: number[];
    audioContexts: number;
    pulses: number[][];
  }
}

export const feedbackFixture = (
  <StrictMode>
    <SrrrMotionProvider
      theme={{ buttonRadius: 8 }}
      themes={{ snackbar: { radius: 12 }, confirm: { width: 340 } }}
    >
      <div style={{ paddingBlock: 105 }}>
        <Controls />
      </div>
    </SrrrMotionProvider>
  </StrictMode>
);

function MountFeedback() {
  const { confirm, dialog, snackbar } = useFeedback();
  const mount = useRef(0);
  useLayoutEffect(() => {
    const id = ++mount.current;
    void confirm({ title: "Mount " + id, successDuration: 20 }).then((answer) =>
      window.changes.push("confirm " + id + " " + answer),
    );
  }, [confirm]);
  useEffect(() => {
    const id = mount.current;
    snackbar("Notice " + id, { duration: 0 });
    void dialog({ title: "Form " + id, children: <input name="name" /> }).then((form) =>
      window.changes.push("dialog " + id + " " + !!form),
    );
  }, [dialog, snackbar]);
  return <button onClick={() => void confirm({ title: "Later" })}>Next request</button>;
}

export const mountFeedbackFixture = (
  <StrictMode>
    <SrrrMotionProvider sound={false} motion="instant">
      <MountFeedback />
    </SrrrMotionProvider>
  </StrictMode>
);

function Standalone() {
  const [time, setTime] = useState("09:30");
  const [active, setActive] = useState(false);
  const tries = useRef(0);
  const keepEditing = useRef(false);
  return (
    <>
      <Toast
        trigger="Flash"
        message="Hello"
        duration={600}
        motion="instant"
        onOpenChange={(_, reason) => window.changes.push(reason)}
        onAfterClose={() => window.changes.push("gone")}
      />
      <Snackbar
        trigger="Snack"
        message="A very long entry with an exceptionallylongunbrokenpieceoftext on a narrow phone"
        duration={0}
        action={{ label: "Restore", onClick: () => window.changes.push("restored") }}
      />
      <Confirm
        trigger="Save"
        title="Save changes?"
        successDuration={0}
        onConfirm={() => ++tries.current > 1}
        onResult={(ok) => window.changes.push(String(ok))}
      />
      <Confirm trigger="Silent" status="success" sound={false} successDuration={10} />
      <Confirm trigger="Known failure" title="Failed" status="error" />
      <Confirm trigger="Known success" status="success" successDuration={0} />
      <Snackbar
        trigger="Timed"
        message="Edited"
        duration={850}
        action={{ label: "Undo", onClick: () => window.changes.push("undone") }}
      />
      <Dialog
        title="Rename"
        trigger="Change"
        open={active}
        theme={{ fontFamily: "monospace", buttonRadius: 10 }}
        onSubmit={(data) => {
          keepEditing.current = data.get("value") === "keep";
        }}
        onOpenChange={(next) => {
          if (!next && keepEditing.current) {
            keepEditing.current = false;
            window.changes.push("veto");
            return;
          }
          setActive(next);
        }}
        onResult={(data) => window.changes.push(String(data?.get("value") ?? "cancelled"))}
      >
        <label>
          Value
          <input name="value" />
        </label>
      </Dialog>
      <TimePicker
        trigger="Pick"
        title="Wake up"
        hourCycle={12}
        min="08:00"
        max="20:05"
        step={15}
        minuteOptions={{ 10: [0, 20, 40], 11: [] }}
        name="alarm"
        value={time}
        onValueChange={setTime}
        onResult={(v) => window.changes.push("picked:" + v)}
      />
      <Dialog title="Edit reminder" trigger="Sheet" placement="bottom" lang="ko">
        <label>
          이름
          <input aria-label="이름" name="name" />
        </label>
      </Dialog>
      <Profiler id="wheel" onRender={() => window.renders++}>
        <TimeWheel
          name="office"
          defaultValue="13:00"
          min="12:00"
          max="14:00"
          step={5}
          lang="ko"
          motion="instant"
        />
      </Profiler>
    </>
  );
}
export const controlledFeedbackFixture = (
  <StrictMode>
    <Standalone />
  </StrictMode>
);

const mapError = "지도를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 불러와 주세요.";
const toastIcon = (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="10" fill="#ef4848" />
  </svg>
);
const longMessage = (mapError + "\n").repeat(18) + "End";
export const overflowFeedbackFixture = (
  <SrrrMotionProvider lang="ko" motion="instant" sound={false} haptics={false}>
    <Toast
      trigger="Map error"
      status="error"
      message={mapError}
      icon={toastIcon}
      theme={{ lineHeight: 1.46 }}
      duration={0}
      closable={false}
    />
    <Toast
      trigger="Short toast"
      message="저장했어요."
      icon={toastIcon}
      duration={0}
      closable={false}
    />
    <Toast
      trigger="Custom font"
      message={"Saved to your library.\nNext item"}
      theme={{ fontFamily: "Arial, sans-serif", lineHeight: 1.8 }}
      style={{ fontSize: 20 }}
      icon={toastIcon}
      duration={0}
      closable={false}
    />
    <Toast trigger="Long toast" message={longMessage} duration={0} icon={toastIcon} />
    <Snackbar
      trigger="Long snackbar"
      message={longMessage}
      duration={0}
      action={{ label: "Retry", onClick: () => window.changes.push("retry") }}
    />
    <Confirm trigger="Report" status="error" title="Error" description={longMessage} />
    <Confirm trigger="Decision" placement="center" title="Save?" description={longMessage} />
    <Dialog trigger="Form" className="custom" title="Edit" description={longMessage} />
    <TimePicker trigger="Clock" title={longMessage} />
    <Dialog trigger="Rails" scrollbar="always" title="Edit" description={longMessage} />
  </SrrrMotionProvider>
);

// Dispatch once after the child binds its listeners, before StrictMode
// disconnects and reconnects layout effects in development.
function FirstWheelInput() {
  const started = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (started.current) return;
    started.current = true;
    for (const column of root.current!.querySelectorAll("[data-sf-column]")) {
      column.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, cancelable: true }));
    }
  }, []);
  return (
    <div ref={root}>
      <TimeWheel
        name="at"
        defaultValue="12:25"
        onValueChange={(value) => window.changes.push(value)}
      />
    </div>
  );
}

export const firstWheelFixture = (
  <StrictMode>
    <SrrrMotionProvider motion="instant">
      <FirstWheelInput />
    </SrrrMotionProvider>
  </StrictMode>
);

export const themedFeedbackFixture = (
  <StrictMode>
    <SrrrMotionProvider
      lang="ko"
      sound={false}
      motion="instant"
      theme={{ color: "#192016", surface: "#f6f8ff", radius: 18 }}
      themes={{
        confirm: { radius: 24 },
        toast: { surface: "#112233", color: "#fff" },
        timePicker: { radius: 14 },
      }}
    >
      <Toast trigger="Notice" message="저장했어요" duration={0} />
      <Confirm
        title="저장할까요?"
        trigger="Direct"
        placement="center"
        successDuration={0}
        theme={{ accent: "#004422" }}
      />
      <TimeWheel name="at" defaultValue="12:25" theme={{ radius: 20 }} />
      <Controls />
    </SrrrMotionProvider>
  </StrictMode>
);

function DefaultFeedback() {
  const { confirm, dialog, snackbar, toast } = useFeedback();
  const refreshAttempts = useRef(0);
  function record(form: FormData | null) {
    window.changes.push(String(form?.get("time") ?? form?.get("alarm")));
  }

  return (
    <div style={{ paddingTop: 80, minHeight: "180vh" }}>
      <Dialog trigger="Day" title="Set time" time onResult={record} />
      <Dialog
        trigger="Period"
        title="Set time"
        hourCycle={12}
        time={{ defaultValue: "00:00", name: "alarm" }}
        onResult={record}
      />
      <button
        onClick={() => void dialog({ title: "Quick time", hourCycle: 12 }).then(record)}
      >
        Quick
      </button>
      <Dialog
        trigger="Book"
        title="Book a slot"
        time={{ defaultValue: "18:20" }}
        onResult={record}
        onSubmit={() =>
          new Promise<boolean>((resolve) => {
            window.endUpload = resolve;
          })
        }
      />
      <Dialog trigger="Required" title="Details" theme={{ fieldRadius: 9 }}>
        <input aria-label="A" name="a" required />
        <input aria-label="B" name="b" required />
      </Dialog>
      <Confirm
        trigger="Question"
        title="Save?"
        description="Your settings are ready."
        onResult={(ok) => window.changes.push(String(ok))}
      />
      <button
        onClick={() =>
          void confirm({ status: "success", theme: { successSize: 74, radius: 23 } })
        }
      >
        Success
      </button>
      <button
        onClick={() =>
          void confirm({
            status: "error",
            title: "Could not save",
            description:
              "A long error message with a veryveryveryveryveryveryveryveryveryveryverylongrequestidentifier on a narrow phone.",
            theme: { danger: "#c21b19" },
          })
        }
      >
        Failure
      </button>
      <button onClick={() => toast("Saved", { status: "success", duration: 0 })}>
        Toast success
      </button>
      <Toast trigger="Info" message="Information" status="info" duration={0} />
      <Snackbar trigger="Plain" message="No status" duration={0} />
      <Toast trigger="Loading" message="Saving" status="loading" />
      <Snackbar
        trigger="Muted result"
        message="Saved quietly"
        status="success"
        sound={{ success: false }}
        duration={0}
      />
      <button onClick={() => toast("Failed", { status: "error", duration: 0 })}>
        Toast error
      </button>
      <button onClick={() => snackbar("Retry later", { status: "error", duration: 0 })}>
        Snack error
      </button>
      <button onClick={() => snackbar("Updated", { status: "success", duration: 0 })}>
        Snack success
      </button>
      <button
        onClick={() =>
          toast("Quiet", { status: "error", sound: false, haptics: false, duration: 0 })
        }
      >
        Quiet
      </button>
      <button
        onClick={() =>
          toast("Native", {
            status: "error",
            sound: false,
            haptics: async (outcome) => {
              window.changes.push(outcome);
              throw new Error("Bridge unavailable");
            },
            duration: 0,
          })
        }
      >
        Bridge
      </button>
      <button type="button">Other</button>
      <PullToRefresh
        label="Updates"
        onRefresh={() => {
          if (!refreshAttempts.current++) throw new Error("Try again");
        }}
      >
        <p>Pull for updates</p>
      </PullToRefresh>
    </div>
  );
}
export const defaultFeedbackFixture = (
  <StrictMode>
    <SrrrMotionProvider>
      <DefaultFeedback />
    </SrrrMotionProvider>
  </StrictMode>
);
