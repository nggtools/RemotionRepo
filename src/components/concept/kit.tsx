import React from 'react';
import {C, FONT, SHADOW} from '../../design/theme';
import {EASE_OUT, prog} from '../../design/time';
import {Icon, IconName} from '../brand/Icon';

/** Eased 0..1 entrance starting at `at`. */
export const enter = (t: number, at: number, dur = 0.55) => prog(t, at, at + dur, EASE_OUT);

/** Fade + lift wrapper. `out` (optional) fades the element away. */
export const Rise: React.FC<{
  readonly t: number;
  readonly at: number;
  readonly out?: number;
  readonly dy?: number;
  readonly dur?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({t, at, out, dy = 14, dur = 0.55, style, children}) => {
  const a = enter(t, at, dur);
  const b = out === undefined ? 1 : 1 - prog(t, out, out + 0.35);
  const p = Math.min(a, b);
  if (p <= 0) {
    return null;
  }
  return (
    <div style={{opacity: p, translate: `0 ${(1 - a) * dy}px`, ...style}}>{children}</div>
  );
};

/**
 * RTL headline revealed word by word (words stay in place, so the line never
 * re-flows). Use `accent` to colour a single word.
 */
export const Headline: React.FC<{
  readonly t: number;
  readonly at: number;
  readonly text: string;
  readonly size?: number;
  readonly weight?: number;
  readonly color?: string;
  readonly accent?: string;
  readonly stagger?: number;
  readonly style?: React.CSSProperties;
  readonly out?: number;
}> = ({t, at, text, size = 40, weight = 800, color = C.ink, accent, stagger = 0.07, style, out}) => {
  const words = text.split(' ');
  const fade = out === undefined ? 1 : 1 - prog(t, out, out + 0.35);
  if (fade <= 0) {
    return null;
  }
  return (
    <div
      dir="rtl"
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight: 1.18,
        opacity: fade,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = enter(t, at + i * stagger, 0.5);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: 'inline-block',
                opacity: p,
                translate: `0 ${(1 - p) * 0.35 * size}px`,
                color: accent && w.includes(accent) ? C.accent : undefined,
              }}
            >
              {w}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Card: React.FC<{
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
  readonly strong?: boolean;
}> = ({style, children, strong = true}) => (
  <div
    style={{
      backgroundColor: C.white,
      border: `1.5px solid ${strong ? C.ink : C.line}`,
      borderRadius: 18,
      boxShadow: SHADOW.card,
      fontFamily: FONT,
      color: C.ink,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Badge: React.FC<{
  readonly icon?: IconName;
  readonly label?: string;
  readonly size?: number;
  readonly bg?: string;
  readonly color?: string;
  readonly style?: React.CSSProperties;
}> = ({icon, label, size = 40, bg = C.ink, color = '#fff', style}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: bg,
      color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size * 0.42,
      flexShrink: 0,
      ...style,
    }}
  >
    {icon ? <Icon name={icon} size={size * 0.5} color={color} stroke={2} /> : label}
  </div>
);

export const Chip: React.FC<{
  readonly children: React.ReactNode;
  readonly tone?: 'accent' | 'dark' | 'light' | 'success';
  readonly size?: number;
  readonly style?: React.CSSProperties;
}> = ({children, tone = 'accent', size = 14, style}) => {
  const pal = {
    accent: {bg: C.accentSoft, fg: C.accentInk, bd: C.accentSoft},
    dark: {bg: C.ink, fg: '#fff', bd: C.ink},
    light: {bg: '#fff', fg: C.ink2, bd: C.line},
    success: {bg: C.successSoft, fg: C.success, bd: C.successSoft},
  }[tone];
  return (
    <span
      dir="rtl"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: `${size * 0.22}px ${size * 0.8}px`,
        borderRadius: 999,
        backgroundColor: pal.bg,
        color: pal.fg,
        border: `1px solid ${pal.bd}`,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Small abstract spreadsheet used in conceptual illustrations. */
export const MiniSheet: React.FC<{
  readonly cols: number;
  readonly rows: number;
  readonly cellW?: number;
  readonly cellH?: number;
  readonly header?: string[];
  readonly headerP?: number;
  readonly fill?: (r: number, c: number) => string | undefined;
  readonly text?: (r: number, c: number) => string | undefined;
  readonly bars?: boolean;
  readonly style?: React.CSSProperties;
}> = ({cols, rows, cellW = 56, cellH = 22, header, headerP = 1, fill, text, bars = true, style}) => (
  <div
    dir="rtl"
    style={{
      display: 'inline-block',
      backgroundColor: '#fff',
      border: `1px solid ${C.line}`,
      borderRadius: 8,
      overflow: 'hidden',
      fontFamily: FONT,
      ...style,
    }}
  >
    {header ? (
      <div
        style={{
          display: 'flex',
          height: cellH * headerP,
          overflow: 'hidden',
          backgroundColor: `rgba(255,232,209,${headerP})`,
        }}
      >
        {header.map((h, c) => (
          <div
            key={c}
            style={{
              width: cellW,
              height: cellH,
              borderLeft: c < cols - 1 ? `1px solid ${C.hairline}` : 'none',
              borderBottom: `1px solid ${C.line}`,
              fontSize: 11,
              fontWeight: 700,
              color: C.accentInk,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              opacity: headerP,
            }}
          >
            {h}
          </div>
        ))}
      </div>
    ) : null}
    {Array.from({length: rows}).map((_, r) => (
      <div key={r} style={{display: 'flex'}}>
        {Array.from({length: cols}).map((__, c) => {
          const tx = text?.(r, c);
          return (
            <div
              key={c}
              style={{
                width: cellW,
                height: cellH,
                borderLeft: c < cols - 1 ? `1px solid ${C.hairline}` : 'none',
                borderBottom: r < rows - 1 ? `1px solid ${C.hairline}` : 'none',
                backgroundColor: fill?.(r, c),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                padding: '0 6px',
                boxSizing: 'border-box',
                fontSize: 11,
                color: C.ink2,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {tx ??
                (bars ? (
                  <span
                    style={{
                      width: `${38 + ((r * 7 + c * 13) % 45)}%`,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: '#D9D6CF',
                    }}
                  />
                ) : null)}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

/** Keyboard key cap. */
export const Key: React.FC<{readonly children: React.ReactNode}> = ({children}) => (
  <span
    dir="ltr"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 9px',
      borderRadius: 6,
      border: `1px solid ${C.line}`,
      borderBottomWidth: 3,
      backgroundColor: '#fff',
      fontFamily: FONT,
      fontSize: 14,
      fontWeight: 700,
      color: C.ink2,
    }}
  >
    {children}
  </span>
);
