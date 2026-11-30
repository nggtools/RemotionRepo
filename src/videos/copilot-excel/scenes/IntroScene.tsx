import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../../../components/brand/Icon';
import {CopilotLogo, ExcelLogo} from '../../../components/brand/Logos';
import {Badge, Card, Chip, Headline, Rise, enter} from '../../../components/concept/kit';
import {typed} from '../../../components/motion/stage';
import {C, FONT, SHADOW} from '../../../design/theme';
import {EASE_IN_OUT, prog, useAbsTime} from '../../../design/time';

// Word-anchored cues (seconds)
const Q = {
  file: 0.5, // "קובץ אקסל" 0.96
  lots: 1.86, // "הרבה נתונים"
  learn: 3.6, // "מה אפשר ללמוד ממנו"
  copilot: 5.6, // "co-pilot" 5.94
  ask: 6.96,
  charts: 8.54,
  calc: 10.18,
  hebrew: 11.6, // "בקשות פשוטות בעברית"
  partAOut: 13.2,
  title: 13.62, // "בסרטון הזה נראה"
  roadmap: 14.6,
} as const;

const CAPS: {icon: IconName; label: string; at: number}[] = [
  {icon: 'chat', label: 'לשאול שאלות על הנתונים', at: Q.ask},
  {icon: 'chart', label: 'ליצור תרשימים', at: Q.charts},
  {icon: 'fx', label: 'לבצע חישובים', at: Q.calc},
];

const STEPS = ['פותחים את הקובץ', 'שואלים שאלות', 'יוצרים תרשים', 'מוסיפים נוסחה', 'בודקים את התוצאה'];

/** Deterministic pseudo-random digits for the "lots of data" wall. */
const num = (r: number, c: number) => {
  const v = ((r * 9301 + c * 49297 + 233280) % 9973) / 9973;
  return c % 3 === 2 ? (5 + v * 5).toFixed(1) : String(Math.round(300 + v * 1400));
};

