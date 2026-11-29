import type { Caption } from "@remotion/captions";

/**
 * A moment inside a scene that an animation is tied to, usually the instant
 * a particular word is spoken.
 */
export type StoryboardCue = {
  /** Name used in code: `useCueFrame("second-principle")`. */
  readonly id: string;
  /** Time on the narration timeline, in milliseconds. */
  readonly atMs: number;
  /** The spoken word this cue is anchored to, exactly as in the transcript. */
  readonly word?: string;
  /** What happens on screen at this moment. */
  readonly action?: string;
};

export type StoryboardScene = {
  /** Lower-case, hyphen-separated. Matches `<NarrationScene id="...">`. */
  readonly id: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly title: string;
  /** What this part of the narration says and why it matters. */
  readonly summary: string;
  /** The words spoken during the scene, copied from the transcript. */
  readonly narration: string;
  readonly visual: {
    /** For example: diagram, data, metaphor, illustration, kinetic-type. */
    readonly type: string;
    /** The idea of the scene: what is shown, and how it carries the message. */
    readonly concept: string;
    readonly elements?: readonly string[];
  };
  /** Short on-screen copy, if any. Never the full narration. */
  readonly onScreenText?: readonly string[];
  readonly cues?: readonly StoryboardCue[];
};

/**
 * The plan of a narrated video, written by Claude after reading the
 * transcript. Scene timing lives here, as data tied to the audio; the look
 * of each scene lives in code.
 */
export type Storyboard = {
  readonly version: 1;
  readonly source: {
    readonly audio: string;
    readonly sha256: string;
    readonly durationMs: number;
  };
  readonly language: string;
  readonly direction: "rtl" | "ltr";
  readonly title: string;
  readonly audience: string;
  readonly goal: string;
  readonly tone: string;
  readonly visualLanguage: {
    readonly concept: string;
    readonly palette: Readonly<Record<string, string>>;
    readonly typography: string;
    readonly motifs: readonly string[];
    readonly motion: string;
  };
  readonly scenes: readonly StoryboardScene[];
};

/** Everything a narrated composition needs, loaded by `narrationMetadata()`. */
export type NarrationData = {
  /** URL of the uploaded narration file. It is used unchanged. */
  readonly audioSrc: string;
  /** Measured from the audio file itself. */
  readonly durationInSeconds: number;
  /** One entry per spoken word. */
  readonly captions: Caption[];
  readonly storyboard: Storyboard;
  /**
   * Where playback stops, when a recording should not be played to its end
   * (for example because it breaks off in the middle of a sentence). The
   * file itself is never changed; captions after this point are dropped.
   */
  readonly playUntilMs?: number;
};

/** Props every narrated composition has. `null` until the metadata is loaded. */
export type NarrationProps = {
  readonly narration: NarrationData | null;
};

/** One recording of a video that plays several recordings in a row. */
export type NarrationPartData = NarrationData & {
  /** Composition frame at which this recording starts. */
  readonly fromFrame: number;
  /** Frames this recording occupies, including the pause after it. */
  readonly durationInFrames: number;
};

/** Props of a composition loaded by `narrationSeriesMetadata()`. */
export type NarrationSeriesProps = {
  readonly parts: readonly NarrationPartData[] | null;
};
