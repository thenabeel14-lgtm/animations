import { useCurrentFrame } from "remotion";
import { CameraTrack } from "../../engine/cameraTrack";
import { add, clamp, FPS, lerp, PX_PER_M, rotate, vec, type Vec } from "../../engine/core";
import { FloorSlab, ParallaxStage25D } from "../../engine/ParallaxStage25D";
import { WhipBlur } from "../../engine/StudioPostProcessing";
import { VirtualCamera2D } from "../../engine/VirtualCamera2D";
import { ContactShadows } from "../../engine/EnvironmentFXLayer";
import { Actor, ground, tremble } from "./actors";
import { alive, bolt, BoltRig, CastDefs, handAt, handTo, lerpPose, max, MaxRig, maya, MayaRig, poseTrack, smooth, type Pose } from "./cast";
import { BOARD, Contract, Drip, GiantPen, PRINT, Sandwich, signatureAt } from "./props";
import { KitchenFront, kitchenFar, kitchenSky } from "./sets";
import { BOARD_X, BOLT_X, MAYA_X } from "./hookWorld";
import { clipAt, sceneFrames, talkOf } from "./timing";

const MAX_X = 215;
const FACING = 58;
const splat = clipAt("trap-splat").from;
const dive = clipAt("trap-dive").from;
const sign = { from: clipAt("trap-pen").from, to: clipAt("trap-pen").from + 34 };
const v3 = clipAt("trap-v3");
const cutMax = clipAt("trap-v2").from - 4;
const cutMaya = clipAt("trap-v2").to + 4;
const cutShrug = v3.to + 5;
const cutBolt = clipAt("trap-v4").to + 2;

/** Pen tip: waits, writes the whole name in one go, then flicks up and away. */
const PEN_ANGLE = -146;
const GRIP = 330;
const penAt = (f: number): { tip: Vec; angle: number } => {
  const s = signatureAt(smooth((f - sign.from) / (sign.to - sign.from)));
  const lift = clamp((f - sign.to) / 12);
  const before = 1 - smooth(f / sign.from);
  return { tip: vec(BOARD_X + s.x - 170 * lift - 40 * before, s.y - 250 * lift - 120 * before), angle: PEN_ANGLE + 34 * lift };
};
const gripOf = (pen: { tip: Vec; angle: number }) => add(pen.tip, rotate(vec(GRIP, 0), (pen.angle * Math.PI) / 180));

const signing = (f: number): Pose => {
  const hand = gripOf(penAt(f));
  const reach = clamp((hand.x - MAX_X - 90) / 420);
  return {
    hip: [0, -30 - 30 * reach, 40 * reach], lean: 12 + 26 * reach, hands: [handTo(vec(hand.x - MAX_X, hand.y), FACING, -40), [150, 420, -290]],
    elbows: [[-1, -0.4, -0.4], [0.4, -1, -0.4]], grip: ["fist", "flat"], feet: [[-70, 0, -70], [70, 0, 70]], splay: [-10, 14], headTilt: 6, headAt: [0, -8, 14],
  };
};
const CHEEKY: Pose = {
  hip: [0, 0, 0], lean: -4, hands: [[-205, 480, 60], [250, 575, 100]], elbows: [[-1, -0.9, 0], [1, -1, 0]], grip: ["open", "flat"], feet: [[-74, 0, 0], [74, 0, 10]], headTilt: -8,
};
const LOOK: Pose = { hip: [0, -46, 10], lean: 22, hands: [[-120, 330, 60], [190, 262, 130]], elbows: [[-1, 0, -0.5], [1, -1, 0]], grip: ["fist", "flat"], feet: [[-70, 0, -40], [70, 0, 50]], headTilt: 10, headAt: [0, -14, 26] };
const later = poseTrack([
  { at: 0, pose: LOOK },
  { at: cutMaya, pose: { ...LOOK, lean: 8, headTilt: 0 }, frames: 10 },
  { at: cutShrug + 4, pose: { ...CHEEKY, hip: [0, -16, 0] }, frames: 8 },
  { at: cutShrug + 12, pose: { ...CHEEKY, hip: [0, 12, 0], hands: [[-235, 540, 60], [255, 590, 100]] }, frames: 14 },
]);

