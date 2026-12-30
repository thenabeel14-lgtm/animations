import type { ReactNode } from "react";
import { n, vec, type Rect, type Vec } from "../../engine/core";
import { CAST, overshoot, smooth } from "../../engine/cast";
import { THEME } from "../../engine/theme";
import { ROUND } from "../ep01_demo30s/props";

export const LINE = "#1A1D24";
const BAY = 2600;
const TOP = -4700;
const L = { stroke: LINE, strokeWidth: 12, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

const Lamp = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x} ${TOP}V-2620`} stroke="#8d897b" strokeWidth={16} />
    <ellipse cx={x} cy={-2300} rx={420} ry={300} fill="url(#hall-glow)" />
    <path d={`M${x - 210} -2420Q${x - 180} -2640 ${x} -2640T${x + 210} -2420Z`} fill="#6f6c60" /><path d={`M${x - 150} -2470Q${x - 120} -2590 ${x - 20} -2606`} fill="none" stroke="#ffffff" strokeWidth={13} opacity={0.5} strokeLinecap="round" />
    <ellipse cx={x} cy={-2420} rx={190} ry={36} fill="#ffffff" />
  </g>
);

/** Long hall with tall windows. The sky and skyline layers of the stage show through the glass, only the bays on screen are drawn. */
export const Hall = ({ from, to, skip }: { from: number; to: number; skip: readonly number[] }) => {
  const bays = range(Math.floor(from / BAY) - 1, Math.ceil(to / BAY) + 1);
  const [a, b] = [bays[0] * BAY, (bays[bays.length - 1] + 1) * BAY];
  const hole = (x: number) => `M${x + 760} -960V-2700A540 540 0 0 1 ${x + 1840} -2700V-960Z`;
  return (
    <g>
      <defs>
        <linearGradient id="hall-wall" gradientUnits="userSpaceOnUse" x1="0" y1={TOP} x2="0" y2="0"><stop offset="0" stopColor="#bdb9ac" /><stop offset="0.45" stopColor="#e3dfd2" /><stop offset="1" stopColor="#efebdf" /></linearGradient>
        <linearGradient id="hall-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cdc8b9" /><stop offset="1" stopColor="#b9b4a4" /></linearGradient>
        <linearGradient id="hall-shaft" gradientUnits="userSpaceOnUse" x1="0" y1="-2700" x2="0" y2="0"><stop offset="0" stopColor="#ffffff" stopOpacity="0.5" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
        <radialGradient id="hall-glow"><stop offset="0" stopColor="#ffffff" stopOpacity="0.85" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
      </defs>
      <path fillRule="evenodd" fill="url(#hall-wall)" d={`M${a} ${TOP}H${b}V10H${a}Z${bays.map((i) => hole(i * BAY)).join("")}`} />
      <rect x={a} y={TOP - 6000} width={b - a} height={6100} fill="#a19d90" /><rect x={a} y={TOP + 60} width={b - a} height={70} fill="#cfcabc" />
      {bays.map((i) => {
        const x = i * BAY;
        return (
          <g key={i}>
            <path d={hole(x)} fill="none" stroke="#a9a598" strokeWidth={44} /><path d={`M${x + 1300} -3240V-960M${x + 760} -1900h1080M${x + 760} -2700h1080`} stroke="#a9a598" strokeWidth={22} />
            <path d={`M${x + 782} -980V-2700A518 518 0 0 1 ${x + 1000} -3110`} fill="none" stroke="#ffffff" strokeWidth={10} opacity={0.7} />
            <rect x={x + 690} y={-960} width={1220} height={56} rx={12} fill="#98937f" />
            <path d={`M${x + 760} -2700H${x + 1840}L${x + 2500} 0H${x + 1420}Z`} fill="url(#hall-shaft)" opacity={0.55} />
            <rect x={x + 60} y={TOP + 130} width={300} height={4570} fill="#d6d1c2" /><path d={`M${x + 72} ${TOP + 130}V-10`} stroke="#ffffff" strokeWidth={14} opacity={0.75} /><rect x={x + 10} y={-130} width={400} height={140} rx={12} fill="#a8a392" />
            {skip.includes(i) ? null : <g><rect x={x + 760} y={-700} width={1080} height={570} rx={16} fill="url(#hall-panel)" /><path d={`M${x + 776} -146V-684H${x + 1824}`} fill="none" stroke="#ffffff" strokeWidth={9} opacity={0.65} /></g>}
            <Lamp x={x + 2230} />
          </g>
        );
      })}
      <rect x={a} y={-96} width={b - a} height={100} fill="#8f8a78" /><path d={`M${a} -92H${b}`} stroke="#ffffff" strokeWidth={8} opacity={0.5} />
    </g>
  );
};
/** The bay a world x belongs to, so a prop can clear its panel. */
export const bayOf = (x: number) => Math.floor(x / BAY);

/** The room behind glass: plain sky, so the window light stays quiet. */
export const hallSky = (view: Rect): ReactNode => (
  <>
    <defs><linearGradient id="hall-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0.2" stopColor="#d7ddd8" /><stop offset="0.7" stopColor={THEME.paper} /></linearGradient></defs>
    <rect {...view} fill="url(#hall-sky)" />
  </>
);

export const Door = ({ x, rattle }: { x: number; rattle: number }) => (
  <g transform={`translate(${n(x)} 0)`} {...L}>
    <defs><linearGradient id="door-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3f0e6" /><stop offset="1" stopColor="#c3beae" /></linearGradient></defs>
    <rect x={-520} y={-1690} width={1040} height={1700} rx={14} fill="#a8a392" /><rect x={-440} y={-1620} width={880} height={1630} fill="url(#door-fill)" />
    <rect x={-340} y={-1510} width={680} height={560} rx={12} fill="#e6e2d5" /><rect x={-340} y={-830} width={680} height={650} rx={12} fill="#e6e2d5" />
    <path d="M-424 -10V-1604H420" fill="none" stroke="#ffffff" strokeWidth={9} opacity={0.75} />
    <g transform={`translate(330 -700) rotate(${n(rattle)})`}><path d="M0 0H-170" strokeWidth={62} /><path d="M0 0H-170" stroke={THEME.paper} strokeWidth={38} /><circle r={42} fill={THEME.paper} /></g>
    <rect x={-230} y={-1340} width={460} height={210} rx={26} fill={THEME.ink} /><text y={-1182} textAnchor="middle" stroke="none" fontFamily={ROUND} fontWeight={800} fontSize={150} fill={THEME.paper}>DOOR</text>
  </g>
);

export const TRACK_Y = -560;
export const knobX = (at: number) => 10 + 230 * at;
const Knob = () => (<><circle r={66} fill={THEME.accentB} /><path d="M-36 -22Q-22 -46 8 -46" fill="none" stroke="#ffffff" strokeWidth={13} opacity={0.8} /></>);
export const LooseKnob = ({ at, angle = 0 }: { at: Vec; angle?: number }) => (
  <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(angle)})`} {...L}><path d="M-13 0V104L-2 84L12 112V0Z" fill="#8d908a" strokeWidth={9} /><Knob /></g>
);
/** Gizmo's box. `at` 0 is ON, 1 is OFF. OFF is on the far side from zippy, so he never covers it. */
export const FrictionMachine = ({ x, at, snapped, frame }: { x: number; at: number; snapped: boolean; frame: number }) => (
  <g transform={`translate(${n(x)} 0)`} {...L}>
    <defs>
      <linearGradient id="fm-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfd1cc" /><stop offset="1" stopColor="#83867f" /></linearGradient>
    </defs>
    <path d="M-300 -1000V-1090M300 -1000V-1090" strokeWidth={24} /><rect x={-440} y={-1290} width={880} height={220} rx={34} fill={THEME.paper} strokeWidth={15} /><text y={-1122} textAnchor="middle" stroke="none" fontFamily={ROUND} fontWeight={800} fontSize={172} fill={THEME.ink}>FRICTION</text>
    <rect x={-470} y={-1020} width={940} height={1020} rx={56} fill="url(#fm-body)" strokeWidth={15} />
    <path d="M-440 -60V-950Q-436 -988 -396 -990H400" fill="none" stroke="#ffffff" strokeWidth={13} opacity={0.65} />
    <circle cx={290} cy={-850} r={62} fill={at < 0.99 ? "#ffffff" : THEME.accentB} /><path d="M252 -868Q262 -896 294 -898" fill="none" stroke="#ffffff" strokeWidth={11} opacity={0.9} />
    <g stroke="none" fontFamily={ROUND} fontWeight={800} fontSize={118}><text x={10} y={-420} textAnchor="middle" fill={THEME.ink}>ON</text><text x={270} y={-420} textAnchor="middle" fill={at > 0.99 ? THEME.accentB : THEME.ink}>OFF</text></g>
    <rect x={-90} y={TRACK_Y - 26} width={430} height={52} rx={26} fill="#3b3b45" />
    {snapped ? <path d={`M${knobX(1) - 14} ${TRACK_Y + 8}V${TRACK_Y - 34}L${knobX(1) - 2} ${TRACK_Y - 18}L${knobX(1) + 13} ${TRACK_Y - 44}V${TRACK_Y + 8}Z`} fill="#8d908a" strokeWidth={9} /> : <g transform={`translate(${n(knobX(at))} ${TRACK_Y})`}><Knob /></g>}
    {[0, 1, 2].map((i) => <path key={i} d={`M-300 ${-310 + i * 62}H300`} stroke="#5a5d58" strokeWidth={16} />)}
    <g transform={`rotate(${n(at > 0.99 ? 0 : 3 * Math.sin(frame / 3))} 330 -120)`}><circle cx={330} cy={-110} r={34} fill="#6c6f6a" /></g>
    <rect x={-400} y={-30} width={150} height={40} rx={14} fill="#3b3b45" /><rect x={250} y={-30} width={150} height={40} rx={14} fill="#3b3b45" />
  </g>
);

