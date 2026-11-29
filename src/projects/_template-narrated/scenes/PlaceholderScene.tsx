import type React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_FAMILY,
  Icon,
  midnightTheme,
  useLayout,
  useScene,
} from "../../../lib";

/**
 * Shown until the storyboard and the real scenes exist. Replace this file
 * with one component per storyboard scene; see CLAUDE.md, "Narrated videos".
 */
export const PlaceholderScene: React.FC = () => {
  const { px, safeX, safeY } = useLayout();
  const { scene, progress } = useScene();

  return (
    <AbsoluteFill
      style={{
        padding: `${safeY}px ${safeX}px`,
        alignItems: "center",
        justifyContent: "center",
        gap: px(36),
        fontFamily: FONT_FAMILY,
        color: midnightTheme.text,
        textAlign: "center",
      }}
    >
      <Icon icon="play" size={px(120)} color={midnightTheme.accent} draw />
      <div style={{ fontSize: px(64), fontWeight: 700 }}>{scene.title}</div>
      <div
        style={{
          width: "60%",
          height: px(10),
          borderRadius: px(5),
          backgroundColor: midnightTheme.surface,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: midnightTheme.accent,
            scale: `${progress} 1`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
