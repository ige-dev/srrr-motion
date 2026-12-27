import { rememberStyles } from "./inline-styles.js";
import { isEditor, isIOSWebKit } from "./editors.js";
import { resolveKeyboardViewport, type KeyboardBehavior } from "./keyboard.js";
import { beginIOSFocus, focusIOSEditor, pendingIOSPan } from "./ios-focus.js";

type VirtualKeyboard = EventTarget & { readonly boundingRect: DOMRectReadOnly };
type KeyboardSize = { width: number; height: number; inset: number; time: number };
type KeyboardOpening = {
  start: number;
  inset: number;
  safeBottom: number;
  measured: boolean;
  waitingForBar?: boolean;
};
type FitSheet = (
  mode: KeyboardBehavior,
  available: number,
  before: number,
  required: number,
) => void;

// Some browsers deliver one resize at the end of the system animation.
// Reuse a measured size only within this page and an identical viewport.
let lastKeyboard: KeyboardSize | undefined;
const liftDurationMs = 160;
const keyboardStep = 120;

function toolbarRange(height: number) {
  return Math.min(64, height * 0.12);
}

function recentInset(width: number, height: number, time: number) {
  if (!lastKeyboard || lastKeyboard.width !== width || lastKeyboard.height !== height)
    return 0;
  return time - lastKeyboard.time < 60_000 ? lastKeyboard.inset : 0;
}

function activeEditor(layer: HTMLElement) {
  const root = layer.getRootNode() as Document | ShadowRoot;
  const node = root.activeElement;
  if (!isEditor(node) || !layer.contains(node)) return null;
  // A dialog can be nested inside a region. Only its own editor drives its layout.
  if (node.closest("dialog, [data-vf-layer]") !== layer) return null;
  return node;
}

// Mobile WebKit sends a compatibility mousedown after a tap, before it
// centers the newly focused field. Let it place the caret and fire the
// normal click, but give the panel control of scrolling first. A swipe
// never produces this event. Don't interrupt selection or an existing edit.
function tappedEditor(event: MouseEvent, layer: HTMLElement) {
  if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return;
  const target = event.composedPath()[0];
  if (!(target instanceof Element)) return;
  const field = target instanceof HTMLLabelElement ? target.control : target;
  if (
    isEditor(field) &&
    field.closest("dialog, [data-vf-layer]") === layer &&
    !field.closest("[inert]")
  )
    return field;
}

function editingRect(node: HTMLElement) {
  if (node.isContentEditable) {
    const selection = node.ownerDocument.getSelection();
    if (selection?.rangeCount && node.contains(selection.focusNode)) {
      const caret = selection.getRangeAt(0).getBoundingClientRect();
      if (caret.height) return caret;
    }
  }
  return node.getBoundingClientRect();
}

// Landscape Chrome with the keyboard and suggestion bar can leave less than
// three rows of text. Let a tall textarea scroll internally until space returns.
function fitTextarea(node: HTMLTextAreaElement, space: number) {
  const height = node.offsetHeight;
  if (height <= space) return;
  const { style } = node;
  const restore = rememberStyles(style, ["max-height", "min-height", "overflow-y"]);
  const css = getComputedStyle(node);
  const verticalEdges =
    css.boxSizing === "border-box"
      ? 0
      : parseFloat(css.paddingTop) +
        parseFloat(css.paddingBottom) +
        parseFloat(css.borderTopWidth) +
        parseFloat(css.borderBottomWidth);
  const resize = (available: number, typed = false) => {
    const pixels = Math.max(1, Math.floor(available - verticalEdges - 8));
    if (style.maxHeight !== pixels + "px") {
      style.minHeight = "0";
      style.maxHeight = pixels + "px";
      style.overflowY = "auto";
    } else if (!typed) return;
    // Some mobile IMEs leave the last line partly under the bottom padding.
    // Never move the viewport away from a selection or a mid-text edit.
    if (node.selectionStart === node.textLength) node.scrollTop = node.scrollHeight;
  };
  resize(space);
  return { height, resize, restore };
}

