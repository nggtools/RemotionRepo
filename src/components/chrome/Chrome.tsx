import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../../design/theme';
import {prog, useAbsTime} from '../../design/time';

/** Warm paper background with a faint dot grid and soft corner vignette. */
export const Backdrop: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.bg}}>
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(circle, ${C.dot} 1px, transparent 1.3px)`,
        backgroundSize: '20px 20px',
        backgroundPosition: '10px 10px',
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 70% at 50% 45%, rgba(244,242,236,0) 55%, ${C.bgEdge} 100%)`,
      }}
    />
  </AbsoluteFill>
);

/** Thin progress line along the top edge, growing right-to-left (RTL). */
export const ProgressBar: React.FC<{readonly total: number}> = ({total}) => {
  const t = useAbsTime();
  const p = Math.min(1, Math.max(0, t / total));
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        height: 3,
        width: `${p * 100}%`,
        backgroundColor: '#383940',
      }}
    />
  );
};

type Labelled = {from: number; label: string};

/** Picks the active label and the previous one for a short cross-fade. */
const useLabel = (items: Labelled[], fade = 0.35) => {
  const t = useAbsTime();
  let idx = 0;
  for (let i = 0; i < items.length; i++) {
    if (t >= items[i].from) {
      idx = i;
    }
  }
  const current = items[idx];
  const previous = idx > 0 ? items[idx - 1] : null;
  const p = prog(t, current.from, current.from + fade);
  return {current, previous, p};
};

export const Header: React.FC<{
  readonly series: string;
  readonly sections: Labelled[];
}> = ({series, sections}) => {
  const {current, previous, p} = useLabel(sections);
  const label: React.CSSProperties = {
    position: 'absolute',
    right: 0,
    top: 0,
    whiteSpace: 'nowrap',
    fontWeight: 700,
    color: C.ink,
  };
  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: 28,
        right: 43,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        fontFamily: FONT,
        fontSize: 14,
        lineHeight: '20px',
      }}
    >
      <span style={{color: C.muted, fontWeight: 500}}>{series}</span>
      <span style={{width: 1, height: 16, backgroundColor: C.faint}} />
      <span style={{position: 'relative', minWidth: 200, height: 20}}>
        {previous && p < 1 ? (
          <span style={{...label, opacity: 1 - p, translate: `0 ${-6 * p}px`}}>
            {previous.label}
          </span>
        ) : null}
        <span style={{...label, opacity: p, translate: `0 ${6 * (1 - p)}px`}}>
          {current.label}
        </span>
      </span>
    </div>
  );
};

/** Bottom-left honesty label: reconstruction vs. conceptual illustration. */
export const SourcePill: React.FC<{readonly items: Labelled[]}> = ({items}) => {
  const {current, previous, p} = useLabel(items, 0.3);
  const pill = (text: string, opacity: number) => (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        opacity,
        display: text ? 'flex' : 'none',
        alignItems: 'center',
        gap: 8,
        padding: '5px 12px 6px',
        borderRadius: 999,
        backgroundColor: 'rgba(252,251,248,0.92)',
        border: `1px solid ${C.line}`,
        fontFamily: FONT,
        fontSize: 12.5,
        color: C.muted,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{width: 5, height: 5, borderRadius: 3, backgroundColor: C.faint}}
      />
      {text}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 43, bottom: 26}}>
      {previous && p < 1 ? pill(previous.label, 1 - p) : null}
      {pill(current.label, p)}
    </div>
  );
};
