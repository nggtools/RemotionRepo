import type { Caption } from "@remotion/captions";
import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { type CalculateMetadataFunction, staticFile } from "remotion";
import { DEFAULT_FPS } from "../formats";
import type {
  NarrationData,
  NarrationPartData,
  NarrationProps,
  NarrationSeriesProps,
  Storyboard,
} from "./types";

const loadJson = async <T>(
  url: string,
  signal: AbortSignal,
): Promise<T | null> => {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    return null;
  }

  return (await response.json()) as T;
};

const measureAudio = async (src: string): Promise<number> => {
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(src) });
  return input.computeDuration();
};

/** A one-scene plan, used until Claude has written storyboard.json. */
const placeholderStoryboard = (
  durationMs: number,
  audio: string,
): Storyboard => ({
  version: 1,
  source: { audio, sha256: "", durationMs },
  language: "he",
  direction: "rtl",
  title: "Storyboard not written yet",
  audience: "",
  goal: "",
  tone: "",
  visualLanguage: {
    concept: "",
    palette: {},
    typography: "",
    motifs: [],
    motion: "",
  },
  scenes: [
    {
      id: "full",
      startMs: 0,
      endMs: durationMs,
      title: "Full narration",
      summary: "",
      narration: "",
      visual: { type: "placeholder", concept: "" },
    },
  ],
});

/** Measures one recording and loads the files written next to it. */
const loadNarrationData = async (
  project: string,
  file: string,
  abortSignal: AbortSignal,
): Promise<NarrationData> => {
  const folder = `projects/${project}/narration`;
  const stem = file.replace(/\.[^.]+$/, "");
  const audioSrc = staticFile(`${folder}/${file}`);

  const [durationInSeconds, captions, storyboard] = await Promise.all([
    measureAudio(audioSrc),
    loadJson<Caption[]>(
      staticFile(`${folder}/${stem}/captions.json`),
      abortSignal,
    ),
    loadJson<Storyboard>(
      staticFile(`${folder}/${stem}/storyboard.json`),
      abortSignal,
    ),
  ]);

  return {
    audioSrc,
    durationInSeconds,
    captions: captions ?? [],
    storyboard:
      storyboard ??
      placeholderStoryboard(Math.round(durationInSeconds * 1000), file),
  };
};

type NarrationMetadataOptions = {
  /** Project folder name, as in public/projects/<project>/. */
  readonly project: string;
  /** File name of the narration inside the project's narration/ folder. */
  readonly file: string;
  /** Time kept after the last word so the video does not end abruptly. */
  readonly tailSeconds?: number;
};

/**
 * Creates the `calculateMetadata` function of a narrated composition.
 *
 * It measures the narration file itself, so the video is always exactly as
 * long as the audio (plus the tail), and loads the word-level captions and
 * the storyboard that the transcription step and Claude wrote next to it.
 *
 * ```tsx
 * <Composition
 *   id="Talk-Landscape"
 *   component={Talk}
 *   calculateMetadata={narrationMetadata({ project: "talk", file: "talk.mp3" })}
 *   durationInFrames={1}   // replaced by the measured duration
 *   ...
 * />
 * ```
 */
export const narrationMetadata =
  <Props extends NarrationProps>({
    project,
    file,
    tailSeconds = 0.6,
  }: NarrationMetadataOptions): CalculateMetadataFunction<Props> =>
  async ({ props, abortSignal }) => {
    const narration = await loadNarrationData(project, file, abortSignal);
    return {
      fps: DEFAULT_FPS,
      durationInFrames: Math.ceil(
        (narration.durationInSeconds + tailSeconds) * DEFAULT_FPS,
      ),
      props: { ...props, narration },
    };
  };

type NarrationSeriesMetadataOptions = {
  /** Project folder name, as in public/projects/<project>/. */
  readonly project: string;
  /**
   * The recordings, in playing order, inside the project's narration/
   * folder. Give `playUntilMs` to stop a recording before its end.
   */
  readonly files: readonly (
    | string
    | { readonly file: string; readonly playUntilMs?: number }
  )[];
  /** Pause after each recording, before the next one starts. */
  readonly gapSeconds?: number;
  /** Time kept after the last word of the last recording. */
  readonly tailSeconds?: number;
};

/**
 * `calculateMetadata` for a video built on several recordings played one
 * after another. Every recording keeps its own transcript and storyboard;
 * the video is as long as all of them together. Place each recording with
 * `<NarrationPart part={parts[n]}>`.
 */
export const narrationSeriesMetadata =
  <Props extends NarrationSeriesProps>({
    project,
    files,
    gapSeconds = 0.8,
    tailSeconds = 0.6,
  }: NarrationSeriesMetadataOptions): CalculateMetadataFunction<Props> =>
  async ({ props, abortSignal }) => {
    const loaded = await Promise.all(
      files.map(async (entry) => {
        const { file, playUntilMs } =
          typeof entry === "string"
            ? { file: entry, playUntilMs: undefined }
            : entry;
        const narration = await loadNarrationData(project, file, abortSignal);
        if (
          playUntilMs === undefined ||
          playUntilMs >= narration.durationInSeconds * 1000
        ) {
          return narration;
        }

        return {
          ...narration,
          playUntilMs,
          captions: narration.captions.filter(
            (caption) => caption.startMs < playUntilMs,
          ),
        };
      }),
    );

    let fromFrame = 0;
    const parts: NarrationPartData[] = loaded.map((narration, index) => {
      const pause = index === loaded.length - 1 ? tailSeconds : gapSeconds;
      const playedSeconds =
        narration.playUntilMs === undefined
          ? narration.durationInSeconds
          : narration.playUntilMs / 1000;
      const durationInFrames = Math.ceil((playedSeconds + pause) * DEFAULT_FPS);
      const part = { ...narration, fromFrame, durationInFrames };
      fromFrame += durationInFrames;
      return part;
    });

    return {
      fps: DEFAULT_FPS,
      durationInFrames: Math.max(1, fromFrame),
      props: { ...props, parts },
    };
  };