const TARGET = vec(BOARD_X + PRINT.x + 104, PRINT.y + 18);
const RELEASE = splat - 28;
const maxPoseAt = (f: number): Pose => (f < cutMax ? lerpPose(signing(f), LOOK, smooth((f - splat - 20) / 14)) : later(f));
const facingAt = (f: number) => (f < cutShrug ? FACING : lerp(FACING, 8, smooth((f - cutShrug) / 14)));
const sandwichAt = (f: number): Vec => {
  const hand = handAt(max, alive(maxPoseAt(f), f, "max", talk(f)), facingAt(f), 1);
  return vec(MAX_X + hand.x, hand.y - 26);
};
const talk = talkOf("trap-v2", "trap-v4");
const talkMaya = talkOf("trap-v3");
const talkBolt = talkOf("trap-v5");
/** The mustard flies from the sandwich to the fine print with real gravity. */
const dripAt = (f: number): Vec | null => {
  if (f < RELEASE || f >= splat) return null;
  const [t, T] = [(f - RELEASE) / FPS, (splat - RELEASE) / FPS];
  const a = add(sandwichAt(RELEASE), vec(120, 20));
  const g = 9.81 * PX_PER_M;
  return vec(lerp(a.x, TARGET.x, t / T), a.y + ((TARGET.y - a.y) / T - (g * T) / 2) * t + (g * t * t) / 2);
};

export const trapTrack = new CameraTrack({
  frames: sceneFrames("trap") + 1,
  target: () => vec(0, 0),
  keys: [
    { frame: 0, zoom: 1.12, offset: vec(640, -760), tiltDeg: 7 },
    { frame: dive, zoom: 9.4, offset: vec(BOARD_X + PRINT.x + 112, PRINT.y + 6), tiltDeg: 7, follow: 17, zoomSpeed: 15 },
    { frame: cutMax, zoom: 2.05, offset: vec(430, -850), cut: true },
    { frame: cutMaya, zoom: 2.15, offset: vec(MAYA_X + 70, -840), cut: true },
    { frame: cutShrug, zoom: 1.2, offset: vec(-60, -790), cut: true },
    { frame: cutBolt, zoom: 2.1, offset: vec(BOLT_X - 10, -1180), cut: true },
  ],
});
export const trapCuts = [cutMax, cutMaya, cutShrug, cutBolt];

const MAYA_POSE: Pose = { ...maya.stand, hands: [[-92, 420, 105], [96, 436, 118]], elbows: [[-1.5, -0.3, 0], [1.5, -0.3, 0]], grip: ["fist", "relaxed"], headTilt: 4, headYaw: 4 };
const boltPose = poseTrack([
  { at: 0, pose: bolt.stand },
  { at: cutBolt + 6, pose: { ...bolt.stand, hands: [[-128, 560, -10], [150, 790, 190]], lean: 8, headAt: [0, -4, 14] }, frames: 10 },
]);

export const TrapScene = () => {
  const frame = useCurrentFrame();
  const pose = alive(maxPoseAt(frame), frame, "max", talk(frame));
  const facing = facingAt(frame);
  const pen = penAt(frame);
  const grip = handAt(max, pose, facing, 0);
  const shake = frame > sign.from && frame < sign.to ? tremble(frame, "pen") : vec(0, 0);
  const drip = dripAt(frame);
  const face = frame < sign.to ? "Happy" : frame < cutMax ? "Smug Genius" : frame < cutMaya ? "Calculating" : "Smug Genius";
  return (
    <VirtualCamera2D track={trapTrack}>
      <WhipBlur cuts={trapCuts}>
        <ParallaxStage25D anchor={vec(-200, -860)} seed="kitchen" sky={kitchenSky} far={kitchenFar} foreground={KitchenFront}>
          <CastDefs />
          <FloorSlab from={-7000} to={8000} />
          <ContactShadows ground={ground} casters={[{ id: "board", bottom: vec(BOARD_X + BOARD.width / 2, 0), width: BOARD.width * 1.05 }]} />
          <Actor at={vec(MAYA_X, 0)}><MayaRig expression={frame < cutMax ? "Spots the flaw" : "Told you so"} pose={alive(MAYA_POSE, frame, "maya", talkMaya(frame))} facing={22} /></Actor>
          <Actor at={vec(BOLT_X, 0)}><BoltRig expression={frame < cutBolt ? "Suspicious" : "You're nicked"} pose={alive(boltPose(frame), frame, "bolt", talkBolt(frame))} facing={-24} prop /></Actor>
          <Contract at={vec(BOARD_X, 0)} signed={smooth((frame - sign.from) / (sign.to - sign.from))} blob={frame - splat} />
          {frame < cutMax ? <Sandwich at={sandwichAt(frame)} angle={frame > RELEASE - 8 && frame < RELEASE + 6 ? 14 : 2} /> : null}
          <Actor at={vec(MAX_X, 0)}><MaxRig expression={face} pose={pose} facing={facing} /></Actor>
          {frame < cutMax ? <GiantPen tip={frame < splat ? add(pen.tip, shake) : add(vec(MAX_X, 0), add(grip, rotate(vec(-GRIP, 0), (pen.angle * Math.PI) / 180)))} angle={pen.angle} /> : null}
          {frame < cutMax ? null : <Sandwich at={sandwichAt(frame)} angle={2} />}
          {drip ? <Drip at={drip} /> : null}
        </ParallaxStage25D>
      </WhipBlur>
    </VirtualCamera2D>
  );
};
