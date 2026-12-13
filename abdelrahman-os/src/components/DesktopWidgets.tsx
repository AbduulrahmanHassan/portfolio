import { useCallback, useEffect, useRef, useState } from 'react';
import { categories, projects } from '../content/catalog';
import { useOs } from '../os/OsContext';
import { loadRecent, type RecentEntry } from '../os/recentActivity';
import { getFeaturedProject, portfolioActivityStats } from '../os/yukiAssistant';
import {
  defaultWidgets,
  loadWidgets,
  resetWidgets,
  saveWidgets,
  widgetMeta,
  type WidgetId,
  type WidgetInstance,
} from '../os/widgetsStore';
import { cx } from '../utils/format';

export function DesktopWidgets() {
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

  const visible = widgets.filter((item) => item.visible);
  const featured = getFeaturedProject();
  const stats = portfolioActivityStats();

  return (
    <div className={cx('widget-layer', mode === 'mobile' && 'is-mobile')} aria-label="Desktop widgets">
      {mode === 'mobile' ? (
        <div className="widget-mobile-stack">
          {visible.map((item) => (
            <article key={item.id} className="os-widget">
              <header className="os-widget-head">
                <strong>{widgetMeta[item.id].title}</strong>
                <button type="button" data-widget-action onClick={() => patchWidget(item.id, { visible: false })} aria-label="Hide widget">
                  ×
                </button>
              </header>
              <WidgetBody id={item.id} recent={recent} featured={featured} stats={stats} openApp={openApp} />
            </article>
          ))}
        </div>
      ) : (
        visible.map((item) => (
          <article
            key={item.id}
            className="os-widget is-desktop"
            style={{ left: item.x, top: item.y, width: item.w, height: item.h }}
            onPointerDown={(event) => onDragStart(event, item.id)}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <header className="os-widget-head">
              <strong>{widgetMeta[item.id].title}</strong>
              <button type="button" data-widget-action onClick={() => patchWidget(item.id, { visible: false })} aria-label="Hide widget">
                ×
              </button>
            </header>
            <WidgetBody id={item.id} recent={recent} featured={featured} stats={stats} openApp={openApp} />
            <i
              className="os-widget-resize"
              data-widget-action
              onPointerDown={(event) => {
                event.stopPropagation();
                event.currentTarget.setPointerCapture(event.pointerId);
                resizeRef.current = { id: item.id, sx: event.clientX, sy: event.clientY, sw: item.w, sh: item.h };
              }}
            />
          </article>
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
            {(Object.keys(widgetMeta) as WidgetId[]).map((id) => {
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

function WidgetBody({
  id,
  recent,
  featured,
  stats,
  openApp,
}: {
  id: WidgetId;
  recent: RecentEntry[];
  featured: ReturnType<typeof getFeaturedProject>;
  stats: ReturnType<typeof portfolioActivityStats>;
  openApp: (appId: Parameters<ReturnType<typeof useOs>['openApp']>[0], projectId?: string) => void;
}) {
  if (id === 'clock') return <ClockWidget />;
  if (id === 'featured') {
    if (!featured) return <p className="muted">No featured project yet.</p>;
    return (
      <div className="widget-featured">
        {featured.thumbnail && <img src={featured.thumbnail} alt="" />}
        <strong>{featured.name}</strong>
        <p>{featured.summary}</p>
        <button type="button" className="text-btn" data-widget-action onClick={() => openApp('project', featured.id)}>
          Open project
        </button>
      </div>
    );
  }
  if (id === 'recent') {
    if (!recent.length) return <p className="muted">Open an app or project to fill this list.</p>;
    return (
      <ul className="widget-list">
        {recent.map((item) => (
          <li key={`${item.kind}-${item.id}`}>
            <button
              type="button"
              data-widget-action
              onClick={() => (item.kind === 'project' ? openApp('project', item.id) : openApp(item.id as 'about'))}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  if (id === 'launch') {
    const shortcuts: { label: string; appId: 'projects' | 'xr' | 'resume' | 'contact' | 'games' }[] = [
      { label: 'My Projects', appId: 'projects' },
      { label: 'XR Laboratory', appId: 'xr' },
      { label: 'Game Studio', appId: 'games' },
      { label: 'Resume', appId: 'resume' },
      { label: 'Contact', appId: 'contact' },
    ];
    return (
      <div className="widget-launch">
        {shortcuts.map((item) => (
          <button key={item.appId} type="button" className="text-btn" data-widget-action onClick={() => openApp(item.appId)}>
            {item.label}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="widget-activity">
      <p>
        <strong>{stats.projectCount}</strong> projects
      </p>
      <p className="muted">{stats.categories.join(' · ')}</p>
      <p>
        Featured: <strong>{stats.featuredName}</strong>
      </p>
      {stats.featuredId && (
        <button type="button" className="text-btn" data-widget-action onClick={() => openApp('project', stats.featuredId)}>
          Open featured
        </button>
      )}
      <p className="muted">{projects.length ? `${categories.length - 1} categories on file` : ''}</p>
    </div>
  );
}

function ClockWidget() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="widget-clock">
      <p className="widget-clock-time">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
      <p>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
    </div>
  );
}

export function ensureDefaultWidgetsOnce() {
  if (!localStorage.getItem('aos-widgets-v1')) saveWidgets(defaultWidgets());
}
