import { useCallback, useEffect, useRef, useState } from 'react';
import { useOs } from '../../os/OsContext';
import { desktopRect } from '../../os/bounds';
import { motionReduced } from '../../os/settings';
import {
  ballAttachPoint,
  beginWakeFromBall,
  createRuntime,
  forceMode,
  groundY,
  tickBehavior,
} from './petBehavior';
import { defaultPetPrefs, loadPetPrefs, savePetPrefs } from './petPersistence';
import { PetContextMenu, type PetMenuAction } from './PetContextMenu';
import { PetParticles, pruneParticles, spawnParticle } from './PetParticles';
import { PetRenderer, petPixelSize } from './PetRenderer';
import type { PetParticle, PetPrefs, PetRuntime, YarnBall } from './petTypes';
import { playPetSound, unlockPetAudio } from './petAudio';
import { createWoolBall, releaseWoolBall, tickWoolBall, WOOL_RADIUS } from './woolPhysics';

const PET_EVENT = 'aos-pet-prefs';
const PURR_COOLDOWN_MS = 700;

function petTone(
  companionSound: boolean,
  kind: 'pet' | 'yarn' | 'wake' | 'purr',
  osSound: boolean,
) {
  playPetSound(companionSound, kind, osSound);
}

function toLocal(layer: HTMLElement, clientX: number, clientY: number) {
  const rect = layer.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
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
  const settingsSoundRef = useRef(settings.sound);
  const layerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ ox: number; oy: number; moved: boolean } | null>(null);
  const woolDragRef = useRef<{ ox: number; oy: number; lx: number; ly: number; t: number } | null>(null);
  const lastWinCount = useRef(windows.length);
  const persistTimer = useRef(0);
  const purrAtRef = useRef(0);
  const wasFallingRef = useRef(false);
  const catchFromRef = useRef<{ x: number; y: number } | null>(null);
  const reduced = motionReduced(settings);

  prefsRef.current = prefs;
  yarnRef.current = yarn;
  settingsSoundRef.current = settings.sound;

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
    const y = groundY(bounds, size);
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
      const y = groundY(bounds, size);
      const positionChanged =
        Math.abs((prev.x ?? 0) - next.x) > 1 || Math.abs((prev.y ?? 0) - next.y) > 1 || prev.facing !== next.facing;
      if (!runtimeRef.current) {
        runtimeRef.current = createRuntime(x, y, next.facing);
        setView((current) => ({ ...current, x, y, facing: next.facing }));
      } else if (positionChanged) {
        runtimeRef.current.x = x;
        runtimeRef.current.y = y;
        runtimeRef.current.facing = next.facing;
        runtimeRef.current.vy = 0;
        setView((current) => ({ ...current, x, y, facing: next.facing }));
      }
    };
    const show = () => {
      patchPrefs({ enabled: true }, 'Yuki padded onto the desktop.');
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
      if (runtime && !runtime.held && runtime.mode !== 'sleep' && runtime.mode !== 'sleepBall') {
        forceMode(runtime, 'surprised', 900);
      }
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

      let yarnBall = yarnRef.current;
      if (yarnBall && !yarnBall.held) {
        yarnBall = tickWoolBall(yarnBall, dt, bounds);
        yarnRef.current = yarnBall;
      }

      const result = tickBehavior(runtime, {
        dt,
        bounds,
        petW,
        petH: petW,
        speed: prefsRef.current.speed,
        autonomous: prefsRef.current.autonomous && mode !== 'mobile',
        reducedMotion: reduced,
        yarn: yarnBall
          ? { x: yarnBall.x, y: yarnBall.y, held: yarnBall.held, dragging: yarnBall.dragging }
          : null,
        mobile: mode === 'mobile',
      });

      if (result.footstep && !reduced) {
        setParticles((items) => spawnParticle(pruneParticles(items), 'foot', runtime.x + petW / 2, runtime.y + petW - 4, 420));
      }

      if (result.startedCatch && yarnBall) {
        catchFromRef.current = { x: yarnBall.x, y: yarnBall.y };
        petTone(prefsRef.current.sound, 'yarn', settingsSoundRef.current);
        setParticles((items) => {
          let next = pruneParticles(items);
          next = spawnParticle(next, 'heart', runtime.x + petW / 2, runtime.y + 8, 900);
          next = spawnParticle(next, 'heart', runtime.x + petW / 2 + 10, runtime.y + 4, 1000);
          return next;
        });
      }

      if (result.attachBall && yarnBall && !yarnBall.dragging) {
        const attach = ballAttachPoint(runtime, petW, petW);
        let x = attach.x;
        let y = attach.y;
        // Smooth scoop into the paws during CatchingBall.
        if (runtime.mode === 'catch' && catchFromRef.current) {
          const t = Math.min(1, runtime.modeElapsed / Math.max(180, runtime.modeDuration * 0.85));
          const eased = 1 - (1 - t) * (1 - t);
          x = lerp(catchFromRef.current.x, attach.x, eased);
          y = lerp(catchFromRef.current.y, attach.y, eased);
        } else {
          catchFromRef.current = null;
        }
        yarnBall = {
          ...yarnBall,
          x,
          y,
          vx: 0,
          vy: 0,
          held: true,
          resting: false,
          dragging: false,
        };
        yarnRef.current = yarnBall;
      }

      if (result.releaseBall && yarnBall) {
        catchFromRef.current = null;
        yarnBall = releaseWoolBall(yarnBall, runtime.facing * 0.12, -0.06);
        yarnRef.current = yarnBall;
      }

      if (result.sleepPurr) {
        petTone(prefsRef.current.sound, 'purr', settingsSoundRef.current);
      }

      if (wasFallingRef.current && runtime.mode !== 'fall') {
        schedulePersistPos();
      }
      wasFallingRef.current = runtime.mode === 'fall';

      if (runtime.mode === 'sleep' || runtime.mode === 'sleepBall') {
        zzzAcc += dt;
        if (zzzAcc > 900) {
          zzzAcc = 0;
          setParticles((items) => spawnParticle(pruneParticles(items), 'zzz', runtime.x + petW * 0.7, runtime.y + 4, 1200));
        }
      } else zzzAcc = 0;

      // Free-roaming ball eventually despawns — never while hugged/held.
      if (
        yarnBall &&
        !yarnBall.dragging &&
        !yarnBall.held &&
        !runtime.ballHeld &&
        now - yarnBall.born > 42000 &&
        runtime.mode !== 'chase' &&
        runtime.mode !== 'catch'
      ) {
        yarnRef.current = null;
        setYarn(null);
        yarnBall = null;
      }

      if (now - published > 32) {
        published = now;
        setView({ anim: runtime.anim, frame: runtime.frame, facing: runtime.facing, x: runtime.x, y: runtime.y });
        if (yarnBall) setYarn({ ...yarnBall });
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [prefs.enabled, reduced, mode, schedulePersistPos]);

  useEffect(() => {
    if (!particles.length) return;
    const id = window.setInterval(() => setParticles((items) => pruneParticles(items)), 240);
    return () => window.clearInterval(id);
  }, [particles.length]);

  const pet = useCallback(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    void unlockPetAudio();
    if (!settingsSoundRef.current) {
      patchSettings({ sound: true });
      settingsSoundRef.current = true;
    }
    if (!prefsRef.current.sound) patchPrefs({ sound: true });
    const now = performance.now();
    const canPurr = now - purrAtRef.current > PURR_COOLDOWN_MS;

    if (
      runtime.mode === 'sleepBall' ||
      runtime.mode === 'sleepy' ||
      runtime.mode === 'sleep' ||
      (runtime.ballHeld && (runtime.mode === 'hold' || runtime.mode === 'play' || runtime.mode === 'catch'))
    ) {
      beginWakeFromBall(runtime);
      petTone(true, 'wake', true);
      return;
    }

    forceMode(runtime, 'happy', 1400);
    if (canPurr) {
      purrAtRef.current = now;
      petTone(true, 'purr', true);
    }
    const petW = petPixelSize(prefsRef.current.size);
    setParticles((items) => {
      let next = pruneParticles(items);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.45, runtime.y + 6, 950);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.65, runtime.y, 1050);
      next = spawnParticle(next, 'heart', runtime.x + petW * 0.35, runtime.y + 12, 850);
      return next;
    });
  }, [patchPrefs, patchSettings]);

  const spawnPlayBall = useCallback(
    (spawnMode: 'drop' | 'throw') => {
      void unlockPetAudio();
      if (!settingsSoundRef.current) {
        patchSettings({ sound: true }, 'Sound enabled for Yuki.');
        settingsSoundRef.current = true;
      }
      if (!prefsRef.current.sound) {
        patchPrefs({ sound: true });
      }
      const bounds = desktopRect();
      const runtime = runtimeRef.current;
      if (runtime?.ballHeld) {
        runtime.ballHeld = false;
        catchFromRef.current = null;
      }
      const petW = petPixelSize(prefsRef.current.size);
      const dropX =
        spawnMode === 'drop'
          ? Math.min(Math.max(40, (runtime?.x ?? 80) + petW * 0.5 + (runtime?.facing === 1 ? 36 : -36)), bounds.width - 40)
          : Math.min(Math.max(16, (runtime?.x ?? 80) + (runtime?.facing === 1 ? petW + 120 : -120)), bounds.width - 16);
      const dropY =
        spawnMode === 'drop' ? 28 + Math.random() * 36 : Math.min(Math.max(16, (runtime?.y ?? 80) + petW * 0.55), bounds.height - 16);
      const ball = createWoolBall(
        dropX,
        dropY,
        spawnMode === 'throw' ? (runtime?.facing === 1 ? 0.35 : -0.35) : (Math.random() - 0.5) * 0.1,
        spawnMode === 'drop' ? 0.08 : -0.08,
      );
      setYarn(ball);
      yarnRef.current = ball;
      if (runtime) forceMode(runtime, 'chase', 14000);
      petTone(true, 'yarn', true);
    },
    [patchPrefs, patchSettings],
  );

  useEffect(() => {
    const play = () => spawnPlayBall('drop');
    window.addEventListener('aos-pet-play', play);
    return () => window.removeEventListener('aos-pet-play', play);
  }, [spawnPlayBall]);

  const onMenuAction = useCallback(
    (action: PetMenuAction) => {
      const runtime = runtimeRef.current;
      const layer = layerRef.current;
      if (!runtime || !layer) return;
      if (action === 'pet') pet();
      if (action === 'play') spawnPlayBall('drop');
      if (action === 'yarn') spawnPlayBall('throw');
      if (action === 'sleep') {
        if (runtime.ballHeld) forceMode(runtime, 'sleepBall', 14000);
        else forceMode(runtime, 'sleep', 12000);
      }
      if (action === 'wake') {
        beginWakeFromBall(runtime);
        petTone(prefsRef.current.sound, 'wake', settingsSoundRef.current);
      }
      if (action === 'rename') {
        const next = window.prompt('Name your companion', prefsRef.current.name);
        if (next != null) patchPrefs({ name: next }, `Companion renamed to ${next.trim() || defaultPetPrefs.name}.`);
      }
      if (action === 'hide') patchPrefs({ enabled: false }, 'Companion hidden. Enable it again in Settings.');
      if (action === 'settings') openApp('settings');
    },
    [openApp, patchPrefs, pet, spawnPlayBall],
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
    if (runtime.mode !== 'sleepBall' && runtime.mode !== 'sleepy' && runtime.mode !== 'sleep') {
      forceMode(runtime, 'surprised', 500);
    }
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
      const petW = petPixelSize(prefsRef.current.size);
      const floor = groundY(desktopRect(), petW);
      if (runtime.y < floor - 2) {
        runtime.vx *= 0.35;
        runtime.vy = Math.max(0.12, Math.abs(runtime.vy) * 0.2);
        forceMode(runtime, 'fall', 999999);
      } else {
        runtime.y = floor;
        if (runtime.ballHeld) forceMode(runtime, 'hold', 1200);
        else forceMode(runtime, 'sit', 1800);
        schedulePersistPos();
      }
      return;
    }
    if (!drag?.moved) {
      if (
        runtime.mode === 'sleep' ||
        runtime.mode === 'sleepBall' ||
        runtime.mode === 'sleepy' ||
        (runtime.ballHeld && runtime.mode !== 'wake' && runtime.mode !== 'release')
      ) {
        beginWakeFromBall(runtime);
        petTone(prefsRef.current.sound, 'wake', settingsSoundRef.current);
      } else pet();
    }
  };

  const onWoolPointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const layer = layerRef.current;
    const ball = yarnRef.current;
    const runtime = runtimeRef.current;
    if (!layer || !ball) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // Grabbing the ball away from a hug releases attachment cleanly.
    if (ball.held || runtime?.ballHeld) {
      if (runtime) {
        runtime.ballHeld = false;
        forceMode(runtime, 'surprised', 800);
      }
      catchFromRef.current = null;
    }
    const local = toLocal(layer, event.clientX, event.clientY);
    woolDragRef.current = { ox: local.x - ball.x, oy: local.y - ball.y, lx: local.x, ly: local.y, t: performance.now() };
    const next = { ...ball, dragging: true, held: false, resting: false, vx: 0, vy: 0 };
    yarnRef.current = next;
    setYarn(next);
  };

  const onWoolPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    const drag = woolDragRef.current;
    const layer = layerRef.current;
    const ball = yarnRef.current;
    if (!drag || !layer || !ball) return;
    const bounds = desktopRect();
    const local = toLocal(layer, event.clientX, event.clientY);
    const now = performance.now();
    const dt = Math.max(8, now - drag.t);
    const x = Math.min(Math.max(WOOL_RADIUS + 2, local.x - drag.ox), bounds.width - WOOL_RADIUS - 2);
    const y = Math.min(Math.max(WOOL_RADIUS + 2, local.y - drag.oy), bounds.height - WOOL_RADIUS - 2);
    const vx = ((local.x - drag.lx) / dt) * 0.85;
    const vy = ((local.y - drag.ly) / dt) * 0.85;
    drag.lx = local.x;
    drag.ly = local.y;
    drag.t = now;
    const next = { ...ball, x, y, vx, vy, dragging: true, held: false, resting: false };
    yarnRef.current = next;
    setYarn(next);
  };

  const onWoolPointerUp = (event: React.PointerEvent<HTMLSpanElement>) => {
    const ball = yarnRef.current;
    woolDragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    if (!ball) return;
    const next = { ...ball, dragging: false, held: false, resting: false };
    yarnRef.current = next;
    setYarn(next);
    const runtime = runtimeRef.current;
    if (runtime && runtime.mode !== 'sleep' && runtime.mode !== 'sleepBall' && runtime.mode !== 'wake') {
      runtime.ballHeld = false;
      forceMode(runtime, 'chase', 12000);
    }
  };

  const onContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu(null);
    const menuW = 220;
    const menuH = 340;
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
  const hugging = view.anim === 'sleep' && !!yarn?.held;
  const yarnClass = [
    'pet-yarn',
    yarn?.dragging ? 'is-dragging' : '',
    yarn?.held ? 'is-held' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={layerRef} className={prefs.aboveWindows ? 'pet-layer is-above' : 'pet-layer'} data-pet="yuki">
      <PetParticles items={particles} />
      <button
        type="button"
        className={['pet-hit', hugging ? 'is-hug-sleep' : '', yarn?.held ? 'is-holding-yarn' : '']
          .filter(Boolean)
          .join(' ')}
        style={
          {
            width: sizePx,
            height: sizePx,
            ['--pet-x' as string]: `${view.x}px`,
            ['--pet-y' as string]: `${view.y}px`,
            transform: `translate(${view.x}px, ${view.y}px)`,
          } as React.CSSProperties
        }
        aria-label={`${prefs.name}, desktop companion. Press Enter to pet. Use Play with Yuki in the taskbar, or right-click for more actions.`}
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
      {/* Keep a single yarn DOM node so pointer capture survives held→free transitions. */}
      {yarn && (
        <span
          className={yarnClass}
          style={{ left: yarn.x, top: yarn.y }}
          role="presentation"
          aria-hidden
          onPointerDown={onWoolPointerDown}
          onPointerMove={onWoolPointerMove}
          onPointerUp={onWoolPointerUp}
          onPointerCancel={onWoolPointerUp}
        />
      )}
      {menu && <PetContextMenu x={menu.x} y={menu.y} onClose={() => setPetMenu(null)} onAction={onMenuAction} />}
    </div>
  );
}

export { PET_EVENT };
