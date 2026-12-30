import Matter from "matter-js";
import { FPS, HEIGHT, WIDTH } from "./video";

const { Bodies, Body, Composite, Constraint, Engine } = Matter;

export type Point = { x: number; y: number };
export type Pose = Record<Joint, Point>;
export type Joint = keyof typeof REST;

// Joint offsets from the hip in 4K pixels.
const REST = {
  head: { x: 0, y: -560 },
  neck: { x: 0, y: -420 },
  hip: { x: 0, y: 0 },
  elbowL: { x: -170, y: -270 },
  handL: { x: -300, y: -110 },
  elbowR: { x: 170, y: -270 },
  handR: { x: 300, y: -110 },
  kneeL: { x: -100, y: 220 },
  footL: { x: -140, y: 450 },
  kneeR: { x: 100, y: 220 },
  footR: { x: 140, y: 450 },
};

export const BONES: [Joint, Joint][] = [
  ["head", "neck"], ["neck", "hip"],
  ["neck", "elbowL"], ["elbowL", "handL"], ["neck", "elbowR"], ["elbowR", "handR"],
  ["hip", "kneeL"], ["kneeL", "footL"], ["hip", "kneeR"], ["kneeR", "footR"],
];

// Soft links that keep the body from folding flat.
const BRACES: [Joint, Joint][] = [
  ["head", "hip"], ["neck", "kneeL"], ["neck", "kneeR"], ["kneeL", "kneeR"],
  ["hip", "footL"], ["hip", "footR"], ["neck", "handL"], ["neck", "handR"],
];

export const HEAD_RADIUS = 120;
export const LIMB_WIDTH = 56;
export const FLOOR_Y = HEIGHT - 260;

const SUBSTEPS = 4;

/**
 * Runs the whole sim with a fixed timestep and returns one pose per frame.
 * Remotion renders frames out of order in parallel tabs, so physics must be a
 * pure function of the frame number, never stepped live.
 */
export const simulate = (frames: number): Pose[] => {
  const engine = Engine.create({ positionIterations: 12, constraintIterations: 8 });
  engine.gravity.scale = 0.004;

  const group = Body.nextGroup(true);
  const joints = Object.keys(REST) as Joint[];
  const bodies = Object.fromEntries(
    joints.map((j) => [
      j,
      Bodies.circle(
        WIDTH / 2 - 700 + REST[j].x,
        700 + REST[j].y,
        j === "head" ? HEAD_RADIUS : LIMB_WIDTH / 2,
        { collisionFilter: { group }, restitution: 0.35, friction: 0.6, frictionAir: 0.004 },
      ),
    ]),
  ) as Record<Joint, Matter.Body>;

  const link = (stiffness: number) => ([a, b]: [Joint, Joint]) =>
    Constraint.create({ bodyA: bodies[a], bodyB: bodies[b], stiffness });

  Composite.add(engine.world, [
    ...Object.values(bodies),
    ...BONES.map(link(1)),
    ...BRACES.map(link(0.02)),
    Bodies.rectangle(WIDTH / 2, FLOOR_Y + 200, WIDTH * 3, 400, { isStatic: true, friction: 0.8 }),
  ]);
  const stepMs = 1000 / FPS / SUBSTEPS;
  for (const j of joints) {
    Body.setVelocity(bodies[j], { x: 14 - REST[j].y * 0.02, y: -8 });
  }

  const poses: Pose[] = [];
  for (let f = 0; f < frames; f++) {
    poses.push(
      Object.fromEntries(
        joints.map((j) => [j, { x: bodies[j].position.x, y: bodies[j].position.y }]),
      ) as Pose,
    );
    for (let s = 0; s < SUBSTEPS; s++) Engine.update(engine, stepMs);
  }
  return poses;
};
