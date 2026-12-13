import { useCallback, useEffect, useRef, useState } from 'react';
import { useOs } from '../../os/OsContext';
import { loadRecent, type RecentEntry } from '../../os/recentActivity';
import { cx } from '../../utils/format';
import { WidgetBody } from './WidgetBody';
import { WidgetFrame } from './WidgetFrame';
import { WIDGET_IDS, widgetMeta } from './WidgetRegistry';
import { loadWidgets, resetWidgets, saveWidgets } from './widgetPersistence';
import type { WidgetId, WidgetInstance } from './widgetTypes';

export function WidgetManager() {
  const { mode, openApp, setMenu } = useOs();
  const [widgets, setWidgets] = useState<WidgetInstance[]>(() => loadWidgets());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [recent, setRecent] = useState<RecentEntry[]>(() => loadRecent());
  const dragRef = useRef<{ id: WidgetId; ox: number; oy: number } | null>(null);
  const resizeRef = useRef<{ id: WidgetId; sx: number; sy: number; sw: number; sh: number } | null>(null);

  useEffect(() => {
    const refresh = () => setWidgets(loadWidgets());
    const refreshRecent = () => setRecent(loadRecent());
    window.addEventListener('aos-widgets', refresh);
    window.addEventListener('aos-recent', refreshRecent);
    return () => {
      window.removeEventListener('aos-widgets', refresh);
      window.removeEventListener('aos-recent', refreshRecent);
    };
  }, []);

  useEffect(() => {
    const clampToViewport = () => {
      const maxX = Math.max(24, window.innerWidth - 24);
      const maxY = Math.max(24, window.innerHeight - 90);
      setWidgets((items) => {
        const next = items.map((item) => ({
          ...item,
          x: Math.min(item.x, Math.max(8, maxX - item.w)),
          y: Math.min(item.y, Math.max(8, maxY - Math.min(item.h, 120))),
        }));
        const changed = next.some((item, index) => item.x !== items[index].x || item.y !== items[index].y);
        if (changed) saveWidgets(next);
        return changed ? next : items;
      });
    };
    clampToViewport();
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, []);

  const commit = useCallback((next: WidgetInstance[]) => {
    setWidgets(next);
    saveWidgets(next);
  }, []);

  const patchWidget = useCallback(
    (id: WidgetId, partial: Partial<WidgetInstance>) => {
      commit(widgets.map((item) => (item.id === id ? { ...item, ...partial } : item)));
    },
    [commit, widgets],
  );

  const onDragStart = (event: React.PointerEvent, id: WidgetId) => {
    if (mode === 'mobile') return;
    if ((event.target as HTMLElement).closest('[data-widget-action]')) return;
    const item = widgets.find((w) => w.id === id);
    if (!item) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id, ox: event.clientX - item.x, oy: event.clientY - item.y };
  };

  const onDragMove = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    const resize = resizeRef.current;
    if (resize) {
      const meta = widgetMeta[resize.id];
      patchWidget(resize.id, {
        w: Math.max(meta.minW, resize.sw + (event.clientX - resize.sx)),
        h: Math.max(meta.minH, resize.sh + (event.clientY - resize.sy)),
      });
      return;
    }
    if (!drag) return;
    patchWidget(drag.id, {
      x: Math.max(8, event.clientX - drag.ox),
      y: Math.max(8, event.clientY - drag.oy),
    });
  };

  const onDragEnd = (event: React.PointerEvent) => {
    dragRef.current = null;
    resizeRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onResizeStart = (event: React.PointerEvent, id: WidgetId) => {
    const item = widgets.find((w) => w.id === id);
    if (!item) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeRef.current = { id, sx: event.clientX, sy: event.clientY, sw: item.w, sh: item.h };
  };

  const visible = widgets.filter((item) => item.visible);

  return (
    <div className={cx('widget-layer', mode === 'mobile' && 'is-mobile')} aria-label="Desktop widgets">
      {mode === 'mobile' ? (
        <div className="widget-mobile-stack">
          {visible.map((item) => (
            <WidgetFrame key={item.id} item={item} mobile onHide={() => patchWidget(item.id, { visible: false })}>
              <WidgetBody id={item.id} recent={recent} openApp={openApp} />
            </WidgetFrame>
          ))}
        </div>
      ) : (
        visible.map((item) => (
          <WidgetFrame
            key={item.id}
            item={item}
            onHide={() => patchWidget(item.id, { visible: false })}
            onDragStart={onDragStart}
            onDragMove={onDragMove}
            onDragEnd={onDragEnd}
            onResizeStart={onResizeStart}
          >
            <WidgetBody id={item.id} recent={recent} openApp={openApp} />
          </WidgetFrame>
        ))
      )}

      <div className="widget-dock">
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            setMenu(null);
            setPickerOpen((open) => !open);
          }}
        >
          Widgets
        </button>
      </div>

      {pickerOpen && (
        <div className="widget-picker" role="dialog" aria-label="Add widgets">
          <header>
            <strong>Desktop widgets</strong>
            <button type="button" onClick={() => setPickerOpen(false)} aria-label="Close">
              ×
            </button>
          </header>
          <ul>
            {WIDGET_IDS.map((id) => {
              const item = widgets.find((w) => w.id === id)!;
              return (
                <li key={id}>
                  <div>
                    <strong>{widgetMeta[id].title}</strong>
                    <p className="muted">{widgetMeta[id].description}</p>
                  </div>
                  <button type="button" className="text-btn" onClick={() => patchWidget(id, { visible: !item.visible })}>
                    {item.visible ? 'Hide' : 'Show'}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              commit(resetWidgets());
              setPickerOpen(false);
            }}
          >
            Restore default layout
          </button>
        </div>
      )}
    </div>
  );
}
