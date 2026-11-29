import { Audio } from "@remotion/media";
import type React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { msToFrame, NarrationContext } from "./context";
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
  const { fps } = useVideoConfig();
  if (!narration) {
    return null;
  }

  const audio = (
    <Audio name="Narration" src={narration.audioSrc} volume={volume} />
  );

  return (
    <NarrationContext.Provider value={narration}>
      {children}
      {narration.playUntilMs === undefined ? (
        audio
      ) : (
        <Sequence
          name="Narration (stops early)"
          layout="none"
          durationInFrames={Math.max(1, msToFrame(narration.playUntilMs, fps))}
        >
          {audio}
        </Sequence>
      )}
    </NarrationContext.Provider>
  );
};
