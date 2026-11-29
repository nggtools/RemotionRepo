import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Workspace fonts, loaded from local files in public/fonts so renders never
 * depend on an external font service.
 *
 * - Inter: Latin text.
 * - Heebo: Hebrew glyphs. It follows Inter in the font stack, so Hebrew text
 *   is picked up automatically.
 * - JetBrains Mono: code and numeric labels.
 *
 * Importing this module starts loading the fonts. `loadFont()` holds the
 * render until each font is ready, so text is never captured in a fallback.
 *
 * To add a project font: place the file in public/projects/<project>/fonts/
 * and call `loadFont()` from that project's own fonts module.
 */
export const FONT_FAMILY = "Inter, Heebo, sans-serif";
export const MONO_FONT_FAMILY = "'JetBrains Mono', monospace";

export const fontsReady = Promise.all([
  loadFont({
    family: "Inter",
    url: staticFile("fonts/Inter-Variable-Latin.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: "Heebo",
    url: staticFile("fonts/Heebo-Variable-Hebrew.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: "JetBrains Mono",
    url: staticFile("fonts/JetBrainsMono-Variable-Latin.woff2"),
    weight: "100 800",
  }),
]);
