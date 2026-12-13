import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { appById } from '../data/apps';
import { projectById } from '../content/catalog';
import type { AppId, Settings } from '../data/types';
import { useMediaMode, type LayoutMode } from '../hooks/useMediaMode';
import { clampBox, desktopRect, maximizedBox, snappedBox, type Box } from './bounds';
import { defaultSettings, applySettings, loadSettings, normalizeSettings, saveSettings } from './settings';
import { pushNotification } from './notificationStore';
import { recentAppLabel, recentProject } from './recentActivity';
import { playSound, type SoundKind } from './sounds';
import { deleteCustomWallpaper, loadCustomWallpaper, saveCustomWallpaper } from './wallpaperStore';

export type WinState = {
  id: string;
  appId: AppId;
  title: string;
  projectId?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  snapped: 'left' | 'right' | null;
  restore: Box | null;
};

export type MenuState = {
  x: number;
  y: number;
  items: { id: string; label: string; run: () => void }[];
};

export type Notice = { id: string; text: string };

type OsValue = {
  mode: LayoutMode;
  windows: WinState[];
  settings: Settings;
  notices: Notice[];
  startOpen: boolean;
  quickOpen: boolean;
  menu: MenuState | null;
  focusedId: string | null;
  openApp: (appId: AppId, projectId?: string) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  taskbarActivate: (id: string) => void;
  commitBounds: (id: string, patch: Partial<WinState>) => void;
  patchSettings: (partial: Partial<Settings>, message?: string) => void;
  customWallpaperUrl: string | null;
  rememberCustomWallpaper: (blob: Blob) => Promise<void>;
  forgetCustomWallpaper: () => Promise<void>;
  unlockSignal: () => void;
  notify: (text: string) => void;
  play: (kind: SoundKind) => void;
  markPlayed: (projectId: string) => void;
  setStartOpen: (open: boolean) => void;
  setQuickOpen: (open: boolean) => void;
  setMenu: (menu: MenuState | null) => void;
  dismissNotice: (id: string) => void;
  resetLayout: () => void;
  resetSettings: () => void;
};

const OsContext = createContext<OsValue | null>(null);

const WindowScopeContext = createContext<{ windowId: string; projectId?: string } | null>(null);

export function useOs(): OsValue {
  const value = useContext(OsContext);
  if (!value) throw new Error('useOs must be used inside the desktop.');
  return value;
}

export function useWindowScope() {
  const value = useContext(WindowScopeContext);
  if (!value) throw new Error('useWindowScope must be used inside a window.');
  return value;
}

export function WindowScope({
  windowId,
  projectId,
  children,
}: {
  windowId: string;
  projectId?: string;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ windowId, projectId }), [windowId, projectId]);
  return <WindowScopeContext.Provider value={value}>{children}</WindowScopeContext.Provider>;
}

let sequence = 0;
function uid(): string {
  sequence += 1;
  return `w${Date.now().toString(36)}${sequence}`;
}

function topWindow(windows: WinState[]): WinState | null {
  const open = windows.filter((item) => !item.minimized);
  if (!open.length) return null;
  return open.reduce((best, item) => (item.z > best.z ? item : best));
}

