import { Audio } from "@remotion/media";
import type React from "react";
import { NarrationContext } from "./context";
import type { NarrationData } from "./types";

type NarratedVideoProps = {
  /** From the composition's props; filled in by `narrationMetadata()`. */
  readonly narration: NarrationData | null;
  readonly volume?: number;
  readonly children: React.ReactNode;
};

/**
 * Root of a narration-driven video. Plays the uploaded narration file
 * unchanged and makes its captions and storyboard available to the scenes,
 * captions and cue hooks placed inside.
 */
export const NarratedVideo: React.FC<NarratedVideoProps> = ({
  narration,
  volume = 1,
  children,
}) => {
  if (!narration) {
    return null;
  }

  return (
    <NarrationContext.Provider value={narration}>
      {children}
      <Audio name="Narration" src={narration.audioSrc} volume={volume} />
    </NarrationContext.Provider>
  );
};
