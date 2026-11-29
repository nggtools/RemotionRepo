import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { mix, progress } from "./easings";

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

type RevealProps = {
  readonly children?: React.ReactNode;
  /** Frames to wait before the entrance starts. */
  readonly delay?: number;
  /** Length of the entrance in frames. Defaults to 0.7 seconds. */
  readonly enterDuration?: number;
  /** Direction the content travels in. `none` fades in place. */
  readonly direction?: RevealDirection;
  /** Travel distance in pixels. */
  readonly distance?: number;
  /** Starting scale. 1 disables scaling. */
  readonly scaleFrom?: number;
  readonly style?: React.CSSProperties;
};

const offsetFor = (direction: RevealDirection, amount: number): string => {
  switch (direction) {
    case "up":
      return `0px ${amount}px`;
    case "down":
      return `0px ${-amount}px`;
    case "left":
      return `${amount}px 0px`;
    case "right":
      return `${-amount}px 0px`;
    default:
      return "0px 0px";
  }
};

const RevealInner: React.FC<RevealProps> = ({
  children,
  delay = 0,
  enterDuration,
  direction = "up",
  distance = 48,
  scaleFrom = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amount = progress(frame, {
    delay,
    durationInFrames: enterDuration ?? Math.round(0.7 * fps),
  });

  return (
    <div
      style={{
        opacity: amount,
        translate: offsetFor(direction, (1 - amount) * distance),
        scale: mix(scaleFrom, 1, amount),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const revealSchema = {
  delay: {
    type: "number",
    min: 0,
    step: 1,
    default: 0,
    description: "Delay (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
  distance: {
    type: "number",
    min: 0,
    step: 1,
    default: 48,
    description: "Travel distance",
    hiddenFromList: false,
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Fades and slides its children into place. The general-purpose entrance
 * for any block of content.
 *
 * ```tsx
 * <Reveal name="Summary" delay={0.5 * fps} direction="up">
 *   <p>Any content</p>
 * </Reveal>
 * ```
 */
export const Reveal = Interactive.create({
  Component: RevealInner,
  schema: revealSchema,
});
