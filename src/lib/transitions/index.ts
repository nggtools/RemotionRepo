import {
  linearTiming,
  springTiming,
  type TransitionTiming,
} from "@remotion/transitions";
import { EASE, type EaseName } from "../animation/easings";

// Built-in presentations, re-exported so projects import transitions from one place.
export { clockWipe } from "@remotion/transitions/clock-wipe";
export { fade } from "@remotion/transitions/fade";
export { flip } from "@remotion/transitions/flip";
export { slide } from "@remotion/transitions/slide";
export { wipe } from "@remotion/transitions/wipe";
export {
  linearTiming,
  springTiming,
  TransitionSeries,
} from "@remotion/transitions";
export { zoomFade } from "./zoomFade";

/** Standard transition lengths in seconds. */
export const TRANSITION_SECONDS = {
  quick: 0.4,
  standard: 0.6,
  slow: 1,
} as const;

export type TransitionSpeed = keyof typeof TRANSITION_SECONDS;

/** Length in frames of a standard transition at the given frame rate. */
export const transitionFrames = (
  fps: number,
  speed: TransitionSpeed = "standard",
): number => Math.round(TRANSITION_SECONDS[speed] * fps);

/**
 * Eased timing for `<TransitionSeries.Transition>`.
 *
 * ```tsx
 * <TransitionSeries.Transition
 *   presentation={fade()}
 *   timing={easedTiming({ fps })}
 * />
 * ```
 */
export const easedTiming = ({
  fps,
  speed = "standard",
  ease = "inOut",
}: {
  readonly fps: number;
  readonly speed?: TransitionSpeed;
  readonly ease?: EaseName;
}): TransitionTiming =>
  linearTiming({
    durationInFrames: transitionFrames(fps, speed),
    easing: EASE[ease],
  });

/** Spring timing with no bounce, at a standard transition length. */
export const smoothSpringTiming = ({
  fps,
  speed = "standard",
}: {
  readonly fps: number;
  readonly speed?: TransitionSpeed;
}): TransitionTiming =>
  springTiming({
    config: { damping: 200 },
    durationInFrames: transitionFrames(fps, speed),
  });
