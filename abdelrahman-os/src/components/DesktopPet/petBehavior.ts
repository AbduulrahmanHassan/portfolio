import { catSheetMeta, type CatAnimName } from './catSheetMeta';
import type { PetAnimName, PetBehaviorMode, PetRuntime, YarnSense } from './petTypes';

export type BehaviorInput = {
  dt: number;
  bounds: { width: number; height: number };
  petW: number;
  petH: number;
  speed: number;
  autonomous: boolean;
  reducedMotion: boolean;
  yarn: YarnSense | null;
  mobile: boolean;
};

export type BehaviorTickResult = {
  footstep: boolean;
  /** Just entered the catch state this frame. */
  startedCatch: boolean;
  /** Ball should snap/follow the paw attach point. */
  attachBall: boolean;
  /** Release held ball physics exactly once. */
  releaseBall: boolean;
  /** Soft purr while cuddling the ball asleep. */
  sleepPurr: boolean;
};

const FALL_GRAVITY = 0.0024;
const FALL_AIR = 0.9985;

/** Modes where chase must never interrupt. */
const BALL_LOCK_MODES: ReadonlySet<PetBehaviorMode> = new Set([
  'catch',
  'hold',
  'play',
  'sleepy',
  'sleepBall',
  'wake',
  'release',
  'carried',
  'fall',
]);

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
    case 'hold':
    case 'catch':
    case 'sleepy':
      return 'sit';
    case 'sleep':
    case 'sleepBall':
      return 'sleep';
    case 'stretch':
    case 'wake':
      return 'stretch';
    case 'groom':
      return 'groom';
    case 'happy':
    case 'play':
      return 'happy';
    case 'surprised':
      return 'surprised';
    case 'carried':
      return 'carried';
    case 'fall':
      return 'surprised';
    case 'release':
      return 'happy';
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
    ballHeld: false,
    catchCooldownUntil: 0,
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
    else if (
      runtime.mode === 'stretch' ||
      runtime.mode === 'groom' ||
      runtime.mode === 'happy' ||
      runtime.mode === 'surprised'
    ) {
      setMode(runtime, 'idle', rand(1200, 2400));
    } else if (runtime.mode === 'wake' || runtime.mode === 'release') {
      /* completed by mode duration handler */
      runtime.frame = meta.frames - 1;
    } else {
      runtime.frame = meta.frames - 1;
    }
  } else {
    runtime.frame = next;
  }
}

/**
 * Generous catch zone covering belly, chest, and under the sprite.
 * Uses AABB overlap OR proximity — not exclusive center-to-center distance.
 */
export function inCatchZone(
  runtime: PetRuntime,
  petW: number,
  petH: number,
  yarn: { x: number; y: number },
): boolean {
  const bodyLeft = runtime.x + petW * 0.08;
  const bodyRight = runtime.x + petW * 0.92;
  const bodyTop = runtime.y + petH * 0.28;
  const bodyBottom = runtime.y + petH + 14;
  const overlapsBody = yarn.x >= bodyLeft && yarn.x <= bodyRight && yarn.y >= bodyTop && yarn.y <= bodyBottom;

  const catchX = runtime.x + petW * 0.5;
  const catchY = runtime.y + petH * 0.72;
  const radius = Math.max(30, petW * 0.5);
  const near = Math.hypot(yarn.x - catchX, yarn.y - catchY) <= radius;

  return overlapsBody || near;
}

/** Natural paw / hug attach point for the held wool ball. */
export function ballAttachPoint(
  runtime: PetRuntime,
  petW: number,
  petH: number,
): { x: number; y: number } {
  const facing = runtime.facing;
  let ox = facing === 1 ? 0.56 : 0.44;
  let oy = 0.74;

  switch (runtime.mode) {
    case 'catch':
      ox = facing === 1 ? 0.6 : 0.4;
      oy = 0.82;
      break;
    case 'hold':
    case 'play':
      ox = facing === 1 ? 0.55 : 0.45;
      oy = 0.72;
      break;
    case 'sleepy':
      ox = 0.5;
      oy = 0.78;
      break;
    case 'sleepBall':
      ox = 0.5;
      oy = 0.8;
      break;
    case 'wake':
      ox = facing === 1 ? 0.54 : 0.46;
      oy = 0.7;
      break;
    default:
      break;
  }

  return { x: runtime.x + petW * ox, y: runtime.y + petH * oy };
}

