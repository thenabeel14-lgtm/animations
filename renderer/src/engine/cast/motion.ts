import { add, clamp, FPS, HERO_HEIGHT, lerp, mul, rand, sub, unit, vec, type Vec } from "../core";
import { reach, type Character, type Pose, type V3 } from "./body";

/** Moves for the locked cast. Everything is a pure function of the frame or of the distance covered. */

type Two<T> = readonly [T, T];
const RAD = Math.PI / 180;
const ZERO: V3 = [0, 0, 0];
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const both = <T,>(a: Two<T>, b: Two<T>, f: (p: T, q: T) => T): Two<T> => [f(a[0], b[0]), f(a[1], b[1])];
/** What the rig uses when a pose leaves these out. */
const ELBOWS: Two<V3> = [[-1, -0.15, -0.7], [1, -0.15, -0.7]];
const KNEES: Two<V3> = [[-0.35, 0, 1], [0.35, 0, 1]];

/** `t` may go past 1 for overshoot. Feet never do, so they don't leave the floor or sink into it. */
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  if (t <= 0) return a;
  const feet = clamp(t);
  const num = (k: "lean" | "sway" | "headYaw" | "headTilt") => lerp(a[k] ?? 0, b[k] ?? 0, t);
  const pick = t < 0.5 ? a : b;
  return {
    hip: mix3(a.hip ?? ZERO, b.hip ?? ZERO, t), lean: num("lean"), sway: num("sway"), headYaw: num("headYaw"), headTilt: num("headTilt"),
    headAt: mix3(a.headAt ?? ZERO, b.headAt ?? ZERO, t),
    hands: both(a.hands, b.hands, (p, q) => mix3(p, q, t)), feet: both(a.feet, b.feet, (p, q) => mix3(p, q, feet)),
    elbows: both(a.elbows ?? ELBOWS, b.elbows ?? ELBOWS, (p, q) => mix3(p, q, t)), knees: both(a.knees ?? KNEES, b.knees ?? KNEES, (p, q) => mix3(p, q, feet)),
    pitch: both(a.pitch ?? [0, 0], b.pitch ?? [0, 0], (p, q) => lerp(p, q, feet)), splay: both(a.splay ?? [-24, 24], b.splay ?? [-24, 24], (p, q) => lerp(p, q, feet)),
    hat: { x: lerp(a.hat?.x ?? 0, b.hat?.x ?? 0, t), y: lerp(a.hat?.y ?? 0, b.hat?.y ?? 0, t), rot: lerp(a.hat?.rot ?? 0, b.hat?.rot ?? 0, t) },
    squash: lerp(a.squash ?? 1, b.squash ?? 1, t), grip: pick.grip, airborne: pick.airborne,
  };
};

/** 0 to 1 with one 10% overshoot, for body parts and light props (rule 03). */
export const overshoot = (t: number): number => {
  const x = clamp(t) - 1;
  return 1 + 2.7 * x ** 3 + 1.7 * x ** 2;
};
export const smooth = (t: number): number => clamp(t) ** 2 * (3 - 2 * clamp(t));
/** Speeds up until contact. */
export const accelerate = (t: number): number => clamp(t) ** 2;

export interface PoseKey { at: number; pose: Pose; frames?: number; ease?: (t: number) => number }

/** Moves from pose to pose. Each key starts on its frame from wherever the body is by then. */
export const poseTrack = (keys: readonly PoseKey[]) => (frame: number): Pose =>
  keys.slice(1).reduce((pose, k) => (frame <= k.at ? pose : lerpPose(pose, k.pose, (k.ease ?? overshoot)((frame - k.at) / (k.frames ?? 14)))), keys[0].pose);

/** Small nods and shoulder moves while someone speaks, and breathing when they don't. Feet stay put. */
export const alive = (pose: Pose, frame: number, seed: string, talk = 0): Pose => {
  const t = frame / FPS;
  const phase = rand(`${seed}-alive`, 0, 6);
  const breath = 3 * Math.sin((t * 2 * Math.PI) / 3 + phase);
  const nod = talk * (Math.sin(t * 21 + phase) * 0.6 + Math.sin(t * 13.3 + phase * 2) * 0.4);
  const [hx, hy, hz] = pose.headAt ?? ZERO;
  const lift = (h: V3, k: number): V3 => [h[0], h[1] + breath + k * nod * 11, h[2]];
  return {
    ...pose, headAt: [hx, hy + breath + nod * 7, hz + nod * 4], headTilt: (pose.headTilt ?? 0) + nod * 2.6, lean: (pose.lean ?? 0) + talk * 1.5 + nod * 0.8,
    hands: [lift(pose.hands[0], 1), lift(pose.hands[1], -1)],
  };
};

