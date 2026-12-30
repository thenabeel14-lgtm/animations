import { HERO_HEIGHT } from "../core";
import type { Character } from "./body";
import { max } from "./MaxRig";
import { GIZMO_COLOURS, gizmo } from "./GizmoRig";
import { MAYA_COLOURS, maya } from "./MayaRig";
import { TANK_COLOURS, tank } from "./TankRig";
import { ZIPPY_COLOURS, zippy } from "./ZippyRig";
import { BOLT_COLOURS, bolt } from "./BoltRig";

export { BoltRig } from "./BoltRig";
export { GizmoRig } from "./GizmoRig";
export { MaxRig } from "./MaxRig";
export { MayaRig } from "./MayaRig";
export { TankRig } from "./TankRig";
export { ZippyRig } from "./ZippyRig";
export { CastRig, type Character, type Pose, type RigProps } from "./body";
export { CastDefs, Silhouette } from "./shape";
export * from "./motion";

/** The whole cast. Locked: see .claude/rules/07-character-cast-bible.md */
export const CAST = { max, gizmo, maya, tank, zippy, bolt } satisfies Record<string, Character>;
export type CastName = keyof typeof CAST;
export const INFO: Record<CastName, { name: string; line: string; role: string; colours: string[] }> = {
  max: { name: "MAX", line: "the reckless test pilot", role: "tests every experiment with his own body", colours: ["#E63946", "#1A1D24", "#3B4252", "#FFFFFF", "#3E2723", "#1E242B"] },
  gizmo: { name: "PROFESSOR GIZMO", line: "the einstein genius", role: "builds the machine, brings the maths", colours: [GIZMO_COLOURS.coat, GIZMO_COLOURS.pen, GIZMO_COLOURS.tie, GIZMO_COLOURS.trousers, GIZMO_COLOURS.hair] },
  maya: { name: "MAYA", line: "the sharp strategist", role: "spots the flaw before it hurts", colours: [MAYA_COLOURS.jacket, MAYA_COLOURS.band, MAYA_COLOURS.top, MAYA_COLOURS.jogger, MAYA_COLOURS.hair] },
  tank: { name: "TANK", line: "the gentle giant, 200 kg", role: "mass, inertia, momentum", colours: [TANK_COLOURS.beanie, TANK_COLOURS.stripe, TANK_COLOURS.light, TANK_COLOURS.trousers, TANK_COLOURS.boot] },
  zippy: { name: "ZIPPY", line: "the hyperactive speedster", role: "speed, energy, bad buttons", colours: [ZIPPY_COLOURS.cap, ZIPPY_COLOURS.hoodie, ZIPPY_COLOURS.phones, ZIPPY_COLOURS.trousers, "#FFC300"] },
  bolt: { name: "OFFICER BOLT", line: "the grumpy inspector", role: "enforces the laws of physics", colours: [BOLT_COLOURS.navy, BOLT_COLOURS.gold, BOLT_COLOURS.hair, BOLT_COLOURS.belt, "#FFFFFF"] },
};
/** Floor to the top of the skull, without hat or hair. */
export const skullTop = (c: Character) => c.build.neck + c.build.headLift + c.build.R;
/** Draw every rig at this scale in the engine, so max stands 1158 px, which is 1.7 m. */
export const CAST_SCALE = HERO_HEIGHT / skullTop(max);
