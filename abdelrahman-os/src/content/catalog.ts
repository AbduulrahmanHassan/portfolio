import { certificates } from '../data/certificates';
import { education } from '../data/education';
import { experience } from '../data/experience';
import { portfolioConfig } from '../data/portfolio.config';
import { profile } from '../data/profile';
import { projectEntries } from '../data/projects';
import { resume } from '../data/resume';
import type { CategoryId, Project, ProjectEntry, TimelineItem } from '../data/schema';
import { socials } from '../data/socials';
import { wallpapers } from '../data/wallpapers';
import { validateContent } from './validate';

validateContent();

function paragraphs(value: ProjectEntry['description']): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value.filter((line) => line.trim()) : [value];
}

function resolveProject(entry: ProjectEntry): Project {
  const categories = [...new Set([...(entry.categories ?? []), ...(entry.category ? [entry.category] : [])])] as CategoryId[];
  const overview = paragraphs(entry.description);
  const firstVideo = entry.videos?.[0];
  const video = !firstVideo
    ? undefined
    : firstVideo.type === 'file'
      ? {
          kind: 'file' as const,
          src: firstVideo.src,
          poster: firstVideo.poster,
          duration: firstVideo.duration,
          aspect: firstVideo.aspect && firstVideo.aspect > 0 ? firstVideo.aspect : 16 / 9,
        }
      : firstVideo.type === 'youtube'
        ? {
            kind: 'youtube' as const,
            youtubeId: firstVideo.youtubeId,
            duration: firstVideo.duration ?? 0,
            aspect: firstVideo.aspect && firstVideo.aspect > 0 ? firstVideo.aspect : 16 / 9,
          }
        : {
            kind: 'vimeo' as const,
            vimeoId: firstVideo.vimeoId,
            hash: firstVideo.hash ?? '',
            duration: firstVideo.duration ?? 0,
            aspect: firstVideo.aspect && firstVideo.aspect > 0 ? firstVideo.aspect : 16 / 9,
            uploaded: firstVideo.uploaded,
          };

  return {
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    showreelTitle: entry.showreelTitle,
    categories,
    summary: entry.summary?.trim() || overview[0] || entry.name,
    overview,
    role: entry.role?.trim() || undefined,
    technologies: entry.technologies ?? [],
    features: entry.features ?? [],
    development: entry.development ?? [],
    outcomes: entry.outcomes ?? [],
    footage: entry.footage ?? [],
    period: entry.period,
    status: entry.status,
    featured: entry.featured === true,
    thumbnail: entry.thumbnail || entry.cover || entry.screenshots?.[0]?.src,
    cover: entry.cover || entry.thumbnail,
    illustration: entry.illustration,
    screenshots: entry.screenshots ?? [],
    video,
    links: entry.links ?? [],
    quote: entry.quote,
    clients: entry.clients ?? [],
  };
}

const ordered = [
  ...projectEntries.filter((entry) => entry.featured),
  ...projectEntries.filter((entry) => !entry.featured),
].map(resolveProject);

export const projects: Project[] = ordered;

export const categories: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All work' },
  { id: 'xr', label: 'XR / VR' },
  { id: 'simulation', label: 'Simulations' },
  { id: 'interactive', label: 'Interactive' },
  { id: 'game', label: 'Games' },
  { id: '2d', label: '2D Games' },
  { id: 'showreel', label: 'Showreel' },
];

export function projectById(id: string | undefined): Project | undefined {
  return projects.find((project) => project.id === id);
}

export function projectsIn(...ids: CategoryId[]): Project[] {
  return projects.filter((project) => ids.some((id) => project.categories.includes(id)));
}

/** Pick a random catalog project — used by featured widgets and Yuki. */
const featuredProjects = projects.filter(project => project.featured);

export function pickRandomProject(list: Project[] = featuredProjects): Project | undefined {
  if (!list.length) return undefined;
  return list[Math.floor(Math.random() * list.length)];
}

export const timeline: TimelineItem[] = [
  ...experience.map((item) => ({ ...item, kind: 'Work' as const })),
  ...education.map((item) => ({ ...item, kind: 'Education' as const })),
];

export { certificates, education, experience, portfolioConfig, profile, resume, socials, wallpapers };

export function wallpaperById(id: string) {
  return wallpapers.find((item) => item.id === id);
}
