import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { dbToVolume, footstepHits, musicVolume, sceneSpan, segmentEnd, type BuiltTimeline, type Strides } from "./audioMix";

/**
 * Plays everything in a timeline.json: signature themes, custom music, voices, effects, stingers and footsteps.
 * Put it at the top level of the video, so its frame 0 is the video's frame 0.
 * A clip or theme that isn't made yet has no file and stays silent.
 *
 * Footsteps land on the rig's real contact frames: strides={{ "slip/hero": footfalls(x, from, to, stride) }}
 */
export const AudioSyncTrack = ({ timeline, strides = {} }: { timeline: BuiltTimeline; strides?: Strides }) => (
  <>
    {timeline.music.map((theme, i) =>
      theme.src ? (
        <Sequence
          key={`${theme.track}-${theme.from}`} from={theme.from} layout="none" name={`music ${theme.track}`}
          durationInFrames={Math.min(segmentEnd(timeline.music, i), timeline.totalFrames) - theme.from}
        >
          <Audio
            src={staticFile(theme.src)} loop={theme.loop} loopVolumeCurveBehavior="extend"
            volume={(f) => musicVolume(theme.from + f, i, timeline)}
          />
        </Sequence>
      ) : null,
    )}
    {timeline.clips.map((clip) => {
      const { src } = clip;
      if (clip.steps) {
        const hits = footstepHits(clip, sceneSpan(timeline, clip.scene).from, strides);
        return src ? hits.map((hit) => (
          <Sequence key={`${clip.id}-${hit.from}`} from={hit.from} durationInFrames={hit.frames} layout="none" name={`step ${clip.id}`}>
            <Audio src={staticFile(src)} trimBefore={clip.trim} playbackRate={hit.rate} volume={hit.volume} />
          </Sequence>
        )) : null;
      }
      return src ? (
        <Sequence key={clip.id} from={clip.from} durationInFrames={clip.frames} layout="none" name={`${clip.kind} ${clip.id}`}>
          <Audio src={staticFile(src)} trimBefore={clip.trim} volume={dbToVolume(clip.gainDb)} />
        </Sequence>
      ) : null;
    })}
  </>
);
