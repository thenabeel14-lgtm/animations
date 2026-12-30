import timelineJson from "../../../../projects/ep01_demo30s/timeline.json";
import { sceneSpan, type BuiltTimeline } from "../../engine/audioMix";
import { clamp } from "../../engine/core";

/**
 * Every beat of the picture hangs on a clip in timeline.json, so a new voice length moves the
 * drawing with it. Frames are counted from the start of the scene.
 */
export const timeline: BuiltTimeline = timelineJson;

export const sceneFrames = (scene: string): number => sceneSpan(timeline, scene).frames;

export const clipAt = (id: string): { from: number; to: number } => {
  const clip = timeline.clips.find((c) => c.id === id);
  if (!clip) throw new Error(`no clip "${id}" in timeline.json`);
  const from = clip.from - sceneSpan(timeline, clip.scene).from;
  return { from, to: from + clip.frames };
};

/** Frame of a word, from its place in the recording in seconds. */
export const word = (id: string, seconds: number): number => clipAt(id).from + Math.round(seconds * 60);

/** 0 to 1 while any of these lines is being said. */
export const talkOf = (...ids: string[]) => {
  const lines = ids.map(clipAt);
  return (frame: number): number => Math.max(...lines.map((l) => clamp((frame - l.from) / 6) * clamp((l.to - 4 - frame) / 8)));
};
