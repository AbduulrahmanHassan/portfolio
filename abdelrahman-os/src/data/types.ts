export type {
  BuiltinWallpaper,
  CategoryId,
  CertificateEntry,
  EducationEntry,
  ExperienceEntry,
  Project,
  ProjectEntry,
  ProjectLink,
  ProjectScreenshot,
  ProjectVideo,
  ProjectVideoInput,
  Skill,
  TimelineItem,
  WallpaperDisplay,
  WallpaperFit,
} from './schema';

export type AppMeta = {
  id: AppId;
  title: string;
  desktopLabel: string;
  blurb: string;
  keywords: string[];
  group: 'Portfolio' | 'System';
  pinned: boolean;
  listed: boolean;
  desktop: boolean;
  width: number;
  height: number;
};

export type AppId =
  | 'computer'
  | 'about'
  | 'projects'
  | 'xr'
  | 'games'
  | 'art'
  | 'experience'
  | 'skills'
  | 'resume'
  | 'contact'
  | 'terminal'
  | 'settings'
  | 'recycle'
  | 'project'
  | 'yuki';

export type AccentId = 'blue' | 'purple' | 'ice';
export type ThemeId = 'blue' | 'dark' | 'white' | 'red' | 'black' | 'xp';
export type MotionPref = 'system' | 'full' | 'reduced';

export type Settings = {
  /** True after this browser chooses a wallpaper. Otherwise the global default is used. */
  wallpaperCustomized: boolean;
  wallpaperId: string;
  wallpaperUseCustom: boolean;
  wallpaperFit: import('./schema').WallpaperFit;
  wallpaperFocusX: number;
  wallpaperFocusY: number;
  wallpaperBrightness: number;
  wallpaperOverlay: number;
  wallpaperBlur: number;
  /** Full OS appearance theme. */
  theme: ThemeId;
  /** Accent tint used mainly with the Original Blue theme. */
  accent: AccentId;
  sound: boolean;
  motion: MotionPref;
  hiddenIcons: string[];
  iconPositions: Record<string, { x: number; y: number }>;
  customLayout: boolean;
  /** Bumped when default desktop packing changes; stale custom positions are cleared. */
  layoutRevision: number;
  signalUnlocked: boolean;
  seenHint: boolean;
  companion: boolean;
  /** Screensaver inactivity threshold in seconds (0 = disabled). */
  screensaverSeconds: number;
  screensaverEnabled: boolean;
  screensaverShowYuki: boolean;
};
