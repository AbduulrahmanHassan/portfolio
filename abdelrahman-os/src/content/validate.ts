import type { CategoryId } from '../data/schema';
import { projectEntries } from '../data/projects';
import { wallpapers } from '../data/wallpapers';
import { portfolioConfig } from '../data/portfolio.config';
import { certificates } from '../data/certificates';
import { resume } from '../data/resume';
import { profile } from '../data/profile';

const CATEGORIES = new Set<CategoryId>(['xr', 'simulation', 'game', '2d', 'showreel', 'interactive']);
const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const VIDEO_EXT = /\.(mp4|webm)$/i;
const LINK_OK = /^(https?:\/\/|mailto:|tel:)/i;

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentError';
  }
}

function fail(message: string): never {
  throw new ContentError(`Portfolio content: ${message}`);
}

function checkAssetPath(owner: string, field: string, value: string | undefined, kind: 'image' | 'video' | 'file') {
  if (!value) return;
  if (!value.startsWith('/assets/')) {
    fail(`${owner} ${field} must start with /assets/. Received "${value}".`);
  }
  if (kind === 'image' && !IMAGE_EXT.test(value)) {
    fail(`${owner} ${field} must be a .jpg, .jpeg, .png, or .webp file. Received "${value}".`);
  }
  if (kind === 'video' && !VIDEO_EXT.test(value)) {
    fail(`${owner} ${field} must be a .mp4 or .webm file. Received "${value}".`);
  }
}

export function validateContent(): void {
  const ids = new Set<string>();
  const slugs = new Set<string>();

  if (!portfolioConfig.defaultWallpaperId) fail('portfolio.config.ts is missing defaultWallpaperId.');
  if (!wallpapers.some((item) => item.id === portfolioConfig.defaultWallpaperId)) {
    fail(`default wallpaper "${portfolioConfig.defaultWallpaperId}" is not listed in wallpapers.ts.`);
  }
  const wallpaperIds = new Set<string>();
  for (const paper of wallpapers) {
    if (wallpaperIds.has(paper.id)) fail(`duplicate wallpaper id "${paper.id}".`);
    wallpaperIds.add(paper.id);
    checkAssetPath(`wallpaper "${paper.name}"`, 'src', paper.src, 'image');
  }

  checkAssetPath('profile photo', 'photo', profile.photo || undefined, 'image');
  checkAssetPath('resume', 'url', resume.url, 'file');
  if (!resume.url.toLowerCase().endsWith('.pdf')) fail(`resume url must be a .pdf file. Received "${resume.url}".`);

  for (const certificate of certificates) {
    if (!certificate.id || !certificate.name) fail('a certificate is missing an id or name.');
    checkAssetPath(`certificate "${certificate.name}"`, 'file', certificate.file, 'file');
    if (certificate.file && !certificate.file.toLowerCase().endsWith('.pdf') && !IMAGE_EXT.test(certificate.file)) {
      fail(`certificate "${certificate.name}" file must be a .pdf or image. Received "${certificate.file}".`);
    }
  }

  for (const entry of projectEntries) {
    const label = entry.name || entry.id || '(unnamed project)';
    if (!entry.id?.trim()) fail(`a project is missing an id (near "${label}").`);
    if (!entry.name?.trim()) fail(`project "${entry.id}" is missing a name.`);
    if (!entry.slug?.trim()) fail(`project "${entry.name}" is missing a slug.`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
      fail(`project "${entry.name}" has slug "${entry.slug}". Use lowercase words separated by hyphens.`);
    }
    if (ids.has(entry.id)) fail(`duplicate project id "${entry.id}".`);
    if (slugs.has(entry.slug)) fail(`duplicate project slug "${entry.slug}".`);
    ids.add(entry.id);
    slugs.add(entry.slug);

    const categories = [...(entry.categories ?? []), ...(entry.category ? [entry.category] : [])];
    for (const category of categories) {
      if (!CATEGORIES.has(category)) {
        fail(
          `project "${entry.name}" has unknown category "${category}". Use xr, simulation, game, 2d, showreel, or interactive.`,
        );
      }
    }

    checkAssetPath(entry.name, 'thumbnail', entry.thumbnail, 'image');
    checkAssetPath(entry.name, 'cover', entry.cover, 'image');
    for (const shot of entry.screenshots ?? []) {
      checkAssetPath(entry.name, 'screenshot', shot.src, 'image');
    }
    for (const video of entry.videos ?? []) {
      if (video.type === 'file') {
        checkAssetPath(entry.name, 'video', video.src, 'video');
        checkAssetPath(entry.name, 'video poster', video.poster, 'image');
      } else if (video.type === 'vimeo') {
        if (!video.vimeoId?.trim()) fail(`project "${entry.name}" has a Vimeo video without a vimeoId.`);
      } else if (video.type === 'youtube') {
        if (!video.youtubeId?.trim()) fail(`project "${entry.name}" has a YouTube video without a youtubeId.`);
      } else {
        fail(`project "${entry.name}" has a video whose type is not "file", "vimeo", or "youtube".`);
      }
    }
    for (const link of entry.links ?? []) {
      if (!link.label?.trim() || !link.href?.trim()) fail(`project "${entry.name}" has a link missing a label or href.`);
      if (!LINK_OK.test(link.href)) {
        fail(`project "${entry.name}" link "${link.href}" must start with http://, https://, mailto:, or tel:.`);
      }
    }
  }
}
