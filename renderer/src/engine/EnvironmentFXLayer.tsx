import { useCurrentFrame } from "remotion";
import type { ContactEvent, DeterministicPhysicsWorld } from "./DeterministicPhysicsWorld";
import { clamp, n, type Vec } from "./core";
import {
  landingBursts, MAX_PARTICLES, puffsAt, ringsAt, sparksAt, windLinesAt, type DustBurst, type SparkSource, type WindField,
} from "./particles";
import type { Ground, RigPose } from "./rigPose";
import { THEME } from "./theme";

export interface ShadowCaster {
  id: string;
  /** Lowest point, world pixels. */
  bottom: Vec;
  width: number;
}

const FADE_HEIGHT = 1400;

/** Draw this before the bodies. Small and dark up close, wide and faint high up. */
export const ContactShadows = ({ casters, ground }: { casters: ShadowCaster[]; ground: Ground }) => (
  <>
    <defs>
      <radialGradient id="fx-shadow">
        <stop offset="0" stopColor={THEME.ink} stopOpacity="1" />
        <stop offset="0.45" stopColor={THEME.ink} stopOpacity="0.62" />
        <stop offset="1" stopColor={THEME.ink} stopOpacity="0" />
      </radialGradient>
    </defs>
    {casters.map((c) => {
      const spot = ground(c.bottom.x);
      const height = Math.max(0, spot.y - c.bottom.y);
      const near = clamp(1 - height / Math.max(200, Math.min(FADE_HEIGHT, c.width * 4)));
      if (near <= 0) return null;
      const rx = c.width * 0.62 * (1 + 0.6 * (1 - near));
      return (
        <ellipse
          key={c.id} cx={0} cy={6} rx={n(rx)} ry={n(16 + 14 * (1 - near) + c.width * 0.02)}
          fill="url(#fx-shadow)" opacity={n(0.55 * near ** 1.5)}
          transform={`translate(${n(c.bottom.x)} ${n(spot.y)}) rotate(${n((spot.angle * 180) / Math.PI)})`}
        />
      );
    })}
  </>
);

/** Both feet plus a soft pool under the body. */
export const rigShadows = (id: string, pose: RigPose, ground: Ground): ShadowCaster[] => [
  ...pose.feet.map((f, i) => ({ id: `${id}-foot-${i}`, bottom: { x: f.x + 30 * pose.facing, y: f.y + 28 }, width: 170 })),
  { id: `${id}-body`, bottom: { x: pose.hip.x, y: Math.max(pose.feet[0].y, pose.feet[1].y) + 28 - Math.max(0, 20 - (ground(pose.hip.x).y - pose.hip.y) / 40) }, width: 420 },
];

export interface EnvironmentFXLayerProps {
  seed: string;
  /** Contact events. Dust and rings only ever come from these. */
  events: readonly ContactEvent[];
  /** Running steps, from `footfalls`. */
  steps?: readonly DustBurst[];
  sparks?: { world: DeterministicPhysicsWorld; sources: SparkSource[] };
  wind?: WindField;
  /** m/s. Rule 05 says 8. */
  ringSpeed?: number;
  /**
   * "back" is wind and sparks, "front" is dust and rings. Use one of each, around the
   * bodies, so sparks never cross in front of a block. Leave out to draw both at once.
   */
  part?: "back" | "front";
}

export const EnvironmentFXLayer = ({ seed, events, steps = [], sparks, wind, ringSpeed = 8, part }: EnvironmentFXLayerProps) => {
  const frame = useCurrentFrame();
  const hot = (sparks?.sources ?? [])
    .flatMap((s) => sparksAt(sparks!.world, s, frame, `${seed}-spark-${s.body}`))
    .slice(0, MAX_PARTICLES / 2);
  // Newest first, so the budget cuts puffs that are nearly gone.
  const bursts = [...landingBursts(events), ...steps].sort((a, b) => b.frame - a.frame);
  const puffs = puffsAt(bursts, frame, `${seed}-dust`).slice(0, MAX_PARTICLES - hot.length);
  const rings = ringsAt(events, frame, ringSpeed);

  return (
    <g>
      <defs>
        <radialGradient id={`${seed}-puff`} cx={0.38} cy={0.3}>
          <stop offset="0" stopColor="#e6e0d2" />
          <stop offset="0.55" stopColor="#aaa392" stopOpacity="0.9" />
          <stop offset="1" stopColor="#8f8979" stopOpacity="0" />
        </radialGradient>
        <filter id={`${seed}-glow`} filterUnits="objectBoundingBox" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="10" result="wide" />
          <feMerge><feMergeNode in="wide" /><feMergeNode in="wide" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {wind && part !== "front" ? (
        <g fill="none" stroke={THEME.grey} strokeLinecap="round">
          {windLinesAt(wind, frame, `${seed}-wind`).map((line) =>
            // Fades towards the tail: a few overlapping lengths of the same line.
            [41, 28, 14].map((count) => (
              <path
                key={`${line.key}-${count}`} strokeWidth={13} opacity={0.34}
                d={line.points.slice(0, count).map((p, i) => `${i ? "L" : "M"}${n(p.x)} ${n(p.y)}`).join("")}
              />
            )),
          )}
        </g>
      ) : null}

      {part === "back" ? null : puffs.map((p) => (
        <circle key={p.key} cx={n(p.at.x)} cy={n(p.at.y)} r={n(p.radius)} fill={`url(#${seed}-puff)`} opacity={n(p.opacity * (0.8 + 0.2 * p.shade))} />
      ))}

      {part === "back" ? null : rings.map((r) => {
        // Half circle on the open side of the surface.
        const angle = (Math.atan2(r.normal.y, r.normal.x) * 180) / Math.PI + 90;
        return (
          <g key={r.key} transform={`translate(${n(r.at.x)} ${n(r.at.y)}) rotate(${n(angle)})`} fill="none" strokeLinecap="round">
            <path d={`M${n(-r.radius)} 0A${n(r.radius)} ${n(r.radius)} 0 0 1 ${n(r.radius)} 0`} stroke="#ffffff" strokeWidth={n(r.width * 3)} opacity={n(r.opacity * 0.7)} />
            <path d={`M${n(-r.radius)} 0A${n(r.radius)} ${n(r.radius)} 0 0 1 ${n(r.radius)} 0`} stroke={THEME.ink} strokeWidth={n(r.width)} opacity={n(r.opacity)} />
          </g>
        );
      })}

      {hot.length && part !== "front" ? (
        <g filter={`url(#${seed}-glow)`} strokeLinecap="round">
          {hot.map((s) => (
            <path
              key={s.key} d={`M${n(s.tail.x)} ${n(s.tail.y)}L${n(s.at.x)} ${n(s.at.y)}`}
              stroke={s.heat > 0.6 ? "#ffe3da" : THEME.accentB} strokeWidth={n(s.width)} opacity={n(0.3 + 0.7 * s.heat)}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};
