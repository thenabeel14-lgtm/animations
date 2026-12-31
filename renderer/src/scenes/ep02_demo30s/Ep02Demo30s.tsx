import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { AudioSyncTrack } from "../../engine/AudioSyncTrack";
import {
  accelerate, alive, CAST, CAST_SCALE, CastDefs, castRun, GizmoRig, handAt, handTo, lerpPose, MaxRig, MayaRig, poseTrack, smooth, TankRig, ZippyRig, type Pose,
} from "../../engine/cast";
import { useCastFont } from "../../engine/cast/useCastFont";
import { add, clamp, lerp, PX_PER_M, vec, VIEW, type Vec } from "../../engine/core";
import { EnvironmentFXLayer } from "../../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D } from "../../engine/ParallaxStage25D";
import type { DustBurst } from "../../engine/particles";
import { MotionBlur, StudioPostProcessing, WhipBlur } from "../../engine/StudioPostProcessing";
import { VectorAndFormulaHUD, type Vector } from "../../engine/VectorAndFormulaHUD";
import { LABEL_FONT, THEME } from "../../engine/theme";
import { VirtualCamera2D } from "../../engine/VirtualCamera2D";
import { Actor } from "../ep01_demo30s/actors";
import { HudCard, Sandwich } from "../ep01_demo30s/props";
import { cuts, GIZMO_X, S, strides, track, ZIPPY_X } from "./camera";
import { bayOf, ClockCard, Door, FrictionMachine, Hall, hallSky, Kettlebell, knobX, LooseKnob, TRACK_Y } from "./set";
import { clipAt, talkOf, timeline, word } from "./timing";
import { clockText, DOOR_X, hit, MACHINE_X, maxSpeed, maxX, MAYA_X, miss, off, RUN, steps, TANK_X, tankSpeed, tankX } from "./world";

const { max, maya, gizmo, tank, zippy } = CAST;
const snap = clipAt("off-snap").from;
const stamp = clipAt("rules-clock").from;

