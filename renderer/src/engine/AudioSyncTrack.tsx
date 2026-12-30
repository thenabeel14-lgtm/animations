import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import {
  dbToVolume, footstepHits, musicVolume, sceneSpan, segmentEnd, stepVariation, stingerVolume, talking, toneVolume, type BuiltTimeline, type Strides,
} from "./audioMix";

/**
 * Plays everything in a timeline.json: signature themes, custom music, voices, effects, stingers, footsteps and room tone.
 * EQ, level and panning are already in the files, scripts/mix_bus.py does that. Voices always play at normal speed.
 * Put it at the top level of the video, so its frame 0 is the video's frame 0.
 * A clip or theme that isn't made yet has no file and stays silent.
 *
 * Footsteps land on the rig's real contact frames: strides={{ "slip/hero": footfalls(x, from, to, stride) }}, plus the camera zoom if there is one
 */
export const AudioSyncTrack = ({ timeline, strides = {} }: { timeline: BuiltTimeline; strides?: Strides }) => {
  const spoken = timeline.clips.filter((c) => c.kind === "voice").map((c) => [c.from, c.from + c.frames]);
  return (
  <>
    {timeline.music.map((theme, i) =>
      theme.src ? (
        <Sequence
          key={`${theme.track}-${theme.from}`} from={theme.from} layout="none" name={`music ${theme.track}`}
          durationInFrames={Math.min(segmentEnd(timeline.music, i), timeline.totalFrames) - theme.from}
        >
          {/* While someone talks, fade over to the copy with a hole where the voice sits. */}
          {([[theme.src, 0], [theme.pocket, 1]] as const).map(([src, spoken]) => src ? (
            <Audio
              key={src} src={staticFile(src)} loop={theme.loop} loopVolumeCurveBehavior="extend"
              volume={(f) => {
                const talk = talking(theme.from + f, timeline.voiceRanges);
                return musicVolume(theme.from + f, i, timeline) * dbToVolume(theme.gainDb) * (spoken ? talk : 1 - talk);
              }}
            />
          ) : null)}
        </Sequence>
      ) : null,
    )}
    {timeline.tones.map((tone, i) => (
      <Sequence
        key={`${tone.sound}-${tone.from}`} from={tone.from} layout="none" name={`tone ${tone.sound}`}
        durationInFrames={Math.min(segmentEnd(timeline.tones, i), timeline.totalFrames) - tone.from}
      >
        <Audio src={staticFile(tone.src)} loop loopVolumeCurveBehavior="extend" volume={(f) => toneVolume(tone.from + f, i, timeline)} />
      </Sequence>
    ))}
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
      const gain = dbToVolume(clip.gainDb);
      const again = clip.repeat ? stepVariation(clip.id, clip.repeat) : { rate: 1, volume: 1 };
      return src ? (
        <Sequence key={clip.id} from={clip.from} durationInFrames={Math.max(1, Math.floor(clip.frames / again.rate))} layout="none" name={`${clip.kind} ${clip.id}`}>
          <Audio
            src={staticFile(src)} trimBefore={clip.trim} playbackRate={again.rate}
            volume={clip.kind === "stinger" ? (f) => gain * stingerVolume(clip.from + f, clip.from, spoken) : gain * Math.min(1, again.volume)}
          />
        </Sequence>
      ) : null;
    })}
  </>
  );
};
