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
  | 'project';

export type CategoryId = 'xr' | 'simulation' | 'game' | 'showreel';

export type ProjectVideo = {
  vimeoId: string;
  hash: string;
  duration: number;
  aspect: number;
  uploaded: string;
};

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  id: string;
  name: string;
  showreelTitle?: string;
  categories: CategoryId[];
  summary: string;
  overview: string[];
  role: string;
  technologies: string[];
  features: string[];
  footage: string[];
  development: string[];
  outcomes: string[];
  period?: string;
  thumbnail?: string;
  video?: ProjectVideo;
  links: ProjectLink[];
};

export type Skill = {
  id: string;
  name: string;
  group: string;
  source: 'Resume' | 'Biography';
  note: string;
  projectIds: string[];
};

export type ExperienceItem = {
  id: string;
  kind: 'Work' | 'Education';
  title: string;
  organization: string;
  period: string;
  place: string;
  summary: string;
  points: string[];
  projectIds: string[];
};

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

export type WallpaperId = 'architecture' | 'grid' | 'signal';
export type AccentId = 'blue' | 'purple' | 'ice';
export type MotionPref = 'system' | 'full' | 'reduced';

export type Settings = {
  wallpaper: WallpaperId;
  accent: AccentId;
  sound: boolean;
  motion: MotionPref;
  hiddenIcons: string[];
  iconPositions: Record<string, { x: number; y: number }>;
  customLayout: boolean;
  signalUnlocked: boolean;
  seenHint: boolean;
  companion: boolean;
};
