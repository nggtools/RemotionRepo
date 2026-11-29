/**
 * Shared colour palettes. A project may use one as-is, extend it, or define
 * its own palette inside its project folder.
 */
export type Theme = {
  readonly background: string;
  readonly backgroundAlt: string;
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly accentAlt: string;
};

export const midnightTheme: Theme = {
  background: "#070B1A",
  backgroundAlt: "#0F1838",
  surface: "rgba(255, 255, 255, 0.06)",
  border: "rgba(255, 255, 255, 0.14)",
  text: "#F5F7FF",
  muted: "#A3ADCC",
  accent: "#6C8CFF",
  accentAlt: "#27D3C3",
};

export const paperTheme: Theme = {
  background: "#F6F3EC",
  backgroundAlt: "#E9E3D6",
  surface: "rgba(16, 24, 40, 0.05)",
  border: "rgba(16, 24, 40, 0.14)",
  text: "#101828",
  muted: "#5B6474",
  accent: "#2F5BEA",
  accentAlt: "#D9480F",
};

export const themes = {
  midnight: midnightTheme,
  paper: paperTheme,
} as const;

export type ThemeName = keyof typeof themes;
