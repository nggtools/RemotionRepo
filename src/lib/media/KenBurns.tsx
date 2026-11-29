import type React from "react";
import {
  AbsoluteFill,
  Img,
  Interactive,
  type InteractivitySchema,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type KenBurnsProps = {
  /** Image file, e.g. `asset("images/team.jpg")`. */
  readonly src: string;
  /** Scale at the first frame. */
  readonly zoomFrom?: number;
  /** Scale at the last frame. */
  readonly zoomTo?: number;
  /** Horizontal drift across the clip, in percent of the frame width. */
  readonly panX?: number;
  /** Vertical drift across the clip, in percent of the frame height. */
  readonly panY?: number;
  /** Darkens the image so text placed on top stays legible. 0 to 1. */
  readonly dim?: number;
};

const KenBurnsInner: React.FC<KenBurnsProps> = ({
  src,
  zoomFrom = 1.04,
  zoomTo = 1.16,
  panX = 0,
  panY = 0,
  dim = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const amount = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: zoomFrom + (zoomTo - zoomFrom) * amount,
          translate: `${(amount - 0.5) * panX}% ${(amount - 0.5) * panY}%`,
        }}
      />
      {dim > 0 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(0, 0, 0, ${dim})` }} />
      ) : null}
    </>
  );
};

const kenBurnsSchema = {
  src: { type: "asset", assetType: "image", default: "", description: "Image" },
  zoomFrom: {
    type: "number",
    min: 1,
    step: 0.01,
    default: 1.04,
    description: "Zoom at start",
    hiddenFromList: false,
    keyframable: false,
  },
  zoomTo: {
    type: "number",
    min: 1,
    step: 0.01,
    default: 1.16,
    description: "Zoom at end",
    hiddenFromList: false,
    keyframable: false,
  },
  dim: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.01,
    default: 0,
    description: "Dim",
    hiddenFromList: false,
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Full-frame still image with a slow zoom and optional drift. The motion
 * spans the clip's own duration, so set `durationInFrames` on the instance.
 */
export const KenBurns = Interactive.create({
  Component: KenBurnsInner,
  layout: "absolute-fill",
  schema: kenBurnsSchema,
});
