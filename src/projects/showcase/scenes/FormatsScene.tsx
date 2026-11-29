import type React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedTitle,
  Counter,
  FONT_FAMILY,
  type FormatName,
  Kicker,
  midnightTheme,
  mix,
  MONO_FONT_FAMILY,
  progress,
  Reveal,
  useLayout,
} from "../../../lib";

type FormatFrameProps = {
  readonly label: string;
  readonly ratio: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly active: boolean;
  readonly delay: number;
  readonly accentColor: string;
};

/** One outlined frame in the row of three; the format being rendered is filled. */
const FormatFrame: React.FC<FormatFrameProps> = ({
  label,
  ratio,
  frameWidth,
  frameHeight,
  active,
  delay,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const amount = progress(frame, { delay, durationInFrames: 0.8 * fps });
  const fill = progress(frame, {
    delay: delay + 0.5 * fps,
    durationInFrames: 0.7 * fps,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: px(20),
        opacity: amount,
        translate: `0px ${(1 - amount) * px(40)}px`,
      }}
    >
      <div
        style={{
          width: frameWidth,
          height: frameHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: px(18),
          outline: `${px(3)}px solid ${active ? accentColor : midnightTheme.border}`,
          backgroundColor: active
            ? `color-mix(in srgb, ${accentColor} ${Math.round(fill * 26)}%, transparent)`
            : midnightTheme.surface,
          scale: mix(0.9, 1, amount),
          fontFamily: MONO_FONT_FAMILY,
          fontSize: px(30),
          fontWeight: 600,
          color: active ? midnightTheme.text : midnightTheme.muted,
        }}
      >
        {ratio}
      </div>
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: px(30),
          fontWeight: 600,
          color: active ? midnightTheme.text : midnightTheme.muted,
        }}
      >
        {label}
      </div>
    </div>
  );
};

const isActive = (current: FormatName, candidate: FormatName) =>
  current === candidate;

type FormatsSceneProps = {
  readonly accentColor: string;
};

export const FormatsScene: React.FC<FormatsSceneProps> = ({ accentColor }) => {
  const { fps, width, height } = useVideoConfig();
  const { format, px, safeX, safeY } = useLayout();
  const unit = px(170);

  return (
    <AbsoluteFill
      style={{
        padding: `${safeY}px ${safeX}px`,
        justifyContent: "center",
        gap: px(60),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: px(24) }}>
        <Kicker
          name="Kicker"
          text="Delivery"
          accentColor={accentColor}
          delay={0.3 * fps}
          style={{ fontSize: px(30), color: midnightTheme.muted }}
        />
        <AnimatedTitle
          name="Title"
          text="One composition. Three formats."
          delay={0.5 * fps}
          style={{ fontSize: px(76), color: midnightTheme.text }}
        />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: format === "landscape" ? "flex-start" : "center",
          gap: px(50),
        }}
      >
        <FormatFrame
          label="Landscape"
          ratio="16:9"
          frameWidth={unit * 1.6}
          frameHeight={unit * 0.9}
          active={isActive(format, "landscape")}
          delay={1 * fps}
          accentColor={accentColor}
        />
        <FormatFrame
          label="Portrait"
          ratio="9:16"
          frameWidth={unit * 0.9}
          frameHeight={unit * 1.6}
          active={isActive(format, "portrait")}
          delay={1.15 * fps}
          accentColor={accentColor}
        />
        <FormatFrame
          label="Square"
          ratio="1:1"
          frameWidth={unit * 1.2}
          frameHeight={unit * 1.2}
          active={isActive(format, "square")}
          delay={1.3 * fps}
          accentColor={accentColor}
        />
      </div>
      <Reveal name="Canvas size" delay={1.7 * fps} distance={px(30)}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: format === "landscape" ? "flex-start" : "center",
            gap: px(16),
            fontFamily: FONT_FAMILY,
            fontSize: px(36),
            fontWeight: 500,
            color: midnightTheme.muted,
          }}
        >
          <span>This canvas</span>
          <Counter
            name="Width"
            endValue={width}
            grouping={false}
            delay={1.7 * fps}
            countDuration={1 * fps}
            style={{ fontSize: px(44), color: midnightTheme.text }}
          />
          <span>×</span>
          <Counter
            name="Height"
            endValue={height}
            grouping={false}
            delay={1.7 * fps}
            countDuration={1 * fps}
            style={{ fontSize: px(44), color: midnightTheme.text }}
          />
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
