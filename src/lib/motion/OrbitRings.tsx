import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress } from "../animation/easings";

type OrbitRingsProps = {
  /** Diameter in pixels. */
  readonly size?: number;
  readonly color?: string;
  readonly colorAlt?: string;
  /** Frames to wait before the rings draw in. */
  readonly delay?: number;
  readonly style?: React.CSSProperties;
};

const RINGS = [
  { radius: 46, dash: 0.72, speed: 14, width: 0.9 },
  { radius: 35, dash: 0.55, speed: -22, width: 1.4 },
  { radius: 24, dash: 0.82, speed: 32, width: 0.9 },
] as const;

const OrbitRingsInner: React.FC<OrbitRingsProps> = ({
  size = 600,
  color = "#6C8CFF",
  colorAlt = "#27D3C3",
  delay = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      style={{ overflow: "visible", ...style }}
    >
      {RINGS.map((ring, index) => {
        const circumference = 2 * Math.PI * ring.radius;
        const drawn = progress(frame, {
          delay: delay + index * 0.12 * fps,
          durationInFrames: 1.4 * fps,
        });
        const arc = circumference * ring.dash * drawn;

        return (
          <circle
            key={ring.radius}
            cx={50}
            cy={50}
            r={ring.radius}
            fill="none"
            stroke={index === 1 ? colorAlt : color}
            strokeWidth={ring.width}
            strokeLinecap="round"
            strokeDasharray={`${arc} ${circumference - arc}`}
            opacity={0.35 + 0.65 * drawn}
            style={{
              transformOrigin: "50px 50px",
              rotate: `${index * 70 + seconds * ring.speed}deg`,
            }}
          />
        );
      })}
      <circle
        cx={50}
        cy={50}
        r={4.5 * progress(frame, { delay, durationInFrames: 0.8 * fps })}
        fill={colorAlt}
      />
    </svg>
  );
};

const orbitRingsSchema = {
  size: {
    type: "number",
    min: 1,
    step: 1,
    default: 600,
    description: "Size",
    hiddenFromList: false,
    keyframable: false,
  },
  color: {
    type: "color",
    default: "#6C8CFF",
    description: "Colour",
    keyframable: false,
  },
  colorAlt: {
    type: "color",
    default: "#27D3C3",
    description: "Second colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/** Decorative rotating arcs. Useful as a quiet accent behind or beside copy. */
export const OrbitRings = Interactive.create({
  Component: OrbitRingsInner,
  schema: orbitRingsSchema,
});