// ---------- max ----------
/** Right hand carries the sandwich, always. */
const TRAY = { hand: [235, 500, 130] as const, elbow: [1, -1, -0.2] as const };
const withTray = (p: Pose): Pose => ({ ...p, hands: [p.hands[0], TRAY.hand], elbows: [p.elbows?.[0] ?? [-1, 0, -0.5], TRAY.elbow], grip: [p.grip?.[0] ?? "relaxed", "flat"] });
const running = (x: number): Pose => { const p = castRun(x, RUN); return { ...p, lean: 12, hands: [p.hands[0], [110, 480, 235]], elbows: [p.elbows![0], [0.6, -1, -0.2]], grip: ["fist", "flat"] }; };
const STIFF: Pose = withTray({ hip: [0, 4, 0], lean: -4, hands: [[-150, 330, 40], [0, 0, 0]], feet: [[-56, 0, 10], [56, 0, 20]], splay: [-14, 14], headTilt: -4 });
const HEELS: Pose = {
  hip: [0, -56, -70], lean: -26, hands: [[-190, 690, 40], TRAY.hand], elbows: [[-1, 0.4, 0], TRAY.elbow], grip: ["open", "flat"],
  feet: [[-50, 0, 120], [50, 0, 175]], pitch: [34, 40], splay: [-4, 4], headAt: [0, -6, 26], headTilt: 4,
};
const GRAB: Pose = { ...HEELS, hip: [0, -20, -20], lean: 6, hands: [[-150, 560, 250], TRAY.hand], elbows: [[-1, 0, -0.3], TRAY.elbow], feet: [[-60, 0, 60], [60, 0, 120]] };
const MISSED: Pose = { ...HEELS, hip: [0, -14, -20], lean: -8, hands: [[-230, 560, -200], TRAY.hand], headYaw: -50, feet: [[-60, 0, 40], [60, 0, 80]], pitch: [10, 20] };
const COOL: Pose = withTray({ hip: [14, -6, 0], lean: -8, sway: 4, hands: [[-128, 350, 40], [0, 0, 0]], elbows: [[-1, 0.2, -0.3], [1, -1, 0]], grip: ["fist", "flat"], feet: [[-44, 0, 60], [48, 0, -20]], splay: [-10, 26], headTilt: -7, headAt: [0, 4, 0] });
const SHRUG: Pose = { ...COOL, hands: [[-250, 560, 70], [265, 530, 110]], elbows: [[-1, -0.9, 0], [1, -1, 0]], grip: ["open", "flat"], headTilt: 8 };
const BRACE: Pose = { hip: [0, -30, -40], lean: -18, hands: [[-150, 560, 210], [210, 520, 60]], elbows: [[-1, 0.2, -0.3], [1, -0.8, 0]], grip: ["open", "flat"], feet: [[-60, 0, 90], [60, 0, 130]], pitch: [24, 30], splay: [0, 0], headAt: [0, 0, -10] };
const SPLAT: Pose = { ...BRACE, hip: [0, -46, 26], lean: 20, hands: [[-190, 470, 170], [150, 850, -40]], feet: [[-60, 0, 30], [60, 0, 60]], pitch: [0, 0], headAt: [0, -34, 30], squash: 0.86, hat: { x: 0.12, y: -0.22, rot: 12 } };
const STOPPED: Pose = withTray({ hip: [0, 0, 0], lean: 0, hands: [[-165, 390, 60], [0, 0, 0]], grip: ["open", "flat"], feet: [[-62, 0, 20], [62, 0, 30]], splay: [-20, 20], headTilt: 5 });
const COME: Pose = { ...STOPPED, hip: [0, -26, 20], lean: 22, hands: [[-60, 590, 270], [260, 380, 0]], elbows: [[-1, -0.4, 0], TRAY.elbow], headAt: [0, 0, 20] };
const paddle = (f: number): Pose => {
  // Swims the air with one arm and both feet. It gets him exactly nowhere.
  const w = (f - S.end) / 7;
  return { ...COME, hands: [[-70, 520 + 130 * Math.sin(w), 170 + 110 * Math.cos(w)], [260, 380, 0]], feet: [[-50, 0, 90 * Math.sin(w)], [50, 0, -90 * Math.sin(w)]], splay: [0, 0] };
};
const later = poseTrack([
  { at: 0, pose: STIFF },
  { at: S.brake + 4, pose: HEELS, frames: 12 },
  { at: miss - 16, pose: GRAB, frames: 12 },
  { at: miss, pose: MISSED, frames: 12 },
  { at: S.knob, pose: STIFF, frames: 10 },
  { at: S.warn, pose: COOL, frames: 10 },
  { at: word("ask-v1", 0.85), pose: SHRUG },
  { at: S.look, pose: BRACE, frames: 10 },
  { at: hit, pose: SPLAT, frames: 3 },
  { at: hit + 20, pose: STOPPED, frames: 20 },
  { at: S.come, pose: COME, frames: 12 },
]);
/** Legs keep going after the click, faster and faster. They push on nothing. */
const legs = (f: number) => (f < off ? maxX(f) : maxX(off) + (f - off) * 34 + Math.max(0, f - S.glide) ** 2 * 0.24);
const maxPose = (f: number): Pose => {
  if (f < S.glide) return running(legs(f));
  if (f < S.maya) return { ...running(legs(f)), lean: lerp(12, -10, smooth((f - S.glide) / 24)) };
  return f < S.end ? later(f) : lerpPose(later(f), paddle(f), smooth((f - S.end) / 14));
};
const facing = (f: number): number => (f < S.maya ? RUN.facing : f < S.brake ? 42 : f < S.knob ? 62 : f < S.look ? 26 : f < hit + 20 ? 64 : lerp(64, 48, smooth((f - hit - 20) / 16)));
const maxFace = (f: number) => (f < S.machine ? "Smug Genius" : f < S.glide + 34 ? "Determined" : f < S.maya ? "Pure Panic" : f < S.brake ? "Calculating" : f < miss ? "Determined"
  : f < S.hall ? "Pure Panic" : f < S.look ? "Smug Genius" : f < hit ? "Pure Panic" : f < hit + 34 ? "Dizzy" : f < S.come ? "Calculating" : "Pure Panic");
