import { firstEditor, isIOSWebKit } from "./editors.js";
import { beginIOSFocus } from "./ios-focus.js";
import type { InitialFocus } from "./types.js";
import { lockScroll } from "./scroll-lock.js";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

export const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

let preference: MediaQueryList | undefined;
function motionPreference() {
  return (preference ??= window.matchMedia("(prefers-reduced-motion: reduce)"));
}

function watchMotionPreference(notify: () => void) {
  const media = motionPreference();
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function useMotionPreference() {
  return useSyncExternalStore(
    watchMotionPreference,
    () => motionPreference().matches,
    () => false,
  );
}

// A native backdrop is independent of the animated surface. Hide only that
// pseudo-element until unmount or reversal, without changing the author's colors.
export function hideDialogBackdrop(dialog: HTMLDialogElement) {
  if (typeof KeyframeEffect !== "undefined" && "pseudoElement" in KeyframeEffect.prototype) {
    const cover = dialog.animate(
      { opacity: [0, 0] },
      {
        pseudoElement: "::backdrop",
        duration: 0,
        fill: "both",
      },
    );
    return () => cover.cancel();
  }

  // Browsers without pseudo-element animations would animate the dialog itself.
  const root = dialog.getRootNode();
  const style = dialog.ownerDocument.createElement("style");
  if (dialog.nonce) style.nonce = dialog.nonce;
  style.textContent =
    "dialog[data-vf-exiting]::backdrop{opacity:0!important;transition:none!important}";
  (root instanceof ShadowRoot ? root : dialog.ownerDocument.head).append(style);
  dialog.setAttribute("data-vf-exiting", "");
  return () => {
    dialog.removeAttribute("data-vf-exiting");
    style.remove();
  };
}

// Native dialogs make everything outside the top layer inert. Keep notices in
// the active dialog without cloning them or resetting their dismissal timers.
const layers = new Set<HTMLDialogElement>();
const layerListeners = new Set<() => void>();
export function refreshNotices() {
  layerListeners.forEach((sync) => sync());
}
export function watchDialog(listener: (target: HTMLElement) => void) {
  const sync = () => listener(Array.from(layers).at(-1) ?? document.body);
  layerListeners.add(sync);
  sync();
  return () => {
    layerListeners.delete(sync);
  };
}

export function mountDialog(dialog: HTMLDialogElement, initialFocus: InitialFocus = "auto") {
  const root = dialog.getRootNode() as Document | ShadowRoot;
  const previous = root.activeElement;
  // Let showModal choose the right focus target in one step. Blurring a field
  // after showModal can already have started a virtual keyboard animation.
  const editor = firstEditor(dialog);
  const focusPanel =
    initialFocus === "dialog" ||
    (initialFocus === "auto" && editor && !dialog.querySelector("[autofocus]"));
  // Some engines focus the first descendant even with autofocus on the dialog.
  // Keep its contents inert only during showModal. Respect existing inert sections.
  const focusInput = initialFocus === "input" && editor && navigator.maxTouchPoints > 0;
  const guarded =
    focusPanel || focusInput
      ? Array.from(dialog.children).filter(
          (el): el is HTMLElement => el instanceof HTMLElement && !el.inert,
        )
      : [];
  const autofocus = !focusInput && initialFocus === "input" && editor && !editor.autofocus;
  // showModal may synchronously focus an input and change page coordinates.
  const unlock = lockScroll(dialog, Boolean(editor));
  try {
    for (const child of guarded) child.inert = true;
    if (autofocus) editor.autofocus = true;
    dialog.showModal();
    if (focusPanel && root.activeElement !== dialog) dialog.focus({ preventScroll: true });
  } catch (error) {
    unlock();
    throw error;
  } finally {
    for (const child of guarded) child.inert = false;
    if (autofocus) editor.autofocus = false;
  }

  layers.add(dialog);
  refreshNotices();
  const endFocus =
    focusInput && isIOSWebKit() ? beginIOSFocus(window.visualViewport) : undefined;
  if (focusInput) editor.focus({ preventScroll: true });

  return () => {
    endFocus?.();
    const restore =
      dialog.contains(root.activeElement) || root.activeElement === document.body;
    layers.delete(dialog);
    refreshNotices();
    dialog.close();
    if (restore && previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
    unlock();
  };
}
