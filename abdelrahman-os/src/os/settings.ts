import type { Settings } from '../data/types';

export const SETTINGS_KEY = 'aos-settings-v1';
export const BOOT_KEY = 'aos-booted';

export const defaultSettings: Settings = {
  wallpaper: 'architecture',
  accent: 'blue',
  sound: false,
  motion: 'system',
  hiddenIcons: [],
  iconPositions: {},
  customLayout: false,
  signalUnlocked: false,
  seenHint: false,
  companion: false,
};

const accents = {
  blue: ['#548CFF', '#8B6CFF'],
  purple: ['#8B6CFF', '#548CFF'],
  ice: ['#79B8FF', '#8B6CFF'],
} as const;

export function normalizeSettings(input: Partial<Settings> | null | undefined): Settings {
  const next: Settings = { ...defaultSettings, ...(input ?? {}) };
  if (next.wallpaper !== 'architecture' && next.wallpaper !== 'grid' && next.wallpaper !== 'signal') {
    next.wallpaper = 'architecture';
  }
  if (next.accent !== 'blue' && next.accent !== 'purple' && next.accent !== 'ice') next.accent = 'blue';
  if (next.motion !== 'system' && next.motion !== 'full' && next.motion !== 'reduced') next.motion = 'system';
  if (next.wallpaper === 'signal' && !next.signalUnlocked) next.wallpaper = 'architecture';
  next.sound = input?.sound === true;
  next.hiddenIcons = Array.isArray(input?.hiddenIcons) ? input.hiddenIcons.filter((id) => typeof id === 'string') : [];
  next.iconPositions = input?.iconPositions && typeof input.iconPositions === 'object' ? input.iconPositions : {};
  next.customLayout = input?.customLayout === true;
  next.signalUnlocked = input?.signalUnlocked === true;
  next.seenHint = input?.seenHint === true;
  next.companion = input?.companion === true;
  return next;
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return normalizeSettings(JSON.parse(raw) as Partial<Settings>);
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* Private mode can refuse storage. The session still works. */
  }
}

export function applySettings(settings: Settings): void {
  const root = document.documentElement;
  root.dataset.wallpaper = settings.wallpaper;
  root.dataset.accent = settings.accent;
  root.dataset.companion = settings.companion ? 'on' : 'off';
  root.classList.toggle('force-motion', settings.motion === 'full');
  root.classList.toggle('force-reduce', settings.motion === 'reduced');
  const [accent, accent2] = accents[settings.accent];
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-2', accent2);
}

export function motionReduced(settings: Settings): boolean {
  if (settings.motion === 'reduced') return true;
  if (settings.motion === 'full') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
