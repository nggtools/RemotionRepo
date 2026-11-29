import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  AnimatedTitle,
  Counter,
  FONT_FAMILY,
  midnightTheme,
  ProgressBar,
  Reveal,
  Typewriter,
  useLayout,
} from "../../../lib";

type OutroSceneProps = {
  readonly accentColor: string;
};

export const OutroScene: React.FC<OutroSceneProps> = ({ accentColor }) => {
  const { fps } = useVideoConfig();
  const { format, px, safeX, safeY } = useLayout();
  const centred = format !== "landscape";

  return (
    <AbsoluteFill
      style={{
        padding: `${safeY}px ${safeX}px`,
        justifyContent: "center",
        alignItems: centred ? "center" : "flex-start",
        gap: px(48),
      }}
    >
      <AnimatedTitle
        name="Title"
        text="Ready to render."
        highlightWords={["render"]}
        highlightColor={accentColor}
        delay={0.4 * fps}
        stagger={4}
        style={{
          fontSize: px(118),
          color: midnightTheme.text,
          textAlign: centred ? "center" : "left",
        }}
      />
      <Reveal name="Command" delay={1 * fps} distance={px(30)}>
        <div
          style={{
            padding: `${px(22)}px ${px(30)}px`,
            borderRadius: px(18),
            backgroundColor: "rgba(0, 0, 0, 0.38)",
            outline: `${px(2)}px solid ${midnightTheme.border}`,
          }}
        >
          <Typewriter
            name="Command text"
            text="npm run render -- --comp Showcase"
            delay={1.2 * fps}
            charactersPerSecond={30}
            cursorColor={accentColor}
            style={{ fontSize: px(34), color: midnightTheme.text }}
          />
        </div>
      </Reveal>
      <Reveal
        name="Render progress"
        delay={1.4 * fps}
        distance={px(30)}
        style={{ width: centred ? "100%" : "62%" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: px(28) }}>
          <ProgressBar
            name="Progress bar"
            delay={1.6 * fps}
            fillDuration={1.8 * fps}
            color={accentColor}
            colorEnd={midnightTheme.accentAlt}
            style={{ flex: 1, height: px(16) }}
          />
          <Counter
            name="Percent"
            endValue={100}
            suffix="%"
            delay={1.6 * fps}
            countDuration={1.8 * fps}
            style={{
              minWidth: px(120),
              fontSize: px(44),
              textAlign: "right",
              color: midnightTheme.text,
            }}
          />
        </div>
        <div
          style={{
            marginTop: px(18),
            fontFamily: FONT_FAMILY,
            fontSize: px(30),
            fontWeight: 500,
            color: midnightTheme.muted,
          }}
        >
          GitHub Actions · H.264 MP4
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
