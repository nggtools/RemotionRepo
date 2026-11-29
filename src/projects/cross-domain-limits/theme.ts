import { loadHebrewFont } from "../../lib";

/** Colours of this video, as recorded in storyboard.json. */
export const colors = {
  background: "#0B1020",
  backgroundAlt: "#131C3A",
  surface: "rgba(255, 255, 255, 0.06)",
  border: "rgba(255, 255, 255, 0.18)",
  text: "#F4F6FF",
  muted: "#9AA5C8",
  /** Verbal memory: digits. */
  verbal: "#FFB547",
  /** Visual memory: coloured squares. */
  visual: "#2DD4BF",
  /** Central attention. */
  central: "#8B93FF",
  /** Flaws and critique. */
  critique: "#FF6B6B",
} as const;

/** Colours of the squares in the change-detection task. */
export const squareColors = [
  "#FF6B6B",
  "#4DABF7",
  "#51CF66",
  "#FCC419",
  "#B197FC",
  "#FF922B",
] as const;

/** Rubik for headings, numbers and labels; Heebo for supporting text. */
export const headingFont = loadHebrewFont("Rubik");
export const bodyFont = loadHebrewFont("Heebo");
