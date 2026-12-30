import { add, n, vec } from "../core";
import { makeRig, topShape, type Character } from "./body";
import { HairShell, HatGroup, PeakedCap } from "./head";
import { face, facingUs, Flatless, mix, seam, strip } from "./parts";
import { circle, Cluster, INK, P, Solid, spline, tube } from "./shape";

export const BOLT_COLOURS = { navy: "#1D3557", gold: "#FFD166", hair: "#3B2A20", belt: "#0F1115" };
const expressions = {
  Suspicious: face({ eyes: [0.55, 0.78], gaze: [0.6, 0], lid: 8, brows: [[-0.05, 14], [0.12, -4]], mouth: "flat" }),
  "You're nicked": face({ eyes: [0.72, 0.72], lid: 16, brows: [[-0.08, 24], [-0.08, 24]], mouth: "frown" }),
  "Losing it": face({ eyes: [1.1, 1.1], pupil: 0.5, brows: [[-0.02, 28], [-0.02, 28]], mouth: "grit", fx: ["steam"] }),
  "Caught in it": face({ eyes: [1.02, 0.92], brows: [[0.06, -14], [0.02, 6]], mouth: "wavy", hat: { x: 0.12, y: -0.06, rot: 17 }, fx: ["spiral", "stars"] }),
};

export const bolt: Character = {
  build: { R: 128, hip: 534, neck: 902, shoulder: 112, hipHalf: 40, waist: 82, depth: 64, limbW: 42, arm: 186, leg: 248, shoe: 1.02, hand: 28, headLift: 116 },
  head: {
    face: {
      brow: BOLT_COLOURS.hair, browWidth: 24, eye: 0.92, mouthEl: -47,
      moustache: (h) => {
        const half = (s: 1 | -1) => {
          const pts = spline(h.p(0, -16, 1.08), h.p(24 * s, -33, 1.12), h.p(54 * s, -34, 1.2), h.p(66 * s, 4, 1.34));
          return tube(pts, (t) => h.R * (0.15 + 0.17 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.8)) * (1 - 0.72 * t));
        };
        return <Cluster fill={BOLT_COLOURS.hair} line={8} items={h.yaw > 60 ? [half(1)] : h.yaw < -60 ? [half(-1)] : [half(-1), half(1)]} />;
      },
    },
    front: (h) => <HairShell h={h} fill={BOLT_COLOURS.hair} line={mix([[0, 44], [60, 40], [84, 2], [110, -12], [180, -18]])} grow={1.03} />,
    hat: (h, _e, hat, side) => side === "back" ? null : <HatGroup h={h} shift={hat}><PeakedCap h={h} colour={BOLT_COLOURS.navy} gold={BOLT_COLOURS.gold} /></HatGroup>,
  },
  sleeve: { cover: { to: 0.92, fill: BOLT_COLOURS.navy, w: [62, 58], trim: BOLT_COLOURS.gold } },
  trouser: { cover: { to: 0.95, fill: BOLT_COLOURS.navy, w: [68, 56] } },
  pelvis: BOLT_COLOURS.navy,
  shoe: { upper: "#0F1115", sole: "#2A2D35" },
  torso: (t) => (
    <Solid d={topShape(t, -0.12, 1.12)} fill={BOLT_COLOURS.navy}>
      <path d={`M${n(-t.half(0) - 30)} ${n(-t.L * 0.09)}Q0 ${n(-t.L * 0.05)} ${n(t.half(0) + 30)} ${n(-t.L * 0.09)}`} stroke={BOLT_COLOURS.belt} strokeWidth={34} fill="none" />
      {facingUs(t) ? (
        <Flatless>
          <path d={seam(t, 0, 0.13, 1)} stroke={INK} strokeWidth={6} fill="none" />
          {[0.28, 0.46, 0.64, 0.82].map((u) => { const q = t.at(10, u); return <circle key={u} cx={n(q.x)} cy={n(q.y)} r={9} fill={BOLT_COLOURS.gold} stroke={INK} strokeWidth={4} />; })}
          <path d={strip(t, [-13, 13, 0.135, 0.02])} fill={BOLT_COLOURS.gold} stroke={INK} strokeWidth={5} />
          {t.at(-48, 0.6).z > 0 ? <path d={strip(t, [-64, -30, 0.7, 0.52])} fill={BOLT_COLOURS.navy} stroke={INK} strokeWidth={6} /> : null}
          {t.at(46, 0.7).z > 0 ? <g transform={`translate(${P(t.at(48, 0.7))}) scale(${n(Math.max(0.5, t.at(48, 0.7).z / t.b.depth))} 1)`}><path d="M0 -34L10 -12L32 -14L20 4L26 26L0 18L-26 26L-20 4L-32 -14L-10 -12Z" fill={BOLT_COLOURS.gold} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g> : null}
        </Flatless>
      ) : null}
    </Solid>
  ),
  collar: (t) => {
    const w = t.at(0, 0.62, 1.1);
    return (
      <>
        {[-1, 1].map((s) => <Solid key={s} d={`M${n(s * t.half(1) * 0.52)} ${n(-t.L * 0.985)}L${n(s * t.half(1) * 1.04)} ${n(-t.L * 0.915)}l0 -20L${n(s * t.half(1) * 0.52)} ${n(-t.L * 1.04)}Z`} fill={BOLT_COLOURS.gold} line={6} shade={0.1} />)}
        {facingUs(t) ? (
          <g>
            <Flatless><path d={`M${n(-t.half(1) * 0.4)} ${n(-t.L)}Q${n(w.x - 30)} ${n(w.y - 40)} ${n(w.x - 6)} ${n(w.y)}Q${n(w.x + 30)} ${n(w.y - 50)} ${n(t.half(1) * 0.4)} ${n(-t.L)}`} stroke="#E63946" strokeWidth={7} fill="none" /></Flatless>
            <Solid d={`M${n(w.x - 34)} ${n(w.y - 6)}h52v14a22 22 0 1 1 -40 8h-12Z`} fill="#DDE2EA" line={6} />
          </g>
        ) : null}
      </>
    );
  },
  prop: (hands, _yaw, layer) => layer === "over" ? null : (
    <g transform={`translate(${P(add(hands[1], vec(34, -62)))}) rotate(8)`}>
      <Solid d="M-54 -78H54V74H-54Z" fill="#fff" />
      <Solid d="M-60 -92H60V-58H-60Z" fill={BOLT_COLOURS.gold} line={7} />
      <Flatless>
        <text textAnchor="middle" y={-20} fontSize={32} fontWeight={800} fill="#C1121F" fontFamily={`"Baloo 2 Variable"`}>TICKET</text>
        <path d="M-38 4H38M-38 24H38M-38 44H12" stroke={INK} strokeWidth={6} opacity={0.6} />
      </Flatless>
    </g>
  ),
  expressions,
  stand: { hands: [[-128, 560, -10], [214, 668, 90]], elbows: [[-0.8, 0, -1], [0.5, -1, -0.2]], grip: ["fist", "fist"], feet: [[-42, 0, 0], [42, 0, 0]] },
};

export type BoltExpression = keyof typeof expressions;
export const BoltRig = makeRig<BoltExpression, never>(bolt);
