import type React from "react";
import { Sequence } from "remotion";
import { NarratedVideo } from "./NarratedVideo";
import type { NarrationPartData } from "./types";

type NarrationPartProps = {
  /** One entry of `parts`, as loaded by `narrationSeriesMetadata()`. */
  readonly part: NarrationPartData | undefined;
  /** Name of the part on the Studio timeline. */
  readonly name?: string;
  readonly volume?: number;
  readonly children: React.ReactNode;
};

/**
 * One recording of a video built on several recordings. It plays the
 * recording at its place on the timeline; inside it, scenes, captions and
 * cue hooks work exactly as inside `<NarratedVideo>`, on the timeline of
 * this recording.
 */
export const NarrationPart: React.FC<NarrationPartProps> = ({
  part,
  name,
  volume,
  children,
}) => {
  if (!part) {
    return null;
  }

  return (
    <Sequence
      name={name ?? part.storyboard.title}
      from={part.fromFrame}
      durationInFrames={part.durationInFrames}
    >
      <NarratedVideo narration={part} volume={volume}>
        {children}
      </NarratedVideo>
    </Sequence>
  );
};
