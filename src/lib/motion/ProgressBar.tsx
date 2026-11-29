import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress } from "../animation/easings";

type ProgressBarProps = {
  /** Final fill level, from 0 to 1. */
  readonly value?: number;
  /** Frames to wait before the bar starts filling. */
  readonly delay?: number;
  /** Length of the fill in frames. Defaults to 1.5 seconds. */
  readonly fillDuration?: number;
  readonly color?: string;
  readonly colorEnd?: string;
  readonly trackColor?: string;
  readonly style?: React.CSSProperties;
};

const ProgressBarInner: React.FC<ProgressBarProps> = ({
  value = 1,
  delay = 0,
  fillDuration,
  color = "#6C8CFF",
  colorEnd = "#27D3C3",
  trackColor = "rgba(255, 255, 255, 0.14)",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amount =
    progress(frame, {
      delay,
      durationInFrames: fillDuration ?? Math.round(1.5 * fps),
      ease: "inOut",
    }) * Math.min(1, Math.max(0, value));

  return (
    <div
      style={{
        width: "100%",
        height: 14,
        borderRadius: 999,
        overflow: "hidden",
        backgroundColor: trackColor,
        ...style,
      }}
    >
      <div
        style={{
          width: `${amount * 100}%`,
          height: "100%",
          borderRadius: 999,
          background: `linear-gradient(90deg, ${color}, ${colorEnd})`,
        }}
      />
    </div>
  );
};

const progressBarSchema = {
  value: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.01,
    default: 1,
    description: "Fill level",
    hiddenFromList: false,
    keyframable: false,
  },
  delay: {
    type: "number",
    min: 0,
    step: 1,
    default: 0,
    description: "Delay (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
  color: {
    type: "color",
    default: "#6C8CFF",
    description: "Fill colour (start)",
    keyframable: false,
  },
  colorEnd: {
    type: "color",
    default: "#27D3C3",
    description: "Fill colour (end)",
    keyframable: false,
  },
  trackColor: {
    type: "color",
    default: "rgba(255, 255, 255, 0.14)",
    description: "Track colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/** Rounded bar that fills to `value`. Size it with `style.width` and `style.height`. */
export const ProgressBar = Interactive.create({
  Component: ProgressBarInner,
  schema: progressBarSchema,
});
