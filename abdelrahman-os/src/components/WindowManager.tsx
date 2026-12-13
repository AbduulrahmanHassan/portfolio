import { Suspense, lazy, useEffect, useLayoutEffect, useRef, type ComponentType, type LazyExoticComponent, type PointerEvent as ReactPointerEvent } from 'react';
import type { AppId } from '../data/types';
import { useOs, WindowScope, type WinState } from '../os/OsContext';
import { desktopRect, maximizedBox, snappedBox, type Box } from '../os/bounds';
import { cx } from '../utils/format';
import { ErrorBoundary } from './ErrorBoundary';
import { Glyph } from './Icons';

const views: Record<AppId, LazyExoticComponent<ComponentType>> = {
  computer: lazy(() => import('../applications/MyComputer')),
  about: lazy(() => import('../applications/About')),
  projects: lazy(() => import('../applications/Projects')),
  xr: lazy(() => import('../applications/XRLab')),
  games: lazy(() => import('../applications/GameStudio')),
  art: lazy(() => import('../applications/ArtStudio')),
  experience: lazy(() => import('../applications/Experience')),
  skills: lazy(() => import('../applications/Skills')),
  resume: lazy(() => import('../applications/Resume')),
  contact: lazy(() => import('../applications/Contact')),
  terminal: lazy(() => import('../applications/Terminal')),
  settings: lazy(() => import('../applications/Settings')),
  recycle: lazy(() => import('../applications/Recycle')),
  yuki: lazy(() => import('../applications/YukiAssistant/YukiAssistant')),
  project: lazy(() => import('../applications/ProjectDetail')),
};

type Dir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export function WindowManager() {
  const { windows } = useOs();
  return (
    <div className="win-layer">
      <div id="snap-preview" hidden />
      {windows.map((win) => (
        <WindowFrame key={win.id} win={win} />
      ))}
    </div>
  );
}

function showSnap(kind: string) {
  const preview = document.getElementById('snap-preview');
  if (!preview) return;
  preview.dataset.snap = kind;
  preview.hidden = kind === '';
}

