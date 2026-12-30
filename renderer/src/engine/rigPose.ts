import type { BodySpec } from "./DeterministicPhysicsWorld";
import { add, clamp, len, lerp, lerpVec, mul, rand, rotate, sub, unit, vec, type Vec } from "./core";

/** Far limb first, near limb second, so [0] is drawn behind the body. */
export type Pair<T> = readonly [T, T];

export interface Face {
  /** 0 closed, 1 open, 1.4 shock. */
  eyes: number;
  /** Pixels up from neutral. */
  brows: number;
  /** Radians. Positive looks worried, negative looks angry. */
  browTilt: number;
  /** 0 to 1. */
  mouthOpen: number;
  /** -1 sad, 1 happy. */
  mouthCurve: number;
}

export const FACES = {
  neutral: { eyes: 1, brows: 0, browTilt: 0, mouthOpen: 0, mouthCurve: 0.1 },
  happy: { eyes: 0.9, brows: 8, browTilt: 0.05, mouthOpen: 0.25, mouthCurve: 1 },
  effort: { eyes: 0.6, brows: -10, browTilt: -0.35, mouthOpen: 0.1, mouthCurve: -0.5 },
  worried: { eyes: 1.1, brows: 10, browTilt: 0.35, mouthOpen: 0.2, mouthCurve: -0.7 },
  shock: { eyes: 1.4, brows: 26, browTilt: 0.2, mouthOpen: 1, mouthCurve: -0.2 },
  pain: { eyes: 0.08, brows: -12, browTilt: -0.45, mouthOpen: 0.7, mouthCurve: -1 },
} as const satisfies Record<string, Face>;

/** One full body pose, in world pixels. */
export interface RigPose {
  hip: Vec;
  /** Torso rotation in radians, clockwise. */
  lean: number;
  /** Extra head rotation on top of the torso. */
  head: number;
  hands: Pair<Vec>;
  /** Ankles. */
  feet: Pair<Vec>;
  /** Slope under each foot. */
  footAngles: Pair<number>;
  facing: 1 | -1;
  /** Up to 0.12. Positive flattens the body, negative stretches it. */
  squash: number;
  face: Face;
  /** Where the eyes look, -1 to 1. */
  gaze: Vec;
}

export const BONES = {
  torso: 420, head: 140, headRadius: 120, thigh: 242, shin: 233, upperArm: 227, forearm: 206, limb: 56,
} as const;

/** Ankle height when the foot is flat on the ground. */
export const ANKLE = 28;
const REACH = 0.98;

/**
 * Exact two bone ik. `bend` picks the side the joint folds to.
 * `reached` is false if the target was too far and the end had to stop short.
 */
export const solveTwoBone = (root: Vec, target: Vec, a: number, b: number, bend: 1 | -1) => {
  const wanted = len(sub(target, root));
  const d = clamp(wanted, Math.abs(a - b) + 1, (a + b) * REACH);
  const dir = wanted < 1e-6 ? vec(0, 1) : unit(sub(target, root));
  const cos = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const side = vec(-dir.y * bend, dir.x * bend);
  const joint = add(root, add(mul(dir, a * cos), mul(side, a * Math.sqrt(1 - cos * cos))));
  return { joint, end: add(root, mul(dir, d)), reached: wanted <= (a + b) * REACH + 0.5 };
};

export interface Skeleton {
  hip: Vec;
  neck: Vec;
  shoulder: Vec;
  head: Vec;
  headAngle: number;
  legs: Pair<ReturnType<typeof solveTwoBone>>;
  arms: Pair<ReturnType<typeof solveTwoBone>>;
}

export const solveSkeleton = (pose: RigPose): Skeleton => {
  const { hip, lean, facing } = pose;
  const neck = add(hip, rotate(vec(0, -BONES.torso), lean));
  const shoulder = add(hip, rotate(vec(0, -BONES.torso + 34), lean));
  const headAngle = lean * 0.6 + pose.head;
  const knee = facing === 1 ? -1 : 1;
  const leg = (i: 0 | 1) => solveTwoBone(hip, pose.feet[i], BONES.thigh, BONES.shin, knee);
  const arm = (i: 0 | 1) => solveTwoBone(shoulder, pose.hands[i], BONES.upperArm, BONES.forearm, facing);
  return {
    hip, neck, shoulder, headAngle,
    head: add(neck, rotate(vec(0, -BONES.head), headAngle)),
    legs: [leg(0), leg(1)], arms: [arm(0), arm(1)],
  };
};

export type Ground = (x: number) => { y: number; angle: number };

