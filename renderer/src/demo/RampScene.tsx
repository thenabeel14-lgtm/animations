import { useCurrentFrame } from "remotion";
import { CameraTrack, shakesFrom } from "../engine/cameraTrack";
import { add, lerpVec, n, PX_PER_M, rotate, smoothstep, vec } from "../engine/core";
import { ContactShadows, EnvironmentFXLayer, rigShadows } from "../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D, SolidBox } from "../engine/ParallaxStage25D";
import { StudioCharacterRig } from "../engine/StudioCharacterRig";
import { MotionBlur } from "../engine/StudioPostProcessing";
import { THEME } from "../engine/theme";
import { VectorAndFormulaHUD } from "../engine/VectorAndFormulaHUD";
import { VirtualCamera2D } from "../engine/VirtualCamera2D";
import { FrictionSlider } from "./FrictionSlider";
import { blockHit, rampPose } from "./poses";
import { onRamp, RAMP, RAMP_SLOPE, RAMP_START, rampFriction, rampGround, rampWorld } from "./worlds";

const blockAt = (frame: number) => rampWorld.positionAt("block", frame);

const cache = new Map<number, ReturnType<typeof rampSetup>>();
export const rampSetup = (frames: number) => {
  const events = rampWorld.eventsUntil(frames);
  const hero = onRamp(RAMP_START + 0.7, 700);
  const track = new CameraTrack({
    frames: frames + 1,
    // Block and hero together, then the block takes the camera with it. No tilt: the slope has to read true.
    target: (f) => lerpVec(lerpVec(blockAt(f), hero, 0.35), vec(blockAt(f).x, blockAt(f).y - 420), smoothstep(110, 190, f)),
    keys: [
      { frame: 0, zoom: 0.74, offset: vec(-300, -250) },
      { frame: 100, zoom: 0.48, offset: vec(-250, 260), zoomSpeed: 5, follow: 9 },
    ],
    shakes: shakesFrom(events),
  });
  return { events, track };
};

export const RampScene = ({ frames }: { frames: number }) => {
  const frame = useCurrentFrame();
  if (!cache.has(frames)) cache.set(frames, rampSetup(frames));
  const { events, track } = cache.get(frames)!;
  const block = rampWorld.body("block", frame);
  const mu = rampFriction(frame);
  const top = onRamp(RAMP.length / PX_PER_M, 0);
  const contact = onRamp(0, 0);
  const under = add(block.position, rotate(vec(0, RAMP.block.height / 2), RAMP_SLOPE));

  return (
    <VirtualCamera2D track={track}>
      <ParallaxStage25D anchor={vec(600, -650)} seed="ramp">
        <FloorSlab from={-9000} to={20000} />
        <defs>
          <linearGradient id="ramp-fill" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#d9d3c3" />
            <stop offset="1" stopColor="#a9a28f" />
          </linearGradient>
        </defs>
        <path d={`M${n(contact.x)} ${n(contact.y)}L${n(top.x)} ${n(top.y)}V0Z`} fill="url(#ramp-fill)" />
        <path d={`M${n(contact.x)} ${n(contact.y)}L${n(top.x)} ${n(top.y)}`} stroke={THEME.rim} strokeWidth={12} strokeLinecap="round" />
        <SolidBox id="stop" at={onRamp(0.1, 230)} width={140} height={460} angle={RAMP_SLOPE} />
        <ContactShadows ground={rampGround} casters={[
          ...rigShadows("hero", rampPose(frame), rampGround),
          { id: "block", bottom: under, width: RAMP.block.width * 1.1 },
        ]} />
        <EnvironmentFXLayer
          seed="ramp" events={events} part="back"
          sparks={{ world: rampWorld, sources: [{ body: "block", perNewton: 0.014, trail: RAMP.block.width / 2 }] }}
        />
        <StudioCharacterRig id="hero" poseAt={rampPose} zoom={track.at(frame).zoom} mode="svg" />
        <MotionBlur
          positionAt={blockAt}
          render={(f) => <SolidBox id="block" at={blockAt(f)} {...RAMP.block} angle={RAMP_SLOPE} tone="slate" />}
        />
        <EnvironmentFXLayer seed="ramp" events={events} part="front" />
      </ParallaxStage25D>
      <VectorAndFormulaHUD
        vectors={[
          { id: "g", kind: "force", symbol: ["F", "g"], from: block.position, value: block.forces.gravity, scale: 0.3, since: 14, until: blockHit - 1, label: "left" },
          { id: "n", kind: "force", symbol: ["F", "n"], from: block.contact?.point ?? block.position, value: block.forces.normal, scale: 0.3, since: 26, until: blockHit - 1, label: "left" },
          { id: "f", kind: "force", symbol: ["F", "f"], from: block.contact?.point ?? block.position, value: block.forces.friction, scale: 0.3, since: 38, until: blockHit - 1, label: "right" },
        ]}
      >
        <FrictionSlider value={mu} hand={smoothstep(44, 62, frame) * (1 - smoothstep(118, 132, frame))} />
      </VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};
