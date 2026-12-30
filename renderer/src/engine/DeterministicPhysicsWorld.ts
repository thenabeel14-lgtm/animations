import Matter from "matter-js";
import { add, dot, FPS, len, mul, PX_PER_M, sub, vec, type Vec } from "./core";

const { Bodies, Body, Composite, Engine } = Matter;

/** One video frame of physics. Never changes, no matter how fast the machine is. */
export const FRAME_DT_MS = 1000 / FPS;
/** newtons (or m/s² for a 1 kg body) to matter's px/ms² */
const TO_MATTER = PX_PER_M / 1e6;
const REST_SPEED = 0.02; // m/s

export type Animated<T> = T | ((frame: number) => T);

export interface Material {
  /** Coefficient of kinetic friction. The pair uses the lower of the two bodies. */
  friction: Animated<number>;
  /** Static friction. Defaults to the kinetic value. */
  staticFriction?: Animated<number>;
  /** Bounciness, 0 to 1. The pair uses the higher of the two bodies. */
  restitution?: number;
}

interface BaseBody extends Material {
  id: string;
}

export interface StaticBox extends BaseBody {
  kind: "static";
  /** Centre, in world pixels. */
  at: Vec;
  width: number;
  height: number;
  /** Radians, clockwise on screen. */
  angle?: number;
}

export interface DynamicBody extends BaseBody {
  kind: "dynamic";
  at: Vec;
  shape: { box: { width: number; height: number } } | { circle: { radius: number } };
  massKg: number;
  /** m/s */
  velocity?: Vec;
  angle?: number;
  lockRotation?: boolean;
  /** Balls: roll without slipping instead of sliding. `friction` is ignored. */
  rolls?: boolean;
  drag?: { cd: number; areaM2: number };
  /** Extra force in newtons, for thrust, ropes or pushes. */
  force?: (ctx: StepContext) => Vec;
  /**
   * Feet. The body tries to reach this speed along the ground (m/s), but can only
   * push as hard as friction allows. With no grip it can't speed up or brake.
   */
  walk?: (ctx: StepContext) => number | null;
  /** Carried along a fixed path until `release`, then thrown with the path's speed. */
  held?: { until: number; path: (frame: number, world: BodyLookup) => Vec };
}

export interface Pendulum {
  kind: "pendulum";
  id: string;
  pivot: Vec;
  lengthPx: number;
  radius: number;
  massKg: number;
  /** Radians from straight down. */
  angle: number;
  angularVelocity?: number;
  drag?: { cd: number; areaM2: number };
}

export type BodySpec = StaticBox | DynamicBody | Pendulum;
export type BodyLookup = (id: string) => { position: Vec; velocity: Vec };

export interface StepContext {
  frame: number;
  position: Vec;
  /** m/s */
  velocity: Vec;
  massKg: number;
  grounded: boolean;
}

export interface WorldConfig {
  bodies: BodySpec[];
  /** m/s². Default 9.81. */
  gravity?: number;
  /** kg/m³. Default 1.225. */
  airDensity?: number;
  /** m/s */
  wind?: Animated<Vec>;
  /** Slices of each 1000/60 ms frame. Lock it for a whole episode. */
  substeps?: number;
}

/** All forces in newtons, y down. */
export interface Forces {
  gravity: Vec;
  normal: Vec;
  friction: Vec;
  drag: Vec;
  applied: Vec;
  net: Vec;
}

export interface BodyState {
  id: string;
  position: Vec;
  angle: number;
  /** m/s */
  velocity: Vec;
  speed: number;
  /** m/s², from the net force. */
  acceleration: Vec;
  massKg: number;
  forces: Forces;
  /** Touching something that holds it up. */
  contact: { point: Vec; normal: Vec; with: string; mu: number; slipping: boolean } | null;
}

export interface ContactEvent {
  /** First frame where the contact is visible. */
  frame: number;
  bodies: [string, string];
  point: Vec;
  /** Unit vector pointing at the first body. */
  normal: Vec;
  /** Closing speed along the normal, m/s. */
  impactSpeed: number;
  /** N·s */
  impulse: number;
}

