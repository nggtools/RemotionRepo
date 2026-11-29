import type React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  type EaseName,
  Kicker,
  mix,
  progress,
  useCues,
  useLayout,
  useScene,
} from "../../lib";
import { paper } from "./paper";
import { bodyFont, colors, headingFont, squareColors } from "./theme";

export const CHAPTERS = [
  "רקע",
  "מתודולוגיה",
  "תוצאות",
  "ביקורת",
  "סיכום",
] as const;

/**
 * Shared layout of every scene: a chapter strip and the scene title at the
 * top, the diagram in the middle, and the lower part of the frame left
 * free for the captions.
 */
export const SceneFrame: React.FC<{
  /** Index into CHAPTERS, or -1 before the first chapter. */
  readonly chapter: number;
  readonly children: React.ReactNode;
}> = ({ chapter, children }) => {
  const { fps } = useVideoConfig();
  const { px, safeX } = useLayout();
  const { scene } = useScene();

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        padding: `${px(54)}px ${safeX}px ${px(190)}px`,
        gap: px(20),
        fontFamily: bodyFont,
        color: colors.text,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Kicker
          name="Scene title"
          text={scene.title}
          accentColor={chapter === 3 ? colors.critique : colors.central}
          delay={0.2 * fps}
          style={{
            fontFamily: headingFont,
            fontSize: px(34),
            color: colors.text,
          }}
        />
        <div
          style={{ display: "flex", gap: px(10), opacity: chapter < 0 ? 0 : 1 }}
        >
          {CHAPTERS.map((name, index) => (
            <div
              key={name}
              style={{
                padding: `${px(5)}px ${px(14)}px`,
                borderRadius: px(20),
                fontSize: px(20),
                fontWeight: 600,
                color: index === chapter ? colors.background : colors.muted,
                backgroundColor:
                  index === chapter
                    ? index === 3
                      ? colors.critique
                      : colors.central
                    : colors.surface,
                opacity: index <= chapter ? 1 : 0.55,
              }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

type PopProps = {
  /** Cue on which the element appears. */
  readonly cue: string;
  readonly seconds?: number;
  readonly ease?: EaseName;
  /** Direction it arrives from, or `scale` to grow in place. */
  readonly from?: "up" | "down" | "scale" | "none";
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
};

/** Makes its content appear on a storyboard cue. */
export const Pop: React.FC<PopProps> = ({
  cue,
  seconds = 0.5,
  ease = "out",
  from = "up",
  style,
  children,
}) => {
  const { px } = useLayout();
  const amount = useCues().at(cue, { seconds, ease });
  const shift = (1 - amount) * px(26);

  return (
    <div
      style={{
        opacity: Math.min(1, amount * 1.6),
        translate:
          from === "up"
            ? `0px ${shift}px`
            : from === "down"
              ? `0px ${-shift}px`
              : "0px 0px",
        scale: from === "scale" ? mix(0.6, 1, amount) : 1,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A digit held in verbal memory. */
export const Digit: React.FC<{
  readonly value: string | number;
  readonly size?: number;
  readonly shown?: number;
  readonly style?: React.CSSProperties;
}> = ({ value, size = 48, shown = 1, style }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        width: px(size),
        height: px(size),
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: px(size * 0.24),
        backgroundColor: colors.verbal,
        color: colors.background,
        fontFamily: headingFont,
        fontSize: px(size * 0.62),
        fontWeight: 700,
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.5, 1, shown),
        ...style,
      }}
    >
      {value}
    </div>
  );
};

/** A coloured square held in visual memory. */
export const Square: React.FC<{
  readonly index: number;
  readonly size?: number;
  readonly shown?: number;
  readonly color?: string;
  readonly style?: React.CSSProperties;
}> = ({ index, size = 48, shown = 1, color, style }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        width: px(size),
        height: px(size),
        flexShrink: 0,
        borderRadius: px(size * 0.16),
        backgroundColor: color ?? squareColors[index % squareColors.length],
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.5, 1, shown),
        ...style,
      }}
    />
  );
};

/**
 * A memory store drawn as a tank. `level` is how full it is (0 to 1); the
 * items inside are passed as children.
 */
export const Tank: React.FC<{
  readonly label: string;
  readonly color: string;
  readonly level?: number;
  readonly width?: number;
  readonly height?: number;
  readonly shown?: number;
  readonly children?: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({
  label,
  color,
  level = 0,
  width = 300,
  height = 280,
  shown = 1,
  children,
  style,
}) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: px(14),
        opacity: Math.min(1, shown * 1.4),
        translate: `0px ${(1 - shown) * px(30)}px`,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: px(width),
          height: px(height),
          borderRadius: `${px(10)}px ${px(10)}px ${px(30)}px ${px(30)}px`,
          outline: `${px(4)}px solid ${color}`,
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: color,
            opacity: 0.2,
            scale: `1 ${Math.max(0, Math.min(1, level))}`,
            transformOrigin: "center bottom",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: px(16),
            display: "flex",
            flexWrap: "wrap-reverse",
            alignContent: "flex-start",
            justifyContent: "center",
            gap: px(10),
          }}
        >
          {children}
        </div>
      </div>
      <div
        style={{
          fontFamily: headingFont,
          fontSize: px(32),
          fontWeight: 600,
          color,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Central attention: the shared resource. */
export const Core: React.FC<{
  readonly label?: string;
  readonly size?: number;
  readonly shown?: number;
  readonly style?: React.CSSProperties;
}> = ({ label, size = 150, shown = 1, style }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        width: px(size),
        height: px(size),
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        backgroundColor: colors.central,
        color: colors.background,
        fontFamily: headingFont,
        fontSize: px(size * 0.17),
        fontWeight: 700,
        lineHeight: 1.15,
        textAlign: "center",
        padding: px(10),
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.4, 1, shown),
        ...style,
      }}
    >
      {label}
    </div>
  );
};

