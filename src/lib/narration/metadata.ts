import type { Caption } from "@remotion/captions";
import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { type CalculateMetadataFunction, staticFile } from "remotion";
import { DEFAULT_FPS } from "../formats";
import type { NarrationProps, Storyboard } from "./types";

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

    const durationMs = Math.round(durationInSeconds * 1000);
    return {
      fps: DEFAULT_FPS,
      durationInFrames: Math.ceil(
        (durationInSeconds + tailSeconds) * DEFAULT_FPS,
      ),
      props: {
        ...props,
        narration: {
          audioSrc,
          durationInSeconds,
          captions: captions ?? [],
          storyboard: storyboard ?? placeholderStoryboard(durationMs, file),
        },
      },
    };
  };
