import type React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedCaptions,
  GradientBackground,
  NarratedVideo,
  NarrationScene,
} from "../../lib";
import type { CrossDomainLimitsProps } from "./narration";
import { AlternativeScene } from "./scenes/AlternativeScene";
import { ClosingScene } from "./scenes/ClosingScene";
import { ConditionsScene } from "./scenes/ConditionsScene";
import { CovariationScene } from "./scenes/CovariationScene";
import { CowanScene } from "./scenes/CowanScene";
import { CowansKScene } from "./scenes/CowansKScene";
import { CritiqueIntroScene } from "./scenes/CritiqueIntroScene";
import { DualTaskScene } from "./scenes/DualTaskScene";
import { FlawScene } from "./scenes/FlawScene";
import { GapScene } from "./scenes/GapScene";
import { GoalScene } from "./scenes/GoalScene";
import { MysteryScene } from "./scenes/MysteryScene";
import { ParadigmScene } from "./scenes/ParadigmScene";
import { ResultsScene } from "./scenes/ResultsScene";
import { RoadmapScene } from "./scenes/RoadmapScene";
import { SummaryScene } from "./scenes/SummaryScene";
import { SuppressionScene } from "./scenes/SuppressionScene";
import { WelcomeScene } from "./scenes/WelcomeScene";
import { bodyFont, colors } from "./theme";

/**
 * A review of Morey and Cowan (2004) on cross-domain limits in working
 * memory, built on the narration. Scene timing and cues: storyboard.json
 * next to the recording.
 */
export const CrossDomainLimits: React.FC<CrossDomainLimitsProps> = ({
  narration,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: colors.background }}>
      <GradientBackground
        name="Background"
        color={colors.background}
        colorAlt={colors.backgroundAlt}
        glowA={colors.central}
        glowB={colors.visual}
        speed={0}
      />
      <NarratedVideo narration={narration}>
        <NarrationScene id="welcome">
          <WelcomeScene />
        </NarrationScene>
        <NarrationScene id="goal">
          <GoalScene />
        </NarrationScene>
        <NarrationScene id="mystery">
          <MysteryScene />
        </NarrationScene>
        <NarrationScene id="roadmap">
          <RoadmapScene />
        </NarrationScene>
        <NarrationScene id="paradigm">
          <ParadigmScene />
        </NarrationScene>
        <NarrationScene id="cowan">
          <CowanScene />
        </NarrationScene>
        <NarrationScene id="flaw">
          <FlawScene />
        </NarrationScene>
        <NarrationScene id="dual-task">
          <DualTaskScene />
        </NarrationScene>
        <NarrationScene id="suppression">
          <SuppressionScene />
        </NarrationScene>
        <NarrationScene id="conditions">
          <ConditionsScene />
        </NarrationScene>
        <NarrationScene id="results">
          <ResultsScene />
        </NarrationScene>
        <NarrationScene id="covariation">
          <CovariationScene />
        </NarrationScene>
        <NarrationScene id="critique-intro">
          <CritiqueIntroScene />
        </NarrationScene>
        <NarrationScene id="cowans-k">
          <CowansKScene />
        </NarrationScene>
        <NarrationScene id="gap">
          <GapScene />
        </NarrationScene>
        <NarrationScene id="alternative">
          <AlternativeScene />
        </NarrationScene>
        <NarrationScene id="summary">
          <SummaryScene />
        </NarrationScene>
        <NarrationScene id="closing">
          <ClosingScene />
        </NarrationScene>
        <AnimatedCaptions
          variant="highlight"
          fontFamily={bodyFont}
          fontSize={38}
          activeColor={colors.central}
          maxChars={38}
          maxWords={8}
        />
      </NarratedVideo>
    </AbsoluteFill>
  );
};
