import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { mix, progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";

type CounterProps = {
  /** Value the counter starts at. */
  readonly startValue?: number;
  /** Value the counter ends at. */
  readonly endValue: number;
  /** Frames to wait before counting starts. */
  readonly delay?: number;
  /** Length of the count in frames. Defaults to 1.5 seconds. */
  readonly countDuration?: number;
  readonly decimals?: number;
  /** Adds thousands separators (1,920). Turn off for sizes and years. */
  readonly grouping?: boolean;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly style?: React.CSSProperties;
};

const CounterInner: React.FC<CounterProps> = ({
  startValue = 0,
  endValue,
  delay = 0,
  countDuration,
  decimals = 0,
  grouping = true,
  prefix = "",
  suffix = "",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amount = progress(frame, {
    delay,
    durationInFrames: countDuration ?? Math.round(1.5 * fps),
  });
  const value = mix(startValue, endValue, amount);

  return (
    <span
      style={{
        fontFamily: FONT_FAMILY,
        fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {prefix}
      {value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouping,
      })}
      {suffix}
    </span>
  );
};

const counterSchema = {
  ...Interactive.textSchema,
  startValue: {
    type: "number",
    step: 1,
    default: 0,
    description: "Start value",
    hiddenFromList: false,
    keyframable: false,
  },
  endValue: {
    type: "number",
    step: 1,
    default: 100,
    description: "End value",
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
  prefix: { type: "string", default: "", description: "Prefix" },
  suffix: { type: "string", default: "", description: "Suffix" },
} as const satisfies InteractivitySchema;

/** A number that counts up (or down) to its final value, e.g. a KPI. */
export const Counter = Interactive.create({
  Component: CounterInner,
  schema: counterSchema,
});