/** A rounded label. */
export const Tag: React.FC<{
  readonly color?: string;
  readonly solid?: boolean;
  readonly size?: number;
  readonly ltr?: boolean;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({
  color = colors.central,
  solid = false,
  size = 30,
  ltr = false,
  style,
  children,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir={ltr ? "ltr" : undefined}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: px(10),
        padding: `${px(size * 0.3)}px ${px(size * 0.7)}px`,
        borderRadius: px(size),
        fontFamily: headingFont,
        fontSize: px(size),
        fontWeight: 600,
        whiteSpace: "nowrap",
        color: solid ? colors.background : color,
        backgroundColor: solid ? color : "transparent",
        outline: solid ? "none" : `${px(2.5)}px solid ${color}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A diagonal stamp, for verdicts such as "methodological flaw". */
export const Stamp: React.FC<{
  readonly amount: number;
  readonly color?: string;
  readonly size?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ amount, color = colors.critique, size = 44, style, children }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        padding: `${px(8)}px ${px(24)}px`,
        borderRadius: px(12),
        outline: `${px(5)}px solid ${color}`,
        color,
        fontFamily: headingFont,
        fontSize: px(size),
        fontWeight: 800,
        whiteSpace: "nowrap",
        rotate: "-7deg",
        opacity: Math.min(1, amount * 2),
        scale: mix(1.7, 1, amount),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A cross drawn over whatever it covers. */
export const Strike: React.FC<{
  readonly amount: number;
  readonly color?: string;
}> = ({ amount, color = colors.critique }) => (
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      overflow: "visible",
    }}
  >
    <path
      d="M 6 8 L 94 92"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - Math.min(1, amount * 2)}
    />
    <path
      d="M 94 8 L 6 92"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - Math.max(0, amount * 2 - 1)}
    />
  </svg>
);

/** Plain supporting text in the body face. */
export const Note: React.FC<{
  readonly size?: number;
  readonly color?: string;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ size = 30, color = colors.muted, style, children }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        fontFamily: bodyFont,
        fontSize: px(size),
        fontWeight: 500,
        lineHeight: 1.3,
        color,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Progress for items that follow one another from a cue: item 0 starts on
 * the cue, item 1 a step later, and so on.
 */
export const useStagger = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = useCues();
  return (cue: string, index: number, step = 0.12, seconds = 0.4): number =>
    progress(frame, {
      delay: cues.frame(cue) + index * step * fps,
      durationInFrames: seconds * fps,
    });
};

/** Seven arbitrary digits, used wherever a heavy verbal load is shown. */
export const SEVEN_DIGITS = [3, 8, 1, 6, 9, 2, 5] as const;

/** Where a figure on screen comes from in the paper. */
export const Source: React.FC<{
  readonly page: string;
  readonly style?: React.CSSProperties;
}> = ({ page, style }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        fontFamily: bodyFont,
        fontSize: px(18),
        color: colors.muted,
        opacity: 0.85,
        ...style,
      }}
    >
      {paper.citation.split(",")[0]}, p. {page}
    </div>
  );
};
