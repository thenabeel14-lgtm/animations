import type { ReactNode } from "react";
import type { Vec } from "../core";
import type { Torso } from "./body";
import type { Expression } from "./head";
import { poly, useFlat } from "./shape";

export const RAD = Math.PI / 180;
/** Hidden in the black shape test. */
export const Flatless = ({ children }: { children: ReactNode }) => (useFlat() ? null : <>{children}</>);
/** Smooth curve through [angle, height] stops. */
export const mix = (stops: [number, number][]) => (az: number) => {
  const i = Math.max(1, stops.findIndex(([a]) => a >= az));
  const [[a0, v0], [a1, v1]] = [stops[i - 1], stops[i]];
  const t = Math.min(1, Math.max(0, (az - a0) / (a1 - a0)));
  return v0 + (v1 - v0) * t * t * (3 - 2 * t);
};
export const face = (o: Partial<Expression>): Expression => ({ eyes: [1, 1], pupil: 1, gaze: [0, 0], lid: 0, brows: [[0, 0], [0, 0]], mouth: "smile", ...o });
/** Vertical line on the shirt at one angle, cut where it goes round the side. */
export const seam = (t: Torso, az: number, from: number, to: number, grow = 1) => {
  const pts: Vec[] = [];
  for (let i = 0; i <= 16; i++) {
    const q = t.at(az, from + ((to - from) * i) / 16, grow);
    if (q.z > 0) pts.push(q);
  }
  return pts.length > 1 ? poly(pts) : "";
};
export const strip = (t: Torso, a: [number, number, number, number], grow = 1) => {
  const [azA, azB, top, bottom] = a;
  const pts: Vec[] = [];
  for (let i = 0; i <= 12; i++) pts.push(t.at(azA + ((azB - azA) * i) / 12, top, grow));
  for (let i = 12; i >= 0; i--) pts.push(t.at(azA + ((azB - azA) * i) / 12, bottom, grow));
  return `${poly(pts)}Z`;
};
export const facingUs = (t: Torso, az = 0) => t.at(az, 0.5).z > 0;