export const IntroScene: React.FC = () => {
  const t = useAbsTime();
  const aOut = 1 - prog(t, Q.partAOut, Q.partAOut + 0.45);

  // The data wall starts centred, then docks to the right (RTL start) when Copilot arrives.
  const dock = prog(t, Q.copilot - 0.3, Q.copilot + 0.7, EASE_IN_OUT);
  const wallX = 640 + dock * 330;
  const wallScale = 1 - dock * 0.38;
  const ROWS = 9;
  const COLS = 9;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {/* ---------- Part A: lots of data + what can we learn ---------- */}
      {aOut > 0 ? (
        <AbsoluteFill style={{opacity: aOut}}>
          <div
            style={{
              position: 'absolute',
              left: wallX,
              top: 392,
              translate: '-50% -50%',
              scale: `${wallScale}`,
            }}
          >
            {/* data wall */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${COLS}, 62px)`,
                gap: 0,
                backgroundColor: '#fff',
                border: `1px solid ${C.line}`,
                borderRadius: 10,
                overflow: 'hidden',
                boxShadow: SHADOW.card,
                opacity: enter(t, Q.lots - 0.3, 0.4),
              }}
            >
              {Array.from({length: ROWS * COLS}).map((_, i) => {
                const r = Math.floor(i / COLS);
                const c = i % COLS;
                const at = Q.lots - 0.2 + (r * 0.09 + c * 0.035);
                const p = enter(t, at, 0.35);
                return (
                  <div
                    key={i}
                    style={{
                      height: 26,
                      borderLeft: c > 0 ? `1px solid ${C.hairline}` : 'none',
                      borderTop: r > 0 ? `1px solid ${C.hairline}` : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      color: C.ink2,
                      opacity: p,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {num(r, c)}
                  </div>
                );
              })}
            </div>
            {/* file tag */}
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: -58,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 14px 8px 10px',
                backgroundColor: '#fff',
                border: `1.5px solid ${C.ink}`,
                borderRadius: 12,
                boxShadow: SHADOW.card,
                opacity: enter(t, Q.file),
                translate: `0 ${(1 - enter(t, Q.file)) * -16}px`,
              }}
            >
              <span dir="rtl" style={{fontSize: 16, fontWeight: 700, color: C.ink}}>
                פניות מוקדי שירות
              </span>
              <span style={{fontSize: 13, color: C.muted}}>.xlsx</span>
              <ExcelLogo size={26} />
            </div>
          </div>

          {/* question */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 112,
              display: 'flex',
              justifyContent: 'center',
              opacity: 1 - dock,
            }}
          >
            <Headline t={t} at={Q.learn} text="מה אפשר ללמוד מכל הנתונים האלה?" size={40} accent="ללמוד" />
          </div>

          {/* Copilot hub */}
          {t >= Q.copilot - 0.2 ? (
            <div
              style={{
                position: 'absolute',
                left: 560,
                top: 392,
                translate: '-50% -50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: enter(t, Q.copilot),
                scale: `${0.85 + 0.15 * enter(t, Q.copilot)}`,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  backgroundColor: '#fff',
                  border: `1.5px solid ${C.ink}`,
                  boxShadow: SHADOW.card,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CopilotLogo size={52} id="intro" />
              </div>
              <span style={{fontSize: 20, fontWeight: 800, color: C.ink}}>Copilot</span>
            </div>
          ) : null}

          {/* connector: data → Copilot */}
          <svg
            width={1280}
            height={720}
            style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}
          >
            <line
              x1={770}
              y1={392}
              x2={620}
              y2={392}
              stroke={C.ink}
              strokeWidth={1.6}
              strokeDasharray="5 6"
              opacity={enter(t, Q.copilot + 0.3)}
            />
            {CAPS.map((cap, i) => {
              const y = 300 + i * 92;
              const p = prog(t, cap.at - 0.3, cap.at + 0.2);
              return (
                <path
                  key={cap.label}
                  d={`M500 392 C 460 392, 470 ${y}, 420 ${y}`}
                  fill="none"
                  stroke={C.ink}
                  strokeWidth={1.6}
                  strokeDasharray={200}
                  strokeDashoffset={200 * (1 - p)}
                />
              );
            })}
          </svg>

          {/* capabilities */}
          {CAPS.map((cap, i) => (
            <div
              key={cap.label}
              style={{position: 'absolute', right: 1280 - 412, top: 300 + i * 92, translate: '0 -50%'}}
            >
              <Rise t={t} at={cap.at} dy={10}>
                <Card style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px 10px 12px'}}>
                  <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <Badge icon={cap.icon} size={38} />
                    <span style={{fontSize: 20, fontWeight: 700, whiteSpace: 'nowrap'}}>{cap.label}</span>
                  </div>
                </Card>
              </Rise>
            </div>
          ))}

          {/* simple Hebrew request */}
          <div style={{position: 'absolute', left: 640, top: 600, translate: '-50% 0'}}>
            <Rise t={t} at={Q.hebrew} dy={10}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    width: 470,
                    height: 46,
                    borderRadius: 23,
                    backgroundColor: '#fff',
                    border: `1px solid ${C.line}`,
                    boxShadow: SHADOW.card,
                    padding: '0 7px 0 16px',
                    boxSizing: 'border-box',
                  }}
                >
                  <CopilotLogo size={20} id="intro2" />
                  <span
                    dir="rtl"
                    style={{flex: 1, fontSize: 16, color: C.ink, textAlign: 'right'}}
                  >
                    {typed('איזה מוקד הכי עמוס בחודש אוקטובר?', t, Q.hebrew + 0.25, Q.hebrew + 1.4)}
                  </span>
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: '#242424',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="arrowUp" size={17} color="#fff" stroke={2} />
                  </span>
                </div>
                <Chip>בקשה פשוטה, בעברית</Chip>
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ---------- Part B: title + roadmap ---------- */}
      {t >= Q.title - 0.1 ? (
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 190,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <Rise t={t} at={Q.title} dy={12}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16}} dir="rtl">
                <CopilotLogo size={58} id="title" />
                <span style={{fontSize: 64, fontWeight: 800, color: C.ink, letterSpacing: -0.5}}>
                  Copilot ב-Excel
                </span>
              </div>
            </Rise>
            <Headline t={t} at={Q.title + 0.5} text="צעד אחר צעד, ממש מההתחלה" size={26} weight={500} color={C.muted} />
          </div>
          {/* roadmap */}
          <div
            dir="rtl"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 420,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              gap: 0,
            }}
          >
            {STEPS.map((s, i) => {
              const at = Q.roadmap + i * 0.32;
              const p = enter(t, at, 0.45);
              return (
                <React.Fragment key={s}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      width: 150,
                      opacity: p,
                      translate: `0 ${(1 - p) * 10}px`,
                    }}
                  >
                    <Badge label={String(i + 1)} size={40} />
                    <span style={{fontSize: 17, fontWeight: 600, color: C.ink, textAlign: 'center'}}>{s}</span>
                  </div>
                  {i < STEPS.length - 1 ? (
                    <div
                      style={{
                        width: 46,
                        height: 2,
                        marginTop: 19,
                        backgroundColor: C.line,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: 0,
                          height: 2,
                          width: `${prog(t, at + 0.15, at + 0.45) * 100}%`,
                          backgroundColor: C.ink,
                        }}
                      />
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
