import { vec } from "../core";
import { makeRig, topShape, type Character, type Torso } from "./body";
import { Puffs } from "./head";
import { face, facingUs, Flatless, seam, strip } from "./parts";
import { circle, Cluster, INK, P, poly, Solid } from "./shape";

export const GIZMO_COLOURS = { hair: "#F1F3F6", coat: "#F8F9FA", pen: "#22D3EE", tie: "#2E8B57", trousers: "#2B2F3A", shirt: "#D9E2EC" };
const cloud: [number, number, number, number?][] = [];
for (const [el, r, step, out] of [[-14, 0.27, 24, 1.1], [14, 0.34, 26, 1.2], [42, 0.36, 30, 1.24], [68, 0.34, 44, 1.24]] as const)
  for (let az = el > 60 ? 40 : el > 30 ? 52 : 72; az <= 180; az += step) for (const s of az === 180 ? [1] : [1, -1]) cloud.push([az * s, el + 5 * Math.sin(az * s * 0.31 + el), r * (1 + 0.2 * Math.sin(az * s * 1.7 + el * 3)), out + 0.1 * Math.sin(az * s * 2.3 + el)]);

const coatSkirt = (t: Torso) => topShape(t, -0.62, 1.34, 9);
const expressions = {
  Eureka: face({ eyes: [1.1, 1.1], brows: [[0.16, -8], [0.18, -10]], mouth: "grin", fx: ["bulb"], gaze: [0.2, -0.2] }),
  Lecturing: face({ eyes: [0.76, 0.9], brows: [[0.0, 8], [0.12, -10]], mouth: "smile", gaze: [0.3, 0] }),
  "Oops": face({ eyes: [1.05, 1.05], pupil: 0.55, gaze: [-0.8, 0.1], brows: [[0.12, -18], [0.12, -18]], mouth: "grit", fx: ["sweat"] }),
  "Mad inventor": face({ eyes: [0.7, 1.15], pupil: 0.75, lid: 10, brows: [[-0.04, 20], [0.16, -4]], mouth: "grin" }),
};

export const gizmo: Character = {
  build: { R: 150, hip: 292, neck: 556, shoulder: 104, hipHalf: 38, waist: 84, depth: 66, limbW: 40, arm: 132, leg: 128, shoe: 0.96, hand: 27, headLift: 136 },
  head: {
    face: {
      brow: GIZMO_COLOURS.hair, browWidth: 22, glasses: true, eye: 0.98, mouthEl: -42,
      moustache: (h) => {
        const at = (az: number, el: number, r: number, o = 1.06): string => circle(h.p(az, el, o), r * h.R);
        return <Cluster fill={GIZMO_COLOURS.hair} line={8} items={[at(-34, -24, 0.12), at(34, -24, 0.12), at(-24, -20, 0.16), at(24, -20, 0.16), at(-10, -17, 0.17), at(10, -17, 0.17)]} />;
      },
    },
    back: (h) => <Puffs h={h} list={cloud} fill={GIZMO_COLOURS.hair} side="back" />,
    front: (h) => <Puffs h={h} list={cloud} fill={GIZMO_COLOURS.hair} side="front" />,
  },
  sleeve: { cover: { to: 0.9, fill: GIZMO_COLOURS.coat, w: [70, 88], trim: "#E3E7EC" } },
  trouser: { cover: { to: 0.95, fill: GIZMO_COLOURS.trousers, w: [66, 62] } },
  pelvis: GIZMO_COLOURS.trousers,
  shoe: { upper: "#5B3A29", sole: "#2A1B14" },
  torso: (t) => {
    const flap = facingUs(t);
    return (
      <Solid d={coatSkirt(t)} fill={GIZMO_COLOURS.coat} shade={0.2}>
        {flap ? (
          <>
            <path d={`${poly([t.at(-34, 1.1), t.at(-11, 0.3), t.at(-26, -0.7, 1.2), t.at(26, -0.7, 1.2), t.at(11, 0.3), t.at(34, 1.1)])}Z`} fill={GIZMO_COLOURS.trousers} stroke={INK} strokeWidth={7} />
            <path d={`${poly([t.at(-34, 1.1), t.at(-11, 0.3), t.at(-10, 0), t.at(10, 0), t.at(11, 0.3), t.at(34, 1.1)])}Z`} fill={GIZMO_COLOURS.shirt} />
            <path d={`${poly([t.at(-6, 0.92), t.at(-9, 0.34), t.at(0, 0.18), t.at(9, 0.34), t.at(6, 0.92)])}Z`} fill={GIZMO_COLOURS.tie} stroke={INK} strokeWidth={5} />
            <path d={`${poly([t.at(-34, 1.1), t.at(-11, 0.3), t.at(-50, 0.62), t.at(-38, 0.72), t.at(-62, 0.8)])}M${poly([t.at(34, 1.1), t.at(11, 0.3), t.at(50, 0.62), t.at(38, 0.72), t.at(62, 0.8)]).slice(1)}`} fill={GIZMO_COLOURS.coat} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </>
        ) : <path d={seam(t, 180, -0.6, 0.1, 1)} stroke={INK} strokeWidth={6} opacity={0.5} fill="none" />}
        {[[-62, -28], [28, 62]].map(([a, b2]) => (t.at((a + b2) / 2, 0).z > 0 ? <path key={a} d={strip(t, [a, b2, -0.08, -0.36], 1.14)} fill={GIZMO_COLOURS.coat} stroke={INK} strokeWidth={5} /> : null))}
        {t.at(-50, 0.5).z > 0 ? (
          <Flatless>
            <path d={strip(t, [-76, -40, 0.56, 0.32])} fill={GIZMO_COLOURS.coat} stroke={INK} strokeWidth={5} />
            <g transform={`translate(${P(t.at(-54, 0.6))}) rotate(-6)`}>
              <rect x={-20} y={-44} width={40} height={66} rx={20} fill={GIZMO_COLOURS.pen} opacity={0.8} filter="url(#cast-glow)" />
              <rect x={-7} y={-40} width={14} height={50} rx={6} fill={GIZMO_COLOURS.pen} stroke={INK} strokeWidth={5} />
            </g>
          </Flatless>
        ) : null}
      </Solid>
    );
  },
  prop: (hands, _yaw, layer) => layer === "over" ? null : (
    <g transform={`translate(${P(hands[1])}) rotate(10)`}>
      <path d="M0 -50C-30 -110 40 -130 6 -196" stroke={INK} strokeWidth={13} fill="none" />
      <Flatless><circle cx={6} cy={-206} r={52} fill={GIZMO_COLOURS.pen} opacity={0.55} filter="url(#cast-glow)" /></Flatless>
      <Solid d={circle(vec(6, -206), 21)} fill={GIZMO_COLOURS.pen} line={7} />
      <Solid d="M-46 -66H46Q56 -66 56 -56V44Q56 54 46 54H-46Q-56 54 -56 44V-56Q-56 -66 -46 -66Z" fill="#8D99AE" line={8} />
      <Solid d={circle(vec(-20, -32), 19)} fill="#F4A261" line={6} />
      <path d="M12 -44H42M12 -28H42M12 -12H32" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  expressions,
  stand: { hip: [0, 0, 0], lean: 5, hands: [[-190, 330, 60], [215, 470, 90]], elbows: [[-1, 0, -0.5], [1, -1, 0]], grip: ["relaxed", "fist"], feet: [[-52, 0, 0], [52, 0, 0]] },
};

export type GizmoExpression = keyof typeof expressions;
export const GizmoRig = makeRig<GizmoExpression, never>(gizmo);