export function forceMode(runtime: PetRuntime, mode: PetBehaviorMode, duration: number) {
  runtime.held = mode === 'carried';
  if (mode === 'fall') {
    runtime.held = false;
    if (runtime.vy < 0.05) runtime.vy = 0.05;
  }
  setMode(runtime, mode, duration);
}

/** Interrupt ball-hug flow and prepare a clean release. */
export function beginWakeFromBall(runtime: PetRuntime) {
  if (!runtime.ballHeld && runtime.mode !== 'sleepBall' && runtime.mode !== 'sleepy' && runtime.mode !== 'play' && runtime.mode !== 'hold' && runtime.mode !== 'catch') {
    forceMode(runtime, 'stretch', 1600);
    return;
  }
  forceMode(runtime, 'wake', 1700);
}

export function beginReleaseBall(runtime: PetRuntime) {
  forceMode(runtime, 'release', 500);
}

function enterCatch(runtime: PetRuntime): void {
  // Root in place the instant she catches — no slide, step, or chase coasting.
  runtime.vx = 0;
  runtime.vy = 0;
  runtime.targetX = null;
  runtime.ballHeld = true;
  setMode(runtime, 'catch', rand(900, 1300));
}

export function tickBehavior(runtime: PetRuntime, input: BehaviorInput): BehaviorTickResult {
  const result: BehaviorTickResult = {
    footstep: false,
    startedCatch: false,
    attachBall: false,
    releaseBall: false,
    sleepPurr: false,
  };

  runtime.modeElapsed += input.dt;
  clampX(runtime, input.bounds, input.petW);

  if (runtime.held) {
    runtime.anim = 'carried';
    runtime.vy = 0;
    // Keep ball attached while being carried if she already held it.
    result.attachBall = runtime.ballHeld;
    advanceFrame(runtime, input.dt);
    return result;
  }

  const floor = groundY(input.bounds, input.petH);

  if (runtime.mode === 'fall') {
    runtime.vy += FALL_GRAVITY * input.dt;
    runtime.vy *= FALL_AIR;
    runtime.vx *= FALL_AIR;
    runtime.x += runtime.vx * input.dt;
    runtime.y += runtime.vy * input.dt;
    clampX(runtime, input.bounds, input.petW);
    result.attachBall = runtime.ballHeld;
    if (runtime.y >= floor) {
      runtime.y = floor;
      runtime.vy = 0;
      runtime.vx *= 0.25;
      if (runtime.ballHeld) setMode(runtime, 'hold', 1200);
      else setMode(runtime, 'sit', 1600);
    } else {
      runtime.anim = 'surprised';
      advanceFrame(runtime, input.dt);
      return result;
    }
  } else if (runtime.y < floor - 1.5) {
    runtime.vy = Math.max(runtime.vy, 0.08);
    forceMode(runtime, 'fall', 999999);
    result.attachBall = runtime.ballHeld;
    advanceFrame(runtime, input.dt);
    return result;
  } else {
    runtime.y = floor;
    runtime.vy = 0;
  }

  const yarn = input.yarn;

  // --- Catch detection has priority over chase ---
  const catchCooling = performance.now() < runtime.catchCooldownUntil;
  if (
    yarn &&
    !yarn.dragging &&
    !yarn.held &&
    !runtime.ballHeld &&
    !catchCooling &&
    !BALL_LOCK_MODES.has(runtime.mode) &&
    runtime.mode !== 'sleep'
  ) {
    const closingIn =
      Math.sign(yarn.x - (runtime.x + input.petW * 0.5)) === Math.sign(runtime.vx || runtime.facing) ||
      Math.abs(runtime.vx) < 0.01;
    const inZone = inCatchZone(runtime, input.petW, input.petH, yarn);
    // Relative velocity softens the need for an exact pixel stop.
    const softCatch =
      inZone ||
      (closingIn &&
        Math.abs(yarn.x - (runtime.x + input.petW * 0.5)) < Math.max(36, input.petW * 0.55) &&
        yarn.y > runtime.y + input.petH * 0.35 &&
        yarn.y < runtime.y + input.petH + 18);

    if (softCatch || inZone) {
      enterCatch(runtime);
      result.startedCatch = true;
      result.attachBall = true;
    } else {
      const pawX = runtime.x + input.petW * 0.5;
      const dx = yarn.x - pawX;
      runtime.facing = dx >= 0 ? 1 : -1;
      runtime.targetX = yarn.x - input.petW / 2;
      if (runtime.mode !== 'chase') setMode(runtime, 'chase', 14000);
    }
  }

  // Held-ball lifecycle — rooted in place; never chase or slide while attached.
  if (runtime.ballHeld || BALL_LOCK_MODES.has(runtime.mode)) {
    if (
      runtime.mode === 'catch' ||
      runtime.mode === 'hold' ||
      runtime.mode === 'play' ||
      runtime.mode === 'sleepy' ||
      runtime.mode === 'sleepBall' ||
      runtime.mode === 'wake' ||
      runtime.mode === 'release'
    ) {
      if (runtime.mode !== 'release') {
        result.attachBall = true;
        runtime.ballHeld = true;
      }
      runtime.vx = 0;
      runtime.vy = 0;
      runtime.targetX = null;
      // Stay planted on the catch spot — do not walk, face-flip chase, or coast.
      runtime.y = floor;
    }

    if (runtime.mode === 'sleepBall') {
      // Occasional soft purr cue for the audio layer.
      if (Math.floor(runtime.modeElapsed / 4200) !== Math.floor((runtime.modeElapsed - input.dt) / 4200)) {
        result.sleepPurr = true;
      }
    }

    if (runtime.modeElapsed >= runtime.modeDuration) {
      switch (runtime.mode) {
        case 'catch':
          setMode(runtime, 'hold', rand(900, 1400));
          break;
        case 'hold':
          setMode(runtime, 'play', rand(2800, 4200));
          break;
        case 'play':
          setMode(runtime, 'sleepy', rand(1400, 2200));
          break;
        case 'sleepy':
          setMode(runtime, 'sleepBall', rand(10000, 16000));
          break;
        case 'sleepBall':
          setMode(runtime, 'wake', 1700);
          break;
        case 'wake':
          setMode(runtime, 'release', 420);
          break;
        case 'release':
          runtime.ballHeld = false;
          runtime.catchCooldownUntil = performance.now() + 2800;
          result.releaseBall = true;
          result.attachBall = false;
          setMode(runtime, 'happy', 1100);
          break;
        default:
          break;
      }
    }

    // Keep attach flag through transitions that still hold the ball.
    if (runtime.ballHeld && runtime.mode !== 'release') result.attachBall = true;

    const desired = animForMode(runtime.mode);
    if (runtime.anim !== desired) {
      runtime.anim = desired;
      runtime.frame = 0;
      runtime.frameElapsed = 0;
    }
    advanceFrame(runtime, input.dt);
    // Never apply locomotion while hugging the ball.
    runtime.vx = 0;
    runtime.vy = 0;
    runtime.targetX = null;
    clampX(runtime, input.bounds, input.petW);
    if (runtime.mode !== 'fall' && runtime.mode !== 'carried') runtime.y = floor;
    return result;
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
      // If chase arrived at X and ball is still nearby, catch immediately.
      if (runtime.mode === 'chase' && yarn && !yarn.dragging && inCatchZone(runtime, input.petW, input.petH, yarn)) {
        enterCatch(runtime);
        result.startedCatch = true;
        result.attachBall = true;
      }
    } else {
      runtime.x += step;
    }
    if (Math.abs(runtime.x - before) > 0.5 && Math.floor(runtime.modeElapsed / 160) !== Math.floor((runtime.modeElapsed - input.dt) / 160)) {
      result.footstep = runtime.mode === 'wander' || runtime.mode === 'chase';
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
    chooseNext(runtime, input);
  }

  const desired = animForMode(runtime.mode);
  if (runtime.anim !== desired) {
    runtime.anim = desired;
    runtime.frame = 0;
    runtime.frameElapsed = 0;
  }

  advanceFrame(runtime, input.dt);
  clampX(runtime, input.bounds, input.petW);
  if (runtime.mode !== 'fall' && runtime.mode !== 'carried') runtime.y = floor;
  return result;
}
