import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BoltRig, CAST, CAST_SCALE, GizmoRig, INFO, MaxRig, MayaRig, skullTop, TankRig, ZippyRig, type CastName, type Character } from "../src/engine/cast";
import type { RigProps } from "../src/engine/cast/body";

const LOCK = new URL("./cast.lock.json", import.meta.url);
const RIGS = { max: MaxRig, gizmo: GizmoRig, maya: MayaRig, tank: TankRig, zippy: ZippyRig, bolt: BoltRig } as Record<CastName, (p: RigProps) => ReactElement>;
const NAMES = Object.keys(CAST) as CastName[];
const draw = (name: CastName, props: RigProps) => {
  const Rig = RIGS[name];
  return renderToStaticMarkup(<svg><Rig {...props} /></svg>);
};
const everything = (name: CastName) => {
  const c: Character = CAST[name];
  const faces = Object.keys(c.expressions);
  return [
    ...faces.map((expression) => draw(name, { expression, facing: 20 })),
    ...[0, 38, 90, 180, -60].map((facing) => draw(name, { expression: faces[0], facing, prop: true })),
    ...Object.entries(c.poses ?? {}).map(([pose, p]) => draw(name, { expression: p.expression, pose })),
  ];
};

test("the cast is exactly what was approved", () => {
  const now = Object.fromEntries(NAMES.map((name) => [name, createHash("sha256").update(everything(name).join("\n")).digest("hex")]));
  // Only after the user approves a new look: UPDATE_CAST_LOCK=1 npm test
  if (process.env.UPDATE_CAST_LOCK) writeFileSync(LOCK, `${JSON.stringify(now, null, 2)}\n`);
  assert.deepEqual(now, JSON.parse(readFileSync(LOCK, "utf8")), "a locked character changed. undo it, or get the user's approval first");
});

test("the bible lists the real colours, heights and sizes", () => {
  const bible = readFileSync(new URL("../../.claude/rules/07-character-cast-bible.md", import.meta.url), "utf8").toLowerCase();
  for (const name of NAMES) {
    const row = bible.split("\n").find((l) => l.startsWith(`| ${name} | \``)) ?? "";
    for (const hex of INFO[name].colours) assert.ok(row.includes(hex.toLowerCase()), `${name} ${hex}`);
    const c: Character = CAST[name];
    const size = bible.split("\n").find((l) => l.startsWith(`| ${name} | ${(skullTop(c) / skullTop(CAST.max)).toFixed(2)}x | ${Math.round(skullTop(c) * CAST_SCALE)} | ${Math.round(c.build.R * 2 * CAST_SCALE)} | ${Math.round(c.build.limbW * CAST_SCALE)} |`));
    assert.ok(size, `${name} size row`);
    for (const face of Object.keys(c.expressions)) assert.ok(bible.includes(face.toLowerCase()), `${name} ${face}`);
  }
});

test("all drawings are clean, repeatable, and squash and hat lift do something", () => {
  for (const name of NAMES) {
    for (const svg of everything(name)) assert.ok(!/NaN|Infinity|undefined/.test(svg), name);
    const expression = Object.keys(CAST[name].expressions)[0];
    const still = draw(name, { expression });
    assert.equal(still, draw(name, { expression }));
    assert.notEqual(still, draw(name, { expression, squash: 0.8 }));
    if (name !== "gizmo" && name !== "maya") assert.notEqual(still, draw(name, { expression, hatOffset: { y: -0.5 } }));
    assert.throws(() => draw(name, { expression: "nope" }));
  }
});
