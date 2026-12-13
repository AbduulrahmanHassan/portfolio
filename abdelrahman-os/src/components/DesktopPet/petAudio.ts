/** Shared companion audio — prefers the local purr clip, falls back to synthesis. */

let sharedCtx: AudioContext | null = null;
let purrElement: HTMLAudioElement | null = null;
let purrReady: boolean | null = null;
let purrLoading: Promise<HTMLAudioElement | null> | null = null;
let lastPurrAt = 0;

const PURR_CLIP = '/assets/pets/cat/purr.mp3';
const PURR_CLIP_FALLBACKS = ['/assets/pets/cat/purr.wav', '/assets/pets/cat/purr.ogg'];
/** Keep Yuki’s voice at half volume relative to the source clip / synth. */
const YUKI_VOLUME = 0.5;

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
  void ensurePurrClip();
}

function tryLoadClip(src: string): Promise<HTMLAudioElement | null> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = YUKI_VOLUME;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.removeEventListener('canplaythrough', onReady);
      audio.removeEventListener('loadeddata', onReady);
      audio.removeEventListener('error', onError);
      resolve(ok ? audio : null);
    };
    const onReady = () => finish(true);
    const onError = () => finish(false);
    audio.addEventListener('canplaythrough', onReady);
    audio.addEventListener('loadeddata', onReady);
    audio.addEventListener('error', onError);
    audio.src = src;
    audio.load();
    window.setTimeout(() => {
      if (!settled && audio.readyState >= 2) finish(true);
      else if (!settled) finish(false);
    }, 2500);
  });
}

async function ensurePurrClip(): Promise<HTMLAudioElement | null> {
  if (purrReady === false) return null;
  if (purrElement && purrReady) return purrElement;
  if (purrLoading) return purrLoading;

  purrLoading = (async () => {
    for (const src of [PURR_CLIP, ...PURR_CLIP_FALLBACKS]) {
      const audio = await tryLoadClip(src);
      if (audio) {
        purrElement = audio;
        purrReady = true;
        return audio;
      }
    }
    purrReady = false;
    return null;
  })();

  try {
    return await purrLoading;
  } finally {
    purrLoading = null;
  }
}

function synthTone(kind: 'pet' | 'yarn' | 'wake' | 'purr') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (kind === 'purr' || kind === 'pet') {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.11, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    master.connect(ctx.destination);
    for (const [freq, type, delay, vol] of [
      [95, 'sawtooth', 0, 0.025],
      [140, 'triangle', 0.02, 0.035],
      [70, 'sine', 0.04, 0.04],
      [190, 'sine', 0.08, 0.02],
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
  gain.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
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
          clip.volume = YUKI_VOLUME;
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
