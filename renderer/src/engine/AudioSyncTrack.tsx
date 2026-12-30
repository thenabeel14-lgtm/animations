import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { dbToVolume, musicVolume, segmentEnd, type BuiltTimeline } from "./audioMix";

/**
 * Plays everything in a timeline.json: looping themes, voices, effects and stingers.
 * Put it at the top level of the video, so its frame 0 is the video's frame 0.
 * A clip or theme that isn't made yet has no file and stays silent.
 */
export const AudioSyncTrack = ({ timeline }: { timeline: BuiltTimeline }) => (
  <>
    {timeline.music.map((theme, i) =>
      theme.src ? (
        <Sequence
          key={`${theme.track}-${theme.from}`} from={theme.from} layout="none" name={`music ${theme.track}`}
          durationInFrames={Math.min(segmentEnd(timeline.music, i), timeline.totalFrames) - theme.from}
        >
          <Audio
            src={staticFile(theme.src)} loop loopVolumeCurveBehavior="extend"
            volume={(f) => musicVolume(theme.from + f, i, timeline)}
          />
        </Sequence>
      ) : null,
    )}
    {timeline.clips.map((clip) =>
      clip.src ? (
        <Sequence key={clip.id} from={clip.from} durationInFrames={clip.frames} layout="none" name={`${clip.kind} ${clip.id}`}>
          <Audio src={staticFile(clip.src)} trimBefore={clip.trim} volume={dbToVolume(clip.gainDb)} />
        </Sequence>
      ) : null,
    )}
  </>
);
