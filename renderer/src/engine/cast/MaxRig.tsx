import { n } from "../core";
import { makeRig, topShape, type Character, type Pose, type PoseSet } from "./body";
import { Cap, HairShell, HatGroup, Spikes, type Spike } from "./head";
import { face, facingUs, mix, strip } from "./parts";
import { INK, Solid } from "./shape";

export const MAX_COLOURS = { cap: "#E63946", hair: "#3E2723", shirt: "#3B4252", shorts: "#1E242B", white: "#FFFFFF" };
const maxSpikes: Spike[] = [
  { az: -42, el: 40, w: 13, tip: [-56, 11, 1.13] }, { az: -12, el: 42, w: 13, tip: [-26, 15, 1.16] }, { az: 18, el: 42, w: 13, tip: [28, 17, 1.16] }, { az: 44, el: 40, w: 12, tip: [58, 12, 1.12] },
  { az: -84, el: 22, w: 13, tip: [-88, 13, 1.42] }, { az: -94, el: 2, w: 13, tip: [-95, -13, 1.36] }, { az: 84, el: 22, w: 13, tip: [88, 13, 1.42] }, { az: 94, el: 2, w: 13, tip: [95, -13, 1.36] },
  { az: -128, el: 18, w: 15, tip: [-128, 8, 1.44] }, { az: 128, el: 18, w: 15, tip: [128, 8, 1.44] }, { az: -130, el: -10, w: 15, tip: [-128, -30, 1.32] }, { az: 130, el: -10, w: 15, tip: [128, -30, 1.32] },
  { az: 180, el: 16, w: 16, tip: [176, 4, 1.44] }, { az: 174, el: -12, w: 16, tip: [184, -40, 1.28] },
];
const maxTop: Spike[] = [[-62, 52, 1.34], [-22, 60, 1.42], [20, 58, 1.36], [60, 50, 1.32], [122, 48, 1.4], [180, 50, 1.42], [-122, 48, 1.38]].map(([az, el, r]) => ({ az, el, w: 16, tip: [az + 8, el + 3, r] }));
const maxUp: Spike[] = [-78, -48, -18, 14, 46, 78, 116, 160, -160, -116].map((az, i) => ({ az, el: 44, w: 15, tip: [az, 62 + (i % 2) * 8, 1.66 + (i % 3) * 0.1] }));
const maxLine = mix([[0, 42], [50, 38], [80, 4], [110, -22], [180, -30]]);

const expressions = {
  "Smug Genius": face({ eyes: [0.56, 0.62], gaze: [0.5, 0.05], lid: -4, brows: [[-0.02, 4], [0.13, -14]], mouth: "smirk" }),
  "Pure Panic": face({ eyes: [1.14, 1.2], pupil: 0.45, brows: [[0.13, -20], [0.15, -20]], mouth: "scream", fx: ["sweat"], hat: { x: 0.04, y: -0.62, rot: -7 } }),
  "Mind Blown": face({ eyes: [1.18, 1.18], pupil: 0.62, gaze: [0, -0.2], brows: [[0.14, -6], [0.14, -6]], mouth: "oh", hair: "up", hat: { x: 0.12, y: -1.18, rot: 15 }, fx: ["boom"] }),
  Calculating: face({ eyes: [0.66, 0.86], gaze: [0.55, -0.85], lid: 2, brows: [[-0.04, 12], [0.1, -8]], mouth: "flat", fx: ["maths"] }),
  Determined: face({ eyes: [0.74, 0.74], pupil: 0.9, lid: 14, brows: [[-0.09, 22], [-0.09, 22]], mouth: "grit" }),
  Dizzy: face({ eyes: [1.05, 0.95], brows: [[0.06, -14], [0.02, 6]], mouth: "wavy", hat: { x: 0.2, y: -0.06, rot: 24 }, fx: ["spiral", "stars"] }),
  Happy: face({ brows: [[0.05, -6], [0.07, -8]], mouth: "grin", gaze: [0.1, 0] }),
};

const relaxed = (x: number, y: number): Pose => ({ hands: [[-x, y, 34], [x, y, 34]], feet: [[-58, 0, 0], [58, 0, 0]] });

