import type { ReactNode } from "react";
import { CAST, CastDefs, CastRig, INFO, Silhouette, skullTop, type CastName, type Character } from "../engine/cast";
import { HeadRig, makeHead } from "../engine/cast/head";
import { INK } from "../engine/cast/shape";
import { vec } from "../engine/core";

const FONT = "'Baloo 2 Variable', 'Baloo 2', sans-serif";
const SOFT = "#5C6470";
const max: Character = CAST.max;
const maxPoses = max.poses ?? {};
const NAMES = Object.keys(CAST) as CastName[];
const SIDE = NAMES.slice(1);

const T = ({ x, y, s, w = 500, c = INK, a = "start", children }: { x: number; y: number; s: number; w?: number; c?: string; a?: "start" | "middle" | "end"; children: ReactNode }) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily={FONT}>{children}</text>
);
const Card = ({ x, y, w, h, n: num, title }: { x: number; y: number; w: number; h: number; n: number; title: string }) => (
  <>
    <rect x={x} y={y + 8} width={w} height={h} rx={28} fill={INK} opacity={0.08} />
    <rect x={x} y={y} width={w} height={h} rx={28} fill="#FBFAF6" stroke={INK} strokeOpacity={0.14} strokeWidth={3} />
    <T x={x + 36} y={y + 58} s={42} w={700}>{num}. {title}</T>
  </>
);

/** Head only, centred on (0, 0). */
export const Bust = ({ c, expression, yaw = 14 }: { c: Character; expression: string; yaw?: number }) => {
  const e = c.expressions[expression];
  return <HeadRig h={makeHead(c.build.R, yaw)} e={e} parts={c.head} hat={e.hat ?? {}} />;
};

const Swatches = ({ x, y, list, size, labels }: { x: number; y: number; list: string[]; size: number; labels?: boolean }) => (
  <>
    {list.map((hex, i) => (
      <g key={hex} transform={`translate(${x + i * (labels ? size * 3.9 : size * 1.18)} ${y})`}>
        <rect width={size} height={size} rx={size * 0.24} fill={hex} stroke={INK} strokeOpacity={0.45} strokeWidth={3} />
        {labels ? <T x={size + 12} y={size * 0.68} s={25} w={600}>{hex}</T> : null}
      </g>
    ))}
  </>
);

const VIEWS: [string, number][] = [["front", 0], ["3/4 hero", 38], ["side", 90], ["back", 180]];
const MAX_FACES = ["Smug Genius", "Pure Panic", "Mind Blown", "Calculating", "Determined", "Dizzy"];
const LINE_X: Record<CastName, number> = { max: 190, gizmo: 445, maya: 712, tank: 1088, zippy: 1438, bolt: 1694 };

