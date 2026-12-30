export type Range = readonly [from: number, to: number];

/** What scripts/generate_audio.py writes. */
export interface BuiltTimeline {
  episode: string;
  fps: number;
  /** "elevenlabs", "placeholder" (beeps) or "dry-run" (no files, guessed timing). */
  madeWith: string;
  totalFrames: number;
  scenes: { id: string; from: number; frames: number; planned: number }[];
  clips: {
    id: string; kind: string; scene: string; from: number; frames: number;
    src: string | null; gainDb: number; text: string; speaker?: string;
  }[];
  voiceRanges: number[][];
  music: { src: string; gainDb: number } | null;
}

export const DUCK_DB = -12;
const DOWN = 9;
const UP = 30;

export const dbToVolume = (db: number): number => 10 ** (db / 20);

/** Music level under a voice: down before the first word, back up slowly. */
export const duck = (frame: number, voice: readonly (readonly number[])[]): number => {
  const amount = Math.max(0, ...voice.map(([a, b]) =>
    frame < a ? 1 - (a - frame) / DOWN : frame > b ? 1 - (frame - b) / UP : 1));
  return dbToVolume(DUCK_DB * amount);
};

export const sceneSpan = (timeline: BuiltTimeline, id: string) => {
  const scene = timeline.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`timeline has no scene "${id}"`);
  return scene;
};
