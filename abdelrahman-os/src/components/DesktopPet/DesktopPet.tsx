import { useCallback, useEffect, useRef, useState } from 'react';
import { useOs } from '../../os/OsContext';
import { desktopRect } from '../../os/bounds';
import { motionReduced } from '../../os/settings';
import { createRuntime, forceMode, tickBehavior } from './petBehavior';
import { defaultPetPrefs, loadPetPrefs, savePetPrefs } from './petPersistence';
import { PetContextMenu, type PetMenuAction } from './PetContextMenu';
import { PetParticles, pruneParticles, spawnParticle } from './PetParticles';
import { PetRenderer, petPixelSize } from './PetRenderer';
import type { PetParticle, PetPrefs, PetRuntime, YarnBall } from './petTypes';

const PET_EVENT = 'aos-pet-prefs';

function petTone(enabled: boolean, kind: 'pet' | 'yarn' | 'wake') {
  if (!enabled) return;
  try {
    const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const now = ctx.currentTime;
    if (kind === 'pet') {
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    } else if (kind === 'yarn') {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
    } else {
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.1);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.03, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
    window.setTimeout(() => void ctx.close(), 250);
  } catch {
    /* optional */
  }
}

function toLocal(layer: HTMLElement, clientX: number, clientY: number) {
  const rect = layer.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

export function DesktopPet() {
  const { mode, settings, openApp, windows, notify, setMenu, patchSettings } = useOs();
  const [prefs, setPrefs] = useState<PetPrefs>(() => loadPetPrefs(desktopRect().height));
  const [particles, setParticles] = useState<PetParticle[]>([]);
  const [yarn, setYarn] = useState<YarnBall | null>(null);
  const [menu, setPetMenu] = useState<{ x: number; y: number } | null>(null);
  const [hover, setHover] = useState(false);
  const [view, setView] = useState({ anim: 'idle' as PetRuntime['anim'], frame: 0, facing: 1 as 1 | -1, x: 72, y: 120 });

  const runtimeRef = useRef<PetRuntime | null>(null);
  const prefsRef = useRef(prefs);
  const yarnRef = useRef(yarn);
  const layerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ ox: number; oy: number; moved: boolean } | null>(null);
  const lastWinCount = useRef(windows.length);
  const persistTimer = useRef(0);
  const reduced = motionReduced(settings);

  prefsRef.current = prefs;
  yarnRef.current = yarn;

  const patchPrefs = useCallback(
    (partial: Partial<PetPrefs>, message?: string) => {
      setPrefs((current) => {
        const runtime = runtimeRef.current;
        const next: PetPrefs = {
          ...current,
          ...partial,
          name: (partial.name ?? current.name).trim() || defaultPetPrefs.name,
          x: partial.x ?? runtime?.x ?? current.x,
          y: partial.y ?? runtime?.y ?? current.y,
          facing: partial.facing ?? runtime?.facing ?? current.facing,
        };
        savePetPrefs(next);
        document.documentElement.dataset.companion = next.enabled ? 'on' : 'off';
        if (partial.enabled != null) patchSettings({ companion: next.enabled });
        window.dispatchEvent(new Event(PET_EVENT));
        if (message) notify(message);
        return next;
      });
    },
    [notify, patchSettings],
  );

  useEffect(() => {
    const bounds = desktopRect();
    const initial = loadPetPrefs(bounds.height);
    setPrefs(initial);
    document.documentElement.dataset.companion = initial.enabled ? 'on' : 'off';
    if (settings.companion !== initial.enabled) {
      patchSettings({ companion: initial.enabled });
    }
    const size = petPixelSize(initial.size);
    const x = Math.min(Math.max(8, initial.x), Math.max(8, bounds.width - size - 8));
    const y = Math.min(Math.max(8, initial.y || bounds.height - size - 28), Math.max(8, bounds.height - size - 8));
    runtimeRef.current = createRuntime(x, y, initial.facing);
    setView({ anim: 'idle', frame: 0, facing: initial.facing, x, y });
    // intentionally once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const refresh = () => {
      const next = loadPetPrefs(desktopRect().height);
      const prev = prefsRef.current;
      setPrefs(next);
      document.documentElement.dataset.companion = next.enabled ? 'on' : 'off';
      const size = petPixelSize(next.size);
      const bounds = desktopRect();
      const x = Math.min(Math.max(8, next.x), Math.max(8, bounds.width - size - 8));
      const y = Math.min(Math.max(8, next.y), Math.max(8, bounds.height - size - 8));
      const positionChanged =
        Math.abs((prev.x ?? 0) - next.x) > 1 || Math.abs((prev.y ?? 0) - next.y) > 1 || prev.facing !== next.facing;
      if (!runtimeRef.current) {
        runtimeRef.current = createRuntime(x, y, next.facing);
        setView((current) => ({ ...current, x, y, facing: next.facing }));
      } else if (positionChanged) {
        runtimeRef.current.x = x;
        runtimeRef.current.y = y;
        runtimeRef.current.facing = next.facing;
        setView((current) => ({ ...current, x, y, facing: next.facing }));
      }
    };
    const show = () => {
      patchPrefs({ enabled: true }, 'Pixel padded onto the desktop.');
    };
    window.addEventListener(PET_EVENT, refresh);
    window.addEventListener('aos-pet-show', show);
    return () => {
      window.removeEventListener(PET_EVENT, refresh);
      window.removeEventListener('aos-pet-show', show);
    };
  }, [patchPrefs]);

  const schedulePersistPos = useCallback(() => {
    window.clearTimeout(persistTimer.current);
    persistTimer.current = window.setTimeout(() => {
      const runtime = runtimeRef.current;
      if (!runtime) return;
      setPrefs((current) => {
        const next = { ...current, x: Math.round(runtime.x), y: Math.round(runtime.y), facing: runtime.facing };
        savePetPrefs(next);
        return next;
      });
    }, 350);
  }, []);

  useEffect(() => {
    if (!prefs.enabled || !prefs.reactToApps) {
      lastWinCount.current = windows.length;
      return;
    }
    if (windows.length > lastWinCount.current) {
      const runtime = runtimeRef.current;
      if (runtime && !runtime.held && runtime.mode !== 'sleep') forceMode(runtime, 'surprised', 900);
    }
    lastWinCount.current = windows.length;
  }, [windows.length, prefs.enabled, prefs.reactToApps]);

  useEffect(() => {
    if (!prefs.enabled) return;
    let raf = 0;
    let last = performance.now();
    let zzzAcc = 0;
    let published = 0;

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(48, now - last);
      last = now;
      const runtime = runtimeRef.current;
      if (!runtime) return;
      const bounds = desktopRect();
      const petW = petPixelSize(prefsRef.current.size);
      const yarnBall = yarnRef.current;

      const result = tickBehavior(runtime, {
        dt,
        bounds,
        petW,
        petH: petW,
        speed: prefsRef.current.speed,
        autonomous: prefsRef.current.autonomous && mode !== 'mobile',
        reducedMotion: reduced,
        yarn: yarnBall ? { x: yarnBall.x, y: yarnBall.y } : null,
        mobile: mode === 'mobile',
      });

      if (result.footstep && !reduced) {
        setParticles((items) => spawnParticle(pruneParticles(items), 'foot', runtime.x + petW / 2, runtime.y + petW - 4, 420));
      }
      if (result.reachedYarn) {
        setYarn(null);
        petTone(prefsRef.current.sound, 'yarn');
        setParticles((items) => {
          let next = pruneParticles(items);
          next = spawnParticle(next, 'heart', runtime.x + petW / 2, runtime.y + 8, 900);
          next = spawnParticle(next, 'heart', runtime.x + petW / 2 + 10, runtime.y + 4, 1000);
          return next;
        });
      }

      if (runtime.mode === 'sleep') {
        zzzAcc += dt;
        if (zzzAcc > 900) {
          zzzAcc = 0;
          setParticles((items) => spawnParticle(pruneParticles(items), 'zzz', runtime.x + petW * 0.7, runtime.y + 4, 1200));
        }
      } else zzzAcc = 0;

      if (yarnBall && now - yarnBall.born > 14000) setYarn(null);

      if (now - published > 32) {
        published = now;
        setView({ anim: runtime.anim, frame: runtime.frame, facing: runtime.facing, x: runtime.x, y: runtime.y });
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [prefs.enabled, reduced, mode]);

  useEffect(() => {
    if (!particles.length) return;
    const id = window.setInterval(() => setParticles((items) => pruneParticles(items)), 240);
    return () => window.clearInterval(id);
  }, [particles.length]);

  const pet = useCallback(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    forceMode(runtime, 'happy', 1400);
    petTone(prefsRef.current.sound, 'pet');
    const petW = petPixelSize(prefsRef.current.size);
    setParticles((items) => {
      let next = pruneParticles(items);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.45, runtime.y + 6, 950);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.65, runtime.y, 1050);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.35, runtime.y + 12, 850);
      return next;
    });
  }, []);

  const throwYarnLocal = useCallback((x: number, y: number) => {
    setYarn({ x, y, born: performance.now() });
    const runtime = runtimeRef.current;
    if (runtime) forceMode(runtime, 'chase', 10000);
    petTone(prefsRef.current.sound, 'yarn');
  }, []);

  const onMenuAction = useCallback(
    (action: PetMenuAction) => {
      const runtime = runtimeRef.current;
      const layer = layerRef.current;
      if (!runtime || !layer) return;
      if (action === 'pet') pet();
      if (action === 'yarn') {
        const bounds = desktopRect();
        const petW = petPixelSize(prefsRef.current.size);
        const x = Math.min(
          Math.max(16, runtime.x + (runtime.facing === 1 ? petW + 140 : -140)),
          bounds.width - 16,
        );
        const y = Math.min(Math.max(16, runtime.y + petW * 0.7), bounds.height - 16);
        throwYarnLocal(x, y);
      }
      if (action === 'sleep') forceMode(runtime, 'sleep', 12000);
      if (action === 'wake') {
        forceMode(runtime, 'stretch', 1600);
        petTone(prefsRef.current.sound, 'wake');
      }
      if (action === 'rename') {
        const next = window.prompt('Name your companion', prefsRef.current.name);
        if (next != null) patchPrefs({ name: next }, `Companion renamed to ${next.trim() || defaultPetPrefs.name}.`);
      }
      if (action === 'hide') patchPrefs({ enabled: false }, 'Companion hidden. Enable it again in Settings.');
      if (action === 'settings') openApp('settings');
    },
    [openApp, patchPrefs, pet, throwYarnLocal],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button === 2) return;
    event.preventDefault();
    event.stopPropagation();
    setMenu(null);
    const runtime = runtimeRef.current;
    const layer = layerRef.current;
    if (!runtime || !layer) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const local = toLocal(layer, event.clientX, event.clientY);
    dragRef.current = { ox: local.x - runtime.x, oy: local.y - runtime.y, moved: false };
    forceMode(runtime, 'surprised', 500);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const runtime = runtimeRef.current;
    const layer = layerRef.current;
    if (!drag || !runtime || !layer) return;
    const bounds = desktopRect();
    const petW = petPixelSize(prefsRef.current.size);
    const local = toLocal(layer, event.clientX, event.clientY);
    const nextX = local.x - drag.ox;
    const nextY = local.y - drag.oy;
    if (Math.hypot(nextX - runtime.x, nextY - runtime.y) > 5) {
      drag.moved = true;
      if (!runtime.held) forceMode(runtime, 'carried', 999999);
    }
    if (!runtime.held) return;
    runtime.x = Math.min(Math.max(4, nextX), Math.max(4, bounds.width - petW - 4));
    runtime.y = Math.min(Math.max(4, nextY), Math.max(4, bounds.height - petW - 4));
  };

  const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const runtime = runtimeRef.current;
    dragRef.current = null;
    if (!runtime) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    if (runtime.held) {
      runtime.held = false;
      forceMode(runtime, 'sit', 1800);
      schedulePersistPos();
      return;
    }
    if (!drag?.moved) {
      if (runtime.mode === 'sleep') {
        forceMode(runtime, 'stretch', 1600);
        petTone(prefsRef.current.sound, 'wake');
      } else pet();
    }
  };

  const onContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu(null);
    const menuW = 220;
    const menuH = 310;
    const taskbar = 64;
    const maxX = Math.max(8, window.innerWidth - menuW - 8);
    const maxY = Math.max(8, window.innerHeight - menuH - taskbar);
    let x = Math.min(Math.max(8, event.clientX), maxX);
    let y = Math.min(Math.max(8, event.clientY), maxY);
    if (event.clientY > maxY) y = Math.max(8, event.clientY - menuH);
    setPetMenu({ x, y });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pet();
    }
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      setPetMenu({ x: rect.left, y: rect.bottom });
    }
  };

  if (!prefs.enabled) return null;

  const sizePx = petPixelSize(prefs.size);

  return (
    <div ref={layerRef} className={prefs.aboveWindows ? 'pet-layer is-above' : 'pet-layer'} data-pet="pixel">
      <PetParticles items={particles} />
      {yarn && <span className="pet-yarn" style={{ left: yarn.x, top: yarn.y }} aria-hidden />}
      <button
        type="button"
        className="pet-hit"
        style={{ width: sizePx, height: sizePx, transform: `translate(${view.x}px, ${view.y}px)` }}
        aria-label={`${prefs.name}, desktop companion. Press Enter to pet. Shift+F10 for actions.`}
        title={prefs.name}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={onContextMenu}
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <PetRenderer anim={view.anim} frame={view.frame} facing={view.facing} size={prefs.size} className="pet-sprite" />
        {hover && <span className="pet-name">{prefs.name}</span>}
      </button>
      {menu && <PetContextMenu x={menu.x} y={menu.y} onClose={() => setPetMenu(null)} onAction={onMenuAction} />}
    </div>
  );
}

export { PET_EVENT };
