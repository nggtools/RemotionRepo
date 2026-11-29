import type React from "react";
import { Composition, Folder } from "remotion";
import { ProjectTemplate } from "./Main";
import { loadNarration } from "./narration";

/**
 * Registers this project's video in the three delivery formats.
 * `durationInFrames` is a placeholder: `loadNarration` replaces it with the
 * measured length of the narration. Remove a registration if a format is
 * not needed.
 */
export const ProjectTemplateCompositions: React.FC = () => {
  return (
    <Folder name="ProjectTemplate">
      <Composition
        id="ProjectTemplate-Landscape"
        component={ProjectTemplate}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ narration: null }}
      />
      <Composition
        id="ProjectTemplate-Portrait"
        component={ProjectTemplate}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ narration: null }}
      />
      <Composition
        id="ProjectTemplate-Square"
        component={ProjectTemplate}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={720}
        height={720}
        defaultProps={{ narration: null }}
      />
    </Folder>
  );
};
