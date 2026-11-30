import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CopilotLogo} from '../../../components/brand/Logos';
import {Headline, enter} from '../../../components/concept/kit';
import {typed} from '../../../components/motion/stage';
import {C, FONT, SHADOW} from '../../../design/theme';
import {useAbsTime} from '../../../design/time';

/** Section opener: "another use of Copilot – creating formulas". */
export const FormulaCardScene: React.FC = () => {
  const t = useAbsTime();
  const badge = enter(t, 196.9, 0.6);
  const bar = enter(t, 199.0, 0.45);
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, marginTop: -20}}>
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: 46,
            backgroundColor: C.ink,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 38,
            fontWeight: 800,
            fontStyle: 'italic',
            opacity: badge,
            scale: `${0.8 + 0.2 * badge}`,
          }}
        >
          fx
        </div>
        <Headline t={t} at={197.2} text="שימוש נוסף ב-Copilot" size={24} weight={600} color={C.muted} />
        <Headline t={t} at={198.8} text="יצירת נוסחאות" size={56} />
        <div
          style={{
            marginTop: 10,
            opacity: bar,
            translate: `0 ${(1 - bar) * 10}px`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            width: 420,
            height: 46,
            borderRadius: 10,
            backgroundColor: '#fff',
            border: `1px solid ${C.line}`,
            boxShadow: SHADOW.card,
            padding: '0 16px',
            boxSizing: 'border-box',
          }}
        >
          <span style={{fontStyle: 'italic', fontWeight: 700, color: C.muted, fontSize: 17}}>fx</span>
          <span style={{width: 1, height: 24, backgroundColor: C.line}} />
          <span style={{fontSize: 20, fontWeight: 600, color: C.ink, letterSpacing: 0.5}}>
            {typed('=D2/C2', t, 199.2, 200.0)}
          </span>
          <span style={{marginLeft: 'auto'}}>
            <CopilotLogo size={22} id="fcard" />
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
