import React, {createContext, useContext} from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* ------------------------------------------------------------------ */
/* Easing presets                                                      */
/* ------------------------------------------------------------------ */

/** Decelerating entrance (fast start, long soft landing). */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
/** Symmetric move for camera and cursor travel. */
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
/** Accelerating exit. */
export const EASE_IN = Easing.bezier(0.55, 0, 1, 0.45);

/** Clamped 0→1 progress of `t` between `a` and `b` (seconds). */
export const prog = (
  t: number,
  a: number,
  b: number,
  easing: (x: number) => number = EASE_OUT,
) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Clamped mapping of `t` across keyframes. */
export const lerpAt = (
  t: number,
  input: number[],
  output: number[],
  easing: (x: number) => number = EASE_IN_OUT,
) =>
  interpolate(t, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** 1 while inside [a,b], with eased fades of `fade` seconds at both ends. */
export const window01 = (t: number, a: number, b: number, fade = 0.35) => {
  if (t < a - 0.0001 || t > b + 0.0001) {
    return 0;
  }
  const fin = prog(t, a, a + fade);
  const fout = 1 - prog(t, b - fade, b, EASE_IN);
  return Math.min(fin, fout);
};

/** Critically-damped "spring-like" curve without overshoot. */
export const springish = (t: number, start: number, dur = 0.6) =>
  prog(t, start, start + dur, Easing.bezier(0.16, 1, 0.3, 1));

/** Small, single overshoot (used sparingly for badges and clicks). */
export const pop = (t: number, start: number, dur = 0.45) => {
  const p = prog(t, start, start + dur, Easing.linear);
  if (p <= 0) {
    return 0;
  }
  if (p >= 1) {
    return 1;
  }
  // damped sine with one gentle overshoot
  return 1 - Math.exp(-6 * p) * Math.cos(p * Math.PI * 1.15);
};

/* ------------------------------------------------------------------ */
/* Absolute time inside nested sequences                               */
/* ------------------------------------------------------------------ */

const OffsetContext = createContext(0);

/** Absolute time of the video, in seconds, regardless of Sequence nesting. */
export const useAbsTime = () => {
  const frame = useCurrentFrame();
  const offset = useContext(OffsetContext);
  const {fps} = useVideoConfig();
  return (frame + offset) / fps;
};

type SceneAtProps = {
  readonly name: string;
  readonly start: number; // seconds
  readonly end: number; // seconds
  readonly fadeIn?: number;
  readonly fadeOut?: number;
  readonly children: React.ReactNode;
};

/**
 * Mounts a scene between two absolute timestamps (seconds) and fades it in/out.
 * Children can call useAbsTime() to work in narration time directly.
 */
export const SceneAt: React.FC<SceneAtProps> = ({
  name,
  start,
  end,
  fadeIn = 0.4,
  fadeOut = 0.4,
  children,
}) => {
  const {fps} = useVideoConfig();
  const from = Math.round(start * fps);
  const durationInFrames = Math.max(1, Math.round((end - start) * fps));
  return (
    <Sequence name={name} from={from} durationInFrames={durationInFrames}>
      <OffsetContext.Provider value={from}>
        <SceneFade start={start} end={end} fadeIn={fadeIn} fadeOut={fadeOut}>
          {children}
        </SceneFade>
      </OffsetContext.Provider>
    </Sequence>
  );
};

const SceneFade: React.FC<{
  readonly start: number;
  readonly end: number;
  readonly fadeIn: number;
  readonly fadeOut: number;
  readonly children: React.ReactNode;
}> = ({start, end, fadeIn, fadeOut, children}) => {
  const t = useAbsTime();
  const a = fadeIn > 0 ? prog(t, start, start + fadeIn) : 1;
  const b = fadeOut > 0 ? 1 - prog(t, end - fadeOut, end, EASE_IN) : 1;
  return <AbsoluteFill style={{opacity: Math.min(a, b)}}>{children}</AbsoluteFill>;
};
