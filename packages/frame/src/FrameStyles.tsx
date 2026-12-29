import { version } from "react";
import { stylesheet, styleId } from "./stylesheet.js";

// Give small touch inputs a readable default without changing page zoom.
// Unlayered app CSS still wins, including a simple input selector.
export const fieldDefaults = `@layer srrr{
@media not (forced-colors: active){
  [data-vf-motion]:focus,[data-vf-motion] :focus{outline:none}
}
  [data-vf-motion][data-vf-ios-editing]::backdrop {inset-block:-100%}
@media(any-pointer:coarse){
  :where([data-vf-motion]) {
    --vf-bottom-safe: var(--vf-focus-bottom,env(safe-area-inset-bottom,0px));
    inset: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
      calc(var(--vf-bottom-safe) + max(0px,100% - var(--vf-focus-height,100%)))
      env(safe-area-inset-left, 0px);
  }
  :where([data-vf-surface]) {box-sizing:border-box}
  :where([data-vf-panel],[data-vf-surface]) :where(
    textarea,select,input:not([type]),input[type=text],input[type=search],input[type=tel],
    input[type=email],input[type=number],input[type=url],input[type=password],
    [contenteditable]:not([contenteditable=false])
  ){font-size:max(16px,1em)}
}}`;

// React 19 moves identical resources into the document head once. React 18 renders
// a plain style element with the open layer, including during server rendering.
const resource =
  Number.parseInt(version, 10) >= 19 ? { href: styleId, precedence: "srrr" } : {};

export function FrameStyles() {
  return (
    <style
      {...resource}
      data-srrr=""
      dangerouslySetInnerHTML={{ __html: stylesheet + fieldDefaults }}
    />
  );
}
