/**
 * Shared production library. Projects import everything from here:
 *
 *   import { AnimatedTitle, useLayout } from "../../lib";
 *
 * The library never imports from src/projects.
 */

// Foundations
export {
  DEFAULT_FPS,
  FORMATS,
  getFormatName,
  type FormatName,
} from "./formats";
export { pickByFormat, useLayout, type Layout } from "./layout";
export {
  midnightTheme,
  paperTheme,
  themes,
  type Theme,
  type ThemeName,
} from "./theme";
export { FONT_FAMILY, MONO_FONT_FAMILY, fontsReady } from "./fonts";
export { loadHebrewFont, type HebrewFontName } from "./hebrewFonts";

// Animation
export {
  EASE,
  mix,
  progress,
  type EaseName,
  type ProgressOptions,
} from "./animation/easings";
export { Reveal, type RevealDirection } from "./animation/Reveal";

// Typography
export { AnimatedTitle } from "./typography/AnimatedTitle";
export { Counter } from "./typography/Counter";
export { Kicker } from "./typography/Kicker";
export { Typewriter } from "./typography/Typewriter";
export {
  directionOf,
  groupBidiRuns,
  isRtlText,
  splitWords,
  wordDirection,
  type BidiRun,
  type TextDirection,
} from "./typography/text";

// Motion graphics
export { GradientBackground } from "./motion/GradientBackground";
export { InfoCard } from "./motion/InfoCard";
export { LowerThird } from "./motion/LowerThird";
export { OrbitRings } from "./motion/OrbitRings";
export { ProgressBar } from "./motion/ProgressBar";

// Transitions
export {
  clockWipe,
  easedTiming,
  fade,
  flip,
  linearTiming,
  slide,
  smoothSpringTiming,
  springTiming,
  TRANSITION_SECONDS,
  transitionFrames,
  TransitionSeries,
  wipe,
  zoomFade,
  type TransitionSpeed,
} from "./transitions";

// Media
export { createProjectAssets, sharedAsset } from "./media/assets";
export { KenBurns } from "./media/KenBurns";
export { MusicBed, type DuckRange } from "./media/MusicBed";
export { Narration } from "./media/Narration";
export { VideoClip } from "./media/VideoClip";

// Narration-driven videos
export {
  msToFrame,
  NarratedVideo,
  narrationMetadata,
  NarrationPart,
  NarrationScene,
  narrationSeriesMetadata,
  OnCue,
  useCueFrame,
  useCueProgress,
  useCueStagger,
  useCues,
  useNarration,
  useNarrationMs,
  useScene,
  type NarrationData,
  type NarrationPartData,
  type NarrationProps,
  type NarrationSeriesProps,
  type Storyboard,
  type StoryboardCue,
  type StoryboardScene,
} from "./narration";

// Captions and kinetic typography
export {
  AnimatedCaptions,
  KineticWords,
  pageAt,
  paginateCaptions,
  wordsBetween,
  type CaptionPage,
  type CaptionVariant,
  type CaptionWord,
  type PageOptions,
} from "./captions";

// Diagrams, data and icons
export {
  BarChart,
  Icon,
  ICON_NAMES,
  RingStat,
  StepFlow,
  type BarDatum,
  type FlowStep,
  type IconName,
} from "./visuals";
