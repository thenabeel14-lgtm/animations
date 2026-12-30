import type { ReactNode } from "react";
import { clamp, n, vec, type Vec } from "../core";
import { circle, Cluster, INK, P, poly, SKIN, Solid, useFlat, useKey } from "./shape";

const RAD = Math.PI / 180;
/** The camera looks down a touch, so rings around the head curve. */
const PITCH = 0.16;

export interface Head {
  R: number;
  /** Degrees. 0 looks at us, 90 to the right, 180 away. */
  yaw: number;
  /** Stretch of the skull. */
  hx: number;
  hy: number;
  /** A spot on the head: degrees around, degrees up, distance (1 is the surface). */
  p: (az: number, el: number, r?: number) => Vec & { z: number };
}

export const makeHead = (R: number, yaw: number, hx = 1, hy = 1): Head => ({
  R, yaw, hx, hy,
  p: (az, el, r = 1) => {
    const a = (az + yaw) * RAD;
    const flat = r * R * Math.cos(el * RAD);
    const z = flat * Math.cos(a);
    return { x: flat * Math.sin(a) * hx, y: (-r * R * Math.sin(el * RAD) + z * PITCH) * hy, z };
  },
});

const wrap = (az: number) => ((((az + 180) % 360) + 360) % 360) - 180;

// ---------- hair ----------

/** Hair lying on the skull. `line` gives how low it goes at each angle from the front (0) to the back (180). */
export const HairShell = ({ h, fill, line, grow = 1.05 }: { h: Head; fill: string; line: (az: number) => number; grow?: number }) => {
  const at = (s: number) => {
    const az = wrap(s - h.yaw);
    return { p: h.p(az, line(Math.abs(az)), grow), el: line(Math.abs(az)) };
  };
  const edge: Vec[] = [];
  for (let s = -90; s <= 90; s += 5) edge.push(at(s).p);
  const big = at(90).el + at(-90).el < 0 ? 1 : 0;
  const r = h.R * grow;
  return <Solid d={`${poly(edge)}A${n(r * h.hx)} ${n(r * h.hy)} 0 ${big} 0 ${P(edge[0])}Z`} fill={fill} rim={0.22} shade={0.3} />;
};

export interface Spike { az: number; el: number; w: number; tip: [az: number, el: number, r: number] }

/** The base sits square to the spike as we see it, so it never turns paper thin at the side of the head. */
const spikePath = (h: Head, s: Spike) => {
  const [c, t] = [h.p(s.az, s.el, 0.98), h.p(...s.tip)];
  const d = vec(t.x - c.x, t.y - c.y);
  const l = Math.max(1, Math.hypot(d.x, d.y));
  const u = vec(d.x / l, d.y / l);
  const w = s.w * RAD * h.R;
  const [a, b] = [vec(c.x + u.y * w, c.y - u.x * w), vec(c.x - u.y * w, c.y + u.x * w)];
  // Pointing straight at us or away: nothing to see but a stray tile.
  if (l < w * 1.35) return "";
  const root = vec(c.x - u.x * w * 1.1, c.y - u.y * w * 1.1);
  // Both edges swell on the same side, which gives each spike a little hook.
  const bow = (e: Vec, k: number) => vec(e.x + d.x * 0.5 + (c.x - e.x) * 0.3 + u.y * w * k, e.y + d.y * 0.5 + (c.y - e.y) * 0.3 - u.x * w * k);
  const k = s.tip[0] >= 0 ? 0.22 : -0.22;
  return `M${P(a)}Q${P(bow(a, k))} ${P(t)}Q${P(bow(b, k))} ${P(b)}Q${P(root)} ${P(a)}Z`;
};

/** `side` picks the spikes in front of the skull or behind it. */
export const Spikes = ({ h, list, fill, side }: { h: Head; list: Spike[]; fill: string; side: "front" | "back" }) => (
  <Cluster fill={fill} shade={0.2} items={list.filter((s) => (h.p(s.az, s.el).z > -0.02 * h.R) === (side === "front")).map((s) => spikePath(h, s)).filter(Boolean)} />
);

