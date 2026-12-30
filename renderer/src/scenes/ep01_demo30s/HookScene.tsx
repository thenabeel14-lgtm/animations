import { useCurrentFrame } from "remotion";
import { CameraTrack, shakesFrom } from "../../engine/cameraTrack";
import { clamp, FPS, PX_PER_M, sub, vec, type Vec } from "../../engine/core";
import { ContactShadows, EnvironmentFXLayer } from "../../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D } from "../../engine/ParallaxStage25D";
import type { DustBurst } from "../../engine/particles";
import { MotionBlur, WhipBlur } from "../../engine/StudioPostProcessing";
import { VectorAndFormulaHUD } from "../../engine/VectorAndFormulaHUD";
import { VirtualCamera2D } from "../../engine/VirtualCamera2D";
import { LABEL_FONT, THEME } from "../../engine/theme";
import { Actor, DEFLATED, ground, KNEE_SLIDE, PROUD, SHOCK } from "./actors";
import { alive, BoltRig, CastDefs, handAt, handTo, max, MaxRig, maya, MayaRig, overshoot, poseTrack, type Pose } from "./cast";
import { BOARD, Contract, dollars, HudCard, Sandwich, SandwichGlow } from "./props";
import { KitchenFront, kitchenFar, kitchenSky } from "./sets";
import { BOARD_X, BOLT_X, isSlam, MAYA_X, slam, world } from "./hookWorld";
import { clipAt, sceneFrames, talkOf, word } from "./timing";

const [v1, v3] = ["hook-v1", "hook-v3"].map(clipAt);
const whip = clipAt("hook-whip").from;
const cutMaya = v1.to + 4;
const cutWide = slam - 11;

const hits = world.eventsUntil(slam + 5).filter((e) => e.impactSpeed > 3);
const maxX = (f: number) => world.positionAt("max", f).x;
const stopFrame = (() => { let f = 1; while (Math.abs(world.body("max", f).velocity.x) > 0.05) f++; return f; })();
/** Drag dust behind the knees while they really slide. */
const drag: DustBurst[] = Array.from({ length: Math.floor(stopFrame / 3) }, (_, i) => i * 3).map((frame) => ({
  frame, point: vec(maxX(frame) - 120, 0), normal: vec(0, -1), speed: Math.max(0.5, world.body("max", frame).velocity.x * 0.7), kind: "foot",
}));

/** Everyone else hops when 90 kg of paperwork lands: straight up at 1.5 m/s, down with real gravity. */
const hop = (f: number, delay: number, speed: number) => {
  const t = (f - slam - delay) / FPS;
  return t < 0 ? 0 : Math.min(0, -(speed * t - 4.905 * t * t) * PX_PER_M);
};

const maxPose = poseTrack([
  { at: 0, pose: KNEE_SLIDE },
  { at: stopFrame - 2, pose: PROUD, frames: 20 },
  { at: word("hook-v2", 0.55), pose: DEFLATED, frames: 16 },
  { at: slam, pose: SHOCK, frames: 5 },
]);
const MAYA_STAND: Pose = { ...maya.stand, hands: [[-92, 420, 105], [96, 436, 118]], elbows: [[-1.5, -0.3, 0], [1.5, -0.3, 0]], grip: ["fist", "relaxed"] };
const mayaPose = poseTrack([
  { at: 0, pose: { ...MAYA_STAND, headYaw: 10 } },
  { at: 14, pose: { ...MAYA_STAND, sway: -5, headTilt: 7, headYaw: 30 } },
  { at: cutMaya + 14, pose: { ...MAYA_STAND, headTilt: 5, headYaw: 6 } },
  { at: slam, pose: { ...MAYA_STAND, hip: [0, -34, 0], lean: -10, hands: [[-190, 520, 60], [190, 530, 60]], grip: ["open", "open"] }, frames: 5 },
  { at: slam + 40, pose: MAYA_STAND, frames: 20 },
]);
const BOLT_FACING = -42;
const topOfBoard = handTo(vec(BOARD_X + BOARD.width - 40 - BOLT_X, -BOARD.height - 34), BOLT_FACING, -120);
const boltHold = (rest: Partial<Pose>): Pose => ({
  hands: [topOfBoard, [150, 600, 60]], elbows: [[-0.6, 0.2, -1], [1, -0.2, -0.6]], grip: ["fist", "fist"], feet: [[-60, 0, 0], [66, 0, 0]], ...rest,
});
const boltPose = poseTrack([
  { at: 0, pose: boltHold({ hip: [0, 40, 0], feet: [[-80, 90, -60], [80, 40, 40]], pitch: [-20, -10], airborne: true, hands: [topOfBoard, [300, 1010, 30]], grip: ["fist", "open"] }) },
  { at: slam, pose: boltHold({ hip: [0, -170, 0], lean: 22, feet: [[-90, 0, 0], [96, 0, 0]], hands: [topOfBoard, [260, 520, 40]], squash: 0.93 }), frames: 3 },
  { at: slam + 14, pose: boltHold({ hands: [topOfBoard, [110, 470, 90]] }), frames: 18 },
  { at: word("hook-v3", 1.6), pose: boltHold({ lean: 16, hip: [0, -20, 10], hands: [[-150, 470, 60], [300, 900, 80]], elbows: [[-1, 0, -0.6], [1, -1, 0]], grip: ["fist", "point"], headAt: [0, -6, 26] }), frames: 14 },
]);

