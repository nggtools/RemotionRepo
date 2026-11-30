import React from 'react';
import {C, FONT} from '../../design/theme';
import {EASE_IN_OUT, EASE_OUT, prog} from '../../design/time';

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

export type Cam = {cx: number; cy: number; z: number};
/** A camera move that starts at `t` and settles after `dur` seconds. */
export type Shot = Cam & {t: number; dur?: number};

const mixCam = (a: Cam, b: Cam, p: number): Cam => ({
  cx: a.cx + (b.cx - a.cx) * p,
  cy: a.cy + (b.cy - a.cy) * p,
  // zoom interpolated in log space so zooming in and out feel symmetrical
  z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * p),
});

/** Camera state at time t. Overlapping shots blend from the live state. */
export const camAt = (shots: Shot[], t: number): Cam => {
  // Linear pass: each new shot starts from the live (possibly mid-move) state.
  let from: Cam = shots[0];
  let active: Shot = shots[0];
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i];
    if (t < s.t) {
      break;
    }
    const pAtStart =
      i === 1 ? 1 : prog(s.t, active.t, active.t + (active.dur ?? 1.1), EASE_IN_OUT);
    from = i === 1 ? shots[0] : mixCam(from, active, pAtStart);
    active = s;
  }
  if (active === shots[0]) {
    return shots[0];
  }
  return mixCam(from, active, prog(t, active.t, active.t + (active.dur ?? 1.1), EASE_IN_OUT));
};

export type Viewport = {cx: number; cy: number; base: number};

export const toScreen = (cam: Cam, vp: Viewport, x: number, y: number) => ({
  x: vp.cx + (x - cam.cx) * vp.base * cam.z,
  y: vp.cy + (y - cam.cy) * vp.base * cam.z,
});

/** Renders children (window coordinates) through the camera. */
export const CameraLayer: React.FC<{
  readonly cam: Cam;
  readonly vp: Viewport;
  readonly children: React.ReactNode;
}> = ({cam, vp, children}) => {
  const k = vp.base * cam.z;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transformOrigin: '0 0',
        translate: `${vp.cx - cam.cx * k}px ${vp.cy - cam.cy * k}px`,
        scale: `${k}`,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Cursor                                                              */
/* ------------------------------------------------------------------ */

/** Arrive at (x, y) at time `t`, travelling for `dur` seconds before it. */
export type CursorKey = {t: number; x: number; y: number; dur?: number};
export type CursorTrack = {
  keys: CursorKey[];
  clicks: number[];
  /** press-and-hold intervals (drag) */
  holds?: [number, number][];
  /** visibility windows */
  show: [number, number][];
};

export const cursorAt = (track: CursorTrack, t: number) => {
  const {keys} = track;
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const dur = k.dur ?? 0.75;
    const start = k.t - dur;
    if (t < start) {
      break;
    }
    const px = keys[i - 1].x;
    const py = keys[i - 1].y;
    const p = prog(t, start, k.t, EASE_IN_OUT);
    // gentle arc perpendicular to the travel direction, like a hand on a mouse
    const dx = k.x - px;
    const dy = k.y - py;
    const dist = Math.hypot(dx, dy);
    const arc = Math.sin(Math.PI * p) * Math.min(28, dist * 0.12);
    const nx = dist > 0 ? -dy / dist : 0;
    const ny = dist > 0 ? dx / dist : 0;
    x = px + dx * p + nx * arc;
    y = py + dy * p + ny * arc;
  }
  let press = 0;
  let ripple = -1;
  for (const c of track.clicks) {
    const d = t - c;
    if (d >= -0.06 && d < 0.18) {
      press = Math.max(press, d < 0 ? (d + 0.06) / 0.06 : 1 - d / 0.18);
    }
    if (d >= 0 && d < 0.55) {
      ripple = d / 0.55;
    }
  }
  for (const [a, b] of track.holds ?? []) {
    if (t >= a && t <= b) {
      press = 1;
    }
  }
  let visible = 0;
  for (const [a, b] of track.show) {
    visible = Math.max(visible, Math.min(prog(t, a, a + 0.3), 1 - prog(t, b - 0.3, b)));
  }
  return {x, y, press, ripple, visible};
};

