import type { PetPrefs } from './petTypes';

export const PET_STORAGE_KEY = 'aos-pet-v1';

export const defaultPetPrefs: PetPrefs = {
  enabled: true,
  name: 'Yuki',
  size: 1.35,
  speed: 1,
  autonomous: true,
  sound: true,
  reactToApps: true,
  aboveWindows: false,
  x: 72,
  y: 0,
  facing: 1,
};

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export function normalizePetPrefs(input: Partial<PetPrefs> | null | undefined, desktopH = 680): PetPrefs {
  const raw = input ?? {};
  const size = clamp(raw.size, 0.75, 2, defaultPetPrefs.size);
  const height = Math.round(64 * size);
  return {
    enabled: raw.enabled !== false,
    name: (() => {
      if (typeof raw.name !== 'string' || !raw.name.trim()) return defaultPetPrefs.name;
      const trimmed = raw.name.trim().slice(0, 18);
      // Rename the default companion from the earlier "Pixel" label.
      return trimmed === 'Pixel' ? defaultPetPrefs.name : trimmed;
    })(),
    size,
    speed: clamp(raw.speed, 0.5, 2, defaultPetPrefs.speed),
    autonomous: raw.autonomous !== false,
    sound: raw.sound !== false,
    reactToApps: raw.reactToApps !== false,
    aboveWindows: raw.aboveWindows === true,
    x: clamp(raw.x, 8, 4000, defaultPetPrefs.x),
    y: clamp(raw.y, 8, 4000, Math.max(8, desktopH - height - 24)),
    facing: raw.facing === -1 ? -1 : 1,
  };
}

export function loadPetPrefs(desktopH?: number): PetPrefs {
  try {
    const raw = localStorage.getItem(PET_STORAGE_KEY);
    if (!raw) return normalizePetPrefs(null, desktopH);
    return normalizePetPrefs(JSON.parse(raw) as Partial<PetPrefs>, desktopH);
  } catch {
    return normalizePetPrefs(null, desktopH);
  }
}

export function savePetPrefs(prefs: PetPrefs): void {
  try {
    localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* Private mode can refuse storage. */
  }
}
