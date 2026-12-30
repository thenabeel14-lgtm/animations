import type { ReactNode } from "react";
import { add, clamp, lerp, mul, n, rotate, sub, unit, vec, type Vec } from "../core";
import { makeHead, HeadRig, type Expression, type HatShift, type HeadParts, type Head } from "./head";
import { circle, INK, limb, part, poly, SKIN, Solid, tube, useFlat } from "./shape";

/** Body space: x to our right when they face us, y up from the floor, z forward. */
export type V3 = readonly [x: number, y: number, z: number];
export type Hand = "relaxed" | "fist" | "open" | "point" | "flat";
type Two<T> = readonly [T, T];
type PV = Vec & { z: number };

export interface Build {
  R: number;
  hip: number;
  neck: number;
  shoulder: number;
  hipHalf: number;
  waist: number;
  depth: number;
  limbW: number;
  arm: number;
  leg: number;
  shoe: number;
  hand: number;
  headLift: number;
}

export interface Pose {
  hip?: V3;
  /** Degrees. Forward, and to our right. */
  lean?: number;
  sway?: number;
  hands: Two<V3>;
  feet: Two<V3>;
  /** Toe up, degrees. */
  pitch?: Two<number>;
  splay?: Two<number>;
  elbows?: Two<V3>;
  knees?: Two<V3>;
  grip?: Two<Hand>;
  headYaw?: number;
  headTilt?: number;
  headAt?: V3;
  hat?: HatShift;
  /** 1 is normal, 0.8 is flattened. */
  squash?: number;
  airborne?: boolean;
}

export interface Torso {
  L: number;
  yaw: number;
  b: Build;
  /** A spot on the shirt: degrees around, 0 hip to 1 neck. */
  at: (az: number, u: number, grow?: number) => PV;
  half: (u: number) => number;
}

export interface LimbLook {
  /** Sleeve or trouser leg: how far down it goes, colour, widths at the top and at the hem. */
  cover?: { to: number; fill: string; w: [number, number]; trim?: string; stripes?: string };
  band?: { at: number; fill: string };
}
export interface ShoeLook { upper: string; sole: string; toe?: string; accent?: string; high?: boolean; bolt?: string }

export interface Character {
  build: Build;
  head: HeadParts;
  sleeve: LimbLook;
  trouser: LimbLook;
  pelvis: string;
  shoe: ShoeLook;
  torso: (t: Torso) => ReactNode;
  /** Long coat tails, a tail of hair and so on, behind everything. */
  behind?: (t: Torso, h: Head) => ReactNode;
  /** Drawn over the torso and under the head. */
  collar?: (t: Torso) => ReactNode;
  prop?: (hands: Two<Vec>, yaw: number, layer: "under" | "over") => ReactNode;
  expressions: Record<string, Expression>;
  stand: Pose;
  poses?: PoseSet;
}
/** Named poses, each with the angle and face it was drawn for. */
export type PoseSet = Record<string, { pose: Pose; facing: number; expression: string }>;

const RAD = Math.PI / 180;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit3 = (a: V3): V3 => mul3(a, 1 / Math.max(1e-6, Math.hypot(...a)));

/** Two bones in 3d. The joint bends towards `pole`. */
export const reach = (root: V3, target: V3, bone: number, pole: V3) => {
  const to = add3(target, mul3(root, -1));
  const dir = unit3(to);
  const d = Math.min(Math.hypot(...to), bone * 2 * 0.998);
  const side = unit3(add3(pole, mul3(dir, -dot3(pole, dir))));
  const bend = Math.sqrt(Math.max(0, bone * bone - (d * d) / 4));
  return { joint: add3(add3(root, mul3(dir, d / 2)), mul3(side, bend)), end: add3(root, mul3(dir, d)) };
};

