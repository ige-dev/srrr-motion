"use client";

import { useRef } from "react";
import { useBrowserLayout } from "./browser.js";
import { renderCue, type FeedbackOutcome } from "./cue.js";
import { vibrateOnError, type FeedbackHaptics } from "./haptics.js";

export type { FeedbackHaptics } from "./haptics.js";

export type FeedbackSound =
  | boolean
  | {
      /** 0 to 1, defaults to 0.34. */
      volume?: number;
      success?: boolean;
      error?: boolean;
    };

export type FeedbackEffects = {
  /** Automatic audio requires an explicit success or error status on Toast, Snackbar or Confirm. */
  sound?: FeedbackSound;
  haptics?: FeedbackHaptics;
};

let context: AudioContext | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
const cache = new Map<FeedbackOutcome, AudioBuffer>();

function loudness(sound: FeedbackSound) {
  if (!sound) return 0;
  const value = typeof sound === "object" ? (sound.volume ?? 0.34) : 0.34;
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

// Only unlock audio on a gesture for an audible result, never for pending work.
export function prepareSound(status: string | undefined, sound: FeedbackSound = true) {
  if (
    (status !== "success" && status !== "error") ||
    !loudness(sound) ||
    typeof window === "undefined" ||
    (typeof sound === "object" && sound[status] === false)
  )
    return;
  try {
    if (!context || context.state === "closed") {
      const Context =
        window.AudioContext ??
        (
          window as Window & {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;
      if (!Context) return;
      context = new Context({ latencyHint: "interactive" });
      cache.clear();
    }
    const audio = context;
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (audio !== context) return;
      context = undefined;
      cache.clear();
      void audio.close().catch(() => {});
    }, 30000);
    if (audio.state !== "running") void audio.resume().catch(() => {});
    return audio;
  } catch {
    return;
  }
}

/** Play a short UI cue. Returns false when muted, blocked or unsupported. */
export async function playFeedbackSound(
  outcome: FeedbackOutcome,
  sound: FeedbackSound = true,
) {
  const audio = prepareSound(outcome, sound);
  if (!audio) return false;
  try {
    if (audio.state !== "running") {
      // Some browsers keep resume() pending until the next unrelated gesture.
      // Never replay a stale result when that happens.
      const started = await new Promise<boolean>((resolve) => {
        const finish = () => {
          clearTimeout(timer);
          audio.removeEventListener("statechange", finish);
          resolve(audio.state === "running");
        };
        const timer = setTimeout(finish, 180);
        audio.addEventListener("statechange", finish);
      });
      if (!started) return false;
    }
    let buffer = cache.get(outcome);
    if (!buffer) {
      const samples = renderCue(outcome, audio.sampleRate);
      buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
      buffer.getChannelData(0).set(samples);
      cache.set(outcome, buffer);
    }
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    gain.gain.value = loudness(sound);
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(audio.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    return true;
  } catch {
    return false;
  }
}

/** Sound and vibration are independent. A blocked output cannot cancel the action. */
export function playFeedback(outcome: FeedbackOutcome, effects: FeedbackEffects = {}) {
  const { sound = true, haptics = true } = effects;
  if (typeof window === "undefined" || typeof document === "undefined" || document.hidden)
    return Promise.resolve(false);
  if (outcome === "error") vibrateOnError(haptics);
  return playFeedbackSound(outcome, sound);
}

// A theme change or React's effect replay must not repeat a result cue.
export function useOutcomeFeedback(
  outcome: FeedbackOutcome | undefined,
  effects: FeedbackEffects,
) {
  const previous = useRef<FeedbackOutcome | undefined>(undefined);
  useBrowserLayout(() => {
    if (outcome && previous.current !== outcome) void playFeedback(outcome, effects);
    previous.current = outcome;
  }, [outcome, effects.sound, effects.haptics]);
}
