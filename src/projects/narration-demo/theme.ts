import { loadHebrewFont } from "../../lib";

/** Colours of this video, as recorded in storyboard.json. */
export const colors = {
  background: "#070B1A",
  backgroundAlt: "#0F1838",
  surface: "rgba(255, 255, 255, 0.06)",
  border: "rgba(255, 255, 255, 0.16)",
  text: "#F5F7FF",
  muted: "#A3ADCC",
  accent: "#6C8CFF",
  accentAlt: "#27D3C3",
  highlight: "#FFB547",
} as const;

/** Rubik for headings and numbers, Heebo for labels and captions. */
export const headingFont = loadHebrewFont("Rubik");
export const bodyFont = loadHebrewFont("Heebo");
