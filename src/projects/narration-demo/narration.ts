import { narrationMetadata, type NarrationProps } from "../../lib";

/**
 * The narration this video is built on:
 * public/projects/narration-demo/narration/fleurs-hebrew-sample.mp3
 *
 * Its transcript, captions and storyboard are in the folder of the same
 * name next to it. `npm run transcribe -- --project narration-demo`
 * creates the first two; storyboard.json is written by Claude.
 */
export const PROJECT_ID = "narration-demo";
export const NARRATION_FILE = "fleurs-hebrew-sample.mp3";

export type NarrationDemoProps = NarrationProps;

/**
 * Measures the narration and loads its captions and storyboard, so the
 * video is always exactly as long as the audio.
 */
export const loadNarration = narrationMetadata<NarrationDemoProps>({
  project: PROJECT_ID,
  file: NARRATION_FILE,
});
