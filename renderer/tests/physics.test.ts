import assert from "node:assert/strict";
import { test } from "node:test";
import { PX_PER_M, vec } from "../src/engine/core";
import {
  DeterministicPhysicsWorld, floor, predictFlight, ramp, type BodySpec, type DynamicBody, type WorldConfig,
} from "../src/engine/DeterministicPhysicsWorld";

const G = 9.81;
const near = (got: number, want: number, share: number, what: string) =>
  assert.ok(Math.abs(got - want) <= Math.abs(want) * share, `${what}: got ${got}, want ${want}`);

const block = (extra: Partial<DynamicBody> = {}): DynamicBody => ({
  kind: "dynamic", id: "b", at: vec(0, -100), massKg: 10, friction: 1, lockRotation: true,
  shape: { box: { width: 300, height: 200 } }, ...extra,
});

test("same frame, any order, any number of worlds", () => {
  const config = (): WorldConfig => ({
    bodies: [
      floor("floor", 0, { friction: 0.4, restitution: 0.3 }),
      block({ at: vec(0, -900), velocity: vec(3, 0), lockRotation: false, angle: 0.4 }),
      block({ id: "c", at: vec(700, -100), lockRotation: false }),
      { kind: "pendulum", id: "p", pivot: vec(0, -2000), lengthPx: 900, radius: 80, massKg: 5, angle: 1 },
    ],
  });
  const a = new DeterministicPhysicsWorld(config());
  const b = new DeterministicPhysicsWorld(config());
  const forward = Array.from({ length: 200 }, (_, f) => JSON.stringify(a.snapshot(f)));
  for (const f of [199, 3, 120, 0, 57]) assert.equal(JSON.stringify(b.snapshot(f)), forward[f]);
});

test("free fall matches half g t squared", () => {
  const w = new DeterministicPhysicsWorld({ bodies: [block()] });
  near((w.body("b", 60).position.y + 100) / PX_PER_M, G / 2, 0.01, "drop in 1 s");
  near(w.body("b", 60).velocity.y, G, 0.01, "speed after 1 s");
});

test("quadratic drag reaches terminal velocity", () => {
  const drag = { cd: 1, areaM2: 0.7 };
  const w = new DeterministicPhysicsWorld({ bodies: [block({ massKg: 5, drag })] });
  near(w.body("b", 600).velocity.y, Math.sqrt((2 * 5 * G) / (1.225 * 0.7)), 0.01, "terminal velocity");
  assert.ok(Math.abs(w.body("b", 600).forces.net.y) < 0.5);
});

for (const substeps of [2, 4, 8]) {
  for (const mu of [0.1, 0.3, 0.5, 0.9]) {
    test(`slide distance, mu ${mu}, ${substeps} substeps`, () => {
      const w = new DeterministicPhysicsWorld({
        substeps, bodies: [floor("floor", 0, { friction: mu }), block({ velocity: vec(4, 0) })],
      });
      const end = w.body("b", 400);
      near(end.position.x / PX_PER_M, 16 / (2 * mu * G), 0.02, "distance");
      assert.equal(end.speed < 1e-6, true);
      near(w.body("b", 5).forces.friction.x, -mu * 10 * G, 0.001, "friction force");
    });
  }
}

test("ramp: holds below the friction angle, slides at the right rate above it", () => {
  const run = (deg: number, mu: number) => {
    const a = (deg * Math.PI) / 180;
    // Resting on the surface, 3 m up the slope.
    const up = 3 * PX_PER_M;
    const at = vec(Math.cos(a) * up - Math.sin(a) * 100, -Math.sin(a) * up - Math.cos(a) * 100);
    const w = new DeterministicPhysicsWorld({
      bodies: [ramp("r", vec(0, 0), 8000, deg, { friction: mu }), block({ at, angle: -a })],
    });
    const p = w.body("b", 45).position;
    return { moved: Math.hypot(p.x - at.x, p.y - at.y) / PX_PER_M, state: w.body("b", 40) };
  };
  for (const mu of [0.3, 0.5]) {
    const limit = (Math.atan(mu) * 180) / Math.PI;
    const still = run(limit - 1, mu);
    assert.ok(still.moved < 0.002, `crept ${still.moved} m`);
    assert.equal(still.state.contact?.slipping, false);
    const deg = limit + 8;
    const a = (deg * Math.PI) / 180;
    const t = 45 / 60;
    near(run(deg, mu).moved, 0.5 * G * (Math.sin(a) - mu * Math.cos(a)) * t * t, 0.04, `slide at ${deg}°`);
  }
});

