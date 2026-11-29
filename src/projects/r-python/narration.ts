import { narrationSeriesMetadata, type NarrationSeriesProps } from "../../lib";

/**
 * The three recordings this video is built on, in playing order:
 * public/projects/r-python/narration/r-python-1.wav, -2.wav and -3.wav.
 *
 * Each has its transcript, captions and storyboard in the folder of the
 * same name next to it. `npm run transcribe -- --project r-python` creates
 * the first two; the storyboards are written by Claude.
 */
export const PROJECT_ID = "r-python";

/**
 * The second and third recordings break off in the middle of a sentence.
 * Playback stops in the pause after their last complete sentence; the
 * files themselves are unchanged.
 */
export const NARRATION_FILES = [
  { file: "r-python-1.wav" },
  { file: "r-python-2.wav", playUntilMs: 566930 },
  { file: "r-python-3.wav", playUntilMs: 269370 },
] as const;

export type RPythonProps = NarrationSeriesProps;

/**
 * Measures the recordings and loads their captions and storyboards, so the
 * video is always exactly as long as the three recordings together.
 */
export const loadNarration = narrationSeriesMetadata<RPythonProps>({
  project: PROJECT_ID,
  files: NARRATION_FILES,
  // Room for the closing card after the last recording.
  tailSeconds: 6,
});
