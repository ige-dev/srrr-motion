import { rememberStyles } from "./inline-styles.js";
import { isEditor, isIOSWebKit } from "./editors.js";
import { resolveKeyboardViewport } from "./keyboard.js";
import { pendingIOSPan } from "./ios-focus.js";

// All top-layer dialogs share one page position, including nested dialogs and
// an overlap where the next panel opens before the previous one has finished.
let locks = 0;
let release: (() => void) | undefined;
let cancelRecovery: (() => void) | undefined;

export function endScrollRecovery() {
  cancelRecovery?.();
}

// iOS may move the document on the compositor before a scroll listener can run.
// Give the body its own stationary viewport, retaining the root's scroll range
// and the reading position of both normal content and sticky elements.
function pinPage(root: HTMLElement, x: number, y: number) {
  const body = document.body;
  const css = getComputedStyle(body);
  if (
    document.scrollingElement !== root ||
    body.scrollTop !== 0 ||
    body.scrollLeft !== 0 ||
    (window.visualViewport?.scale ?? 1) !== 1 ||
    css.position === "fixed"
  )
    return;
  // A body's first margin may collapse with the first article. Use a real
  // line of content as the reference, skipping fixed and sticky chrome.
  const anchor = Array.from(body.children).find(
    (node) =>
      node instanceof HTMLElement &&
      node.offsetHeight > 0 &&
      /^(static|relative)$/.test(getComputedStyle(node).position),
  );
  const top = anchor?.getBoundingClientRect().top;
  const box = body.getBoundingClientRect();
  const left = box.left + x - parseFloat(css.marginLeft);
  const right = root.clientWidth - box.right - x - parseFloat(css.marginRight);
  const paddingTop = parseFloat(css.paddingTop);
  const paddingBottom = parseFloat(css.paddingBottom);
  const restoreRoot = rememberStyles(root.style, ["min-height", "min-width"]);
  const restoreBody = rememberStyles(body.style, [
    "position",
    "top",
    "bottom",
    "left",
    "right",
    "height",
    "min-height",
    "overflow-x",
    "overflow-y",
    "margin-top",
    "margin-bottom",
    "padding-top",
    "padding-bottom",
    "--vf-viewport-top",
  ]);
  const height = root.scrollHeight;
  const width = root.scrollWidth;
  if (height > root.clientHeight)
    root.style.setProperty("min-height", height + "px", "important");
  // For a wide article, imposing its full width can resize the layout
  // viewport (and vw units) as the dialog opens. Only reserve a used axis.
  if (x !== 0 && width > root.clientWidth)
    root.style.setProperty("min-width", width + "px", "important");
  body.style.setProperty("position", "fixed", "important");
  const visual = window.visualViewport;
  const pan = "--vf-viewport-top";
  body.style.setProperty(pan, "0px");
  body.style.setProperty(
    "inset",
    `var(${pan}) ${right}px calc(0px - var(${pan})) ${left}px`,
    "important",
  );
  body.style.setProperty("height", "auto", "important");
  body.style.setProperty("min-height", "0", "important");
  body.style.setProperty("overflow", "hidden", "important");
  // The scrollport must reach both edges, even with default body margins.
  body.style.setProperty("margin-top", "0", "important");
  body.style.setProperty("margin-bottom", "0", "important");
  const offset =
    anchor && top != null ? body.scrollTop + anchor.getBoundingClientRect().top - top : y;
  const target = Math.max(0, offset);
  if (offset < 0)
    body.style.setProperty("padding-top", paddingTop - offset + "px", "important");
  const missing = target - (body.scrollHeight - body.clientHeight);
  if (missing > 0)
    body.style.setProperty("padding-bottom", paddingBottom + missing + "px", "important");
  function keepReadingPosition() {
    if (Math.abs(body.scrollTop - target) >= 0.5 || Math.abs(body.scrollLeft - x) >= 0.5)
      body.scrollTo({ left: x, top: target, behavior: "instant" });
  }
  keepReadingPosition();
  // In iOS the visible window can move over a stationary layout viewport.
  // Move both edges together so scrolling content and sticky bars stay put.
  // A fixed app header can use the same offset without a separate listener.
  let visibleTop = 0;
  let released = false;
  function followPan() {
    if (released || !visual || !innerHeight || !innerWidth) return;
    const top =
      visual.scale === 1 && visual.offsetTop > 0
        ? resolveKeyboardViewport({
            width: innerWidth,
            height: innerHeight,
            scrollY: Math.max(y, window.scrollY),
            visual,
          }).top
        : 0;
    if (pendingIOSPan(visual, top, followPan)) return;
    if (visibleTop === top) return;
    visibleTop = top;
    body.style.setProperty(pan, top + "px");
  }
  const release = () => {
    released = true;
    body.removeEventListener("scroll", keepReadingPosition);
    visual?.removeEventListener("resize", followPan);
    visual?.removeEventListener("scroll", followPan);
    restoreBody();
    restoreRoot();
  };
  // An app may already constrain the body (e.g. a dedicated scroll host).
  // Keep its layout if this viewport cannot represent the same position.
  if (Math.abs(body.scrollTop - target) > 1 || Math.abs(body.scrollLeft - x) > 1) {
    release();
    return;
  }
  body.addEventListener("scroll", keepReadingPosition, { passive: true });
  visual?.addEventListener("resize", followPan, { passive: true });
  visual?.addEventListener("scroll", followPan, { passive: true });
  followPan();
  return { release, isPanned: () => visibleTop > 0 };
}

