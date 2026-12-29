export type FeedbackOutcome = "success" | "error";

// A soft mallet transient and a short, damped overtone. These are earcons,
// generated at the device's sample rate with no files to fetch or decode.
export function renderCue(outcome: FeedbackOutcome, rate: number) {
  const success = outcome === "success";
  const samples = new Float32Array(Math.ceil(rate * (success ? 0.32 : 0.265)));
  function tap(offset: number, pitch: number, bend: number, decay: number, gain: number) {
    const start = Math.round(rate * offset);
    const end = samples.length - 1;
    for (let i = start; i <= end; i++) {
      const t = (i - start) / rate;
      const phase = 2 * Math.PI * (pitch * t + bend * 0.032 * (1 - Math.exp(-t / 0.032)));
      const envelope =
        (1 - Math.exp(-t * 520)) *
        Math.exp(-t * decay) *
        Math.min(1, (end - i) / (rate * 0.012));
      const tone = Math.sin(phase) + 0.16 * Math.sin(phase * 2.013) * Math.exp(-t * 35);
      samples[i] += tone * envelope * gain;
    }
  }
  if (success) {
    tap(0, 765, -194, 29, 0.54);
    tap(0.065, 1138, -140, 20, 0.43);
  } else {
    tap(0, 378, 108, 31, 0.57);
    tap(0.094, 282, 61, 27, 0.5);
  }
  return samples;
}