export const hookTrack = new CameraTrack({
  frames: sceneFrames("hook") + 1,
  target: () => vec(0, 0),
  keys: [
    { frame: 0, zoom: 0.64, offset: vec(-420, -860) },
    { frame: whip, zoom: 1.32, offset: vec(110, -800), follow: 20, zoomSpeed: 22 },
    { frame: cutMaya, zoom: 2, offset: vec(-560, -850), cut: true },
    { frame: cutWide, zoom: 0.7, offset: vec(480, -990), cut: true },
    { frame: v3.from - 2, zoom: 1.06, offset: vec(1080, -1010), follow: 8, zoomSpeed: 8 },
    { frame: word("hook-v3", 1.55), zoom: 2.05, offset: vec(1540, -1270), follow: 14, zoomSpeed: 14 },
  ],
  shakes: shakesFrom(hits.filter(isSlam)),
});
export const hookCuts = [cutMaya, cutWide];

const talkMax = talkOf("hook-v1");
const talkMaya = talkOf("hook-v2");
const talkBolt = talkOf("hook-v3");

const MaxHere = ({ frame }: { frame: number }) => {
  const at = vec(maxX(frame), hop(frame, 1, 1.6));
  const turn = 24 + 40 * (1 - clamp((frame - stopFrame + 4) / 14));
  const pose = alive(maxPose(frame), frame, "max", talkMax(frame));
  const hand = handAt(max, pose, turn, 1);
  const face = frame >= slam ? "Pure Panic" : frame < stopFrame - 6 ? "Happy" : frame < word("hook-v2", 1.0) ? "Smug Genius" : "Calculating";
  const glow = clamp((frame - clipAt("hook-glow").from) / 14) * (1 - clamp((frame - word("hook-v2", 0.5)) / 12));
  return (
    <>
      <SandwichGlow at={{ x: at.x + hand.x, y: at.y + hand.y - 26 }} glow={glow} frame={frame} />
      <Actor at={at}><MaxRig expression={face} pose={pose} facing={turn} /></Actor>
      <Sandwich at={{ x: at.x + hand.x, y: at.y + hand.y - 26 }} angle={-6 + 4 * Math.sin(frame / 20)} />
    </>
  );
};

const stamp = (frame: number, at: number) => (frame < at ? 1 : 1 + 0.16 * (1 - overshoot((frame - at) / 12)));

export const HookScene = () => {
  const frame = useCurrentFrame();
  const board = (f: number): Vec => world.positionAt("board", f);
  const boltFeet = (f: number): Vec => sub(world.positionAt("bolt", f), vec(0, -1435 / 2));
  const dropping = frame >= cutWide;
  const cardShow = (frame - word("hook-v2", 0.49)) / 12;
  return (
    <VirtualCamera2D track={hookTrack}>
      <WhipBlur cuts={hookCuts}>
        <ParallaxStage25D anchor={vec(-200, -860)} seed="kitchen" sky={kitchenSky} far={kitchenFar} foreground={KitchenFront}>
          <CastDefs />
          <FloorSlab from={-7000} to={8000} />
          {dropping ? <ContactShadows ground={ground} casters={[{ id: "board", bottom: vec(board(frame).x, board(frame).y + BOARD.height / 2), width: BOARD.width * 1.05 }]} /> : null}
          <Actor at={vec(MAYA_X, hop(frame, 2, 1.4))}>
            <MayaRig expression={frame >= slam && frame < slam + 60 ? "Max, no!" : frame < cutMaya ? "Spots the flaw" : "Told you so"} pose={alive(mayaPose(frame), frame, "maya", talkMaya(frame))} facing={22} />
          </Actor>
          {dropping ? (
            <>
              <MotionBlur positionAt={boltFeet} samples={7} render={(f) => (
                <Actor at={boltFeet(f)}>
                  <BoltRig expression={f < word("hook-v3", 1.5) ? "You're nicked" : "Losing it"} pose={alive(boltPose(f), f, "bolt", talkBolt(f))} facing={BOLT_FACING} />
                </Actor>
              )} />
              <MotionBlur positionAt={board} samples={7} render={(f) => (
                <Contract at={vec(board(f).x - BOARD.width / 2, board(f).y + BOARD.height / 2)} pop={[stamp(f, word("hook-v3", 0.27)), stamp(f, word("hook-v3", 0.79))]} />
              )} />
            </>
          ) : null}
          <MotionBlur positionAt={(f) => vec(maxX(f), -500)} samples={7} render={(f) => <MaxHere frame={f} />} />
          <EnvironmentFXLayer seed="hook" events={hits} steps={drag} />
        </ParallaxStage25D>
      </WhipBlur>
      <VectorAndFormulaHUD>
        {frame < cutWide ? (
          <HudCard x={192} y={120} width={960} height={380} show={cardShow}>
            <text x={80} y={130} fontFamily={LABEL_FONT} fontSize={84} fill={THEME.inkSoft}>LUNCH SAVED</text>
            <text x={76} y={312} fontFamily={LABEL_FONT} fontWeight="bold" fontSize={180} fill={THEME.accentA}>{dollars(5 * clamp(cardShow * 1.2), true)}</text>
          </HudCard>
        ) : null}
      </VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};
