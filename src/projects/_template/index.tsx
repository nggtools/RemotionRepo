import type React from "react";
import { Composition, Folder } from "remotion";
import { ProjectTemplate } from "./Main";

/**
 * Registers this project's video in the three delivery formats.
 * Keep metadata and default props inline so Remotion Studio can edit them.
 * Remove a registration if a format is not needed.
 */
export const ProjectTemplateCompositions: React.FC = () => {
  return (
    <Folder name="ProjectTemplate">
      <Composition
        id="ProjectTemplate-Landscape"
        component={ProjectTemplate}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ title: "Your headline here." }}
      />
      <Composition
        id="ProjectTemplate-Portrait"
        component={ProjectTemplate}
        durationInFrames={150}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ title: "Your headline here." }}
      />
      <Composition
        id="ProjectTemplate-Square"
        component={ProjectTemplate}
        durationInFrames={150}
        fps={30}
        width={720}
        height={720}
        defaultProps={{ title: "Your headline here." }}
      />
    </Folder>
  );
};
