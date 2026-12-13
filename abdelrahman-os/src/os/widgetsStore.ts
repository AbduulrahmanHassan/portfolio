export type WidgetId = 'clock' | 'featured' | 'recent' | 'launch' | 'activity';

export type WidgetInstance = {
  id: WidgetId;
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
};

const KEY = 'aos-widgets-v1';

export const widgetMeta: Record<
  WidgetId,
  { title: string; description: string; minW: number; minH: number; defaultW: number; defaultH: number }
> = {
  clock: {
    title: 'Clock & Calendar',
    description: 'Live local time and date.',
    minW: 200,
    minH: 120,
    defaultW: 240,
    defaultH: 148,
  },
  featured: {
    title: 'Featured Project',
    description: 'Highlight from the project database.',
    minW: 240,
    minH: 180,
    defaultW: 280,
    defaultH: 260,
  },
  recent: {
    title: 'Recently Opened',
    description: 'Apps and projects you opened lately.',
    minW: 220,
    minH: 160,
    defaultW: 260,
    defaultH: 220,
  },
  launch: {
    title: 'Quick Launch',
    description: 'Shortcuts into portfolio apps.',
    minW: 200,
    minH: 140,
    defaultW: 240,
    defaultH: 200,
  },
  activity: {
    title: 'Portfolio Activity',
    description: 'Real counts from the catalog.',
    minW: 200,
    minH: 140,
    defaultW: 240,
    defaultH: 180,
  },
};

export function defaultWidgets(): WidgetInstance[] {
  return [
    { id: 'clock', x: 24, y: 24, w: 240, h: 148, visible: true },
    { id: 'featured', x: 280, y: 24, w: 280, h: 260, visible: true },
    { id: 'launch', x: 24, y: 196, w: 240, h: 200, visible: true },
    { id: 'recent', x: 580, y: 24, w: 260, h: 220, visible: false },
    { id: 'activity', x: 280, y: 304, w: 240, h: 180, visible: false },
  ];
}

function sanitize(items: WidgetInstance[]): WidgetInstance[] {
  const seen = new Set<WidgetId>();
  const next: WidgetInstance[] = [];
  for (const item of items) {
    if (!widgetMeta[item.id] || seen.has(item.id)) continue;
    seen.add(item.id);
    const meta = widgetMeta[item.id];
    next.push({
      id: item.id,
      x: Math.max(8, Number(item.x) || 24),
      y: Math.max(8, Number(item.y) || 24),
      w: Math.max(meta.minW, Number(item.w) || meta.defaultW),
      h: Math.max(meta.minH, Number(item.h) || meta.defaultH),
      visible: item.visible !== false,
    });
  }
  for (const id of Object.keys(widgetMeta) as WidgetId[]) {
    if (!seen.has(id)) {
      const fallback = defaultWidgets().find((item) => item.id === id)!;
      next.push({ ...fallback, visible: false });
    }
  }
  return next;
}

export function loadWidgets(): WidgetInstance[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultWidgets();
    return sanitize(JSON.parse(raw) as WidgetInstance[]);
  } catch {
    return defaultWidgets();
  }
}

export function saveWidgets(items: WidgetInstance[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sanitize(items)));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('aos-widgets'));
}

export function resetWidgets(): WidgetInstance[] {
  const next = defaultWidgets();
  saveWidgets(next);
  return next;
}
