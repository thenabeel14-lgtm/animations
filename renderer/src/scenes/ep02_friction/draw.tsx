import type { ReactNode } from "react";
import { CAST, CAST_SCALE, CastRig, type CastName, type Pose } from "../../engine/cast";
import type { V3 } from "../../engine/cast/body";
import { INK, Solid } from "../../engine/cast/shape";
import { vec } from "../../engine/core";
import { THEME } from "../../engine/theme";

/** Storyboard drawing kit. Panels are 1920 x 1080. The cast is always the locked rigs, never redrawn. */
export const W = 1920;
export const H = 1080;
export const FLOOR = 880;
const FONT = "'Baloo 2 Variable', 'Baloo 2', sans-serif";
const { paper, paperDeep, grey, greyLight, inkSoft, accentA: A, accentB: B } = THEME;

/* ---------- poses, built from each character's own bones so nobody gets stretched ---------- */
type Fn = (b: (typeof CAST)[CastName]["build"]) => Pose;
const two = <T,>(f: (s: 1 | -1) => T): [T, T] => [f(-1), f(1)];
const straight = (b: { hipHalf: number }): [V3, V3] => two((s) => [s * (b.hipHalf + 20), 0, 0] as V3);
export const POSES = {
  arms: (b) => ({ hands: two((s) => [s * (b.shoulder + b.arm * 1.5), b.neck - 40, 20] as V3), grip: ["open", "open"], feet: straight(b) }),
  up: (b) => ({ hands: two((s) => [s * (b.shoulder + b.arm * 1.1), b.neck + b.arm * 1.3, 20] as V3), elbows: [[-1, 0, 0], [1, 0, 0]], grip: ["open", "open"], feet: straight(b) }),
  shrug: (b) => ({ hands: two((s) => [s * (b.shoulder + b.arm * 1.05), b.neck - 110, 90] as V3), elbows: [[-0.6, -1, -0.2], [0.6, -1, -0.2]], grip: ["open", "open"], feet: straight(b), headTilt: 6 }),
  point: (b) => ({ hands: [[-b.shoulder - 40, b.hip + 20, 0], [b.shoulder + b.arm * 1.8, b.neck - 20, 60]], grip: ["relaxed", "point"], feet: straight(b) }),
  reach: (b) => ({ lean: 24, hands: [[-60, b.neck - 120, -120], [60, b.neck - 30, b.arm * 2.3]], grip: ["open", "open"], feet: [[-50, 0, -110], [50, 0, 90]], splay: [0, 0] }),
  throw: (b) => ({ lean: 14, hands: two((s) => [s * 50, b.neck - 60, b.arm * 2.1] as V3), grip: ["open", "open"], feet: [[-50, 0, -120], [50, 0, 70]], splay: [0, 0], headYaw: -14 }),
  hold: (b) => ({ lean: -5, hands: two((s) => [s * 34, b.hip + 60, 130] as V3), elbows: [[-1, 0, -0.5], [1, 0, -0.5]], grip: ["fist", "fist"], feet: straight(b) }),
  carry: (b) => ({ hands: [[-70, b.neck - 90, 120], [70, b.neck - 90, 130]], elbows: [[-1, -0.6, 0], [1, -0.6, 0]], grip: ["fist", "fist"], feet: straight(b) }),
  splits: (b) => ({ hip: [0, 78 - b.hip, 0], hands: two((s) => [s * (b.shoulder + b.arm * 1.4), b.neck - 160, 40] as V3), grip: ["open", "open"], feet: two((s) => [s * b.leg * 1.88, 0, 0] as V3), splay: [-75, 75], knees: [[0, 1, 0.3], [0, 1, 0.3]] }),
  sit: (b) => ({ hip: [0, 62 - b.hip, 0], hands: two((s) => [s * (b.shoulder + 50), 40, -40] as V3), grip: ["flat", "flat"], feet: two((s) => [s * 60, 0, b.leg * 1.55] as V3), pitch: [58, 58], splay: [0, 0], knees: [[0, 1, 0], [0, 1, 0]] }),
  belly: (b) => ({ hip: [0, 62 - b.hip, -60], lean: 84, hands: two((s) => [s * 90, 60, b.neck - b.hip + b.arm * 1.75] as V3), grip: ["open", "open"], feet: two((s) => [s * 46, 40, -60 - b.leg * 1.9] as V3), pitch: [-70, -70], splay: [0, 0], headAt: [0, -70, 60], airborne: true }),
  swim: (b) => ({ hip: [0, 62 - b.hip, -60], lean: 80, hands: [[-b.shoulder - b.arm * 1.4, 110, 150], [b.shoulder + b.arm, 240, 260]], grip: ["open", "open"], feet: [[-60, 170, -60 - b.leg * 1.5], [60, 40, -60 - b.leg * 1.9]], pitch: [-70, -70], splay: [0, 0], headAt: [0, -60, 60], airborne: true }),
  wobble: (b) => ({ sway: 14, hands: [[-b.shoulder - b.arm * 1.5, b.neck + 60, 20], [b.shoulder + b.arm * 1.3, b.neck - 170, 20]], grip: ["open", "open"], feet: [[-120, 0, 0], [110, 40, 30]], splay: [-50, 40], headTilt: -10 }),
  moon: (b) => ({ lean: 16, hands: [[-70, b.neck - 130, 130], [70, b.neck - 190, -130]], elbows: [[-0.2, -1, -0.3], [0.2, 0.3, -1]], grip: ["fist", "fist"], feet: [[-40, 0, 150], [40, 0, -170]], pitch: [22, -34], splay: [0, 0] }),
  shove: (b) => ({ lean: 30, hands: two((s) => [s * 80, b.neck - 60, b.arm * 2.2] as V3), grip: ["flat", "flat"], feet: [[-50, 0, -150], [50, 30, -80]], pitch: [-24, -10], splay: [0, 0], headYaw: -20 }),
  climb: (b) => ({ hands: [[-80, b.neck + 70, 130], [80, b.neck - 60, 130]], elbows: [[-1, -0.4, 0], [1, -0.4, 0]], grip: ["fist", "fist"], feet: [[-50, 60, 60], [50, 0, 40]], airborne: true }),
  tap: (b) => ({ lean: 6, hands: [[-b.shoulder - 30, b.hip + 30, 0], [80, b.neck - 60, b.arm * 1.8]], grip: ["relaxed", "flat"], feet: straight(b) }),
} satisfies Record<string, Fn>;
const NAMED: Record<string, string> = { run: "Full-speed sprint", crouch: "Anticipation crouch", float: "Zero-g float", squash: "Heavy impact squash" };
export type PoseName = keyof typeof POSES | keyof typeof NAMED | "stand";

