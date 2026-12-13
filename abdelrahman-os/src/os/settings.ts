import { portfolioConfig } from '../data/portfolio.config';
import { wallpapers } from '../data/wallpapers';
import type { Settings, WallpaperFit } from '../data/types';
import { isThemeId, themeById } from './themes';

export const SETTINGS_KEY = 'aos-settings-v2';
const LEGACY_SETTINGS_KEY = 'aos-settings-v1';
export const BOOT_KEY = 'aos-booted';
/** Bump when default desktop packing or icon set changes. */
export const LAYOUT_REVISION = 2;

const FITS = new Set<WallpaperFit>(['fill', 'fit', 'stretch', 'center', 'tile']);

export const defaultSettings: Settings = {
  wallpaperCustomized: false,
  wallpaperId: portfolioConfig.defaultWallpaperId,
  wallpaperUseCustom: false,
  wallpaperFit: portfolioConfig.defaultWallpaper.fit,
  wallpaperFocusX: portfolioConfig.defaultWallpaper.focusX,
  wallpaperFocusY: portfolioConfig.defaultWallpaper.focusY,
  wallpaperBrightness: portfolioConfig.defaultWallpaper.brightness,
  wallpaperOverlay: portfolioConfig.defaultWallpaper.overlay,
  wallpaperBlur: portfolioConfig.defaultWallpaper.blur,
  theme: 'blue',
  accent: 'blue',
  sound: false,
  motion: 'system',
  hiddenIcons: [],
  iconPositions: {},
  customLayout: false,
  layoutRevision: LAYOUT_REVISION,
  signalUnlocked: false,
  seenHint: false,
  companion: true,
  screensaverSeconds: 60,
  screensaverEnabled: true,
  screensaverShowYuki: true,
};

const accents = {
  blue: ['#548CFF', '#8B6CFF'],
  purple: ['#8B6CFF', '#548CFF'],
  ice: ['#79B8FF', '#8B6CFF'],
} as const;

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

type Legacy = Partial<Settings> & { wallpaper?: string };

export function normalizeSettings(input: Legacy | null | undefined): Settings {
  const raw = input ?? {};
  const next: Settings = { ...defaultSettings, ...raw };
  let customized = raw.wallpaperCustomized === true;
  let wallpaperId = typeof raw.wallpaperId === 'string' ? raw.wallpaperId : '';

  if (!wallpaperId && typeof raw.wallpaper === 'string') {
    const legacy: Record<string, string> = { architecture: 'default', grid: 'pixel', signal: 'signal' };
    wallpaperId = legacy[raw.wallpaper] ?? portfolioConfig.defaultWallpaperId;
    if (raw.wallpaper === 'grid' || raw.wallpaper === 'signal') customized = true;
  }

  if (!wallpapers.some((item) => item.id === wallpaperId)) wallpaperId = portfolioConfig.defaultWallpaperId;
  if (wallpaperId === 'signal' && raw.signalUnlocked !== true) {
    wallpaperId = portfolioConfig.defaultWallpaperId;
    customized = false;
  }

  next.wallpaperCustomized = customized;
  next.wallpaperId = wallpaperId;
  next.wallpaperUseCustom = raw.wallpaperUseCustom === true && customized;
  next.wallpaperFit = FITS.has(raw.wallpaperFit as WallpaperFit)
    ? (raw.wallpaperFit as WallpaperFit)
    : defaultSettings.wallpaperFit;
  next.wallpaperFocusX = clamp(raw.wallpaperFocusX, 0, 100, defaultSettings.wallpaperFocusX);
  next.wallpaperFocusY = clamp(raw.wallpaperFocusY, 0, 100, defaultSettings.wallpaperFocusY);
  next.wallpaperBrightness = clamp(raw.wallpaperBrightness, 40, 140, defaultSettings.wallpaperBrightness);
  next.wallpaperOverlay = clamp(raw.wallpaperOverlay, 0, 0.75, defaultSettings.wallpaperOverlay);
  next.wallpaperBlur = clamp(raw.wallpaperBlur, 0, 16, defaultSettings.wallpaperBlur);

  next.theme = isThemeId(raw.theme) ? raw.theme : 'blue';
  if (next.accent !== 'blue' && next.accent !== 'purple' && next.accent !== 'ice') next.accent = 'blue';
  if (next.motion !== 'system' && next.motion !== 'full' && next.motion !== 'reduced') next.motion = 'system';
  next.sound = raw.sound === true;
  next.hiddenIcons = Array.isArray(raw.hiddenIcons) ? raw.hiddenIcons.filter((id) => typeof id === 'string') : [];
  next.iconPositions = raw.iconPositions && typeof raw.iconPositions === 'object' ? { ...raw.iconPositions } : {};
  next.customLayout = raw.customLayout === true;
  next.signalUnlocked = raw.signalUnlocked === true;
  next.seenHint = raw.seenHint === true;
  next.companion = raw.companion === true;
  next.screensaverEnabled = raw.screensaverEnabled !== false;
  next.screensaverShowYuki = raw.screensaverShowYuki !== false;
  next.screensaverSeconds = clamp(raw.screensaverSeconds, 0, 600, defaultSettings.screensaverSeconds);

  const revision = typeof raw.layoutRevision === 'number' ? raw.layoutRevision : 0;
  if (revision < LAYOUT_REVISION) {
    next.iconPositions = {};
    next.customLayout = false;
    next.layoutRevision = LAYOUT_REVISION;
  } else {
    next.layoutRevision = LAYOUT_REVISION;
  }

  return next;
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY) ?? localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const normalized = normalizeSettings(JSON.parse(raw) as Legacy);
    saveSettings(normalized);
    if (localStorage.getItem(LEGACY_SETTINGS_KEY)) localStorage.removeItem(LEGACY_SETTINGS_KEY);
    return normalized;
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
  const theme = themeById[settings.theme] ?? themeById.blue;
  root.dataset.theme = theme.id;
  root.dataset.accent = settings.accent;
  root.dataset.companion = settings.companion ? 'on' : 'off';
  root.classList.toggle('force-motion', settings.motion === 'full');
  root.classList.toggle('force-reduce', settings.motion === 'reduced');
  root.style.colorScheme = theme.colorScheme;

  for (const [key, value] of Object.entries(theme.vars)) {
    root.style.setProperty(key, value);
  }

  // Original Blue keeps the classic accent swatches as a secondary tint.
  if (theme.id === 'blue') {
    const [accent, accent2] = accents[settings.accent];
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-2', accent2);
    root.style.setProperty('--start-accent', accent);
  }
}

export function motionReduced(settings: Settings): boolean {
  if (settings.motion === 'reduced') return true;
  if (settings.motion === 'full') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function activeWallpaperChoice(settings: Settings): { id: string; custom: boolean } {
  if (!settings.wallpaperCustomized) return { id: portfolioConfig.defaultWallpaperId, custom: false };
  return { id: settings.wallpaperId, custom: settings.wallpaperUseCustom };
}
