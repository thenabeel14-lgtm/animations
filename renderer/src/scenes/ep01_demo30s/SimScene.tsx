import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { CameraTrack, shakesFrom } from "../../engine/cameraTrack";
import { clamp, lerp, n, rotate, smoothstep, vec, VIEW, type Vec } from "../../engine/core";
import { ContactShadows, EnvironmentFXLayer, type ShadowCaster } from "../../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D } from "../../engine/ParallaxStage25D";
import type { DustBurst } from "../../engine/particles";
import { MotionBlur, WhipBlur } from "../../engine/StudioPostProcessing";
import { LABEL_FONT, THEME } from "../../engine/theme";
import { VectorAndFormulaHUD } from "../../engine/VectorAndFormulaHUD";
import { VirtualCamera2D } from "../../engine/VirtualCamera2D";
import { Actor, ground, STAND, tremble } from "./actors";
import { accelerate, alive, CastDefs, castRun, GizmoRig, handTo, lerpPose, MaxRig, overshoot, poseTrack, smooth, type Pose } from "./cast";
import { BUNDLE, CashBundle, CashFlurry, dollars, HudCard, ROUND } from "./props";
import { labFar, labSky } from "./sets";
import { balance, bonk, crash, flight, hatLands, landing, lastTick, launch, maxAt, maxSpeed, monthAt, months, monthState, nozzles, PAD, releaseOf, RUN, steps, stop, TOWER, towerIds } from "./simWorld";
import { clipAt, sceneFrames, talkOf, word } from "./timing";

const LINE = "#1A1D24";
const pull = clipAt("sim-lever").from - 3;
const down = clipAt("sim-lever").from;
const v1 = clipAt("sim-v1");
const reveal = down + 26;
const cutGo = word("sim-v1", 2.62);
const cutPad = v1.to + 2;
const cutNo = clipAt("sim-v2").to + 2;
const cutLaunch = launch - 9;
const frames = sceneFrames("sim");

// ---------- the lever ----------
const PIVOT = vec(690, -300);
const LEVER = 600;
const leverAngle = (f: number): number => (f < pull ? -4 - 5 * smooth(f / pull) + tremble(f, "lever", 0.7).x
  : -9 - 66 * accelerate((f - pull) / (down - pull)) - (f > down ? 5 * Math.exp(-(f - down) / 5) * Math.sin((f - down) * 1.1) : 0));
const knob = (f: number): Vec => { const p = rotate(vec(0, -LEVER), (leverAngle(f) * Math.PI) / 180); return vec(PIVOT.x + p.x, PIVOT.y + p.y); };
const gizmoX = (f: number): number => lerp(450, -30, overshoot((f - pull) / 12));
const GIZMO_TURN = 66;
const strain = (f: number): Pose => {
  const k = knob(f);
  const x = gizmoX(f);
  const at = (dy: number, side: number) => handTo(vec(k.x - x - 30, k.y + dy), GIZMO_TURN, side);
  return {
    hip: [0, -52, -60], lean: -14, hands: [at(-20, -46), at(46, 46)], elbows: [[-1, -0.4, -0.3], [1, -0.4, -0.3]], grip: ["fist", "fist"], feet: [[-60, 0, 100], [60, 0, 30]],
    pitch: [16, 0], splay: [-6, 6], headTilt: -8, headAt: [0, -10, -8],
  };
};
const YELL: Pose = { hip: [0, 8, 0], lean: -6, hands: [[-265, 690, 60], [270, 700, 70]], elbows: [[-1, -0.6, 0], [1, -0.6, 0]], grip: ["open", "point"], feet: [[-90, 0, 0], [90, 0, 0]], headTilt: -6 };
const gizmoLater = poseTrack([
  { at: 0, pose: YELL },
  { at: word("sim-v1", 1.45), pose: { ...YELL, hands: [[-190, 330, 60], [250, 560, 170]], lean: 8 } },
  { at: word("sim-v1", 3.2), pose: { ...YELL, lean: 14, hands: [[-240, 600, 40], [230, 520, 240]] }, frames: 9 },
  { at: cutNo - 6, pose: { ...YELL, lean: 10, hands: [[-150, 500, 170], [150, 505, 175]], grip: ["fist", "fist"], headTilt: 8, headAt: [0, -8, 20] } },
]);
const gizmoPose = (f: number): Pose => (f < down + 12 ? strain(f) : lerpPose(strain(f), gizmoLater(f), overshoot((f - down - 12) / 16)));
const gizmoTurn = (f: number): number => lerp(GIZMO_TURN, 26, smooth((f - down - 12) / 14));

