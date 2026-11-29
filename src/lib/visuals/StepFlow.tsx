import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { mix, progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { directionOf, type TextDirection } from "../typography/text";
import { Icon, type IconName } from "./Icon";

export type FlowStep = {
  readonly title: string;
  readonly body?: string;
  readonly icon?: IconName;
  /** Frame at which this step appears, usually from `useCueFrame()`. */
  readonly delay: number;
};

type StepFlowProps = {
  readonly steps: readonly FlowStep[];
  /** `row` places steps side by side; `column` stacks them. */
  readonly orientation?: "row" | "column";
  /** Enlarges or reduces the whole diagram. 1 is the standard size. */
  readonly size?: number;
  readonly accentColor?: string;
  readonly textColor?: string;
  readonly mutedColor?: string;
  readonly lineColor?: string;
  /** Reading order. Defaults to the direction of the step titles. */
  readonly direction?: TextDirection;
  readonly style?: React.CSSProperties;
};

/**
 * A process shown as connected steps. Each step appears at its own moment,
 * so the diagram can build up as the narration names each stage, and the
 * connector to a step is drawn just before it arrives. A right-to-left flow
 * starts on the right.
 */
export const StepFlow: React.FC<StepFlowProps> = ({
  steps,
  orientation = "row",
  size = 1,
  accentColor = "#6C8CFF",
  textColor = "#F5F7FF",
  mutedColor = "#A3ADCC",
  lineColor = "rgba(255, 255, 255, 0.28)",
  direction,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const dir =
    direction ?? directionOf(steps.map((step) => step.title).join(" "));
  const row = orientation === "row";
  const unit = (value: number) => px(value * size);
  const node = unit(112);
  const columnGap = unit(48);

  return (
    <div
      dir={dir}
      style={{
        display: "flex",
        flexDirection: row ? "row" : "column",
        alignItems: row ? "flex-start" : "stretch",
        gap: row ? 0 : columnGap,
        fontFamily: FONT_FAMILY,
        ...style,
      }}
    >
      {steps.map((step, index) => {
        const arrived = progress(frame, {
          delay: step.delay,
          durationInFrames: 0.7 * fps,
        });
        const linked = progress(frame, {
          delay: step.delay - 0.35 * fps,
          durationInFrames: 0.5 * fps,
          ease: "inOut",
        });

        return (
          <div
            key={step.title}
            style={{
              flex: row ? 1 : undefined,
              display: "flex",
              flexDirection: row ? "column" : "row",
              alignItems: "center",
              gap: unit(row ? 22 : 30),
              position: "relative",
            }}
          >
            {index > 0 ? (
              <div
                style={
                  row
                    ? {
                        position: "absolute",
                        top: node / 2 - unit(2),
                        insetInlineEnd: "50%",
                        width: "100%",
                        height: unit(4),
                        backgroundColor: lineColor,
                        scale: `${linked} 1`,
                        transformOrigin:
                          dir === "rtl" ? "right center" : "left center",
                      }
                    : {
                        position: "absolute",
                        insetInlineStart: node / 2 - unit(2),
                        bottom: "100%",
                        width: unit(4),
                        height: columnGap,
                        backgroundColor: lineColor,
                        scale: `1 ${linked}`,
                        transformOrigin: "center top",
                      }
                }
              />
            ) : null}
            <div
              style={{
                position: "relative",
                width: node,
                height: node,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                backgroundColor: accentColor,
                color: "#070B1A",
                fontSize: unit(46),
                fontWeight: 800,
                opacity: arrived,
                scale: mix(0.6, 1, arrived),
              }}
            >
              {step.icon ? (
                <Icon
                  icon={step.icon}
                  size={unit(60)}
                  strokeWidth={2}
                  draw
                  delay={step.delay + 0.15 * fps}
                />
              ) : (
                <span dir="ltr">{index + 1}</span>
              )}
            </div>
            <div
              style={{
                textAlign: row ? "center" : "start",
                padding: row ? `0 ${unit(14)}px` : 0,
                opacity: arrived,
                translate: `0px ${(1 - arrived) * unit(24)}px`,
              }}
            >
              <div
                style={{
                  fontSize: unit(42),
                  fontWeight: 700,
                  lineHeight: 1.2,
                  color: textColor,
                }}
              >
                {step.title}
              </div>
              {step.body ? (
                <div
                  style={{
                    marginTop: unit(8),
                    fontSize: unit(30),
                    lineHeight: 1.35,
                    color: mutedColor,
                  }}
                >
                  {step.body}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