// Scroll each clipping ancestor from the inside out. scrollIntoView can also move
// the document behind a dialog and displace an already visible pinned footer.
function revealEditor(editor: HTMLElement, layer: HTMLElement, top: number, bottom: number) {
  for (let parent = editor.parentElement; parent; parent = parent.parentElement) {
    if (parent.scrollHeight > parent.clientHeight && parent.clientHeight) {
      const style = getComputedStyle(parent);
      if (/^(auto|scroll)$/.test(style.overflowY)) {
        const rect = parent.getBoundingClientRect();
        const field = editingRect(editor);
        const innerTop = rect.top + parent.clientTop;
        const innerBottom = innerTop + parent.clientHeight;
        let start = Math.max(top, innerTop);
        let end = Math.min(bottom, innerBottom);
        // A nested scroll area can initially be outside the visible part of
        // its parent. Reveal the field in this area before moving the parent.
        if (end - start < Math.min(field.height, parent.clientHeight, bottom - top)) {
          start = innerTop;
          end = innerBottom;
        }
        const padding = Math.min(12, Math.max(0, (end - start - field.height) / 2));
        const above = field.top - start - padding;
        const below = field.bottom - end + padding;
        // For an editor taller than the window, keep the visible part stable.
        // Alternating between the top and bottom on each resize causes jitter.
        const delta =
          field.height > end - start
            ? Math.max(above, 0) + Math.min(below, 0)
            : above < 0
              ? above
              : below > 0
                ? below
                : 0;
        if (Math.abs(delta) >= 1) parent.scrollTop += delta;
      }
    }
    if (parent === layer) break;
  }
}

/**
 * Subscribe only for the lifetime of an open layer. Browser viewport events and
 * element resizes are coalesced without committing React state on each frame.
 */
