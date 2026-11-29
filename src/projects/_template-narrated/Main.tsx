import type React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedCaptions,
  GradientBackground,
  midnightTheme,
  NarratedVideo,
  NarrationScene,
} from "../../lib";
import type { ProjectTemplateProps } from "./narration";
import { PlaceholderScene } from "./scenes/PlaceholderScene";

/**
 * A narration-driven video. The narration plays unchanged; every scene is
 * placed on the timeline by its id in storyboard.json.
 *
 * To build the video: write storyboard.json, create one component per scene
 * in ./scenes/, and list them below, one <NarrationScene> per storyboard
 * scene. `npm run storyboard -- --project project-template` checks that the
 * two match.
 */
export const ProjectTemplate: React.FC<ProjectTemplateProps> = ({
  narration,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: midnightTheme.background }}>
      <GradientBackground name="Background" speed={0} />
      <NarratedVideo narration={narration}>
        <NarrationScene id="full">
          <PlaceholderScene />
        </NarrationScene>
        <AnimatedCaptions />
      </NarratedVideo>
    </AbsoluteFill>
  );
};