function WindowFrame({ win }: { win: WinState }) {
  const { mode, focusedId, focusWindow, closeWindow, minimizeWindow, toggleMaximize, commitBounds } = useOs();
  const frameRef = useRef<HTMLElement>(null);
  const dragging = useRef(false);
  const live = useRef<Box | null>(null);
  const focused = focusedId === win.id;
  const View = views[win.appId];

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    if (win.minimized) element.setAttribute('inert', '');
    else element.removeAttribute('inert');
  }, [win.minimized]);

  useEffect(() => {
    if (!focused || win.minimized) return;
    const element = frameRef.current;
    if (!element || element.contains(document.activeElement)) return;
    element.focus();
  }, [focused, win.minimized, win.id]);

  useLayoutEffect(() => {
    const element = frameRef.current;
    const box = live.current;
    if (!element || !dragging.current || !box) return;
    element.style.left = `${box.x}px`;
    element.style.top = `${box.y}px`;
    element.style.width = `${box.w}px`;
    element.style.height = `${box.h}px`;
  });

  function onTitlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button')) return;
    focusWindow(win.id);
    if (mode === 'mobile') return;
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    dragging.current = true;
    document.body.classList.add('is-dragging');
    let origin = { x: win.x, y: win.y, w: win.w, h: win.h, px: event.clientX, py: event.clientY };
    const remembered = win.restore ?? { x: win.x, y: win.y, w: win.w, h: win.h };
    let floating = !(win.maximized || win.snapped);

    function move(ev: PointerEvent) {
      const dx = ev.clientX - origin.px;
      const dy = ev.clientY - origin.py;
      if (!floating && Math.hypot(dx, dy) > 4) {
        const bounds = desktopRect();
        const rw = remembered.w;
        const rh = remembered.h;
        const nx = Math.min(Math.max(8, ev.clientX - rw * 0.4), Math.max(8, bounds.width - rw - 8));
        const ny = Math.max(8, ev.clientY - 18);
        origin = { x: nx, y: ny, w: rw, h: rh, px: ev.clientX, py: ev.clientY };
        floating = true;
        live.current = { x: nx, y: ny, w: rw, h: rh };
        commitBounds(win.id, { x: nx, y: ny, w: rw, h: rh, maximized: false, snapped: null, restore: null });
        return;
      }
      if (!floating) return;
      const bounds = desktopRect();
      const nx = Math.min(Math.max(-origin.w + 140, origin.x + dx), bounds.width - 80);
      const ny = Math.min(Math.max(0, origin.y + dy), bounds.height - 36);
      live.current = { x: nx, y: ny, w: origin.w, h: origin.h };
      const element = frameRef.current;
      if (element) {
        element.style.left = `${nx}px`;
        element.style.top = `${ny}px`;
      }
      if (ny < 10) showSnap('max');
      else if (nx < 16) showSnap('left');
      else if (nx + origin.w > bounds.width - 16) showSnap('right');
      else showSnap('');
    }

    function up() {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      dragging.current = false;
      document.body.classList.remove('is-dragging');
      const snap = document.getElementById('snap-preview')?.dataset.snap || '';
      showSnap('');
      const box = live.current;
      live.current = null;
      if (!floating || !box) return;
      const bounds = desktopRect();
      if (snap === 'left' || snap === 'right') {
        commitBounds(win.id, {
          ...snappedBox(bounds, snap),
          snapped: snap,
          maximized: false,
          restore: { x: origin.x, y: origin.y, w: origin.w, h: origin.h },
        });
      } else if (snap === 'max') {
        commitBounds(win.id, {
          ...maximizedBox(bounds),
          maximized: true,
          snapped: null,
          restore: { x: origin.x, y: origin.y, w: origin.w, h: origin.h },
        });
      } else if (Math.hypot(box.x - origin.x, box.y - origin.y) > 2) {
        commitBounds(win.id, { x: box.x, y: box.y, w: origin.w, h: origin.h, snapped: null, maximized: false, restore: null });
      }
    }

    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  function onResizeDown(event: ReactPointerEvent<HTMLElement>, dir: Dir) {
    event.stopPropagation();
    event.preventDefault();
    focusWindow(win.id);
    if (mode === 'mobile' || win.maximized) return;
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    dragging.current = true;
    document.body.classList.add('is-dragging');
    const start = { x: win.x, y: win.y, w: win.w, h: win.h, px: event.clientX, py: event.clientY };

    function move(ev: PointerEvent) {
      const bounds = desktopRect();
      const dx = ev.clientX - start.px;
      const dy = ev.clientY - start.py;
      let { x, y, w, h } = start;
      if (dir.includes('e')) w = start.w + dx;
      if (dir.includes('s')) h = start.h + dy;
      if (dir.includes('w')) {
        w = start.w - dx;
        x = start.x + dx;
      }
      if (dir.includes('n')) {
        h = start.h - dy;
        y = start.y + dy;
      }
      const minW = Math.min(340, bounds.width - 16);
      const minH = Math.min(220, bounds.height - 16);
      if (w < minW) {
        if (dir.includes('w')) x -= minW - w;
        w = minW;
      }
      if (h < minH) {
        if (dir.includes('n')) y -= minH - h;
        h = minH;
      }
      x = Math.min(Math.max(0, x), Math.max(0, bounds.width - 80));
      y = Math.min(Math.max(0, y), Math.max(0, bounds.height - 36));
      w = Math.min(w, bounds.width - x);
      h = Math.min(h, bounds.height - y);
      live.current = { x, y, w, h };
      const element = frameRef.current;
      if (element) {
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;
        element.style.width = `${w}px`;
        element.style.height = `${h}px`;
      }
    }

    function up() {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      dragging.current = false;
      document.body.classList.remove('is-dragging');
      const box = live.current;
      live.current = null;
      if (box) commitBounds(win.id, { ...box, snapped: null, maximized: false, restore: null });
    }

    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  }

  const handles: Dir[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

  return (
    <article
      ref={frameRef}
      className={cx('win', focused && 'is-focus', win.minimized && 'is-min', win.maximized && 'is-max')}
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }}
      role="dialog"
      aria-label={win.title}
      tabIndex={-1}
      data-window={win.appId}
      data-project={win.projectId}
      onPointerDown={() => {
        if (!focused) focusWindow(win.id);
      }}
    >
      <header className="win-title" onPointerDown={onTitlePointerDown} onDoubleClick={() => toggleMaximize(win.id)}>
        <Glyph id={win.appId} size={16} />
        <h2>{win.title}</h2>
        <div className="win-controls">
          <button type="button" className="win-home" onClick={() => minimizeWindow(win.id)}>
            Desktop
          </button>
          <button type="button" className="win-min" aria-label="Minimize" onClick={() => minimizeWindow(win.id)}>
            <i />
          </button>
          <button
            type="button"
            className="win-max"
            aria-label={win.maximized ? 'Restore' : 'Maximize'}
            onClick={() => toggleMaximize(win.id)}
          >
            <i />
          </button>
          <button type="button" className="win-close" aria-label="Close" onClick={() => closeWindow(win.id)}>
            <i />
          </button>
        </div>
      </header>
      <div className="win-body">
        <ErrorBoundary>
          <Suspense fallback={<div className="app-loading">Opening…</div>}>
            <WindowScope windowId={win.id} projectId={win.projectId}>
              <View />
            </WindowScope>
          </Suspense>
        </ErrorBoundary>
      </div>
      {handles.map((dir) => (
        <span key={dir} className={`rz rz-${dir}`} onPointerDown={(event) => onResizeDown(event, dir)} />
      ))}
    </article>
  );
}
