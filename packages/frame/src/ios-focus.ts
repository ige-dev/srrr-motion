// The page and every open panel share one visual viewport. A resize and a
// scroll notification from the same keyboard step are a single observation.
type FocusStart = {
  width: number;
  height: number;
  started: number;
  frame: number;
  confirmed: boolean;
  listeners: Set<() => void>;
};

const starts = new WeakMap<VisualViewport, FocusStart>();

/** Called synchronously in the trusted tap, before the editor takes focus. */
export function beginIOSFocus(visual: VisualViewport | null) {
  if (!visual || visual.scale !== 1 || Math.abs(visual.offsetTop) > 1) return;
  const start = {
    width: visual.width,
    height: visual.height,
    started: performance.now(),
    frame: 0,
    confirmed: false,
    listeners: new Set<() => void>(),
  };
  starts.set(visual, start);
  return () => {
    cancelAnimationFrame(start.frame);
    if (starts.get(visual) === start) starts.delete(visual);
  };
}

// A compatibility mousedown can ask WebKit to reveal the same control again
// after focus({ preventScroll: true }). Keep native selection and caret routing
// for existing text, focused controls and clicks on labels.
export function focusIOSEditor(field: HTMLElement, event: MouseEvent) {
  const empty =
    (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
    !field.value &&
    event.composedPath()[0] === field;
  field.focus({ preventScroll: true });
  if (empty && event.cancelable && field.matches(":focus")) event.preventDefault();
}

function expired(visual: VisualViewport, start: FocusStart) {
  return (
    visual.width !== start.width ||
    visual.scale !== 1 ||
    performance.now() - start.started > 600
  );
}

// A receding offset may reach zero without another scroll notification.
// Share a single reader between the page and the panels. No layout work is
// needed until the effective position or the available height changes.
function watchOrigin(visual: VisualViewport, start: FocusStart) {
  let previous: number | undefined;
  let applied = 0;
  let height = visual.height;
  let pageOffset = visual.pageTop - window.scrollY;
  function sample() {
    if (starts.get(visual) !== start) return;
    const offset = visual.offsetTop;
    const done = offset <= 0 || expired(visual, start);
    if (previous != null && offset >= previous - 0.5) start.confirmed = true;
    previous = offset;
    if (done) starts.delete(visual);
    else start.frame = requestAnimationFrame(sample);
    const next = done || start.confirmed ? offset : 0;
    // pageTop can settle independently while offsetTop remains stale.
    const pan = visual.pageTop - window.scrollY;
    if (next === applied && height === visual.height && (!next || pan === pageOffset)) return;
    applied = next;
    height = visual.height;
    pageOffset = pan;
    for (const refresh of start.listeners) refresh();
  }
  start.frame = requestAnimationFrame(sample);
}

// WebKit can publish the keyboard's final height and a provisional origin
// together. Even pageTop can agree with offsetTop for that first frame.
// Use the height immediately. Confirm only the origin across paints.
export function pendingIOSPan(
  visual: VisualViewport,
  top: number,
  refresh: () => void,
  scrolling = false,
) {
  const start = starts.get(visual);
  if (!start) return false;
  if (expired(visual, start)) {
    cancelAnimationFrame(start.frame);
    starts.delete(visual);
    return false;
  }
  const lostHeight = start.height - visual.height;
  // A scroll frame at the resting size starts a continuous pan. Confirm
  // that frame now, so later steps follow the gesture without a frame of lag.
  // A toolbar resize on its own does not tell us where the screen will be.
  const panStarted = scrolling && Math.abs(lostHeight) <= 1;
  if (!start.frame && !panStarted && lostHeight < Math.min(120, start.height / 4)) {
    if (top) starts.delete(visual);
    return false;
  }
  start.listeners.add(refresh);
  if (!start.frame) watchOrigin(visual, start);
  // Resize may precede the matching scroll notification in the same frame.
  return !start.confirmed && top > 0;
}