export interface WorldSnapshot {
  frame: number;
  bodies: Readonly<Record<string, BodyState>>;
  /** Contacts that started on this frame. */
  events: readonly ContactEvent[];
}

const ZERO = vec(0, 0);
const NO_FORCES: Forces = {
  gravity: ZERO, normal: ZERO, friction: ZERO, drag: ZERO, applied: ZERO, net: ZERO,
};

const at = <T,>(v: Animated<T>, frame: number): T =>
  typeof v === "function" ? (v as (f: number) => T)(frame) : v;

const quadraticDrag = (
  drag: { cd: number; areaM2: number } | undefined, velocity: Vec, wind: Vec, rho: number,
): Vec => {
  if (!drag) return ZERO;
  const rel = sub(velocity, wind);
  return mul(rel, -0.5 * rho * drag.cd * drag.areaM2 * len(rel));
};

/** Matter stores velocity in px per 1/60 s. */
const toMs = (v: Vec): Vec => mul(v, FPS / PX_PER_M);
const fromMs = (v: Vec): Vec => mul(v, PX_PER_M / FPS);

interface Contact {
  other: string;
  /** Points from the other body to this one. */
  normal: Vec;
  point: Vec;
}

/**
 * Matter-js finds collisions and keeps bodies apart. Gravity, drag, friction and
 * pendulums are ours, because matter's friction changes with the step size and
 * lets blocks slide about 1.8x too far. Everything taught on screen has to be right.
 *
 * Snapshots are always computed in order from frame 0 and cached, so frame 200 is
 * the same whether it's rendered first, last or in another tab.
 *
 * Limits: friction acts at the centre of mass (blocks don't tip from it), and a
 * body under a stack doesn't feel the extra weight in its friction.
 */
export class DeterministicPhysicsWorld {
  readonly gravity: number;
  readonly airDensity: number;
  private readonly substeps: number;
  private readonly engine: Matter.Engine;
  private readonly specs = new Map<string, BodySpec>();
  private readonly live = new Map<string, Matter.Body>();
  private readonly swing = new Map<string, { angle: number; omega: number }>();
  private readonly carried = new Map<string, Vec>();
  private readonly touching = new Set<string>();
  private readonly cache: WorldSnapshot[] = [];

  constructor(private readonly config: WorldConfig) {
    this.gravity = config.gravity ?? 9.81;
    this.airDensity = config.airDensity ?? 1.225;
    this.substeps = config.substeps ?? 4;
    if (!Number.isInteger(this.substeps) || this.substeps < 1) {
      throw new Error("substeps must be a whole number of 1 or more");
    }
    this.engine = Engine.create({ positionIterations: 12, velocityIterations: 8 });
    this.engine.gravity.scale = 0;

    for (const spec of config.bodies) {
      if (this.specs.has(spec.id)) throw new Error(`two bodies are called "${spec.id}"`);
      this.specs.set(spec.id, spec);
      const body = this.build(spec);
      this.live.set(spec.id, body);
      Composite.add(this.engine.world, body);
    }
    this.cache.push(this.capture(0, [], new Map()));
  }

  /** State of the world at a whole frame. */
  snapshot(frame: number): WorldSnapshot {
    if (!Number.isInteger(frame) || frame < 0) {
      throw new Error(`frame must be a whole number of 0 or more, got ${frame}`);
    }
    while (this.cache.length <= frame) this.cache.push(this.step(this.cache.length));
    return this.cache[frame];
  }

  body(id: string, frame: number): BodyState {
    const state = this.snapshot(frame).bodies[id];
    if (!state) throw new Error(`no body called "${id}"`);
    return state;
  }

  /** Position between frames, for motion trails. */
  positionAt(id: string, frame: number): Vec {
    const lo = Math.max(0, Math.floor(frame));
    const a = this.body(id, lo).position;
    if (frame <= lo) return a;
    const b = this.body(id, lo + 1).position;
    return add(a, mul(sub(b, a), frame - lo));
  }

  /** Every contact from frame 0 up to and including `frame`. */
  eventsUntil(frame: number): ContactEvent[] {
    this.snapshot(frame);
    return this.cache.slice(0, frame + 1).flatMap((s) => s.events);
  }

