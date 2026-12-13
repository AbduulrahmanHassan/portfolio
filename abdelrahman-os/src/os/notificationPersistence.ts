import type { CenterNotice, PushNoticeInput } from './notificationTypes';

const KEY = 'aos-notifications-v1';
const MAX = 40;

function read(): CenterNotice[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CenterNotice[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function write(items: CenterNotice[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
  } catch {
    /* ignore quota */
  }
  window.dispatchEvent(new Event('aos-notifications'));
}

export function loadNotifications(): CenterNotice[] {
  return read();
}

export function unreadCount(items = read()): number {
  return items.filter((item) => !item.read).length;
}

export function pushNotification(input: PushNoticeInput): CenterNotice[] {
  const items = read();
  const now = Date.now();
  if (input.fingerprint) {
    const recent = items.find(
      (item) => item.fingerprint === input.fingerprint && now - item.at < (input.cooldownMs ?? 120000),
    );
    if (recent) return items;
  }
  const next: CenterNotice = {
    id: input.id ?? `n${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    title: input.title,
    message: input.message,
    category: input.category,
    at: now,
    read: false,
    appId: input.appId,
    projectId: input.projectId,
    fingerprint: input.fingerprint,
  };
  const list = [next, ...items].slice(0, MAX);
  write(list);
  return list;
}

export function markNotificationRead(id: string): CenterNotice[] {
  const list = read().map((item) => (item.id === id ? { ...item, read: true } : item));
  write(list);
  return list;
}

export function markAllNotificationsRead(): CenterNotice[] {
  const list = read().map((item) => ({ ...item, read: true }));
  write(list);
  return list;
}

export function dismissNotification(id: string): CenterNotice[] {
  const list = read().filter((item) => item.id !== id);
  write(list);
  return list;
}

export function clearNotifications(): CenterNotice[] {
  write([]);
  return [];
}
