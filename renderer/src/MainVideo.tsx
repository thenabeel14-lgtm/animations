import type { ComponentType } from "react";
import { Sequence } from "remotion";
import timelineJson from "../../projects/engine-demo/timeline.json";
import { RampScene } from "./demo/RampScene";
import { slipSteps } from "./demo/poses";
import { SlipScene, slipSetup } from "./demo/SlipScene";
import { ThrowScene } from "./demo/ThrowScene";
import { sceneSpan, type BuiltTimeline } from "./engine/audioMix";
import { AudioSyncTrack } from "./engine/AudioSyncTrack";
import { StudioPostProcessing } from "./engine/StudioPostProcessing";

export const timeline: BuiltTimeline = timelineJson;

const SCENES: Record<string, ComponentType<{ frames: number }>> = { slip: SlipScene, ramp: RampScene, throw: ThrowScene };

const slipCamera = slipSetup(sceneSpan(timeline, "slip").frames).track;
const strides = { "slip/hero": slipSteps.map(({ frame }) => ({ frame, zoom: slipCamera.at(frame).zoom })) };

/** Scene lengths come from the built timeline, so the picture always fits the sound. */
export const MainVideo = () => (
  <>
    <StudioPostProcessing>
      {timeline.scenes.map(({ id, from, frames }) => {
        const Scene = SCENES[id];
        if (!Scene) throw new Error(`no component for scene "${id}"`);
        return (
          <Sequence key={id} from={from} durationInFrames={frames} name={id}>
            <Scene frames={frames} />
          </Sequence>
        );
      })}
    </StudioPostProcessing>
    <AudioSyncTrack timeline={timeline} strides={strides} />
  </>
);
