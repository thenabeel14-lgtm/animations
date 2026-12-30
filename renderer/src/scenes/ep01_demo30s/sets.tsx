import type { ReactNode } from "react";
import { n, rand, type Rect } from "../../engine/core";
import { THEME } from "../../engine/theme";

/** Indoor sets for ParallaxStage25D: `sky` is the back wall, `far` is the furniture. Greys and paper only. */

const steps = (from: number, to: number, size: number): number[] => {
  const out: number[] = [];
  for (let i = Math.floor(from / size); i * size <= to; i++) out.push(i);
  return out;
};

const Wall = ({ view, id, top, bottom, light }: { view: Rect; id: string; top: string; bottom: string; light: number }) => (
  <>
    <defs>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.2" stopColor={top} /><stop offset="0.8" stopColor={bottom} />
      </linearGradient>
      <radialGradient id={`${id}-light`}>
        <stop offset="0" stopColor="#ffffff" stopOpacity={light} /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect {...view} fill={`url(#${id}-wall)`} />
    <circle cx={view.x + view.width * 0.32} cy={view.y + view.height * 0.3} r={view.width * 0.3} fill={`url(#${id}-light)`} />
  </>
);

export const kitchenSky = (view: Rect): ReactNode => <Wall view={view} id="kitchen" top="#d9dad3" bottom="#f1ede2" light={0.9} />;

const Cupboard = ({ x, y, w, h, doors }: { x: number; y: number; w: number; h: number; doors: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#c9c6ba" />
    <rect x={x} y={y + h - 16} width={w} height={16} fill="#9d998b" />
    {Array.from({ length: doors }, (_, i) => {
      const d = w / doors;
      return (
        <g key={i}>
          <rect x={x + i * d + 16} y={y + 18} width={d - 32} height={h - 50} rx={10} fill="#dad7cb" stroke="#b3af9f" strokeWidth={6} />
          <path d={`M${x + i * d + 20} ${y + 22}h${d - 40}`} stroke="#ffffff" strokeWidth={7} opacity={0.8} />
          <rect x={x + i * d + (i % 2 ? 34 : d - 48)} y={y + h * 0.52} width={14} height={90} rx={7} fill="#8d897b" />
        </g>
      );
    })}
  </g>
);

/** Tiles, a sunny window, cupboards, a fridge. */
export const kitchenFar = (view: Rect): ReactNode => (
  <g>
    <defs>
      <linearGradient id="kitchen-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe4e0" /></linearGradient>
    </defs>
    <g stroke="#c4c0b2" strokeWidth={4} opacity={0.55}>
      {steps(view.x, view.x + view.width, 190).map((i) => <path key={i} d={`M${i * 190} -1250V-560`} />)}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${n(view.x)} ${-560 - i * 190}h${n(view.width)}`} />)}
    </g>
    <g>
      <rect x={-1180} y={-2120} width={900} height={940} rx={20} fill="#a9a598" />
      <rect x={-1140} y={-2080} width={820} height={860} fill="url(#kitchen-glass)" />
      <path d="M-730 -2080V-1220M-1140 -1650H-320" stroke="#a9a598" strokeWidth={26} />
      <path d="M-1100 -1250L-760 -2060M-690 -1250L-360 -2030" stroke="#ffffff" strokeWidth={60} opacity={0.7} />
      <rect x={-1220} y={-1190} width={980} height={46} rx={12} fill="#8f8b7d" />
    </g>
    <Cupboard x={-160} y={-2140} w={1240} h={720} doors={3} />
    <Cupboard x={-2700} y={-2140} w={1400} h={720} doors={3} />
    <Cupboard x={-2700} y={-560} w={3780} h={620} doors={8} />
    <rect x={-2760} y={-610} width={3900} height={58} rx={12} fill="#85816f" />
    <path d="M-2750 -606h3870" stroke="#ffffff" strokeWidth={8} opacity={0.55} />
    {[[-420, 150, 210], [-190, 120, 150], [780, 170, 250], [-1500, 130, 190]].map(([x, w, h]) => (
      <g key={x}>
        <rect x={x} y={-610 - h} width={w} height={h} rx={26} fill="#b4b0a2" />
        <rect x={x - 8} y={-630 - h} width={w + 16} height={44} rx={14} fill="#7f7b6d" />
        <path d={`M${x + 22} ${-590 - h + 20}v${h - 60}`} stroke="#ffffff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
      </g>
    ))}
    <g>
      <rect x={1240} y={-1900} width={860} height={1960} rx={50} fill="#d5d3ca" stroke="#aaa697" strokeWidth={8} />
      <path d="M1246 -1180h848" stroke="#aaa697" strokeWidth={14} />
      <path d="M1272 -1850V-1240M1272 -1120V20" stroke="#ffffff" strokeWidth={16} opacity={0.85} strokeLinecap="round" />
      <rect x={1980} y={-1560} width={34} height={300} rx={17} fill="#8d897b" /><rect x={1980} y={-1100} width={34} height={440} rx={17} fill="#8d897b" />
      <rect x={1430} y={-1640} width={210} height={260} fill="#f7f5ef" transform="rotate(-4 1500 -1500)" /><path d="M1470 -1580h120M1470 -1530h90M1470 -1480h110" stroke="#a9a598" strokeWidth={10} transform="rotate(-4 1500 -1500)" />
    </g>
    <Cupboard x={2240} y={-2140} w={1500} h={720} doors={3} />
    <Cupboard x={2240} y={-560} w={1900} h={620} doors={4} />
    <rect x={2200} y={-610} width={1980} height={58} rx={12} fill="#85816f" />
    {/* Two hanging lamps. In a close-up they turn into soft discs. */}
    {[-1900, 420, 2700].map((x) => (
      <g key={x}><path d={`M${x} -4200V-2480`} stroke="#8d897b" strokeWidth={14} /><path d={`M${x - 190} -2330Q${x - 170} -2500 ${x} -2500T${x + 190} -2330Z`} fill="#6f6c60" /><ellipse cx={x} cy={-2328} rx={150} ry={34} fill="#ffffff" /></g>
    ))}
  </g>
);

/** Chair backs between us and them. Below the floor line, so never over feet or text. */
export const KitchenFront = (
  <g fill="#3b3b45" opacity={0.6}>
    {[-2100, -350, 1500, 3100].map((x) => (
      <g key={x}><rect x={x} y={600} width={760} height={80} rx={40} /><rect x={x + 40} y={620} width={64} height={2400} rx={30} /><rect x={x + 656} y={620} width={64} height={2400} rx={30} /></g>
    ))}
  </g>
);

export const labSky = (view: Rect): ReactNode => <Wall view={view} id="lab" top="#bfc4c2" bottom="#eae7dc" light={0.95} />;

const Gear = ({ x, y, r, turn, fill }: { x: number; y: number; r: number; turn: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${n(turn)})`}>
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-r * 0.13} y={-r * 1.16} width={r * 0.26} height={r * 0.4} rx={r * 0.04} transform={`rotate(${i * 36})`} fill={fill} />)}
    <circle r={r} fill={fill} /><circle r={r * 0.72} fill="none" stroke="#ffffff" strokeWidth={r * 0.04} opacity={0.5} /><circle r={r * 0.28} fill="#e4dfd1" />
  </g>
);

