import type React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  easedTiming,
  fade,
  GradientBackground,
  midnightTheme,
  MusicBed,
  slide,
  TransitionSeries,
  useLayout,
  zoomFade,
} from "../../lib";
import { asset } from "./assets";
import { FormatsScene } from "./scenes/FormatsScene";
import { IntroScene } from "./scenes/IntroScene";
import { OutroScene } from "./scenes/OutroScene";
import { WorkflowScene } from "./scenes/WorkflowScene";
import type { ShowcaseProps } from "./schema";

/**
 * Sample video that exercises the workspace end to end: local fonts, a
 * local audio file, shared components, scene transitions and all three
 * delivery formats.
 *
 * Length: 4 + 5 + 4 + 4 seconds of scenes, less three 0.6-second
 * transitions that overlap neighbouring scenes = 15.2 seconds (456 frames
 * at 30 fps). Update `durationInFrames` in index.tsx when timings change.
 */
export const Showcase: React.FC<ShowcaseProps> = ({
  headline,
  highlight,
  accentColor,
}) => {
  const { fps } = useVideoConfig();
  const { format } = useLayout();

  return (
    <AbsoluteFill style={{ backgroundColor: midnightTheme.background }}>
      <GradientBackground
        name="Background"
        color={midnightTheme.background}
        colorAlt={midnightTheme.backgroundAlt}
        glowA={accentColor}
        glowB={midnightTheme.accentAlt}
      />
      <TransitionSeries>
        <TransitionSeries.Sequence name="Intro" durationInFrames={4 * fps}>
          <IntroScene
            headline={headline}
            highlight={highlight}
            accentColor={accentColor}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={zoomFade()}
          timing={easedTiming({ fps })}
        />
        <TransitionSeries.Sequence name="Workflow" durationInFrames={5 * fps}>
          <WorkflowScene accentColor={accentColor} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({
            direction: format === "portrait" ? "from-bottom" : "from-right",
          })}
          timing={easedTiming({ fps })}
        />
        <TransitionSeries.Sequence name="Formats" durationInFrames={4 * fps}>
          <FormatsScene accentColor={accentColor} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={easedTiming({ fps })}
        />
        <TransitionSeries.Sequence name="Outro" durationInFrames={4 * fps}>
          <OutroScene accentColor={accentColor} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <MusicBed name="Music" src={asset("music-bed.mp3")} volume={0.6} />
    </AbsoluteFill>
  );
};
