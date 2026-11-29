import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Open-source typefaces that cover both Hebrew and Latin, so a sentence that
 * mixes the two is set in one design. All are under the SIL Open Font
 * License; the licence texts are in public/fonts.
 *
 * - Heebo: neutral sans-serif. A safe default for body text and captions.
 * - Rubik: rounded sans-serif with strong heavy weights. Good for headlines
 *   and kinetic typography.
 * - Assistant: light, open sans-serif. Good for dense supporting text.
 * - Frank Ruhl Libre: serif. Good for quotations and a more formal tone.
 *
 * A font is loaded only when a project asks for it:
 *
 * ```ts
 * const headlineFont = loadHebrewFont("Rubik");   // at module level
 * <div style={{ fontFamily: headlineFont }}>...</div>
 * ```
 */
const HEBREW_FONTS = {
  Heebo: { file: "Heebo", weight: "100 900" },
  Rubik: { file: "Rubik", weight: "300 900" },
  Assistant: { file: "Assistant", weight: "200 800" },
  "Frank Ruhl Libre": { file: "FrankRuhlLibre", weight: "300 900" },
} as const;

export type HebrewFontName = keyof typeof HEBREW_FONTS;

// The character ranges each file covers, as published with the fonts. They
// let the browser pick the Hebrew file for Hebrew letters and the Latin file
// for everything else under one family name.
const HEBREW_RANGE =
  "U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F";
const LATIN_RANGE =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";

const requested = new Map<HebrewFontName, Promise<unknown>>();

/**
 * Starts loading a Hebrew-capable typeface and returns the CSS `font-family`
 * value to use. Safe to call more than once. The render waits until the
 * font is ready, so text is never captured in a fallback face.
 */
export const loadHebrewFont = (name: HebrewFontName): string => {
  if (!requested.has(name)) {
    const { file, weight } = HEBREW_FONTS[name];
    requested.set(
      name,
      Promise.all([
        loadFont({
          family: name,
          url: staticFile(`fonts/${file}-Variable-Hebrew.woff2`),
          weight,
          unicodeRange: HEBREW_RANGE,
        }),
        loadFont({
          family: name,
          url: staticFile(`fonts/${file}-Variable-Latin.woff2`),
          weight,
          unicodeRange: LATIN_RANGE,
        }),
      ]),
    );
  }

  return `'${name}', Heebo, sans-serif`;
};
