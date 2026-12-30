import { useCurrentFrame } from "remotion";
import { CameraTrack, findSlot, shakesFrom, SHOT } from "../engine/cameraTrack";
import { clamp, HERO_HEIGHT, lerp, smoothstep, vec } from "../engine/core";
import { ContactShadows, EnvironmentFXLayer, rigShadows } from "../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D, SolidBox } from "../engine/ParallaxStage25D";
import { footfalls } from "../engine/rigPose";
import { StudioCharacterRig } from "../engine/StudioCharacterRig";
import { VectorAndFormulaHUD } from "../engine/VectorAndFormulaHUD";
import { VirtualCamera2D } from "../engine/VirtualCamera2D";
import { FrictionSlider, SLIDER } from "./FrictionSlider";
import { heroX, slamFrame, slipPose } from "./poses";
import { SLIP, slipFriction, slipGround, slipWorld } from "./worlds";

export const slipSetup = (frames: number) => {
  const events = slipWorld.eventsUntil(frames);
  const track = new CameraTrack({
    frames: frames + 1,
    target: (f) => vec(heroX(f), -HERO_HEIGHT * 0.62),
    // Wide run, then a push in on the slam: the reaction is the point.
    keys: [
      { frame: 0, zoom: 0.68, offset: vec(1100, 0), follow: 14 },
      { frame: slamFrame, zoom: 0.68, offset: vec(-250, 0), follow: 14 },
      { frame: slamFrame + 24, zoom: SHOT.MS * 0.8, offset: vec(-620, 60), follow: 9, zoomSpeed: 9 },
    ],
    shakes: shakesFrom(events),
  });
  const heroBox = (f: number) => {
    const p = slipPose(f);
    return track.rectToScreen({ x: p.hip.x - 380, y: p.hip.y - 760, width: 860, height: 1240 }, f);
  };
  const wallBox = (f: number) => track.rectToScreen({ x: SLIP.wallX, y: -1800, width: 600, height: 1800 }, f);
  const since = slamFrame + 60;
  const avoid = (f: number) => [heroBox(f), SLIDER, wallBox(f)];
  const slot = findSlot({ size: { width: 1280, height: 460 }, from: since, to: frames - 1, avoid });
  const steps = footfalls(heroX, 0, SLIP.brake, SLIP.stride)
    .map((s) => ({ frame: s.frame, point: vec(s.x, 0), normal: vec(0, -1), speed: SLIP.speed, kind: "foot" as const }));
  return { events, track, heroBox, slot, since, steps };
};

export const SlipScene = ({ frames }: { frames: number }) => {
  const frame = useCurrentFrame();
  const { events, track, slot, since, steps } = setup(frames);
  const hero = slipWorld.body("hero", frame);
  const mu = slipFriction(frame);
  const hand = smoothstep(36, 54, frame) * (1 - smoothstep(112, 126, frame));
  const feet = vec(hero.position.x + 60, -16);

  return (
    <VirtualCamera2D track={track}>
      <ParallaxStage25D anchor={vec(1400, -700)} seed="slip">
        <FloorSlab from={-6000} to={24000} slick={1 - mu / 0.8} />
        <SolidBox id="wall" at={vec(SLIP.wallX + 300, -900)} width={600} height={1800} tone="stone" />
        <ContactShadows ground={slipGround} casters={rigShadows("hero", slipPose(frame), slipGround)} />
        <StudioCharacterRig id="hero" poseAt={slipPose} zoom={track.at(frame).zoom} mode="svg" />
        <EnvironmentFXLayer seed="slip" events={events} steps={steps} />
      </ParallaxStage25D>
      <VectorAndFormulaHUD
        vectors={[
          { id: "v", kind: "velocity", symbol: ["v"], from: hero.position, value: hero.velocity, scale: 80, since: 8, until: slamFrame - 1, shift: vec(150, 0) },
          { id: "ff", kind: "force", symbol: ["F", "f"], from: feet, value: hero.forces.friction, scale: 0.85, since: SLIP.brake, until: 124, shift: vec(-40, 60), label: "below" },
        ]}
        equation={{
          id: "eq-slip", slot, since, fontSize: 162,
          tex: String.raw`\htmlClass{sym-f}{F_f} \htmlClass{op}{=} \htmlClass{sym-mu}{\mu}\, \htmlClass{sym-n}{F_n}`,
          symbols: [
            { name: "f", from: () => vec(heroX(slamFrame), 0) },
            { name: "mu", from: () => vec(heroX(slamFrame) - 500, 0) },
            { name: "n", from: () => vec(heroX(slamFrame), -500) },
          ],
          focus: (f) => (f > since + 60 ? "mu" : null),
          live: (f) => {
            const now = slipWorld.body("hero", f);
            const normal = Math.round(-now.forces.normal.y);
            return String.raw`${Math.round(slipFriction(f) * normal)}\ \mathrm{N} = ${slipFriction(f).toFixed(2)} \times ${normal}\ \mathrm{N}`;
          },
        }}
      >
        <FrictionSlider value={mu} hand={clamp(lerp(0, 1, hand))} />
      </VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};

const cache = new Map<number, ReturnType<typeof slipSetup>>();
const setup = (frames: number) => {
  if (!cache.has(frames)) cache.set(frames, slipSetup(frames));
  return cache.get(frames)!;
};
