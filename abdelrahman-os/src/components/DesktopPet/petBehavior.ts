import { catSheetMeta, type CatAnimName } from './catSheetMeta';
import type { PetAnimName, PetBehaviorMode, PetRuntime } from './petTypes';

export type BehaviorInput = {
  dt: number;
  bounds: { width: number; height: number };
  petW: number;
  petH: number;
  speed: number;
  autonomous: boolean;
  reducedMotion: boolean;
  yarn: { x: number; y: number } | null;
  mobile: boolean;
};

const FALL_GRAVITY = 0.0024;
const FALL_AIR = 0.9985;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pickWeighted<T extends string>(items: { id: T; weight: number }[]): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item.id;
  }
  return items[0]!.id;
}

/** Desktop floor above the taskbar — Yuki only walks on this line. */
export function groundY(bounds: BehaviorInput['bounds'], petH: number) {
  return Math.max(4, bounds.height - petH - 4);
}

export function animForMode(mode: PetBehaviorMode): PetAnimName {
  switch (mode) {
    case 'wander':
      return 'walk';
    case 'chase':
      return 'run';
    case 'sit':
      return 'sit';
    case 'sleep':
      return 'sleep';
    case 'stretch':
      return 'stretch';
    case 'groom':
      return 'groom';
    case 'happy':
      return 'happy';
    case 'surprised':
      return 'surprised';
    case 'play':
      return 'play';
    case 'carried':
      return 'carried';
    case 'fall':
      return 'surprised';
    default:
      return 'idle';
  }
}

export function createRuntime(x: number, y: number, facing: 1 | -1): PetRuntime {
  return {
    mode: 'idle',
    anim: 'idle',
    x,
    y,
    facing,
    frame: 0,
    frameElapsed: 0,
    modeElapsed: 0,
    modeDuration: rand(1800, 4200),
    targetX: null,
    held: false,
    vx: 0,
    vy: 0,
  };
}

function clampX(runtime: PetRuntime, bounds: BehaviorInput['bounds'], petW: number) {
  runtime.x = Math.min(Math.max(4, runtime.x), Math.max(4, bounds.width - petW - 4));
}

function setMode(runtime: PetRuntime, mode: PetBehaviorMode, duration: number) {
  if (runtime.mode === mode && mode !== 'happy' && mode !== 'surprised') return;
  runtime.mode = mode;
  runtime.anim = animForMode(mode);
  runtime.frame = 0;
  runtime.frameElapsed = 0;
  runtime.modeElapsed = 0;
  runtime.modeDuration = duration;
  if (mode !== 'wander' && mode !== 'chase') runtime.targetX = null;
  if (mode !== 'fall') runtime.vy = 0;
}

function chooseNext(runtime: PetRuntime, input: BehaviorInput) {
  if (!input.autonomous || input.reducedMotion || runtime.held) {
    setMode(runtime, 'idle', rand(2400, 5000));
    return;
  }
  if (input.mobile) {
    const next = pickWeighted([
      { id: 'idle' as const, weight: 5 },
      { id: 'sit' as const, weight: 3 },
      { id: 'groom' as const, weight: 2 },
      { id: 'sleep' as const, weight: 1 },
    ]);
    const duration =
      next === 'sleep' ? rand(6000, 12000) : next === 'sit' ? rand(3000, 7000) : rand(2000, 5000);
    setMode(runtime, next, duration);
    return;
  }

  const next = pickWeighted([
    { id: 'idle' as const, weight: 4 },
    { id: 'wander' as const, weight: 3 },
    { id: 'sit' as const, weight: 2.5 },
    { id: 'groom' as const, weight: 1.5 },
    { id: 'stretch' as const, weight: 1.2 },
    { id: 'sleep' as const, weight: 1 },
  ]);

  if (next === 'wander') {
    const span = Math.max(40, input.bounds.width * 0.28);
    const dir = Math.random() < 0.5 ? -1 : 1;
    runtime.facing = dir as 1 | -1;
    runtime.targetX = Math.min(
      Math.max(8, runtime.x + dir * rand(60, span)),
      input.bounds.width - input.petW - 8,
    );
    setMode(runtime, 'wander', rand(2200, 5200));
    return;
  }

  const duration =
    next === 'sleep'
      ? rand(7000, 14000)
      : next === 'sit'
        ? rand(3500, 8000)
        : next === 'stretch' || next === 'groom'
          ? rand(1800, 3200)
          : rand(2000, 4800);
  setMode(runtime, next, duration);
}

function advanceFrame(runtime: PetRuntime, dt: number) {
  const meta = catSheetMeta.animations[runtime.anim as CatAnimName];
  runtime.frameElapsed += dt;
  if (runtime.frameElapsed < meta.frameMs) return;
  runtime.frameElapsed = 0;
  const next = runtime.frame + 1;
  if (next >= meta.frames) {
    if (meta.loop) runtime.frame = 0;
    else if (runtime.mode === 'stretch' || runtime.mode === 'groom' || runtime.mode === 'happy' || runtime.mode === 'surprised') {
      /* finished one-shot — settle in idle briefly */
      setMode(runtime, 'idle', rand(1200, 2400));
    } else {
      runtime.frame = meta.frames - 1;
    }
  } else {
    runtime.frame = next;
  }
}

/** Paw-sized catch zone — must almost touch the wool, not merely overlap the sprite box. */
function touchingYarn(runtime: PetRuntime, input: BehaviorInput, yarn: { x: number; y: number }) {
  const pawX = runtime.x + input.petW * 0.5;
  const pawY = runtime.y + input.petH * 0.86;
  const dx = Math.abs(yarn.x - pawX);
  const dy = Math.abs(yarn.y - pawY);
  const catchX = Math.max(9, input.petW * 0.16);
  const catchY = Math.max(11, input.petH * 0.2);
  return dx <= catchX && dy <= catchY;
}

