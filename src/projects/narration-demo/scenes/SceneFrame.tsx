import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Kicker, useLayout, useScene } from "../../../lib";
import { bodyFont, colors } from "../theme";

/**
 * Shared layout of every scene: the scene title at the top, the diagram in
 * the middle, and the lower part of the frame left free for the captions.
 */
export const SceneFrame: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const { fps } = useVideoConfig();
  const { px, safeX, safeY } = useLayout();
  const { scene } = useScene();

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        padding: `${safeY}px ${safeX}px ${safeY + px(150)}px`,
        gap: px(36),
        fontFamily: bodyFont,
        color: colors.text,
      }}
    >
      <Kicker
        name="Scene title"
        text={scene.title}
        accentColor={colors.accent}
        delay={0.25 * fps}
        style={{ fontFamily: bodyFont, fontSize: px(36), color: colors.muted }}
      />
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
