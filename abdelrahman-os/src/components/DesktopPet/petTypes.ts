import type { CatAnimName } from './catSheetMeta';

export type PetAnimName = CatAnimName;

export type PetParticle = {
  id: number;
  kind: 'heart' | 'zzz' | 'foot';
  x: number;
  y: number;
  born: number;
  life: number;
};

/** Interactive wool / yarn ball with lightweight 2D physics. */
export type YarnBall = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  dragging: boolean;
  resting: boolean;
  /** Held in Yuki's paws — independent physics disabled. */
  held: boolean;
};

export type PetPrefs = {
  enabled: boolean;
  name: string;
  /** Display scale multiplier (1 = 64px wide). */
  size: number;
  /** Movement speed multiplier. */
  speed: number;
  autonomous: boolean;
  sound: boolean;
  reactToApps: boolean;
  aboveWindows: boolean;
  x: number;
  y: number;
  facing: 1 | -1;
};

export type PetBehaviorMode =
  | 'idle'
  | 'wander'
  | 'sit'
  | 'sleep'
  | 'stretch'
  | 'groom'
  | 'happy'
  | 'surprised'
  | 'play'
  | 'chase'
  | 'carried'
  | 'fall'
  | 'catch'
  | 'hold'
  | 'sleepy'
  | 'sleepBall'
  | 'wake'
  | 'release';

export type PetRuntime = {
  mode: PetBehaviorMode;
  anim: PetAnimName;
  x: number;
  y: number;
  facing: 1 | -1;
  frame: number;
  frameElapsed: number;
  modeElapsed: number;
  modeDuration: number;
  targetX: number | null;
  held: boolean;
  /** Horizontal velocity used while chasing / wandering for smoother motion. */
  vx: number;
  /** Vertical velocity while falling after a drop. */
  vy: number;
  /** True while the wool ball is attached to Yuki. */
  ballHeld: boolean;
  /** Ignore auto-catch until this timestamp (performance.now). */
  catchCooldownUntil: number;
};

export type YarnSense = {
  x: number;
  y: number;
  held: boolean;
  dragging: boolean;
};