// ---------- max ----------
const NERVOUS: Pose = { ...STAND, hip: [0, -18, 0], hands: [[-170, 470, 90], [170, 480, 90]], elbows: [[-1, -0.5, 0], [1, -0.5, 0]], grip: ["open", "open"], headTilt: 6 };
const COIL: Pose = { ...STAND, hip: [0, -120, -30], lean: 30, hands: [[-190, 250, -60], [190, 260, -60]], grip: ["open", "open"], headAt: [0, -20, 20], squash: 0.93 };
const FLY: Pose = {
  hip: [0, 60, 0], lean: -10, sway: -10, hands: [[-300, 660, 80], [300, 600, 60]], elbows: [[-0.2, 1, 0], [0.3, -1, 0]], grip: ["open", "open"], feet: [[-180, 170, -90], [150, 60, -150]], pitch: [-30, -50],
  splay: [-40, 25], knees: [[-0.6, 0.8, 1], [0.7, 0.2, 1]], headTilt: -10, hat: { x: 0.1, y: -0.3, rot: 16 }, airborne: true,
};
const SMACK: Pose = { ...FLY, hip: [0, 40, 0], lean: 34, hands: [[-260, 400, 250], [260, 520, 230]], feet: [[-120, 130, -220], [110, 70, -240]] };
const SKID: Pose = {
  hip: [0, -190, -20], lean: 40, hands: [[-190, 40, 190], [150, 380, -170]], elbows: [[-1, 0.8, -0.3], [1, 0.4, -1]], grip: ["flat", "open"], feet: [[-90, 0, -130], [80, 0, 120]],
  pitch: [-20, 0], splay: [-10, 10], headAt: [0, -26, 20], squash: 0.88, hat: { x: 0, y: -0.2, rot: 10 },
};
const CHEER: Pose = { hip: [0, 10, 0], lean: -8, hands: [[-270, 800, 40], [270, 805, 40]], elbows: [[-1, -0.3, 0], [1, -0.3, 0]], grip: ["fist", "fist"], feet: [[-84, 0, 0], [84, 0, 0]], headTilt: -5 };
const FLAT: Pose = { hip: [0, -198, -30], lean: 24, hands: [[-250, 30, 110], [250, 30, 110]], elbows: [[-1, 0.8, -0.3], [1, 0.8, -0.3]], grip: ["flat", "flat"], feet: [[-160, 0, 20], [160, 0, 20]], knees: [[-1, 0.5, 0.6], [1, 0.5, 0.6]], splay: [-50, 50], headYaw: -14, headTilt: 6, headAt: [0, -34, 10], squash: 0.76 };
const SIT: Pose = { ...FLAT, hip: [0, -170, -20], squash: 0.95, headTilt: 12, headAt: [0, -14, 0] };
const early = poseTrack([
  { at: 0, pose: NERVOUS }, { at: launch - 22, pose: COIL, frames: 16 }, { at: launch - 4, pose: FLY, frames: 6 },
  { at: crash.frame, pose: SMACK, frames: 5 }, { at: crash.frame + 20, pose: FLY, frames: 20 }, { at: landing.frame, pose: SKID, frames: 4 },
]);
const late = poseTrack([{ at: 0, pose: CHEER }, { at: bonk, pose: FLAT, frames: 3 }, { at: bonk + 20, pose: SIT, frames: 14 }, { at: hatLands, pose: { ...SIT, squash: 0.87 }, frames: 3 }, { at: hatLands + 6, pose: SIT, frames: 12 }]);
const running = (f: number) => castRun(maxAt(f).x, RUN);
const maxPose = (f: number): Pose => {
  if (f < RUN.from) return early(f);
  if (f < stop) return lerpPose(SKID, running(f), smooth((f - RUN.from) / 16));
  return lerpPose(running(f), late(f), smooth((f - stop - 4) / 16));
};
const maxTurn = (f: number): number => (f < launch - 22 ? 8 : f < stop ? lerp(8, RUN.facing, smooth((f - launch + 22) / 20)) : lerp(RUN.facing, 12, smooth((f - stop - 2) / 16)));
/** Flying: nose up, then the tower tips him forward, then he's upright for the landing. */
const maxTilt = (f: number): number => (f < launch - 4 || f > landing.frame ? 0
  : f < crash.frame ? lerp(0, 32, smooth((f - launch + 4) / 18)) : lerp(32, 0, smooth((f - crash.frame) / (landing.frame - crash.frame))) + 22 * Math.sin(Math.PI * clamp((f - crash.frame) / (landing.frame - crash.frame))));