export interface ActorOpts { pose?: string; f?: number; y?: number; s?: number; rot?: number; prop?: boolean; shadow?: boolean; hat?: { x?: number; y?: number; rot?: number } }
/** face: the start of an expression name, any case. s: 1 puts max at 54% of the frame, like the camera rule. */
export const actor = (name: CastName, x: number, face: string, o: ActorOpts = {}): ReactNode => {
  const c = CAST[name];
  const expression = Object.keys(c.expressions).find((e) => e.toLowerCase().startsWith(face.toLowerCase()));
  if (!expression) throw new Error(`${name} has no face "${face}"`);
  const key = o.pose ?? "stand";
  const named = NAMED[key] ? CAST.max.poses?.[NAMED[key]] : undefined;
  if (NAMED[key] && name !== "max") throw new Error("the named poses are max's");
  const pose = named?.pose ?? (key === "stand" ? undefined : (POSES as Record<string, Fn>)[key]?.(c.build));
  if (key !== "stand" && !pose) throw new Error(`no pose "${key}"`);
  return (
    <g transform={`translate(${x} ${o.y ?? FLOOR}) rotate(${o.rot ?? 0}) scale(${(CAST_SCALE / 2) * (o.s ?? 0.75)})`}>
      <CastRig character={c} expression={expression} pose={pose} facing={o.f ?? named?.facing ?? 14} prop={o.prop} shadow={o.shadow ?? !o.rot} hatOffset={o.hat} />
    </g>
  );
};

