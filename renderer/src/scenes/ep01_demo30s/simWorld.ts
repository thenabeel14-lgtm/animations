import { add, FPS, lerp, mul, PX_PER_M, vec, type Vec } from "../../engine/core";
import { DeterministicPhysicsWorld, floor, type BodySpec, type ContactEvent } from "../../engine/DeterministicPhysicsWorld";
import { castFootfalls } from "../../engine/cast";
import { BUNDLE } from "./props";
import { clipAt, sceneFrames, timeline } from "./timing";

/** Everything that flies, falls or runs in the simulator. */
export const PAD = { x: 1700, height: 110 } as const;
export const launch = clipAt("sim-launch").from;
const SPEED = vec(10, -5.5);
const BODY = { width: 300, height: 900 };
const START = vec(PAD.x, -PAD.height - BODY.height / 2);
export const TOWER = { x: 6300, rows: 8, columns: 2 } as const;
const PUSH = 5; // frames the spring needs

export const towerIds: string[] = [];
const tower: BodySpec[] = [];
for (let c = 0; c < TOWER.columns; c++) for (let r = 0; r < TOWER.rows; r++) {
  const id = `cash-${c}-${r}`;
  towerIds.push(id);
  tower.push({ kind: "dynamic", id, at: vec(TOWER.x + c * 430, -BUNDLE.height / 2 - r * BUNDLE.height), shape: { box: BUNDLE }, massKg: 3, friction: 0.9 });
}

/** The spring throws him, he takes the top off a tower of cash, lands and skids. */
export const flight = new DeterministicPhysicsWorld({
  bodies: [
    floor("floor", 0, { friction: 0.9 }),
    {
      kind: "dynamic", id: "max", at: START, shape: { box: BODY }, massKg: 70, friction: 0.9, lockRotation: true, walk: () => 0,
      held: { until: launch, path: (f) => { const u = Math.max(0, (f - launch + PUSH) / PUSH); return add(START, mul(SPEED, ((PX_PER_M / FPS) * PUSH * u * u) / 2)); } },
    },
    ...tower,
  ],
});
const flightEvents = flight.eventsUntil(launch + 130);
const ofMax = (other: string) => (e: ContactEvent) => e.bodies[0] === "max" && e.bodies[1].startsWith(other) && e.impactSpeed > 3 && e.frame > launch;
export const crash = flightEvents.find(ofMax("cash"))!;
export const landing = flightEvents.find(ofMax("floor"))!;

/** He turns the skid into a run. */
export const RUN = { from: landing.frame + 22, speed: 4, stride: 900, facing: 78 } as const;
export const drops = timeline.clips.filter((c) => c.id.startsWith("sim-tick-")).map((c) => clipAt(c.id).from).sort((a, b) => a - b);
export const bonk = clipAt("sim-bonk").from;
export const stop = drops[drops.length - 1] + 8;
const handover = flight.body("max", RUN.from);
const run = new DeterministicPhysicsWorld({
  bodies: [
    floor("floor", 0, { friction: 0.9 }),
    {
      kind: "dynamic", id: "max", at: vec(0, -BODY.height / 2), shape: { box: BODY }, massKg: 70, friction: 0.9, lockRotation: true,
      velocity: vec(handover.velocity.x, 0), walk: ({ frame }) => (frame + RUN.from < stop ? RUN.speed : 0),
    },
  ],
});
/** The floor point under him, at any moment. */
export const maxAt = (f: number): Vec => f <= RUN.from
  ? add(flight.positionAt("max", f), vec(0, BODY.height / 2))
  : vec(handover.position.x + run.positionAt("max", f - RUN.from).x, 0);
const speedOn = (f: number): number => (f <= RUN.from ? flight.body("max", f) : run.body("max", f - RUN.from)).velocity.x;
export const maxSpeed = (f: number): number => lerp(speedOn(Math.floor(f)), speedOn(Math.ceil(f)), f - Math.floor(f));
export const steps = castFootfalls((f) => maxAt(f).x, RUN.from + 10, stop + 14, RUN);

