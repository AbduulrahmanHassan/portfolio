import { useEffect, useMemo, useRef, useState } from 'react';
import { appById, apps, desktopOrder } from '../data/apps';
import { profile } from '../data/profile';
import type { AppId } from '../data/types';
import { useOs } from '../os/OsContext';
import { desktopRect } from '../os/bounds';
import { cx } from '../utils/format';
import { Glyph } from './Icons';

/** Row-major two-column grid so paired icons (e.g. Experience | Contact) sit side by side. */
function packIcons(height: number, ids: string[]) {
  const columns = 2;
  const rows = Math.max(1, Math.ceil(ids.length / columns));
  const colW = 128;
  const rowH = Math.max(86, Math.min(104, Math.floor((height - 28) / rows)));
  const positions: Record<string, { x: number; y: number }> = {};
  ids.forEach((id, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    positions[id] = { x: 14 + column * colW, y: 14 + row * rowH };
  });
  return positions;
}

export function Desktop() {
  const { mode, settings, openApp, patchSettings, setMenu, menu, play, resetLayout } = useOs();
  const [selected, setSelected] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 1280, h: 720 });
  const brandClicks = useRef(0);
  const iconRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const visible = desktopOrder.filter((id) => {
    const app = appById(id);
    return Boolean(app?.desktop) && !settings.hiddenIcons.includes(id);
  });

  useEffect(() => {
    const element = document.getElementById('os-desktop');
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setSize({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const defaults = useMemo(() => packIcons(size.h, visible), [size.h, visible]);

  function place(id: string) {
    const saved = settings.customLayout ? settings.iconPositions[id] : undefined;
    const base = saved ?? defaults[id] ?? { x: 16, y: 16 };
    return {
      x: Math.min(Math.max(8, base.x), Math.max(8, size.w - 120)),
      y: Math.min(Math.max(8, base.y), Math.max(8, size.h - 100)),
    };
  }

  function openIcon(id: AppId) {
    setSelected(id);
    openApp(id);
  }

  function onIconKeyDown(event: React.KeyboardEvent, id: string) {
    if (event.key === 'Enter') {
      event.preventDefault();
      openIcon(id as AppId);
      return;
    }
    const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (!arrows.includes(event.key)) return;
    event.preventDefault();
    const current = place(id);
    let best: string | null = null;
    let bestScore = Infinity;
    for (const other of visible) {
      if (other === id) continue;
      const next = place(other);
      const dx = next.x - current.x;
      const dy = next.y - current.y;
      if (event.key === 'ArrowLeft' && dx >= -8) continue;
      if (event.key === 'ArrowRight' && dx <= 8) continue;
      if (event.key === 'ArrowUp' && dy >= -8) continue;
      if (event.key === 'ArrowDown' && dy <= 8) continue;
      const primary = event.key === 'ArrowLeft' || event.key === 'ArrowRight' ? Math.abs(dx) : Math.abs(dy);
      const secondary = event.key === 'ArrowLeft' || event.key === 'ArrowRight' ? Math.abs(dy) : Math.abs(dx);
      const score = primary + secondary * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    if (best) {
      setSelected(best);
      iconRefs.current[best]?.focus();
    }
  }

  function onIconPointerDown(event: React.PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0 || mode === 'mobile') return;
    const origin = place(id);
    const startX = event.clientX;
    const startY = event.clientY;
    let dragged = false;
    let live = origin;
    const button = event.currentTarget;

    function move(ev: PointerEvent) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragged && Math.hypot(dx, dy) < 5) return;
      dragged = true;
      const bounds = desktopRect();
      live = {
        x: Math.min(Math.max(8, origin.x + dx), bounds.width - 104),
        y: Math.min(Math.max(8, origin.y + dy), bounds.height - 90),
      };
      button.style.left = `${live.x}px`;
      button.style.top = `${live.y}px`;
    }

    function up() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!dragged) return;
      button.dataset.dragged = '1';
      patchSettings({
        customLayout: true,
        iconPositions: { ...settings.iconPositions, [id]: live },
      });
    }

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function onContextMenu(event: React.MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest('.win')) return;
    event.preventDefault();
    const icon = target.closest<HTMLElement>('[data-icon]');
    const items = icon
      ? [{ id: 'open', label: `Open ${icon.dataset.label ?? 'application'}`, run: () => openApp(icon.dataset.icon as AppId) }]
      : [
          { id: 'projects', label: 'Open Projects', run: () => openApp('projects') },
          { id: 'about', label: 'Open About Me', run: () => openApp('about') },
        ];
    items.push(
      { id: 'settings', label: 'Settings', run: () => openApp('settings') },
      { id: 'reset', label: 'Reset icon positions', run: () => resetLayout() },
    );
    setMenu({ x: event.clientX, y: event.clientY, items });
  }

  const menuX = menu ? Math.min(menu.x, window.innerWidth - 230) : 0;
  const menuY = menu ? Math.min(menu.y, window.innerHeight - menu.items.length * 40 - 16) : 0;

  return (
    <>
      <div
        className="desk-hit"
        onContextMenu={onContextMenu}
        onPointerDown={() => {
          setSelected(null);
          setMenu(null);
        }}
      />
      <header className="desk-brand">
        <button
          type="button"
          className="desk-brand-btn"
          onClick={() => {
            brandClicks.current += 1;
            if (brandClicks.current === 5) {
              patchSettings(
                { companion: true },
                settings.companion
                  ? 'The pixel is already on the wallpaper.'
                  : 'A pixel stayed on the wallpaper. It is not a credential.',
              );
            }
          }}
        >
          <span>ABDELRAHMAN.OS</span>
          <small>{profile.desktopSubtitle}</small>
        </button>
      </header>
      {!settings.seenHint && (
        <aside className="desk-hint">
          <p>
            {mode === 'mobile'
              ? 'Tap an icon to open it. The bar at the bottom switches applications.'
              : 'Click once to select an icon. Double-click or press Enter to open it. Drag windows from the title bar.'}
          </p>
          <div>
            <button type="button" onClick={() => openApp('projects')}>
              Projects
            </button>
            <button type="button" onClick={() => openApp('about')}>
              About
            </button>
            <button type="button" onClick={() => openApp('contact')}>
              Contact
            </button>
            <button type="button" onClick={() => patchSettings({ seenHint: true })}>
              Dismiss
            </button>
          </div>
        </aside>
      )}
      <div className="desk-icons" role="listbox" aria-label="Desktop applications" aria-activedescendant={selected ?? undefined}>
        {visible.length === 0 && <p className="desk-empty">Icons are hidden. Open Start to reach applications.</p>}
        {visible.map((id) => {
          const app = appById(id);
          if (!app) return null;
          const position = place(id);
          return (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={selected === id}
              data-icon={id}
              data-label={app.desktopLabel}
              ref={(node) => {
                iconRefs.current[id] = node;
              }}
              className={cx('desk-icon', selected === id && 'is-selected')}
              style={mode === 'mobile' ? undefined : { left: position.x, top: position.y }}
              onContextMenu={onContextMenu}
              onPointerDown={(event) => onIconPointerDown(event, id)}
              onMouseEnter={() => play('hover')}
              onKeyDown={(event) => onIconKeyDown(event, id)}
              onClick={(event) => {
                const button = event.currentTarget;
                if (button.dataset.dragged === '1') {
                  delete button.dataset.dragged;
                  return;
                }
                setSelected(id);
                const coarse = window.matchMedia('(pointer: coarse)').matches;
                if (mode === 'mobile' || coarse || event.detail >= 2) openIcon(id);
              }}
            >
              <span className="desk-icon-glyph">
                <Glyph id={id} />
              </span>
              <span>{app.desktopLabel}</span>
            </button>
          );
        })}
      </div>
      {menu && (
        <div className="desk-menu" style={{ left: menuX, top: menuY }} role="menu">
          {menu.items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                item.run();
                setMenu(null);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      <span className="sr-only">{apps.filter((app) => app.desktop).length} desktop applications</span>
    </>
  );
}
