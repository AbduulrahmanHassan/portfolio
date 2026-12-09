export type SoundKind = 'open' | 'close' | 'click' | 'notify' | 'hover';

let audio: AudioContext | null = null;
let lastHover = 0;

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audio) audio = new Ctx();
  if (audio.state === 'suspended') void audio.resume();
  return audio;
}

function tone(ctx: AudioContext, frequency: number, duration: number, type: OscillatorType, volume: number, delay = 0) {
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  if (kind === 'hover') {
    const now = performance.now();
    if (now - lastHover < 450) return;
    lastHover = now;
  }
  try {
    const ctx = context();
    if (!ctx) return;
    if (kind === 'open') {
      tone(ctx, 523, 0.07, 'sine', 0.035);
      tone(ctx, 784, 0.09, 'sine', 0.028, 0.06);
    } else if (kind === 'close') {
      tone(ctx, 440, 0.06, 'sine', 0.03);
      tone(ctx, 294, 0.08, 'sine', 0.022, 0.05);
    } else if (kind === 'click') {
      tone(ctx, 660, 0.04, 'triangle', 0.02);
    } else if (kind === 'hover') {
      tone(ctx, 880, 0.03, 'sine', 0.012);
    } else {
      tone(ctx, 740, 0.08, 'sine', 0.03);
    }
  } catch {
    /* Audio is optional. */
  }
}
