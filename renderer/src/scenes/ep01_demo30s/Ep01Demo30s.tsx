import type { ComponentType } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AudioSyncTrack } from "../../engine/AudioSyncTrack";
import { StudioPostProcessing } from "../../engine/StudioPostProcessing";
import { useCastFont } from "../../engine/cast/useCastFont";
import { HookScene } from "./HookScene";
import { SimScene, simStrides } from "./SimScene";
import { timeline } from "./timing";
import { TrapScene } from "./TrapScene";

const SCENES: Record<string, ComponentType> = { hook: HookScene, trap: TrapScene, sim: SimScene };

/** ep01, first 30 seconds. Scene lengths come from the built timeline, so the picture always fits the sound. */
export const Ep01Demo30s = () => {
  useCastFont();
  return (
    <>
      <StudioPostProcessing>
        {timeline.scenes.map(({ id, from, frames }) => {
          const Scene = SCENES[id];
          if (!Scene) throw new Error(`no component for scene "${id}"`);
          return <Sequence key={id} from={from} durationInFrames={frames} name={id}><AbsoluteFill><Scene /></AbsoluteFill></Sequence>;
        })}
      </StudioPostProcessing>
      <AudioSyncTrack timeline={timeline} strides={{ "sim/hero": simStrides }} />
    </>
  );
};
