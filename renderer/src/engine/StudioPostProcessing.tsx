import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { add, len, mul, n, smoothstep, sub, VIEW, type Vec } from "./core";
import { THEME } from "./theme";
import { useCameraTrack } from "./VirtualCamera2D";

const TILE = 512;

/** Film grain. A seeded noise tile moved to a new spot every 2 frames. */
const Grain = ({ strength, seed }: { strength: number; seed: string }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tile = useMemo(() => {
    const element = document.createElement("canvas");
    element.width = element.height = TILE;
    const ctx = element.getContext("2d")!;
    const image = ctx.createImageData(TILE, TILE);
    // Small fast generator. One remotion random() starts it, so it's the same in every tab.
    let state = Math.floor(random(seed) * 2 ** 32) >>> 0;
    for (let i = 0; i < image.data.length; i += 4) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const v = state >>> 24;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    return element;
  }, [seed]);

  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const dx = Math.floor(random(`${seed}-x-${step}`) * TILE);
    const dy = Math.floor(random(`${seed}-y-${step}`) * TILE);
    ctx.setTransform(1, 0, 0, 1, -dx, -dy);
    ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
    ctx.fillRect(0, 0, VIEW.width + TILE, VIEW.height + TILE);
  }, [step, seed, tile]);

  return <canvas ref={canvas} width={VIEW.width} height={VIEW.height} style={{ opacity: strength, width: "100%", height: "100%" }} />;
};

export interface StudioPostProcessingProps {
  children: ReactNode;
  /** 0.02 is 2%. */
  grain?: number;
  /** Darkness in the corners, 0 to 1. */
  vignette?: number;
  seed?: string;
}

/** Last pass over the whole 4k frame. */
export const StudioPostProcessing = ({ children, grain = 0.02, vignette = 0.24, seed = "grain" }: StudioPostProcessingProps) => (
  <AbsoluteFill>
    {children}
    {vignette > 0 ? (
      <AbsoluteFill style={{
        background: `radial-gradient(ellipse 72% 78% at 50% 48%, transparent 55%, ${THEME.ink} 135%)`, opacity: vignette,
      }} />
    ) : null}
    {grain > 0 ? <AbsoluteFill><Grain strength={grain} seed={seed} /></AbsoluteFill> : null}
  </AbsoluteFill>
);

export interface MotionBlurProps {
  /** Centre of the body at any moment, fractions included. World pixels. */
  positionAt: (frame: number) => Vec;
  /** Draws the body as it is at that moment. */
  render: (frame: number) => ReactNode;
  samples?: number;
}

/**
 * 180 degree shutter for one fast body: the average of several moments between this
 * frame and half a frame ago. It follows the real path, so the blur bends with it.
 * Speed is measured on screen. A thing the camera tracks stays sharp.
 */
export const MotionBlur = ({ positionAt, render, samples = 10 }: MotionBlurProps) => {
  const frame = useCurrentFrame();
  const track = useCameraTrack();
  const speed = frame === 0 ? 0
    : len(sub(track.toScreen(positionAt(frame), frame, false), track.toScreen(positionAt(frame - 1), frame - 1, false)));
  // Eases in around 40 px a frame, so it doesn't pop on.
  const shutter = 0.5 * smoothstep(28, 52, speed);
  if (shutter === 0) return <>{render(frame)}</>;
  const here = track.at(frame).position;
  return (
    <g style={{ isolation: "isolate" }}>
      {Array.from({ length: samples }, (_, i) => {
        const moment = frame - (shutter * i) / (samples - 1);
        const slide = add(here, mul(track.at(moment).position, -1));
        return (
          <g key={i} opacity={1 / samples} style={{ mixBlendMode: "plus-lighter" }} transform={`translate(${n(slide.x)} ${n(slide.y)})`}>
            {render(moment)}
          </g>
        );
      })}
    </g>
  );
};
