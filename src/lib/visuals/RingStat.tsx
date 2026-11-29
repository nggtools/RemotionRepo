import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";

type RingStatProps = {
  /** The number shown in the centre. */
  readonly value: number;
  /** Value of a full ring. With 100, `value` reads as a percentage. */
  readonly max?: number;
  /** Text after the number, such as "%". */
  readonly unit?: string;
  readonly label?: string;
  /** Diameter in design units. */
  readonly size?: number;
  /** Frames to wait before the ring fills. */
  readonly delay?: number;
  readonly color?: string;
  readonly trackColor?: string;
  readonly textColor?: string;
  readonly mutedColor?: string;
  readonly style?: React.CSSProperties;
};

/** A ring that fills to a share of the whole while the number counts up. */
export const RingStat: React.FC<RingStatProps> = ({
  value,
  max = 100,
  unit = "",
  label,
  size = 320,
  delay = 0,
  color = "#6C8CFF",
  trackColor = "rgba(255, 255, 255, 0.12)",
  textColor = "#F5F7FF",
  mutedColor = "#A3ADCC",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const filled = progress(frame, {
    delay,
    durationInFrames: 1.2 * fps,
    ease: "inOut",
  });
  const share = Math.max(0, Math.min(1, value / max));
  const diameter = px(size);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: px(18),
        fontFamily: FONT_FAMILY,
        ...style,
      }}
    >
      <div style={{ position: "relative", width: diameter, height: diameter }}>
        <svg viewBox="0 0 100 100" width={diameter} height={diameter}>
          <circle
            cx={50}
            cy={50}
            r={44}
            fill="none"
            stroke={trackColor}
            strokeWidth={8}
          />
          <circle
            cx={50}
            cy={50}
            r={44}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - share * filled}
            style={{ transformOrigin: "50px 50px", rotate: "-90deg" }}
          />
        </svg>
        <div
          dir="ltr"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: diameter * 0.26,
            fontWeight: 800,
            color: textColor,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(value * filled).toLocaleString("en-US")}
          {unit}
        </div>
      </div>
      {label ? (
        <div
          style={{
            fontSize: px(32),
            fontWeight: 600,
            color: mutedColor,
            textAlign: "center",
            opacity: filled,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
