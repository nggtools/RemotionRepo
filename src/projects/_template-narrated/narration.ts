import { narrationMetadata, type NarrationProps } from "../../lib";

/**
 * The narration this video is built on:
 * public/projects/project-template/narration/narration-file.mp3
 *
 * Its transcript, captions and storyboard are in the folder of the same
 * name next to it. `npm run transcribe -- --project project-template`
 * creates the first two; storyboard.json is written by Claude.
 */
export const PROJECT_ID = "project-template";
export const NARRATION_FILE = "narration-file.mp3";

export type ProjectTemplateProps = NarrationProps;

/**
 * Measures the narration and loads its captions and storyboard, so the
 * video is always exactly as long as the audio.
 */
export const loadNarration = narrationMetadata<ProjectTemplateProps>({
  project: PROJECT_ID,
  file: NARRATION_FILE,
});
