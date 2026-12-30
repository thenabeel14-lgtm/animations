import type { ReactNode } from "react";
import { n, rand, vec, type Vec } from "../../engine/core";
import { CAST_SCALE, max, type Pose } from "./cast";

export const ground = () => ({ y: 0, angle: 0 });

/** Puts a rig on the floor point `at`. `tilt` turns the whole body around its middle, for flying. */
export const Actor = ({ at, tilt = 0, children }: { at: Vec; tilt?: number; children: ReactNode }) => (
  <g transform={`translate(${n(at.x)} ${n(at.y)}) ${tilt ? `rotate(${n(tilt)} 0 -560) ` : ""}scale(${CAST_SCALE.toFixed(5)})`}>{children}</g>
);

/** Two pixels of effort, a new spot every 3 frames. */
export const tremble = (frame: number, seed: string, size = 2): Vec =>
  vec(rand(`${seed}-x-${Math.floor(frame / 3)}`, -size, size), rand(`${seed}-y-${Math.floor(frame / 3)}`, -size, size));

export const STAND = max.stand;
/** Down on both knees, leaning back, sandwich to the sky. */
export const KNEE_SLIDE: Pose = {
  hip: [0, -176, -10], lean: -20, hands: [[-215, 560, 60], [175, 610, 130]], elbows: [[-1, 0.4, -0.3], [1, -0.3, 0.2]], grip: ["open", "flat"],
  feet: [[-64, 14, -165], [64, 14, -165]], pitch: [-70, -70], splay: [0, 0], knees: [[-0.2, -0.5, 1], [0.2, -0.5, 1]], headTilt: -8, headYaw: -20,
};
export const PROUD: Pose = {
  hip: [0, 6, 0], lean: -7, hands: [[-150, 330, 30], [262, 640, 90]], elbows: [[-1.4, 0, -0.4], [1, -1, 0.1]], grip: ["fist", "flat"],
  feet: [[-78, 0, 0], [78, 0, 10]], headTilt: -5, headAt: [0, 6, 0],
};
export const DEFLATED: Pose = {
  hip: [0, -22, 0], lean: 10, hands: [[-135, 300, 40], [205, 430, 110]], elbows: [[-1, 0, -0.5], [1, -1, 0]], grip: ["relaxed", "flat"],
  feet: [[-70, 0, 0], [70, 0, 10]], headTilt: 7, headAt: [0, -20, 14],
};
export const SHOCK: Pose = {
  hip: [0, -52, -20], lean: -16, hands: [[-240, 540, 80], [170, 500, 130]], elbows: [[-1, -0.2, -0.2], [1, -0.6, 0]], grip: ["open", "flat"],
  feet: [[-105, 0, 0], [95, 0, 10]], headTilt: -9, headAt: [0, 10, -10], hat: { x: 0, y: -0.24, rot: -6 },
};