const makeTorso = (b: Build, L: number, yaw: number): Torso => {
  const wide = (u: number) => {
    const t = clamp(u);
    return t < 0.45 ? lerp(b.waist, b.waist * 0.97, t / 0.45) : lerp(b.waist * 0.97, b.shoulder, Math.sin(((t - 0.45) / 0.55) * 90 * RAD));
  };
  const [c, s] = [Math.cos(yaw * RAD), Math.sin(yaw * RAD)];
  return {
    L, yaw, b,
    half: (u) => Math.hypot(wide(u) * c, b.depth * (0.85 + 0.15 * u) * s),
    at: (az, u, grow = 1) => {
      const [x, z] = [Math.sin(az * RAD) * wide(u) * grow, Math.cos(az * RAD) * b.depth * grow];
      return { x: x * c + z * s, y: -u * L, z: z * c - x * s };
    },
  };
};

/** Outline of a top, from the neck down to `hem` (0 is the hip, negative hangs lower). `flare` widens the bottom. */
export const topShape = (t: Torso, hem = -0.08, flare = 1, grow = 0) => {
  const y = (u: number) => -u * t.L;
  const hs = t.half(1) + grow;
  const neck = Math.min(hs * 0.62, t.b.R * 0.42 + grow);
  const right: Vec[] = [];
  for (let u = 0.9; u > 0; u -= 0.05) right.push(vec(t.half(u) + grow, y(u)));
  const foot = vec((t.half(0) + grow) * flare, y(hem));
  const left = [...right].reverse().map((p) => vec(-p.x, p.y));
  return `M${n(-neck)} ${n(y(1.02))}Q0 ${n(y(0.98))} ${n(neck)} ${n(y(1.02))}Q${n(hs)} ${n(y(1.01))} ${n(right[0].x)} ${n(right[0].y)}` +
    right.slice(1).map((p) => `L${n(p.x)} ${n(p.y)}`).join("") + `L${n(foot.x)} ${n(foot.y)}Q0 ${n(foot.y + 14)} ${n(-foot.x)} ${n(foot.y)}` +
    left.map((p) => `L${n(p.x)} ${n(p.y)}`).join("") + `Q${n(-hs)} ${n(y(1.01))} ${n(-neck)} ${n(y(1.02))}Z`;
};

