import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  AnimatedTitle,
  InfoCard,
  Kicker,
  midnightTheme,
  useLayout,
} from "../../../lib";

type WorkflowSceneProps = {
  readonly accentColor: string;
};

export const WorkflowScene: React.FC<WorkflowSceneProps> = ({
  accentColor,
}) => {
  const { fps } = useVideoConfig();
  const { format, px, safeX, safeY } = useLayout();
  const stacked = format !== "landscape";

  return (
    <AbsoluteFill
      style={{
        padding: `${safeY}px ${safeX}px`,
        justifyContent: "center",
        gap: px(56),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: px(24) }}>
        <Kicker
          name="Kicker"
          text="Workflow"
          accentColor={accentColor}
          delay={0.3 * fps}
          style={{ fontSize: px(30), color: midnightTheme.muted }}
        />
        <AnimatedTitle
          name="Title"
          text="Three steps. One repository."
          delay={0.5 * fps}
          style={{ fontSize: px(76), color: midnightTheme.text }}
        />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: stacked ? "column" : "row",
          alignItems: "stretch",
          gap: px(28),
        }}
      >
        <InfoCard
          name="Preview card"
          label="01"
          title="Preview"
          body="Remotion Studio in GitHub Codespaces"
          horizontal={stacked}
          delay={1.1 * fps}
          accentColor={accentColor}
          style={{ flex: 1 }}
        />
        <InfoCard
          name="Edit card"
          label="02"
          title="Edit"
          body="Claude Code sessions on a branch"
          horizontal={stacked}
          delay={1.3 * fps}
          accentColor={accentColor}
          style={{ flex: 1 }}
        />
        <InfoCard
          name="Render card"
          label="03"
          title="Render"
          body="GitHub Actions to H.264 MP4"
          horizontal={stacked}
          delay={1.5 * fps}
          accentColor={accentColor}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};
