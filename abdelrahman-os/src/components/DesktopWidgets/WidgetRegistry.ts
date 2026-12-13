import type { WidgetId, WidgetInstance, WidgetMeta } from './widgetTypes';

export const widgetMeta: Record<WidgetId, WidgetMeta> = {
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
    minH: 160,
    defaultW: 240,
    defaultH: 220,
  },
  activity: {
    title: 'Portfolio Overview',
    description: 'Real counts from the catalog.',
    minW: 200,
    minH: 140,
    defaultW: 240,
    defaultH: 180,
  },
};

export const WIDGET_IDS = Object.keys(widgetMeta) as WidgetId[];

export function defaultWidgets(): WidgetInstance[] {
  // Keep the left icon column clear; park defaults on the right under the brand.
  return [
    { id: 'clock', x: 980, y: 88, w: 240, h: 148, visible: true },
    { id: 'featured', x: 980, y: 252, w: 280, h: 260, visible: true },
    { id: 'launch', x: 700, y: 88, w: 240, h: 220, visible: false },
    { id: 'recent', x: 700, y: 328, w: 260, h: 220, visible: false },
    { id: 'activity', x: 700, y: 568, w: 240, h: 180, visible: false },
  ];
}
