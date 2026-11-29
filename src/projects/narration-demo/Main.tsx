import type React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedCaptions,
  GradientBackground,
  NarratedVideo,
  NarrationScene,
} from "../../lib";
import type { NarrationDemoProps } from "./narration";
import { ArrivalScene } from "./scenes/ArrivalScene";
import { FindingsScene } from "./scenes/FindingsScene";
import { IslandsScene } from "./scenes/IslandsScene";
import { NeedsScene } from "./scenes/NeedsScene";
import { bodyFont, colors } from "./theme";

/**
 * Reference example of a narration-driven video. The recording is four
 * unrelated Hebrew sentences from the FLEURS data set, so each scene stands
 * on its own; what it demonstrates is the method: one diagram per idea,
 * built up on the words that name its parts.
 *
 * Scene timing and cues: storyboard.json next to the recording.
 */
export const NarrationDemo: React.FC<NarrationDemoProps> = ({ narration }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: colors.background }}>
      <GradientBackground
        name="Background"
        color={colors.background}
        colorAlt={colors.backgroundAlt}
        glowA={colors.accent}
        glowB={colors.accentAlt}
        speed={0}
      />
      <NarratedVideo narration={narration}>
        <NarrationScene id="findings">
          <FindingsScene />
        </NarrationScene>
        <NarrationScene id="islands">
          <IslandsScene />
        </NarrationScene>
        <NarrationScene id="arrival">
          <ArrivalScene />
        </NarrationScene>
        <NarrationScene id="needs">
          <NeedsScene />
        </NarrationScene>
        <AnimatedCaptions
          variant="highlight"
          fontFamily={bodyFont}
          fontSize={46}
          activeColor={colors.highlight}
        />
      </NarratedVideo>
    </AbsoluteFill>
  );
};