const maxFace = (f: number) => (f < word("sim-v2", 0.35) ? "Calculating" : f < cutLaunch ? "Mind Blown" : f < landing.frame ? "Pure Panic" : f < RUN.from + 6 ? "Dizzy"
  : f < stop - 60 ? "Pure Panic" : f < stop + 2 ? "Determined" : f < bonk ? "Happy" : "Dizzy");

// ---------- camera ----------
const lead = (f: number) => (2 * maxSpeed(f) * 681) / 14;
const finalX = maxAt(frames).x;
export const simTrack = new CameraTrack({
  frames: frames + 1,
  target: (f) => (f < launch ? vec(0, 0) : f < stop ? vec(maxAt(f).x + (f > RUN.from ? lead(f) : 0), 0) : vec(finalX, 0)),
  keys: [
    { frame: 0, zoom: 1.02, offset: vec(480, -800) },
    { frame: reveal, zoom: 0.15, offset: vec(8600, -4300), follow: 9, zoomSpeed: 9 },
    { frame: cutGo, zoom: 1.28, offset: vec(-330, -800), cut: true },
    { frame: cutPad, zoom: 1.24, offset: vec(PAD.x + 60, -870), cut: true },
    { frame: cutNo, zoom: 2.15, offset: vec(60, -780), cut: true },
    { frame: cutLaunch, zoom: 0.62, offset: vec(PAD.x + 900, -1080), cut: true },
    // Left behind for a moment, then it has to catch up.
    { frame: launch, zoom: 0.5, offset: vec(-100, -1250), follow: 7, zoomSpeed: 8 },
    { frame: RUN.from, zoom: 0.62, offset: vec(-260, -1010), follow: 14, zoomSpeed: 8 },
    { frame: stop, zoom: 0.8, offset: vec(-240, -880), follow: 9, zoomSpeed: 7 },
    { frame: bonk + 26, zoom: 1.15, offset: vec(-430, -560), follow: 7, zoomSpeed: 6 },
  ],
  shakes: shakesFrom([crash, landing]),
});
export const simCuts = [cutGo, cutPad, cutNo, cutLaunch];
export const simStrides = steps.map(({ frame }) => ({ frame, zoom: simTrack.at(frame).zoom }));

