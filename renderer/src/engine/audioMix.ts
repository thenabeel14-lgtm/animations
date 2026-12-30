import { random } from "remotion";

export type Range = readonly [from: number, to: number];

/** `loop` is true for signature themes. A custom track is made to length and plays once. */
export interface MusicSegment { track: string; src: string | null; from: number; to: number; loop: boolean }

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
  }[];
  voiceRanges: number[][];
  music: MusicSegment[];
  silences: number[][];
}

/** Music volume while someone talks, and while nobody does. */
export const UNDER_VOICE = 0.12;
export const SWELL = 0.38;
/** Frames: theme to theme, drop to silence, down before a voice, back up after it. */
export const CROSSFADE = 15;
export const DROP = 3;
const DOWN = 9;
const UP = 30;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

export const dbToVolume = (db: number): number => 10 ** (db / 20);

/** Music level under the voices: down before the first word, back up slowly. */
export const duck = (frame: number, voice: readonly (readonly number[])[]): number => {
  const talking = Math.max(0, ...voice.map(([a, b]) =>
    clamp(frame < a ? 1 - (a - frame) / DOWN : frame > b ? 1 - (frame - b) / UP : 1)));
  return SWELL + (UNDER_VOICE - SWELL) * talking;
};

/** 1 normally. Falls to exactly 0 in 3 frames when a silence starts, returns in 15 when it ends. */
export const hush = (frame: number, silences: readonly (readonly number[])[]): number =>
  Math.min(1, ...silences.map(([a, b]) =>
    frame < a ? 1 : frame <= b ? clamp(1 - (frame - a) / DROP) : clamp((frame - b) / CROSSFADE)));

/** Where a theme really stops sounding: it rings on under the next one for the crossfade. */
export const segmentEnd = (music: readonly MusicSegment[], i: number): number =>
  music[i].to + (music[i + 1]?.from === music[i].to ? CROSSFADE : 0);

/** Volume of theme `i` on a video frame. Equal power, so the crossfade has no dip in the middle. */
export const musicVolume = (frame: number, i: number, { music, voiceRanges, silences }: Pick<BuiltTimeline, "music" | "voiceRanges" | "silences">): number => {
  const { from, to } = music[i];
  if (frame < from || frame >= segmentEnd(music, i)) return 0;
  const fadesIn = i > 0 && music[i - 1].to === from;
  const enter = fadesIn ? Math.sin((clamp((frame - from) / CROSSFADE) * Math.PI) / 2) : 1;
  const leave = frame >= to ? Math.cos((clamp((frame - to) / CROSSFADE) * Math.PI) / 2) : 1;
  return duck(frame, voiceRanges) * hush(frame, silences) * enter * leave;
};

/** Contact frames counted from the start of the scene, straight from `footfalls`, by "scene/walker". */
export type Strides = Record<string, readonly { frame: number }[]>;

/**
 * Every step sounds a little different: speed and pitch up to 4% off, volume up to 8%.
 * Left and right feet lean opposite ways, so two steps in a row are never the same.
 */
export const stepVariation = (id: string, step: number): { rate: number; volume: number } => {
  const side = step % 2 ? -1 : 1;
  return {
    rate: 1 + side * (0.01 + 0.03 * random(`${id}-${step}-rate`)),
    volume: 1 - 0.08 * random(`${id}-${step}-volume`),
  };
};

/** One entry per footstep, on the video frame where the foot lands. */
export const footstepHits = (clip: BuiltTimeline["clips"][number], sceneFrom: number, strides: Strides) => {
  const steps = strides[`${clip.scene}/${clip.steps}`];
  if (!steps) throw new Error(`footsteps ${clip.id}: pass strides["${clip.scene}/${clip.steps}"], made with footfalls()`);
  return steps.map(({ frame }, i) => {
    const { rate, volume } = stepVariation(clip.id, i);
    return { from: sceneFrom + frame, frames: Math.max(1, Math.floor(clip.frames / rate)), rate, volume: dbToVolume(clip.gainDb) * volume };
  });
};

export const sceneSpan = (timeline: BuiltTimeline, id: string) => {
  const scene = timeline.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`timeline has no scene "${id}"`);
  return scene;
};
