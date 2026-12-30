import { clamp, HERO_HEIGHT, lerp, lerpVec, add, PX_PER_M, rotate, smoothstep, vec, type Vec } from "../engine/core";
import {
  DeterministicPhysicsWorld, floor, predictFlight, ramp, type StepContext, type WorldConfig,
} from "../engine/DeterministicPhysicsWorld";
import { groundFrom } from "../engine/rigPose";

const m = (metres: number) => metres * PX_PER_M;

// ---------- 1. slip: the grip disappears while he runs ----------

export const SLIP = { sliderFrom: 62, sliderTo: 98, brake: 72, wallX: m(15.5), speed: 6, stride: 1362 } as const;

export const slipFriction = (frame: number) =>
  lerp(0.8, 0, smoothstep(SLIP.sliderFrom, SLIP.sliderTo, frame));

const slipBodies: WorldConfig["bodies"] = [
  floor("floor", 0, { friction: slipFriction }),
  { kind: "static", id: "wall", at: vec(SLIP.wallX + 300, -900), width: 600, height: 1800, friction: 0 },
  {
    kind: "dynamic", id: "hero", at: vec(0, -HERO_HEIGHT / 2), massKg: 70, friction: 1, lockRotation: true,
    velocity: vec(SLIP.speed, 0), shape: { box: { width: 190, height: HERO_HEIGHT } },
    walk: ({ frame }: StepContext) => (frame < SLIP.brake ? SLIP.speed : 0),
  },
];
export const slipGround = groundFrom(slipBodies.filter((b) => b.id !== "wall"));
export const slipWorld = new DeterministicPhysicsWorld({ bodies: slipBodies });

// ---------- 2. ramp: same slider, now it's a slab of stone ----------

export const RAMP = { angle: 32, length: m(11.4), sliderFrom: 70, sliderTo: 104, block: { width: 560, height: 480 } } as const;

export const rampFriction = (frame: number) => lerp(0.9, 0.15, smoothstep(RAMP.sliderFrom, RAMP.sliderTo, frame));

/** Metres up the ramp where the block starts. */
export const RAMP_START = 9.3;
const slope = (-RAMP.angle * Math.PI) / 180;
/** A spot on the ramp: metres up from the foot, pixels above the surface. */
export const onRamp = (up: number, above: number): Vec => rotate(vec(m(up), -above), slope);
export const RAMP_SLOPE = slope;

const rampBodies: WorldConfig["bodies"] = [
  floor("floor", 0, { friction: 0.6 }),
  ramp("ramp", vec(0, 0), RAMP.length, RAMP.angle, { friction: rampFriction }),
  { kind: "static", id: "stop", at: onRamp(0.1, 230), width: 140, height: 460, angle: slope, friction: 0, restitution: 0.05 },
  {
    kind: "dynamic", id: "block", at: onRamp(RAMP_START, RAMP.block.height / 2), angle: slope, massKg: 200, friction: 1,
    lockRotation: true, restitution: 0.05, shape: { box: { ...RAMP.block } },
  },
];
export const rampGround = groundFrom(rampBodies);
export const rampWorld = new DeterministicPhysicsWorld({ bodies: rampBodies });

// ---------- 3. throw: a head wind and a swinging weight ----------

export const THROW = { release: 116, windUp: 60, radius: 74, velocity: vec(9.4, -6.6), massKg: 0.5, windFrom: 0 } as const;
export const WIND = -9;
const drag = { cd: 0.47, areaM2: Math.PI * (THROW.radius / PX_PER_M) ** 2 };

/** Hand path: hold, pull back, then whip through and let go at the throwing speed. */
export const handPath = (frame: number): Vec => {
  const rest = vec(210, -760);
  const back = vec(-330, -900);
  const end = vec(300, -1020);
  if (frame <= THROW.windUp) return rest;
  const whip = THROW.release - 12;
  if (frame <= whip) return lerpVec(rest, back, smoothstep(THROW.windUp, whip - 14, frame));
  // Hermite curve that arrives with exactly the release velocity.
  const span = THROW.release - whip;
  const t = clamp((frame - whip) / span);
  const out = vec((THROW.velocity.x * PX_PER_M * span) / 60, (THROW.velocity.y * PX_PER_M * span) / 60);
  const [h1, h2, h3] = [2 * t ** 3 - 3 * t ** 2 + 1, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2];
  return add(add(vec(back.x * h1, back.y * h1), vec(end.x * h2, end.y * h2)), vec(out.x * h3, out.y * h3));
};

const throwBodies: WorldConfig["bodies"] = [
  floor("floor", 0, { friction: 0.6, restitution: 0.2 }),
  { kind: "pendulum", id: "weight", pivot: vec(m(5.4), -m(6.7)), lengthPx: m(1.9), radius: 150, massKg: 20, angle: 0.55, drag: { cd: 0.47, areaM2: 0.15 } },
  {
    kind: "dynamic", id: "ball", at: handPath(0), massKg: THROW.massKg, friction: 0.6, restitution: 0.6, drag, rolls: true,
    shape: { circle: { radius: THROW.radius } }, held: { until: THROW.release, path: handPath },
  },
];
export const throwGround = groundFrom(throwBodies);
export const throwWorld = new DeterministicPhysicsWorld({ bodies: throwBodies, wind: vec(WIND, 0) });
export const throwPath = predictFlight({
  from: handPath(THROW.release), velocity: THROW.velocity, massKg: THROW.massKg, drag, wind: vec(WIND, 0), landingY: -THROW.radius,
});
/** Same throw with no air at all, to compare. */
export const vacuumPath = predictFlight({
  from: handPath(THROW.release), velocity: THROW.velocity, massKg: THROW.massKg, landingY: -THROW.radius,
});