export const Board = () => {
  const [s1, s2, s3] = [{ x: 60, y: 130, w: 3720, h: 840 }, { x: 60, y: 1000, w: 1970, h: 1115 }, { x: 2060, y: 1000, w: 1720, h: 1115 }];
  const floor = s2.y + 780;
  const k = 0.53;
  const maxTop = skullTop(max);
  return (
    <svg viewBox="0 0 3840 2160" width="100%" height="100%" style={{ display: "block", background: "#EFECE4" }}>
      <CastDefs />
      <T x={64} y={92} s={74} w={800}>the cast</T>
      <T x={360} y={90} s={36} c={SOFT}>approved and locked, 30 december 2026</T>

      <Card {...s1} n={1} title="max, the reckless test pilot" />
      {VIEWS.map(([label, yaw], i) => (
        <g key={label} transform={`translate(${230 + i * 300} ${s1.y + 716})`}>
          <g transform="scale(0.6)"><CastRig character={max} expression={i === 0 ? "Happy" : "Smug Genius"} facing={yaw} /></g>
          <T x={0} y={48} s={29} w={600} c={SOFT} a="middle">{label}</T>
        </g>
      ))}
      <Swatches x={96} y={s1.y + 776} list={INFO.max.colours} size={42} labels />
      {Object.entries(maxPoses).map(([label, p], i) => (
        <g key={label} transform={`translate(${[1490, 1830, 2230, 2600][i]} ${s1.y + 716})`}>
          <g transform="scale(0.55)"><CastRig character={max} {...p} /></g>
          <T x={0} y={48} s={29} w={600} c={SOFT} a="middle">{label.toLowerCase()}</T>
        </g>
      ))}
      {MAX_FACES.map((f, i) => (
        <g key={f} transform={`translate(${2960 + (i % 3) * 300} ${s1.y + 300 + Math.floor(i / 3) * 372})`}>
          <g transform={`scale(${f === "Mind Blown" ? 0.5 : 0.56})`}><Bust c={max} expression={f} /></g>
          <T x={0} y={132} s={29} w={600} c={SOFT} a="middle">{f.toLowerCase()}</T>
        </g>
      ))}

      <Card {...s2} n={2} title="line-up" />
      {[0, 0.25, 0.5, 0.75, 1, 1.25].map((r) => (
        <g key={r}>
          <path d={`M${s2.x + 40} ${floor - r * maxTop * k}H${s2.x + s2.w - 40}`} stroke={INK} strokeWidth={r === 0 || r === 1 ? 4 : 2} strokeDasharray={r === 0 ? undefined : "4 14"} strokeLinecap="round" opacity={r === 0 ? 0.8 : 0.4} />
          {r ? <T x={s2.x + s2.w - 40} y={floor - r * maxTop * k - 10} s={24} w={600} c={SOFT} a="end">{r === 1 ? "1.00 max" : r.toFixed(2)}</T> : null}
        </g>
      ))}
      {NAMES.map((name) => {
        const c: Character = CAST[name];
        return (
          <g key={name} transform={`translate(${s2.x + LINE_X[name]} ${floor})`}>
            <g transform={`scale(${k})`}><CastRig character={c} expression={name === "max" ? "Smug Genius" : Object.keys(c.expressions)[name === "gizmo" ? 1 : 0]} facing={14} prop /></g>
            <T x={0} y={50} s={31} w={800} a="middle">{name === "gizmo" ? "GIZMO" : name === "bolt" ? "BOLT" : INFO[name].name}</T>
            <T x={0} y={80} s={24} w={600} c={SOFT} a="middle">{(skullTop(c) / maxTop).toFixed(2)}x</T>
          </g>
        );
      })}
      <T x={s2.x + 40} y={floor + 246} s={27} w={600} c={SOFT}>black</T>
      <T x={s2.x + 40} y={floor + 276} s={27} w={600} c={SOFT}>shape</T>
      <T x={s2.x + 40} y={floor + 306} s={27} w={600} c={SOFT}>test</T>
      <Silhouette on>
        {NAMES.map((name) => (
          <g key={name} transform={`translate(${s2.x + LINE_X[name]} ${floor + 314}) scale(0.17)`}>
            <CastRig character={CAST[name]} expression={Object.keys(CAST[name].expressions)[name === "gizmo" || name === "max" ? 1 : 0].replace("Pure Panic", "Smug Genius")} facing={38} shadow={false} prop />
          </g>
        ))}
      </Silhouette>

      <Card {...s3} n={3} title="side cast, faces and props" />
      {SIDE.map((name, i) => {
        const c: Character = CAST[name];
        const y = s3.y + 96 + i * 201;
        return (
          <g key={name}>
            {i ? <path d={`M${s3.x + 36} ${y - 6}H${s3.x + s3.w - 36}`} stroke={INK} strokeWidth={2} opacity={0.14} /> : null}
            <T x={s3.x + 36} y={y + 54} s={36} w={800}>{INFO[name].name}</T>
            <T x={s3.x + 36} y={y + 88} s={26} w={600} c={SOFT}>{INFO[name].line}</T>
            <T x={s3.x + 36} y={y + 118} s={24} c={SOFT}>{INFO[name].role}</T>
            <Swatches x={s3.x + 36} y={y + 138} list={INFO[name].colours} size={34} />
            {Object.keys(c.expressions).map((f, j) => (
              <g key={f} transform={`translate(${s3.x + 566 + j * 250} ${y + (name === "bolt" ? 102 : name === "maya" ? 86 : 98)})`}>
                <g transform={`scale(${(name === "maya" ? 55 : name === "bolt" ? 58 : 62) / c.build.R})`}><Bust c={c} expression={f} yaw={name === "bolt" ? 8 : 14} /></g>
                <T x={0} y={(name === "bolt" ? 102 : name === "maya" ? 86 : 98) * -1 + 188} s={24} w={600} c={SOFT} a="middle">{f.toLowerCase()}</T>
              </g>
            ))}
            <g transform={`translate(${s3.x + 1582} ${y + (name === "tank" ? 30 : name === "gizmo" ? 128 : name === "maya" ? 128 : name === "bolt" ? 134 : 104)}) scale(${name === "gizmo" ? 0.56 : name === "tank" ? 0.56 : 0.76})`}>
              {c.prop?.([vec(0, 0), vec(name === "maya" ? -34 : name === "zippy" ? -88 : 0, 0)], 0, "under")}
            </g>
          </g>
        );
      })}
    </svg>
  );
};