const talkMax = talkOf("run-v1", "glide-v1", "glide-v3", "ask-v1", "leave-v2");
const maxNow = (f: number) => alive(maxPose(f), f, "max", talkMax(f));
const MaxHere = ({ f }: { f: number }) => {
  const [pose, turn, x] = [maxNow(f), facing(f), maxX(f)];
  const hand = handAt(max, pose, turn, 1);
  const lunch = <g transform={`translate(${x + hand.x} ${hand.y - 26}) scale(0.62)`}><Sandwich at={vec(0, 0)} angle={3 * Math.sin(f / 17)} /></g>;
  return <><Actor at={vec(x, 0)}><MaxRig expression={maxFace(f)} pose={pose} facing={turn} /></Actor>{lunch}</>;
};

// ---------- zippy and gizmo ----------
const slide = (f: number) => accelerate((f - (off - 9)) / 9);
const ZIPPY_TURN = 62;
const onKnob = (x: number): Pose => {
  const r = clamp((x + MACHINE_X - ZIPPY_X) / 420);
  return {
    hip: [0, -10, 64 * r], lean: 10 + 24 * r, hands: [[-150, 250, 40], handTo(vec(x + MACHINE_X - ZIPPY_X - 50, TRACK_Y + 10), ZIPPY_TURN, 40)], elbows: [[-1, -0.4, 0], [0.8, -0.8, 0]], grip: ["open", "fist"],
    feet: [[-60, 0, -20], [60, 0, 84]], splay: [-20, 10], headTilt: -6,
  };
};
const HOLD: Pose = { hip: [0, 0, 0], lean: -6, hands: [[-150, 230, 40], [170, 262, 170]], elbows: [[-1, -0.3, 0], [1, -1, 0]], grip: ["open", "fist"], feet: [[-56, 0, 0], [56, 0, 0]], headTilt: 5 };
const HIDE: Pose = { ...HOLD, lean: 4, hands: [[-110, 200, -90], [110, 200, -90]], elbows: [[-1, 0, -0.6], [1, 0, -0.6]], grip: ["fist", "fist"], headTilt: -9 };
const zippyPose = (f: number): Pose => {
  if (f < snap) return onKnob(knobX(slide(f)) + 24 * Math.sin(f / 9) * (f < off - 12 ? 0.25 : 0));
  // Tries to put it back three times.
  const poke = f >= S.knob && f < S.hall ? Math.max(0, Math.sin((f - S.knob) / 5.2)) * smooth((S.hall - 26 - f) / 8) : 0;
  const base = lerpPose(onKnob(knobX(1)), HOLD, smooth((f - snap) / 9));
  const back = lerpPose(base, onKnob(knobX(1) - 40), poke * 0.92);
  return f < S.warn ? back : HIDE;
};
const talkZippy = talkOf("off-v1");
const zippyNow = (f: number) => alive(zippyPose(f), f, "zippy", talkZippy(f));
const looseKnob = (f: number): Vec => add(vec(ZIPPY_X, 0), add(handAt(zippy, zippyNow(f), ZIPPY_TURN, 1), vec(20, -60)));
const zippyFace = (f: number) => (f < off - 9 ? "Do it do it" : f < snap ? "Sneaky" : f < S.warn ? "Whoops" : "Sneaky");

