import { useRef, useState, type MouseEvent } from "react";
import { endScrollRecovery } from "./scroll-lock.js";
import { useBrowserLayout } from "./browser.js";

// Collect only ordinary, same-window navigations. Other browsing contexts,
// downloads and application-cancelled clicks belong to the original handler.
function destination(event: MouseEvent<HTMLElement>) {
  const { target, currentTarget } = event;
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    !(target instanceof Element) ||
    target.closest("dialog, [data-vf-layer]") !== currentTarget
  )
    return;

  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (
    !(link instanceof HTMLAnchorElement) ||
    !currentTarget.contains(link) ||
    link.hasAttribute("download")
  )
    return;
  const doc = link.ownerDocument;
  const context = link.target || doc.querySelector("base[target]")?.getAttribute("target");
  if (context && context.toLowerCase() !== "_self") return;
  if (link.protocol !== "http:" && link.protocol !== "https:") return;

  // A detached anchor follows browser URL, fragment and referrer semantics. It
  // cannot click the original React handlers twice or enter another open frame.
  const next = doc.createElement("a");
  next.href = link.href;
  next.target = "_self";
  next.referrerPolicy = link.referrerPolicy;
  next.rel = link.rel;
  return () => next.click();
}

export function useFrameExit(
  open: boolean,
  present: boolean,
  close: (() => void) | undefined,
  onAfterClose?: () => void,
  closeOnNavigate = true,
) {
  const opened = useRef(false);
  const [pending, setPending] = useState<{ run: () => void } | null>(null);

  // A controlled parent can veto closing. Check the accepted open prop in
  // the same commit, and discard pending work if the panel reopens mid-exit.
  useBrowserLayout(() => {
    if (open) {
      opened.current = true;
      if (pending) setPending(null);
    } else if (!present && opened.current) {
      opened.current = false;
      if (pending) {
        endScrollRecovery();
        setPending(null);
      }
      onAfterClose?.();
      pending?.run();
    }
  }, [open, present, pending, onAfterClose]);

  function closeThen(run: () => void) {
    if (!open || !close || pending) return;
    setPending({ run });
    close();
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    const navigate = destination(event);
    if (!navigate) return;
    event.preventDefault();
    closeThen(navigate);
  }

  return { closeThen, onClick: close && closeOnNavigate ? onClick : undefined };
}