/** Tank's own 50 kg prop, straight out of his locked rig. `at` is the floor under it. */
export const Kettlebell = ({ at, scale }: { at: Vec; scale: number }) => (
  <g transform={`translate(${n(at.x)} ${n(at.y - 224 * scale)}) scale(${scale})`}>{CAST.tank.prop?.([vec(0, 0), vec(0, 0)], 0, "under")}</g>
);

/** Screen pixels, top right. Lands with one bounce, then only the digits change. */
export const ClockCard = ({ text, since }: { text: string; since: number }) => {
  if (since < 0) return null;
  const k = 1.5 - 0.5 * overshoot(since / 10);
  return (
    <g transform={`translate(3190 330) scale(${n(k)})`} opacity={n(smooth(since / 3))}>
      <rect x={-448} y={-184} width={916} height={400} rx={44} fill={THEME.ink} opacity={0.18} />
      <rect x={-458} y={-200} width={916} height={400} rx={44} fill={THEME.paper} stroke={THEME.ink} strokeWidth={13} />
      <text y={-88} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={80} fill={THEME.inkSoft}>FRICTION BACK IN</text>
      <text y={138} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={230} fill={THEME.accentB} style={{ fontVariantNumeric: "tabular-nums" }}>{text}</text>
    </g>
  );
};
