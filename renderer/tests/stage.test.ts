import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { rampWorld, slipWorld, throwWorld, THROW } from "../src/demo/worlds";
import { DUCK_DB, duck } from "../src/engine/audioMix";
import { CameraTrack, findSlot, SAFE, shakesFrom } from "../src/engine/cameraTrack";
import { intersects, vec } from "../src/engine/core";
import { MAX_PARTICLES, puffsAt, landingBursts, sparksAt, windLinesAt } from "../src/engine/particles";
import { DeterministicPhysicsWorld, floor } from "../src/engine/DeterministicPhysicsWorld";

test("camera never overshoots a move, a zoom or a sudden stop", () => {
  const track = new CameraTrack({
    frames: 300, target: (f) => vec(Math.min(f, 100) * 60, 0),
    keys: [{ frame: 0, zoom: 0.5 }, { frame: 120, zoom: 3, zoomSpeed: 20, tiltDeg: 8 }],
  });
  for (let f = 1; f <= 300; f++) {
    const [a, b] = [track.at(f - 1), track.at(f)];
    assert.ok(b.position.x >= a.position.x - 1e-6 && b.position.x <= 6000 + 1e-6, `x on ${f}`);
    assert.ok(b.zoom >= a.zoom - 1e-9 && b.zoom <= 3 + 1e-9, `zoom on ${f}`);
    assert.ok(b.tilt <= (8 * Math.PI) / 180 + 1e-9, `tilt on ${f}`);
  }
});

test("shake: none before contact, none for a light hit", () => {
  const hit = (impactSpeed: number) => ({ frame: 50, bodies: ["a", "b"] as [string, string], point: vec(0, 0), normal: vec(0, -1), impactSpeed, impulse: 1 });
  const track = (v: number) => new CameraTrack({ frames: 100, target: () => vec(0, 0), keys: [{ frame: 0, zoom: 1 }], shakes: shakesFrom([hit(v)]) });
  assert.deepEqual(track(9).at(49).shake, vec(0, 0));
  assert.ok(track(9).at(50).shake.y > 50);
  assert.deepEqual(track(1).at(50).shake, vec(0, 0));
});

test("text slot stays in the safe zone and off the action, or throws", () => {
  const busy = (f: number) => [{ x: 1200 + f * 4, y: 700, width: 900, height: 900 }];
  const slot = findSlot({ size: { width: 1200, height: 400 }, from: 0, to: 200, avoid: busy });
  for (let f = 0; f <= 200; f++) assert.ok(!intersects(slot, busy(f)[0]));
  assert.ok(slot.x >= SAFE.x && slot.y >= SAFE.y && slot.x + slot.width <= SAFE.x + SAFE.width && slot.y + slot.height <= SAFE.y + SAFE.height);
  assert.throws(() => findSlot({ size: { width: 1200, height: 400 }, from: 0, to: 1, avoid: () => [{ x: 0, y: 0, width: 3840, height: 2160 }] }));
});

test("sparks grow with friction force, and there are none without grip or speed", () => {
  const count = (mu: number, speed: number) => {
    const world = new DeterministicPhysicsWorld({
      bodies: [floor("floor", 0, { friction: mu }), {
        kind: "dynamic", id: "b", at: vec(0, -100), massKg: 50, friction: 1, lockRotation: true,
        velocity: vec(speed, 0), shape: { box: { width: 300, height: 200 } },
      }],
    });
    const seen = new Set<string>();
    for (let f = 0; f < 60; f++) for (const s of sparksAt(world, { body: "b", perNewton: 0.01 }, f, "t")) seen.add(s.key);
    return seen.size;
  };
  const ratio = count(0.4, 20) / count(0.2, 20);
  assert.ok(ratio > 1.75 && ratio < 2.25, `twice the friction gave ${ratio}x the sparks`);
  assert.equal(count(0, 20), 0);
  assert.equal(count(0.2, 2), 0);
});

test("effects are the same every time and stay in budget", () => {
  const events = throwWorld.eventsUntil(330);
  for (const f of [205, 230, 260]) {
    const a = puffsAt(landingBursts(events), f, "x");
    assert.deepEqual(a, puffsAt(landingBursts(events), f, "x"));
    assert.ok(a.length <= MAX_PARTICLES);
  }
});

test("wind goes around things, never through", () => {
  const at = vec(1000, 1000);
  for (let f = 0; f < 200; f += 7) {
    for (const line of windLinesAt({ speed: 9, region: { x: 0, y: 700, width: 2000, height: 600 }, obstacles: [{ at, radius: 150 }] }, f, "w")) {
      for (const p of line.points) assert.ok(Math.hypot(p.x - at.x, p.y - at.y) > 140, `frame ${f}`);
    }
  }
});

test("music ducks by exactly 12 dB under a voice", () => {
  const voice = [[100, 200]];
  const db = (f: number) => 20 * Math.log10(duck(f, voice));
  assert.ok(Math.abs(db(150) - DUCK_DB) < 1e-9 && Math.abs(db(100) - DUCK_DB) < 1e-9);
  assert.equal(duck(80, voice), 1);
  assert.equal(duck(240, voice), 1);
});

test("demo sound effects sit on real contact frames", () => {
  const timeline = JSON.parse(readFileSync(new URL("../../projects/engine-demo/timeline.json", import.meta.url), "utf8"));
  const cue = (id: string) => timeline.scenes.flatMap((s: { cues: { id: string; at: number }[] }) => s.cues).find((c: { id: string }) => c.id === id).at;
  const first = (w: DeterministicPhysicsWorld, a: string, b: string) => w.eventsUntil(330).find((e) => e.bodies.includes(a) && e.bodies.includes(b))!.frame;
  assert.equal(cue("s01"), first(slipWorld, "hero", "wall"));
  assert.equal(cue("s02"), first(rampWorld, "block", "stop"));
  assert.equal(cue("s03"), THROW.release);
  assert.equal(cue("s04"), first(throwWorld, "ball", "floor"));
});
