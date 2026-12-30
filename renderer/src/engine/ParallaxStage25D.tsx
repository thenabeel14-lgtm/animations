import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { add, lerp, mul, n, PX_PER_M, rand, sub, vec, VIEW, type Rect, type Vec } from "./core";
import { THEME } from "./theme";
import { useCamera } from "./VirtualCamera2D";

/** Speed of each layer against the camera. The physics layer is always 1. */
export const DEPTH = { sky: 0.1, far: 0.35, main: 1, front: 1.35 } as const;
export type LayerName = keyof typeof DEPTH;

const BLUR_IN_CLOSE_UP: Record<LayerName, number> = { sky: 32, far: 26, main: 0, front: 32 };
const BLUR_ALWAYS: Record<LayerName, number> = { sky: 0, far: 0, main: 0, front: 10 };

interface LayerProps {
  layer: LayerName;
  /** Camera spot where all layers line up. */
  anchor: Vec;
  /** Drawn with the part of the layer that's on screen, so endless scenery stays cheap. */
  children: (view: Rect) => ReactNode;
}

export const StageLayer = ({ layer, anchor, children }: LayerProps) => {
  const camera = useCamera();
  const depth = DEPTH[layer];
  const centre = add(anchor, mul(sub(camera.position, anchor), depth));
  const zoom = camera.zoom ** depth;
  const blur = lerp(BLUR_ALWAYS[layer], BLUR_IN_CLOSE_UP[layer], camera.depthBlur);
  // Big enough to still cover the frame when the camera is tilted.
  const reach = (Math.hypot(VIEW.width, VIEW.height) / 2 + 80) / zoom;
  const view = { x: centre.x - reach, y: centre.y - reach, width: reach * 2, height: reach * 2 };
  return (
    <AbsoluteFill style={blur > 0.3 ? { filter: `blur(${n(blur)}px)` } : undefined}>
      <svg width={VIEW.width} height={VIEW.height} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}>
        <g transform={
          `translate(${n(VIEW.width / 2 + camera.shake.x)} ${n(VIEW.height / 2 + camera.shake.y)})` +
          ` rotate(${n((camera.tilt * 180) / Math.PI)}) scale(${zoom.toFixed(5)}) translate(${n(-centre.x)} ${n(-centre.y)})`
        }>
          {children(view)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export interface ParallaxStage25DProps {
  /** Camera spot where all layers line up. Usually the first shot. */
  anchor: Vec;
  /** Changes the skyline. */
  seed: string;
  /** World y of the main floor. */
  floorY?: number;
  /** Main layer: floor, props, character, effects. World pixels. */
  children: ReactNode;
  /** Replaces the default blurred framing. `null` turns it off. */
  foreground?: ReactNode;
  /** An indoor set instead of the default sky and skyline. Same depths, same blur. */
  sky?: (view: Rect) => ReactNode;
  far?: (view: Rect) => ReactNode;
}

export const ParallaxStage25D = ({ anchor, seed, floorY = 0, children, foreground, sky, far }: ParallaxStage25DProps) => (
  <>
    <StageLayer layer="sky" anchor={anchor}>{(view) => sky?.(view) ?? <Sky view={view} />}</StageLayer>
    <StageLayer layer="far" anchor={anchor}>{(view) => far?.(view) ?? <Skyline view={view} seed={seed} floorY={floorY} />}</StageLayer>
    <StageLayer layer="main" anchor={anchor}>{() => children}</StageLayer>
    {foreground === null ? null : (
      <StageLayer layer="front" anchor={anchor}>
        {(view) => foreground ?? <FrontRail view={view} seed={seed} floorY={floorY} />}
      </StageLayer>
    )}
  </>
);

const Sky = ({ view }: { view: Rect }) => (
  <>
    <defs>
      <linearGradient id="stage-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.15" stopColor="#dfe3dc" />
        <stop offset="0.5" stopColor={THEME.paper} />
        <stop offset="0.85" stopColor={THEME.paperDeep} />
      </linearGradient>
      <radialGradient id="stage-sun">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect {...view} fill="url(#stage-sky)" />
    <circle cx={view.x + view.width * 0.3} cy={view.y + view.height * 0.28} r={view.width * 0.26} fill="url(#stage-sun)" />
  </>
);

const Skyline = ({ view, seed, floorY }: { view: Rect; seed: string; floorY: number }) => {
  const grid = 340;
  const step = 620;
  const from = (size: number) => Math.floor(view.x / size);
  const count = (size: number) => Math.ceil(view.width / size) + 2;
  const camera = useCamera();
  return (
    <>
      <defs>
        <linearGradient id="stage-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c5cac3" />
          <stop offset="1" stopColor="#dedacd" />
        </linearGradient>
      </defs>
      <g stroke={THEME.greyLight} strokeWidth={3} opacity={0.4}>
        {Array.from({ length: count(grid) }, (_, i) => (from(grid) + i) * grid).map((x) => (
          <path key={x} d={`M${x} ${floorY - 3060}V${floorY}`} />
        ))}
        {Array.from({ length: 10 }, (_, i) => floorY - i * grid).map((y) => (
          <path key={y} d={`M${n(view.x)} ${y}h${n(view.width)}`} />
        ))}
      </g>
      {Array.from({ length: count(step) + 1 }, (_, k) => {
        const i = from(step) - 1 + k;
        const width = rand(`${seed}-w-${i}`, 300, 600);
        const height = rand(`${seed}-h-${i}`, 260, 1050);
        const x = i * step + rand(`${seed}-x-${i}`, 0, 120);
        return (
          <g key={i}>
            <rect x={n(x)} y={n(floorY - height)} width={n(width)} height={n(height + 400)} rx={18} fill="url(#stage-far)" />
            <path d={`M${n(x + 5)} ${n(floorY - height + 14)}V${floorY}`} stroke="#ffffff" strokeWidth={8} opacity={0.5} />
            {/* Small lights that turn into bokeh discs in a close-up. */}
            {camera.depthBlur > 0.01 ? (
              <circle cx={n(x + width / 2)} cy={n(floorY - height * 0.7)} r={42} fill="#ffffff" opacity={camera.depthBlur * 0.9} />
            ) : null}
          </g>
        );
      })}
    </>
  );
};

/** Blurred railing between us and the action. Sits below the floor line, clear of feet and text. */
const FrontRail = ({ view, seed, floorY }: { view: Rect; seed: string; floorY: number }) => {
  const step = 1900;
  const first = Math.floor(view.x / step) - 1;
  const top = floorY + 560;
  return (
    <g fill={THEME.inkSoft} opacity={0.62}>
      <rect x={n(view.x)} y={top} width={n(view.width)} height={64} />
      <rect x={n(view.x)} y={top + 210} width={n(view.width)} height={34} />
      {Array.from({ length: Math.ceil(view.width / step) + 3 }, (_, k) => {
        const i = first + k;
        return <rect key={i} x={n(i * step + rand(`${seed}-front-${i}`, 0, 260))} y={top - 40} width={88} height={2600} rx={30} />;
      })}
    </g>
  );
};

/** Solid ground with a mark every metre, so speed can be read off the floor. */
export const FloorSlab = ({ y = 0, from, to, slick = 0 }: { y?: number; from: number; to: number; slick?: number }) => {
  const marks: number[] = [];
  for (let x = Math.ceil(from / PX_PER_M) * PX_PER_M; x <= to; x += PX_PER_M) marks.push(x);
  return (
    <>
      <defs>
        <linearGradient id="stage-floor" gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y + 1400}>
          <stop offset="0" stopColor="#d6d1c1" />
          <stop offset="0.3" stopColor="#c6c0ae" />
          <stop offset="1" stopColor="#aca693" />
        </linearGradient>
        <linearGradient id="stage-slick" gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y + 190}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={from} y={y} width={to - from} height={4000} fill="url(#stage-floor)" />
      {marks.map((x) => <path key={x} d={`M${n(x)} ${y + 26}v64`} stroke={THEME.grey} strokeWidth={12} strokeLinecap="round" />)}
      {/* Polished look when the grip is gone. */}
      {slick > 0 ? <rect x={from} y={y} width={to - from} height={190} fill="url(#stage-slick)" opacity={slick * 0.75} /> : null}
      <rect x={from} y={y} width={to - from} height={10} fill={THEME.rim} />
    </>
  );
};

