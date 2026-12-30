import { vec } from "./core";

/** Two accents, that's it (rule 04). Everything else is ink, paper and greys. */
export const THEME = {
  paper: "#f7f5ef",
  paperDeep: "#e4dfd1",
  ink: "#17171a",
  inkSoft: "#3b3b45",
  grey: "#a9a598",
  greyLight: "#cfcabc",
  /** Forces and the idea of the episode. */
  accentA: "#0b7a75",
  /** Danger. */
  accentB: "#d7263d",
  rim: "#fffaf0",
} as const;

/** Where the light comes from. One direction for the whole scene. */
export const LIGHT = vec(-0.6, -0.8);

/** Ships with katex, so labels look the same on every machine. */
export const LABEL_FONT = "KaTeX_SansSerif, sans-serif";
