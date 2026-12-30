import assert from "node:assert/strict";
import test from "node:test";
import { isSlam, slam, world } from "../src/scenes/ep01_demo30s/hookWorld";
import { balance, simChecks } from "../src/scenes/ep01_demo30s/simWorld";
import { clipAt, timeline } from "../src/scenes/ep01_demo30s/timing";

test("the clip is exactly 30 seconds", () => assert.equal(timeline.totalFrames, 1800));

test("every hit sounds on its contact frame", () => {
  assert.equal(world.eventsUntil(slam + 3).find(isSlam)?.frame, clipAt("hook-slam").from);
  // Up to 2 frames late is fine, early never (rule 06).
  for (const [sound, contact] of [[simChecks.cues.crash, simChecks.crash], [simChecks.cues.land, simChecks.landing]]) {
    assert.ok(sound >= contact && sound <= contact + 2, `sound on ${sound}, contact on ${contact}`);
  }
});

test("the money on screen is right", () => {
  let saved = 0;
  for (let m = 0; m < 12; m++) saved = saved * 1.07 ** (1 / 12) + 500;
  assert.ok(Math.abs(balance(12) - saved) < 1e-6);
  assert.equal(Math.round(balance(1)), 500);
  assert.equal(Math.round(balance(12)), 6190);
});