const G = gizmo.stand;
const gizmoPose = poseTrack([
  { at: 0, pose: { ...G, headTilt: 3 } },
  { at: off, pose: { ...G, hip: [0, 10, 0], hands: [[-230, 520, 60], [230, 540, 60]], elbows: [[-1, -0.6, 0], [1, -0.6, 0]], grip: ["open", "open"], lean: -8 }, frames: 6 },
  { at: S.friction - 4, pose: { ...G, lean: 0, hands: [[-150, 330, 60], [150, 330, 60]], grip: ["relaxed", "relaxed"], headTilt: -3 }, frames: 4 },
  { at: S.warn - 4, pose: { ...G, lean: 14, hands: [[-190, 320, 60], [285, 560, 60]], elbows: [[-1, 0, -0.5], [1, -1, 0]], grip: ["fist", "point"], headAt: [0, -6, 16] }, frames: 4 },
  { at: word("rules-v2", 1.4), pose: { ...G, lean: 18, hands: [[-190, 320, 60], [290, 620, 40]], elbows: [[-1, 0, -0.5], [1, -1, 0]], grip: ["fist", "point"], headAt: [0, -10, 22], headTilt: 6 } },
  { at: S.look - 6, pose: { ...G, lean: 2, hands: [[-150, 330, 60], [150, 330, 60]], grip: ["relaxed", "relaxed"] }, frames: 4 },
  { at: S.look + 14, pose: { ...G, lean: 8, hands: [[-150, 330, 60], [250, 480, 160]], elbows: [[-1, 0, -0.5], [1, -0.4, 0]], grip: ["relaxed", "point"], headYaw: 18, headAt: [0, 0, 10] } },
]);
const gizmoTurn = (f: number) => (f < S.friction ? -38 : f < S.warn ? -16 : f < S.ask ? -22 : lerp(6, 46, smooth((f - S.look - 8) / 14)));
const gizmoFace = (f: number) => (f < off ? "Lecturing" : f < S.warn ? "Oops" : f < S.ask ? "Mad inventor" : f < word("ask-v2", 0) ? "Oops" : "Eureka");
const talkGizmo = talkOf("off-v2", "rules-v2", "ask-v2");

// ---------- maya and tank ----------
const talkMaya = talkOf("glide-v2");
/** Her eyes go with him, her feet don't. */
const mayaTurn = (f: number) => lerp(-46, 48, smooth(0.5 + (maxX(f) - MAYA_X) / 2200));
const MAYA: Pose = { ...maya.stand, hands: [[-92, 420, 105], [96, 436, 118]], elbows: [[-1.5, -0.3, 0], [1.5, -0.3, 0]], grip: ["fist", "relaxed"], headTilt: 3 };
const T = tank.stand;
const tankPose = poseTrack([
  { at: 0, pose: T },
  { at: hit, pose: { ...T, hip: [0, -14, -16], lean: -12, hands: [[-370, 520, 40], [370, 520, 40]], grip: ["open", "open"], squash: 0.93, headAt: [0, 4, -14] }, frames: 3 },
  { at: hit + 18, pose: { ...T, hands: [[-350, 450, 50], [350, 450, 50]], grip: ["open", "open"] }, frames: 22 },
  { at: clipAt("leave-v1").from, pose: T, frames: 30 },
  { at: word("leave-v3", 1.0), pose: { ...T, hands: [[-390, 520, 90], [390, 520, 90]], elbows: [[-1, -0.6, 0], [1, -0.6, 0]], grip: ["open", "open"] }, frames: 18 },
]);
const talkTank = talkOf("glide-v4", "leave-v1", "leave-v3");
const tankTurn = (f: number) => (f < S.bump ? -20 : -34);
const tankFace = (f: number) => (f < hit ? "Deadpan" : f < hit + 30 ? "Brace" : f < S.come ? "Mild concern" : "Deadpan");

const stepDust: DustBurst[] = steps.map((s) => ({ frame: s.frame, point: vec(s.x, 0), normal: vec(0, -1), speed: 3, kind: "foot" }));

// ---------- numbers ----------
const K = 210;
const speedArrow = (f: number, from: number, until: number): Vector => ({
  id: `v-${from}`, from: vec(maxX(f) + 215, -330), value: vec(maxSpeed(f), 0), kind: "velocity", symbol: ["v"], scale: K, since: from, until, label: "below",
});
const vectorsAt = (f: number): Vector[] => {
  if (f >= S.glide && f < S.maya) return [speedArrow(f, S.glide + 16, S.maya - 1)];
  if (f >= S.brake && f < S.tank) return [speedArrow(f, S.brake + 6, S.tank - 1)];
  if (f >= S.bump && f < S.come) {
    return [
      f < hit ? speedArrow(f, S.bump + 4, hit - 12) : { ...speedArrow(f, hit, S.come - 1), from: vec(maxX(f) - 60, -250), label: "left" as const },
      ...(f >= hit ? [{ id: "tank", from: vec(tankX(f) + 420, -330), value: vec(tankSpeed(f), 0), kind: "velocity" as const, symbol: ["v"] as const, scale: K, since: hit, until: hit + 100, label: "below" as const }] : []),
    ];
  }
  return [];
};