/** Endless machine hall: ribs, light shafts, gears that start turning when the lever drops. */
export const labFar = (power: number, frame: number) => (view: Rect): ReactNode => (
  <g>
    <defs>
      <linearGradient id="lab-rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#dcdad0" /><stop offset="0.25" stopColor="#b9bab4" /><stop offset="1" stopColor="#9fa19c" /></linearGradient>
      <linearGradient id="lab-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
    </defs>
    {steps(view.x - 1700, view.x + view.width, 1700).map((i) => {
      const x = i * 1700;
      const r = 300 + rand(`gear-${i}`) * 220;
      return (
        <g key={i}>
          <rect x={x + 330} y={-3300} width={1080} height={2000} rx={540} fill="#e9e7dd" stroke="#adaea7" strokeWidth={30} />
          <Gear x={x + 870} y={-2100 - rand(`gy-${i}`) * 400} r={r} turn={(i % 2 ? 1 : -1) * power * frame * 0.9} fill="#b7b8b1" />
          <rect x={x} y={-4600} width={230} height={4700} fill="url(#lab-rib)" />
          <rect x={x - 50} y={-60} width={330} height={120} fill="#8c8e89" />
          {steps(0, 4000, 420).map((k) => <circle key={k} cx={x + 115} cy={-300 - k * 420} r={16} fill="#7f817c" />)}
          <path d={`M${x + 520} -4600L${x + 1180} -4600L${x + 760} 0H${x - 380}Z`} fill="url(#lab-shaft)" opacity={n(0.12 + 0.4 * power)} />
          <circle cx={x + 115} cy={-1500} r={52} fill={power > 0.5 ? "#ffffff" : "#8c8e89"} />
        </g>
      );
    })}
    <rect x={n(view.x)} y={-1130} width={n(view.width)} height={90} fill="#a5a7a1" /><path d={`M${n(view.x)} -1122h${n(view.width)}`} stroke="#ffffff" strokeWidth={12} opacity={0.6} />
    <rect x={n(view.x)} y={-3560} width={n(view.width)} height={150} fill="#8f918c" /><path d={`M${n(view.x)} -3545h${n(view.width)}`} stroke={THEME.rim} strokeWidth={14} opacity={0.6} />
  </g>
);