/** Top surface of every static body under x. Works for floors and ramps. */
export const groundFrom = (bodies: readonly BodySpec[]): Ground => (x) => {
  let best = { y: Infinity, angle: 0 };
  for (const b of bodies) {
    if (b.kind !== "static") continue;
    const angle = b.angle ?? 0;
    if (Math.abs(Math.cos(angle)) < 0.2) continue; // a wall, not ground
    const left = add(b.at, rotate(vec(-b.width / 2, -b.height / 2), angle));
    const right = add(b.at, rotate(vec(b.width / 2, -b.height / 2), angle));
    if (x < left.x || x > right.x) continue;
    const y = lerp(left.y, right.y, (x - left.x) / (right.x - left.x));
    if (y < best.y) best = { y, angle };
  }
  if (best.y === Infinity) throw new Error(`no ground under x = ${x}`);
  return best;
};

/** Ankle spot for a foot standing at x, flat on whatever is there. */
export const plant = (ground: Ground, x: number): { ankle: Vec; angle: number } => {
  const { y, angle } = ground(x);
  return { ankle: add(vec(x, y), rotate(vec(0, -ANKLE), angle)), angle };
};

const bothFeet = (ground: Ground, xs: Pair<number>): Pick<RigPose, "feet" | "footAngles"> => {
  const [a, b] = [plant(ground, xs[0]), plant(ground, xs[1])];
  return { feet: [a.ankle, b.ankle], footAngles: [a.angle, b.angle] };
};

const HIP_HEIGHT = 452;
const LOOK = vec(0.6, 0);

export const standPose = (x: number, ground: Ground, facing: 1 | -1 = 1): RigPose => {
  const hip = vec(x, ground(x).y - HIP_HEIGHT - 10);
  return {
    hip, facing, lean: 0, head: 0, squash: 0, face: FACES.neutral, gaze: mul(LOOK, facing),
    hands: [add(hip, vec(-120 * facing, -60)), add(hip, vec(130 * facing, -50))],
    ...bothFeet(ground, [x - 80, x + 80]),
  };
};

export interface GaitOptions {
  /** Pixels per full cycle (two steps). At 60 fps and 10 frames a step that's speed in px/s ÷ 3. */
  stride: number;
  lean?: number;
  lift?: number;
}

const DUTY = 0.28;

/**
 * Run driven by distance, not time, so a planted foot stays on the exact same
 * world pixel for as long as it's down.
 */
export const runPose = (x: number, ground: Ground, o: GaitOptions): RigPose => {
  const lean = o.lean ?? 0.2;
  const lift = o.lift ?? 210;
  const half = Math.min((DUTY * o.stride) / 2, 165);
  const duty = (2 * half) / o.stride;
  const cycle = x / o.stride;
  const hip = vec(x, ground(x).y - HIP_HEIGHT + 14 * Math.cos(cycle * 4 * Math.PI));

  const foot = (offset: number) => {
    const phase = cycle + offset;
    const p = phase - Math.floor(phase);
    if (p < duty) {
      const spot = plant(ground, x + half - p * o.stride);
      return { at: spot.ankle, angle: spot.angle, phase: p };
    }
    const u = (p - duty) / (1 - duty);
    const footX = x + lerp(-half, half, u * u * (3 - 2 * u));
    const spot = plant(ground, footX);
    const up = Math.sin(Math.PI * u ** 0.75) * lift;
    return { at: add(spot.ankle, vec(-60 * Math.sin(Math.PI * u), -up)), angle: 0.7 * Math.sin(Math.PI * (1 - u)), phase: p };
  };
  const [far, near] = [foot(0.5), foot(0)];

  const shoulder = add(hip, rotate(vec(0, -BONES.torso + 34), lean));
  const arm = (swing: number) => add(shoulder, lerpVec(vec(-215, 175), vec(255, 55), (swing + 1) / 2));
  const swing = Math.sin(cycle * 2 * Math.PI - 0.6);
  return {
    hip, lean, head: -lean * 0.5, facing: 1, squash: 0, face: FACES.neutral, gaze: LOOK,
    hands: [arm(-swing), arm(swing)],
    feet: [far.at, near.at], footAngles: [far.angle, near.angle],
  };
};

/** Frames where a running foot lands, for dust and step sounds. */
export const footfalls = (xAt: (frame: number) => number, from: number, to: number, stride: number) => {
  const out: { frame: number; x: number; foot: 0 | 1 }[] = [];
  const half = Math.min((DUTY * stride) / 2, 165);
  for (let f = Math.max(1, from); f <= to; f++) {
    for (const foot of [0, 1] as const) {
      const offset = foot === 0 ? 0.5 : 0;
      const [a, b] = [xAt(f - 1), xAt(f)];
      if (Math.floor(b / stride + offset) > Math.floor(a / stride + offset)) out.push({ frame: f, x: b + half, foot });
    }
  }
  return out;
};

