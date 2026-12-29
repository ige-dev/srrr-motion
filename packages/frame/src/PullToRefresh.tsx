"use client";

import { controlStyle, surfaceStyle } from "./appearance.js";
import { useRef } from "react";
import { useBrowserLayout, useMotionPreference } from "./browser.js";
import { usePullToRefresh, type RefreshOptions } from "./refresh.js";
import { ScrollArea, type ScrollAreaProps } from "./scroll.js";

export type PullToRefreshProps = RefreshOptions &
  Omit<ScrollAreaProps, "viewportRef"> & {
    locale?: "en" | "ko";
  };

export function PullToRefresh({
  label,
  children,
  className,
  theme,
  style,
  scrollbar,
  locale = "en",
  ...options
}: PullToRefreshProps) {
  const icon = useRef<SVGSVGElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const instant = reduced || options.motion === "instant";
  function paint(value: number) {
    if (icon.current)
      icon.current.style.transform = instant ? "" : "rotate(" + value * 270 + "deg)";
    if (content.current)
      content.current.style.transform =
        instant || !value ? "" : "translate3d(0," + Math.max(0, value) * 38 + "px,0)";
  }
  const { state, refresh, viewportRef, progress } = usePullToRefresh({
    ...options,
    onUpdate(value) {
      paint(value);
      options.onUpdate?.(value);
    },
  });
  // A completed spring emits no more updates while the request is pending.
  useBrowserLayout(() => paint(progress.get()), [instant, progress]);
  useBrowserLayout(() => {
    const target = icon.current;
    if (!target || instant || state !== "refreshing" || !target.animate) return;
    const spin = target.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      {
        duration: 850,
        iterations: Infinity,
      },
    );
    return () => spin.cancel();
  }, [instant, state]);

  const busy = state === "refreshing";
  const text =
    locale === "ko"
      ? {
          idle: "새로고침",
          pulling: "더 당기기",
          ready: "놓아서 새로고침",
          refreshing: "새로고침 중",
          error: "실패 · 다시 시도",
        }
      : {
          idle: "Refresh",
          pulling: "Keep pulling",
          ready: "Release to refresh",
          refreshing: "Refreshing",
          error: "Failed · Retry",
        };

  return (
    <div
      data-srrr-refresh=""
      data-state={state}
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        ...surfaceStyle(theme),
        ...style,
      }}
    >
      <button
        type="button"
        aria-label={text[state]}
        disabled={options.disabled}
        aria-disabled={busy || options.disabled}
        onClick={() => void refresh()}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          minHeight: 44,
          border: 0,
          background: "transparent",
          color: theme?.accent ?? "inherit",
          font: "inherit",
          cursor: busy ? "progress" : "pointer",
          ...controlStyle,
        }}
      >
        <svg
          ref={icon}
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M17 9a7 7 0 1 0-1.7 5.7M17 4v5h-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span role="status" aria-live="polite">
          {text[state]}
        </span>
      </button>
      <ScrollArea
        label={label}
        scrollbar={scrollbar}
        viewportRef={viewportRef}
        style={{ flex: "1 1 auto" }}
      >
        <div ref={content} aria-busy={busy}>
          {children}
        </div>
      </ScrollArea>
    </div>
  );
}
