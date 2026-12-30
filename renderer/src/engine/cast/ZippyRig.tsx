import { add, n, vec } from "../core";
import { makeRig, topShape, type Character } from "./body";
import { Cap, HairShell, HatGroup, Spikes } from "./head";
import { face, facingUs, Flatless, mix, seam } from "./parts";
import { circle, INK, P, poly, Solid } from "./shape";

export const ZIPPY_COLOURS = { cap: "#80ED99", hoodie: "#7209B7", dark: "#560A8A", phones: "#FF9F1C", hair: "#1F1A17", trousers: "#39414F" };
const expressions = {
  "Do it do it": face({ eyes: [1.14, 1.14], pupil: 1.12, brows: [[0.14, -6], [0.14, -6]], mouth: "grin", gaze: [0.2, 0] }),
  "Sneaky": face({ eyes: [0.58, 0.58], gaze: [0.7, 0], lid: 10, brows: [[-0.04, 16], [0.08, 2]], mouth: "smirk" }),
  "Whoops": face({ eyes: [1.05, 1.05], pupil: 0.6, gaze: [-0.7, 0], brows: [[0.12, -18], [0.12, -18]], mouth: "wavy", fx: ["sweat"] }),
  "Nyah": face({ eyes: [0.2, 1.05], brows: [[-0.04, 4], [0.12, -8]], mouth: "tongue" }),
};

export const zippy: Character = {
  build: { R: 142, hip: 196, neck: 380, shoulder: 78, hipHalf: 34, waist: 76, depth: 56, limbW: 34, arm: 98, leg: 81, shoe: 0.96, hand: 24, headLift: 134 },
  head: {
    face: { brow: ZIPPY_COLOURS.hair, browWidth: 14, eye: 1.16 },
    back: (h) => <Spikes h={h} side="back" fill={ZIPPY_COLOURS.hair} list={[{ az: 180, el: 4, w: 15, tip: [180, -20, 1.24] }, { az: 135, el: 4, w: 15, tip: [130, -20, 1.24] }, { az: -135, el: 4, w: 15, tip: [-130, -20, 1.24] }]} />,
    front: (h) => (
      <>
        <HairShell h={h} fill={ZIPPY_COLOURS.hair} line={mix([[0, 40], [52, 34], [80, 2], [110, -10], [180, -16]])} />
        <Spikes h={h} side="front" fill={ZIPPY_COLOURS.hair} list={[{ az: -26, el: 42, w: 14, tip: [-2, 18, 1.18] }, { az: 8, el: 44, w: 14, tip: [30, 22, 1.24] }, { az: 180, el: 0, w: 16, tip: [180, -36, 1.16] }, { az: 140, el: 0, w: 14, tip: [138, -30, 1.16] }, { az: -140, el: 0, w: 14, tip: [-138, -30, 1.16] }]} />
      </>
    ),
    hat: (h, _e, hat, side) => <HatGroup h={h} tilt={6} shift={hat}><Cap h={h} side={side} c={{ colour: ZIPPY_COLOURS.cap, under: "#57CC74", brimAz: 180, brim: 0.56, el: 38, height: 0.68 }} /></HatGroup>,
  },
  sleeve: { cover: { to: 0.9, fill: ZIPPY_COLOURS.hoodie, w: [62, 60], trim: ZIPPY_COLOURS.dark } },
  trouser: { cover: { to: 0.8, fill: ZIPPY_COLOURS.trousers, w: [66, 56], trim: "#4B5567" } },
  pelvis: ZIPPY_COLOURS.trousers,
  shoe: { upper: "#FFFFFF", sole: ZIPPY_COLOURS.cap, bolt: "#FFC300", high: false },
  torso: (t) => (
    <Solid d={topShape(t, -0.2, 1.06, 6)} fill={ZIPPY_COLOURS.hoodie}>
      {facingUs(t) ? (
        <>
          <path d={`${poly([t.at(-34, 0.4), t.at(-56, 0.02), t.at(56, 0.02), t.at(34, 0.4)])}Z`} fill={ZIPPY_COLOURS.dark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`${seam(t, -16, 0.95, 0.5)}${seam(t, 16, 0.95, 0.56)}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      ) : null}
      <path d={`M${n(-t.half(0) - 20)} ${n(t.L * 0.1)}Q0 ${n(t.L * 0.2)} ${n(t.half(0) + 20)} ${n(t.L * 0.1)}`} stroke={ZIPPY_COLOURS.dark} strokeWidth={24} fill="none" />
    </Solid>
  ),
  collar: (t) => {
    const [l, r] = [t.at(-62, 0.74, 1.22), t.at(62, 0.74, 1.22)];
    return (
      <>
        <Solid d={`M${n(-t.half(1) * 1.02)} ${n(-t.L * 0.92)}Q0 ${n(-t.L * 0.62)} ${n(t.half(1) * 1.02)} ${n(-t.L * 0.92)}Q${n(t.half(1) * 0.9)} ${n(-t.L * 1.22)} 0 ${n(-t.L * 1.24)}Q${n(-t.half(1) * 0.9)} ${n(-t.L * 1.22)} ${n(-t.half(1) * 1.02)} ${n(-t.L * 0.92)}Z`} fill={ZIPPY_COLOURS.dark} />
        {[l, r].filter((q) => q.z > -30).map((q, i) => (
          <g key={i} transform={`translate(${P(q)}) rotate(${n(q.x < 0 ? 14 : -14)})`}>
            <Solid d="M-32 -40Q0 -56 32 -40V40Q0 56 -32 40Z" fill={ZIPPY_COLOURS.phones} line={8} />
            <Solid d={circle(vec(0, 0), 18)} fill={INK} line={0} shade={0} />
          </g>
        ))}
      </>
    );
  },
  prop: (hands, _yaw, layer) => layer === "over" ? null : (
    <g transform={`translate(${P(add(hands[1], vec(88, -34)))}) rotate(8)`}>
      <Solid d="M-60 -4H60Q72 -4 72 8V56Q72 68 60 68H-60Q-72 68 -72 56V8Q-72 -4 -60 -4Z" fill="#FFC300" />
      <Solid d="M-46 -4V-20Q-46 -52 0 -52Q46 -52 46 -20V-4Z" fill="#E5383B" />
      <Flatless><text textAnchor="middle" y={51} fontSize={46} fontWeight={800} fill={INK} fontFamily={`"Baloo 2 Variable"`}>100x</text></Flatless>
    </g>
  ),
  expressions,
  stand: { sway: -3, hands: [[-212, 412, 40], [165, 292, 90]], elbows: [[-0.6, -1, 0], [1, -0.7, 0]], grip: ["open", "fist"], feet: [[-64, 0, 0], [56, 0, 0]], headTilt: -5 },
};

export type ZippyExpression = keyof typeof expressions;
export const ZippyRig = makeRig<ZippyExpression, never>(zippy);
