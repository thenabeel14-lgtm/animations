import { n } from "../core";
import { makeRig, topShape, type Character } from "./body";
import { Beanie, HairShell, HatGroup } from "./head";
import { face, facingUs, Flatless, mix } from "./parts";
import { INK, P, Solid } from "./shape";

export const TANK_COLOURS = { beanie: "#F77F00", light: "#F3EFE6", stripe: "#4A6FA5", band: "#F77F00", trousers: "#3D3A36", boot: "#6B4A32" };
const expressions = {
  Deadpan: face({ eyes: [0.62, 0.62], lid: 0, brows: [[0, 0], [0, 0]], mouth: "flat" }),
  "Mild concern": face({ eyes: [0.76, 0.76], brows: [[0.05, -4], [0.14, -14]], gaze: [-0.4, 0.2], mouth: "flat", fx: [] }),
  "Gentle smile": face({ eyes: [0.85, 0.85], brows: [[0.06, -9], [0.06, -9]], mouth: "smile" }),
  "Brace": face({ eyes: [0.6, 0.6], lid: 14, brows: [[-0.08, 20], [-0.08, 20]], mouth: "grit" }),
};

export const tank: Character = {
  build: { R: 138, hip: 408, neck: 838, shoulder: 268, hipHalf: 78, waist: 150, depth: 128, limbW: 60, arm: 226, leg: 176, shoe: 1.5, hand: 47, headLift: 104 },
  head: {
    face: { brow: "#4A2F1B", browWidth: 21, eye: 0.84 },
    front: (h) => <HairShell h={h} fill="#4A2F1B" line={mix([[0, 58], [60, 54], [84, 8], [110, -6], [180, -12]])} grow={1.03} />,
    hat: (h, _e, hat, side) => side === "back" ? null : <HatGroup h={h} tilt={5} shift={hat}><Beanie h={h} colour={TANK_COLOURS.beanie} dark="#D96C00" /></HatGroup>,
  },
  sleeve: { band: { at: 0.9, fill: TANK_COLOURS.band } },
  trouser: { cover: { to: 0.9, fill: TANK_COLOURS.trousers, w: [108, 92] } },
  pelvis: TANK_COLOURS.trousers,
  shoe: { upper: TANK_COLOURS.boot, sole: "#2B211A", high: true },
  torso: (t) => (
    <Solid d={topShape(t)} fill={TANK_COLOURS.light} shade={0.34}>
      {[0.06, 0.26, 0.46, 0.66, 0.86].map((u) => <path key={u} d={`M${n(-t.half(u) - 20)} ${n(-u * t.L)}Q0 ${n(-u * t.L + 30)} ${n(t.half(u) + 20)} ${n(-u * t.L)}`} stroke={TANK_COLOURS.stripe} strokeWidth={t.L * 0.095} fill="none" />)}
      {facingUs(t) ? <path d={`M${n(t.at(-52, 0.62).x)} ${n(-t.L * 0.62)}Q${n(t.at(-20, 0.6).x)} ${n(-t.L * 0.53)} ${n(t.at(0, 0.6).x)} ${n(-t.L * 0.6)}Q${n(t.at(20, 0.6).x)} ${n(-t.L * 0.53)} ${n(t.at(52, 0.62).x)} ${n(-t.L * 0.62)}`} stroke={INK} strokeWidth={6} fill="none" opacity={0.45} /> : null}
      {[-1, 1].map((s) => <path key={s} d={`M${n(s * t.half(1) * 1.2)} ${n(-t.L * 1.08)}H${n(s * t.half(1) * 0.58)}Q${n(s * t.half(1) * 0.5)} ${n(-t.L * 0.7)} ${n(s * t.half(1) * 1.2)} ${n(-t.L * 0.62)}Z`} fill={INK} />)}
    </Solid>
  ),
  prop: (hands, _yaw, layer) => layer === "over" ? null : (
    <g transform={`translate(${P(hands[1])})`}>
      <path d="M-50 100C-86 -26 86 -26 50 100" stroke={INK} strokeWidth={40} fill="none" />
      <path d="M-50 100C-86 -26 86 -26 50 100" stroke="#59606E" strokeWidth={24} fill="none" />
      <Solid d="M-62 78Q0 56 62 78Q124 124 96 206Q86 224 60 224H-60Q-86 224 -96 206Q-124 124 -62 78Z" fill="#59606E" shade={0.4} />
      <Flatless><text textAnchor="middle" y={176} fontSize={68} fontWeight={800} fill="#fff" fontFamily={`"Baloo 2 Variable"`}>50 kg</text></Flatless>
    </g>
  ),
  expressions,
  stand: { hands: [[-318, 436, 60], [318, 436, 60]], elbows: [[-1, 0, -0.4], [1, 0, -0.4]], grip: ["fist", "fist"], feet: [[-112, 0, 0], [112, 0, 0]] },
};

export type TankExpression = keyof typeof expressions;
export const TankRig = makeRig<TankExpression, never>(tank);
