import { Easing, interpolate } from "remotion";

/**
 * Named easing curves so motion feels consistent across projects.
 *
 * - `out`: fast start, soft landing. The default for entrances.
 * - `inOut`: symmetric. Use for moves between two resting positions.
 * - `in`: accelerating. Use for exits.
 * - `spring`: a push with no bounce.
 * - `springBouncy`: a playful overshoot for small accents.
 */
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  spring: Easing.spring({ damping: 200 }),
  springBouncy: Easing.spring({ damping: 12 }),
} as const;

export type EaseName = keyof typeof EASE;

export type ProgressOptions = {
  /** Frames to wait before the motion starts. */
  readonly delay?: number;
  /** Length of the motion in frames. */
  readonly durationInFrames: number;
  readonly ease?: EaseName;
};

/**
 * Eased progress from 0 to 1 for an animation that starts after `delay`
 * frames and lasts `durationInFrames`. Clamped on both sides.
 */
export const progress = (
  frame: number,
  { delay = 0, durationInFrames, ease = "out" }: ProgressOptions,
): number =>
  interpolate(frame, [delay, delay + Math.max(1, durationInFrames)], [0, 1], {
    easing: EASE[ease],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Linear blend between two numbers. */
export const mix = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;
