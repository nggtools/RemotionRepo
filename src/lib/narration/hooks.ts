import { useContext } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type EaseName, progress } from "../animation/easings";
import { msToFrame, SceneContext, type SceneTiming } from "./context";

/**
 * The current position on the narration timeline, in milliseconds. Correct
 * both at the top level of the composition and inside a `<NarrationScene>`,
 * where `useCurrentFrame()` restarts from zero.
 */
export const useNarrationMs = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = useContext(SceneContext);
  return (((timing?.sequenceFrom ?? 0) + frame) / fps) * 1000;
};

const useSceneTiming = (): SceneTiming => {
  const timing = useContext(SceneContext);
  if (!timing) {
    throw new Error("This hook must be used inside <NarrationScene>.");
  }

  return timing;
};

/**
 * Timing of the scene a component is part of.
 *
 * `frame` counts from the moment the scene's narration starts, so it is
 * slightly negative while the scene is still fading in.
 */
export const useScene = () => {
  const current = useCurrentFrame();
  const timing = useSceneTiming();
  const frame = current - (timing.sceneFrom - timing.sequenceFrom);
  return {
    scene: timing.scene,
    frame,
    durationInFrames: timing.sceneFrames,
    /** 0 at the first word of the scene, 1 at its end. */
    progress: Math.min(1, Math.max(0, frame / Math.max(1, timing.sceneFrames))),
  };
};

/**
 * The frame, in the scene's own frame count, at which a storyboard cue
 * happens. Pass it as the `delay` of a library component so the component
 * starts exactly on the spoken word:
 *
 * ```tsx
 * <InfoCard delay={useCueFrame("second-principle")} title="..." />
 * ```
 */
export const useCueFrame = (cueId: string): number => {
  const { fps } = useVideoConfig();
  const timing = useSceneTiming();
  const cue = timing.scene.cues?.find((item) => item.id === cueId);
  if (!cue) {
    throw new Error(
      `Scene "${timing.scene.id}" has no cue "${cueId}" in storyboard.json. ` +
        `Available: ${(timing.scene.cues ?? []).map((item) => item.id).join(", ") || "none"}.`,
    );
  }

  return msToFrame(cue.atMs, fps) - timing.sequenceFrom;
};

/**
 * Eased progress from 0 to 1 that starts on a storyboard cue. Use it to
 * drive opacity, position or scale of anything that should appear on a
 * particular word.
 */
export const useCueProgress = (
  cueId: string,
  options: { readonly seconds?: number; readonly ease?: EaseName } = {},
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delay = useCueFrame(cueId);
  return progress(frame, {
    delay,
    durationInFrames: (options.seconds ?? 0.6) * fps,
    ease: options.ease ?? "out",
  });
};

type CueOptions = { readonly seconds?: number; readonly ease?: EaseName };

/**
 * All cues of the current scene through one hook, for scenes with many
 * synchronised moments.
 *
 * ```tsx
 * const cues = useCues();
 * <div style={{ opacity: cues.at("wall") }} />          // eased 0 to 1 from the cue
 * <StepFlow steps={[{ title: "...", delay: cues.frame("first") }]} />
 * ```
 */
export const useCues = () => {
  const current = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timing = useSceneTiming();

  const frame = (cueId: string): number => {
    const cue = timing.scene.cues?.find((item) => item.id === cueId);
    if (!cue) {
      throw new Error(
        `Scene "${timing.scene.id}" has no cue "${cueId}" in storyboard.json. ` +
          `Available: ${(timing.scene.cues ?? []).map((item) => item.id).join(", ") || "none"}.`,
      );
    }

    return msToFrame(cue.atMs, fps) - timing.sequenceFrom;
  };

  return {
    /** Frame of a cue in the scene's own frame count, for `delay` props. */
    frame,
    /** Eased progress from 0 to 1 that starts on the cue. */
    at: (cueId: string, options: CueOptions = {}): number =>
      progress(current, {
        delay: frame(cueId),
        durationInFrames: (options.seconds ?? 0.6) * fps,
        ease: options.ease ?? "out",
      }),
    /** True once the cue has been reached. */
    passed: (cueId: string): boolean => current >= frame(cueId),
  };
};
