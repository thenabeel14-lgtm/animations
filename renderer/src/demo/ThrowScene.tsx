import { useCurrentFrame } from "remotion";
import { CameraTrack, findSlot, shakesFrom, SHOT } from "../engine/cameraTrack";
import { n, PX_PER_M, vec } from "../engine/core";
import { ContactShadows, EnvironmentFXLayer, rigShadows } from "../engine/EnvironmentFXLayer";
import { FloorSlab, ParallaxStage25D } from "../engine/ParallaxStage25D";
import { solveSkeleton } from "../engine/rigPose";
import { StudioCharacterRig } from "../engine/StudioCharacterRig";
import { MotionBlur } from "../engine/StudioPostProcessing";
import { THEME } from "../engine/theme";
import { TrajectoryPreview, VectorAndFormulaHUD } from "../engine/VectorAndFormulaHUD";
import { VirtualCamera2D } from "../engine/VirtualCamera2D";
import { throwPose } from "./poses";
import { THROW, throwGround, throwPath, throwWorld, vacuumPath, WIND } from "./worlds";

const ballAt = (frame: number) => throwWorld.positionAt("ball", frame);
const weight = { pivot: vec(5.4 * PX_PER_M, -6.7 * PX_PER_M), radius: 150 };
export const landFrame = throwWorld.eventsUntil(330).find((e) => e.bodies.includes("ball"))!.frame;

const cache = new Map<number, ReturnType<typeof throwSetup>>();
export const throwSetup = (frames: number) => {
  const events = throwWorld.eventsUntil(frames);
  const head = solveSkeleton(throwPose(0)).head;
  const face = vec(head.x + 40, head.y + 10);
  const flight = vec(3350, -1750);
  const track = new CameraTrack({
    frames: frames + 1,
    target: (f) => (f < THROW.release - 24 ? face : flight),
    // In to decide, out to act (rule 02).
    keys: [
      { frame: 0, zoom: SHOT.MS, offset: vec(200, 420) },
      { frame: 34, zoom: SHOT.CU * 1.1, tiltDeg: -6, follow: 10, zoomSpeed: 10 },
      { frame: THROW.release - 24, zoom: 0.42, tiltDeg: 0, follow: 7, zoomSpeed: 15 },
    ],
    shakes: shakesFrom(events.filter((e) => e.impactSpeed > 8)),
  });
  const box = (p: { x: number; y: number }, r: number, f: number) =>
    track.rectToScreen({ x: p.x - r, y: p.y - r, width: r * 2, height: r * 2 }, f);
  const since = THROW.release + 60;
  const avoid = (f: number) => [
    box(ballAt(f), 130, f),
    box(throwWorld.positionAt("weight", f), 200, f),
    track.rectToScreen({ x: -400, y: -1260, width: 900, height: 1260 }, f),
    ...throwPath.filter((_, i) => i % 8 === 0).map((p) => box(p, 30, f)),
  ];
  const slot = findSlot({ size: { width: 1260, height: 250 }, from: since, to: frames - 1, avoid });
  return { events, track, since, slot, avoid };
};

const Ball = ({ frame }: { frame: number }) => {
  const p = ballAt(frame);
  const spin = (throwWorld.body("ball", Math.floor(frame)).angle * 180) / Math.PI;
  return (
    <g transform={`translate(${n(p.x)} ${n(p.y)})`}>
      <circle r={THROW.radius} fill="url(#ball-fill)" />
      <path d={`M-52 0A74 74 0 0 1 52 0`} fill="none" stroke={THEME.rim} strokeWidth={8} opacity={0.5} transform={`rotate(${n(spin)})`} />
    </g>
  );
};