export const Puffs = ({ h, list, fill, side }: { h: Head; list: [az: number, el: number, r: number, out?: number][]; fill: string; side: "front" | "back" }) => (
  <Cluster fill={fill} items={list
    .map(([az, el, r, out]) => ({ c: h.p(az, el, out ?? 1.08), r: r * h.R }))
    .filter(({ c }) => (c.z > 0.16 * h.R) === (side === "front"))
    .sort((a, b) => a.c.z - b.c.z)
    .map(({ c, r }) => circle(c, r))} />
);

// ---------- hats ----------

export interface HatShift { x?: number; y?: number; rot?: number }

export const HatGroup = ({ h, tilt = 0, shift, children }: { h: Head; tilt?: number; shift?: HatShift; children: ReactNode }) => (
  <g transform={`translate(${n((shift?.x ?? 0) * h.R)} ${n((shift?.y ?? 0) * h.R)}) rotate(${n(tilt + (shift?.rot ?? 0))} 0 ${n(-h.R * 0.7)})`}>{children}</g>
);

const ring = (h: Head, el: number, grow: number) => ({
  left: h.p(-90 - h.yaw, el, grow), right: h.p(90 - h.yaw, el, grow),
  front: Array.from({ length: 31 }, (_, i) => h.p(90 - i * 6 - h.yaw, el, grow)),
});

const dome = (h: Head, el: number, grow: number, height: number, bulge = 1) => {
  const r = ring(h, el, grow);
  const [w, y, H] = [r.right.x, r.right.y, height * h.R * h.hy];
  return `M${P(r.left)}C${n(-w * 1.04 * bulge)} ${n(y - H * 0.62)} ${n(-w * 0.62 * bulge)} ${n(y - H)} 0 ${n(y - H)}` +
    `C${n(w * 0.62 * bulge)} ${n(y - H)} ${n(w * 1.04 * bulge)} ${n(y - H * 0.62)} ${P(r.right)}` + r.front.map((p) => `L${P(p)}`).join("") + "Z";
};

export interface CapStyle {
  colour: string;
  under: string;
  /** Where the brim points: 0 front, 180 backwards. */
  brimAz: number;
  brim: number;
  el?: number;
  height?: number;
  badge?: (h: Head) => ReactNode;
}

const Brim = ({ h, c }: { h: Head; c: CapStyle }) => {
  const el = c.el ?? 36;
  const grow = 1.07;
  const edge = (az: number, out: number) => {
    const a = (az + h.yaw) * RAD;
    const base = h.p(az, el, grow);
    return vec(base.x + Math.sin(a) * out * h.hx, base.y + (Math.cos(a) * 0.3 + 0.1) * out);
  };
  const ts = Array.from({ length: 33 }, (_, i) => -66 + i * 4.125).filter((t) => Math.cos((c.brimAz + t + h.yaw) * RAD) * (Math.cos((c.brimAz + h.yaw) * RAD) > -0.01 ? 1 : -1) > -0.12);
  const outer = ts.map((t) => edge(c.brimAz + t, c.brim * h.R * Math.cos((t / 66) * 90 * RAD) ** 0.55));
  const inner = [...ts].reverse().map((t) => edge(c.brimAz + t, 0));
  return <Solid d={`${poly(outer)}${inner.map((p) => `L${P(p)}`).join("")}Z`} fill={c.under} rim={0.6} />;
};

