import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { progress } from "../animation/easings";

/**
 * Line icons drawn for this workspace on a 24-unit grid. Each is a set of
 * open or closed strokes, so it can be drawn on screen like a pen line.
 */
const ICON_PATHS = {
  idea: [
    "M9 18h6",
    "M10 21h4",
    "M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z",
  ],
  people: [
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    "M3 20a6 6 0 0 1 12 0",
    "M16 5.2a3 3 0 0 1 0 5.6",
    "M17.5 14.3A6 6 0 0 1 21 20",
  ],
  chart: ["M4 4v16h16", "M8 16v-4", "M12 16V8", "M16 16v-6"],
  growth: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  target: [
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M12 12h.01",
  ],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  arrow: ["M4 12h16", "M14 6l6 6-6 6"],
  layers: ["M12 3l9 5-9 5-9-5 9-5z", "M3 13l9 5 9-5", "M3 17l9 5 9-5"],
  book: [
    "M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2z",
    "M12 6.5v13",
  ],
  globe: [
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
    "M3 12h18",
    "M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z",
  ],
  message: ["M4 5h16v11H9l-5 4V5z"],
  location: [
    "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z",
    "M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  ],
  document: ["M7 3h7l5 5v13H7V3z", "M14 3v5h5", "M10 13h6", "M10 17h6"],
  heart: [
    "M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.2 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  ],
  shield: ["M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3z"],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M16 16l4.5 4.5"],
  star: [
    "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8L12 3.5z",
  ],
  play: ["M8 5v14l11-7L8 5z"],
  mountain: ["M3 19l6-10 4 6 2-3 6 7H3z"],
  network: [
    "M6 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    "M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    "M12 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    "M8 6h8",
    "M7 7.8l4 8.4",
    "M17 7.8l-4 8.4",
  ],
} as const;

export type IconName = keyof typeof ICON_PATHS;

export const ICON_NAMES = Object.keys(ICON_PATHS) as IconName[];

type IconProps = {
  readonly icon: IconName;
  /** Width and height in pixels. */
  readonly size?: number;
  readonly color?: string;
  readonly strokeWidth?: number;
  /**
   * Frames to wait before the icon draws itself. Omit `draw` to show the
   * icon complete from the first frame.
   */
  readonly delay?: number;
  /** Draw the strokes on screen instead of showing them at once. */
  readonly draw?: boolean;
  readonly style?: React.CSSProperties;
};

/** A line icon that can draw itself, stroke by stroke. */
export const Icon: React.FC<IconProps> = ({
  icon,
  size = 96,
  color = "currentColor",
  strokeWidth = 1.75,
  delay = 0,
  draw = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const paths = ICON_PATHS[icon];

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ overflow: "visible", flexShrink: 0, ...style }}
    >
      {paths.map((d, index) => {
        const drawn = draw
          ? progress(frame, {
              delay: delay + index * 0.12 * fps,
              durationInFrames: 0.7 * fps,
              ease: "inOut",
            })
          : 1;
        return (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - drawn}
            opacity={drawn > 0 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
};
