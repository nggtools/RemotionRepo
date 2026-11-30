import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../../../components/brand/Icon';
import {Badge, Card, Chip, Headline, MiniSheet, enter} from '../../../components/concept/kit';
import {C, FONT} from '../../../design/theme';
import {prog, useAbsTime, window01} from '../../../design/time';

const Q = {
  head: 78.8,
  chat: 78.96, // "מצב chat"
  question: 80.62, // "לשאול שאלות"
  answer: 81.96, // "תשובות"
  noChange: 82.6, // "מבלי לבצע שינויים בגיליון"
  edit: 84.97, // "מצב עריכה"
  direct: 87.48, // "שינויים ישירות בקובץ"
  formulas: 89.68,
  format: 90.86,
  charts: 91.98,
  plan: 93.18, // "ומצב תכנון"
  planList: 95.4, // "תוכנית פעולה"
  review: 96.58, // "ולבחון"
  proceed: 97.94, // "לפני ביצוע השינויים"
  end: 99.6,
} as const;

type ModeCard = {
  key: 'chat' | 'edit' | 'plan';
  label: string; // UI label, verbatim
  he: string;
  icon: IconName;
  from: number;
  to: number;
  line: string;
};

const CARDS: ModeCard[] = [
  {key: 'chat', label: 'Chat only', he: 'מצב שיחה', icon: 'chat', from: Q.chat, to: Q.edit, line: 'שואלים ומקבלים תשובות, הגיליון לא משתנה'},
  {key: 'edit', label: 'Allow editing', he: 'מצב עריכה', icon: 'pencil', from: Q.edit, to: Q.plan, line: 'Copilot מבצע שינויים ישירות בקובץ'},
  {key: 'plan', label: 'Plan', he: 'מצב תכנון', icon: 'plan', from: Q.plan, to: Q.end, line: 'קודם תוכנית פעולה, אחר כך ביצוע'},
];

const Bubble: React.FC<{p: number; side: 'user' | 'bot'; children: React.ReactNode}> = ({p, side, children}) => (
  <div
    dir="rtl"
    style={{
      alignSelf: side === 'user' ? 'flex-end' : 'flex-start',
      opacity: p,
      translate: `0 ${(1 - p) * 8}px`,
      backgroundColor: side === 'user' ? '#EDEDED' : '#fff',
      border: side === 'bot' ? `1px solid ${C.line}` : 'none',
      borderRadius: 12,
      padding: '6px 10px',
      fontSize: 13.5,
      color: C.ink,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
    }}
  >
    {children}
  </div>
);

const ChatIllustration: React.FC<{t: number}> = ({t}) => {
  const lock = enter(t, Q.noChange, 0.45);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'stretch'}}>
      <div style={{position: 'relative', alignSelf: 'center'}}>
        <MiniSheet cols={4} rows={4} cellW={44} cellH={18} />
        <div
          style={{
            position: 'absolute',
            left: -12,
            top: -12,
            opacity: lock,
            scale: `${0.7 + 0.3 * lock}`,
          }}
        >
          <Badge icon="lock" size={32} bg={C.success} />
        </div>
      </div>
      <Bubble p={enter(t, Q.question, 0.4)} side="user">
        באיזה מוקד...?
      </Bubble>
      <Bubble p={enter(t, Q.answer, 0.4)} side="bot">
        <Icon name="sparkle" size={13} color={C.accent} />
        במוקד דרום...
      </Bubble>
    </div>
  );
};

