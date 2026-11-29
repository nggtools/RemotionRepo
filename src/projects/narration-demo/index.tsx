import type React from "react";
import { Composition, Folder } from "remotion";
import { NarrationDemo } from "./Main";
import { loadNarration } from "./narration";

/**
 * Registers this project's video in the three delivery formats.
 * `durationInFrames` is a placeholder: `loadNarration` replaces it with the
 * measured length of the narration. Remove a registration if a format is
 * not needed.
 */
export const NarrationDemoCompositions: React.FC = () => {
  return (
    <Folder name="NarrationDemo">
      <Composition
        id="NarrationDemo-Landscape"
        component={NarrationDemo}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ narration: null }}
      />
      <Composition
        id="NarrationDemo-Portrait"
        component={NarrationDemo}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{ narration: null }}
      />
      <Composition
        id="NarrationDemo-Square"
        component={NarrationDemo}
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
