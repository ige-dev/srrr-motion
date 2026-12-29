import { useId, useState } from "react";
import { controlStyle } from "./appearance.js";
import type { FrameProps, ChangeReason } from "./types.js";

type DisclosureProps = Pick<
  FrameProps,
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "trigger"
  | "triggerProps"
  | "styles"
  | "classNames"
  | "scope"
>;

export function useDisclosure(props: DisclosureProps) {
  const { open, defaultOpen = false, trigger, triggerProps, onOpenChange } = props;
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const visible = open ?? localOpen;
  const id = useId();

  function change(next: boolean, reason: ChangeReason) {
    if (visible === next) return;
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next, reason);
  }
  const button = trigger != null && (
    <button
      type="button"
      {...triggerProps}
      className={
        [props.classNames?.trigger, triggerProps?.className].filter(Boolean).join(" ") ||
        undefined
      }
      style={{ ...controlStyle, ...triggerProps?.style, ...props.styles?.trigger }}
      aria-haspopup={props.scope === "container" ? undefined : "dialog"}
      aria-expanded={visible}
      aria-controls={visible ? id : undefined}
      onClick={(event) => {
        triggerProps?.onClick?.(event);
        if (event.defaultPrevented) return;
        // A pointer click does not give buttons focus in every browser.
        if (props.scope !== "container") event.currentTarget.focus({ preventScroll: true });
        change(true, "trigger");
      }}
    >
      {trigger}
    </button>
  );
  return {
    id,
    visible,
    button,
    requestClose: (reason: ChangeReason) => change(false, reason),
  };
}