  private build(spec: BodySpec): Matter.Body {
    // Matter's own friction is off. See applyFriction.
    const base = {
      label: spec.id, friction: 0, frictionStatic: 0, frictionAir: 0, slop: 0.5,
      restitution: spec.kind === "pendulum" ? 0 : (spec.restitution ?? 0),
    };
    if (spec.kind === "static") {
      return Bodies.rectangle(spec.at.x, spec.at.y, spec.width, spec.height, {
        ...base, isStatic: true, angle: spec.angle ?? 0,
      });
    }
    if (spec.kind === "pendulum") {
      this.swing.set(spec.id, { angle: spec.angle, omega: spec.angularVelocity ?? 0 });
      const p = this.bob(spec);
      return Bodies.circle(p.x, p.y, spec.radius, { ...base, isStatic: true });
    }
    const body = "box" in spec.shape
      ? Bodies.rectangle(spec.at.x, spec.at.y, spec.shape.box.width, spec.shape.box.height, base)
      : Bodies.circle(spec.at.x, spec.at.y, spec.shape.circle.radius, base);
    Body.setMass(body, spec.massKg);
    if (spec.lockRotation) Body.setInertia(body, Infinity);
    if (spec.angle) Body.setAngle(body, spec.angle);
    if (spec.velocity) Body.setVelocity(body, fromMs(spec.velocity));
    // A held body must not push things until it's thrown.
    if (spec.held) body.isSensor = true;
    return body;
  }

  private bob(spec: Pendulum): Vec {
    const { angle } = this.swing.get(spec.id)!;
    return vec(
      spec.pivot.x + Math.sin(angle) * spec.lengthPx,
      spec.pivot.y + Math.cos(angle) * spec.lengthPx,
    );
  }

  private readonly lookup: BodyLookup = (id) => {
    const body = this.live.get(id);
    if (!body) throw new Error(`no body called "${id}"`);
    return { position: vec(body.position.x, body.position.y), velocity: toMs(Body.getVelocity(body)) };
  };

  private step(frame: number): WorldSnapshot {
    const dt = FRAME_DT_MS / this.substeps;
    const events: ContactEvent[] = [];
    let forces = new Map<string, { forces: Forces; contact: BodyState["contact"] }>();

    for (let s = 0; s < this.substeps; s++) {
      const now = frame - 1 + s / this.substeps;
      const contacts = this.contacts();
      forces = new Map();
      for (const spec of this.config.bodies) {
        if (spec.kind === "pendulum") this.stepPendulum(spec, now, dt / 1000);
        if (spec.kind === "dynamic") {
          const result = this.applyForces(spec, now, dt / 1000, contacts.get(spec.id) ?? []);
          if (result) forces.set(spec.id, result);
        }
      }
      const before = new Map([...this.live].map(([id, b]) => [id, toMs(Body.getVelocity(b))]));
      Engine.update(this.engine, dt);
      events.push(...this.newContacts(frame, before));
      this.moveHeld(now + 1 / this.substeps);
    }
    return this.capture(frame, events, forces);
  }

  private activePairs(): Matter.Pair[] {
    return this.engine.pairs.list.filter((p: Matter.Pair) => p.isActive && !p.isSensor);
  }

  private contacts(): Map<string, Contact[]> {
    const out = new Map<string, Contact[]>();
    for (const pair of this.activePairs()) {
      const { bodyA, bodyB, supports, supportCount, normal } = pair.collision as Matter.Collision & {
        supportCount?: number;
      };
      const points = (supports as Vec[]).slice(0, supportCount ?? supports.length).filter(Boolean);
      const point = points.length
        ? mul(points.reduce((sum, p) => add(sum, p), ZERO), 1 / points.length)
        : vec(bodyA.position.x, bodyA.position.y);
      // Matter doesn't promise a direction, so point it from the other body to this one.
      const towardA = dot(normal, sub(bodyA.position, point)) - dot(normal, sub(bodyB.position, point)) >= 0
        ? vec(normal.x, normal.y) : vec(-normal.x, -normal.y);
      const push = (id: string, c: Contact) => out.set(id, [...(out.get(id) ?? []), c]);
      push(bodyA.label, { other: bodyB.label, normal: towardA, point });
      push(bodyB.label, { other: bodyA.label, normal: mul(towardA, -1), point });
    }
    return out;
  }

