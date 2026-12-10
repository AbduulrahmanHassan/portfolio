import { apps } from '../data/apps';
import { createArchive, type FsNode } from '../data/files';
import { projects, socials, timeline } from '../content/catalog';
import { skills } from '../data/skills';
import type { AppId } from '../data/types';

export type SearchHit = {
  id: string;
  group: 'Applications' | 'Projects' | 'Skills' | 'Experience' | 'Archive';
  title: string;
  subtitle: string;
  appId?: AppId;
  projectId?: string;
  href?: string;
  skillId?: string;
};

function score(query: string, title: string, extra: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = title.toLowerCase();
  const rest = extra.toLowerCase();
  if (name === q) return 100;
  if (name.startsWith(q)) return 82;
  if (name.includes(q)) return 64;
  if (rest.includes(q)) return 42;
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((token) => name.includes(token) || rest.includes(token))) return 48;
  return 0;
}

function walkFiles(node: FsNode, hits: SearchHit[], query: string) {
  if (node.kind === 'file') {
    const value = score(query, node.name, `${node.body ?? ''} ${node.detail ?? ''}`);
    if (value) {
      hits.push({
        id: `file-${node.id}`,
        group: 'Archive',
        title: node.name,
        subtitle: node.detail || 'Archive file',
        appId: node.action?.type === 'app' ? node.action.appId : node.action?.type === 'resume' ? 'resume' : 'computer',
        projectId: node.action?.type === 'project' ? node.action.projectId : undefined,
        href: node.action?.type === 'href' ? node.action.href : undefined,
      });
    }
  }
  node.children?.forEach((child) => walkFiles(child, hits, query));
}

export function searchPortfolio(query: string): SearchHit[] {
  const q = query.trim();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const app of apps) {
    if (!app.listed) continue;
    const value = score(q, app.title, `${app.blurb} ${app.keywords.join(' ')} ${app.desktopLabel}`);
    if (value) {
      hits.push({
        id: `app-${app.id}`,
        group: 'Applications',
        title: app.title,
        subtitle: app.blurb,
        appId: app.id,
      });
    }
  }

  for (const project of projects) {
    const extra = [
      project.summary,
      project.showreelTitle ?? '',
      project.technologies.join(' '),
      project.categories.join(' '),
      project.overview.join(' '),
    ].join(' ');
    if (score(q, project.name, extra) || (project.showreelTitle && score(q, project.showreelTitle, extra))) {
      hits.push({
        id: `project-${project.id}`,
        group: 'Projects',
        title: project.name,
        subtitle: project.summary,
        projectId: project.id,
      });
    }
  }

  for (const skill of skills) {
    if (score(q, skill.name, `${skill.group} ${skill.note}`)) {
      hits.push({
        id: `skill-${skill.id}`,
        group: 'Skills',
        title: skill.name,
        subtitle: skill.group,
        appId: 'skills',
        skillId: skill.id,
      });
    }
  }

  for (const item of timeline) {
    const orgNames = (item.organizations ?? []).join(' ');
    if (score(q, item.organization, `${item.title} ${item.summary} ${item.place} ${(item.points ?? []).join(' ')} ${orgNames}`)) {
      hits.push({
        id: `exp-${item.id}`,
        group: 'Experience',
        title: item.organization,
        subtitle: `${item.title} · ${item.period}`,
        appId: 'experience',
      });
    }
  }

  for (const email of socials.emails) {
    if (score(q, email.value, email.label)) {
      hits.push({
        id: `mail-${email.value}`,
        group: 'Archive',
        title: email.value,
        subtitle: email.label,
        href: email.href,
      });
    }
  }

  walkFiles(createArchive(), hits, q);

  const seen = new Set<string>();
  return hits
    .filter((hit) => {
      const key = `${hit.group}:${hit.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 14);
}
