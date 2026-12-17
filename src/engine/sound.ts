import type { RarityTier } from '../types/treasure';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.14
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 540, 0, 0.06, 'sine', 0.08);
  playTone(ctx, 720, 0.03, 0.07, 'sine', 0.06);
}

export function playScanSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [440, 554.37, 659.25, 880];
  notes.forEach((n, idx) => {
    playTone(ctx, n, idx * 0.12, 0.16, 'sine', 0.08);
  });
}

export function playRevealSound(rarity: RarityTier, enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (rarity === 'N') {
    playTone(ctx, 523.25, 0, 0.16, 'triangle', 0.12);
    playTone(ctx, 659.25, 0.11, 0.25, 'triangle', 0.13);
    return;
  }

  if (rarity === 'R') {
    [523.25, 659.25, 783.99].forEach((f, i) =>
      playTone(ctx, f, i * 0.09, 0.24, 'triangle', 0.13)
    );
    return;
  }

  if (rarity === 'SR') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      playTone(ctx, f, i * 0.085, 0.3, 'triangle', 0.14)
    );
    return;
  }

  if (rarity === 'SSR') {
    const seq = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    seq.forEach((f, i) => playTone(ctx, f, i * 0.075, 0.36, 'triangle', 0.14));
    playTone(ctx, 523.25, 0.42, 0.55, 'sine', 0.1);
    playTone(ctx, 1046.5, 0.42, 0.55, 'sine', 0.1);
    return;
  }

  // UR epic sparkle fanfare
  const fanfare = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98];
  fanfare.forEach((f, i) => playTone(ctx, f, i * 0.07, 0.42, 'triangle', 0.15));
  [1046.5, 1318.5, 1567.98, 2093].forEach((f) =>
    playTone(ctx, f, 0.5, 0.72, 'sine', 0.08)
  );
}