const TONES = { ink: ["#4a4a57", "#1b1b20"], stone: ["#d3cdbd", "#a19a87"], slate: ["#a4a8ae", "#686c74"] } as const;

const boxAt = (at: Vec, width: number, height: number) => sub(at, vec(width / 2, height / 2));

/** Rigid box with light on the lit edges. Never squashes. */
export const SolidBox = ({ id, at, width, height, angle = 0, tone = "ink" }: {
  id: string; at: Vec; width: number; height: number; angle?: number; tone?: keyof typeof TONES;
}) => {
  const corner = boxAt(at, width, height);
  const [top, bottom] = TONES[tone];
  const r = Math.min(26, width / 6, height / 6);
  return (
    <g transform={`rotate(${n((angle * 180) / Math.PI)} ${n(at.x)} ${n(at.y)})`}>
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={n(corner.x)} y={n(corner.y)} width={width} height={height} rx={r} fill={`url(#${id}-fill)`} />
      <path
        d={`M${n(corner.x + 6)} ${n(corner.y + height - r)}V${n(corner.y + r)}Q${n(corner.x + 6)} ${n(corner.y + 6)} ${n(corner.x + r)} ${n(corner.y + 6)}H${n(corner.x + width - r)}`}
        fill="none" stroke={THEME.rim} strokeWidth={9} strokeLinecap="round" opacity={0.55}
      />
    </g>
  );
};