const Shoe = ({ at, look, turn, pitch, size }: { at: Vec; look: ShoeLook; turn: number; pitch: number; size: number }) => {
  const s = Math.sin(turn * RAD);
  const flip = s < 0 ? -1 : 1;
  const k = Math.abs(s);
  const [x0, x1] = [-(34 + 16 * k), 36 + 62 * k];
  const top = look.high ? -88 : -64;
  const away = Math.cos(turn * RAD) < -0.3;
  const upper = `M${n(x0)} -4L${n(x0 + 2)} -40Q${n(x0 + 4)} ${top} -27 ${top}L25 ${top}Q${n(30 + 6 * k)} -56 ${n(x1 * 0.68)} -47Q${n(x1 + 2)} -40 ${n(x1)} -4Z`;
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(-pitch * flip)}) scale(${n(flip * size)} ${n(size)})`}>
      <Solid d={upper} fill={look.upper} line={8}>
        {look.toe && !away ? <path d={`M${n(x1 * 0.62 - 6)} -60Q${n(x1 * 0.52)} -24 ${n(x1 * 0.58)} 0H${n(x1 + 20)}V-60Z`} fill={look.toe} /> : null}
        {look.accent ? <path d={`M${n(x0 - 4)} ${top - 4}H${n(x0 + 22)}Q${n(x0 + 16)} -30 ${n(x0 + 20)} 0H${n(x0 - 6)}Z`} fill={look.accent} /> : null}
        {look.bolt && k > 0.3 ? <path transform={`translate(${n(6 + 6 * k)} -36) scale(${n(0.5 + 0.5 * k)} 1)`} d="M12 -24L-16 6H0L-10 24L20 -6H4Z" fill={look.bolt} /> : null}
        {!away && !look.bolt ? <path d={`M${n(6 + 14 * k)} -56l${n(12 + 6 * k)} 9M${n(-2 + 14 * k)} -46l${n(14 + 6 * k)} 9`} stroke={look.sole} strokeWidth={6} strokeLinecap="round" /> : null}
      </Solid>
      <Solid d={`M${n(x0 - 4)} -16Q0 -10 ${n(x1 + 4)} -16Q${n(x1 + 8)} 0 ${n(x1 - 2)} 1H${n(x0 + 2)}Q${n(x0 - 8)} 0 ${n(x0 - 4)} -16Z`} fill={look.sole} line={7} rim={0} />
    </g>
  );
};

const HandShape = ({ at, dir, kind, r, thumb }: { at: Vec; dir: Vec; kind: Hand; r: number; thumb: 1 | -1 }) => {
  const a = Math.atan2(dir.y, dir.x) / RAD;
  const finger = (angle: number, l: number, w = 0.5) => {
    const d = rotate(vec(1, 0), angle * RAD);
    return tube([mul(d, r * 0.3), mul(d, r * (l * 0.6)), mul(d, r * l)], () => r * w);
  };
  const fingers = { relaxed: [[8, 1.28], [-16, 1.22]], fist: [], open: [[-34, 1.65], [-8, 1.8], [18, 1.7], [44, 1.45]], point: [[0, 2.1]], flat: [[-12, 1.6], [6, 1.65], [20, 1.5]] }[kind] as [number, number][];
  const items = [...fingers.map(([ang, l]) => finger(ang * thumb, l)), finger((kind === "fist" ? -62 : -78) * thumb, kind === "fist" ? 1.02 : 1.36, 0.5), circle(vec(0, 0), r)];
  const flat = useFlat();
  const d = items.join("");
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(a)})`}>
      <path d={d} fill={INK} stroke={INK} strokeWidth={15} strokeLinejoin="round" />
      {flat ? null : <path d={d} fill={SKIN} />}
      {!flat && kind === "fist" ? <path d={`M${n(r * 0.35)} ${n(-r * 0.3)}h${n(r * 0.45)}M${n(r * 0.42)} ${n(r * 0.12)}h${n(r * 0.44)}`} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
    </g>
  );
};

const LimbShape = ({ pts, look, w }: { pts: Vec[]; look: LimbLook; w: number }) => {
  const c = look.cover;
  return (
    <>
      <Solid d={tube(pts, (t) => w * (1 - 0.3 * t))} fill={INK} line={0} shade={0} rim={0.42} />
      {c ? (
        <Solid d={tube(part(pts, 0, c.to), (t) => lerp(c.w[0], c.w[1], t), "hem")} fill={c.fill} line={8}>
          {c.stripes ? [0.3, 0.72].map((s) => <path key={s} d={poly(part(pts, c.to * (s - 0.11), c.to * (s + 0.11)))} stroke={c.stripes} strokeWidth={200} fill="none" />) : null}
        </Solid>
      ) : null}
      {c?.trim ? <Solid d={tube(part(pts, Math.max(0, c.to - 0.075), c.to + 0.01), () => c.w[1] + 5, "flat")} fill={c.trim} line={7} shade={0.15} /> : null}
      {look.band ? <Solid d={tube(part(pts, look.band.at - 0.06, look.band.at + 0.06), () => w * 1.22, "flat")} fill={look.band.fill} line={7} /> : null}
    </>
  );
};

export interface CastRigProps {
  character: Character;
  expression: string;
  pose?: Pose;
  /** Degrees. 0 faces us, 90 to the right, -90 to the left, 180 away. */
  facing?: number;
  squash?: number;
  hatOffset?: HatShift;
  shadow?: boolean;
  prop?: boolean;
}

