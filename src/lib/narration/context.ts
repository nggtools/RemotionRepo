import { createContext, useContext } from "react";
import type { NarrationData, StoryboardScene } from "./types";

export const NarrationContext = createContext<NarrationData | null>(null);

export type SceneTiming = {
  readonly scene: StoryboardScene;
  /** Composition frame at which the surrounding sequence starts. */
  readonly sequenceFrom: number;
  /** Composition frame at which the scene's narration starts. */
  readonly sceneFrom: number;
  /** Length of the scene's narration in frames. */
  readonly sceneFrames: number;
};

export const SceneContext = createContext<SceneTiming | null>(null);

/** The narration of the surrounding `<NarratedVideo>`. */
export const useNarration = (): NarrationData => {
  const narration = useContext(NarrationContext);
  if (!narration) {
    throw new Error("This component must be placed inside <NarratedVideo>.");
  }

  return narration;
};

export const msToFrame = (ms: number, fps: number): number =>
  Math.round((ms / 1000) * fps);