  private applyForces(spec: DynamicBody, frame: number, dt: number, contacts: Contact[]) {
    if (spec.held && frame < spec.held.until) return null;
    const body = this.live.get(spec.id)!;
    const velocity = toMs(Body.getVelocity(body));
    const gravity = vec(0, spec.massKg * this.gravity);
    const drag = quadraticDrag(spec.drag, velocity, at(this.config.wind ?? ZERO, frame), this.airDensity);

    // The contact that carries the most load is the one friction works on.
    const ctx: StepContext = {
      frame, velocity, massKg: spec.massKg, grounded: contacts.length > 0,
      position: vec(body.position.x, body.position.y),
    };
    const applied = spec.force?.(ctx) ?? ZERO;
    const load = add(add(gravity, drag), applied);
    const support = contacts
      .map((c) => ({ ...c, newtons: Math.max(0, -dot(load, c.normal)) }))
      .filter((c) => c.newtons > 1e-6)
      .sort((a, b) => b.newtons - a.newtons)[0];

    let normal = ZERO;
    let friction = ZERO;
    let contact: BodyState["contact"] = null;
    if (support) {
      normal = mul(support.normal, support.newtons);
      const result = this.applyFriction(spec, body, frame, dt, support, load, velocity, ctx);
      friction = result.friction;
      contact = {
        point: support.point, normal: support.normal, with: support.other,
        mu: result.mu, slipping: result.slipping,
      };
    }
    // Matter supplies the normal push itself, so it isn't added here.
    const push = mul(add(load, friction), TO_MATTER);
    body.force.x += push.x;
    body.force.y += push.y;
    const net = add(add(load, normal), friction);
    return { forces: { gravity, normal, friction, drag, applied, net }, contact };
  }

  /** Coulomb friction: static up to mu_s * N, kinetic at mu_k * N, never reversing the motion. */
  private applyFriction(
    spec: DynamicBody, body: Matter.Body, frame: number, dt: number,
    support: Contact & { newtons: number }, load: Vec, velocity: Vec, ctx: StepContext,
  ): { friction: Vec; mu: number; slipping: boolean } {
    const other = this.specs.get(support.other)!;
    const tangent = vec(-support.normal.y, support.normal.x);
    const surface = toMs(Body.getVelocity(this.live.get(support.other)!));
    const slide = dot(sub(velocity, surface), tangent);
    const along = dot(load, tangent);

    if (spec.rolls) {
      // Solid cylinder rolling without slipping: friction carries a third of the pull.
      const radius = "circle" in spec.shape ? spec.shape.circle.radius : 1;
      Body.setAngularVelocity(body, (slide * PX_PER_M) / FPS / radius);
      return { friction: mul(tangent, -along / 3), mu: 0, slipping: false };
    }

    const grip = (m: Material, fixed: boolean) =>
      at(fixed ? (m.staticFriction ?? m.friction) : m.friction, frame);
    const surfaceMaterial = other.kind === "pendulum" ? spec : other;
    const muK = Math.min(grip(spec, false), grip(surfaceMaterial, false));
    const muS = Math.max(muK, Math.min(grip(spec, true), grip(surfaceMaterial, true)));
    const maxKinetic = muK * support.newtons;
    const maxStatic = muS * support.newtons;

    // Force that would bring the slide (or the walking speed error) to zero in one step.
    const wanted = spec.walk?.(ctx);
    if (wanted !== undefined && wanted !== null) {
      const ground = support.normal.y < 0 ? 1 : -1; // tangent points right on a floor
      const direction = tangent.x * ground >= 0 ? 1 : -1;
      const error = wanted * direction - slide;
      const needed = (spec.massKg * error) / 0.1 - along; // legs correct speed over 0.1 s
      const slipping = Math.abs(needed) > maxStatic;
      const force = slipping ? Math.sign(needed) * maxKinetic : needed;
      return { friction: mul(tangent, force), mu: muK, slipping };
    }

    const stop = -(spec.massKg * slide) / dt - along;
    if (Math.abs(slide) <= REST_SPEED ? Math.abs(along) <= maxStatic : Math.abs(stop) <= maxKinetic) {
      if (Math.abs(along) <= maxStatic) {
        // Kill the last crumb of speed so a resting block never creeps.
        Body.setVelocity(body, fromMs(sub(velocity, mul(tangent, slide))));
        return { friction: mul(tangent, -along), mu: muS, slipping: false };
      }
    }
    const way = Math.abs(slide) > REST_SPEED ? Math.sign(slide) : Math.sign(along);
    return { friction: mul(tangent, -way * maxKinetic), mu: muK, slipping: true };
  }