function holdPage(dialog: HTMLDialogElement, hasEditor: boolean) {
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
    "overscroll-behavior-y",
    "padding-right",
  ]);
  const listeners = new AbortController();
  const events = { passive: true, signal: listeners.signal };
  let edited = false;
  const ios = isIOSWebKit();
  let pin: ReturnType<typeof pinPage>;
  function restorePage() {
    pin?.release();
    pin = undefined;
    // Releasing html first promotes the body's overflow to the viewport,
    // which would reset the pinned article's scrollTop before the last frame.
    restoreStyles();
  }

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
      if (pin && node === document.body) continue;
      if (node.isConnected && (node.scrollLeft !== left || node.scrollTop !== top))
        node.scrollTo({ left, top, behavior: "instant" });
    }
  }

  if (gap > 0 && getComputedStyle(root).scrollbarGutter === "auto") {
    root.style.paddingRight = parseFloat(getComputedStyle(root).paddingRight) + gap + "px";
  }
  root.style.setProperty("overflow-anchor", "none");
  root.style.setProperty("overscroll-behavior-y", "none");
  root.style.setProperty("overflow", "hidden", "important");
  if (ios && hasEditor) pin = pinPage(root, x, y);
  window.addEventListener("scroll", restorePosition, events);
  for (const { node } of parents) node.addEventListener("scroll", restorePosition, events);
  document.addEventListener(
    "focusin",
    (event) => {
      const el = event.composedPath()[0];
      if (el instanceof Element && (isEditor(el) || el instanceof HTMLSelectElement)) {
        edited = true;
        // Editors can also arrive asynchronously or in a nested dialog.
        if (ios && !pin && isEditor(el)) pin = pinPage(root, x, y);
      }
    },
    events,
  );

  return () => {
    // With reduced motion the dialog can disappear before iOS has moved
    // the visible window back. Keep only an actual pan until it reaches zero.
    const recover = edited && location.href === page;
    if (!recover || !pin?.isPanned()) restorePage();
    restorePosition();
    if (!recover) {
      listeners.abort();
      return;
    }

    // WebKit can pan the page again after blur and dialog.close(). Listen only
    // through that short keyboard dismissal, never through the next interaction.
    const stop = () => {
      clearTimeout(timeout);
      listeners.abort();
      cancelRecovery = undefined;
      if (pin) restorePage();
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
    const settle = () => {
      if (pin && !pin.isPanned()) restorePage();
      restorePosition();
    };
    window.visualViewport?.addEventListener("resize", settle, events);
    window.visualViewport?.addEventListener("scroll", settle, events);
  };
}

export function lockScroll(dialog: HTMLDialogElement, hasEditor: boolean) {
  if (locks === 0) release = holdPage(dialog, hasEditor);
  locks++;
  return () => {
    if (--locks === 0) {
      const unlock = release;
      release = undefined;
      unlock?.();
    }
  };
}