/* ---------- marks ---------- */
export const text = (x: number, y: number, s: string, size = 54, fill: string = INK, anchor: "start" | "middle" | "end" = "middle", weight = 700) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} fontFamily={FONT}>{s}</text>
);
/** Solid teal is a force, dashed ink is a velocity (rule 05). */
export const arrow = (x: number, y: number, dx: number, dy: number, label = "", kind: "force" | "speed" | "danger" = "speed") => {
  const l = Math.hypot(dx, dy);
  const [ux, uy] = [dx / l, dy / l];
  const c = kind === "force" ? A : kind === "danger" ? B : INK;
  const [ex, ey] = [x + dx, y + dy];
  return (
    <g>
      <path d={`M${x} ${y}L${ex - ux * 26} ${ey - uy * 26}`} stroke={c} strokeWidth={11} strokeDasharray={kind === "speed" ? "24 16" : undefined} />
      <path d={`M${ex} ${ey}L${ex - ux * 38 - uy * 22} ${ey - uy * 38 + ux * 22}L${ex - ux * 38 + uy * 22} ${ey - uy * 38 - ux * 22}Z`} fill={c} />
      {label ? text(x + dx / 2, y + dy / 2 - 26, label, 46, c) : null}
    </g>
  );
};
export const speed = (x: number, y: number, n = 5, len = 260, gap = 62) => (
  <g stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.42}>
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + (i % 2) * 50} ${y + i * gap}h${len - (i % 3) * 60}`} />)}
  </g>
);
export const burst = (x: number, y: number, r = 120, c: string = INK) => (
  <g stroke={c} strokeWidth={9} strokeLinecap="round">
    {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; const k = i % 2 ? 0.8 : 1; return <path key={i} d={`M${x + Math.cos(a) * r * 0.55} ${y + Math.sin(a) * r * 0.55}L${x + Math.cos(a) * r * k} ${y + Math.sin(a) * r * k}`} />; })}
  </g>
);
export const smoke = (x: number, y: number, n = 6, dir = -1) => (
  <g fill={grey} opacity={0.75}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + dir * i * 46} cy={y - (i * 37) % 80 - i * 8} r={30 + ((i * 17) % 28)} />)}</g>
);
export const sparks = (x: number, y: number, dir = 1) => (
  <g stroke={B} strokeWidth={7} strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${x + dir * i * 12} ${y - ((i * 29) % 60)}l${dir * (40 + ((i * 23) % 60))} ${-10 - ((i * 31) % 60)}`} />)}</g>
);
export const twist = (x: number, y: number, r = 60, c: string = A) => (
  <g fill="none" stroke={c} strokeWidth={10}><path d={`M${x - r} ${y}A${r} ${r * 0.5} 0 1 1 ${x + r * 0.6} ${y + r * 0.4}`} /><path d={`M${x + r * 0.6 - 26} ${y + r * 0.4 - 20}l26 20l-32 20`} /></g>
);
export const eq = (parts: [string, string?][], y = 300, size = 104) => {
  const w = parts.map(([s]) => s.length * size * 0.52 + 30);
  let x = W / 2 - w.reduce((a, b) => a + b, 0) / 2;
  return (
    <g>{parts.map(([s, label], i) => { const cx = x + w[i] / 2; x += w[i]; return <g key={i}>{text(cx, y, s, size, label ? A : INK)}{label ? text(cx, y + 58, label, 40, inkSoft, "middle", 600) : null}</g>; })}</g>
  );
};
export const note = (x: number, y: number, s: string, c: string = inkSoft) => text(x, y, s, 42, c, "middle", 600);

