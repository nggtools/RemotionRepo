import type React from "react";
import { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { msToFrame, SceneContext, useNarration } from "./context";

type NarrationSceneProps = {
  /** The scene's id in storyboard.json. Timing comes from there. */
  readonly id: string;
  /**
   * How the scene meets its neighbours. `fade` cross-fades around the cut;
   * `cut` switches on the exact frame.
   */
  readonly blend?: "fade" | "cut";
  /** Length of the cross-fade. */
  readonly blendSeconds?: number;
  readonly children: React.ReactNode;
};

const SceneFade: React.FC<{
  readonly fadeFrames: number;
  readonly fadeIn: boolean;
  readonly fadeOut: boolean;
  readonly children: React.ReactNode;
}> = ({ fadeFrames, fadeIn, fadeOut, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const entering = fadeIn
    ? interpolate(frame, [0, fadeFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const leaving = fadeOut
    ? interpolate(
        frame,
        [durationInFrames - fadeFrames, durationInFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 1;

  return (
    <AbsoluteFill style={{ opacity: Math.min(entering, leaving) }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Places one scene of the storyboard on the timeline. Start and length are
 * read from storyboard.json, so the scene stays aligned with the narration
 * when timings there are adjusted.
 *
 * Inside the scene, `useCurrentFrame()` starts at zero as usual, and
 * `useCueFrame()` / `useCueProgress()` give the moments of the scene's cues.
 */
export const NarrationScene: React.FC<NarrationSceneProps> = ({
  id,
  blend = "fade",
  blendSeconds = 0.4,
  children,
}) => {
  const { fps, durationInFrames: totalFrames } = useVideoConfig();
  const { storyboard } = useNarration();

  const timing = useMemo(() => {
    const index = storyboard.scenes.findIndex((item) => item.id === id);
    if (index === -1) {
      return null;
    }

    const scene = storyboard.scenes[index];
    const isFirst = index === 0;
    const isLast = index === storyboard.scenes.length - 1;
    const sceneFrom = msToFrame(scene.startMs, fps);
    // The last scene also covers the tail after the final word.
    const sceneEnd = isLast ? totalFrames : msToFrame(scene.endMs, fps);
    const half = blend === "fade" ? Math.round((blendSeconds * fps) / 2) : 0;
    const sequenceFrom = isFirst ? sceneFrom : Math.max(0, sceneFrom - half);
    const sequenceEnd = isLast
      ? sceneEnd
      : Math.min(totalFrames, sceneEnd + half);

    return {
      scene,
      isFirst,
      isLast,
      fadeFrames: half * 2,
      sequenceFrames: Math.max(1, sequenceEnd - sequenceFrom),
      context: {
        scene,
        sequenceFrom,
        sceneFrom,
        sceneFrames: Math.max(1, sceneEnd - sceneFrom),
      },
    };
  }, [storyboard, id, fps, totalFrames, blend, blendSeconds]);

  if (!timing) {
    throw new Error(
      `storyboard.json has no scene "${id}". Scenes: ${storyboard.scenes
        .map((item) => item.id)
        .join(", ")}.`,
    );
  }

  return (
    <Sequence
      name={timing.scene.title || id}
      from={timing.context.sequenceFrom}
      durationInFrames={timing.sequenceFrames}
    >
      <SceneContext.Provider value={timing.context}>
        {blend === "fade" ? (
          <SceneFade
            fadeFrames={timing.fadeFrames}
            fadeIn={!timing.isFirst}
            fadeOut={!timing.isLast}
          >
            {children}
          </SceneFade>
        ) : (
          children
        )}
      </SceneContext.Provider>
    </Sequence>
  );
};
