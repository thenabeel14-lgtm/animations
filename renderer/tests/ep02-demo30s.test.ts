import assert from "node:assert/strict";
import test from "node:test";
import { cuts, strides, track } from "../src/scenes/ep02_demo30s/camera";
import { clipAt, sceneAt, timeline } from "../src/scenes/ep02_demo30s/timing";
import { clockText, crash, DOOR_X, GAP, hit, maxSpeed, maxX, off, steps, tankSpeed, tankX, TANK_X } from "../src/scenes/ep02_demo30s/world";

const near = (a: number, b: number, share: number) => assert.ok(Math.abs(a - b) <= Math.abs(b) * share + 1e-9, `${a} is not ${b}`);
const metresPerSecond = (x: (f: number) => number, f: number) => ((x(f + 1) - x(f - 1)) / 681) * 30;

test("the clip is exactly 30 seconds", () => assert.equal(timeline.totalFrames, 1800));

test("every printed speed matches the motion within 2%", () => {
  for (let f = 1; f < 1799; f++) {
    if (Math.abs(f - hit) < 2 || Math.abs(f - off) < 2) continue;
    near(maxSpeed(f), metresPerSecond(maxX, f), 0.02);
    near(tankSpeed(f), metresPerSecond(tankX, f), 0.02);
  }
});

test("the crash keeps momentum, and max stops dead", () => {
  near(70 * crash.before, 70 * crash.v1 + 200 * crash.v2, 1e-6);
  assert.ok(Math.abs(crash.v1) < 1e-9);
  assert.equal(maxX(hit) + GAP, TANK_X);
  assert.equal(maxX(1799), maxX(hit));
});

test("the door is about ten seconds away, like he says", () => {
  const seconds = DOOR_X / 681 / 3;
  assert.ok(seconds > 9 && seconds < 10.5, `${seconds}s`);
});

test("no footsteps once the slider is off, and the clock starts there", () => {
  assert.ok(steps.every((s) => s.frame < off));
  assert.ok(strides["off/hero"].length > 0 && strides["run/hero"].length > 5);
  assert.equal(clockText(off), "10:00");
  assert.equal(clockText(off + 600), "9:50");
  assert.equal(hit, clipAt("bump-hit").from);
});

test("the camera holds him steady in a follow and doesn't care about frame order", () => {
  for (const from of [sceneAt("glide") + 20, sceneAt("ask") + 5]) {
    const cut = cuts.filter((c) => c > from)[0];
    const screen = (f: number) => (maxX(f) - track.at(f).position.x) * track.at(f).zoom;
    for (let f = from; f < Math.min(cut, from + 30) - 1; f++) assert.ok(Math.abs(screen(f + 1) - screen(f)) < 12, `jump at ${f}`);
  }
  const late = JSON.stringify(track.at(1500));
  track.at(10);
  assert.equal(JSON.stringify(track.at(1500)), late);
});