/** A whole character. (0, 0) is the floor under them, up is negative. */
export const CastRig = ({ character: c, expression, pose, facing = 0, squash, hatOffset, shadow = true, prop = false }: CastRigProps) => {
  const b = c.build;
  const p = pose ?? c.stand;
  const e = c.expressions[expression];
  if (!e) throw new Error(`no expression "${expression}"`);
  const [cy, sy] = [Math.cos(facing * RAD), Math.sin(facing * RAD)];
  const view = (v: V3): PV => ({ x: v[0] * cy + v[2] * sy, y: -v[1], z: v[2] * cy - v[0] * sy });

  const hip = add3([0, b.hip, 0], p.hip ?? [0, 0, 0]);
  const [lean, sway] = [(p.lean ?? 0) * RAD, (p.sway ?? 0) * RAD];
  const up = unit3([Math.sin(sway), Math.cos(lean) * Math.cos(sway), Math.sin(lean)]);
  const L = b.neck - b.hip;
  const neck = add3(hip, mul3(up, L));
  const [hip2, neck2] = [view(hip), view(neck)];
  const axis = sub(neck2, hip2);
  const t = makeTorso(b, Math.max(L * 0.6, Math.hypot(axis.x, axis.y)), facing);
  const torsoTurn = Math.atan2(axis.x, -axis.y) / RAD;

  const legs = ([0, 1] as const).map((i) => {
    const s = i ? 1 : -1;
    const root = add3(hip, [s * b.hipHalf, 0, 0]);
    const foot = p.feet[i];
    const pitch = (p.pitch?.[i] ?? 0) * RAD;
    const ankle = add3(foot, [0, 40 * b.shoe * Math.cos(pitch), -40 * b.shoe * Math.sin(pitch)]);
    const k = reach(root, ankle, b.leg, p.knees?.[i] ?? [s * 0.35, 0, 1]);
    const off = add3(k.end, mul3(ankle, -1));
    return { i, root: view(root), joint: view(k.joint), end: view(k.end), foot: view(add3(foot, off)), z: view(k.joint).z + view(k.end).z };
  });
  const arms = ([0, 1] as const).map((i) => {
    const s = i ? 1 : -1;
    const root = add3(add3(hip, mul3(up, L * 0.88)), [s * (b.shoulder - b.limbW * 0.62), 0, 0]);
    const k = reach(root, p.hands[i], b.arm, p.elbows?.[i] ?? [s, -0.15, -0.7]);
    const [r2, j2, e2] = [view(root), view(k.joint), view(k.end)];
    return { i, root: r2, joint: j2, end: e2, z: (r2.z + j2.z + e2.z) / 3 };
  });

  const Leg = (l: (typeof legs)[number]) => (
    <g key={`leg${l.i}`}>
      <LimbShape pts={limb(l.root, l.joint, l.end)} look={c.trouser} w={b.limbW} />
      <Shoe at={l.foot} look={c.shoe} turn={facing + (p.splay?.[l.i] ?? (l.i ? 24 : -24))} pitch={p.pitch?.[l.i] ?? 0} size={b.shoe} />
    </g>
  );
  const Arm = (a: (typeof arms)[number]) => {
    const dir = unit(sub(a.end, a.joint));
    return (
      <g key={`arm${a.i}`}>
        <LimbShape pts={limb(a.root, a.joint, a.end)} look={c.sleeve} w={b.limbW} />
        <HandShape at={add(a.end, mul(dir, b.hand * 0.55))} dir={dir} kind={p.grip?.[a.i] ?? "relaxed"} r={b.hand} thumb={a.i ? 1 : -1} />
      </g>
    );
  };
  const behind = (a: { z: number }) => a.z < -14;
  const sortedLegs = [...legs].sort((x, y) => x.z - y.z);

  const headYaw = facing + (p.headYaw ?? 0);
  const h = makeHead(b.R, headYaw, 1, 1);
  const headBase = view(add3(neck, p.headAt ?? [0, 0, 0]));
  const tilt = p.headTilt ?? 0;
  const headUp = rotate(vec(0, -b.headLift), tilt * RAD);
  const hat = { x: (p.hat?.x ?? 0) + (e.hat?.x ?? 0) + (hatOffset?.x ?? 0), y: (p.hat?.y ?? 0) + (e.hat?.y ?? 0) + (hatOffset?.y ?? 0), rot: (p.hat?.rot ?? 0) + (e.hat?.rot ?? 0) + (hatOffset?.rot ?? 0) };
  const sq = squash ?? p.squash ?? 1;
  const hands = [arms[0], arms[1]].map((a) => add(a.end, mul(unit(sub(a.end, a.joint)), b.hand * 0.55))) as unknown as Two<Vec>;
  const torsoFrame = `translate(${n(hip2.x)} ${n(hip2.y)}) rotate(${n(torsoTurn)})`;
  const hips = [legs[0].root, legs[1].root];

  return (
    <g>
      {shadow ? legs.map((l) => {
        const high = clamp(-l.foot.y / 420);
        return <ellipse key={l.i} cx={n(l.foot.x + sy * 20)} cy={6} rx={n((112 + 70 * high) * b.shoe)} ry={n((19 + 8 * high) * b.shoe)} fill="url(#cast-shadow)" opacity={n(1 - 0.72 * high)} />;
      }) : null}
      {shadow ? <ellipse cx={n(hip2.x)} cy={8} rx={n(t.half(1) * 1.35 + 70)} ry={22} fill="url(#cast-shadow)" opacity={0.5} /> : null}
      <g transform={`scale(${n(1 / Math.sqrt(sq))} ${n(sq)})`}>
        {c.behind ? <g transform={torsoFrame}>{c.behind(t, h)}</g> : null}
        {arms.filter(behind).map(Arm)}
        {prop && cy < -0.2 ? c.prop?.(hands, facing, "over") : null}
        {sortedLegs.map(Leg)}
        <Solid d={tube([hips[0], mul(add(hips[0], hips[1]), 0.5), hips[1]].sort((q, r) => q.x - r.x).map((q, i) => vec(q.x + (i - 1) * 0.5, q.y)), () => (c.trouser.cover?.w[0] ?? 70) * 1.04)} fill={c.pelvis} line={8} />
        <path d={tube([hip2, add(hip2, mul(axis, 0.6)), add(neck2, mul(unit(axis), b.R * 0.3))], () => b.limbW * 1.05)} fill={INK} />
        <g transform={torsoFrame}>{c.torso(t)}</g>
        {prop && cy >= -0.2 ? c.prop?.(hands, facing, "under") : null}
        <g transform={torsoFrame}>{c.collar?.(t)}</g>
        <g transform={`translate(${n(headBase.x + headUp.x)} ${n(headBase.y + headUp.y)}) rotate(${n(tilt)})`}>
          <HeadRig h={h} e={e} parts={c.head} hat={hat} />
        </g>
        {arms.filter((a) => !behind(a)).map(Arm)}
        {prop && cy >= -0.2 ? c.prop?.(hands, facing, "over") : null}
      </g>
    </g>
  );
};