test("restitution gives the right bounce height", () => {
  const w = new DeterministicPhysicsWorld({
    bodies: [
      floor("floor", 0, { friction: 0.5 }),
      { kind: "dynamic", id: "b", at: vec(0, -60 - 2 * PX_PER_M), massKg: 1, friction: 0.5,
        restitution: 0.7, rolls: true, shape: { circle: { radius: 60 } } },
    ],
  });
  const hit = w.eventsUntil(80)[0];
  near(hit.impactSpeed, Math.sqrt(2 * G * 2), 0.02, "impact speed");
  let top = 0;
  for (let f = hit.frame; f < hit.frame + 60; f++) top = Math.max(top, -w.body("b", f).position.y - 60);
  near(top / PX_PER_M, 2 * 0.49, 0.05, "bounce height");
});

test("pendulum period, big swing", () => {
  const lengthPx = 2 * PX_PER_M;
  const angle = 1;
  const w = new DeterministicPhysicsWorld({
    bodies: [{ kind: "pendulum", id: "p", pivot: vec(0, 0), lengthPx, radius: 50, massKg: 3, angle }],
  });
  const crossings: number[] = [];
  for (let f = 1; f < 600; f++) {
    const [a, b] = [w.body("p", f - 1).angle, w.body("p", f).angle];
    if (a > 0 && b <= 0) crossings.push(f - 1 + a / (a - b));
  }
  // Exact period from the arithmetic-geometric mean.
  let [x, y] = [1, Math.cos(angle / 2)];
  for (let i = 0; i < 20; i++) [x, y] = [(x + y) / 2, Math.sqrt(x * y)];
  near((crossings[1] - crossings[0]) / 60, (2 * Math.PI * Math.sqrt(2 / G)) / x, 0.002, "period");
});

test("a thrown body follows its predicted path", () => {
  const drag = { cd: 0.47, areaM2: 0.05 };
  const from = vec(0, -900);
  const velocity = vec(6, -4);
  const w = new DeterministicPhysicsWorld({
    bodies: [
      floor("floor", 0, { friction: 0.5 }),
      { kind: "dynamic", id: "b", at: from, velocity, massKg: 0.6, friction: 0.5, drag,
        shape: { circle: { radius: 60 } } },
    ],
  });
  const path = predictFlight({ from, velocity, massKg: 0.6, drag, landingY: -60 });
  for (let f = 0; f < path.length - 2; f++) {
    const p = w.body("b", f).position;
    assert.ok(Math.hypot(p.x - path[f].x, p.y - path[f].y) < 20, `frame ${f} is off the path`);
  }
});

test("no grip means no braking", () => {
  const walker = (friction: number): BodySpec[] => [
    floor("floor", 0, { friction }),
    block({ velocity: vec(5, 0), walk: () => 0, massKg: 70 }),
  ];
  const ice = new DeterministicPhysicsWorld({ bodies: walker(0) }).body("b", 90);
  near(ice.velocity.x, 5, 0.001, "speed on ice");
  assert.equal(ice.contact?.slipping, true);
  const rubber = new DeterministicPhysicsWorld({ bodies: walker(0.8) });
  assert.ok(Math.abs(rubber.body("b", 90).velocity.x) < 0.05);
  near(rubber.body("b", 10).forces.friction.x, -0.8 * 70 * G, 0.001, "braking force");
});

test("collision keeps momentum, held body leaves at the carrier's speed", () => {
  const w = new DeterministicPhysicsWorld({
    bodies: [
      floor("floor", 0, { friction: 0 }),
      block({ massKg: 70, velocity: vec(5, 0) }),
      block({ id: "crate", at: vec(1500, -200), massKg: 140, shape: { box: { width: 400, height: 400 } } }),
      { kind: "dynamic", id: "ball", at: vec(0, -900), massKg: 0.5, friction: 0, shape: { circle: { radius: 60 } },
        held: { until: 20, path: (_, find) => vec(find("b").position.x, -900) } },
    ],
  });
  const hit = w.eventsUntil(120).find((e) => e.bodies.includes("crate") && e.bodies.includes("b"))!;
  near(hit.impactSpeed, 5, 0.01, "impact speed");
  const end = w.snapshot(hit.frame + 10).bodies;
  near(70 * end.b.velocity.x + 140 * end.crate.velocity.x, 350, 0.02, "momentum");
  near(w.body("ball", 21).velocity.x, 5, 0.01, "ball speed");
});
