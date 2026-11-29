import { narrationMetadata, type NarrationProps } from "../../lib";

/**
 * The narration this video is built on:
 * public/projects/cross-domain-limits/narration/cross-domain-limits.mp3
 *
 * Its transcript, captions and storyboard are in the folder of the same
 * name next to it. `npm run transcribe -- --project cross-domain-limits`
 * creates the first two; storyboard.json is written by Claude.
 */
export const PROJECT_ID = "cross-domain-limits";
export const NARRATION_FILE = "cross-domain-limits.mp3";

export type CrossDomainLimitsProps = NarrationProps;

/**
 * Measures the narration and loads its captions and storyboard, so the
 * video is always exactly as long as the audio.
 */
export const loadNarration = narrationMetadata<CrossDomainLimitsProps>({
  project: PROJECT_ID,
  file: NARRATION_FILE,
});
