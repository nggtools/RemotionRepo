import { Audio } from "@remotion/media";
import type React from "react";

type NarrationProps = {
  /** Voice recording, e.g. `asset("narration/scene-01.mp3")`. */
  readonly src: string;
  /** Frame at which the narration starts. */
  readonly from?: number;
  /** Frames to skip at the start of the recording. */
  readonly trimBefore?: number;
  /** Frames of the recording to play. Omit to play it to the end. */
  readonly durationInFrames?: number;
  readonly volume?: number;
  /** Label shown in the Studio timeline. */
  readonly name?: string;
};

/**
 * A narration or voice-over clip.
 *
 * To dip the music underneath it, pass the same frame range to
 * `<MusicBed duck={[{ from, to }]} />`.
 */
export const Narration: React.FC<NarrationProps> = ({
  src,
  from = 0,
  trimBefore,
  durationInFrames,
  volume = 1,
  name = "Narration",
}) => (
  <Audio
    name={name}
    src={src}
    from={from}
    trimBefore={trimBefore}
    durationInFrames={durationInFrames}
    volume={volume}
  />
);
