import { rememberStyles } from "./inline-styles.js";
import { isEditor } from "./editors.js";

// All top-layer dialogs share one page position, including nested dialogs and
// an overlap where the next panel opens before the previous one has finished.
let locks = 0;
let release: (() => void) | undefined;
let cancelRecovery: (() => void) | undefined;

export function endScrollRecovery() {
  cancelRecovery?.();
}

function holdPage(dialog: HTMLDialogElement) {
  endScrollRecovery();
  const root = document.documentElement;
  const page = location.href;
  const x = window.scrollX;
  const y = window.scrollY;
  const gap = window.innerWidth - root.clientWidth;
  const restoreStyles = rememberStyles(root.style, [
    "overflow-x",
    "overflow-y",
    "overflow-anchor",
    "padding-right",
  ]);
  const listeners = new AbortController();
  const events = { passive: true, signal: listeners.signal };
  let edited = false;

  // Some applications scroll a layout wrapper instead of the document. Only
  // record ancestors of the dialog. Lists and fields inside it must scroll freely.
  const parents: { node: HTMLElement; left: number; top: number }[] = [];
  for (let node = dialog.parentElement; node && node !== root; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth) {
      parents.push({ node, left: node.scrollLeft, top: node.scrollTop });
    }
  }
  function restorePosition() {
    if (location.href !== page || (window.visualViewport?.scale ?? 1) > 1.01) return;
    // A visual viewport offset is not document scroll. Never add it to x or y.
    if (Math.abs(window.scrollX - x) >= 0.5 || Math.abs(window.scrollY - y) >= 0.5) {
      window.scrollTo({ left: x, top: y, behavior: "instant" });
    }
    for (const { node, left, top } of parents) {
      if (node.isConnected && (node.scrollLeft !== left || node.scrollTop !== top))
        node.scrollTo({ left, top, behavior: "instant" });
    }
  }

  if (gap > 0 && getComputedStyle(root).scrollbarGutter === "auto") {
    root.style.paddingRight = parseFloat(getComputedStyle(root).paddingRight) + gap + "px";
  }
  root.style.setProperty("overflow-anchor", "none");
  root.style.setProperty("overflow", "hidden", "important");
  window.addEventListener("scroll", restorePosition, events);
  for (const { node } of parents) node.addEventListener("scroll", restorePosition, events);
  document.addEventListener(
    "focusin",
    (event) => {
      const el = event.target;
      if (el instanceof Element && (isEditor(el) || el instanceof HTMLSelectElement))
        edited = true;
    },
    events,
  );

  return () => {
    restoreStyles();
    restorePosition();
    if (!edited || location.href !== page) {
      listeners.abort();
      return;
    }

    // WebKit can pan the page again after blur and dialog.close(). Listen only
    // through that short keyboard dismissal, never through the next interaction.
    const stop = () => {
      clearTimeout(timeout);
      listeners.abort();
      cancelRecovery = undefined;
    };
    const timeout = setTimeout(stop, 600);
    cancelRecovery = stop;
    for (const type of [
      "pointerdown",
      "touchstart",
      "wheel",
      "keydown",
      "focusin",
      "popstate",
      "hashchange",
      "pagehide",
    ])
      window.addEventListener(type, stop, { ...events, capture: true });
    window.visualViewport?.addEventListener("resize", restorePosition, events);
    window.visualViewport?.addEventListener("scroll", restorePosition, events);
  };
}

export function lockScroll(dialog: HTMLDialogElement) {
  if (locks === 0) release = holdPage(dialog);
  locks++;
  return () => {
    if (--locks === 0) {
      const unlock = release;
      release = undefined;
      unlock?.();
    }
  };
}
