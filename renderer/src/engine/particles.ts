import type { ContactEvent, DeterministicPhysicsWorld } from "./DeterministicPhysicsWorld";
import { add, clamp, FPS, len, lerp, mul, PX_PER_M, rand, sub, unit, vec, type Vec } from "./core";

/** Rule 05: never more than this many live particles. */
export const MAX_PARTICLES = 150;

export interface DustBurst {
  frame: number;
  point: Vec;
  /** Points away from the surface. */
  normal: Vec;
  /** m/s of the hit, or of the foot. */
  speed: number;
  kind: "foot" | "landing";
}

export interface Puff { key: string; at: Vec; radius: number; opacity: number; shade: number }
export interface Spark { key: string; at: Vec; tail: Vec; heat: number; width: number }
export interface Ring { key: string; at: Vec; normal: Vec; radius: number; width: number; opacity: number }

/** Landings hard enough to lift dust. */
export const landingBursts = (events: readonly ContactEvent[], minSpeed = 1.5): DustBurst[] =>
  events
    .filter((e) => e.impactSpeed >= minSpeed)
    .map((e) => ({ frame: e.frame, point: e.point, normal: e.normal, speed: e.impactSpeed, kind: "landing" as const }));

/** Every puff is a formula of its age, so there's nothing to simulate or store. */
export const puffsAt = (bursts: readonly DustBurst[], frame: number, seed: string): Puff[] => {
  const out: Puff[] = [];
  bursts.forEach((b, i) => {
    const age = frame - b.frame;
    const landing = b.kind === "landing";
    if (age < 0 || age >= (landing ? 46 : 27)) return;
    const count = landing ? Math.round(clamp(6 + b.speed * 2, 8, 24)) : 5;
    const side = vec(-b.normal.y, b.normal.x);
    for (let j = 0; j < count; j++) {
      const id = `${seed}-${i}-${b.frame}-${j}`;
      const life = landing ? rand(`${id}-l`, 30, 46) : rand(`${id}-l`, 18, 27);
      if (age >= life) continue;
      const t = age / life;
      // Fast out, then air stops it. Low and flat along the surface.
      const way = landing ? (j % 2 ? 1 : -1) : -1;
      const reach = landing ? rand(`${id}-r`, 60, 110 + b.speed * 55) : rand(`${id}-r`, 20, 40 + b.speed * 22);
      const travel = 1 - Math.exp(-4 * t);
      const lift = rand(`${id}-u`, 14, landing ? 130 : 80);
      const size = landing ? rand(`${id}-s`, 26, 60) : rand(`${id}-s`, 20, 38);
      out.push({
        key: id,
        at: add(b.point, add(mul(side, way * reach * travel), mul(b.normal, lift * travel + size * 0.6))),
        radius: size * (1 + t), opacity: 0.9 * (1 - t) ** 1.3, shade: rand(`${id}-c`),
      });
    }
  });
  return out;
};

export interface SparkSource {
  body: string;
  /** Sparks per newton of friction (mu x normal force) on each frame. */
  perNewton: number;
  /** m/s. Below this it only scrapes. */
  minSpeed?: number;
  /** Pixels from the middle of the contact back to the trailing edge, where sparks come out. */
  trail?: number;
}

