/** Every number printed in ep02 comes from here. SI units. Solid on solid friction is 0, air drag stays on. */
export const g = 9.81;
export const MAX = 70;
export const BRENDA = 50; // tank's kettlebell
export const TANK = 200;
const AIR = 1.2;
const drag = (cdA: number, m: number) => (0.5 * AIR * cdA) / m;
/** Max upright, side on or facing the wind: about 0.6 m². An estimate. */
export const kMax = drag(0.6, MAX);
/** Coasting on the flat with air only. */
export const coast = (v0: number, t: number, k = kMax) => ({ v: v0 / (1 + k * v0 * t), x: Math.log(1 + k * v0 * t) / k });
/** Down a slope with air drag, small steps. */
export const downhill = (v0: number, length: number, grade: number, k: number) => {
  const a = g * Math.sin(Math.atan(grade));
  let [x, v, t] = [0, v0, 0];
  const dt = 1e-3;
  while (x < length) { v += (a - k * v * v) * dt; x += v * dt; t += dt; }
  return { v, t, a };
};
/** Bounce between two bodies, second one still. */
export const bump = (m1: number, v1: number, m2: number, e: number) => ({ v1: ((m1 - e * m2) * v1) / (m1 + m2), v2: ((1 + e) * m1 * v1) / (m1 + m2) });
/** Speed you get by throwing a mass away from rest. */
export const recoil = (m: number, v: number, me: number) => (m * v) / me;

export const OFF_AT = 3; // friction goes at 0:03, back at 10:03
export const BACK_AT = 603;
export const HICCUP_1 = 303;
export const HICCUP_2 = 501;
export const STREET = 99; // metres from the end of the second hiccup to the edge of the hill
export const HILL = 100;
export const GRADE = 0.1;
const MU = 0.5; // shorts on tarmac, an estimate

const rampEnd = Math.sqrt(2 * g * 2.3);
const flat = coast(rampEnd, 1);
const after = flat.v - MU * g;
const GRAB = 72; // seconds after the hiccup
const HOLD = 9;
const grab = coast(after, GRAB);
const together = (MAX * grab.v) / (MAX + BRENDA);
const held = coast(together, HOLD, drag(0.6, MAX + BRENDA));
const brendaThrow = ((MAX + BRENDA) * held.v) / BRENDA;
const lipLeft = STREET - grab.x - held.x;
const brendaHill = downhill(brendaThrow, HILL, GRADE, drag(0.02, BRENDA));
const edgeAt = (Math.exp(STREET * kMax) - 1) / (kMax * after);
const maxHill = downhill(coast(after, edgeAt).v, HILL, GRADE, kMax);
const secondsLeft = BACK_AT - (HICCUP_2 + 1) - edgeAt;
const atZero = coast(maxHill.v, secondsLeft - maxHill.t).v;
export const story = {
  tankBump: bump(MAX, 3, TANK, 0.35),
  sandwich: recoil(0.2, 7, MAX), cap: recoil(0.1, 10, MAX), push: recoil(BRENDA, 1.4, MAX),
  car: downhill(0, HILL, GRADE, drag(0.7, 1400)),
  rampEnd, before: flat.v, after, burnt: 0.5 * MAX * (flat.v ** 2 - after ** 2), scrape: (flat.v + after) / 2,
  grab: grab.v, grabAt: grab.x, together, held: held.v, brendaThrow, lipLeft, brendaHill,
  brendaBottomAt: HICCUP_2 + 1 + GRAB + HOLD + lipLeft / brendaThrow + brendaHill.t,
  /** If he doesn't throw. */
  fail: { edgeSecondsLeft: secondsLeft, bottom: maxHill.v, atZero, slide: atZero ** 2 / (2 * MU * g) },
  drift: (clock: number) => { const c = coast(after, clock - HICCUP_2 - 1); return { v: c.v, left: STREET - c.x }; },
};