// ---------- set pieces ----------
const Machine = ({ frame }: { frame: number }) => {
  const power = clamp((frame - down) / 10);
  return (
    <g strokeLinejoin="round">
      <defs>
        <linearGradient id="machine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9cbc6" /><stop offset="1" stopColor="#82857f" /></linearGradient>
        <radialGradient id="machine-lamp"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M430 0V-190Q430 -230 470 -230H1180Q1220 -230 1220 -190V0Z" fill="url(#machine)" stroke={LINE} strokeWidth={13} />
      <path d="M452 -30V-190Q452 -208 474 -208H1160" fill="none" stroke="#ffffff" strokeWidth={11} opacity={0.65} strokeLinecap="round" />
      <path d={`M${PIVOT.x - 130} -230A130 130 0 0 1 ${PIVOT.x + 130} -230Z`} fill="#6c6f6a" stroke={LINE} strokeWidth={12} />
      <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${n(leverAngle(frame))})`}>
        <rect x={-27} y={-LEVER} width={54} height={LEVER + 20} rx={24} fill="#8d908a" stroke={LINE} strokeWidth={12} /><path d={`M-11 ${-LEVER + 60}V-30`} stroke="#ffffff" strokeWidth={9} opacity={0.6} strokeLinecap="round" />
        <circle cy={-LEVER - 60} r={82} fill={THEME.accentB} stroke={LINE} strokeWidth={13} /><path d={`M-48 ${-LEVER - 78}Q-38 ${-LEVER - 118} 2 ${-LEVER - 122}`} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
      </g>
      <circle cx={PIVOT.x} cy={PIVOT.y} r={40} fill="#4b4e4a" stroke={LINE} strokeWidth={11} />
      <text x={990} y={-92} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={64} fill={THEME.ink}>{power > 0.5 ? "ON" : "OFF"}</text>
      <circle cx={990} cy={-300} r={34} fill={power > 0.5 ? "#ffffff" : "#6c6f6a"} stroke={LINE} strokeWidth={10} />{power > 0 ? <circle cx={990} cy={-300} r={150} fill="url(#machine-lamp)" opacity={n(power * (0.75 + 0.25 * Math.sin(frame / 7)))} /> : null}
    </g>
  );
};

const Pad = ({ frame }: { frame: number }) => {
  const f = frame - launch;
  const up = f < -PUSH_FRAMES ? 0 : f < 0 ? smooth((f + PUSH_FRAMES) / PUSH_FRAMES) : 1 + 0.5 * Math.exp(-f / 9) * Math.sin(f * 0.9);
  const coil = 16 * smooth((frame - launch + 22) / 14) * (f < -PUSH_FRAMES ? 1 : 0);
  const top = -PAD.height + coil - 170 * up;
  return (
    <g stroke={LINE} strokeLinejoin="round">
      <path d={Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${i % 2 ? 1850 : 1550} ${n(lerp(-26, top + 28, i / 8))}`).join("")} fill="none" strokeWidth={22} strokeLinecap="round" />
      <rect x={1440} y={-30} width={520} height={30} rx={12} fill="#6c6f6a" strokeWidth={11} />
      <rect x={1430} y={n(top)} width={540} height={52} rx={22} fill={THEME.accentB} strokeWidth={13} /><path d={`M1466 ${n(top + 17)}H1920`} stroke="#ffffff" strokeWidth={9} opacity={0.65} strokeLinecap="round" />
    </g>
  );
};
const PUSH_FRAMES = 5;

const Tower = ({ x, rows, columns = 2 }: { x: number; rows: number; columns?: number }) => (
  <>{Array.from({ length: rows * columns }, (_, i) => <CashBundle key={i} at={vec(x + (i % columns) * 430, -BUNDLE.height / 2 - Math.floor(i / columns) * BUNDLE.height)} text={false} />)}</>
);

