import type React from "react";
import { Composition, Folder } from "remotion";
import { RPython } from "./Main";
import { loadNarration } from "./narration";

/**
 * Registers the video in landscape. `durationInFrames` is a placeholder:
 * `loadNarration` replaces it with the measured length of the recordings.
 */
export const RPythonCompositions: React.FC = () => {
  return (
    <Folder name="RPython">
      <Composition
        id="RPython-Landscape"
        component={RPython}
        calculateMetadata={loadNarration}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{ parts: null }}
      />
    </Folder>
  );
};