/** Sparks come off a sliding contact. Twice the friction force, twice the sparks. */
export const sparksAt = (
  world: DeterministicPhysicsWorld, source: SparkSource, frame: number, seed: string,
): Spark[] => {
  const out: Spark[] = [];
  const minSpeed = source.minSpeed ?? 3;
  for (let age = 0; age < 14; age++) {
    const born = frame - age;
    if (born < 1) break;
    const body = world.body(source.body, born);
    if (!body.contact?.slipping || body.speed < minSpeed) continue;
    const exact = Math.min(6, len(body.forces.friction) * source.perNewton);
    // Fractions become a chance, so the average stays proportional.
    const count = Math.floor(exact + rand(`${seed}-n-${born}`));
    for (let j = 0; j < count; j++) {
      const id = `${seed}-${born}-${j}`;
      const life = rand(`${id}-l`, 8, 14);
      if (age >= life) continue;
      const t = age / FPS;
      const along = unit(body.velocity);
      const v = add(
        mul(along, body.speed * rand(`${id}-v`, 0.35, 0.95)),
        mul(body.contact.normal, rand(`${id}-u`, 0.6, 3.4)),
      );
      const g = world.gravity;
      const now = vec(v.x, v.y + g * t);
      const edge = sub(body.contact.point, mul(along, source.trail ?? 0));
      const at = add(edge, mul(add(mul(v, t), vec(0, (g * t * t) / 2)), PX_PER_M));
      out.push({
        key: id, at, tail: add(at, mul(unit(now), -rand(`${id}-s`, 40, 110))),
        heat: 1 - age / life, width: rand(`${id}-w`, 7, 13),
      });
    }
  }
  return out;
};

export const ringsAt = (events: readonly ContactEvent[], frame: number, minSpeed = 8): Ring[] =>
  events
    .filter((e) => e.impactSpeed >= minSpeed && frame >= e.frame && frame < e.frame + 24)
    .map((e, i) => {
      const age = frame - e.frame;
      const t = (1 - 0.88 ** (age + 1)) / (1 - 0.88 ** 24);
      return {
        key: `${e.frame}-${i}`, at: e.point, normal: e.normal,
        radius: 900 * t, width: lerp(24, 4, t), opacity: (1 - age / 24) * 0.8,
      };
    });

export interface WindField {
  /** m/s, left to right when positive. */
  speed: number;
  region: { x: number; y: number; width: number; height: number };
  lines?: number;
  /** Things the air bends around. */
  obstacles?: { at: Vec; radius: number }[];
}

/**
 * Ideal flow around a round body: a line that starts at height h follows
 * y * (1 - r²/(x² + y²)) = h. Solved by halving.
 */
const bend = (x: number, h: number, r: number): number => {
  const sign = h < 0 ? -1 : 1;
  let lo = Math.sqrt(Math.max(0, r * r - x * x));
  let hi = Math.abs(h) + r + 1;
  for (let i = 0; i < 18; i++) {
    const y = (lo + hi) / 2;
    if (y * (1 - (r * r) / (x * x + y * y || 1)) < Math.abs(h)) lo = y;
    else hi = y;
  }
  return sign * hi;
};

/** Each line is a list of points. Lines move at the real air speed. */
export const windLinesAt = (wind: WindField, frame: number, seed: string): { key: string; points: Vec[] }[] => {
  const { region } = wind;
  const total = clamp(wind.lines ?? 10, 6, 12);
  const perFrame = (wind.speed * PX_PER_M) / FPS;
  const way = Math.sign(wind.speed) || 1;
  return Array.from({ length: total }, (_, i) => {
    const length = rand(`${seed}-len-${i}`, 600, 1200);
    const span = region.width + length * 2;
    const start = rand(`${seed}-x-${i}`, 0, span) + perFrame * frame;
    const head = region.x - length + (((start % span) + span) % span);
    const base = region.y + ((i + rand(`${seed}-y-${i}`, 0.2, 0.8)) / total) * region.height;
    const points = Array.from({ length: 41 }, (_, k) => {
      const x = head - way * length * (k / 40);
      let y = base + 14 * Math.sin(x / 260 + i);
      for (const o of wind.obstacles ?? []) {
        const [dx, r] = [x - o.at.x, o.radius * 1.25];
        const h = y - o.at.y || 1;
        if (Math.abs(h) > r * 4 || Math.abs(dx) > r * 8) continue;
        y = o.at.y + bend(dx, h, r);
        // Messy air behind it.
        const behind = (dx * way) / r;
        if (behind > 0.8 && Math.abs(h) < r * 1.6) {
          y += Math.min(1, (behind - 0.8) / 2) * 0.28 * r * Math.sin(x / 70 - frame / 5 + i) * Math.exp(-behind / 5);
        }
      }
      return vec(x, y);
    });
    return { key: `${i}`, points };
  });
};
