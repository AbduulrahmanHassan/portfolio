export type CategoryId = 'xr' | 'simulation' | 'game' | '2d' | 'showreel' | 'interactive';

/** Abstract vector cover used when a project has no photo/video assets. */
export type ProjectIllustrationId = 'radar-scan';

export type ProjectLink = { label: string; href: string };

export type ProjectScreenshot = { src: string; caption?: string };

export type ProjectVideoInput =
  | {
      type: 'vimeo';
      vimeoId: string;
      hash?: string;
      duration?: number;
      aspect?: number;
      uploaded?: string;
    }
  | {
      type: 'youtube';
      youtubeId: string;
      duration?: number;
      aspect?: number;
    }
  | {
      type: 'file';
      src: string;
      poster?: string;
      duration?: number;
      aspect?: number;
    };

/**
 * This is the record you copy when adding a project.
 * Only id, name, and slug are required. Leave unused fields off the object.
 */
export type ProjectEntry = {
  id: string;
  name: string;
  slug: string;
  summary?: string;
  description?: string | string[];
  categories?: CategoryId[];
  category?: CategoryId;
  showreelTitle?: string;
  role?: string;
  technologies?: string[];
  features?: string[];
  development?: string[];
  outcomes?: string[];
  footage?: string[];
  period?: string;
  status?: string;
  featured?: boolean;
  thumbnail?: string;
  cover?: string;
  /** Original vector illustration when no real project photos/videos exist. */
  illustration?: ProjectIllustrationId;
  screenshots?: ProjectScreenshot[];
  videos?: ProjectVideoInput[];
  links?: ProjectLink[];
  quote?: string;
  /**
   * Verified client / “developed for” display names only.
   * Leave empty when the relationship is not confirmed.
   */
  clients?: string[];
};

export type ProjectVideo =
  | {
      kind: 'vimeo';
      vimeoId: string;
      hash: string;
      duration: number;
      aspect: number;
      uploaded?: string;
    }
  | {
      kind: 'youtube';
      youtubeId: string;
      duration: number;
      aspect: number;
    }
  | {
      kind: 'file';
      src: string;
      poster?: string;
      duration?: number;
      aspect: number;
    };

export type Project = {
  id: string;
  slug: string;
  name: string;
  showreelTitle?: string;
  categories: CategoryId[];
  summary: string;
  overview: string[];
  role?: string;
  technologies: string[];
  features: string[];
  development: string[];
  outcomes: string[];
  footage: string[];
  period?: string;
  status?: string;
  featured: boolean;
  thumbnail?: string;
  cover?: string;
  illustration?: ProjectIllustrationId;
  screenshots: ProjectScreenshot[];
  video?: ProjectVideo;
  links: ProjectLink[];
  quote?: string;
  clients: string[];
};

export type Skill = {
  id: string;
  name: string;
  group: string;
  source: 'Resume' | 'Biography';
  note: string;
  projectIds: string[];
};

export type ExperienceEntry = {
  id: string;
  title: string;
  organization: string;
  period: string;
  place: string;
  summary: string;
  points?: string[];
  /** Organizations named in the role without claiming direct employment. */
  organizations?: string[];
  projectIds?: string[];
};

export type EducationEntry = ExperienceEntry;

export type CertificateEntry = {
  id: string;
  name: string;
  issuer?: string;
  period?: string;
  file?: string;
  note?: string;
};

export type TimelineItem = ExperienceEntry & { kind: 'Work' | 'Education' };

export type WallpaperFit = 'fill' | 'fit' | 'stretch' | 'center' | 'tile';

export type WallpaperDisplay = {
  fit: WallpaperFit;
  focusX: number;
  focusY: number;
  brightness: number;
  overlay: number;
  blur: number;
};

export type BuiltinWallpaper = {
  id: string;
  name: string;
  src: string;
  /** Hidden until the visitor unlocks it. */
  locked?: boolean;
  focusX?: number;
  focusY?: number;
};