/** Twelve months of saving. Each one lands on the frame of its sound, a bit closer to him every time. */
const NOZZLE = -2620;
const HEAD = 1210;
const restX = maxAt(sceneFrames("sim")).x;
const dropX = [...drops.map((f, i) => maxAt(f).x - 900 + i * 28), restX + 60];
const fallFrames = (height: number) => Math.round(Math.sqrt((2 * height) / PX_PER_M / 9.81) * FPS);
const rain = (shift: readonly number[]) => new DeterministicPhysicsWorld({
  bodies: [
    floor("floor", 0, { friction: 0.6 }),
    { kind: "static", id: "head", at: vec(restX, -HEAD / 2), width: 230, height: HEAD, friction: 0.3 },
    ...dropX.map((x, i): BodySpec => {
      const last = i === drops.length;
      const at = vec(x, NOZZLE);
      const until = (last ? bonk - fallFrames(-NOZZLE - HEAD - BUNDLE.height / 2) : drops[i] - fallFrames(-NOZZLE - BUNDLE.height / 2)) + shift[i];
      return { kind: "dynamic", id: `month-${i}`, at, angle: 0, shape: { box: BUNDLE }, massKg: 3, friction: 0.6, held: { until, path: () => at } };
    }),
  ],
});
const wanted = [...drops, bonk];
const landed = (w: DeterministicPhysicsWorld, i: number) => w.eventsUntil(bonk + 8).find((e) => e.bodies[0] === `month-${i}` && (i < drops.length || e.bodies[1] === "head"))?.frame ?? NaN;
export const months = (() => {
  const first = rain(wanted.map(() => 0));
  const w = rain(wanted.map((f, i) => f - (landed(first, i) || f)));
  wanted.forEach((f, i) => { if (landed(w, i) !== f) throw new Error(`month ${i + 1} lands on ${landed(w, i)}, its sound is on ${f}`); });
  return w;
})();
/** After the bonk his head is lower. The bundle hops off, comes back down and stays there like a hat. */
const SITTING = 865;
const hopFrom = months.body(`month-${drops.length}`, bonk).position;
const hat = new DeterministicPhysicsWorld({
  bodies: [
    { kind: "static", id: "head", at: vec(restX, -SITTING / 2), width: 300, height: SITTING, friction: 0.9 },
    { kind: "dynamic", id: "bundle", at: hopFrom, velocity: vec(-0.12, -1.6), shape: { box: BUNDLE }, massKg: 3, friction: 0.9 },
  ],
});
export const hatLands = bonk + hat.eventsUntil(120)[0].frame;
/** A bundle from the pipes, 0 to 11. */
export const monthState = (i: number, f: number): { position: Vec; angle: number } => {
  if (i < drops.length || f <= bonk) return { position: months.positionAt(`month-${i}`, f), angle: months.body(`month-${i}`, Math.floor(f)).angle };
  return { position: hat.positionAt("bundle", f - bonk), angle: hat.body("bundle", Math.floor(f - bonk)).angle };
};
export const nozzles = dropX.map((x, i) => ({ x, drop: wanted[i] }));
export const releaseOf = (i: number): number => { let f = wanted[i]; while (f > 0 && months.body(`month-${i}`, f - 1).position.y > NOZZLE + 0.5) f--; return f; };

/** $500 at the end of every month, growing 7% a year. */
const RATE = 1.07 ** (1 / 12) - 1;
export const balance = (month: number): number => (500 * ((1 + RATE) ** month - 1)) / RATE;
export const monthAt = (f: number): number => wanted.filter((w) => w <= f).length;
export const lastTick = (f: number): number => Math.max(-999, ...wanted.filter((w) => w <= f));

/** A cue that sits off its contact is a bug, rule 06. */
export const simChecks = {
  crash: crash.frame, crashSpeed: crash.impactSpeed, landing: landing.frame, landSpeed: landing.impactSpeed, runFrom: RUN.from, stop,
  cues: { crash: clipAt("sim-crash").from, land: clipAt("sim-land").from }, steps: steps.length, balance12: balance(12), restX,
};
