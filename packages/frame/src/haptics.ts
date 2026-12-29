/** Use the browser's error pulse, disable it, or connect an app's native bridge. */
export type FeedbackHaptics = boolean | ((outcome: "error") => unknown);

export function vibrateOnError(haptics: FeedbackHaptics = true) {
  if (!haptics || typeof document === "undefined" || document.hidden) return;
  try {
    if (typeof haptics === "function") {
      void Promise.resolve(haptics("error")).catch(() => {});
    } else {
      window.navigator.vibrate?.([26, 42, 36]);
    }
  } catch {
    // A missing native bridge must not interrupt the action.
  }
}
