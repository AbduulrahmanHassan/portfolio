import type { AppId } from '../data/types';

const KEY = 'aos-recent-v1';
const MAX = 8;

export type RecentEntry = {
  kind: 'app' | 'project';
  id: string;
  title: string;
  at: number;
};

function read(): RecentEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && (item.kind === 'app' || item.kind === 'project') && item.id && item.title);
  } catch {
    return [];
  }
}

function write(items: RecentEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
  } catch {
    /* ignore */
  }
}

export function loadRecent(): RecentEntry[] {
  return read();
}

export function pushRecent(entry: Omit<RecentEntry, 'at'>): RecentEntry[] {
  const next = [{ ...entry, at: Date.now() }, ...read().filter((item) => !(item.kind === entry.kind && item.id === entry.id))].slice(
    0,
    MAX,
  );
  write(next);
  window.dispatchEvent(new Event('aos-recent'));
  return next;
}

export function recentAppLabel(appId: AppId, title: string) {
  return pushRecent({ kind: 'app', id: appId, title });
}

export function recentProject(projectId: string, title: string) {
  return pushRecent({ kind: 'project', id: projectId, title });
}
