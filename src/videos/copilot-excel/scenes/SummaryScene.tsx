import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../../../components/brand/Icon';
import {CopilotLogo} from '../../../components/brand/Logos';
import {Badge, Card, Headline, Rise, enter} from '../../../components/concept/kit';
import {C, FONT} from '../../../design/theme';
import {prog, useAbsTime} from '../../../design/time';
import {SERIES} from '../timeline';

const Q = {
  head: 282.64, // "ראינו כיצד"
  ask: 285.46, // "לשאול שאלות"
  charts: 287.0, // "ליצור תרשימים"
  calc: 287.98, // "ולהוסיף חישובים"
  partB: 289.7, // "לא צריך להכיר את כל הנוסחאות"
  enough: 293.14, // "מספיק לדעת מה אנחנו רוצים להבין"
  clearly: 295.4, // "ולתאר את זה בצורה ברורה"
  footer: 296.4,
} as const;

const TILES: {icon: IconName; title: string; at: number; demo: React.ReactNode}[] = [
  {
    icon: 'chat',
    title: 'שאלות על הנתונים',
    at: Q.ask,
    demo: (
      <div dir="rtl" style={{fontSize: 14, backgroundColor: '#EDEDED', borderRadius: 10, padding: '6px 10px'}}>
        באיזה מוקד...?
      </div>
    ),
  },
  {
    icon: 'chart',
    title: 'תרשימים בגיליון',
    at: Q.charts,
    demo: (
      <svg width={150} height={44}>
        <polyline points="4,36 40,28 76,30 112,16 146,8" fill="none" stroke={C.chart[0]} strokeWidth={2.4} strokeLinecap="round" />
        <polyline points="4,24 40,26 76,32 112,34 146,38" fill="none" stroke={C.chart[1]} strokeWidth={2.4} strokeLinecap="round" />
      </svg>
    ),
  },
  {
    icon: 'fx',
    title: 'חישובים ונוסחאות',
    at: Q.calc,
    demo: (
      <div dir="ltr" style={{fontSize: 18, fontWeight: 700, color: C.ink2}}>
        <span style={{fontStyle: 'italic', color: C.muted, marginRight: 8}}>fx</span>=D4/C4
      </div>
    ),
  },
];

export const SummaryScene: React.FC = () => {
  const t = useAbsTime();
  const aOut = 1 - prog(t, Q.partB - 0.1, Q.partB + 0.35);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {aOut > 0 ? (
        <AbsoluteFill style={{opacity: aOut}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center'}}>
            <Headline t={t} at={Q.head} text="מה ראינו היום" size={44} />
          </div>
          <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 24}}>
            {TILES.map((tile) => (
              <Rise key={tile.title} t={t} at={tile.at - 0.2} dy={16}>
                <Card style={{width: 300, height: 230, padding: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
                  <Badge icon={tile.icon} size={50} />
                  <div style={{fontSize: 22, fontWeight: 800}}>{tile.title}</div>
                  <div style={{flex: 1, display: 'flex', alignItems: 'center'}}>{tile.demo}</div>
                </Card>
              </Rise>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}

      {t >= Q.partB ? (
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 150,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 26,
            }}
          >
            <Headline
              t={t}
              at={Q.partB + 0.1}
              text="לא צריך להכיר את כל הנוסחאות של Excel כדי להתחיל."
              size={28}
              weight={700}
              color={C.muted}
            />
            <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 26}}>
              <div style={{opacity: enter(t, Q.enough), scale: `${0.85 + 0.15 * enter(t, Q.enough)}`}}>
                <Badge icon="user" size={84} />
              </div>
              <div>
                <Headline t={t} at={Q.enough} text="מספיק לדעת מה רוצים להבין" size={46} color={C.ink2} />
                <Headline t={t} at={Q.clearly} text="ולתאר את זה בבירור." size={64} accent="בבירור." />
              </div>
            </div>
            <div
              style={{
                width: 520,
                height: 2,
                backgroundColor: C.ink,
                marginTop: 8,
                scale: `${prog(t, Q.clearly + 0.3, Q.clearly + 1.0)} 1`,
              }}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 560,
              display: 'flex',
              justifyContent: 'center',
              opacity: enter(t, Q.footer, 0.6),
            }}
          >
            <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 17}}>
              <CopilotLogo size={26} id="end" />
              <b style={{color: C.ink}}>{SERIES.name}</b>
              <span style={{width: 1, height: 18, backgroundColor: C.faint}} />
              <span style={{color: C.muted}}>
                {SERIES.unit} · {SERIES.nugget} · {SERIES.title}
              </span>
              <Icon name="check" size={18} color={C.success} stroke={2.4} />
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
