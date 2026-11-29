import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { directionOf, type TextDirection } from "../typography/text";

export type BarDatum = {
  readonly label: string;
  readonly value: number;
  /** Overrides the chart colour for this bar, for example to single one out. */
  readonly color?: string;
  /** Frame at which this bar grows. Defaults to `delay` plus the stagger. */
  readonly delay?: number;
};

type BarChartProps = {
  readonly data: readonly BarDatum[];
  /** Value at the top of the scale. Defaults to the largest value. */
  readonly max?: number;
  /** Frames to wait before the first bar grows. */
  readonly delay?: number;
  /** Frames between bars. */
  readonly stagger?: number;
  readonly color?: string;
  readonly textColor?: string;
  readonly mutedColor?: string;
  readonly trackColor?: string;
  /** Text after each value, such as "%". */
  readonly unit?: string;
  /** Height of the plot area, in design units. */
  readonly height?: number;
  /** Reading order of the bars. Defaults to the direction of the labels. */
  readonly direction?: TextDirection;
  readonly style?: React.CSSProperties;
};

/**
 * Vertical bar chart whose bars grow in turn. Bars are plain boxes scaled
 * from the baseline, which is cheap to render. In a right-to-left chart the
 * first bar is on the right.
 */
export const BarChart: React.FC<BarChartProps> = ({
  data,
  max,
  delay = 0,
  stagger = 5,
  color = "#6C8CFF",
  textColor = "#F5F7FF",
  mutedColor = "#A3ADCC",
  trackColor = "rgba(255, 255, 255, 0.08)",
  unit = "",
  height = 360,
  direction,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const top = max ?? Math.max(...data.map((item) => item.value), 1);
  const dir =
    direction ?? directionOf(data.map((item) => item.label).join(" "));

  return (
    <div
      dir={dir}
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: px(28),
        fontFamily: FONT_FAMILY,
        ...style,
      }}
    >
      {data.map((item, index) => {
        const grown = progress(frame, {
          delay: item.delay ?? delay + index * stagger,
          durationInFrames: 0.9 * fps,
        });
        const share = Math.max(0, Math.min(1, item.value / top));

        return (
          <div
            key={item.label}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: px(14),
            }}
          >
            <div
              style={{
                fontSize: px(40),
                fontWeight: 700,
                color: textColor,
                fontVariantNumeric: "tabular-nums",
                opacity: grown,
              }}
            >
              <span dir="ltr">
                {Math.round(item.value * grown).toLocaleString("en-US")}
                {unit}
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: px(height),
                display: "flex",
                alignItems: "flex-end",
                borderRadius: px(16),
                backgroundColor: trackColor,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${share * 100}%`,
                  borderRadius: px(16),
                  backgroundColor: item.color ?? color,
                  scale: `1 ${grown}`,
                  transformOrigin: "center bottom",
                }}
              />
            </div>
            <div
              style={{
                fontSize: px(30),
                fontWeight: 600,
                color: mutedColor,
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