export function forceMode(runtime: PetRuntime, mode: PetBehaviorMode, duration: number) {
  runtime.held = mode === 'carried';
  if (mode === 'fall') {
    runtime.held = false;
    if (runtime.vy < 0.05) runtime.vy = 0.05;
  }
  setMode(runtime, mode, duration);
}

export function tickBehavior(runtime: PetRuntime, input: BehaviorInput): { footstep: boolean; reachedYarn: boolean } {
  let footstep = false;
  let reachedYarn = false;
  runtime.modeElapsed += input.dt;
  clampX(runtime, input.bounds, input.petW);

  if (runtime.held) {
    runtime.anim = 'carried';
    runtime.vy = 0;
    advanceFrame(runtime, input.dt);
    return { footstep, reachedYarn };
  }

  const floor = groundY(input.bounds, input.petH);

  if (runtime.mode === 'fall') {
    runtime.vy += FALL_GRAVITY * input.dt;
    runtime.vy *= FALL_AIR;
    runtime.vx *= FALL_AIR;
    runtime.x += runtime.vx * input.dt;
    runtime.y += runtime.vy * input.dt;
    clampX(runtime, input.bounds, input.petW);
    if (runtime.y >= floor) {
      runtime.y = floor;
      runtime.vy = 0;
      runtime.vx *= 0.25;
      setMode(runtime, 'sit', 1600);
    } else {
      runtime.anim = 'surprised';
      advanceFrame(runtime, input.dt);
      return { footstep, reachedYarn };
    }
  } else if (runtime.y < floor - 1.5) {
    // Anything left floating drops to the taskbar line.
    runtime.vy = Math.max(runtime.vy, 0.08);
    forceMode(runtime, 'fall', 999999);
    advanceFrame(runtime, input.dt);
    return { footstep, reachedYarn };
  } else {
    runtime.y = floor;
    runtime.vy = 0;
  }

  if (input.yarn && runtime.mode !== 'sleep' && runtime.mode !== 'carried' && runtime.mode !== 'fall') {
    const pawX = runtime.x + input.petW * 0.5;
    const dx = input.yarn.x - pawX;
    if (!touchingYarn(runtime, input, input.yarn)) {
      runtime.facing = dx >= 0 ? 1 : -1;
      runtime.targetX = input.yarn.x - input.petW / 2;
      if (runtime.mode !== 'chase' && runtime.mode !== 'play') setMode(runtime, 'chase', 14000);
      else if (runtime.mode === 'play') setMode(runtime, 'chase', 8000);
    } else if (runtime.mode !== 'play') {
      reachedYarn = true;
      runtime.vx *= 0.15;
      setMode(runtime, 'play', rand(2800, 4800));
    }
  }

  if (runtime.mode === 'wander' || runtime.mode === 'chase') {
    const target = runtime.targetX ?? runtime.x;
    const dir = target >= runtime.x ? 1 : -1;
    runtime.facing = dir as 1 | -1;
    const maxSpeed = (runtime.mode === 'chase' ? 0.14 : 0.055) * input.speed;
    const accel = (runtime.mode === 'chase' ? 0.0009 : 0.00035) * input.speed;
    const desired = dir * maxSpeed;
    if (runtime.vx < desired) runtime.vx = Math.min(desired, runtime.vx + accel * input.dt);
    else if (runtime.vx > desired) runtime.vx = Math.max(desired, runtime.vx - accel * input.dt);

    const before = runtime.x;
    const step = runtime.vx * input.dt;
    if (Math.abs(target - runtime.x) <= Math.max(1.5, Math.abs(step))) {
      runtime.x = target;
      runtime.vx *= 0.35;
      if (runtime.mode === 'wander') setMode(runtime, 'idle', rand(1600, 3600));
    } else {
      runtime.x += step;
    }
    if (Math.abs(runtime.x - before) > 0.5 && Math.floor(runtime.modeElapsed / 160) !== Math.floor((runtime.modeElapsed - input.dt) / 160)) {
      footstep = runtime.mode === 'wander' || runtime.mode === 'chase';
    }
  } else if (runtime.mode !== 'carried' && runtime.mode !== 'fall') {
    runtime.vx *= Math.pow(0.9, input.dt / 16);
    if (Math.abs(runtime.vx) < 0.002) runtime.vx = 0;
  }

  if (
    runtime.modeElapsed >= runtime.modeDuration &&
    runtime.mode !== 'chase' &&
    runtime.mode !== 'carried' &&
    runtime.mode !== 'fall'
  ) {
    if (runtime.mode === 'play') {
      // Occasionally chase again if the ball is still around; otherwise settle happily.
      if (input.yarn && Math.random() < 0.45) {
        runtime.targetX = input.yarn.x - input.petW / 2;
        setMode(runtime, 'chase', 6000);
      } else {
        setMode(runtime, 'happy', 1200);
      }
    } else {
      chooseNext(runtime, input);
    }
  }

  // Keep anim in sync if mode already matches desired anim (avoid restart).
  const desired = animForMode(runtime.mode);
  if (runtime.anim !== desired) {
    runtime.anim = desired;
    runtime.frame = 0;
    runtime.frameElapsed = 0;
  }

  advanceFrame(runtime, input.dt);
  clampX(runtime, input.bounds, input.petW);
  if (runtime.mode !== 'fall' && runtime.mode !== 'carried') runtime.y = floor;
  return { footstep, reachedYarn };
}