export function OsProvider({ children }: { children: ReactNode }) {
  const mode = useMediaMode();
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [windows, setWindows] = useState<WinState[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [startOpen, setStartOpenState] = useState(false);
  const [quickOpen, setQuickOpenState] = useState(false);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const settingsRef = useRef(settings);
  const windowsRef = useRef(windows);
  const zRef = useRef(10);
  const playedRef = useRef(new Set<string>());
  const showreelNoted = useRef(false);
  settingsRef.current = settings;
  windowsRef.current = windows;

  useEffect(() => {
    applySettings(settings);
  }, [settings]);

  const play = useCallback((kind: SoundKind) => {
    playSound(kind, settingsRef.current.sound);
  }, []);

  const dismissNotice = useCallback((id: string) => {
    setNotices((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (text: string) => {
      const id = uid();
      setNotices((items) => [...items.slice(-3), { id, text }]);
      play('notify');
      window.setTimeout(() => dismissNotice(id), 3800);
    },
    [dismissNotice, play],
  );

  const patchSettings = useCallback(
    (partial: Partial<Settings>, message?: string) => {
      const prev = settingsRef.current;
      const next = normalizeSettings({ ...prev, ...partial });
      settingsRef.current = next;
      saveSettings(next);
      setSettings(next);
      if (message) notify(message);
      if (partial.theme && partial.theme !== prev.theme) {
        pushNotification({
          title: 'Theme updated',
          message: message || `Theme changed.`,
          category: 'system',
          fingerprint: `theme-${partial.theme}`,
          cooldownMs: 5000,
        });
      }
      if (partial.sound != null && partial.sound !== prev.sound) {
        pushNotification({
          title: 'Sound',
          message: partial.sound ? 'Sound enabled.' : 'Sound disabled.',
          category: 'system',
          fingerprint: `sound-${partial.sound}`,
          cooldownMs: 5000,
        });
      }
      if (
        (partial.wallpaperId && partial.wallpaperId !== prev.wallpaperId) ||
        (partial.wallpaperUseCustom != null && partial.wallpaperUseCustom !== prev.wallpaperUseCustom)
      ) {
        pushNotification({
          title: 'Wallpaper updated',
          message: 'Desktop wallpaper changed.',
          category: 'system',
          fingerprint: 'wallpaper-change',
          cooldownMs: 8000,
        });
      }
    },
    [notify],
  );

  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);

  const rememberCustomWallpaper = useCallback(async (blob: Blob) => {
    await saveCustomWallpaper(blob);
    const url = URL.createObjectURL(blob);
    setCustomWallpaperUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return url;
    });
  }, []);

  const forgetCustomWallpaper = useCallback(async () => {
    await deleteCustomWallpaper();
    setCustomWallpaperUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!settings.wallpaperUseCustom) return;
    let cancelled = false;
    loadCustomWallpaper()
      .then((blob) => {
        if (cancelled || !blob) return;
        const url = URL.createObjectURL(blob);
        setCustomWallpaperUrl((previous) => {
          if (previous) URL.revokeObjectURL(previous);
          return url;
        });
      })
      .catch(() => {
        if (!cancelled) notify('The saved wallpaper could not be read. Showing the default.');
      });
    return () => {
      cancelled = true;
    };
  }, [notify, settings.wallpaperUseCustom]);

  const unlockSignal = useCallback(() => {
    const current = settingsRef.current;
    if (current.signalUnlocked && current.wallpaperCustomized && current.wallpaperId === 'signal' && !current.wallpaperUseCustom) {
      return;
    }
    patchSettings(
      { signalUnlocked: true, wallpaperCustomized: true, wallpaperUseCustom: false, wallpaperId: 'signal' },
      'Signal wallpaper unlocked. It is a theme, not a credential.',
    );
  }, [patchSettings]);

  const markPlayed = useCallback(
    (projectId: string) => {
      playedRef.current.add(projectId);
      const needed = ['firefighting', 'driving', 'hazard-hunt', 'hazard-factory'];
      if (!showreelNoted.current && needed.every((id) => playedRef.current.has(id))) {
        showreelNoted.current = true;
        notify('All four showreel videos have been opened.');
      }
    },
    [notify],
  );

  const commitBounds = useCallback((id: string, patch: Partial<WinState>) => {
    setWindows((items) => items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const focusWindow = useCallback((id: string) => {
    zRef.current += 1;
    const z = zRef.current;
    setWindows((items) => items.map((item) => (item.id === id ? { ...item, z, minimized: false } : item)));
  }, []);

  const closeWindow = useCallback(
    (id: string) => {
      const win = windowsRef.current.find((item) => item.id === id);
      setWindows((items) => items.filter((item) => item.id !== id));
      play('close');
      if (win) {
        pushNotification({
          title: 'Application closed',
          message: `${win.title} was closed.`,
          category: 'app',
          appId: win.appId,
          fingerprint: `close-${win.appId}-${win.projectId ?? ''}`,
          cooldownMs: 20000,
        });
      }
    },
    [play],
  );

  const minimizeWindow = useCallback((id: string) => {
    const win = windowsRef.current.find((item) => item.id === id);
    setWindows((items) => items.map((item) => (item.id === id ? { ...item, minimized: true } : item)));
    if (win) {
      pushNotification({
        title: 'Application minimized',
        message: `${win.title} was minimized.`,
        category: 'app',
        appId: win.appId,
        fingerprint: `min-${win.appId}-${win.projectId ?? ''}`,
        cooldownMs: 30000,
      });
    }
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    if (window.innerWidth < 760) return;
    const bounds = desktopRect();
    setWindows((items) =>
      items.map((item) => {
        if (item.id !== id) return item;
        if (item.maximized) {
          const restore = item.restore ?? { x: 48, y: 36, w: 760, h: 520 };
          const box = clampBox(restore, bounds);
          return { ...item, ...box, maximized: false, snapped: null, restore: null };
        }
        const full = maximizedBox(bounds);
        return {
          ...item,
          ...full,
          maximized: true,
          snapped: null,
          restore: { x: item.x, y: item.y, w: item.w, h: item.h },
        };
      }),
    );
  }, []);

  const openApp = useCallback(
    (appId: AppId, projectId?: string) => {
      const current = windowsRef.current;
      const existing = current.find(
        (item) => item.appId === appId && (appId !== 'project' || item.projectId === projectId),
      );
      setMenu(null);
      setStartOpenState(false);
      setQuickOpenState(false);
      if (existing) {
        focusWindow(existing.id);
        play('click');
        return;
      }
      const meta = appById(appId);
      if (meta) recentAppLabel(appId, meta.title);
      if (projectId) {
        const project = projectById(projectId);
        if (project) recentProject(projectId, project.name);
      }
      const bounds = desktopRect();
      const mobile = window.innerWidth < 760;
      const cascade = current.length % 6;
      const preferredW = meta?.width ?? 760;
      const preferredH = meta?.height ?? 520;
      const box = mobile
        ? { x: 0, y: 0, w: bounds.width, h: bounds.height }
        : clampBox(
            {
              x: Math.min(bounds.width - preferredW - 16, 250 + cascade * 26),
              y: Math.min(bounds.height - preferredH - 16, 24 + cascade * 22),
              w: Math.min(preferredW, bounds.width - 24),
              h: Math.min(preferredH, bounds.height - 24),
            },
            bounds,
          );
      zRef.current += 1;
      const project = projectId ? projectById(projectId) : undefined;
      const win: WinState = {
        id: uid(),
        appId,
        projectId,
        title: project?.name ?? meta?.title ?? 'Window',
        ...box,
        z: zRef.current,
        minimized: false,
        maximized: false,
        snapped: null,
        restore: null,
      };
      setWindows((items) => [...items, win]);
      play('open');
      pushNotification({
        title: projectId ? 'Project opened' : 'Application opened',
        message: `${win.title} is open.`,
        category: projectId ? 'portfolio' : 'app',
        appId,
        projectId,
        fingerprint: `open-${appId}-${projectId ?? ''}`,
        cooldownMs: 15000,
      });
    },
    [focusWindow, play],
  );

  const taskbarActivate = useCallback(
    (id: string) => {
      const item = windowsRef.current.find((win) => win.id === id);
      if (!item) return;
      const top = topWindow(windowsRef.current);
      if (top?.id === id && !item.minimized) minimizeWindow(id);
      else focusWindow(id);
    },
    [focusWindow, minimizeWindow],
  );

  const setStartOpen = useCallback((open: boolean) => {
    setStartOpenState(open);
    if (open) {
      setQuickOpenState(false);
      setMenu(null);
    }
  }, []);

  const setQuickOpen = useCallback((open: boolean) => {
    setQuickOpenState(open);
    if (open) {
      setStartOpenState(false);
      setMenu(null);
    }
  }, []);

  const resetLayout = useCallback(() => {
    patchSettings({ customLayout: false, iconPositions: {} }, 'Desktop icons returned to their places.');
  }, [patchSettings]);

  const resetSettings = useCallback(() => {
    const unlocked = settingsRef.current.signalUnlocked;
    void forgetCustomWallpaper();
    patchSettings(
      {
        ...defaultSettings,
        signalUnlocked: unlocked,
      },
      'Default settings restored.',
    );
  }, [forgetCustomWallpaper, patchSettings]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 760) return;
      const bounds = desktopRect();
      setWindows((items) =>
        items.map((item) => {
          if (item.maximized) return { ...item, ...maximizedBox(bounds) };
          if (item.snapped) return { ...item, ...snappedBox(bounds, item.snapped) };
          return { ...item, ...clampBox(item, bounds) };
        }),
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!startOpen && !quickOpen && !menu) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          '.start-menu, .task-start, .task-search, .quick-panel, .task-clock, .desk-menu, .task-sound, .notice-center, .task-bell, .yuki-assistant, .widget-picker',
        )
      )
        return;
      setStartOpenState(false);
      setQuickOpenState(false);
      setMenu(null);
    };
    window.addEventListener('pointerdown', onPointer);
    return () => window.removeEventListener('pointerdown', onPointer);
  }, [menu, quickOpen, startOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;
      if (event.key === 'Escape') {
        if (menu) {
          setMenu(null);
          return;
        }
        if (startOpen) {
          setStartOpenState(false);
          return;
        }
        if (quickOpen) {
          setQuickOpenState(false);
          return;
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !typing) {
        event.preventDefault();
        setStartOpen(true);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'w' && !typing) {
        const top = topWindow(windowsRef.current);
        if (!top) return;
        event.preventDefault();
        closeWindow(top.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeWindow, menu, quickOpen, setStartOpen, startOpen]);

  const focusedId = topWindow(windows)?.id ?? null;

  const value = useMemo<OsValue>(
    () => ({
      mode,
      windows,
      settings,
      notices,
      startOpen,
      quickOpen,
      menu,
      focusedId,
      openApp,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximize,
      taskbarActivate,
      commitBounds,
      patchSettings,
      customWallpaperUrl,
      rememberCustomWallpaper,
      forgetCustomWallpaper,
      unlockSignal,
      notify,
      play,
      markPlayed,
      setStartOpen,
      setQuickOpen,
      setMenu,
      dismissNotice,
      resetLayout,
      resetSettings,
    }),
    [
      mode,
      windows,
      settings,
      notices,
      startOpen,
      quickOpen,
      menu,
      focusedId,
      openApp,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximize,
      taskbarActivate,
      commitBounds,
      patchSettings,
      customWallpaperUrl,
      rememberCustomWallpaper,
      forgetCustomWallpaper,
      unlockSignal,
      notify,
      play,
      markPlayed,
      setStartOpen,
      setQuickOpen,
      dismissNotice,
      resetLayout,
      resetSettings,
    ],
  );

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>;
}
