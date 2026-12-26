import { rememberStyles } from "./inline-styles.js";
import { isEditor } from "./editors.js";
import { resolveKeyboardViewport, type KeyboardBehavior } from "./keyboard.js";

type VirtualKeyboard = EventTarget & { readonly boundingRect: DOMRectReadOnly };
type FitSheet = (
  mode: KeyboardBehavior,
  available: number,
  before: number,
  required: number,
) => void;

function activeEditor(layer: HTMLElement) {
  const root = layer.getRootNode() as Document | ShadowRoot;
  const node = root.activeElement;
  if (!isEditor(node) || !layer.contains(node)) return null;
  // A dialog can be nested inside a region. Only its own editor drives its layout.
  if (node.closest("dialog, [data-vf-layer]") !== layer) return null;
  return node;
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
    if (!frame) frame = requestAnimationFrame(update);
  }

  function reset() {
    layer.removeAttribute("data-vf-keyboard");
    layer.removeAttribute("data-vf-compact");
    layer.style.removeProperty("--vf-keyboard-height");
    if (scope !== "viewport") Object.assign(layer.style, original);
    fitSheet?.(behavior, 0, 0, 0);
    raised = false;
  }

  function update() {
    frame = 0;
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (!width || !height || visual?.height === 0 || visual?.width === 0) return;
    const rect = keyboard?.boundingRect;
    const view = resolveKeyboardViewport({ width, height, visual, keyboard: rect });
    if (!view.height || !view.width) return;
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
    baseline = Math.max(baseline, height);
    const covered = baseline - view.height;
    // An Android navigation bar can resize the entire window by a few pixels
    // while a field still has focus. Follow those pixels without expanding the
    // sheet or removing its safe area. A visual-only inset is already explicit.
    const resized = covered > Math.min(64, baseline * 0.12);
    const active = editor ? height - view.height > 1 || resized : raised && resized;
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
      if (!scope) {
        // Keep custom dialogs centered or bottom-aligned via their own margins.
        // The keyboard never changes the author's global viewport policy.
        layer.style.top = surface
          ? `calc(${view.top}px + env(safe-area-inset-top, 0px))`
          : view.top + "px";
        layer.style.bottom = height - bottom + "px";
        layer.style.maxHeight = surface
          ? `calc(${available}px - env(safe-area-inset-top, 0px))`
          : available + "px";
        layer.style.overflowY = "auto";
        layer.style.setProperty("--vf-keyboard-height", available + "px");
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

  update();
  window.addEventListener("resize", schedule, events);
  visual?.addEventListener("resize", schedule, events);
  visual?.addEventListener("scroll", schedule, events);
  keyboard?.addEventListener("geometrychange", schedule, events);
  layer.addEventListener("focusin", schedule, events);
  layer.addEventListener("focusout", schedule, events);
  function handleInput() {
    if (textarea) typed = true;
    if (typed || editor?.isContentEditable) schedule();
  }
  layer.addEventListener("input", handleInput, events);
  layer.addEventListener("compositionend", handleInput, events);
  return () => {
    controller.abort();
    observer?.disconnect();
    textarea?.restore();
    cancelAnimationFrame(frame);
    if (raised) reset();
    layer.removeAttribute("data-vf-compact");
    if (scope === "viewport") Object.assign(layer.style, original);
  };
}
