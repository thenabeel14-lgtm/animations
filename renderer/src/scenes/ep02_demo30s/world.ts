import { castFootfalls, type RunOptions } from "../../engine/cast/motion";
import { FPS, PX_PER_M } from "../../engine/core";
import { bump, coast, MAX, TANK } from "../ep02_friction/physics";
import { clipAt, timeline } from "./timing";

/** Where everybody is, from the exact formulas. Metres and seconds inside, world pixels outside. */
export const RUN_SPEED = 3;
export const off = clipAt("off-clunk").from;
export const hit = clipAt("bump-hit").from;
export const miss = clipAt("glide-miss").from;

/** Tank from the front, arms out: about 0.9 m². An estimate, like max's 0.6. */
const kTank = (0.5 * 1.2 * 0.9) / TANK;
const s = (frames: number) => frames / FPS;
const runTo = RUN_SPEED * s(off);
/** Runs at 3 m/s with grip. After the click only air slows him down. */
const glide = (f: number) => coast(RUN_SPEED, s(f - off));
export const crash = { before: glide(hit).v, ...bump(MAX, glide(hit).v, TANK, 0.35) };

export const maxSpeed = (f: number): number => (f < off ? RUN_SPEED : f < hit ? glide(f).v : crash.v1);
const maxM = (f: number): number => (f < off ? RUN_SPEED * s(f) : runTo + glide(Math.min(f, hit)).x + crash.v1 * s(Math.max(0, f - hit)));
export const maxX = (f: number): number => maxM(f) * PX_PER_M;
/** Belly to belly, standing. */
export const GAP = 390;
export const TANK_X = maxX(hit) + GAP;
export const tankSpeed = (f: number): number => (f < hit ? 0 : coast(crash.v2, s(f - hit), kTank).v);
export const tankX = (f: number): number => TANK_X + (f < hit ? 0 : coast(crash.v2, s(f - hit), kTank).x * PX_PER_M);

/** The door he was running for goes by on the frame his hand misses it. */
export const DOOR_X = maxX(miss) + 100;
export const MACHINE_X = 5.6 * PX_PER_M;
export const MAYA_X = maxX((clipAt("glide-v2").from + clipAt("glide-v2").to) / 2);

export const RUN: RunOptions = { stride: 860, facing: 76 };
export const steps = castFootfalls(maxX, 1, off - 1, RUN);
/** Seconds until grip comes back. Ten minutes from the click. */
export const secondsLeft = (f: number): number => 600 - s(f - off);
export const clockText = (f: number): string => {
  const left = Math.ceil(secondsLeft(f));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
};
export const TOTAL = timeline.totalFrames;
