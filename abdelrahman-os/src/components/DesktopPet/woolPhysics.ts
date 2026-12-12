import type { YarnBall } from './petTypes';

const GRAVITY = 0.0018;
const BOUNCE = 0.62;
const FRICTION = 0.985;
const AIR = 0.998;
const REST_SPEED = 0.035;
const BALL_R = 11;

export function createWoolBall(x: number, y: number, vx = 0, vy = 0): YarnBall {
  return {
    x,
    y,
    vx,
    vy,
    born: performance.now(),
    dragging: false,
    resting: false,
    held: false,
  };
}

export function tickWoolBall(
  ball: YarnBall,
  dt: number,
  bounds: { width: number; height: number },
): YarnBall {
  // Held in paws or dragged by the user — no independent physics.
  if (ball.dragging || ball.held) {
    return { ...ball, vx: 0, vy: 0, resting: false };
  }

  let { x, y, vx, vy, resting } = ball;
  const floor = bounds.height - BALL_R - 2;
  const left = BALL_R + 2;
  const right = bounds.width - BALL_R - 2;
  const ceiling = BALL_R + 2;

  if (!resting) {
    vy += GRAVITY * dt;
    vx *= AIR;
    vy *= AIR;
    x += vx * dt;
    y += vy * dt;
  }

  if (x < left) {
    x = left;
    vx = Math.abs(vx) * BOUNCE;
  } else if (x > right) {
    x = right;
    vx = -Math.abs(vx) * BOUNCE;
  }

  if (y < ceiling) {
    y = ceiling;
    vy = Math.abs(vy) * BOUNCE * 0.7;
  }

  if (y >= floor) {
    y = floor;
    if (Math.abs(vy) < REST_SPEED && Math.abs(vx) < REST_SPEED) {
      vx = 0;
      vy = 0;
      resting = true;
    } else {
      vy = -Math.abs(vy) * BOUNCE;
      vx *= FRICTION;
      resting = false;
    }
  } else {
    resting = false;
  }

  return { ...ball, x, y, vx, vy, resting };
}

export function nudgeWoolBall(ball: YarnBall, fromX: number, fromY: number, strength = 0.22): YarnBall {
  if (ball.held || ball.dragging) return ball;
  const dx = ball.x - fromX;
  const dy = ball.y - fromY;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    ...ball,
    vx: ball.vx + (dx / dist) * strength,
    vy: ball.vy + (dy / dist) * strength * 0.35 - 0.08,
    resting: false,
  };
}

export function releaseWoolBall(ball: YarnBall, vx = 0, vy = 0): YarnBall {
  return {
    ...ball,
    held: false,
    dragging: false,
    resting: false,
    vx,
    vy,
  };
}

export const WOOL_RADIUS = BALL_R;
