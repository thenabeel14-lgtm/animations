import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { dbToVolume, duck, type BuiltTimeline } from "./audioMix";

/**
 * Plays everything in a timeline.built.json. Put it at the top level of the video,
 * so its frame 0 is the video's frame 0. A dry-run timeline has no files and stays silent.
 */
export const AudioSyncTrack = ({ timeline }: { timeline: BuiltTimeline }) => (
  <>
    {timeline.music ? (
      <Audio
        src={staticFile(timeline.music.src)} loop loopVolumeCurveBehavior="extend"
        volume={(f) => dbToVolume(timeline.music!.gainDb) * duck(f, timeline.voiceRanges)}
      />
    ) : null}
    {timeline.clips.map((clip) =>
      clip.src ? (
        <Sequence key={clip.id} from={clip.from} durationInFrames={clip.frames} layout="none" name={`${clip.kind} ${clip.id}`}>
          <Audio src={staticFile(clip.src)} volume={dbToVolume(clip.gainDb)} />
        </Sequence>
      ) : null,
    )}
  </>
);