/* ---------- props ---------- */
const L = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** Tank's own 50 kg prop out of his locked rig. (x, y) is the bottom. */
export const brenda = (x: number, y = FLOOR, s = 0.75) => (
  <g transform={`translate(${x} ${y - 224 * (CAST_SCALE / 2) * s}) scale(${(CAST_SCALE / 2) * s})`}>{CAST.tank.prop?.([vec(0, 0), vec(0, 0)], 0, "under")}</g>
);
export const sandwich = (x: number, y: number, s = 1, rot = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...L}>
    <path d="M-60 26H60V6H-60Z" fill={paperDeep} /><path d="M-66 6Q-40 22 -20 4T20 4T66 6L58 -6H-58Z" fill={grey} /><path d="M-60 -6H60Q62 -44 0 -46Q-62 -44 -60 -6Z" fill={paperDeep} />
  </g>
);
export const screw = (x: number, y: number, s = 1, rot = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...L}>
    <path d="M-18 0H18V120L0 156L-18 120Z" fill={greyLight} /><path d="M-24 34L24 18M-24 64L24 48M-24 94L24 78M-20 122L20 106" fill="none" /><path d="M-44 0Q-40 -34 0 -34Q40 -34 44 0Z" fill={grey} /><path d="M0 -32V-14" />
  </g>
);
/** Gizmo's box. `at` 0 is no friction, 1 is normal. */
export const machine = (x: number, y: number, at = 0, s = 1, label = "FRICTION") => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...L}>
    <rect x={-150} y={-190} width={300} height={190} rx={18} fill={grey} /><rect x={-122} y={-108} width={244} height={26} rx={13} fill={inkSoft} strokeWidth={5} />
    <circle cx={-104 + 208 * at} cy={-95} r={28} fill={at ? A : B} />
    <g stroke="none">{text(0, -132, label, 44, INK)}{text(-104, -28, "OFF", 34, INK)}{text(104, -28, "ON", 34, INK)}</g>
  </g>
);
export const shelf = (x: number, y: number, fallen = false) => (
  <g {...L}>
    <g transform={`translate(${x} ${y}) rotate(${fallen ? 34 : 0})`}><rect x={-190} y={0} width={380} height={26} fill={greyLight} /></g>
    {fallen ? <g><path d={`M${x - 100} ${y + 170}l70 -30l20 60l-60 20Z`} fill={paper} /><path d={`M${x + 120} ${y + 210}l60 -50l40 50Z`} fill={paper} />{screw(x - 190, y + 60, 0.5, 40)}</g>
      : <g><rect x={x - 150} y={y - 90} width={56} height={90} rx={10} fill={paper} /><rect x={x - 70} y={y - 116} width={66} height={116} rx={10} fill={grey} /><rect x={x + 30} y={y - 76} width={90} height={76} rx={12} fill={paper} />{screw(x - 172, y + 12, 0.22, -90)}</g>}
  </g>
);
export const lamp = (x: number, len = 190, off = false) => (
  <g {...L}><path d={`M${x} 0V${len}`} /><path d={`M${x - 80} ${len + 70}Q${x - 60} ${len} ${x} ${len}Q${x + 60} ${len} ${x + 80} ${len + 70}Z`} fill={inkSoft} />{off ? null : <circle cx={x} cy={len + 80} r={24} fill={paper} />}</g>
);
export const sofa = (x: number, y = FLOOR, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...L}><rect x={-230} y={-220} width={460} height={150} rx={40} fill={grey} /><rect x={-250} y={-150} width={500} height={120} rx={36} fill={greyLight} /><path d="M-190 -30V0M190 -30V0M0 -140V-40" /></g>
);
export const door = (x: number, y = FLOOR, knob: "round" | "lever" = "round", s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...L}><rect x={-140} y={-620} width={280} height={620} fill={greyLight} /><rect x={-96} y={-570} width={192} height={210} fill={paperDeep} /><rect x={-96} y={-310} width={192} height={250} fill={paperDeep} />{knob === "round" ? <circle cx={-108} cy={-330} r={24} fill={paper} /> : <path d="M-112 -330H-40" strokeWidth={24} />}</g>
);
export const frame = (x: number, y: number, rot = 0) => <g transform={`translate(${x} ${y}) rotate(${rot})`} {...L}><rect x={-90} y={-70} width={180} height={140} fill={paper} /><path d="M-70 50L-20 -20L20 30L46 0L70 50Z" fill={greyLight} /></g>;
export const yarn = (x: number, y = FLOOR, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={inkSoft} strokeWidth={8}><path d="M-120 -8C-60 -90 -20 40 30 -40S130 -70 90 -6S-40 -30 -80 -56S60 -110 120 -20" /></g>;
export const car = (x: number, y: number, s = 1, rot = 0, fill: string = greyLight) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...L}><path d="M-190 -40V-100Q-190 -124 -160 -126L-110 -190H60L122 -126Q190 -122 190 -84V-40Z" fill={fill} /><path d="M-96 -130L-72 -172H-14V-130ZM10 -130V-172H48L88 -130Z" fill={paper} /><circle cx={-106} cy={-36} r={36} fill={inkSoft} /><circle cx={106} cy={-36} r={36} fill={inkSoft} /></g>
);
export const van = (x: number, y = FLOOR, s = 1, cones = true) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...L}><path d="M-260 -44V-330H130V-250L250 -160V-44Z" fill={paper} /><rect x={-210} y={-280} width={230} height={110} fill={greyLight} /><path d="M140 -230L212 -164H140Z" fill={greyLight} /><circle cx={-150} cy={-40} r={42} fill={inkSoft} /><circle cx={150} cy={-40} r={42} fill={inkSoft} />{text(-70, -100, "ICE CREAM", 46)}{cones ? cone(-60, -330, 1) : null}</g>
);
export const cone = (x: number, y: number, s = 1, rot = 0) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...L}><path d="M-34 -70L0 10L34 -70Z" fill={grey} /><circle cx={0} cy={-96} r={42} fill={paper} /></g>;
export const post = (x: number, y = FLOOR, h = 640) => <g {...L}><path d={`M${x} ${y}V${y - h}q0 -50 60 -50h50`} fill="none" strokeWidth={26} /><path d={`M${x} ${y}V${y - h}q0 -50 60 -50h50`} fill="none" stroke={grey} strokeWidth={14} /><path d={`M${x + 80} ${y - h - 50}h76l-14 40h-48Z`} fill={paper} /></g>;
export const hedge = (x: number, full = 1, y = FLOOR) => <g {...L}><path d={`M${x - 150} ${y}V${y - 200 * full}Q${x - 140} ${y - 290 * full} ${x - 70} ${y - 270 * full}Q${x} ${y - 330 * full} ${x + 60} ${y - 270 * full}Q${x + 150} ${y - 280 * full} ${x + 150} ${y - 190 * full}V${y}Z`} fill={grey} /><path d={`M${x - 80} ${y - 120 * full}l30 -20M${x + 10} ${y - 180 * full}l34 -10M${x + 50} ${y - 80 * full}l30 -24M${x - 40} ${y - 50 * full}l34 -14`} fill="none" /></g>;
export const sand = (x: number, h = 200, w = 380, y = FLOOR) => <g {...L}><path d={`M${x - w} ${y}Q${x - w * 0.4} ${y - h * 0.6} ${x} ${y - h}Q${x + w * 0.4} ${y - h * 0.6} ${x + w} ${y}Z`} fill={paperDeep} /></g>;
export const violin = (x: number, y: number, s = 1) => <g transform={`translate(${x} ${y}) rotate(-24) scale(${s})`} {...L}><path d="M-70 0Q-110 -50 -60 -64Q-20 -70 0 -44Q30 -76 70 -58Q112 -30 76 0Q112 34 70 60Q30 76 0 44Q-20 70 -60 64Q-110 50 -70 0Z" fill={grey} /><path d="M90 0H240M-60 0H230" /><path d="M-10 -170L60 150" stroke={paperDeep} strokeWidth={14} /><path d="M-10 -170L60 150" strokeWidth={5} /></g>;
export const card = (x: number, y: number, w: number, lines: [string, string?][], size = 58) => (
  <g><rect x={x} y={y} width={w} height={lines.length * size * 1.4 + 50} rx={22} fill="#fff" {...L} />{lines.map(([s, c], i) => <g key={i}>{text(x + 40, y + size * 1.3 + i * size * 1.4, s, size, c ?? INK, "start")}</g>)}</g>
);