const Picture = () => {
  const frame = useCurrentFrame();
  const { position, zoom } = track.at(frame);
  const reach = VIEW.width / 2 / zoom + 500;
  const seen = (x: number, w = 700) => Math.abs(x - position.x) < reach + w;
  const box = (el: () => ReactNode, x: number, w?: number) => (seen(x, w) ? el() : null);
  return (
    <VirtualCamera2D track={track}>
      <WhipBlur cuts={cuts}>
        <ParallaxStage25D anchor={vec(1000, -860)} seed="hall" sky={hallSky} foreground={zoom < 0.5 || frame >= S.cant ? null : undefined}>
          <CastDefs />
          <Hall from={position.x - reach} to={position.x + reach} skip={[bayOf(DOOR_X), bayOf(MACHINE_X)]} />
          <FloorSlab from={position.x - reach - 800} to={position.x + reach + 800} slick={smooth((frame - off) / 10)} />
          {box(() => <Door x={DOOR_X} rattle={0} />, DOOR_X)}
          {box(() => (
            <>
              <FrictionMachine x={MACHINE_X} at={slide(frame)} snapped={frame >= snap} frame={frame} />
              <Actor at={vec(GIZMO_X, 0)}><GizmoRig expression={gizmoFace(frame)} pose={alive(gizmoPose(frame), frame, "gizmo", talkGizmo(frame))} facing={gizmoTurn(frame)} /></Actor>
              <Actor at={vec(ZIPPY_X, 0)}><ZippyRig expression={zippyFace(frame)} pose={zippyNow(frame)} facing={ZIPPY_TURN} /></Actor>
              {frame >= snap && frame < S.warn ? <LooseKnob at={looseKnob(frame)} angle={12 * Math.sin(frame / 6)} /> : null}
            </>
          ), MACHINE_X, 1500)}
          {box(() => <Actor at={vec(MAYA_X, 0)}><MayaRig expression={frame < clipAt("glide-v2").from + 20 ? "Spots the flaw" : "Told you so"} pose={alive(MAYA, frame, "maya", talkMaya(frame))} facing={mayaTurn(frame)} /></Actor>, MAYA_X)}
          {box(() => <Actor at={vec(tankX(frame), 0)}><TankRig expression={tankFace(frame)} pose={alive(tankPose(frame), frame, "tank", talkTank(frame))} facing={tankTurn(frame)} /></Actor>, tankX(frame))}
          {/* Not on a cut: a camera jump isn't speed, and blurring across it leaves a ghost. */}
          {cuts.includes(frame) || cuts.includes(frame - 1) ? <MaxHere f={frame} /> : <MotionBlur positionAt={(f) => vec(maxX(f), -500)} samples={7} render={(f) => <MaxHere f={f} />} />}
          {box(() => <Kettlebell at={vec(TANK_X + 430, 90)} scale={CAST_SCALE} />, TANK_X)}
          <EnvironmentFXLayer seed="hall" events={[]} steps={stepDust} />
        </ParallaxStage25D>
      </WhipBlur>
      <VectorAndFormulaHUD vectors={vectorsAt(frame)}>
        <HudCard x={192} y={130} width={1330} height={330} show={frame < S.tank ? (frame - S.brake - 12) / 12 : 0}>
          <text x={70} y={215} fontFamily={LABEL_FONT} fontSize={130} fill={THEME.inkSoft}>FRICTION</text><text x={1260} y={225} textAnchor="end" fontFamily={LABEL_FONT} fontWeight="bold" fontSize={190} fill={THEME.accentA}>0 N</text>
        </HudCard>
        <ClockCard text={clockText(frame)} since={frame - stamp} />
      </VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};

/** ep02, first 30 seconds. One world and one camera for the whole clip, lengths come from the built timeline. */
export const Ep02Demo30s = () => {
  useCastFont();
  return (
    <>
      <StudioPostProcessing><Picture /></StudioPostProcessing>
      <AudioSyncTrack timeline={timeline} strides={strides} />
    </>
  );
};
