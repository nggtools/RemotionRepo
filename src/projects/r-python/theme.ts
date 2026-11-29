import { loadHebrewFont, MONO_FONT_FAMILY } from "../../lib";

/** Colours of this video, as recorded in the storyboards. */
export const colors = {
  canvas: "#F5F0E6",
  surface: "#FFFFFF",
  ink: "#1C2333",
  muted: "#6A7286",
  line: "#D8D0C0",
  /** Storage: the pantry. */
  storage: "#E48A1F",
  /** Working memory: the worktop. */
  ram: "#149C82",
  /** Processor: the cook. */
  cpu: "#E2504A",
  /** Operating system, and the accent of the video. */
  os: "#5757D1",
  /** The R language. */
  rlang: "#2A6FBB",
  /** The Python language. */
  python: "#3A76A8",
  terminal: "#151B28",
  terminalBar: "#242C3F",
  terminalText: "#E7EDF7",
  terminalDim: "#8D99B4",
  prompt: "#7FE3A4",
  path: "#E9C46A",
  env: "#C59BF0",
  error: "#FF8077",
} as const;

/** A colour diluted with the surface colour, for fills behind text. */
export const tint = (color: string, percent: number): string =>
  `color-mix(in srgb, ${color} ${percent}%, ${colors.surface})`;

export const headingFont = loadHebrewFont("Rubik");
export const bodyFont = loadHebrewFont("Heebo");
export const monoFont = MONO_FONT_FAMILY;
