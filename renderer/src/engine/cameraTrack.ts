import type { ContactEvent } from "./DeterministicPhysicsWorld";
import { add, clamp, intersects, lerp, mul, rotate, smoothstep, sub, unit, vec, VIEW, type Rect, type Vec } from "./core";

/** Zoom for each shot size on our hero (rule 02). */
export const SHOT = { EWS: 0.15, WS: 0.55, MS: 1.1, CU: 2.4, ECU: 5 } as const;

export interface CameraKey {
  frame: number;
  zoom: number;
  /** Follow the target plus this many world pixels. */
  offset?: Vec;
  /** Dutch angle. Rule 02: 5 to 12, and never while the viewer reads a slope. */
  tiltDeg?: number;
  /** Stiffness of the follow: 8 loose, 14 normal, 20 tight. */
  follow?: number;
  /** Stiffness of the zoom. 10 takes about 30 frames, 20 is a whip. */
  zoomSpeed?: number;
  /** Jump straight there. */
  cut?: boolean;
}

export interface Shake {
  frame: number;
  /** Unit vector: the direction the hit pushes the camera. */
  direction: Vec;
  kind: "normal" | "heavy" | "huge";
}

export interface CameraState {
  /** World point at the centre of the screen. */
  position: Vec;
  zoom: number;
  /** Radians. */
  tilt: number;
  /** Screen pixels. */
  shake: Vec;
  /** 0 sharp, 1 full close-up blur on everything but the main layer. */
  depthBlur: number;
}

export interface CameraConfig {
  frames: number;
  target: (frame: number) => Vec;
  /** First key must be at frame 0. */
  keys: CameraKey[];
  shakes?: Shake[];
}

/** Rule 02: no shake for light hits. */
export const shakesFrom = (events: readonly ContactEvent[]): Shake[] =>
  events
    .filter((e) => e.impactSpeed >= 2.5)
    .map((e) => ({
      frame: e.frame, direction: mul(e.normal, -1),
      kind: e.impactSpeed < 4.5 ? "normal" : e.impactSpeed < 8 ? "heavy" : "huge",
    }));

const shakeAt = (shakes: Shake[], frame: number): Vec =>
  shakes.reduce((sum, s) => {
    const f = frame - s.frame;
    if (f < 0) return sum;
    let size = 0;
    if (s.kind === "normal" && f < 8) size = 36 * 0.76 ** f;
    // Damped harmonic: swings back every 3 frames.
    if (s.kind === "heavy" && f < 20) size = 30 * Math.exp(-f / 6) * Math.cos((Math.PI * f) / 3);
    if (s.kind === "huge" && f < 32) size = 54 * Math.exp(-f / 9) * Math.cos((Math.PI * f) / 4);
    return add(sum, mul(unit(s.direction), size));
  }, vec(0, 0));

/** The whole camera move, worked out once from frame 0. Critically damped, so it never overshoots. */
export class CameraTrack {
  private readonly states: CameraState[] = [];

  constructor(private readonly config: CameraConfig) {
    const keys = [...config.keys].sort((a, b) => a.frame - b.frame);
    if (keys[0]?.frame !== 0) throw new Error("the first camera key must be at frame 0");
    const goal = (key: CameraKey, frame: number) => add(config.target(frame), key.offset ?? vec(0, 0));
    const tiltOf = (key: CameraKey) => ((key.tiltDeg ?? 0) * Math.PI) / 180;

    // Start as if the camera had already been following: right speed, steady lag.
    const settleIn = (key: CameraKey, frame: number) => {
      const w = key.follow ?? 14;
      const velocity = mul(sub(config.target(frame + 1), config.target(frame)), 60);
      position = sub(goal(key, frame), mul(velocity, 2 / w));
      speed = velocity;
      zoom = Math.log(key.zoom);
      tilt = tiltOf(key);
      zoomSpeed = tiltSpeed = 0;
    };
    let position = vec(0, 0);
    let speed = vec(0, 0);
    let [zoom, zoomSpeed, tilt, tiltSpeed] = [0, 0, 0, 0];

    const dt = 1 / 240;
    const spring = (x: number, v: number, to: number, w: number): [number, number] => {
      const next = v + (w * w * (to - x) - 2 * w * v) * dt;
      return [x + next * dt, next];
    };

    let active = 0;
    for (let frame = 0; frame <= config.frames; frame++) {
      const last = active;
      while (keys[active + 1] && keys[active + 1].frame <= frame) active++;
      const key = keys[active];
      if (frame === 0 || (active !== last && key.cut)) settleIn(key, frame);
      else {
        for (let i = 0; i < 4; i++) {
          const to = goal(key, frame - 1 + (i + 1) / 4);
          const w = key.follow ?? 14;
          const [x, vx] = spring(position.x, speed.x, to.x, w);
          const [y, vy] = spring(position.y, speed.y, to.y, w);
          position = vec(x, y);
          speed = vec(vx, vy);
          [zoom, zoomSpeed] = spring(zoom, zoomSpeed, Math.log(key.zoom), key.zoomSpeed ?? 10);
          [tilt, tiltSpeed] = spring(tilt, tiltSpeed, tiltOf(key), 8);
        }
      }
      const z = Math.exp(zoom);
      this.states.push({
        position, zoom: z, tilt, shake: shakeAt(config.shakes ?? [], frame),
        depthBlur: smoothstep(1.5, 2.3, z),
      });
    }
  }

