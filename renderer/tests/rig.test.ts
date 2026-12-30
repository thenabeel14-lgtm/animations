import assert from "node:assert/strict";
import { test } from "node:test";
import { len, sub } from "../src/engine/core";
import { BONES, solveSkeleton, type RigPose } from "../src/engine/rigPose";
import { rampPose, slamFrame, slipPose, throwPose } from "../src/demo/poses";
import { handPath, SLIP, slipGround, THROW } from "../src/demo/worlds";

const SCENES: [string, (f: number) => RigPose, number, number[]][] = [
  ["slip", slipPose, 330, [slamFrame, slamFrame + 1]], ["ramp", rampPose, 290, []], ["throw", throwPose, 370, []],
];

test("bones keep their length and never go straight", () => {
  for (const [name, pose, frames] of SCENES) {
    for (let f = 0; f < frames; f++) {
      const s = solveSkeleton(pose(f));
      for (const l of s.legs) {
        assert.ok(Math.abs(len(sub(l.joint, s.hip)) - BONES.thigh) < 0.01, `${name} ${f}`);
        assert.ok(len(sub(l.end, s.hip)) <= (BONES.thigh + BONES.shin) * 0.9801, `${name} ${f}`);
      }
      for (const a of s.arms) assert.ok(Math.abs(len(sub(a.end, a.joint)) - BONES.forearm) < 0.01, `${name} ${f}`);
    }
  }
});

test("a planted foot does not move at all", () => {
  let checked = 0;
  for (let f = 1; f < SLIP.brake; f++) {
    for (const i of [0, 1] as const) {
      const [a, b] = [solveSkeleton(slipPose(f - 1)).legs[i], solveSkeleton(slipPose(f)).legs[i]];
      const floor = slipGround(b.end.x).y - 28;
      if (Math.abs(a.end.y - floor) > 0.01 || Math.abs(b.end.y - floor) > 0.01) continue;
      checked++;
      assert.ok(len(sub(a.end, b.end)) < 0.5, `foot ${i} slid ${len(sub(a.end, b.end)).toFixed(1)} px on frame ${f}`);
    }
  }
  assert.ok(checked >= 6, `only ${checked} planted frames`);
});

test("hands really reach the block and the ball", () => {
  for (let f = 0; f < 70; f++) {
    for (const a of solveSkeleton(rampPose(f)).arms) assert.ok(a.reached, `ramp ${f}`);
    for (const l of solveSkeleton(rampPose(f)).legs) assert.ok(l.reached, `ramp leg ${f}`);
  }
  for (let f = 0; f <= THROW.release; f++) {
    const hand = solveSkeleton(throwPose(f)).arms[1].end;
    assert.ok(len(sub(hand, handPath(f))) < THROW.radius + 2, `ball is ${len(sub(hand, handPath(f))).toFixed(0)} px from the hand on ${f}`);
  }
});

test("no joint pops: no frame moves over 3x its neighbours", () => {
  const bad: string[] = [];
  for (const [name, pose, frames, planned] of SCENES) {
    const parts = Array.from({ length: frames }, (_, f) => {
      const s = solveSkeleton(pose(f));
      return [s.head, s.hip, ...s.legs.flatMap((l) => [l.joint, l.end]), ...s.arms.flatMap((a) => [a.joint, a.end])];
    });
    const step = (f: number, j: number) => len(sub(sub(parts[f][j], parts[f][1]), sub(parts[f - 1][j], parts[f - 1][1])));
    for (let f = 2; f < frames - 1; f++) {
      if (planned.some((p) => Math.abs(p - f) <= 2)) continue;
      parts[f].forEach((_, j) => {
        const around = Math.max(step(f - 1, j), step(f + 1, j));
        if (step(f, j) > 40 && step(f, j) > 3 * around) bad.push(`${name} frame ${f} joint ${j}: ${step(f, j).toFixed(0)} vs ${around.toFixed(0)}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});
