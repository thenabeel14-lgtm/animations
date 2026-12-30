import { CameraTrack, type CameraKey } from "../../engine/cameraTrack";
import { PX_PER_M, vec, type Vec } from "../../engine/core";
import { clipAt, sceneAt, word } from "./timing";
import { hit, MACHINE_X, maxSpeed, maxX, MAYA_X, off, steps, TANK_X, tankSpeed, tankX, TOTAL } from "./world";

// ---------- shots ----------
export const S = {
  machine: sceneAt("off"),
  friction: clipAt("off-v2").from - 16,
  glide: sceneAt("glide"),
  maya: clipAt("glide-v2").from - 3,
  brake: clipAt("glide-v2").to + 3,
  tank: clipAt("glide-v4").from - 14,
  knob: sceneAt("rules"),
  hall: word("rules-v1", 1.55),
  warn: clipAt("rules-v2").from - 2,
  ask: sceneAt("ask"),
  look: clipAt("ask-v2").from - 22,
  bump: sceneAt("bump"),
  come: clipAt("leave-v2").from - 4,
  cant: clipAt("leave-v3").from - 4,
  end: sceneAt("end"),
};
const W = 14;
/** Follows aim ahead by the lag, so the body stays pinned in the frame. */
const lead = (v: number, w = W) => (2 * v * PX_PER_M) / w;
const followMax = (f: number) => maxX(f) + lead(maxSpeed(f));
const followTank = (f: number) => tankX(f) + lead(tankSpeed(f));
const target = (f: number): Vec => {
  if (f >= S.cant) return vec(followTank(f), 0);
  const riding = f < S.machine || (f >= S.glide && f < S.maya) || (f >= S.brake && f < S.tank) || (f >= S.hall && f < S.warn) || (f >= S.ask && f < S.look);
  return vec(riding ? followMax(f) : 0, 0);
};
export const ZIPPY_X = MACHINE_X - 330;
export const GIZMO_X = MACHINE_X + 860;
const keys: CameraKey[] = [
  { frame: 0, zoom: 0.72, offset: vec(260, -800) },
  { frame: 70, zoom: 0.92, offset: vec(200, -800), zoomSpeed: 4, follow: W },
  { frame: S.machine, zoom: 1.3, offset: vec(MACHINE_X + 170, -680), cut: true },
  { frame: S.friction, zoom: 2.1, offset: vec(GIZMO_X - 110, -820), cut: true },
  { frame: S.glide, zoom: 0.98, offset: vec(240, -760), cut: true },
  { frame: S.maya, zoom: 1.08, offset: vec(MAYA_X + 60, -780), cut: true },
  { frame: S.brake, zoom: 0.76, offset: vec(260, -860), cut: true },
  { frame: S.tank, zoom: 1.62, offset: vec(TANK_X - 60, -900), cut: true },
  { frame: S.knob, zoom: 1.5, offset: vec(MACHINE_X - 20, -680), cut: true },
  { frame: S.hall, zoom: 0.32, offset: vec(500, -1700), cut: true },
  { frame: S.warn, zoom: 1.24, offset: vec(GIZMO_X - 330, -640), cut: true },
  { frame: S.ask, zoom: 0.86, offset: vec(230, -780), cut: true },
  { frame: S.ask + 40, zoom: 1.3, offset: vec(90, -800), zoomSpeed: 5 },
  { frame: S.look, zoom: 2.2, offset: vec(GIZMO_X + 60, -800), cut: true },
  { frame: S.bump, zoom: 0.8, offset: vec(TANK_X - 330, -820), cut: true },
  { frame: S.come, zoom: 1.35, offset: vec(TANK_X - 330, -760), cut: true },
  { frame: S.cant, zoom: 1.25, offset: vec(-60, -880), cut: true },
  // The last beat gets smaller: both of them, drifting apart.
  { frame: S.end - 6, zoom: 0.36, offset: vec(-1900, -1500), follow: 6, zoomSpeed: 5 },
];
export const cuts = keys.filter((k) => k.cut).map((k) => k.frame);
export const track = new CameraTrack({
  frames: TOTAL + 1, target, keys,
  // Belly bump: a soft hit, one push sideways.
  shakes: [{ frame: hit, direction: vec(1, 0), kind: "normal" }],
});
export const strides = {
  "run/hero": steps.filter((s) => s.frame < S.machine).map(({ frame }) => ({ frame, zoom: 0.8 })),
  // He's out of the shot by now, further down the hall.
  "off/hero": steps.filter((s) => s.frame >= S.machine).map(({ frame }) => ({ frame: frame - S.machine, zoom: 0.3 })),
};