const Pipes = ({ from, to, frame }: { from: number; to: number; frame: number }) => (
  <g strokeLinejoin="round">
    <rect x={from} y={-3250} width={to - from} height={300} fill="#a7aaa4" stroke={LINE} strokeWidth={13} /><path d={`M${from} -3205H${to}`} stroke="#ffffff" strokeWidth={26} opacity={0.55} />
    {nozzles.map(({ x, drop }, i) => {
      const kick = frame >= releaseOf(i) ? 26 * Math.exp(-(frame - releaseOf(i)) / 6) : 0;
      return (
        <g key={drop} transform={`translate(${n(x)} ${n(-kick)})`}>
          <path d="M-170 -2960H170L250 -2700V-2500H-250V-2700Z" fill="#8b8e88" stroke={LINE} strokeWidth={13} /><path d="M-150 -2930L-222 -2690V-2530" fill="none" stroke="#ffffff" strokeWidth={13} opacity={0.6} strokeLinecap="round" />
          <text y={-2570} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={150} fill={THEME.paper} stroke={LINE} strokeWidth={14} paintOrder="stroke">{i + 1}</text>
        </g>
      );
    })}
  </g>
);

// ---------- number card ----------
const Counter = ({ frame }: { frame: number }) => {
  const month = monthAt(frame);
  const since = frame - lastTick(frame);
  const pop = 1 + 0.07 * (1 - smooth(since / 10));
  const done = month === 12;
  const saved = balance(month);
  const first = word("sim-v1", 1.51);
  const show = frame < cutPad ? (frame - first) / 12 : (frame - landing.frame - 10) / 12;
  if (frame >= cutPad && frame < landing.frame + 10) return null;
  const bar = 1240;
  return (
    <HudCard x={192} y={130} width={1400} height={done ? 760 : 620} show={show}>
      <text x={80} y={122} fontFamily={LABEL_FONT} fontSize={82} fill={THEME.inkSoft}>{done ? "YEAR 1" : month ? `MONTH ${month}` : "THE PLAN"}</text>
      <text x={1320} y={122} textAnchor="end" fontFamily={LABEL_FONT} fontSize={72} fill={THEME.inkSoft}>7% a year, assumed</text>
      <g transform={`translate(76 336) scale(${n(pop)})`}>
        <text fontFamily={LABEL_FONT} fontWeight="bold" fontSize={month ? 230 : 190} fill={THEME.accentA}>{month ? dollars(saved) : "$500 / month"}</text>
      </g>
      <rect x={80} y={410} width={bar} height={46} rx={23} fill={THEME.greyLight} /><rect x={80} y={410} width={n(Math.max(month ? 14 : 0, (bar * saved) / 1e6))} height={46} rx={7} fill={THEME.accentA} />
      <text x={80} y={552} fontFamily={LABEL_FONT} fontSize={76} fill={THEME.inkSoft}>$0</text><text x={1320} y={552} textAnchor="end" fontFamily={LABEL_FONT} fontSize={76} fill={THEME.inkSoft}>$1,000,000</text>
      {done && since > 20 ? <text x={700} y={690} textAnchor="middle" fontFamily={LABEL_FONT} fontWeight="bold" fontSize={104} fill={THEME.accentB} opacity={n(clamp((since - 20) / 8))}>{`${dollars(1e6 - Math.round(saved))} to go`}</text> : null}
    </HudCard>
  );
};

const talkGizmo = talkOf("sim-v1", "sim-v3");
const talkMax = talkOf("sim-v2");
const dustOf = (e: typeof crash): DustBurst => ({ frame: e.frame, point: e.point, normal: e.normal, speed: e.impactSpeed, kind: "landing" });
const skidDust: DustBurst[] = Array.from({ length: Math.ceil((RUN.from - landing.frame) / 3) }, (_, i) => landing.frame + i * 3).map((frame) => ({ frame, point: vec(maxAt(frame).x - 90, 0), normal: vec(0, -1), speed: maxSpeed(frame) * 0.6, kind: "foot" }));
const stepDust: DustBurst[] = steps.map((s) => ({ frame: s.frame, point: vec(s.x, 0), normal: vec(0, -1), speed: RUN.speed, kind: "foot" }));
const rainEvents = months.eventsUntil(frames).filter((e) => e.impactSpeed > 3 && e.bodies[1] === "floor");
const fx = [...rainEvents];

