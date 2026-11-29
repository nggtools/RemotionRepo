import { Video } from "@remotion/media";
import type React from "react";
import { AbsoluteFill } from "remotion";

type VideoClipProps = {
  /** Video file, e.g. `asset("footage/interview.mp4")`. */
  readonly src: string;
  /** Frame at which the clip starts in the timeline. */
  readonly from?: number;
  /** Frames to skip at the start of the footage. */
  readonly trimBefore?: number;
  /** Frames of footage to play. Omit to play it to the end. */
  readonly durationInFrames?: number;
  /** `cover` fills the frame and crops; `contain` shows the whole picture. */
  readonly fit?: "cover" | "contain";
  readonly volume?: number;
  readonly muted?: boolean;
  readonly playbackRate?: number;
  readonly loop?: boolean;
  /** Darkens the footage so text placed on top stays legible. 0 to 1. */
  readonly dim?: number;
  /** Label shown in the Studio timeline. */
  readonly name?: string;
};

/**
 * Full-frame footage that adapts to landscape, portrait and square canvases.
 * Timing props go straight to `<Video>`, so the clip can be moved and
 * trimmed in the Studio timeline.
 */
export const VideoClip: React.FC<VideoClipProps> = ({
  src,
  from,
  trimBefore,
  durationInFrames,
  fit = "cover",
  volume = 1,
  muted = false,
  playbackRate = 1,
  loop = false,
  dim = 0,
  name = "Video",
}) => (
  <>
    <Video
      name={name}
      src={src}
      from={from}
      trimBefore={trimBefore}
      durationInFrames={durationInFrames}
      objectFit={fit}
      volume={volume}
      muted={muted}
      playbackRate={playbackRate}
      loop={loop}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
    {dim > 0 ? (
      <AbsoluteFill
        from={from}
        durationInFrames={durationInFrames}
        style={{ backgroundColor: `rgba(0, 0, 0, ${dim})` }}
      />
    ) : null}
  </>
);
