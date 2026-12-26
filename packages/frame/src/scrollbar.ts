import SimpleBar from "simplebar-core";
import { scrollbarStyles } from "./scrollbar-styles.js";

// The package has a CommonJS main with ESM declarations. Both runtime
// entry points provide the constructor as the default export.
const SimpleBarCore = SimpleBar as unknown as typeof import("simplebar-core").default;

// A normal SimpleBar wrapper would own layout and rewrite overflow, padding
// and height. These panels already have a native viewport and fixed slots.
// Only adapt measurement. SimpleBar still positions, drags and fades the thumbs.
class PanelScrollbars extends SimpleBarCore {
  override initListeners() {
    // SimpleBar throttles mousemove. Use the actual press coordinates when
    // the pointer lands on a small thumb and immediately starts dragging.
    const pointerDown = this.onPointerEvent;
    this.onPointerEvent = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      this.mouseX = event.clientX;
      this.mouseY = event.clientY;
      pointerDown(event);
    };
    super.initListeners();
    // The owner already observes its children, including before the first
    // overflow. Keep one measurement per frame, even on large list updates.
    this.resizeObserver?.disconnect();
    this.mutationObserver?.disconnect();
  }

  override recalculate() {
    const viewport = this.contentWrapperEl;
    if (!viewport || !this.el.isConnected) return;
    const host = this.el;
    const parent = host.offsetParent;
    const { offsetTop, offsetLeft, offsetWidth, offsetHeight, clientWidth, clientHeight } =
      viewport;
    const style = getComputedStyle(viewport);
    this.isRtl = style.direction === "rtl";
    this.axis.x.isOverflowing =
      viewport.scrollWidth > clientWidth && /auto|scroll/.test(style.overflowX);
    this.axis.y.isOverflowing =
      viewport.scrollHeight > clientHeight && /auto|scroll/.test(style.overflowY);
    Object.assign(host.style, {
      top: offsetTop + "px",
      left: offsetLeft + "px",
      // Follow a full-size viewport in the same layout pass as its parent.
      // Custom insets and pinned headers still require the measured bounds.
      width:
        offsetLeft === 0 && offsetWidth === parent?.clientWidth ? "100%" : offsetWidth + "px",
      height:
        offsetTop === 0 && offsetHeight === parent?.clientHeight
          ? "100%"
          : offsetHeight + "px",
      transformOrigin: style.transformOrigin,
      direction: style.direction,
      color: style.color,
    });
    if (viewport.hasAttribute("data-vf-surface")) {
      // The custom surface animates independently of its dialog.
      host.style.transform = viewport.style.transform;
      host.style.opacity = viewport.style.opacity;
    }
    this.elStyles = getComputedStyle(host);
    for (const axis of ["x", "y"] as const) {
      const { track, scrollbar, isOverflowing, sizeAttr, offsetSizeAttr } = this.axis[axis];
      if (!track.el || !scrollbar.el) continue;
      track.el.style.visibility = isOverflowing ? "visible" : "hidden";
      if (!isOverflowing) continue;
      const length = track.el[offsetSizeAttr];
      scrollbar.size = Math.min(this.getScrollbarSize(axis), length * 0.9);
      scrollbar.el.style[sizeAttr] = scrollbar.size + "px";
      this.positionScrollbar(axis);
    }
  }

  override unMount() {
    // SimpleBar registers these outside the component while dragging a thumb.
    // A dialog can disappear before mouseup (Escape, navigation, unmount).
    const doc = this.el.ownerDocument;
    doc.removeEventListener("mousemove", this.drag, true);
    doc.removeEventListener("mouseup", this.onEndDrag, true);
    doc.removeEventListener("click", this.preventClick, true);
    doc.removeEventListener("dblclick", this.preventClick, true);
    if (this.removePreventClickId !== null) window.clearTimeout(this.removePreventClickId);
    super.unMount();
    this.contentWrapperEl?.removeAttribute("data-srrr-scroll");
    this.contentWrapperEl = null;
    this.el.hidden = true;
    this.el.removeAttribute("data-srrr-rails");
    this.el.className = "";
    this.el.replaceChildren();
  }
}

function track(axis: "vertical" | "horizontal") {
  const track = document.createElement("span");
  track.className = "simplebar-track simplebar-" + axis;
  const thumb = document.createElement("span");
  thumb.className = "simplebar-scrollbar";
  track.append(thumb);
  return track;
}

export function mountScrollbars(
  viewport: HTMLElement,
  host: HTMLElement,
  always: boolean,
): { recalculate(): void; unMount(): void } {
  const styles = document.createElement("style");
  styles.textContent = scrollbarStyles;
  const wrapper = document.createElement("span");
  wrapper.className = "simplebar-wrapper";
  wrapper.hidden = true;
  host.replaceChildren(styles, wrapper, track("horizontal"), track("vertical"));
  host.setAttribute("data-srrr-rails", always ? "always" : "auto");
  viewport.setAttribute("data-srrr-scroll", "");
  host.hidden = false;
  return new PanelScrollbars(host, {
    contentNode: viewport,
    scrollableNode: viewport,
    autoHide: !always,
    scrollbarMinSize: 28,
    clickOnTrack: false,
  });
}
