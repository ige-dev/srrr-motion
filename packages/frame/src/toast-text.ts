// Only icon toasts need ink metrics. Keep one detached measuring context and
// never read pixels, paint a second message or measure on animation frames.
let context: CanvasRenderingContext2D | null | undefined;
const precision = 4;

function firstLine(text: Text, baseline: number, wraps: boolean) {
  // Bound work for long messages and stop at the first explicit line break.
  const prefix = text.data.slice(0, 256).split(/[\r\n]/, 1)[0];
  if (!wraps || !prefix) return prefix;

  const range = text.ownerDocument.createRange();
  let start = 0;
  let end = prefix.length;
  while (start < end) {
    const middle = (start + end) >>> 1;
    range.setStart(text, middle);
    range.setEnd(text, middle + 1);
    if (range.getBoundingClientRect().top < baseline) start = middle + 1;
    else end = middle;
  }
  return prefix.slice(0, start);
}

function inkOffset(label: HTMLElement) {
  const marker = label.firstElementChild;
  const text = label.lastChild;
  const icon = label.previousElementSibling;
  if (!marker || !icon || !(text instanceof Text)) return 0;

  const box = label.getBoundingClientRect();
  const mark = icon.getBoundingClientRect();
  if (!box.height || !mark.height) return 0;

  const style = getComputedStyle(label);
  const baseline = marker.getBoundingClientRect().top;
  const lineHeight = parseFloat(style.lineHeight);
  // A computed line-height of "normal" needs the same check as a wrapped label.
  const wraps = !Number.isFinite(lineHeight) || label.scrollHeight > lineHeight + 1;
  const line = firstLine(text, baseline, wraps);
  if (!line.trim()) return 0;

  if (context === undefined) {
    try {
      context = label.ownerDocument.createElement("canvas").getContext("2d");
    } catch {
      // Restricted browsers can block canvas. Keep the CSS first-line alignment.
      context = null;
    }
  }
  if (!context) return 0;

  // Measure at a larger size to reduce rounding in small text. The DOM marker
  // supplies the real baseline, including fallback fonts and custom leading.
  const size = parseFloat(style.fontSize);
  context.font = `${style.fontStyle} ${style.fontWeight} ${size * precision}px ${style.fontFamily}`;
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } =
    context.measureText(line);
  if (!(up + down > 0)) return 0;

  // Undo the entrance scale. Scrolling moves the baseline up, so subtract
  // that distance to keep the correction stable when a late font loads.
  const scale = box.height / parseFloat(style.height);
  const previous = parseFloat(label.style.getPropertyValue("--sf-ink-offset")) || 0;
  const delta = (mark.top + mark.height / 2 - baseline) / scale;
  const offset = previous - label.scrollTop + delta + (up - down) / (2 * precision);
  if (!Number.isFinite(offset)) return 0;
  const ratio = window.devicePixelRatio || 1;
  const limit = size / 4;
  return Math.round(Math.max(-limit, Math.min(limit, offset)) * ratio) / ratio;
}

export function alignToastText(label: HTMLElement) {
  const offset = inkOffset(label);
  if (offset) label.style.setProperty("--sf-ink-offset", offset + "px");
  else label.style.removeProperty("--sf-ink-offset");
}
