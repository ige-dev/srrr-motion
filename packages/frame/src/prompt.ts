import { useRef, useState } from "react";
import { useBrowserLayout } from "./browser.js";
import type { PromptProps } from "./feedback-theme.js";
import type { ChangeReason } from "./types.js";

// Retain the answer through the exit. Resolving during the click would put
// focus back on the old trigger while the next panel is already open.
export function usePrompt<Result>(
  props: Pick<PromptProps, "open" | "defaultOpen" | "onOpenChange" | "onAfterClose"> & {
    onResult?: (result: Result) => void;
  },
  cancelled: Result,
  reset: () => void,
) {
  const [local, setLocal] = useState(props.defaultOpen ?? false);
  const open = props.open ?? local;
  const [result, setResult] = useState<Result>(cancelled);
  const last = useRef(open);

  useBrowserLayout(() => {
    // A controlled parent can reject the close, or reopen before exit ends.
    // An abandoned answer must never be delivered on a later dismissal.
    if (open && result !== cancelled) setResult(cancelled);
    if (open && !last.current) reset();
    last.current = open;
  });

  function change(next: boolean, reason: ChangeReason) {
    if (props.open === undefined) setLocal(next);
    props.onOpenChange?.(next, reason);
  }
  function finish(answer: Result) {
    if (!open) return;
    setResult(answer);
    change(false, "close");
  }
  function afterClose() {
    setResult(cancelled);
    props.onResult?.(result);
    props.onAfterClose?.();
  }
  return {
    open,
    finish,
    frame: { open, onOpenChange: change, onAfterClose: afterClose },
  };
}
