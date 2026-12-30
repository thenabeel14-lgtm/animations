import { createContext, useContext, useId, type ReactNode } from "react";
import { add, len, mul, n, sub, unit, vec, type Vec } from "../core";

export const INK = "#1A1D24";
export const SKIN = "#FFFFFF";

const FLAT = createContext(false);
/** Everything inside turns into one solid black shape. The silhouette test. */
export const Silhouette = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <FLAT.Provider value={on}>{children}</FLAT.Provider>
);
export const useFlat = () => useContext(FLAT);

export const useKey = () => `k${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

export const P = (v: Vec) => `${n(v.x)} ${n(v.y)}`;
export const poly = (points: Vec[]) => points.map((p, i) => `${i ? "L" : "M"}${P(p)}`).join("");

const cubic = (a: Vec, b: Vec, c: Vec, d: Vec, t: number): Vec => {
  const u = 1 - t;
  return add(add(mul(a, u * u * u), mul(b, 3 * u * u * t)), add(mul(c, 3 * u * t * t), mul(d, t * t * t)));
};

const STEPS = 30;
/** Smooth limb through a joint. 61 points, the joint is the middle one. */
export const limb = (a: Vec, joint: Vec, b: Vec): Vec[] => {
  const through = unit(sub(b, a));
  const [la, lb] = [len(sub(joint, a)), len(sub(b, joint))];
  const one = [a, add(a, mul(sub(joint, a), 0.55)), sub(joint, mul(through, la * 0.3)), joint] as const;
  const two = [joint, add(joint, mul(through, lb * 0.3)), add(b, mul(sub(joint, b), 0.55)), b] as const;
  const out: Vec[] = [];
  for (let i = 0; i <= STEPS; i++) out.push(cubic(...one, i / STEPS));
  for (let i = 1; i <= STEPS; i++) out.push(cubic(...two, i / STEPS));
  return out;
};

export const spline = (a: Vec, b: Vec, c: Vec, d: Vec, steps = 40): Vec[] =>
  Array.from({ length: steps + 1 }, (_, i) => cubic(a, b, c, d, i / steps));

export const part = (points: Vec[], from: number, to: number): Vec[] =>
  points.slice(Math.round(from * (points.length - 1)), Math.round(to * (points.length - 1)) + 1);

/** Closed outline around a line. "hem" is round at the start and cut straight at the end. `width` gives the full width at 0 to 1 along it. */
export const tube = (points: Vec[], width: (t: number) => number, caps: "round" | "flat" | "hem" = "round"): string => {
  const left: Vec[] = [];
  const right: Vec[] = [];
  points.forEach((p, i) => {
    const along = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
    const h = width(i / (points.length - 1)) / 2;
    left.push(add(p, vec(along.y * h, -along.x * h)));
    right.unshift(add(p, vec(-along.y * h, along.x * h)));
  });
  const cap = (h: number, to: Vec, round: boolean) => (round ? `A${n(h)} ${n(h)} 0 0 1 ${P(to)}` : `L${P(to)}`);
  return poly(left) + cap(width(1) / 2, right[0], caps === "round") + right.slice(1).map((p) => `L${P(p)}`).join("") + cap(width(0) / 2, left[0], caps !== "flat") + "Z";
};

/** Blur used by the shading. Put it once in each svg. */
export const CastDefs = () => (
  <defs>
    <filter id="cast-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
    <filter id="cast-rim" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
    <filter id="cast-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="16" /></filter>
    <radialGradient id="cast-shadow">
      <stop offset="0" stopColor={INK} stopOpacity="0.5" />
      <stop offset="0.5" stopColor={INK} stopOpacity="0.3" />
      <stop offset="1" stopColor={INK} stopOpacity="0" />
    </radialGradient>
  </defs>
);

export interface SolidProps {
  d: string;
  fill: string;
  /** Outline width. 0 for none. */
  line?: number;
  /** Shadow on the lower right, 0 to 1. */
  shade?: number;
  /** Rim light on the upper left, 0 to 1. */
  rim?: number;
  /** Drawn on the surface and cut off at its edge. */
  children?: ReactNode;
}

/** One shaded piece: exact fill colour, soft shadow away from the light, rim on the lit edge, ink outline. */
export const Solid = ({ d, fill, line = 9, shade = 0.26, rim = 0.5, children }: SolidProps) => {
  const id = useKey();
  if (useFlat()) return <path d={d} fill={INK} stroke={INK} strokeWidth={line} strokeLinejoin="round" />;
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {children}
        <path d={d} transform="translate(-13 -15)" fill="none" stroke={INK} strokeWidth={38} opacity={shade} filter="url(#cast-soft)" />
        <path d={d} transform="translate(8 9)" fill="none" stroke="#fff" strokeWidth={9} opacity={rim} filter="url(#cast-rim)" />
      </g>
      {line ? <path d={d} fill="none" stroke={INK} strokeWidth={line} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** Many overlapping blobs that read as one shape with one outline. */
export const Cluster = ({ items, fill, line = 9, shade = 0.16 }: { items: string[]; fill: string; line?: number; shade?: number }) => {
  const flat = useFlat();
  const id = useKey();
  if (!items.length) return null;
  const d = items.join("");
  return (
    <g>
      <path d={d} fill={INK} stroke={INK} strokeWidth={line * 2} strokeLinejoin="round" />
      {flat ? null : (
        <>
          <clipPath id={id}><path d={d} /></clipPath>
          <path d={d} fill={fill} />
          <g clipPath={`url(#${id})`}>
            {items.map((one, i) => (
              <g key={i}>
                <path d={one} fill={fill} opacity={0.75} />
                <path d={one} transform="translate(-9 -11)" fill="none" stroke={INK} strokeWidth={22} opacity={shade} filter="url(#cast-soft)" />
              </g>
            ))}
            {items.map((one, i) => (
              <path key={i} d={one} transform="translate(6 7)" fill="none" stroke="#fff" strokeWidth={6} opacity={0.22} filter="url(#cast-rim)" />
            ))}
          </g>
        </>
      )}
    </g>
  );
};

export const circle = (c: Vec, r: number) =>
  `M${n(c.x - r)} ${n(c.y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`;
