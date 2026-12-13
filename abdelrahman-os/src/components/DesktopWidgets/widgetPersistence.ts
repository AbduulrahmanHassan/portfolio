import { defaultWidgets, widgetMeta, WIDGET_IDS } from './WidgetRegistry';
import type { WidgetId, WidgetInstance } from './widgetTypes';

const KEY = 'aos-widgets-v1';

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
  for (const id of WIDGET_IDS) {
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
    /* ignore quota */
  }
  window.dispatchEvent(new Event('aos-widgets'));
}

export function resetWidgets(): WidgetInstance[] {
  const next = defaultWidgets();
  saveWidgets(next);
  return next;
}
