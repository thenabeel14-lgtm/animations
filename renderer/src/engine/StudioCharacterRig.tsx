import { RuntimeLoader } from "@rive-app/react-canvas";
import riveWasm from "@rive-app/canvas/rive.wasm";
import { useEffect, useMemo, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import { add, clamp, FPS, HERO_HEIGHT, len, lerpVec, mul, n, rotate, smoothstep, sub, unit, vec, type Vec } from "./core";
import { findRiveFiles, type RiveFile } from "./riveFiles";
import { blink, BONES, solveSkeleton, type RigPose, type Skeleton } from "./rigPose";
import { LIGHT, THEME } from "./theme";

export type RigMode = "auto" | "svg" | "rive";

export interface RiveRigOptions {
  /** File name in assets/rigs/. Defaults to the first one. */
  file?: string;
  artboard?: string;
  stateMachine?: string;
  /** Input values for each frame. `true` on a trigger fires it on that frame. */
  inputs?: (frame: number) => Record<string, number | boolean>;
}

export interface StudioCharacterRigProps {
  id: string;
  /** Pure function of the frame. Also called with fractions, for the smear. */
  poseAt: (frame: number) => RigPose;
  /** "auto" uses rive if there's a .riv file in assets/rigs/, else the svg rig. */
  mode?: RigMode;
  /** Camera zoom. The face only shows from a medium shot and closer. */
  zoom?: number;
  smear?: boolean;
  rive?: RiveRigOptions;
}

/** Draw inside a stage layer. Everything is in world pixels. */
export const StudioCharacterRig = ({ mode = "auto", rive, ...props }: StudioCharacterRigProps) => {
  const file = useMemo(() => {
    if (mode === "svg") return null;
    const files = findRiveFiles();
    const found = rive?.file ? files.find((f) => f.name === rive.file) : files[0];
    if (!found && (mode === "rive" || rive?.file)) {
      throw new Error(`no rive file ${rive?.file ?? ""} in assets/rigs/`);
    }
    return found ?? null;
  }, [mode, rive?.file]);

  return file ? <RiveRig file={file} options={rive} {...props} /> : <SvgRig {...props} />;
};

// ---------- svg rig ----------

const cubic = (a: Vec, b: Vec, c: Vec, d: Vec, t: number): Vec => {
  const u = 1 - t;
  return add(add(mul(a, u * u * u), mul(b, 3 * u * u * t)), add(mul(c, 3 * u * t * t), mul(d, t * t * t)));
};

const curve = (a: Vec, joint: Vec, b: Vec, steps = 36): Vec[] => {
  const through = unit(sub(b, a));
  const [la, lb] = [len(sub(joint, a)), len(sub(b, joint))];
  const first = [a, add(a, mul(sub(joint, a), 0.55)), sub(joint, mul(through, la * 0.28)), joint] as const;
  const second = [joint, add(joint, mul(through, lb * 0.28)), add(b, mul(sub(joint, b), 0.55)), b] as const;
  const points: Vec[] = [];
  for (let i = 0; i <= steps; i++) points.push(cubic(...first, i / steps));
  for (let i = 1; i <= steps; i++) points.push(cubic(...second, i / steps));
  return points;
};

/** Filled outline of a line that gets thinner, with round ends. */
const taper = (points: Vec[], from: number, to: number): string => {
  const left: Vec[] = [];
  const right: Vec[] = [];
  points.forEach((p, i) => {
    const along = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
    const half = (from + ((to - from) * i) / (points.length - 1)) / 2;
    left.push(add(p, vec(along.y * half, -along.x * half)));
    right.unshift(add(p, vec(-along.y * half, along.x * half)));
  });
  const line = (ps: Vec[]) => ps.map((p) => `L${n(p.x)} ${n(p.y)}`).join("");
  return `M${n(left[0].x)} ${n(left[0].y)}${line(left.slice(1))}` +
    `A${n(to / 2)} ${n(to / 2)} 0 0 1 ${n(right[0].x)} ${n(right[0].y)}${line(right.slice(1))}` +
    `A${n(from / 2)} ${n(from / 2)} 0 0 1 ${n(left[0].x)} ${n(left[0].y)}Z`;
};

const limbPath = (root: Vec, l: { joint: Vec; end: Vec }) =>
  taper(curve(root, l.joint, l.end), BONES.limb, BONES.limb * 0.7);

const torsoPath = (s: Skeleton, lean: number) => {
  const middle = add(lerpVec(s.hip, s.neck, 0.5), mul(unit(rotate(vec(-1, 0), lean)), lean * 40));
  return taper(curve(s.hip, middle, s.neck), BONES.limb * 1.05, BONES.limb * 0.95);
};

const Foot = ({ at, angle, facing, fill }: { at: Vec; angle: number; facing: number; fill: string }) => {
  const toe = add(at, rotate(vec(74 * facing, 9), angle));
  return <path d={taper([at, lerpVec(at, toe, 0.5), toe], BONES.limb * 0.7, BONES.limb * 0.52)} fill={fill} />;
};

const Silhouette = ({ s, pose }: { s: Skeleton; pose: RigPose }) => (
  <>
    {[0, 1].map((i) => (
      <g key={i}>
        <path d={limbPath(s.hip, s.legs[i])} />
        <path d={limbPath(s.shoulder, s.arms[i])} />
        <Foot at={s.legs[i].end} angle={pose.footAngles[i]} facing={pose.facing} fill="inherit" />
      </g>
    ))}
    <path d={torsoPath(s, pose.lean)} />
    <circle cx={s.head.x} cy={s.head.y} r={BONES.headRadius} />
  </>
);

const FaceMarks = ({ s, pose, open }: { s: Skeleton; pose: RigPose; open: number }) => {
  const { face, gaze, facing } = pose;
  const r = BONES.headRadius;
  const eyeHeight = 27 * clamp(face.eyes * open, 0.06, 1.5);
  const mouthWidth = 34;
  const lift = face.mouthCurve * 16;
  const drop = face.mouthOpen * 38;
  return (
    <g transform={`translate(${n(s.head.x)} ${n(s.head.y)}) rotate(${n((s.headAngle * 180) / Math.PI)})`}>
      <g transform={`translate(${n(facing * 26)} 0)`}>
        {[-36, 36].map((x) => (
          <g key={x} transform={`translate(${x} -14)`}>
            <ellipse rx={20 * Math.max(1, face.eyes * 0.85)} ry={n(eyeHeight)} fill={THEME.paper} />
            {eyeHeight > 9 ? (
              <circle cx={n(gaze.x * 9)} cy={n(gaze.y * 10)} r={9.5} fill={THEME.ink} />
            ) : null}
            <path
              d="M-24 0L24 0" stroke={THEME.paper} strokeWidth={9} strokeLinecap="round"
              transform={`translate(0 ${n(-46 - face.brows)}) rotate(${n((Math.sign(x) * face.browTilt * 180) / Math.PI)})`}
            />
          </g>
        ))}
        <path
          d={`M${-mouthWidth} ${n(50 - lift)}Q0 ${n(50 + lift)} ${mouthWidth} ${n(50 - lift)}` +
            `Q0 ${n(50 + lift + drop * 2)} ${-mouthWidth} ${n(50 - lift)}Z`}
          fill={face.mouthOpen > 0.15 ? THEME.accentB : "none"}
          stroke={THEME.paper} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"
        />
      </g>
      <circle r={r} fill="none" />
    </g>
  );
};

type SvgRigProps = Omit<StudioCharacterRigProps, "mode" | "rive">;

const SvgRig = ({ id, poseAt, zoom = 1, smear = true }: SvgRigProps) => {
  const frame = useCurrentFrame();
  const pose = poseAt(frame);
  const s = solveSkeleton(pose);
  const ground = Math.max(pose.feet[0].y, pose.feet[1].y);

  // Smear: ghosts of the last frame, only for parts that really move.
  const before = frame > 0 && smear ? solveSkeleton(poseAt(frame - 1)) : null;
  const tips = (k: Skeleton) => [k.head, k.arms[0].end, k.arms[1].end, k.legs[0].end, k.legs[1].end];
  const fastest = before ? Math.max(...tips(s).map((p, i) => len(sub(p, tips(before)[i])))) : 0;
  const strength = smoothstep(80, 240, fastest);

  const top = s.head.y - BONES.headRadius;
  const region = { x: pose.hip.x - 800, y: pose.hip.y - 1000, width: 1600, height: 1600 };
  const face = smoothstep(0.54, 0.65, zoom);
  const squash = clamp(pose.squash, -0.12, 0.12);
  const sy = 1 - squash;
  const body = `url(#${id}-body)`;
  const far = `url(#${id}-far)`;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-body`} gradientUnits="userSpaceOnUse"
          x1={n(pose.hip.x - 160)} y1={n(top)} x2={n(pose.hip.x + 160)} y2={n(top + HERO_HEIGHT)}>
          <stop offset="0" stopColor="#41414d" />
          <stop offset="0.45" stopColor="#232329" />
          <stop offset="1" stopColor="#101013" />
        </linearGradient>
        <linearGradient id={`${id}-far`} gradientUnits="userSpaceOnUse"
          x1={n(pose.hip.x)} y1={n(top)} x2={n(pose.hip.x)} y2={n(top + HERO_HEIGHT)}>
          <stop offset="0" stopColor="#5a5a67" />
          <stop offset="1" stopColor="#3a3a44" />
        </linearGradient>
        <radialGradient id={`${id}-head`} cx={0.32} cy={0.24} r={0.95}>
          <stop offset="0" stopColor="#50505e" />
          <stop offset="0.5" stopColor="#25252b" />
          <stop offset="1" stopColor="#0f0f12" />
        </radialGradient>
        {/* Bright edge on the lit side: the shape minus a copy moved away from the light. */}
        <filter id={`${id}-rim`} filterUnits="userSpaceOnUse" {...region} colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={n(-LIGHT.x * 9)} dy={n(-LIGHT.y * 9)} result="moved" />
          <feComposite in="SourceAlpha" in2="moved" operator="out" result="edge" />
          <feGaussianBlur in="edge" stdDeviation="1.4" result="soft" />
          <feFlood floodColor={THEME.rim} floodOpacity="0.6" />
          <feComposite in2="soft" operator="in" />
          <feComposite in2="SourceAlpha" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
      </defs>

      {strength > 0.02
        ? [0.75, 0.5, 0.25].map((back, i) => {
            const ghost = poseAt(frame - back);
            return (
              <g key={back} fill={THEME.inkSoft} opacity={n(strength * (0.08 + i * 0.05))}>
                <Silhouette s={solveSkeleton(ghost)} pose={ghost} />
              </g>
            );
          })
        : null}

      <g transform={`translate(${n(pose.hip.x)} ${n(ground)}) scale(${1 / sy} ${sy}) translate(${n(-pose.hip.x)} ${n(-ground)})`}>
        <g filter={`url(#${id}-rim)`}>
          <path d={limbPath(s.shoulder, s.arms[0])} fill={far} />
          <path d={limbPath(s.hip, s.legs[0])} fill={far} />
          <Foot at={s.legs[0].end} angle={pose.footAngles[0]} facing={pose.facing} fill={far} />
        </g>
        <g filter={`url(#${id}-rim)`}>
          <path d={limbPath(s.hip, s.legs[1])} fill={body} />
          <Foot at={s.legs[1].end} angle={pose.footAngles[1]} facing={pose.facing} fill={body} />
          <path d={torsoPath(s, pose.lean)} fill={body} />
          <circle cx={s.head.x} cy={s.head.y} r={BONES.headRadius} fill={`url(#${id}-head)`} />
        </g>
        {face > 0.01 ? (
          <g opacity={face}>
            <FaceMarks s={s} pose={pose} open={blink(frame, id)} />
          </g>
        ) : null}
        <g filter={`url(#${id}-rim)`}>
          <path d={limbPath(s.shoulder, s.arms[1])} fill={body} />
        </g>
      </g>
    </g>
  );
};

// ---------- rive rig ----------

type Runtime = Awaited<ReturnType<typeof RuntimeLoader.awaitInstance>>;
type File = Awaited<ReturnType<Runtime["load"]>>;

let runtime: Promise<Runtime> | null = null;
const loadRuntime = () => {
  if (!runtime) {
    RuntimeLoader.setWasmUrl(riveWasm);
    RuntimeLoader.setWasmFallbackUrl(null);
    runtime = RuntimeLoader.awaitInstance();
  }
  return runtime;
};

const RIVE_SIZE = 1536;

interface Playhead {
  frame: number;
  artboard: ReturnType<File["defaultArtboard"]>;
  machine: InstanceType<Runtime["StateMachineInstance"]>;
}

/**
 * Plays the state machine in fixed 1/60 s steps from frame 0, so any frame can be
 * rendered on its own. Going back in time starts again from 0.
 */
const RiveRig = ({ file, options, poseAt }: SvgRigProps & { file: RiveFile; options?: RiveRigOptions }) => {
  const frame = useCurrentFrame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const playhead = useRef<Playhead | null>(null);
  const [loaded, setLoaded] = useState<{ rive: Runtime; file: File } | null>(null);
  const [loading] = useState(() => delayRender(`loading ${file.name}`));

  useEffect(() => {
    let live = true;
    Promise.all([loadRuntime(), fetch(file.url).then((r) => r.arrayBuffer())])
      .then(async ([rive, bytes]) => ({ rive, file: await rive.load(new Uint8Array(bytes)) }))
      .then((result) => live && setLoaded(result))
      .catch((error) => cancelRender(error));
    return () => {
      live = false;
    };
  }, [file]);

  useEffect(() => {
    const element = canvas.current;
    if (!loaded || !element) return;
    const { rive } = loaded;
    if (!playhead.current || playhead.current.frame > frame) {
      playhead.current?.machine.delete();
      playhead.current?.artboard.delete();
      const artboard = options?.artboard ? loaded.file.artboardByName(options.artboard) : loaded.file.defaultArtboard();
      const definition = options?.stateMachine
        ? artboard.stateMachineByName(options.stateMachine) : artboard.stateMachineByIndex(0);
      if (!definition) cancelRender(new Error(`${file.name} has no state machine ${options?.stateMachine ?? ""}`));
      playhead.current = { frame: -1, artboard, machine: new rive.StateMachineInstance(definition, artboard) };
    }
    const head = playhead.current;
    while (head.frame < frame) {
      head.frame++;
      const values = options?.inputs?.(head.frame) ?? {};
      for (let i = 0; i < head.machine.inputCount(); i++) {
        const input = head.machine.input(i);
        const value = values[input.name];
        if (value === undefined) continue;
        if (input.type === rive.SMIInput.trigger) {
          if (value) input.asTrigger().fire();
        } else if (input.type === rive.SMIInput.bool) input.asBool().value = Boolean(value);
        else input.asNumber().value = Number(value);
      }
      head.machine.advanceAndApply(head.frame === 0 ? 0 : 1 / FPS);
    }
    const renderer = rive.makeRenderer(element);
    renderer.clear();
    renderer.save();
    renderer.align(
      rive.Fit.contain, rive.Alignment.bottomCenter,
      { minX: 0, minY: 0, maxX: RIVE_SIZE, maxY: RIVE_SIZE }, head.artboard.bounds,
    );
    head.artboard.draw(renderer);
    renderer.restore();
    renderer.flush();
    rive.resolveAnimationFrame();
    renderer.delete();
    continueRender(loading);
  }, [frame, loaded, loading, options, file.name]);

  const pose = poseAt(frame);
  const size = HERO_HEIGHT * 1.15;
  const ground = Math.max(pose.feet[0].y, pose.feet[1].y);
  return (
    <foreignObject x={n(pose.hip.x - size / 2)} y={n(ground - size)} width={size} height={size}>
      <canvas ref={canvas} width={RIVE_SIZE} height={RIVE_SIZE} style={{ width: "100%", height: "100%" }} />
    </foreignObject>
  );
};
