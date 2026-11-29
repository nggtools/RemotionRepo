import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type EaseName, mix, progress } from "../animation/easings";
import { useLayout } from "../layout";
import { useCues } from "./hooks";

type OnCueProps = {
  /** Storyboard cue on which the content appears. */
  readonly cue: string;
  /** Optional cue on which it leaves again. */
  readonly until?: string;
  readonly seconds?: number;
  readonly ease?: EaseName;
  /** Where it arrives from, `scale` to grow in place, `none` to fade only. */
  readonly from?: "up" | "down" | "scale" | "none";
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
};

/**
 * Makes its content appear on a storyboard cue, and optionally leave on a
 * later one. Use inside `<NarrationScene>`.
 */
export const OnCue: React.FC<OnCueProps> = ({
  cue,
  until,
  seconds = 0.5,
  ease = "out",
  from = "up",
  style,
  children,
}) => {
  const { px } = useLayout();
  const cues = useCues();
  const arrived = cues.at(cue, { seconds, ease });
  const left = until ? cues.at(until, { seconds: 0.3, ease: "in" }) : 0;
  const shift = (1 - arrived) * px(26);

  return (
    <div
      style={{
        opacity: Math.min(1, arrived * 1.6) * (1 - left),
        translate:
          from === "up"
            ? `0px ${shift}px`
            : from === "down"
              ? `0px ${-shift}px`
              : "0px 0px",
        scale: from === "scale" ? mix(0.6, 1, arrived) : 1,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Progress values for a group that follows one cue: item `index` starts
 * `step` seconds after the item before it.
 */
export const useCueStagger = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = useCues();
  return (cue: string, index: number, step = 0.12, seconds = 0.4): number =>
    progress(frame, {
      delay: cues.frame(cue) + index * step * fps,
      durationInFrames: seconds * fps,
    });
};
