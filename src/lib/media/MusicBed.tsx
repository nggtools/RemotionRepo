import { Audio } from "@remotion/media";
import type React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type DuckRange = {
  /** Frame at which the music starts to dip, e.g. where narration begins. */
  readonly from: number;
  /** Frame at which the music returns to full level. */
  readonly to: number;
};

type MusicBedProps = {
  /** Audio file, e.g. `asset("music/theme.mp3")`. */
  readonly src: string;
  /** Level between 0 and 1 when nothing is speaking. */
  readonly volume?: number;
  /** Level while a duck range is active. */
  readonly duckedVolume?: number;
  /** Ranges, in frames, during which the music dips under narration. */
  readonly duck?: readonly DuckRange[];
  readonly fadeInSeconds?: number;
  readonly fadeOutSeconds?: number;
  /** Repeats the track when it is shorter than the video. */
  readonly loop?: boolean;
  /** Label shown in the Studio timeline. */
  readonly name?: string;
};

/**
 * Background music that fades in at the start of the composition, fades
 * out at the end, and can dip under narration.
 *
 * Place it at the top level of a composition so the fades line up with the
 * whole video.
 */
export const MusicBed: React.FC<MusicBedProps> = ({
  src,
  volume = 0.5,
  duckedVolume = 0.15,
  duck = [],
  fadeInSeconds = 1,
  fadeOutSeconds = 1.5,
  loop = true,
  name = "Music",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ramp = Math.round(0.35 * fps);

  const fadeIn = interpolate(frame, [0, fadeInSeconds * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeOutSeconds * fps, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // 0 = full level, 1 = fully ducked. Overlapping ranges take the deepest dip.
  const ducking = duck.reduce((deepest, range) => {
    const dip = interpolate(
      frame,
      [range.from - ramp, range.from, range.to, range.to + ramp],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return Math.max(deepest, dip);
  }, 0);

  const level = volume + (duckedVolume - volume) * ducking;

  return (
    <Audio
      name={name}
      src={src}
      loop={loop}
      volume={Math.max(0, level * fadeIn * fadeOut)}
    />
  );
};
