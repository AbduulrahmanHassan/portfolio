/** Shared companion audio — prefers a local purr clip, falls back to synthesis. */

let sharedCtx: AudioContext | null = null;
let purrElement: HTMLAudioElement | null = null;
let purrReady: boolean | null = null;
let lastPurrAt = 0;

const PURR_CLIP_CANDIDATES = [
  '/assets/pets/cat/purr.mp3',
  '/assets/pets/cat/purr.wav',
  '/assets/pets/cat/purr.ogg',
];

function getCtx(): AudioContext | null {
  const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new Ctx();
  return sharedCtx;
}

export async function unlockPetAudio(): Promise<void> {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      /* ignore */
    }
  }
}

async function ensurePurrClip(): Promise<HTMLAudioElement | null> {
  if (purrReady === false) return null;
  if (purrElement && purrReady) return purrElement;

  for (const src of PURR_CLIP_CANDIDATES) {
    try {
      const res = await fetch(src, { method: 'HEAD' });
      if (!res.ok) continue;
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.volume = 0.85;
      purrElement = audio;
      purrReady = true;
      return audio;
    } catch {
      /* try next */
    }
  }
  purrReady = false;
  return null;
}

function synthTone(kind: 'pet' | 'yarn' | 'wake' | 'purr') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (kind === 'purr' || kind === 'pet') {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    master.connect(ctx.destination);
    for (const [freq, type, delay, vol] of [
      [95, 'sawtooth', 0, 0.05],
      [140, 'triangle', 0.02, 0.07],
      [70, 'sine', 0.04, 0.08],
      [190, 'sine', 0.08, 0.04],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(26, now + delay);
      lfoGain.gain.setValueAtTime(12, now + delay);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(vol, now + delay);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + delay);
      lfo.start(now + delay);
      osc.stop(now + 0.75);
      lfo.stop(now + 0.75);
    }
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  if (kind === 'yarn') {
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
  } else {
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.1);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function playPetSound(
  companionSound: boolean,
  kind: 'pet' | 'yarn' | 'wake' | 'purr',
  osSound: boolean,
): void {
  if (!companionSound || !osSound) return;
  void unlockPetAudio().then(async () => {
    if (kind === 'purr' || kind === 'pet') {
      const now = performance.now();
      if (now - lastPurrAt < 650) return;
      lastPurrAt = now;
      const clip = await ensurePurrClip();
      if (clip) {
        try {
          clip.pause();
          clip.currentTime = 0;
          await clip.play();
          return;
        } catch {
          /* fall through to synth */
        }
      }
    }
    synthTone(kind);
  });
}