/** Leaning back, heels dug in ahead of the body. */
export const brakePose = (x: number, ground: Ground): RigPose => {
  const hip = vec(x - 60, ground(x).y - 380);
  return {
    hip, lean: -0.42, head: 0.3, facing: 1, squash: 0, face: FACES.effort, gaze: LOOK,
    hands: [add(hip, vec(150, -420)), add(hip, vec(230, -300))],
    ...bothFeet(ground, [x + 60, x + 230]),
  };
};

/** Arms going round, feet skating. `frames` counts from the start of the slip. */
export const windmillPose = (x: number, ground: Ground, frames: number): RigPose => {
  const turn = (frames / 24) * 2 * Math.PI;
  const sway = Math.sin(turn * 0.5);
  const hip = vec(x - 20 * sway, ground(x).y - 415 - 10 * Math.cos(turn));
  const lean = -0.2 + 0.24 * sway;
  const shoulder = add(hip, rotate(vec(0, -BONES.torso + 34), lean));
  const hand = (offset: number) => add(shoulder, mul(vec(Math.cos(turn + offset), Math.sin(turn + offset)), 370));
  return {
    hip, lean, head: 0.15 - 0.2 * sway, facing: 1, squash: 0, face: FACES.worried, gaze: LOOK,
    hands: [hand(Math.PI), hand(0)],
    ...bothFeet(ground, [x - 40 + 90 * sway, x + 130 - 90 * sway]),
  };
};

/** Slammed into a wall whose face is at `wallX`: cheek and both palms on it, back foot dragged behind. */
export const splatPose = (wallX: number, ground: Ground): RigPose => {
  const x = wallX - 268;
  const hip = vec(x, ground(x).y - 425);
  return {
    hip, lean: 0.26, head: -0.1, facing: 1, squash: 0.1, face: FACES.pain, gaze: vec(0, 0),
    hands: [vec(wallX - 26, hip.y - 760), vec(wallX - 26, hip.y - 470)],
    ...bothFeet(ground, [x - 190, x + 70]),
  };
};

/** Sat on the floor, propped up on one hand. */
export const sitPose = (x: number, ground: Ground): RigPose => {
  const y = ground(x).y;
  const hip = vec(x, y - 52);
  return {
    hip, lean: -0.3, head: 0.18, facing: 1, squash: 0, face: FACES.worried, gaze: vec(0.6, -0.4),
    hands: [vec(x - 330, y - 34), add(hip, vec(190, -190))],
    ...bothFeet(ground, [x + 300, x + 400]),
  };
};

/** Mixes two poses around the hip, so limbs keep their shape on the way. */
export const blendPose = (a: RigPose, b: RigPose, t: number): RigPose => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const hip = lerpVec(a.hip, b.hip, t);
  const limb = (p: Vec, q: Vec) => add(hip, lerpVec(sub(p, a.hip), sub(q, b.hip), t));
  const pair = (p: Pair<Vec>, q: Pair<Vec>): Pair<Vec> => [limb(p[0], q[0]), limb(p[1], q[1])];
  return {
    hip, lean: lerp(a.lean, b.lean, t), head: lerp(a.head, b.head, t),
    hands: pair(a.hands, b.hands), feet: pair(a.feet, b.feet),
    footAngles: [lerp(a.footAngles[0], b.footAngles[0], t), lerp(a.footAngles[1], b.footAngles[1], t)],
    facing: t < 0.5 ? a.facing : b.facing, squash: lerp(a.squash, b.squash, t),
    face: blendFace(a.face, b.face, t), gaze: lerpVec(a.gaze, b.gaze, t),
  };
};

export const blendFace = (a: Face, b: Face, t: number): Face => ({
  eyes: lerp(a.eyes, b.eyes, t), brows: lerp(a.brows, b.brows, t),
  browTilt: lerp(a.browTilt, b.browTilt, t), mouthOpen: lerp(a.mouthOpen, b.mouthOpen, t),
  mouthCurve: lerp(a.mouthCurve, b.mouthCurve, t),
});

/** Keeps feet out of the floor after a blend. */
export const keepAboveGround = (pose: RigPose, ground: Ground): RigPose => {
  const lift = (p: Vec): Vec => vec(p.x, Math.min(p.y, plant(ground, p.x).ankle.y));
  return { ...pose, feet: [lift(pose.feet[0]), lift(pose.feet[1])] };
};

/** 1 open, 0 closed. Close 2, hold 2, open 4 frames, every 150 to 300 frames. */
export const blink = (frame: number, seed: string): number => {
  let start = Math.floor(rand(`${seed}-blink-0`, 40, 160));
  for (let i = 1; start <= frame; i++) {
    const t = frame - start;
    if (t < 8) return t < 2 ? 1 - (t + 1) / 2 : t < 4 ? 0 : (t - 3) / 4;
    start += Math.floor(rand(`${seed}-blink-${i}`, 150, 300));
  }
  return 1;
};
