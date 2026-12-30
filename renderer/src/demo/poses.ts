import { add, clamp, lerp, PX_PER_M, settle, smoothstep, vec } from "../engine/core";
import {
  blendFace, blendPose, brakePose, FACES, footfalls, keepAboveGround, plant, runPose, sitPose, splatPose, standPose, windmillPose,
  type RigPose,
} from "../engine/rigPose";
import {
  handPath, onRamp, RAMP, RAMP_START, rampGround, rampWorld, slipGround, SLIP, slipWorld, THROW, throwGround,
} from "./worlds";

export const slamFrame = slipWorld.eventsUntil(330).find((e) => e.bodies.includes("wall"))!.frame;
export const heroX = (frame: number) => slipWorld.positionAt("hero", frame).x;

/** Run, dig in, lose it, hit the wall, slide down it. */
export const slipPose = (frame: number): RigPose => {
  const x = heroX(frame);
  const run = (): RigPose => ({ ...runPose(x, slipGround, { stride: SLIP.stride, lean: 0.24 }), face: FACES.happy });
  const windmill = () => windmillPose(x, slipGround, frame - 96);
  let pose: RigPose;
  if (frame < SLIP.brake) pose = run();
  else if (frame < 98) pose = blendPose(run(), brakePose(x, slipGround), settle(frame - SLIP.brake + 1, 0.78));
  else if (frame < slamFrame) {
    pose = blendPose(brakePose(x, slipGround), windmill(), smoothstep(96, 112, frame));
    const shock = smoothstep(slamFrame - 34, slamFrame - 31, frame);
    pose = { ...pose, face: blendFace(pose.face, FACES.shock, shock) };
  } else {
    const since = frame - slamFrame;
    const splat = splatPose(SLIP.wallX, slipGround);
    const sit = sitPose(SLIP.wallX - 520, slipGround);
    // Squashes on contact and is back in 10 frames. Then holds, then drops like a real fall.
    const flat = { ...splat, squash: 0.12 * (1 - smoothstep(0, 10, since)) };
    const drop = clamp((since - 26) / 26);
    pose = blendPose(flat, sit, drop * drop);
    if (since > 60) pose = { ...pose, face: blendFace(FACES.pain, FACES.worried, smoothstep(60, 70, since)) };
  }
  return keepAboveGround(pose, slipGround);
};

export const blockHit = rampWorld.eventsUntil(290).find((e) => e.bodies.includes("stop"))!.frame;
const RAMP_HERO = onRamp(RAMP_START + 0.62, 0).x;

/** Feet flat on the slope, hands on the block until it leaves. */
export const rampPose = (frame: number): RigPose => {
  const base = standPose(RAMP_HERO, rampGround, -1);
  const block = rampWorld.positionAt("block", frame);
  const start = onRamp(RAMP_START, RAMP.block.height / 2);
  const edge = add(onRamp(RAMP_START + RAMP.block.width / 2 / PX_PER_M - 0.04, RAMP.block.height + 22), vec(block.x - start.x, block.y - start.y));
  const feet = [plant(rampGround, RAMP_HERO - 60), plant(rampGround, RAMP_HERO + 210)] as const;
  const hip = add(base.hip, vec(20, 85));
  const hold: RigPose = {
    ...base, hip, lean: -0.66, head: 0.3, face: FACES.effort,
    hands: [add(edge, vec(80, -6)), add(edge, vec(20, 2))],
    feet: [feet[0].ankle, feet[1].ankle], footAngles: [feet[0].angle, feet[1].angle],
  };
  const watch: RigPose = {
    ...hold, hip: add(base.hip, vec(75, 10)), lean: 0.12, head: -0.32, face: FACES.shock, gaze: vec(-1, 0.7),
    hands: [add(base.hip, vec(-280, -420)), add(base.hip, vec(330, -470))],
  };
  // Lets go as soon as the block has slipped a hand's width.
  const left = Math.hypot(block.x - start.x, block.y - start.y);
  return blendPose(hold, watch, smoothstep(20, 420, left));
};

export const throwPose = (frame: number): RigPose => {
  const base = standPose(0, throwGround);
  const back = smoothstep(THROW.windUp, THROW.release - 26, frame);
  const fire = smoothstep(THROW.release - 12, THROW.release, frame);
  const after = settle(frame - THROW.release, 0.86);
  const hip = add(base.hip, vec(-46 * back + 120 * fire, 30 * back - 6 * fire));
  // The hand stays on the ball until it leaves, then swings through.
  const ball = handPath(Math.min(frame, THROW.release));
  const through = add(hip, vec(250, -110));
  const grip = add(ball, vec(-52, 34));
  const hand = vec(lerp(grip.x, through.x, after), lerp(grip.y, through.y, after));
  const brace = add(hip, vec(lerp(60, 260, back) - 420 * fire, lerp(-120, -430, back) + 170 * fire));
  const face = blendFace(FACES.neutral, FACES.effort, smoothstep(50, 58, frame));
  const feet = [plant(throwGround, -150), plant(throwGround, 170)] as const;
  return {
    ...base, hip, lean: -0.26 * back + 0.55 * fire - 0.17 * after, head: 0.14 * back - 0.2 * fire,
    hands: [brace, hand], feet: [feet[0].ankle, feet[1].ankle], footAngles: [0, 0],
    face: blendFace(face, FACES.happy, smoothstep(THROW.release + 6, THROW.release + 16, frame)),
    // Eyes find the target before the arm moves.
    gaze: vec(0.9, lerp(0.1, -0.7, smoothstep(40, 45, frame))),
  };
};

/** Dust and footstep sounds both read these. */
export const slipSteps = footfalls(heroX, 0, SLIP.brake, SLIP.stride);
