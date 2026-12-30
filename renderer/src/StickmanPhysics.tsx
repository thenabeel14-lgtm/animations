import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BONES, FLOOR_Y, HEAD_RADIUS, LIMB_WIDTH, simulate } from "./simulate";

export const StickmanPhysics = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const poses = useMemo(() => simulate(durationInFrames), [durationInFrames]);
  const pose = poses[frame];

  return (
    <AbsoluteFill style={{ backgroundColor: "#f7f5ef" }}>
      <svg width={width} height={height}>
        <rect y={FLOOR_Y} width={width} height={height - FLOOR_Y} fill="#dedacd" />
        <g stroke="#17171a" strokeWidth={LIMB_WIDTH} strokeLinecap="round">
          {BONES.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={pose[a].x} y1={pose[a].y} x2={pose[b].x} y2={pose[b].y} />
          ))}
        </g>
        <circle cx={pose.head.x} cy={pose.head.y} r={HEAD_RADIUS} fill="#17171a" />
      </svg>
    </AbsoluteFill>
  );
};
