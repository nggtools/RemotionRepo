import type React from "react";
import { Composition, Folder } from "remotion";
import { CrossDomainLimits } from "./Main";
import { loadNarration } from "./narration";

/**
 * Registers this project's video. The scenes are designed for landscape;
 * add portrait or square registrations only after adapting the layouts.
 * `durationInFrames` is a placeholder: `loadNarration` replaces it with the
 * measured length of the narration.
 */
export const CrossDomainLimitsCompositions: React.FC = () => {
  return (
    <Folder name="CrossDomainLimits">
      <Composition
        id="CrossDomainLimits-Landscape"
        component={CrossDomainLimits}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ narration: null }}
      />
    </Folder>
  );
};