  /** Exact swing (runge-kutta) instead of a stretchy matter constraint. */
  private stepPendulum(spec: Pendulum, frame: number, dt: number) {
    const lengthM = spec.lengthPx / PX_PER_M;
    const wind = at(this.config.wind ?? ZERO, frame);
    const accel = (angle: number, omega: number) => {
      const along = vec(Math.cos(angle), -Math.sin(angle));
      const drag = quadraticDrag(spec.drag, mul(along, omega * lengthM), wind, this.airDensity);
      return -(this.gravity / lengthM) * Math.sin(angle) + dot(drag, along) / (spec.massKg * lengthM);
    };
    const { angle: a, omega: w } = this.swing.get(spec.id)!;
    const k1 = accel(a, w);
    const k2 = accel(a + (w * dt) / 2, w + (k1 * dt) / 2);
    const w3 = w + (k2 * dt) / 2;
    const k3 = accel(a + ((w + (k1 * dt) / 2) * dt) / 2, w3);
    const k4 = accel(a + w3 * dt, w + k3 * dt);
    const angle = a + dt * w + (dt * dt * (k1 + k2 + k3)) / 6;
    const omega = w + (dt * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    this.swing.set(spec.id, { angle, omega });
    const body = this.live.get(spec.id)!;
    Body.setPosition(body, this.bob(spec));
    // Lets whatever it hits feel how fast it was going.
    Body.setVelocity(body, fromMs(vec(Math.cos(angle) * omega * lengthM, -Math.sin(angle) * omega * lengthM)));
    Body.setPosition(body, this.bob(spec));
  }

  private moveHeld(frame: number) {
    for (const spec of this.config.bodies) {
      if (spec.kind !== "dynamic" || !spec.held || frame > spec.held.until + 1e-9) continue;
      const body = this.live.get(spec.id)!;
      const here = spec.held.path(frame, this.lookup);
      const velocity = mul(sub(here, this.carried.get(spec.id) ?? here), this.substeps);
      this.carried.set(spec.id, here);
      Body.setPosition(body, here);
      Body.setVelocity(body, velocity);
      if (frame >= spec.held.until - 1e-9) body.isSensor = false;
    }
  }

  private newContacts(frame: number, before: Map<string, Vec>): ContactEvent[] {
    const found: ContactEvent[] = [];
    const now = new Set<string>();
    const contacts = this.contacts();
    for (const pair of this.activePairs()) {
      const [a, b] = [pair.collision.bodyA.label, pair.collision.bodyB.label];
      const key = [a, b].sort().join("|");
      now.add(key);
      if (this.touching.has(key)) continue;
      const [first, second] = this.specs.get(a)!.kind === "dynamic" ? [a, b] : [b, a];
      const contact = contacts.get(first)?.find((c) => c.other === second);
      if (!contact) continue;
      const impactSpeed = -dot(sub(before.get(first)!, before.get(second)!), contact.normal);
      if (impactSpeed < 0.05) continue;
      this.fixBounce(first, second, contact.normal, impactSpeed);
      const inverse = this.inverseMass(first) + this.inverseMass(second);
      const bounce = Math.max(this.restitution(first), this.restitution(second));
      found.push({
        frame, bodies: [first, second], point: contact.point, normal: contact.normal, impactSpeed,
        impulse: inverse > 0 ? ((1 + bounce) * impactSpeed) / inverse : 0,
      });
    }
    this.touching.clear();
    now.forEach((key) => this.touching.add(key));
    return found;
  }

  /** Matter loses some energy on a bounce. Off something solid, the exit speed is simply e * v. */
  private fixBounce(id: string, other: string, normal: Vec, impactSpeed: number) {
    const spec = this.specs.get(id)!;
    const bounce = Math.max(this.restitution(id), this.restitution(other));
    if (spec.kind !== "dynamic" || this.specs.get(other)!.kind !== "static") return;
    if (bounce === 0 || impactSpeed < 0.3 || !("circle" in spec.shape || spec.lockRotation)) return;
    const body = this.live.get(id)!;
    const v = toMs(Body.getVelocity(body));
    Body.setVelocity(body, fromMs(add(v, mul(normal, bounce * impactSpeed - dot(v, normal)))));
  }

  private inverseMass(id: string): number {
    const spec = this.specs.get(id)!;
    return spec.kind === "dynamic" ? 1 / spec.massKg : 0;
  }

  private restitution(id: string): number {
    const spec = this.specs.get(id)!;
    return spec.kind === "pendulum" ? 0 : (spec.restitution ?? 0);
  }

  private capture(
    frame: number, events: ContactEvent[],
    forces: Map<string, { forces: Forces; contact: BodyState["contact"] }>,
  ): WorldSnapshot {
    const bodies: Record<string, BodyState> = {};
    for (const spec of this.config.bodies) {
      const body = this.live.get(spec.id)!;
      const massKg = spec.kind === "static" ? Infinity : spec.massKg;
      const velocity = spec.kind === "static" ? ZERO : toMs(Body.getVelocity(body));
      const result = forces.get(spec.id);
      const f = result?.forces ?? NO_FORCES;
      bodies[spec.id] = {
        id: spec.id, massKg, velocity, speed: len(velocity),
        position: vec(body.position.x, body.position.y),
        angle: spec.kind === "pendulum" ? this.swing.get(spec.id)!.angle : body.angle,
        acceleration: Number.isFinite(massKg) ? mul(f.net, 1 / massKg) : ZERO,
        forces: f, contact: result?.contact ?? null,
      };
    }
    return { frame, bodies, events };
  }
}

/** Flat floor whose top edge is at `y`. Thick enough that nothing tunnels through. */
export const floor = (id: string, y: number, material: Material, width = 400_000): StaticBox => ({
  kind: "static", id, at: vec(0, y + 400), width, height: 800, ...material,
});

/** Ramp whose top surface starts at `foot` and climbs to the right. Use a negative angle to climb left. */
export const ramp = (
  id: string, foot: Vec, lengthPx: number, angleDeg: number, material: Material,
): StaticBox => {
  const angle = (-angleDeg * Math.PI) / 180;
  const way = angleDeg >= 0 ? 1 : -1;
  const along = mul(vec(Math.cos(angle), Math.sin(angle)), way);
  const down = vec(-Math.sin(angle), Math.cos(angle));
  const middle = add(add(foot, mul(along, lengthPx / 2)), mul(down, 200));
  return { kind: "static", id, at: middle, width: lengthPx, height: 400, angle, ...material };
};

export interface FlightSpec {
  from: Vec;
  /** m/s */
  velocity: Vec;
  massKg: number;
  drag?: { cd: number; areaM2: number };
  gravity?: number;
  airDensity?: number;
  wind?: Vec;
  /** Stops here. Usually the floor minus the radius. */
  landingY: number;
}

/** Predicted path of a thrown body, one point per frame. Same maths as the world, no collisions. */
export const predictFlight = (spec: FlightSpec, maxFrames = 600): Vec[] => {
  const dt = 1 / (FPS * 4);
  let p = mul(spec.from, 1 / PX_PER_M);
  let v = spec.velocity;
  const g = vec(0, spec.gravity ?? 9.81);
  const points: Vec[] = [spec.from];
  for (let i = 1; i <= maxFrames * 4; i++) {
    const f = quadraticDrag(spec.drag, v, spec.wind ?? ZERO, spec.airDensity ?? 1.225);
    const a = add(g, mul(f, 1 / spec.massKg));
    p = add(p, add(mul(v, dt), mul(a, (dt * dt) / 2)));
    v = add(v, mul(a, dt));
    const px = mul(p, PX_PER_M);
    if (px.y >= spec.landingY && v.y > 0) {
      points.push(vec(px.x, spec.landingY));
      break;
    }
    if (i % 4 === 0) points.push(px);
  }
  return points;
};

