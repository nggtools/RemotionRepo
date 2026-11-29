import type React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress, useLayout } from "../../lib";
import { Row, Tag, Title } from "./kit";
import { bodyFont, colors } from "./theme";

const STATIONS = [
  "חומרה",
  "מערכת הפעלה",
  "קבצים וקידוד",
  "טרמינל ו-Bash",
  "PATH ונתיבים",
  "מפרשים: R ו-Python",
  "סקריפט ראשון",
] as const;

const OUTRO_SECONDS = 5;

const Card: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px, safeX } = useLayout();
  const enter = progress(frame, { durationInFrames: 0.5 * fps });

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        backgroundColor: colors.canvas,
        opacity: enter,
        padding: `0 ${safeX}px`,
        alignItems: "center",
        justifyContent: "center",
        gap: px(36),
        fontFamily: bodyFont,
        color: colors.ink,
      }}
    >
      <Title size={64}>מהחומרה ועד הקוד הראשון</Title>
      <Row gap={12} wrap justify="center" style={{ maxWidth: px(1100) }}>
        {STATIONS.map((station, index) => {
          const shown = progress(frame, {
            delay: (0.5 + index * 0.18) * fps,
            durationInFrames: 0.4 * fps,
          });
          return (
            <div
              key={station}
              style={{
                opacity: shown,
                translate: `0px ${(1 - shown) * px(18)}px`,
              }}
            >
              <Tag color={colors.os} size={28}>
                {station}
              </Tag>
            </div>
          );
        })}
      </Row>
    </AbsoluteFill>
  );
};

/**
 * Closing card. The last recording breaks off before its end, so the video
 * closes on a silent overview of the stations the lesson passed.
 */
export const Outro: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const frames = OUTRO_SECONDS * fps;
  return (
    <Sequence
      name="Closing card"
      from={Math.max(0, durationInFrames - frames)}
      durationInFrames={frames}
    >
      <Card />
    </Sequence>
  );
};