const EditIllustration: React.FC<{t: number}> = ({t}) => {
  const fx = enter(t, Q.formulas, 0.4);
  const fmt = enter(t, Q.format, 0.4);
  const chart = enter(t, Q.charts, 0.5);
  const pen = enter(t, Q.direct, 0.45);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center'}}>
      <div style={{position: 'relative'}}>
        <MiniSheet
          cols={4}
          rows={4}
          cellW={44}
          cellH={18}
          fill={(r, c) => (r === 0 && fmt > 0 ? `rgba(226,118,15,${0.25 * fmt})` : c === 0 && r > 0 && fx > 0 ? `rgba(30,142,78,${0.12 * fx})` : undefined)}
        />
        <div style={{position: 'absolute', left: -12, top: -12, opacity: pen, scale: `${0.7 + 0.3 * pen}`}}>
          <Badge icon="pencil" size={32} bg={C.accent} />
        </div>
      </div>
      <div style={{display: 'flex', gap: 6, height: 28}}>
        <Chip tone="light" size={11.5} style={{opacity: fx}}>
          <span style={{fontStyle: 'italic', fontWeight: 800}}>fx</span> נוסחאות
        </Chip>
        <Chip tone="light" size={11.5} style={{opacity: fmt}}>
          <Icon name="bucket" size={13} color={C.accent} /> עיצוב
        </Chip>
        <Chip tone="light" size={11.5} style={{opacity: chart}}>
          <Icon name="chart" size={13} color={C.chart[0]} /> תרשימים
        </Chip>
      </div>
      <svg width={170} height={46} style={{opacity: chart}}>
        <polyline
          points="6,38 46,30 86,33 126,18 164,10"
          fill="none"
          stroke={C.chart[0]}
          strokeWidth={2.4}
          strokeDasharray={190}
          strokeDashoffset={190 * (1 - prog(t, Q.charts, Q.charts + 0.8))}
          strokeLinecap="round"
        />
        <line x1={4} y1={42} x2={166} y2={42} stroke={C.line} />
      </svg>
    </div>
  );
};

const PlanIllustration: React.FC<{t: number}> = ({t}) => {
  const steps = ['קריאת הנתונים', 'בניית הטבלה', 'הוספת תרשים'];
  const review = window01(t, Q.review, Q.end + 1, 0.3);
  const go = enter(t, Q.proceed, 0.4);
  return (
    <div dir="rtl" style={{display: 'flex', flexDirection: 'column', gap: 7, width: 200}}>
      {steps.map((s, i) => {
        const p = enter(t, Q.planList + i * 0.25, 0.4);
        return (
          <div
            key={s}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              opacity: p,
              translate: `${(1 - p) * -8}px 0`,
              padding: '5px 8px',
              borderRadius: 8,
              backgroundColor: review > 0 ? `rgba(255,232,209,${0.7 * review})` : '#F6F5F2',
              fontSize: 13.5,
            }}
          >
            <Badge label={String(i + 1)} size={20} />
            {s}
            {review > 0.5 ? (
              <span style={{marginRight: 'auto'}}>
                <Icon name="eye" size={14} color={C.accentInk} />
              </span>
            ) : null}
          </div>
        );
      })}
      <div style={{display: 'flex', justifyContent: 'flex-start', marginTop: 4, opacity: go}}>
        <span
          dir="ltr"
          style={{
            backgroundColor: '#242424',
            color: '#fff',
            borderRadius: 6,
            padding: '4px 14px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          Proceed
        </span>
      </div>
    </div>
  );
};

export const ModesScene: React.FC = () => {
  const t = useAbsTime();
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}>
        <Headline t={t} at={Q.head} text="שלושה מצבי עבודה ב-Copilot" size={38} accent="שלושה" />
      </div>
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 176,
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {CARDS.map((card, i) => {
          const inP = enter(t, Q.head + 0.25 + i * 0.18, 0.55);
          const active = window01(t, card.from, card.to, 0.3);
          const rest = t < card.from ? 0.45 : 0.6; // upcoming vs. already explained
          return (
            <div
              key={card.key}
              style={{
                opacity: inP * Math.max(rest, active),
                translate: `0 ${(1 - inP) * 18 - active * 6}px`,
                scale: `${0.97 + 0.03 * active}`,
              }}
            >
              <Card
                strong={active > 0.5}
                style={{
                  width: 340,
                  height: 404,
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  borderWidth: active > 0.5 ? 2 : 1.5,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                  <Badge icon={card.icon} size={44} bg={active > 0.5 ? C.ink : C.muted} />
                  <div>
                    <div dir="ltr" style={{fontSize: 22, fontWeight: 800, textAlign: 'right'}}>
                      {card.label}
                    </div>
                    <div style={{fontSize: 15, color: C.muted, fontWeight: 600}}>{card.he}</div>
                  </div>
                </div>
                <div
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: '#FAF9F6',
                    border: `1px solid ${C.hairline}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 12,
                  }}
                >
                  <div style={{scale: card.key === 'edit' ? '1.1' : '1.28'}}>
                    {card.key === 'chat' ? <ChatIllustration t={t} /> : null}
                    {card.key === 'edit' ? <EditIllustration t={t} /> : null}
                    {card.key === 'plan' ? <PlanIllustration t={t} /> : null}
                  </div>
                </div>
                <div style={{fontSize: 17, fontWeight: 700, lineHeight: 1.3, minHeight: 44}}>{card.line}</div>
              </Card>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
