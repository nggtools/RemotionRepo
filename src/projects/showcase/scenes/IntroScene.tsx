import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  AnimatedTitle,
  FONT_FAMILY,
  Kicker,
  midnightTheme,
  OrbitRings,
  pickByFormat,
  Reveal,
  useLayout,
} from "../../../lib";

type IntroSceneProps = {
  readonly headline: string;
  readonly highlight: string;
  readonly accentColor: string;
};

export const IntroScene: React.FC<IntroSceneProps> = ({
  headline,
  highlight,
  accentColor,
}) => {
  const { fps } = useVideoConfig();
  const { format, px, safeX, safeY, width, height } = useLayout();

  const ringSize = pickByFormat(format, {
    landscape: px(640),
    portrait: px(820),
    square: px(560),
  });
  const ringPosition = pickByFormat<React.CSSProperties>(format, {
    landscape: { right: -ringSize * 0.14, top: (height - ringSize) / 2 },
    portrait: { left: (width - ringSize) / 2, bottom: -ringSize * 0.34 },
    square: { right: -ringSize * 0.3, top: -ringSize * 0.3 },
  });

  return (
    <AbsoluteFill>
      <OrbitRings
        name="Rings"
        size={ringSize}
        delay={0.2 * fps}
        color={accentColor}
        colorAlt={midnightTheme.accentAlt}
        style={{ position: "absolute", ...ringPosition }}
      />
      <AbsoluteFill
        style={{
          padding: `${safeY}px ${safeX}px`,
          justifyContent: "center",
          gap: px(34),
        }}
      >
        <Kicker
          name="Kicker"
          text="Cloud video workspace"
          accentColor={accentColor}
          delay={0.2 * fps}
          style={{ fontSize: px(30), color: midnightTheme.muted }}
        />
        <AnimatedTitle
          name="Headline"
          text={headline}
          highlightWords={[highlight]}
          highlightColor={accentColor}
          delay={0.5 * fps}
          stagger={4}
          style={{
            fontSize: pickByFormat(format, {
              landscape: px(108),
              portrait: px(118),
              square: px(118),
            }),
            color: midnightTheme.text,
            maxWidth: pickByFormat(format, {
              landscape: "64%",
              portrait: "100%",
              square: "100%",
            }),
          }}
        />
        <Reveal name="Tagline" delay={1.5 * fps} distance={px(30)}>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: px(40),
              fontWeight: 500,
              color: midnightTheme.muted,
            }}
          >
            Remotion · React · TypeScript
          </div>
        </Reveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