const seen = (x: number, frame: number, margin = 700): boolean => {
  const s = simTrack.toScreen(vec(x, -500), frame);
  return s.x > -margin && s.x < VIEW.width + margin;
};

export const SimScene = () => {
  const frame = useCurrentFrame();
  const power = smoothstep(down, down + 40, frame);
  const wide = simTrack.at(frame).zoom < 0.2;
  const cash: { id: string; at: (f: number) => Vec; angle: number }[] = [
    ...towerIds.map((id) => ({ id, at: (f: number) => flight.positionAt(id, f), angle: flight.body(id, frame).angle })),
    ...nozzles.map((_, i) => ({ id: `month-${i}`, at: (f: number) => monthState(i, f).position, angle: monthState(i, frame).angle })).filter((_, i) => frame >= releaseOf(i)),
  ].filter((b) => seen(b.at(frame).x, frame));
  const shadows: ShadowCaster[] = cash.map((b) => ({ id: b.id, bottom: vec(b.at(frame).x, b.at(frame).y + BUNDLE.height / 2), width: BUNDLE.width }));
  const actor = (f: number): ReactNode => (
    <Actor at={vec(maxAt(f).x, maxAt(f).y)} tilt={maxTilt(f)}>
      <MaxRig expression={maxFace(f)} pose={alive(maxPose(f), f, "max", talkMax(f))} facing={maxTurn(f)} shadow={f < launch - 4 || f >= landing.frame} />
    </Actor>
  );
  return (
    <VirtualCamera2D track={simTrack}>
      <WhipBlur cuts={simCuts}>
        <ParallaxStage25D anchor={vec(900, -900)} seed="lab" sky={labSky} far={labFar(power, frame)}>
          <CastDefs />
          <FloorSlab from={-16000} to={44000} />
          <Pipes from={-16000} to={44000} frame={frame} />
          {[[-4200, 5], [3500, 4], [9600, 11], [12600, 7], [17800, 13], [21500, 9]].filter(([x]) => seen(x, frame, 1400) && (wide || x < 3000 || frame < launch)).map(([x, rows]) => <Tower key={x} x={x} rows={rows} />)}
          <ContactShadows ground={ground} casters={shadows} />
          {seen(800, frame, 2000) ? <Machine frame={frame} /> : null}
          {seen(PAD.x, frame) ? <Pad frame={frame} /> : null}
          {seen(gizmoX(frame), frame) ? (
            <Actor at={vec(gizmoX(frame), 0)}>
              <GizmoRig expression={frame < down ? "Mad inventor" : frame < cutNo ? "Eureka" : "Mad inventor"} pose={alive(gizmoPose(frame), frame, "gizmo", talkGizmo(frame))} facing={gizmoTurn(frame)} />
            </Actor>
          ) : null}
          {cash.map((b) => <MotionBlur key={b.id} positionAt={b.at} samples={6} render={(f) => <CashBundle at={b.at(f)} angle={b.angle} />} />)}
          <CashFlurry from={vec(TOWER.x + 200, crash.point.y)} push={vec(9, -2)} age={frame - crash.frame} seed="flurry" />
          <CashFlurry from={vec(maxAt(bonk).x, -1100)} push={vec(0, -4)} age={frame - bonk} seed="bonk" count={16} />
          <MotionBlur positionAt={(f) => vec(maxAt(f).x, maxAt(f).y)} samples={7} render={actor} />
          <EnvironmentFXLayer seed="sim" events={fx} steps={[dustOf(crash), dustOf(landing), ...skidDust, ...stepDust]} ringSpeed={99} />
        </ParallaxStage25D>
      </WhipBlur>
      <VectorAndFormulaHUD><Counter frame={frame} /></VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};
