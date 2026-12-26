import { edgeVelocity, reorderIndex, reorderOffsets } from "./order.js";
import { clamp } from "./physics.js";

type Axis = "x" | "y";

function scrollParents(list: HTMLElement, vertical: boolean) {
  const parents: HTMLElement[] = [];
  for (let node: HTMLElement | null = list; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    const overflow = vertical ? style.overflowY : style.overflowX;
    if (
      /auto|scroll/.test(overflow) ||
      (node === document.scrollingElement && overflow === "visible")
    ) {
      parents.push(node);
    }
    if (node instanceof HTMLDialogElement && node.open) break;
  }
  return parents;
}

// Scroll the innermost available region first. Bound one tick after a tab
// was backgrounded so an item cannot jump several screens on resume.
function scrollAtEdge(
  parents: HTMLElement[],
  vertical: boolean,
  point: number,
  elapsed: number,
) {
  const extent = vertical ? window.innerHeight : window.innerWidth;
  for (const parent of parents) {
    const root = parent === document.scrollingElement;
    const rect = parent.getBoundingClientRect();
    const start = root ? 0 : Math.max(0, vertical ? rect.top : rect.left);
    const end = root ? extent : Math.min(extent, vertical ? rect.bottom : rect.right);
    const speed = edgeVelocity(point, start, end);
    const key = vertical ? "scrollTop" : "scrollLeft";
    const previous = parent[key];
    if (!speed) continue;
    const step = (speed * Math.min(elapsed, 32)) / 1000;
    parent[key] += Math.sign(step) * Math.max(1, Math.abs(step));
    if (parent[key] !== previous) return true;
  }
  return false;
}

const shifts = new WeakMap<HTMLElement, Animation>();

function shift(row: HTMLElement, from: string, to: string, instant: boolean) {
  // Reverse an in-flight preview from the position the user can see.
  const active = shifts.get(row);
  if (active?.playState === "running") from = getComputedStyle(row).translate;
  active?.cancel();
  if (instant || from === to || !row.animate) return;
  const effect = row.animate([{ translate: from }, { translate: to }], {
    duration: 185,
    easing: "cubic-bezier(.2,.8,.2,1)",
  });
  shifts.set(row, effect);
}

export function measureReorder(
  handle: HTMLElement,
  from: number,
  count: number,
  axis: Axis,
  instant: boolean,
  onPreview: (index: number) => void,
) {
  const owner = handle.closest<HTMLElement>("[data-srrr-item]");
  if (!owner?.parentElement)
    throw new Error("Put the handle inside a row with getItemProps().");
  const row = owner;
  const list = owner.parentElement;
  const rows = Array.from(list.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.hasAttribute("data-srrr-item"),
  );
  if (rows.length !== count || rows[from] !== row)
    throw new Error("Render every reorder item once, in order, under the same parent.");

  const vertical = axis === "y";
  const reverse = !vertical && getComputedStyle(list).direction === "rtl";
  const offset = (node: HTMLElement) => {
    const rect = node.getBoundingClientRect();
    return vertical ? rect.top : reverse ? -rect.right : rect.left;
  };
  const translate = (delta: number) =>
    vertical ? "0px " + delta + "px" : (reverse ? -delta : delta) + "px 0px";
  for (const item of rows) shifts.get(item)?.cancel();
  const bounds = rows.map((node) => {
    const rect = node.getBoundingClientRect();
    return vertical
      ? { start: rect.top, end: rect.bottom }
      : reverse
        ? { start: -rect.right, end: -rect.left }
        : { start: rect.left, end: rect.right };
  });
  const previous = rows.map((item) => item.style.translate);
  const { position, zIndex } = row.style;
  const parents = scrollParents(list, vertical);
  const origin = offset(list);
  const min = bounds[0].start - bounds[from].start;
  const max = bounds[count - 1].end - bounds[from].end;
  let to = from;
  let offsets = bounds.map(() => 0);
  let frame = 0;
  let lastTime = 0;
  let listening = false;
  let pointer = 0;
  let start = 0;
  row.setAttribute("data-srrr-dragging", "");
  if (getComputedStyle(row).position === "static") row.style.position = "relative";
  row.style.zIndex = "2";

  function preview(next: number, drag = false) {
    if (next === to) return;
    to = next;
    const updated = reorderOffsets(bounds, from, to);
    for (let i = 0; i < count; i++) {
      if ((drag && i === from) || offsets[i] === updated[i]) continue;
      const destination = translate(updated[i]);
      rows[i].style.translate = destination;
      shift(rows[i], translate(offsets[i]), destination, instant);
    }
    offsets = updated;
    onPreview(to);
  }

  function paint() {
    const movement = (pointer - start) * (reverse ? -1 : 1) + origin - offset(list);
    const delta = clamp(movement, min, max);
    preview(reorderIndex(bounds, from, delta), true);
    row.style.translate = translate(delta);
  }
  function tick(now: number) {
    frame = 0;
    const scrolling = scrollAtEdge(
      parents,
      vertical,
      pointer,
      lastTime ? now - lastTime : 16,
    );
    lastTime = now;
    paint();
    if (scrolling) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function drag(initial: number, point: number) {
    start = initial;
    pointer = point;
    if (!listening) {
      document.addEventListener("scroll", schedule, true);
      listening = true;
    }
    schedule();
  }

  function dispose() {
    cancelAnimationFrame(frame);
    document.removeEventListener("scroll", schedule, true);
    row.removeAttribute("data-srrr-dragging");
    Object.assign(row.style, { position, zIndex });
    rows.forEach((item, i) => {
      shifts.get(item)?.cancel();
      item.style.translate = previous[i];
    });
  }

  function settle() {
    // Read first, then restore the inline styles. The controlled parent may
    // accept or decline the order. Animate to the actual committed positions.
    const before = instant ? [] : rows.map(offset);
    const listStart = offset(list);
    dispose();
    return () => {
      if (handle.isConnected) {
        handle.focus({ preventScroll: true });
        // Escape or a rejected drop can leave the focused item off screen.
        if (!listening)
          handle.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      }
      if (!instant && offset(list) === listStart) {
        const deltas = rows.map((item, i) => before[i] - offset(item));
        rows.forEach((item, i) => {
          if (item.isConnected && Math.abs(deltas[i]) > 0.5)
            shift(item, translate(deltas[i]), translate(0), false);
        });
      }
    };
  }

  return {
    from,
    get to() {
      return to;
    },
    drag,
    paint,
    settle,
    dispose,
    move(next: number) {
      const destination = clamp(next, 0, count - 1);
      rows[destination].scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
      preview(destination);
    },
    reverse,
  };
}
