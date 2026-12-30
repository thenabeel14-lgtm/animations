import type { ReactNode } from "react";
import { clamp, lerp, n, PX_PER_M, rand, vec, type Vec } from "../../engine/core";
import { overshoot } from "../../engine/cast";
import { THEME } from "../../engine/theme";

const LINE = "#1A1D24";
export const ROUND = '"Baloo 2 Variable", sans-serif';
export const dollars = (v: number, cents = false): string =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;

/** Muted food colours, only inside the sandwich and its mustard. */
const FOOD = { bread: "#d9bd8c", crumb: "#efdfbd", crust: "#b18a52", leaf: "#5d9b84", meat: "#c98a78", cheese: "#ecd48c" };

/** Holy light. Draw it before the one who holds the sandwich, so faces stay clean. */
export const SandwichGlow = ({ at, glow, frame }: { at: Vec; glow: number; frame: number }) => (glow <= 0 ? null : (
  <g transform={`translate(${n(at.x)} ${n(at.y - 110)})`} opacity={n(glow)}>
    <defs>
      <radialGradient id="sandwich-glow">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" /><stop offset="0.35" stopColor="#fffdf4" stopOpacity="0.85" /><stop offset="1" stopColor="#fffdf4" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle r={n(560 + 20 * Math.sin(frame / 9))} fill="url(#sandwich-glow)" />
    <g transform={`rotate(${n(frame * 0.45)})`} fill="#ffffff" opacity={0.85}>
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M-20 -230L0 ${i % 2 ? -560 : -440}L20 -230Z`} transform={`rotate(${i * 36})`} />)}
    </g>
  </g>
));

/** Middle of the bottom slice is (0, 0). */
export const Sandwich = ({ at, angle = 0 }: { at: Vec; angle?: number }) => (
  <g transform={`translate(${n(at.x)} ${n(at.y)})`}>
    <defs>
      <linearGradient id="sandwich-bread" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#ecd3a4" /><stop offset="1" stopColor={FOOD.crust} /></linearGradient>
    </defs>
    <g transform={`rotate(${n(angle)})`} stroke={LINE} strokeWidth={11} strokeLinejoin="round">
      <path d="M-190 -46H190Q200 0 165 6H-165Q-200 0 -190 -46Z" fill={FOOD.bread} />
      <path d="M-200 -58q25 34 50 6t50 6t50 -4t50 6t50 -4t50 4t50 -6t50 -8V-84H-200Z" fill={FOOD.leaf} />
      <rect x={-188} y={-112} width={376} height={34} rx={15} fill={FOOD.meat} />
      <path d="M-196 -128H196L120 -84L70 -118L-30 -76L-100 -116Z" fill={FOOD.cheese} />
      <rect x={-172} y={-154} width={164} height={32} rx={15} fill={THEME.accentB} /><rect x={6} y={-154} width={168} height={32} rx={15} fill={THEME.accentB} />
      <path d="M-204 -156q30 -30 60 -4t60 -6t60 6t60 -8t60 6t60 -2t48 8V-172H-204Z" fill={FOOD.leaf} />
      <path d="M-196 -164Q-204 -290 0 -294T196 -164Q0 -148 -196 -164Z" fill="url(#sandwich-bread)" />
      <g stroke="none" fill={FOOD.crumb}>{[[-110, -226], [-52, -262], [10, -240], [66, -266], [118, -220], [-10, -206]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={13} ry={8} transform={`rotate(-20 ${x} ${y})`} />)}</g>
      <path d="M-160 -220Q-130 -272 -60 -280" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
    </g>
  </g>
);

export const BOARD = { width: 900, height: 1500 } as const;
/** Signature line and fine print, from the board's bottom left corner. */
export const SIGN = vec(110, -440);
export const PRINT = vec(110, -150);

/** Points of the signature, 0 to 1 along it. */
export const signatureAt = (t: number): Vec => {
  const u = clamp(t);
  const x = u * 470;
  return vec(SIGN.x + 20 + x + 34 * Math.sin(u * 26), SIGN.y - 46 - 62 * Math.sin(u * 21 + 0.4) * (1 - 0.55 * u) - 14 * Math.sin(u * 47));
};

/** The deal, as big as a door. (0, 0) is the bottom left corner, on the floor. */
export const Contract = ({ at, signed = 0, pop, blob = -1 }: {
  at: Vec; signed?: number;
  /** Sizes of the two big lines, so they can punch in with the words. */
  pop?: readonly [number, number];
  /** Frames since the mustard hit the fine print. */
  blob?: number;
}) => {
  const { width: w, height: h } = BOARD;
  const ink = Array.from({ length: 121 }, (_, i) => signatureAt((signed * i) / 120));
  const big = (y: number, text: string, size: number, k: number, fill: string) => (
    <text x={w / 2} y={y} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={size} fill={fill} transform={`translate(${w / 2} ${y - size * 0.35}) scale(${n(k)}) translate(${-w / 2} ${-(y - size * 0.35)})`}>{text}</text>
  );
  const splat = blob < 0 ? 0 : overshoot((blob + 1) / 7);
  const slide = blob < 0 ? 0 : 6 * (1 - 0.97 ** blob);
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)})`}>
      <defs>
        <linearGradient id="contract-paper" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e8e4d8" /></linearGradient>
      </defs>
      <path d={`M${w} ${-h + 30}l46 26V-10l-46 10Z`} fill="#8d897b" stroke={LINE} strokeWidth={11} strokeLinejoin="round" />
      <rect x={0} y={-h} width={w} height={h} rx={16} fill="url(#contract-paper)" stroke={LINE} strokeWidth={14} />
      <path d={`M16 -24V${-h + 16}H${w - 30}`} fill="none" stroke="#ffffff" strokeWidth={12} />
      <rect x={46} y={-h + 46} width={w - 92} height={h - 92} rx={8} fill="none" stroke={THEME.grey} strokeWidth={6} />
      {big(-1275, "CONTRACT", 140, 1, THEME.ink)}
      <path d={`M120 -1220H${w - 120}`} stroke={THEME.ink} strokeWidth={9} />
      {big(-1015, "$1,000,000", 146, pop?.[0] ?? 1, THEME.accentA)}
      {big(-820, "IN 35 YEARS", 122, pop?.[1] ?? 1, THEME.accentB)}
      {[-720, -676, -632].map((y, i) => <path key={y} d={`M110 ${y}H${[790, 760, 600][i]}`} stroke={THEME.greyLight} strokeWidth={14} strokeLinecap="round" />)}
      <path d={`M${SIGN.x} ${SIGN.y}H${w - 110}`} stroke={THEME.ink} strokeWidth={8} />
      <text x={SIGN.x} y={SIGN.y + 62} fontFamily={ROUND} fontWeight={600} fontSize={52} fill={THEME.inkSoft}>sign here, quickly</text>
      <circle cx={w - 180} cy={-270} r={74} fill="none" stroke={THEME.accentB} strokeWidth={12} opacity={0.75} />
      <text x={w - 180} y={-250} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={52} fill={THEME.accentB} opacity={0.75} transform={`rotate(-14 ${w - 180} -270)`}>LAW</text>
      {signed > 0 ? <path d={ink.map((p, i) => `${i ? "L" : "M"}${n(p.x)} ${n(p.y)}`).join("")} fill="none" stroke={THEME.ink} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <g transform={`translate(${PRINT.x} ${PRINT.y})`}>
        <text y={0} fontFamily={ROUND} fontWeight={600} fontSize={13} fill={THEME.ink}>* very important. please read this:</text>
        {[14, 21, 28].map((y, r) => (
          <path key={y} d={`M0 ${y}` + Array.from({ length: r === 2 ? 46 : 78 }, (_, i) => (rand(`print-${r}-${i}`) < 0.16 ? "m2.6 0" : `q0.65 ${n(-1.4 - rand(`p-${r}-${i}`) * 2)} 1.3 0t1.3 0`)).join("")} fill="none" stroke={THEME.inkSoft} strokeWidth={0.7} />
        ))}
        {splat > 0 ? (
          <g transform={`translate(104 ${n(20 + slide)}) scale(${n(splat)} ${n(splat * 0.96)})`}>
            <path d="M-118 -4Q-124 -17 -92 -15Q-70 -26 -40 -16Q-14 -25 16 -16Q50 -25 74 -14Q112 -18 116 -2Q122 13 90 14Q66 25 44 14Q34 16 30 34Q24 44 18 33Q16 17 0 16Q-30 26 -52 15Q-92 21 -118 -4Z" fill={FOOD.cheese} stroke={LINE} strokeWidth={2.4} />
            <path d="M-94 -8Q-60 -18 -24 -11M8 -11Q30 -16 48 -11" fill="none" stroke="#ffffff" strokeWidth={3.4} strokeLinecap="round" opacity={0.8} />
            {[[-136, 10, 4], [134, -12, 5], [128, 14, 3], [-60, 33, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={FOOD.cheese} stroke={LINE} strokeWidth={1.8} />)}
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const Drip = ({ at }: { at: Vec }) => <ellipse cx={n(at.x)} cy={n(at.y)} rx={15} ry={20} fill={FOOD.cheese} stroke={LINE} strokeWidth={6} />;

/** Tip at `tip`, the pen leans back by `angle` degrees. */
export const PEN_LENGTH = 820;
export const GiantPen = ({ tip, angle }: { tip: Vec; angle: number }) => (
  <g transform={`translate(${n(tip.x)} ${n(tip.y)}) rotate(${n(angle)})`} stroke={LINE} strokeWidth={11} strokeLinejoin="round">
    <path d="M0 0L88 -34V34Z" fill="#cfcabc" /><path d="M0 0L30 -12V12Z" fill={LINE} />
    <rect x={86} y={-42} width={560} height={84} rx={14} fill={THEME.accentA} /><rect x={86} y={-42} width={84} height={84} rx={10} fill="#e4dfd1" />
    <rect x={640} y={-34} width={150} height={68} rx={16} fill="#e4dfd1" /><rect x={786} y={-22} width={34} height={44} rx={10} fill={LINE} />
    <path d="M190 -24H610" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.55} />
  </g>
);

export const BUNDLE = { width: 420, height: 210 } as const;
/** One month of saving. Never squashes. */
export const CashBundle = ({ at, angle = 0, text = true }: { at: Vec; angle?: number; text?: boolean }) => (
  <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n((angle * 180) / Math.PI)})`} strokeLinejoin="round">
    <rect x={-203} y={-98} width={406} height={196} rx={20} fill="#8fbcb2" stroke={LINE} strokeWidth={12} />
    <path d="M-190 -52H190M-190 -10H190M-190 32H190M-190 66H190" stroke="#5f988c" strokeWidth={7} />
    <path d="M-184 -80H176" stroke="#ffffff" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
    <rect x={-92} y={-98} width={184} height={196} fill={THEME.paper} stroke={LINE} strokeWidth={9} />
    {text ? <text textAnchor="middle" y={25} fontFamily={ROUND} fontWeight={800} fontSize={78} fill={THEME.accentA}>$500</text> : null}
  </g>
);

/** Loose notes that burst out of a hit and flutter down. Air stops them fast, so it's a formula, not a simulation. */
export const CashFlurry = ({ from, push, age, seed, count = 34, floorY = 0 }: { from: Vec; push: Vec; age: number; seed: string; count?: number; floorY?: number }) => {
  if (age < 0) return null;
  const t = age / 60;
  return (
    <g>
      <defs><radialGradient id="cash-glow"><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="1" stopColor="#e8fff8" stopOpacity="0" /></radialGradient></defs>
      {Array.from({ length: count }, (_, i) => {
        const id = `${seed}-${i}`;
        const stop = rand(`${id}-k`, 1.6, 2.6);
        const gone = (1 - Math.exp(-stop * t)) / stop;
        const vx = push.x * rand(`${id}-x`, 0.25, 1.1) + rand(`${id}-s`, -1.5, 1.5);
        const vy = push.y * 0.4 + rand(`${id}-y`, -6.5, 1);
        const fall = rand(`${id}-f`, 1, 1.7);
        const x = from.x + vx * gone * PX_PER_M + 70 * Math.sin(t * rand(`${id}-w`, 3, 6) + i);
        const rest = floorY - 8;
        const y = Math.min(rest, from.y + rand(`${id}-o`, -420, 420) + (vy * gone + fall * Math.max(0, t - gone)) * PX_PER_M);
        const down = y >= rest;
        const spin = down ? 0 : Math.sin(t * rand(`${id}-r`, 5, 9) + i * 2);
        return (
          <g key={i} transform={`translate(${n(x)} ${n(y)})`}>
            {age < 60 ? <circle r={150} fill="url(#cash-glow)" opacity={n(0.8 * (1 - age / 60))} /> : null}
            <g transform={`rotate(${n(down ? rand(`${id}-a`, -5, 5) : 40 * spin + i * 47)}) scale(1 ${n(down ? 0.18 : lerp(0.25, 1, Math.abs(Math.cos(t * rand(`${id}-q`, 6, 11) + i))))})`}>
              <rect x={-74} y={-36} width={148} height={72} rx={6} fill="#a9d0c6" stroke={LINE} strokeWidth={7} /><circle r={20} fill={THEME.paper} stroke={THEME.accentA} strokeWidth={6} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Paper card for numbers, in screen pixels. */
export const HudCard = ({ x, y, width, height, show, children }: { x: number; y: number; width: number; height: number; show: number; children: ReactNode }) => {
  if (show <= 0) return null;
  const k = 0.8 + 0.2 * overshoot(show);
  return (
    <g transform={`translate(${n(x + width / 2)} ${n(y + height / 2)}) scale(${n(k)}) translate(${n(-width / 2)} ${n(-height / 2)})`} opacity={n(clamp(show * 3))}>
      <rect x={10} y={16} width={width} height={height} rx={40} fill={THEME.ink} opacity={0.18} />
      <rect width={width} height={height} rx={40} fill={THEME.paper} stroke={THEME.ink} strokeWidth={12} />
      {children}
    </g>
  );
};
