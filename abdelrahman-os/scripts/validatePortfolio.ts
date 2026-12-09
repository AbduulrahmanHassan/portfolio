import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { certificates } from '../src/data/certificates';
import { portfolioConfig } from '../src/data/portfolio.config';
import { profile } from '../src/data/profile';
import { projectEntries } from '../src/data/projects';
import { resume } from '../src/data/resume';
import { wallpapers } from '../src/data/wallpapers';
import { validateContent } from '../src/content/validate';

function fileFor(publicPath: string): string {
  return resolve(process.cwd(), 'public', publicPath.replace(/^\//, ''));
}

function exists(publicPath: string, label: string) {
  if (!existsSync(fileFor(publicPath))) {
    throw new Error(`Portfolio content: ${label} points at "${publicPath}", but that file is not in public/.`);
  }
}

export function validatePortfolioFiles(): void {
  validateContent();
  if (profile.photo) exists(profile.photo, 'profile photo');
  exists(resume.url, 'resume');
  for (const paper of wallpapers) exists(paper.src, `wallpaper "${paper.name}"`);
  if (!wallpapers.some((item) => item.id === portfolioConfig.defaultWallpaperId)) {
    throw new Error('Portfolio content: defaultWallpaperId does not match wallpapers.ts.');
  }
  for (const certificate of certificates) {
    if (certificate.file) exists(certificate.file, `certificate "${certificate.name}"`);
  }
  for (const project of projectEntries) {
    if (project.thumbnail) exists(project.thumbnail, `${project.name} thumbnail`);
    if (project.cover) exists(project.cover, `${project.name} cover`);
    for (const shot of project.screenshots ?? []) exists(shot.src, `${project.name} screenshot`);
    for (const video of project.videos ?? []) {
      if (video.type === 'file') {
        exists(video.src, `${project.name} video`);
        if (video.poster) exists(video.poster, `${project.name} video poster`);
      }
    }
  }
}