export const Cap = ({ h, c, side }: { h: Head; c: CapStyle; side: "front" | "back" }) => {
  const el = c.el ?? 36;
  const brimInFront = Math.cos((c.brimAz + h.yaw) * RAD) > 0;
  if (side === "back") return brimInFront ? null : <Brim h={h} c={c} />;
  const top = ring(h, el, 1.07).right.y - (c.height ?? 0.62) * h.R * h.hy;
  const seam = (az: number) => {
    const a = (az + h.yaw) * RAD;
    if (Math.cos(a) < 0.05) return null;
    const foot = h.p(az, el, 1.07);
    return <path key={az} d={`M0 ${n(top)}Q${n(foot.x * 1.02)} ${n(top + (foot.y - top) * 0.28)} ${P(foot)}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />;
  };
  return (
    <>
      <Solid d={dome(h, el, 1.07, c.height ?? 0.62)} fill={c.colour}>
        {[-90, -30, 30, 90, 150, 210].map(seam)}
        {c.badge?.(h)}
        {/* The gap and strap opposite the brim. */}
        {Math.cos((c.brimAz + 180 + h.yaw) * RAD) > 0.3 ? <StrapGap h={h} az={c.brimAz + 180} el={el} strap={c.under} /> : null}
      </Solid>
      <Solid d={`M-15 ${n(top + 2)}a15 11 0 1 1 30 0Z`} fill={c.colour} line={7} />
      {brimInFront ? <Brim h={h} c={c} /> : null}
    </>
  );
};

const StrapGap = ({ h, az, el, strap }: { h: Head; az: number; el: number; strap: string }) => {
  const [a, b] = [h.p(az - 26, el, 1.07), h.p(az + 26, el, 1.07)];
  const top = h.p(az, el, 1.07).y - h.R * 0.3;
  return (
    <>
      <path d={`M${P(a)}Q${n(a.x)} ${n(top)} ${n((a.x + b.x) / 2)} ${n(top)}Q${n(b.x)} ${n(top)} ${P(b)}Z`} fill={INK} />
      <path d={`M${n(a.x)} ${n(a.y - 9)}Q${n((a.x + b.x) / 2)} ${n(h.p(az, el, 1.07).y - 4)} ${n(b.x)} ${n(b.y - 9)}`} stroke={strap} strokeWidth={15} fill="none" />
    </>
  );
};

/** Small knitted hat that sits on top of the skull. */
export const Beanie = ({ h, colour, dark }: { h: Head; colour: string; dark: string }) => {
  const el = 55;
  const r = ring(h, el, 1.1);
  const low = r.front.map((p) => vec(p.x * 1.05, p.y + 8));
  const high = [...r.front].reverse().map((p) => vec(p.x * 1.02, p.y - h.R * 0.2));
  return (
    <>
      <Solid d={dome(h, el, 1.08, 0.5)} fill={colour}>
        {[-60, -30, 0, 30, 60].map((s) => <path key={s} d={`M${n(s * 0.25)} ${n(-h.R * 1.5)}Q${n(s * 0.012 * h.R)} ${n(-h.R * 1.15)} ${n(s * 0.0112 * h.R)} ${n(-h.R * 0.7)}`} stroke={INK} strokeWidth={5} opacity={0.22} fill="none" />)}
      </Solid>
      <Solid d={`${poly(low)}${high.map((p) => `L${P(p)}`).join("")}Z`} fill={dark}>
        {Array.from({ length: 13 }, (_, i) => -84 + i * 14).map((s) => {
          const q = h.p(s - h.yaw, el, 1.1);
          return <path key={s} d={`M${n(q.x * 1.03)} ${n(q.y - h.R * 0.22)}v${n(h.R * 0.3)}`} stroke={INK} strokeWidth={5} opacity={0.3} />;
        })}
      </Solid>
    </>
  );
};

/** Peaked uniform cap: hard visor, dark band, crown that flares out and up at the front. */
export const PeakedCap = ({ h, colour, gold }: { h: Head; colour: string; gold: string }) => {
  const el = 33;
  const r = ring(h, el, 1.06);
  const [w, y] = [r.right.x, r.right.y];
  const lean = Math.sin(h.yaw * RAD) * h.R * 0.2;
  const [bt, ct] = [y - h.R * 0.3, y - h.R * 0.78];
  const front = Math.cos(h.yaw * RAD);
  const badge = h.p(0, el, 1.06);
  return (
    <>
      <Solid fill={colour} d={`M${n(-w)} ${n(bt)}C${n(-w * 1.42)} ${n(bt - 14)} ${n(-w * 1.5 + lean * 0.3)} ${n(ct + 20 + Math.max(0, lean) * 0.6)} ${n(-w * 1.2 + lean)} ${n(ct + 4 + Math.max(0, lean) * 0.5)}` +
        `Q${n(lean)} ${n(ct - h.R * 0.3)} ${n(w * 1.2 + lean)} ${n(ct + 4 - Math.max(0, lean) * 0.35)}C${n(w * 1.5 + lean * 0.3)} ${n(ct + 20)} ${n(w * 1.42)} ${n(bt - 14)} ${n(w)} ${n(bt)}Q0 ${n(bt + 34)} ${n(-w)} ${n(bt)}Z`} />
      <Solid fill="#0F1C2E" d={`${poly(r.front)}L${n(-w)} ${n(bt)}Q0 ${n(bt + 40)} ${n(w)} ${n(bt)}Z`} rim={0.3} />
      {front > -0.2 ? (
        <>
          <Brim h={h} c={{ colour, under: "#0B0D12", brimAz: 0, brim: 0.42, el }} />
          <path d={poly([-62, -40, -20, 0, 20, 40, 62].map((a) => h.p(a, el, 1.09)).filter((p) => p.z > 0).map((p) => vec(p.x, p.y - 8)))} stroke={gold} strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform={`translate(${n(badge.x + lean * 0.4)} ${n(y - h.R * 0.34)}) scale(${n(Math.max(0.45, front))} 1)`}>
            <Solid fill={gold} line={7} d="M0 -48L15 -22L44 -26L34 4L40 32L0 46L-40 32L-34 4L-44 -26L-15 -22Z" />
            <path d="M8 -20L-13 8H0L-7 30L15 -2H2Z" fill={INK} />
          </g>
        </>
      ) : null}
    </>
  );
};

// ---------- face ----------

export type Mouth = "smirk" | "grin" | "smile" | "scream" | "oh" | "flat" | "frown" | "wavy" | "grit" | "tongue" | "blow";

export interface Expression {
  /** Openness of the left and right eye (as we see them). */
  eyes: [number, number];
  pupil: number;
  gaze: [number, number];
  /** Tilt of the upper lid, degrees. Positive looks angry. */
  lid: number;
  /** Lift (in head radii) and tilt (degrees, positive is angry) for each brow. */
  brows: [[lift: number, tilt: number], [lift: number, tilt: number]];
  mouth: Mouth;
  fx?: ("sweat" | "spiral" | "stars" | "boom" | "maths" | "steam" | "bulb" | "notes" | "zzz")[];
  hat?: HatShift;
  hair?: "up";
}

export interface FaceStyle {
  brow: string;
  browWidth: number;
  eye?: number;
  lashes?: boolean;
  glasses?: boolean;
  /** Covers the mouth. */
  moustache?: (h: Head) => ReactNode;
  cheeks?: ReactNode;
  mouthEl?: number;
}

const Spiral = ({ r }: { r: number }) => {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const a = i * 0.3;
    return vec((Math.cos(a) * r * i) / 59, (Math.sin(a) * r * i) / 59);
  });
  return <path d={poly(pts)} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
};

const Eye = ({ h, i, e, f }: { h: Head; i: 0 | 1; e: Expression; f: FaceStyle }) => {
  const id = useKey();
  const az = i ? 23 : -23;
  const turn = Math.cos((az + h.yaw) * RAD);
  if (turn < 0.15) return null;
  const c = h.p(az, 1);
  const size = (f.eye ?? 1) * h.R;
  const rx = 0.185 * size * Math.max(0.42, turn);
  const ry = 0.25 * size;
  const spiral = e.fx?.includes("spiral");
  const open = e.eyes[i];
  const way = i ? -1 : 1;
  const lidY = -ry + 2 * ry * (1 - clamp(open));
  const tall = Math.max(1, open);
  return (
    <g transform={`translate(${P(c)}) scale(${n(1 + (tall - 1) * 0.4)} ${n(tall)})`}>
      <clipPath id={id}><ellipse rx={n(rx)} ry={n(ry)} /></clipPath>
      <ellipse rx={n(rx)} ry={n(ry)} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <ellipse cy={n(-ry * 0.35)} rx={n(rx)} ry={n(ry)} fill="none" stroke={INK} strokeWidth={22} opacity={0.1} />
        {spiral ? <Spiral r={ry * 0.86} /> : (
          <g transform={`translate(${n(e.gaze[0] * rx * 0.5 + Math.sin(h.yaw * RAD) * rx * 0.2)} ${n(e.gaze[1] * ry * 0.45)}) scale(${n(Math.max(0.6, turn))} 1)`}>
            <circle r={n(0.115 * size * e.pupil)} fill={INK} />
            <circle cx={n(-0.036 * size * e.pupil)} cy={n(-0.042 * size * e.pupil)} r={n(0.036 * size * e.pupil)} fill="#fff" />
          </g>
        )}
        {open < 0.99 && !spiral ? (
          <g transform={`translate(0 ${n(lidY)}) rotate(${n(e.lid * way)})`}>
            <rect x={-90} y={-160} width={180} height={160} fill="#EDEFF3" />
            <path d="M-90 0H90" stroke={INK} strokeWidth={11} />
          </g>
        ) : null}
      </g>
      <ellipse rx={n(rx)} ry={n(ry)} fill="none" stroke={INK} strokeWidth={7.5} />
      {f.lashes ? (
        <path d={`M${n(-way * rx * 0.94)} ${n(-ry * 0.42)}l${n(-way * 19)} -13M${n(-way * rx * 0.74)} ${n(-ry * 0.74)}l${n(-way * 14)} -19`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      ) : null}
    </g>
  );
};

const MOUTHS: Record<Mouth, ReactNode> = {
  smirk: <path d="M-46 6C-14 26 28 20 50 -18" />,
  smile: <path d="M-44 -6Q0 38 44 -6" />,
  flat: <path d="M-36 4H36" />,
  frown: <path d="M-42 18Q0 -20 42 18" />,
  wavy: <path d="M-50 6Q-38 -14 -25 4T0 4T25 4T50 4" />,
  grin: <OpenMouth d="M-56 -14Q0 2 56 -14Q50 48 0 50Q-50 48 -56 -14Z" teeth="M-60 -20H60V8H-60Z" tongue={[8, 48, 30, 18]} />,
  scream: <OpenMouth d="M-44 -26Q0 -46 44 -26Q58 26 40 62Q0 84 -40 62Q-58 26 -44 -26Z" teeth="M-60 -44H60V-14H-60Z" tongue={[0, 66, 32, 24]} />,
  oh: <OpenMouth d="M0 -22C26 -22 28 34 0 34C-28 34 -26 -22 0 -22Z" />,
  tongue: <OpenMouth d="M-44 -4Q0 8 44 -4Q36 34 0 34Q-36 34 -44 -4Z" tongue={[20, 40, 20, 30]} out />,
  blow: <OpenMouth d="M0 -12C16 -12 16 14 0 14C-16 14 -16 -12 0 -12Z" />,
  grit: (
    <>
      <path d="M-54 -16Q0 -26 54 -16Q60 8 52 26Q0 34 -52 26Q-60 8 -54 -16Z" fill="#fff" />
      <path d="M-55 5Q0 0 55 5M-28 -20V28M0 -22V30M28 -20V28" strokeWidth={5} />
    </>
  ),
};

function OpenMouth({ d, teeth, tongue, out }: { d: string; teeth?: string; tongue?: [number, number, number, number]; out?: boolean }) {
  const id = useKey();
  const lick = tongue ? <ellipse cx={tongue[0]} cy={tongue[1]} rx={tongue[2]} ry={tongue[3]} fill="#F0717B" stroke={out ? INK : "none"} strokeWidth={6} /> : null;
  return (
    <>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill="#5B1220" stroke="none" />
      <g clipPath={`url(#${id})`} stroke="none">{out ? null : lick}{teeth ? <path d={teeth} fill="#fff" /> : null}</g>
      <path d={d} fill="none" />
      {out ? lick : null}
    </>
  );
}

const Brows = ({ h, e, f }: { h: Head; e: Expression; f: FaceStyle }) => (
  <>
    {([0, 1] as const).map((i) => {
      const az = i ? 24 : -24;
      const turn = Math.cos((az + h.yaw) * RAD);
      if (turn < 0.15) return null;
      const c = h.p(az, 22);
      const [lift, tilt] = e.brows[i];
      const w = 0.2 * h.R * Math.max(0.5, turn);
      return (
        <g key={i} transform={`translate(${n(c.x)} ${n(c.y - lift * h.R)}) rotate(${n(tilt * (i ? -1 : 1))})`}>
          <path d={`M${n(-w)} 6Q0 ${n(-w * 0.45)} ${n(w)} 4`} fill="none" stroke={INK} strokeWidth={f.browWidth + 9} strokeLinecap="round" />
          <path d={`M${n(-w)} 6Q0 ${n(-w * 0.45)} ${n(w)} 4`} fill="none" stroke={f.brow} strokeWidth={f.browWidth} strokeLinecap="round" />
        </g>
      );
    })}
  </>
);

const Glasses = ({ h }: { h: Head }) => {
  const lens = ([-23, 23] as const).map((az) => ({ c: h.p(az, 1), k: Math.cos((az + h.yaw) * RAD) })).filter((l) => l.k > 0.1);
  const r = 0.335 * h.R;
  const ear = h.p(90, 2);
  const near = h.p(-90, 2);
  return (
    <g fill="none" stroke={INK}>
      {near.z > 0 ? <path d={`M${n(lens[0].c.x - r * lens[0].k)} ${n(lens[0].c.y - 8)}L${P(near)}`} strokeWidth={13} /> : null}
      {near.z <= 0.01 && ear.z <= 0.01 ? null : null}
      {lens.length === 2 ? <path d={`M${n(lens[0].c.x + r * lens[0].k)} ${n(lens[0].c.y - 6)}Q${n((lens[0].c.x + lens[1].c.x) / 2)} ${n(lens[0].c.y - 26)} ${n(lens[1].c.x - r * lens[1].k)} ${n(lens[1].c.y - 6)}`} strokeWidth={15} /> : null}
      {lens.map(({ c, k }, i) => (
        <g key={i} transform={`translate(${P(c)}) scale(${n(Math.max(0.45, k))} 1)`}>
          <circle r={r} fill="#48CAE4" fillOpacity={0.16} strokeWidth={17} />
          <circle r={r - 11} stroke="#fff" strokeWidth={4} opacity={0.35} />
          <path d={`M${n(-r * 0.62)} ${n(r * 0.1)}L${n(r * 0.02)} ${n(-r * 0.66)}`} stroke="#fff" strokeWidth={12} opacity={0.85} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

const FX = ({ h, e }: { h: Head; e: Expression }) => {
  const R = h.R;
  const has = (k: NonNullable<Expression["fx"]>[number]) => e.fx?.includes(k);
  const drop = (x: number, y: number, s: number, rot: number) => (
    <g key={`${x}${y}`} transform={`translate(${n(x * R)} ${n(y * R)}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -30C12 -8 20 2 20 14A20 20 0 0 1 -20 14C-20 2 -12 -8 0 -30Z" fill="#8FD9F2" stroke={INK} strokeWidth={6} />
      <path d="M-9 14A10 10 0 0 0 -2 23" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      {has("sweat") ? [drop(-1.24, -0.3, 1.05, -38), drop(-1.3, 0.16, 0.75, -62), drop(1.24, -0.34, 1.05, 38), drop(1.32, 0.12, 0.75, 62)] : null}
      {has("stars") ? [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        return <path key={i} transform={`translate(${n(Math.cos(a) * R * 1.18)} ${n(-R * 1.18 + Math.sin(a) * R * 0.26)}) rotate(${i * 25}) scale(${1 + 0.25 * Math.sin(a)})`} d="M0 -27L8 -9L27 -8L12 5L17 24L0 13L-17 24L-12 5L-27 -8L-8 -9Z" fill="#FFD166" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      }) : null}
      {has("boom") ? [-64, -38, 38, 64].map((a) => <path key={a} d={`M${n(Math.sin(a * RAD) * R * 1.35)} ${n(-Math.cos(a * RAD) * R * 1.35)}L${n(Math.sin(a * RAD) * R * 1.62)} ${n(-Math.cos(a * RAD) * R * 1.62)}`} stroke="#FFB703" strokeWidth={13} strokeLinecap="round" />) : null}
      {has("steam") ? [-1, 1].map((s) => <g key={s} transform={`translate(${n(s * R * 1.12)} ${n(-R * 0.1)}) scale(${s} 1)`}><Cluster fill="#E8EBF0" line={6} items={[circle(vec(24, 0), 17), circle(vec(54, -14), 23), circle(vec(86, -30), 15)]} /></g>) : null}
      {has("maths") ? <g fontFamily={`"Baloo 2 Variable"`} fontWeight={700} fontSize={R * 0.31} fill="#0B7A75"><text x={R * 1.0} y={-R * 1.02} transform={`rotate(10 ${R} ${-R})`}>v²/2g</text><text x={-R * 1.62} y={-R * 0.96} transform={`rotate(-12 ${-R * 1.4} ${-R})`}>sin θ</text></g> : null}
      {has("bulb") ? (
        <g transform={`translate(${n(R * 1.16)} ${n(-R * 1.12)}) rotate(16)`}>
          <circle r={64} fill="#FFD166" opacity={0.55} filter="url(#cast-glow)" />
          <path d="M-18 26C-18 8 -36 2 -36 -20A36 36 0 0 1 36 -20C36 2 18 8 18 26Z" fill="#FFE08A" stroke={INK} strokeWidth={7} />
          <path d="M-16 32H16M-12 43H12" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      {has("notes") ? <g fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round">{[-20, 0, 20].map((a) => <path key={a} d={`M${n(R * 0.9)} ${n(R * 0.42)}m${n(Math.cos(a * RAD) * 44)} ${n(Math.sin(a * RAD) * 44)}l${n(Math.cos(a * RAD) * 40)} ${n(Math.sin(a * RAD) * 40)}`} />)}</g> : null}
    </g>
  );
};

export const Ear = ({ h, az }: { h: Head; az: number }) => {
  const c = h.p(az, -6, 1.0);
  return <Solid d={circle(vec(c.x, c.y), h.R * 0.16)} fill={SKIN} line={8} />;
};

export interface HeadParts {
  back?: (h: Head, e: Expression, hat: HatShift) => ReactNode;
  front?: (h: Head, e: Expression, hat: HatShift) => ReactNode;
  hat?: (h: Head, e: Expression, hat: HatShift, side: "front" | "back") => ReactNode;
  face: FaceStyle;
  ears?: boolean;
}

export const HeadRig = ({ h, e, parts, hat }: { h: Head; e: Expression; parts: HeadParts; hat: HatShift }) => {
  const flat = useFlat();
  const away = Math.cos(h.yaw * RAD) < 0;
  const mouth = h.p(0, parts.face.mouthEl ?? -29);
  const turn = Math.cos(h.yaw * RAD);
  const ears = parts.ears === false ? [] : [-90, 90];
  const inFront = (az: number) => h.p(az, 0).z > 0.1 * h.R;
  return (
    <g>
      {parts.hat?.(h, e, hat, "back")}
      {parts.back?.(h, e, hat)}
      {ears.filter((az) => !inFront(az)).map((az) => <Ear key={az} h={h} az={az} />)}
      <Solid d={`M${n(-h.R * h.hx)} 0a${n(h.R * h.hx)} ${n(h.R * h.hy)} 0 1 1 ${n(2 * h.R * h.hx)} 0a${n(h.R * h.hx)} ${n(h.R * h.hy)} 0 1 1 ${n(-2 * h.R * h.hx)} 0Z`} fill={SKIN} line={10} shade={0.2} />
      {!away && !flat ? (
        <>
          {parts.face.cheeks ? <g transform={`translate(${P(h.p(0, -8))}) scale(${n(turn)} 1)`}>{parts.face.cheeks}</g> : null}
          <Eye h={h} i={0} e={e} f={parts.face} />
          <Eye h={h} i={1} e={e} f={parts.face} />
          <g transform={`translate(${P(mouth)}) scale(${n(Math.max(0.42, turn) * (h.R / 165))} ${n(h.R / 165)})`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">{MOUTHS[e.mouth]}</g>
          {parts.face.glasses ? <Glasses h={h} /> : null}
        </>
      ) : null}
      {parts.front?.(h, e, hat)}
      {ears.filter(inFront).map((az) => <Ear key={az} h={h} az={az} />)}
      {!away ? parts.face.moustache?.(h) : null}
      {parts.hat?.(h, e, hat, "front")}
      {!away && !flat ? <Brows h={h} e={e} f={parts.face} /> : null}
      {flat ? null : <FX h={h} e={e} />}
    </g>
  );
};