export const ThrowScene = ({ frames }: { frames: number }) => {
  const frame = useCurrentFrame();
  if (!cache.has(frames)) cache.set(frames, throwSetup(frames));
  const { events, track, since, slot } = cache.get(frames)!;
  const ball = throwWorld.body("ball", frame);
  const bob = throwWorld.body("weight", frame).position;
  const flying = frame >= THROW.release && frame < landFrame;

  return (
    <VirtualCamera2D track={track}>
      <ParallaxStage25D anchor={vec(1200, -1000)} seed="throw">
        <FloorSlab from={-8000} to={16000} />
        <defs>
          <radialGradient id="ball-fill" cx={0.32} cy={0.26}>
            <stop offset="0" stopColor="#35a8a1" />
            <stop offset="0.55" stopColor={THEME.accentA} />
            <stop offset="1" stopColor="#06403d" />
          </radialGradient>
          <radialGradient id="weight-fill" cx={0.32} cy={0.26}>
            <stop offset="0" stopColor="#6a6a78" />
            <stop offset="0.5" stopColor="#2c2c33" />
            <stop offset="1" stopColor="#121215" />
          </radialGradient>
        </defs>
        <EnvironmentFXLayer
          seed="throw" events={events} part="back"
          wind={track.at(frame).depthBlur > 0.5 ? undefined : {
            speed: WIND, lines: 12, region: { x: -1800, y: -4300, width: 10500, height: 4100 },
            obstacles: [{ at: bob, radius: weight.radius }, { at: ball.position, radius: THROW.radius }],
          }}
        />
        <ContactShadows ground={throwGround} casters={[
          ...rigShadows("hero", throwPose(frame), throwGround),
          { id: "ball", bottom: vec(ball.position.x, ball.position.y + THROW.radius), width: THROW.radius * 2.4 },
        ]} />
        <path d={`M${n(weight.pivot.x)} ${n(weight.pivot.y)}L${n(bob.x)} ${n(bob.y)}`} stroke={THEME.inkSoft} strokeWidth={16} strokeLinecap="round" />
        <circle cx={weight.pivot.x} cy={weight.pivot.y} r={34} fill={THEME.inkSoft} />
        <circle cx={n(bob.x)} cy={n(bob.y)} r={weight.radius} fill="url(#weight-fill)" />
        <StudioCharacterRig id="hero" poseAt={throwPose} zoom={track.at(frame).zoom} mode="svg" />
        {/* In the hand it's as sharp as the hand. */}
        {frame < THROW.release ? <Ball frame={frame} /> : <MotionBlur positionAt={ballAt} render={(f) => <Ball frame={f} />} />}
        <EnvironmentFXLayer seed="throw" events={events} part="front" />
      </ParallaxStage25D>
      <VectorAndFormulaHUD
        vectors={flying ? [
          { id: "v", kind: "velocity", symbol: ["v"], from: ball.position, value: ball.velocity, scale: 42, since: THROW.release, label: "right" },
          { id: "d", kind: "force", symbol: ["F", "d"], from: ball.position, value: ball.forces.drag, scale: 130, since: THROW.release + 6, label: "below" },
        ] : []}
        equation={{
          id: "eq-drag", slot, since, fontSize: 156,
          tex: String.raw`\htmlClass{sym-f}{F_d} \htmlClass{op}{=} \htmlClass{op}{\tfrac{1}{2}\rho}\, \htmlClass{sym-v}{v^2} \htmlClass{sym-c}{C_d} \htmlClass{sym-a}{A}`,
          symbols: [
            { name: "f", from: ballAt }, { name: "v", from: ballAt, linkUntil: landFrame },
            { name: "c", from: ballAt }, { name: "a", from: ballAt },
          ],
          focus: (f) => (f > since + 56 && f < since + 130 ? "v" : null),
        }}
      >
        <TrajectoryPreview points={vacuumPath} since={THROW.release} passedAt={THROW.release} muted />
        <TrajectoryPreview points={throwPath} since={THROW.release - 8} passedAt={THROW.release} />
      </VectorAndFormulaHUD>
    </VirtualCamera2D>
  );
};

