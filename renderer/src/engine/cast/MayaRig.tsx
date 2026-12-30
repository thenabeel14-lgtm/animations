import { add, n, vec, type Vec } from "../core";
import { makeRig, topShape, type Character } from "./body";
import { HairShell, Spikes, type Head } from "./head";
import { face, facingUs, Flatless, mix, RAD } from "./parts";
import { INK, P, poly, Solid, spline, tube } from "./shape";

export const MAYA_COLOURS = { hair: "#241B2F", band: "#FFB703", jacket: "#0096C7", top: "#FFFFFF", jogger: "#2A2F3A" };
const ponytail = (h: Head) => {
  const pts = spline(h.p(165, 50, 1.0), h.p(140, 56, 2.0), h.p(118, 14, 1.95), h.p(122, -56, 1.66));
  return <><Solid d={tube(pts, (t) => h.R * (0.2 + 0.36 * Math.sin(Math.min(1, t * 1.25) * 2.6)) * (1 - 0.55 * t * t))} fill={MAYA_COLOURS.hair} rim={0.35} />
    <Solid d={tube(pts.slice(4, 9), () => h.R * 0.36)} fill={MAYA_COLOURS.band} line={7} /></>;
};
const tailInFront = (h: Head) => h.p(130, 20).z > 0;
const Band = ({ h }: { h: Head }) => {
  const pts: Vec[] = [];
  for (let f = -84; f <= 84; f += 4) {
    const [x, y, z] = [Math.sin(f * RAD), Math.cos(f * RAD) * Math.cos(20 * RAD), Math.cos(f * RAD) * Math.sin(20 * RAD)];
    const q = h.p(Math.atan2(x, z) / RAD, Math.asin(y) / RAD, 1.075);
    if (q.z > -0.42 * h.R) pts.push(q);
  }
  return pts.length > 3 ? <Solid d={tube(pts, () => h.R * 0.17)} fill={MAYA_COLOURS.band} line={8} shade={0.12} /> : null;
};
const expressions = {
  "Told you so": face({ eyes: [0.6, 0.6], gaze: [0.6, 0], lid: 0, brows: [[-0.02, 6], [0.14, -14]], mouth: "smirk" }),
  "Spots the flaw": face({ eyes: [0.72, 1.05], pupil: 0.85, gaze: [0.5, 0.15], lid: 10, brows: [[-0.05, 16], [0.12, -6]], mouth: "flat" }),
  "Max, no!": face({ eyes: [1.16, 1.16], pupil: 0.6, brows: [[0.12, -16], [0.12, -16]], mouth: "scream" }),
  "Nailed it": face({ brows: [[0.07, -8], [0.07, -8]], mouth: "grin" }),
};

export const maya: Character = {
  build: { R: 152, hip: 338, neck: 606, shoulder: 84, hipHalf: 38, waist: 62, depth: 48, limbW: 38, arm: 132, leg: 151, shoe: 0.94, hand: 26, headLift: 138 },
  head: {
    face: { brow: MAYA_COLOURS.hair, browWidth: 13, lashes: true, eye: 1.06 },
    back: (h) => (tailInFront(h) ? null : ponytail(h)),
    front: (h) => (
      <>
        <HairShell h={h} fill={MAYA_COLOURS.hair} line={mix([[0, 44], [30, 38], [62, 16], [84, -4], [112, -16], [180, -22]])} />
        <Spikes h={h} side="front" fill={MAYA_COLOURS.hair} list={[{ az: -6, el: 50, w: 17, tip: [-46, 15, 1.09] }, { az: 28, el: 44, w: 13, tip: [52, 14, 1.09] }, { az: -74, el: 14, w: 9, tip: [-72, -30, 1.1] }, { az: 74, el: 14, w: 9, tip: [72, -30, 1.1] }]} />
        <Band h={h} />
        {tailInFront(h) ? ponytail(h) : null}
      </>
    ),
  },
  sleeve: { cover: { to: 0.88, fill: MAYA_COLOURS.jacket, w: [58, 56], trim: "#0077A3" } },
  trouser: { cover: { to: 0.88, fill: MAYA_COLOURS.jogger, w: [66, 50], trim: "#3A4150" } },
  pelvis: MAYA_COLOURS.jogger,
  shoe: { upper: "#FFFFFF", sole: "#FFFFFF", accent: MAYA_COLOURS.jacket, high: true },
  torso: (t) => (
    <>
      <Solid d={topShape(t, 0.02)} fill={MAYA_COLOURS.top} />
      <Solid d={topShape(t, 0.3, 1.04, 6).replace(/L([-\d.]+) ([-\d.]+)(?=L)/g, (m, _x, y) => (Number(y) > -0.3 * t.L ? "" : m))} fill={MAYA_COLOURS.jacket}>
        {facingUs(t) ? (
          <path d={`${poly([t.at(-30, 1.1), t.at(-20, 0.6), t.at(-26, 0.2, 1.1), t.at(26, 0.2, 1.1), t.at(20, 0.6), t.at(30, 1.1)])}Z`} fill={MAYA_COLOURS.top} stroke={INK} strokeWidth={7} />
        ) : null}
      </Solid>
    </>
  ),
  collar: (t) => <Solid d={`M${n(-t.half(1) * 0.72)} ${n(-t.L * 0.98)}Q0 ${n(-t.L * 0.8)} ${n(t.half(1) * 0.72)} ${n(-t.L * 0.98)}L${n(t.half(1) * 0.56)} ${n(-t.L * 1.12)}Q0 ${n(-t.L * 0.98)} ${n(-t.half(1) * 0.56)} ${n(-t.L * 1.12)}Z`} fill="#0077A3" line={7} />,
  prop: (hands, _yaw, layer) => layer === "over" ? null : (
    <g transform={`translate(${P(add(hands[1], vec(34, -62)))}) rotate(-9)`}>
      <Solid d="M-86 -68H86Q98 -68 98 -56V56Q98 68 86 68H-86Q-98 68 -98 56V-56Q-98 -68 -86 -68Z" fill="#2B2F3A" line={8} />
      <Flatless>
        <rect x={-84} y={-55} width={168} height={110} rx={6} fill="#0B2733" />
        <path d="M-70 34Q-34 -52 0 -20T68 -34" stroke={MAYA_COLOURS.band} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M-70 40H70M-70 -42V40" stroke="#7FD6EE" strokeWidth={4} />
        <text x={-60} y={-26} fontSize={30} fontWeight={700} fill="#7FD6EE" fontFamily={`"Baloo 2 Variable"`}>v(t)</text>
      </Flatless>
    </g>
  ),
  expressions,
  stand: { sway: 2, hands: [[-128, 336, 10], [158, 452, 120]], elbows: [[-1.4, 0, -0.2], [1, -0.9, -0.2]], grip: ["fist", "fist"], feet: [[-62, 0, 0], [50, 0, 0]], headTilt: 3 },
};

export type MayaExpression = keyof typeof expressions;
export const MayaRig = makeRig<MayaExpression, never>(maya);