/* ---------- sets ---------- */
const Shade = () => <><defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={paper} /><stop offset="1" stopColor="#e9e4d6" /></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dedbd0" /><stop offset="1" stopColor={paper} /></linearGradient></defs></>;
const ground = (y: number, fill: string) => <><rect x={0} y={y} width={W} height={H - y} fill={fill} /><path d={`M0 ${y}H${W}`} stroke={INK} strokeWidth={7} /></>;
const houses = (y: number) => <g fill={greyLight} opacity={0.55}>{[60, 380, 760, 1120, 1500].map((x, i) => <path key={x} d={`M${x} ${y}V${y - 230 - (i % 2) * 70}l${130} -110l130 110V${y}Z`} />)}</g>;
/** `lip` is where the flat ends. The slope is drawn at the true 10%. */
export const SETS = {
  hall: () => <><Shade /><rect width={W} height={H} fill="url(#wall)" /><g stroke={greyLight} strokeWidth={5}>{[240, 620, 1000, 1380].map((x) => <rect key={x} x={x} y={260} width={240} height={330} fill="#efebdf" />)}</g><rect y={FLOOR - 40} width={W} height={40} fill={greyLight} />{ground(FLOOR, "#ddd7c7")}</>,
  room: () => <><Shade /><rect width={W} height={H} fill="url(#wall)" /><rect x={90} y={170} width={330} height={330} fill="#fff" stroke={greyLight} strokeWidth={14} /><path d="M255 170V500M90 335H420" stroke={greyLight} strokeWidth={10} /><rect y={FLOOR - 34} width={W} height={34} fill={greyLight} />{ground(FLOOR, "#ddd7c7")}</>,
  street: () => <><Shade /><rect width={W} height={H} fill="url(#sky)" />{houses(FLOOR)}{ground(FLOOR, "#cbc6b8")}<path d={`M0 ${FLOOR + 100}H${W}`} stroke={paper} strokeWidth={12} strokeDasharray="110 80" /></>,
  lip: () => <><Shade /><rect width={W} height={H} fill="url(#sky)" /><g transform="translate(-900 0)">{houses(FLOOR)}</g><path d={`M0 ${FLOOR}H1240L${W} ${FLOOR + 68}V${H}H0Z`} fill="#cbc6b8" stroke={INK} strokeWidth={7} /><path d="M1240 850V700" stroke={B} strokeWidth={8} strokeDasharray="20 14" /></>,
  hill: () => <><Shade /><rect width={W} height={H} fill="url(#sky)" /><path d={`M0 640H200L${W} 812V${H}H0Z`} fill="#cbc6b8" stroke={INK} strokeWidth={7} /></>,
  bottom: () => <><Shade /><rect width={W} height={H} fill="url(#sky)" />{houses(FLOOR)}<path d={`M0 ${FLOOR - 50}L500 ${FLOOR}H${W}V${H}H0Z`} fill="#cbc6b8" stroke={INK} strokeWidth={7} /></>,
  blank: () => <rect width={W} height={H} fill={paper} />,
  dark: () => <><rect width={W} height={H} fill="#22252d" />{ground(FLOOR, "#181a20")}</>,
} satisfies Record<string, () => ReactNode>;
export type SetName = keyof typeof SETS;
/** Garage with its ramp, 2.3 m tall at max's scale. */
export const garage = (x = 420, s = 0.45) => {
  const h = 2.3 * 340 * s;
  const run = h / Math.tan(Math.PI / 6);
  return <g {...L}><rect x={x - 420} y={FLOOR - h} width={420} height={h} fill={greyLight} /><rect x={x - 340} y={FLOOR - h * 0.75} width={260} height={h * 0.75} fill={paper} /><path d={`M${x - 340} ${FLOOR - h * 0.5}h260M${x - 340} ${FLOOR - h * 0.25}h260`} /><path d={`M${x} ${FLOOR - h}L${x + run} ${FLOOR}H${x}Z`} fill={grey} /></g>;
};
export const heap = (x: number, y = FLOOR) => <g>{car(x, y, 0.8)}{car(x + 210, y, 0.8, 0, grey)}{car(x + 90, y - 140, 0.75, -8, paperDeep)}{car(x + 280, y - 150, 0.7, 14)}{car(x + 180, y - 270, 0.65, -20, grey)}</g>;
export const mattress = (x: number, y = FLOOR) => <g {...L}><path d={`M${x - 260} ${y - 40}V${y - 90}H${x + 260}V${y - 40}Z`} fill={grey} />{[0, 1, 2].map((i) => <rect key={i} x={x - 230} y={y - 140 - i * 52} width={420} height={50} rx={22} fill={i % 2 ? paper : greyLight} />)}<circle cx={x - 170} cy={y - 34} r={36} fill={inkSoft} /><circle cx={x + 170} cy={y - 34} r={36} fill={inkSoft} /></g>;
export const slider = (x: number, y: number) => machine(x, y, 0, 2.6);

export const Clock = ({ left, on, warn }: { left: string; on: boolean; warn: boolean }) => (
  <g><rect x={W - 480} y={54} width={384} height={118} rx={20} fill={on ? A : warn ? B : INK} />{text(W - 288, 95, on ? "FRICTION" : "FRICTION BACK IN", 36, "#fff", "middle", 600)}{text(W - 288, 158, on ? "ON" : left, 66, "#fff", "middle", 800)}</g>
);
export const Hud = ({ lines }: { lines: string[] }) => <g>{lines.map((s, i) => <g key={s}><rect x={96} y={54 + i * 82} width={s.length * 23 + 56} height={68} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />{text(124, 104 + i * 82, s, 44, INK, "start")}</g>)}</g>;