const poses = {
  "Anticipation crouch": {
    facing: 58, expression: "Determined",
    pose: { hip: [0, -128, -50], lean: 46, hands: [[-150, 330, -210], [150, 350, -190]], elbows: [[-0.6, 0.6, -1], [0.6, 0.6, -1]], grip: ["fist", "fist"], feet: [[-62, 0, -90], [62, 0, 60]], pitch: [-24, 0], splay: [0, 0], headYaw: -18, headAt: [0, -26, 26], squash: 0.95 },
  },
  "Full-speed sprint": {
    facing: 68, expression: "Determined",
    pose: { hip: [0, 62, 0], lean: 27, hands: [[-60, 545, 320], [80, 430, -190]], elbows: [[-0.2, -1, -0.3], [0.2, 0.3, -1]], grip: ["fist", "fist"], feet: [[-20, 190, -290], [20, 100, 270]], pitch: [-74, 24], splay: [0, 0], headYaw: -26, headAt: [0, -8, 18], hat: { x: -0.86, y: -0.5, rot: -30 }, airborne: true },
  },
  "Zero-g float": {
    facing: 34, expression: "Pure Panic",
    pose: { hip: [0, 95, 0], lean: -12, sway: -16, hands: [[-330, 640, 60], [290, 545, 60]], elbows: [[-0.2, 1, 0], [0.3, -1, 0]], grip: ["open", "open"], feet: [[-210, 225, 40], [170, 60, -80]], pitch: [18, -38], splay: [-55, 25], knees: [[-0.6, 0.8, 1], [0.7, 0.2, 1]], headYaw: -14, headTilt: -14, hat: { x: 0.14, y: 0.02, rot: 14 }, airborne: true },
  },
  "Heavy impact squash": {
    facing: 26, expression: "Dizzy",
    pose: { hip: [0, -198, -30], lean: 24, hands: [[-250, 30, 110], [250, 30, 110]], elbows: [[-1, 0.8, -0.3], [1, 0.8, -0.3]], grip: ["flat", "flat"], feet: [[-160, 0, 20], [160, 0, 20]], knees: [[-1, 0.5, 0.6], [1, 0.5, 0.6]], splay: [-50, 50], headYaw: -14, headTilt: 6, headAt: [0, -34, 10], squash: 0.76 },
  },
} satisfies PoseSet;

export const max: Character = {
  build: { R: 165, hip: 318, neck: 610, shoulder: 94, hipHalf: 38, waist: 70, depth: 56, limbW: 44, arm: 138, leg: 142, shoe: 1.02, hand: 29, headLift: 150 },
  head: {
    face: { brow: MAX_COLOURS.hair, browWidth: 17 },
    back: (h, e) => <Spikes h={h} side="back" fill={MAX_COLOURS.hair} list={e.hair === "up" ? maxUp : [...maxSpikes, ...((e.hat?.y ?? 0) < -0.2 ? maxTop : [])]} />,
    front: (h, e, hat) => (
      <>
        {e.hair === "up" || (hat.y ?? 0) < -0.2 ? <Spikes h={h} side="front" fill={MAX_COLOURS.hair} list={e.hair === "up" ? maxUp : maxTop} /> : null}
        <HairShell h={h} fill={MAX_COLOURS.hair} line={maxLine} />
        <Spikes h={h} side="front" fill={MAX_COLOURS.hair} list={e.hair === "up" ? maxSpikes.slice(4) : maxSpikes} />
      </>
    ),
    hat: (h, _e, hat, side) => (
      <HatGroup h={h} tilt={-9} shift={hat}>
        <Cap h={h} side={side} c={{ colour: MAX_COLOURS.cap, under: MAX_COLOURS.cap, brimAz: 0, brim: 0.62, el: 36, height: 0.7 }} />
      </HatGroup>
    ),
  },
  sleeve: { cover: { to: 0.42, fill: MAX_COLOURS.shirt, w: [56, 64] } },
  trouser: { cover: { to: 0.56, fill: MAX_COLOURS.shorts, w: [70, 84], trim: "#2C343E" } },
  pelvis: MAX_COLOURS.shorts,
  shoe: { upper: "#FFFFFF", sole: "#FFFFFF", toe: MAX_COLOURS.cap, accent: MAX_COLOURS.cap },
  torso: (t) => (
    <Solid d={topShape(t)} fill={MAX_COLOURS.shirt}>
      {facingUs(t) ? <path d={strip(t, [16, 56, 0.74, 0.54])} fill="none" stroke={INK} strokeWidth={5} opacity={0.55} /> : null}
    </Solid>
  ),
  collar: (t) => <Solid d={`M${n(-t.half(1) * 0.55)} ${n(-t.L * 1.05)}Q0 ${n(-t.L * 0.82)} ${n(t.half(1) * 0.55)} ${n(-t.L * 1.05)}Q0 ${n(-t.L * 0.93)} ${n(-t.half(1) * 0.55)} ${n(-t.L * 1.05)}Z`} fill="#2B313D" line={6} rim={0} />,
  expressions,
  stand: { ...relaxed(138, 338), elbows: [[-1, 0, -0.9], [1, 0, -0.9]] },
  poses,
};

export type MaxExpression = keyof typeof expressions;
export const MaxRig = makeRig<MaxExpression, keyof typeof poses>(max);