/** What every character in the cast takes. */
export interface RigProps<E extends string = string, P extends string = string> {
  expression: E;
  /** "standing", a named pose, or your own joints for this frame. */
  pose?: "standing" | P | Pose;
  /** 1 is normal, 0.8 is flattened. Feet stay on the floor. */
  squash?: number;
  /** In head radii: { y: -0.5 } lifts the hat half a head radius. */
  hatOffset?: HatShift;
  /** Degrees. 0 faces us, 90 right, -90 left, 180 away. A named pose brings its own. */
  facing?: number;
  /** Put the signature prop in their hand. */
  prop?: boolean;
  shadow?: boolean;
}

/** Ties one locked character to the shared props. Needs one <CastDefs /> in the same svg. */
export const makeRig = <E extends string, P extends string>(character: Character) => {
  const Rig = ({ pose = "standing", facing, ...rest }: RigProps<E, P>) => {
    const named = typeof pose === "string" && pose !== "standing" ? character.poses?.[pose] : undefined;
    if (typeof pose === "string" && pose !== "standing" && !named) throw new Error(`no pose "${pose}"`);
    return <CastRig character={character} pose={typeof pose === "string" ? named?.pose : pose} facing={facing ?? named?.facing ?? 0} {...rest} />;
  };
  return Rig;
};
