import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  AnimatedTitle,
  GradientBackground,
  Kicker,
  LowerThird,
  midnightTheme,
  useLayout,
} from "../../lib";

export type ProjectTemplateProps = {
  readonly title: string;
};

/**
 * Starting point for a new video. Replace the content of this component,
 * or split it into scene files under ./scenes/ as the video grows.
 *
 * Media for this project belongs in public/projects/project-template/ and
 * is referenced through `asset()` from ./assets, for example:
 *
 *   <MusicBed src={asset("music/theme.mp3")} />
 *   <VideoClip src={asset("footage/interview.mp4")} />
 *   <KenBurns src={asset("images/cover.jpg")} durationInFrames={4 * fps} />
 */
export const ProjectTemplate: React.FC<ProjectTemplateProps> = ({ title }) => {
  const { fps } = useVideoConfig();
  const { px, safeX, safeY } = useLayout();

  return (
    <AbsoluteFill style={{ backgroundColor: midnightTheme.background }}>
      <GradientBackground name="Background" />
      <AbsoluteFill
        style={{
          padding: `${safeY}px ${safeX}px`,
          justifyContent: "center",
          gap: px(34),
        }}
      >
        <Kicker
          name="Kicker"
          text="New project"
          delay={0.2 * fps}
          style={{ fontSize: px(30), color: midnightTheme.muted }}
        />
        <AnimatedTitle
          name="Title"
          text={title}
          delay={0.5 * fps}
          style={{ fontSize: px(110), color: midnightTheme.text }}
        />
      </AbsoluteFill>
      <LowerThird
        name="Lower third"
        from={1.5 * fps}
        durationInFrames={3 * fps}
        title="ProjectTemplate"
        subtitle="Edit src/projects/project-template/Main.tsx"
      />
    </AbsoluteFill>
  );
};
