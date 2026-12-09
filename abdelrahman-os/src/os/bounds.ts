export type Rect = { width: number; height: number };

export type Box = { x: number; y: number; w: number; h: number };

export function desktopRect(): Rect {
  const element = document.getElementById('os-desktop');
  if (!element) return { width: 1100, height: 680 };
  const rect = element.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
}

export function clampBox(box: Box, bounds: Rect, margin = 8): Box {
  const width = Math.min(Math.max(280, box.w), Math.max(280, bounds.width - margin * 2));
  const height = Math.min(Math.max(200, box.h), Math.max(200, bounds.height - margin * 2));
  const x = Math.min(Math.max(margin, box.x), Math.max(margin, bounds.width - 96));
  const y = Math.min(Math.max(margin, box.y), Math.max(margin, bounds.height - 40));
  return { x, y, w: width, h: height };
}

export function maximizedBox(bounds: Rect): Box {
  return { x: 8, y: 8, w: Math.max(280, bounds.width - 16), h: Math.max(200, bounds.height - 16) };
}

export function snappedBox(bounds: Rect, side: 'left' | 'right'): Box {
  const width = Math.max(280, Math.round(bounds.width / 2) - 14);
  return {
    x: side === 'left' ? 8 : Math.max(8, bounds.width - width - 8),
    y: 8,
    w: width,
    h: Math.max(200, bounds.height - 16),
  };
}
