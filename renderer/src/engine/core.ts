import { random } from "remotion";

/** World space: 4k pixels, x right, y down. The floor is usually y = 0, so "up" is negative. */
export interface Vec {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const FPS = 60;
export const VIEW = { width: 3840, height: 2160 } as const;

/** Standing height of the hero at scale 1. The hero is 1.7 m tall, which sets the scale of the world. */
export const HERO_HEIGHT = 1158;
export const PX_PER_M = 681;

export const vec = (x: number, y: number): Vec => ({ x, y });
export const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y;
export const len = (a: Vec): number => Math.hypot(a.x, a.y);
export const unit = (a: Vec): Vec => {
  const l = len(a);
  return l < 1e-9 ? { x: 0, y: 0 } : { x: a.x / l, y: a.y / l };
};
export const rotate = (a: Vec, angle: number): Vec => ({
  x: a.x * Math.cos(angle) - a.y * Math.sin(angle),
  y: a.x * Math.sin(angle) + a.y * Math.cos(angle),
});

export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpVec = (a: Vec, b: Vec, t: number): Vec => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
export const smoothstep = (lo: number, hi: number, v: number): number => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

/** 0 to 1. Exponential settle from rule 03: 90% done after 32 frames. No overshoot. */
export const settle = (framesIn: number, keep = 0.93): number =>
  framesIn <= 0 ? 0 : 1 - keep ** framesIn;

/** 0 to 1. Critically damped spring: starts softly, never overshoots. */
export const springIn = (framesIn: number, omega = 14): number => {
  if (framesIn <= 0) return 0;
  const t = (framesIn / FPS) * omega;
  return 1 - (1 + t) * Math.exp(-t);
};

/** Seeded random in [lo, hi). Same seed, same number, in every render tab. */
export const rand = (seed: string, lo = 0, hi = 1): number => lo + random(seed) * (hi - lo);

export const intersects = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Short, stable number for SVG attributes. */
export const n = (v: number): number => Math.round(v * 100) / 100;