export function followKeyboard(
  layer: HTMLElement,
  behavior: KeyboardBehavior,
  fitSheet?: FitSheet,
) {
  if (behavior === "none") return;
  const visual = window.visualViewport;
  const keyboard = (navigator as Navigator & { virtualKeyboard?: VirtualKeyboard })
    .virtualKeyboard;
  const scope = layer.dataset.vfLayer;
  const container = scope === "container" ? layer.parentElement : null;
  const body = layer.querySelector<HTMLElement>(
    ":scope > [data-vf-panel] > [data-vf-stack] > [data-vf-body]",
  );
  const surface = layer.querySelector<HTMLElement>(":scope > [data-vf-surface]");
  const stack = body?.parentElement;
  const slots = stack
    ? Array.from(
        stack.querySelectorAll<HTMLElement>(
          ':scope > [data-vf-handle="inline"], :scope > [data-vf-header], :scope > [data-vf-footer]',
        ),
      )
    : [];
  const original = {
    top: layer.style.top,
    left: layer.style.left,
    bottom: layer.style.bottom,
    width: layer.style.width,
    height: layer.style.height,
    maxHeight: layer.style.maxHeight,
    overflowY: layer.style.overflowY,
  };
  let layoutWidth = window.innerWidth;
  let baseline = window.innerHeight;
  const ios = !container && isIOSWebKit();
  const touch =
    !container &&
    (ios ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(any-pointer: coarse)").matches);
  let openingHeight = 0;
  let finish = 0;
  let tapped: HTMLElement | undefined;
  let endFocus: (() => void) | undefined;
  let opening: KeyboardOpening | undefined;
  let startup: { start: number; height: number; provisional: boolean } | undefined;
  let previousHeight = 0;
  let raised = false;
  let frame = 0;
  let editor: HTMLElement | null = null;
  let textarea: ReturnType<typeof fitTextarea>;
  let typed = false;
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
  const controller = new AbortController();
  const events = { signal: controller.signal, passive: true };

  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => update());
  }

  function endOpening() {
    clearTimeout(finish);
    openingHeight = 0;
    opening = undefined;
    startup = undefined;
    if (surface) layer.style.removeProperty("--vf-focus-height");
    layer.style.removeProperty("--vf-focus-bottom");
  }

  function settleOpening() {
    const missed = opening?.inset && !opening.measured;
    if (missed) lastKeyboard = undefined;
    const refresh = missed || startup?.height || window.innerHeight > openingHeight;
    endOpening();
    if (refresh) schedule();
  }

  function focusChanged() {
    schedule();
    if (!touch) return;
    endOpening();
    const field = activeEditor(layer);
    if (ios && field) layer.setAttribute("data-vf-ios-editing", "");
    if (raised || !field) return;
    // The browser toolbar can retract a frame before the keyboard appears.
    // Do not let that extra height pull the panel down first. A hardware
    // keyboard still gets the full window when the transition has settled.
    openingHeight = baseline;
    // WebKit may recompute auto margins before the first resize event.
    if (surface) layer.style.setProperty("--vf-focus-height", baseline + "px");
    // Android can clear the navigation inset before it sends a resize.
    // Start with the resting inset and subtract only the space actually lost.
    const safe = getComputedStyle(layer).getPropertyValue("--vf-bottom-safe");
    if (parseFloat(safe) > 0) layer.style.setProperty("--vf-focus-bottom", safe);
    if (tapped === field && field.getAttribute("virtualkeyboardpolicy") !== "manual")
      startup = { start: performance.now(), height: 0, provisional: false };
    // A numeric keyboard, picker or third-party editor may have a different size.
    if (
      startup &&
      (!field.inputMode || field.inputMode === "text") &&
      (!(field instanceof HTMLInputElement) || field.type === "text") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      opening = {
        start: startup.start,
        inset: recentInset(layoutWidth, baseline, startup.start),
        safeBottom: parseFloat(safe) || 0,
        measured: false,
      };
    }
    tapped = undefined;
    // The system may report its first size well after the animation has ended.
    // This is a fallback only. Real geometry takes effect as soon as it arrives.
    finish = window.setTimeout(settleOpening, opening ? 1100 : 450);
  }

  // Android can briefly report the whole window between two keyboard sizes
  // (e.g. 425 → 808 → 472). Only protect the first step when the navigation
  // bar moves or the keyboard reopens with an extra row above the keys.
  // An ordinary expansion, blur or rotation immediately ends the guard.
  function stableHeight(height: number, layoutHeight: number) {
    if (!startup) return height;
    const toolbar = toolbarRange(openingHeight);
    if (openingHeight - layoutHeight > 1) startup.provisional = true;
    const inset = openingHeight - height;
    if (startup.height) {
      if (startup.provisional && inset <= toolbar) return startup.height;
      if (height > startup.height) startup = undefined;
      else startup.height = height;
      return height;
    }
    if (inset <= toolbar) return height;
    const extra = previousHeight - height;
    const extraRow = extra > 1 && extra <= toolbar;
    const elapsed = performance.now() - startup.start;
    if (inset < keyboardStep || elapsed > (extraRow ? 450 : liftDurationMs)) {
      startup = undefined;
      return height;
    }
    startup.height = height;
    if (extraRow) startup.provisional = true;
    // Back may dismiss without blur. Always release if no final size arrives.
    clearTimeout(finish);
    finish = window.setTimeout(settleOpening, extraRow ? 1200 : 750);
    return height;
  }

  // Real geometry takes precedence, including zoom and floating keyboards.
  // Only a large, late step is evidence that the browser skipped intermediate
  // sizes. A continuous resize already follows the keyboard without help.
  function earlyLift(height: number, panned: boolean) {
    if (!opening) return 0;
    const time = performance.now();
    const elapsed = time - opening.start;
    const inset = baseline - height;
    if (inset > 1 || panned) {
      if (panned || elapsed < liftDurationMs / 2 || inset < keyboardStep) {
        lastKeyboard = undefined;
        opening = undefined;
      } else {
        // On Android the first report can still include the old navigation bar.
        // Hold only that exact difference until the second resize. If the
        // keyboard really changed size, discard the estimate after a short wait.
        const remaining = opening.inset - inset;
        if (
          !opening.measured &&
          opening.safeBottom > 1 &&
          Math.abs(remaining - opening.safeBottom) < 1
        ) {
          if (!opening.waitingForBar) {
            opening.waitingForBar = true;
            clearTimeout(finish);
            finish = window.setTimeout(settleOpening, 140);
          }
          return remaining;
        }
        lastKeyboard = { width: layoutWidth, height: baseline, inset, time };
        opening.measured = true;
      }
      return 0;
    }
    if (opening.measured || !opening.inset) return 0;
    // Move early enough to clear the first row of keys, then ease into
    // the last measured height. A real resize always takes priority.
    const progress = Math.min(1, elapsed / liftDurationMs);
    if (progress < 1) schedule();
    return opening.inset * (1 - (1 - progress) ** 3);
  }

  function reset() {
    layer.removeAttribute("data-vf-keyboard");
    layer.removeAttribute("data-vf-compact");
    layer.style.removeProperty("--vf-keyboard-height");
    layer.style.removeProperty("--vf-covered");
    if (scope !== "viewport") Object.assign(layer.style, original);
    fitSheet?.(behavior, 0, 0, 0);
    raised = false;
  }

  function update(scrolling = false) {
    frame = 0;
    const width = window.innerWidth;
    if (width !== layoutWidth) {
      previousHeight = 0;
      if (openingHeight) endOpening();
    }
    const height = openingHeight
      ? Math.min(openingHeight, window.innerHeight)
      : window.innerHeight;
    if (!width || !height || visual?.height === 0 || visual?.width === 0) return;
    const rect = keyboard?.boundingRect;
    const view = resolveKeyboardViewport({
      width,
      height,
      screenWidth: rect?.height ? window.screen.width || undefined : undefined,
      scrollY: window.scrollY,
      visual,
      keyboard: rect,
    });
    if (!view.height || !view.width) return;
    if (
      ios &&
      visual &&
      !rect?.height &&
      pendingIOSPan(visual, view.top, viewportResized, scrolling)
    ) {
      view.top = 0;
    }
    const next = activeEditor(layer);
    if (editor !== next) {
      observer?.disconnect();
      textarea?.restore();
      textarea = undefined;
      editor = next;
      if (editor) {
        observer?.observe(editor);
        if (body || surface) observer?.observe((body ?? surface)!);
        for (const slot of slots) observer?.observe(slot);
        if (container) observer?.observe(container);
      }
    }

    // With resizes-content even innerHeight shrinks. Forget the previous portrait
    // size on rotation. Visual-only and overlay keyboards already expose the gap.
    if (width !== layoutWidth || (!editor && !raised)) baseline = height;
    layoutWidth = width;
    if (!editor || view.height >= baseline) baseline = Math.max(baseline, height);
    // Only a docked keyboard has a predictable lower edge.
    const floating = rect?.height && Math.abs(rect.width - width) > 1;
    const shifted = Boolean(view.top || (visual?.scale ?? 1) !== 1 || floating);
    if (
      !editor ||
      shifted ||
      rect?.height ||
      openingHeight - height > toolbarRange(openingHeight)
    )
      startup = undefined;
    const reportedHeight = view.height;
    if (startup) view.height = stableHeight(reportedHeight, height);
    // Remember only a real visual viewport, never an estimated position.
    if (editor && !shifted && !rect?.height && height - reportedHeight >= keyboardStep)
      previousHeight = reportedHeight;
    if (opening && editor) view.height -= earlyLift(view.height, shifted);
    const covered = Math.max(0, baseline - view.height);
    // An Android navigation bar can resize the entire window by a few pixels
    // while a field still has focus. Follow those pixels without expanding the
    // sheet or removing its safe area. A visual-only inset is already explicit.
    const resized = covered > toolbarRange(baseline);
    // Native dialog margins center custom frames against the actual window.
    // Constrain those margins during toolbar growth as well as keyboard shrink.
    const held = !scope && height < window.innerHeight;
    const active = (editor || raised) && (held || height - view.height > 1 || resized);
    // Preserve the end of a conversation only for a reader already at the end.
    // A reader farther up keeps their exact scroll position.
    const pinLast =
      body &&
      (active || raised) &&
      (editor?.closest("[data-vf-footer]") || (!editor && raised)) &&
      body.scrollTop > 0 &&
      body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
    if (!active) {
      if (raised) reset();
      if (!editor) baseline = height;
    }
    if (scope === "viewport") {
      layer.style.top = view.top + "px";
      layer.style.left = view.left + "px";
      layer.style.height = view.height + "px";
      layer.style.width = view.width + "px";
      // Gboard can slide away before the viewport grows, even after blur.
      // Keep the edge tied to the visible height throughout both transitions.
      if (touch && (editor || raised) && !shifted && view.height < window.innerHeight)
        layer.style.setProperty("--vf-keyboard-edge", view.height + "px");
      else layer.style.removeProperty("--vf-keyboard-edge");
    }

    let available = view.height;
    let before = baseline;
    const bottom = view.top + view.height;
    if (active && container) {
      const parentTop = container.getBoundingClientRect().top + container.clientTop;
      const start = Math.max(view.top, parentTop);
      before = container.clientHeight;
      available = Math.max(0, Math.min(bottom, parentTop + before) - start);
      layer.style.top = start - parentTop + "px";
      layer.style.height = available + "px";
    }
    if (active && available > 0) {
      raised = true;
      if (layer.dataset.vfKeyboard !== behavior) layer.dataset.vfKeyboard = behavior;
      if (scope === "viewport") layer.style.setProperty("--vf-covered", covered + "px");
      if (!scope) {
        // Keep custom dialogs centered or bottom-aligned via their own margins.
        // The keyboard never changes the author's global viewport policy.
        layer.style.top = surface
          ? `calc(${view.top}px + env(safe-area-inset-top, 0px))`
          : view.top + "px";
        const safe = `max(0px, var(--vf-bottom-safe, env(safe-area-inset-bottom, 0px)) - ${covered}px)`;
        const offset = `max(0px, 100% - ${bottom}px)`;
        layer.style.bottom = surface ? `calc(${offset} + ${safe})` : offset;
        layer.style.maxHeight = surface
          ? `calc(${available}px - env(safe-area-inset-top, 0px))`
          : available + "px";
        layer.style.overflowY = "auto";
        layer.style.setProperty(
          "--vf-keyboard-height",
          surface ? `calc(${available}px - ${safe})` : available + "px",
        );
      }
    }
    if (body && stack && (active || editor)) {
      const fixed = slots.reduce((sum, slot) => sum + slot.offsetHeight, 0);
      // Pinned fields are already counted in fixed. A field in the body needs
      // its own line of room even when the panel has a custom max-height.
      const fieldHeight = editor && body.contains(editor) ? editor.offsetHeight : 0;
      const needed =
        fixed + (fieldHeight ? Math.max(80, Math.min(160, fieldHeight + 24)) : 40);
      if (active && available > 0 && fitSheet) {
        const style = getComputedStyle(layer);
        const inset = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        fitSheet(behavior, Math.max(1, available - inset), before - inset, needed);
      }
      // After rotation a resizes-content browser may report only the new,
      // already shortened window. Use the actual space left inside the panel.
      // Allow the extra breathing room to shrink before unpinning the controls.
      const minimum = fieldHeight ? Math.min(160, fieldHeight + 2) : 12;
      layer.toggleAttribute("data-vf-compact", fixed + minimum > stack.clientHeight);
    } else layer.removeAttribute("data-vf-compact");
    if (editor instanceof HTMLTextAreaElement) {
      // Base this limit on the viewport. A content-sized surface would shrink
      // with the field and feed that smaller height back to ResizeObserver.
      const centered = surface || layer.dataset.placement === "center";
      const space = available - (centered ? Math.min(32, available * 0.06) : 0);
      if (textarea && space >= textarea.height) {
        textarea.restore();
        textarea = undefined;
      } else if (textarea) textarea.resize(space, typed);
      else if (space > 0) textarea = fitTextarea(editor, space);
    }
    typed = false;
    if (pinLast && body) body.scrollTop = body.scrollHeight;
    if (editor) revealEditor(editor, layer, view.top, bottom);
  }

  function viewportResized(event?: Event) {
    if (controller.signal.aborted) return;
    // WebKit can publish the viewport pan *with* its resize. Apply the two
    // coordinates together before paint, including when switching keyboards.
    if (ios && (editor || openingHeight || raised) && visual?.scale === 1) {
      cancelAnimationFrame(frame);
      update(event?.type === "scroll");
      return;
    }
    // After rotation a phone can restore the keyboard without another focus event.
    // Apply its first bounds before paint, even if animation frames are suspended.
    const entering =
      openingHeight || (editor && (!raised || layoutWidth !== window.innerWidth));
    if (!entering || visual?.offsetTop || (visual?.scale ?? 1) !== 1) return schedule();
    cancelAnimationFrame(frame);
    update();
  }

  // Paint the extra backdrop area before the first tap. A late editor can
  // still opt in during focusChanged, without a document mutation observer.
  if (ios && layer.querySelector("input,textarea,[contenteditable]"))
    layer.setAttribute("data-vf-ios-editing", "");
  update();
  if (touch && editor) focusChanged();
  window.addEventListener("resize", schedule, events);
  if (!container) window.addEventListener("scroll", schedule, events);
  visual?.addEventListener("resize", viewportResized, events);
  visual?.addEventListener("scroll", ios ? viewportResized : schedule, events);
  keyboard?.addEventListener("geometrychange", viewportResized, events);
  if (touch) {
    function watchFocusStart() {
      endFocus?.();
      endFocus = beginIOSFocus(visual);
    }
    layer.addEventListener(
      "keydown",
      (event) => {
        // A physical key can arrive instead of a resize on a hybrid device.
        if (opening?.inset && !opening.measured && event.code && !event.isComposing)
          settleOpening();
      },
      events,
    );
    layer.addEventListener(
      "pointerup",
      (event) => {
        tapped = event.pointerType === "touch" ? tappedEditor(event, layer) : undefined;
        // Some embedded browsers focus before a compatibility mousedown.
        // Record the geometry only. The application can still cancel the tap.
        if (ios && tapped && !raised) watchFocusStart();
      },
      events,
    );
    layer.ownerDocument.addEventListener(
      "mousedown",
      (event) => {
        const field = tappedEditor(event, layer);
        if (!field) {
          if (tapped && !tapped.matches(":focus")) endFocus?.();
          tapped = undefined;
          return;
        }
        if (ios && !raised && tapped !== field) watchFocusStart();
        // Android Back can hide the keyboard without blurring its editor.
        if (field.matches(":focus")) {
          if (!raised) focusChanged();
        } else if (ios && !raised) focusIOSEditor(field, event);
        else field.focus({ preventScroll: true });
      },
      { ...events, passive: !ios },
    );
  }
  layer.addEventListener("focusin", focusChanged, events);
  layer.addEventListener("focusout", focusChanged, events);
  function handleInput() {
    if (textarea) typed = true;
    if (typed || editor?.isContentEditable) schedule();
  }
  layer.addEventListener("input", handleInput, events);
  layer.addEventListener("compositionend", handleInput, events);
  return () => {
    controller.abort();
    endFocus?.();
    observer?.disconnect();
    textarea?.restore();
    cancelAnimationFrame(frame);
    if (openingHeight) endOpening();
    if (ios) layer.removeAttribute("data-vf-ios-editing");
    if (raised) reset();
    layer.removeAttribute("data-vf-compact");
    if (scope === "viewport") {
      layer.style.removeProperty("--vf-keyboard-edge");
      Object.assign(layer.style, original);
    }
  };
}
