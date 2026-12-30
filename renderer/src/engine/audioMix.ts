import { random } from "remotion";
import { SHOT } from "./cameraTrack";
import { clamp, smoothstep } from "./core";

export type Range = readonly [from: number, to: number];

/** `loop` is true for signature themes. A custom track is made to length and plays once. */
export interface MusicSegment {
  track: string; src: string | null; from: number; to: number; loop: boolean;
  /** The same music with a hole at 2.5 kHz, played instead of `src` while someone talks. */
  pocket: string | null;
  gainDb: number;
}

/** Room tone under everything, already at its level. */
export interface ToneSegment { sound: string; src: string; from: number; to: number }

/** What scripts/build_timeline.py writes. All times are frames at 60 fps. */
export interface BuiltTimeline {
  episode: string;
  fps: number;
  totalFrames: number;
  /** Clips not made yet. They have src null, a guessed length, and stay silent. */
  clipsMissing: number;
  scenes: { id: string; from: number; frames: number; planned: number; music_track: string | null; mood: string | null; stinger: string | null }[];
  clips: {
    id: string; kind: string; scene: string; from: number; frames: number;
    /** Frames to skip at the start of the file, so the first sound lands exactly on `from`. */
    trim: number;
    ms: number | null; src: string | null; gainDb: number; text: string; speaker?: string;
    /** The original file in the repo. `src` is its render copy. */
    asset: string | null;
    /** Who walks. This clip is one footstep, played on every step of that character in the scene. */
    steps?: string;
    /** Counts up when the same sound comes back within 2 seconds. */
    repeat?: number;
  }[];
  voiceRanges: number[][];
  music: MusicSegment[];
  tones: ToneSegment[];
  silences: number[][];
}

/** Music volume while someone talks, and while nobody does. */
export const UNDER_VOICE = 0.12;
export const SWELL = 0.38;
/** Frames: theme to theme, drop to silence, back from silence, down before a voice, back up after it. */
export const CROSSFADE = 24;
export const DROP = 3;
const RETURN = 15;
const DOWN = 7;
const UP = 21;
/** An effect under a voice, same as TUCK in mix_bus.py. */
const TUCK_DB = -12;

const ease = (x: number) => smoothstep(0, 1, x);

export const dbToVolume = (db: number): number => 10 ** (db / 20);

/** 1 while someone talks. Starts to rise 7 frames before the first word, falls over 21 after the last. */
export const talking = (frame: number, voice: readonly (readonly number[])[]): number =>
  ease(Math.max(0, ...voice.map(([a, b]) => clamp(frame < a ? 1 - (a - frame) / DOWN : frame > b ? 1 - (frame - b) / UP : 1))));

/** Music level under the voices: down before the first word, back up slowly. */
export const duck = (frame: number, voice: readonly (readonly number[])[]): number =>
  SWELL + (UNDER_VOICE - SWELL) * talking(frame, voice);

/** A stinger plays in the gap after a joke, and gets out of the way of any line that comes after it. */
export const stingerVolume = (frame: number, from: number, voice: readonly (readonly number[])[]): number =>
  dbToVolume(TUCK_DB * talking(frame, voice.filter(([, b]) => b > from)));

/** 1 normally. Falls to exactly 0 in 3 frames when a silence starts, returns in 15 when it ends. */
export const hush = (frame: number, silences: readonly (readonly number[])[]): number =>
  Math.min(1, ...silences.map(([a, b]) =>
    frame < a ? 1 : frame <= b ? clamp(1 - (frame - a) / DROP) : clamp((frame - b) / RETURN)));

/** Where a theme really stops sounding: it rings on under the next one for the crossfade. */
export const segmentEnd = (music: readonly { from: number; to: number }[], i: number): number =>
  music[i].to + (music[i + 1]?.from === music[i].to ? CROSSFADE : 0);

/** 0 to 1 at the ends of a segment. Equal power S-curve, so a crossfade has no dip in the middle. */
const crossfade = (frame: number, i: number, segments: readonly { from: number; to: number }[]): number => {
  const { from, to } = segments[i];
  if (frame < from || frame >= segmentEnd(segments, i)) return 0;
  const turn = (since: number) => (ease(clamp((frame - since) / CROSSFADE)) * Math.PI) / 2;
  const enter = i > 0 && segments[i - 1].to === from ? Math.sin(turn(from)) : 1;
  return enter * (frame >= to ? Math.cos(turn(to)) : 1);
};

/** Volume of theme `i` on a video frame, before its own `gainDb`. */
export const musicVolume = (frame: number, i: number, { music, voiceRanges, silences }: Pick<BuiltTimeline, "music" | "voiceRanges" | "silences">): number => {
  return duck(frame, voiceRanges) * hush(frame, silences) * crossfade(frame, i, music);
};

/** Room tone is steady and only disappears in a comedy silence. */
export const toneVolume = (frame: number, i: number, { tones, silences }: Pick<BuiltTimeline, "tones" | "silences">): number =>
  hush(frame, silences) * crossfade(frame, i, tones);

/**
 * Contact frames counted from the start of the scene, straight from `footfalls`, by "scene/walker".
 * With the camera zoom on that frame, steps get quieter in a wide shot and a bit louder up close.
 */
export type Strides = Record<string, readonly { frame: number; zoom?: number }[]>;

/** Footstep level by shot size: -4 dB in an EWS, +1 from an MS on. */
export const shotDb = (zoom = 1): number =>
  -4 + 5 * clamp(Math.log(zoom / SHOT.EWS) / Math.log(SHOT.MS / SHOT.EWS));

/**
 * Every step sounds a little different: speed and pitch up to 5% off, volume up to 2.5 dB.
 * Left and right feet lean opposite ways in pitch, so two steps in a row are never the same.
 */
export const stepVariation = (id: string, step: number): { rate: number; volume: number } => {
  const side = step % 2 ? -1 : 1;
  return {
    rate: 1 + side * (0.01 + 0.04 * random(`${id}-${step}-rate`)),
    volume: dbToVolume(side * 0.5 + 4 * random(`${id}-${step}-volume`) - 2),
  };
};

/** One entry per footstep, on the video frame where the foot lands. */
export const footstepHits = (clip: BuiltTimeline["clips"][number], sceneFrom: number, strides: Strides) => {
  const steps = strides[`${clip.scene}/${clip.steps}`];
  if (!steps) throw new Error(`footsteps ${clip.id}: pass strides["${clip.scene}/${clip.steps}"], made with footfalls()`);
  return steps.map(({ frame, zoom }, i) => {
    const { rate, volume } = stepVariation(clip.id, i);
    return { from: sceneFrom + frame, frames: Math.max(1, Math.floor(clip.frames / rate)), rate, volume: dbToVolume(clip.gainDb + (zoom === undefined ? 0 : shotDb(zoom))) * volume };
  });
};

export const sceneSpan = (timeline: BuiltTimeline, id: string) => {
  const scene = timeline.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`timeline has no scene "${id}"`);
  return scene;
};