/** World pixels per rig unit. Max is 925 units tall. */
const SCALE = HERO_HEIGHT / 925;
const DUTY = 0.28;
const HALF_STEP = 104;

export interface RunOptions {
  /** World pixels for two steps. */
  stride: number;
  /** Degrees, near 90 to the right or -90 to the left. */
  facing: number;
}

const stance = ({ stride }: RunOptions) => {
  const half = Math.min((DUTY * stride) / 2, HALF_STEP * SCALE);
  return { half, duty: (2 * half) / stride };
};

/** A run driven by distance, so a planted foot stays on the same world pixel until it lifts. `x` is in the running direction. */
export const castRun = (x: number, o: RunOptions): Pose => {
  const { half, duty } = stance(o);
  const cycle = x / o.stride;
  const perUnit = SCALE * Math.abs(Math.sin(o.facing * RAD));
  const foot = (i: 0 | 1) => {
    const phase = cycle + i * 0.5;
    const p = phase - Math.floor(phase);
    const side = i ? 34 : -34;
    if (p < duty) return { at: [side, 0, (half - p * o.stride) / perUnit] as V3, pitch: 0 };
    const u = (p - duty) / (1 - duty);
    const z = lerp(-half, half, u * u * (3 - 2 * u)) / perUnit;
    return { at: [side, 150 * Math.sin(Math.PI * u ** 0.8), z - 70 * Math.sin(Math.PI * u)] as V3, pitch: -62 * Math.sin(Math.PI * Math.min(1, u * 1.25)) + 18 * Math.sin(Math.PI * clamp(u * 2 - 1)) };
  };
  const [a, b] = [foot(0), foot(1)];
  const swing = Math.sin(cycle * 2 * Math.PI - 0.5);
  const arm = (side: 1 | -1, k: number): V3 => [side * 96, 470 + 55 * Math.abs(k), 45 + 175 * k];
  return {
    hip: [0, -44 - 12 * Math.cos((cycle - duty / 2) * 4 * Math.PI), 0], lean: 20, headYaw: -18, headAt: [0, 0, 14],
    hands: [arm(-1, -swing), arm(1, swing)], elbows: [[-0.3, -0.6, -1], [0.3, -0.6, -1]], grip: ["fist", "fist"],
    feet: [a.at, b.at], pitch: [a.pitch, b.pitch], splay: [0, 0], knees: [[0, 0.1, 1], [0, 0.1, 1]],
  };
};

/** Frames where a running foot lands, for dust and step sounds. `xAt` is the same distance `castRun` gets. */
export const castFootfalls = (xAt: (frame: number) => number, from: number, to: number, o: RunOptions) => {
  const { half } = stance(o);
  const out: { frame: number; x: number; foot: 0 | 1 }[] = [];
  for (let f = Math.max(1, from); f <= to; f++) for (const foot of [0, 1] as const) {
    const [a, b] = [xAt(f - 1), xAt(f)].map((x) => Math.floor(x / o.stride + foot * 0.5));
    if (b > a) out.push({ frame: f, x: xAt(f) + half, foot });
  }
  return out;
};

/** Where the middle of a hand is, in world pixels from the floor point under the character. Same maths as the rig. */
export const handAt = (c: Character, pose: Pose, facing: number, i: 0 | 1): Vec => {
  const b = c.build;
  const [hx, hy, hz] = pose.hip ?? ZERO;
  const [lean, sway] = [(pose.lean ?? 0) * RAD, (pose.sway ?? 0) * RAD];
  const up = [Math.sin(sway), Math.cos(lean) * Math.cos(sway), Math.sin(lean)];
  const l = Math.hypot(up[0], up[1], up[2]);
  const k = ((b.neck - b.hip) * 0.88) / l;
  const s = i ? 1 : -1;
  const root: V3 = [hx + up[0] * k + s * (b.shoulder - b.limbW * 0.62), b.hip + hy + up[1] * k, hz + up[2] * k];
  const arm = reach(root, pose.hands[i], b.arm, (pose.elbows ?? ELBOWS)[i]);
  const view = (v: V3) => vec(v[0] * Math.cos(facing * RAD) + v[2] * Math.sin(facing * RAD), -v[1]);
  const [joint, end] = [view(arm.joint), view(arm.end)];
  const sq = pose.squash ?? 1;
  const p = add(end, mul(unit(sub(end, joint)), b.hand * 0.55));
  return vec((p.x * SCALE) / Math.sqrt(sq), p.y * SCALE * sq);
};

/** Hand target that puts the wrist on a world point (pixels from the floor point under them), at arm side `x`. */
export const handTo = (p: Vec, facing: number, x: number): V3 => [x, -p.y / SCALE, (p.x / SCALE - x * Math.cos(facing * RAD)) / Math.sin(facing * RAD)];
