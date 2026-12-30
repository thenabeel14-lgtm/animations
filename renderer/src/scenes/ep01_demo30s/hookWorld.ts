import { FPS, PX_PER_M, vec } from "../../engine/core";
import { DeterministicPhysicsWorld, floor, type BodySpec, type ContactEvent } from "../../engine/DeterministicPhysicsWorld";
import { BOARD } from "./props";
import { clipAt } from "./timing";

export const MAYA_X = -900;
export const BOARD_X = 450;
export const BOLT_X = 1690;

export const slam = clipAt("hook-slam").from;

const DROP_M = 3.4;
/** Max skids 2.8 m on his knees: grip 1.0 stops 7.4 m/s in about 45 frames. */
const START_X = -1900;
const build = (release: number) => {
  const drop = (id: string, x: number, width: number, height: number, massKg: number): BodySpec => {
    const at = vec(x, -height / 2 - DROP_M * PX_PER_M);
    return { kind: "dynamic", id, at, shape: { box: { width, height } }, massKg, friction: 0.9, lockRotation: true, held: { until: release, path: () => at } };
  };
  return new DeterministicPhysicsWorld({
    bodies: [
      floor("floor", 0, { friction: 1, staticFriction: 1 }),
      { kind: "dynamic", id: "max", at: vec(START_X, -300), shape: { box: { width: 300, height: 600 } }, massKg: 70, friction: 1, velocity: vec(7.4, 0), lockRotation: true },
      drop("board", BOARD_X + BOARD.width / 2, BOARD.width, BOARD.height, 90),
      drop("bolt", BOLT_X, 320, 1435, 90),
    ],
  });
};
export const isSlam = (e: ContactEvent) => e.bodies[0] === "board";
/** The drop starts exactly early enough to hit the floor on the frame of its sound. */
export const world = (() => {
  const guess = slam - Math.round(Math.sqrt((2 * DROP_M) / 9.81) * FPS);
  for (const release of [guess, guess - 1, guess + 1, guess - 2]) {
    const w = build(release);
    if (w.eventsUntil(slam + 3).find(isSlam)?.frame === slam) return w;
  }
  throw new Error("the contract doesn't land on its sound");
})();