/** Windows-style arrow pointer, drawn in screen space. */
export const CursorSprite: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly press: number;
  readonly ripple: number;
  readonly visible: number;
}> = ({x, y, size, press, ripple, visible}) => {
  if (visible <= 0) {
    return null;
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: visible}}>
      {ripple >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: x - size * 1.3 * (0.35 + ripple),
            top: y - size * 1.3 * (0.35 + ripple),
            width: size * 2.6 * (0.35 + ripple),
            height: size * 2.6 * (0.35 + ripple),
            borderRadius: 999,
            border: `2px solid rgba(226,118,15,${0.85 * (1 - ripple)})`,
            backgroundColor: `rgba(226,118,15,${0.16 * (1 - ripple)})`,
          }}
        />
      ) : null}
      <svg
        width={size}
        height={size * 1.4}
        viewBox="0 0 20 28"
        style={{
          position: 'absolute',
          left: x - size * 0.12,
          top: y - size * 0.06,
          scale: `${1 - press * 0.14}`,
          transformOrigin: '2px 1px',
          filter: 'drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.28))',
        }}
      >
        <path
          d="M2 1.5 L2 22 L7.2 17.2 L10.6 25.2 L14 23.8 L10.7 16 L17.6 16 Z"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Focus highlight (window coordinates)                                */
/* ------------------------------------------------------------------ */

export const FocusRing: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly p: number; // 0..1 visibility
  readonly radius?: number;
  readonly tint?: boolean;
  readonly pad?: number;
  readonly color?: string;
}> = ({x, y, w, h, p, radius = 8, tint = false, pad = 3, color = C.accent}) => {
  if (p <= 0) {
    return null;
  }
  const grow = (1 - p) * 6;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - pad - grow,
        top: y - pad - grow,
        width: w + pad * 2 + grow * 2,
        height: h + pad * 2 + grow * 2,
        borderRadius: radius,
        border: `2.5px solid ${color}`,
        backgroundColor: tint ? 'rgba(226,118,15,0.08)' : 'transparent',
        boxShadow: '0 0 0 4px rgba(226,118,15,0.15)',
        opacity: p,
        boxSizing: 'border-box',
        pointerEvents: 'none',
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* Callouts (screen space, fixed size)                                 */
/* ------------------------------------------------------------------ */

export type CalloutSide = 'top' | 'bottom' | 'left' | 'right';

/**
 * Dark label pill pointing at a screen position. Stays crisp at any zoom
 * because it is rendered outside the camera layer.
 */
export const Callout: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly side: CalloutSide;
  readonly p: number;
  readonly children: React.ReactNode;
  readonly gap?: number;
  readonly tone?: 'dark' | 'light' | 'accent';
  readonly maxWidth?: number;
  /** For top/bottom callouts: which edge of the label sits on the anchor x. */
  readonly align?: 'center' | 'end';
}> = ({x, y, side, p, children, gap = 14, tone = 'dark', maxWidth = 420, align = 'center'}) => {
  if (p <= 0) {
    return null;
  }
  const e = EASE_OUT(Math.min(1, p));
  const offset = (1 - e) * 10;
  const pos: React.CSSProperties = {position: 'absolute'};
  let translate = '';
  const ax = align === 'end' ? '-100%' : '-50%';
  if (side === 'top') {
    pos.left = x;
    pos.top = y - gap;
    translate = `${ax} calc(-100% + ${offset}px)`;
  } else if (side === 'bottom') {
    pos.left = x;
    pos.top = y + gap;
    translate = `${ax} ${-offset}px`;
  } else if (side === 'left') {
    pos.left = x - gap;
    pos.top = y;
    translate = `calc(-100% + ${offset}px) -50%`;
  } else {
    pos.left = x + gap;
    pos.top = y;
    translate = `${-offset}px -50%`;
  }
  const palette =
    tone === 'dark'
      ? {bg: C.ink, fg: '#FFFFFF', border: C.ink}
      : tone === 'accent'
        ? {bg: C.accent, fg: '#FFFFFF', border: C.accent}
        : {bg: '#FFFFFF', fg: C.ink, border: C.line};
  return (
    <div
      dir="rtl"
      style={{
        ...pos,
        translate,
        opacity: e,
        maxWidth,
        padding: '7px 13px 8px',
        borderRadius: 10,
        backgroundColor: palette.bg,
        color: palette.fg,
        border: `1px solid ${palette.border}`,
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: 600,
        lineHeight: '20px',
        boxShadow: '0 6px 16px rgba(22,23,30,0.16)',
        whiteSpace: 'nowrap',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Typing                                                              */
/* ------------------------------------------------------------------ */

/** Text typed between `start` and `end` (seconds). Deterministic. */
export const typed = (text: string, t: number, start: number, end: number) => {
  if (t <= start) {
    return '';
  }
  if (t >= end) {
    return text;
  }
  const chars = Array.from(text);
  // slight human rhythm: pause a little after spaces and punctuation
  const weights = chars.map((ch) => (ch === ' ' ? 1.6 : /[,.?!]/.test(ch) ? 2.2 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  const target = ((t - start) / (end - start)) * total;
  let acc = 0;
  let n = 0;
  for (const w of weights) {
    if (acc + w > target) {
      break;
    }
    acc += w;
    n++;
  }
  return chars.slice(0, n).join('');
};

export const caretBlink = (t: number) => Math.floor(t / 0.53) % 2 === 0;