  /** Fractions are fine, they're used for motion blur. */
  at(frame: number): CameraState {
    const f = clamp(frame, 0, this.config.frames);
    const lo = Math.floor(f);
    const a = this.states[lo];
    if (f === lo) return a;
    const b = this.states[lo + 1];
    const t = f - lo;
    return {
      position: vec(lerp(a.position.x, b.position.x, t), lerp(a.position.y, b.position.y, t)),
      zoom: lerp(a.zoom, b.zoom, t), tilt: lerp(a.tilt, b.tilt, t),
      shake: vec(lerp(a.shake.x, b.shake.x, t), lerp(a.shake.y, b.shake.y, t)),
      depthBlur: lerp(a.depthBlur, b.depthBlur, t),
    };
  }

  /** World point to screen pixels, on the main layer. */
  toScreen(p: Vec, frame: number, withShake = true): Vec {
    const c = this.at(frame);
    const local = rotate(mul(sub(p, c.position), c.zoom), c.tilt);
    const middle = vec(VIEW.width / 2, VIEW.height / 2);
    return add(add(local, middle), withShake ? c.shake : vec(0, 0));
  }

  /** World box to the screen box around it. */
  rectToScreen(r: Rect, frame: number): Rect {
    const corners = [vec(r.x, r.y), vec(r.x + r.width, r.y), vec(r.x, r.y + r.height), vec(r.x + r.width, r.y + r.height)]
      .map((p) => this.toScreen(p, frame));
    const [xs, ys] = [corners.map((p) => p.x), corners.map((p) => p.y)];
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  }
}

/** Where text and maths may go (rule 02). The bottom 260 px belong to captions and the player bar. */
export const SAFE: Rect = { x: 192, y: 108, width: VIEW.width - 384, height: VIEW.height - 108 - 260 };

export interface SlotRequest {
  size: { width: number; height: number };
  from: number;
  to: number;
  /** Screen boxes that must stay free, for every frame the block is up. */
  avoid: (frame: number) => Rect[];
  margin?: number;
}

/**
 * One fixed spot that stays clear of everything in `avoid` for the whole time,
 * so the block never has to move. Throws if there is no such spot.
 */
export const findSlot = ({ size, from, to, avoid, margin = 48 }: SlotRequest): Rect => {
  const boxes: Rect[] = [];
  for (let f = from; f <= to; f += 3) boxes.push(...avoid(f));
  boxes.push(...avoid(to));
  const padded = boxes.map((b) => ({
    x: b.x - margin, y: b.y - margin, width: b.width + margin * 2, height: b.height + margin * 2,
  }));
  const freeX = SAFE.width - size.width;
  const freeY = SAFE.height - size.height;
  if (freeX < 0 || freeY < 0) throw new Error("the block is bigger than the safe zone");
  // Top first, then middle. Right side first, because action moves that way.
  for (const ty of [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]) {
    for (const tx of [1, 0, 0.5, 0.75, 0.25]) {
      const r = { x: SAFE.x + freeX * tx, y: SAFE.y + freeY * ty, ...size };
      if (!padded.some((b) => intersects(b, r))) return r;
    }
  }
  throw new Error(`no free spot for a ${size.width}x${size.height} block between frames ${from} and ${to}`);
};
