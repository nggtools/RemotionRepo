import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon} from '../../../components/brand/Icon';
import {Badge, Card, Chip, Headline, enter} from '../../../components/concept/kit';
import {C, FONT} from '../../../design/theme';
import {EASE_IN_OUT, prog, useAbsTime} from '../../../design/time';

const Q = {
  head: 37.2, // "לפני שנתחיל"
  messy: 38.2,
  tidy: 40.7, // "מסודרים"
  header: 42.6, // "כותרת"
} as const;

const HEAD = ['חודש', 'מוקד', 'התקבלו', 'טופלו', 'זמן ממוצע'];
const DATA = [
  ['יוני', 'צפון', '1,240', '1,188', '7.8'],
  ['יוני', 'מרכז', '1,580', '1,502', '8.1'],
  ['', '', '', '', ''],
  ['יוני', 'דרום', '960', '874', '8.4'],
  ['יוני', 'שרון', '820', '797', '6.4'],
];
const CW = 104;
const RH = 38;

/**
 * One table that visibly gets organised: the empty row collapses, cells align,
 * and a header row with clear column names drops in.
 */
export const TipsScene: React.FC = () => {
  const t = useAbsTime();
  const tidy = prog(t, Q.tidy, Q.tidy + 0.8, EASE_IN_OUT);
  const head = prog(t, Q.header, Q.header + 0.7, EASE_IN_OUT);
  const table = enter(t, Q.messy, 0.6);

  // messy offsets per row/col (deterministic), removed as `tidy` → 1
  const jitter = (r: number, c: number) => ((r * 31 + c * 17) % 7) - 3;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: 'absolute', right: 96, top: 108}}>
        <Headline t={t} at={Q.head} text="לפני שמתחילים: מסדרים את הנתונים" size={40} accent="מסדרים" />
      </div>

      {/* Checklist (RTL start side) */}
      <div
        dir="rtl"
        style={{position: 'absolute', right: 96, top: 250, display: 'flex', flexDirection: 'column', gap: 18}}
      >
        {[
          {label: 'הנתונים מסודרים ורציפים', sub: 'בלי שורות ריקות באמצע', at: Q.tidy},
          {label: 'לכל עמודה יש כותרת', sub: 'שמסבירה מה העמודה מכילה', at: Q.header},
        ].map((it) => {
          const p = enter(t, it.at, 0.5);
          return (
            <div
              key={it.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: 0.25 + 0.75 * p,
                translate: `${(1 - p) * -10}px 0`,
              }}
            >
              <Badge icon="check" size={40} bg={p > 0.5 ? C.ink : C.line} />
              <div>
                <div style={{fontSize: 22, fontWeight: 700, color: C.ink}}>{it.label}</div>
                <div style={{fontSize: 16, color: C.muted, marginTop: 2}}>{it.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* The table */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 232,
          opacity: table,
          translate: `0 ${(1 - table) * 16}px`,
        }}
      >
        <Card style={{padding: 16, width: CW * 5 + 34}}>
          <div dir="rtl" style={{position: 'relative'}}>
            {/* header row */}
            <div
              style={{
                display: 'flex',
                height: RH * head,
                overflow: 'hidden',
                borderRadius: 6,
                backgroundColor: C.accentSoft,
                marginBottom: 4 * head,
              }}
            >
              {HEAD.map((h, c) => (
                <div
                  key={h}
                  style={{
                    width: CW,
                    height: RH,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    padding: '0 14px',
                    boxSizing: 'border-box',
                    fontSize: 16,
                    fontWeight: 800,
                    color: C.accentInk,
                    opacity: enter(t, Q.header + 0.25 + c * 0.12, 0.35),
                  }}
                >
                  {h}
                </div>
              ))}
            </div>
            {DATA.map((row, r) => {
              const empty = row.every((v) => v === '');
              const h = empty ? RH * (1 - tidy) : RH;
              return (
                <div
                  key={r}
                  style={{
                    display: 'flex',
                    height: h,
                    overflow: 'hidden',
                    borderTop: `1px solid ${C.hairline}`,
                    backgroundColor: empty ? `rgba(196,56,47,${0.06 * (1 - tidy)})` : 'transparent',
                  }}
                >
                  {row.map((v, c) => (
                    <div
                      key={c}
                      style={{
                        width: CW,
                        height: RH,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        padding: '0 14px',
                        boxSizing: 'border-box',
                        fontSize: 16,
                        color: C.ink2,
                        fontVariantNumeric: 'tabular-nums',
                        translate: `${jitter(r, c) * 4 * (1 - tidy)}px ${jitter(c, r) * 1.5 * (1 - tidy)}px`,
                      }}
                    >
                      {v}
                    </div>
                  ))}
                </div>
              );
            })}
            {/* "no header" warning, before the fix */}
            {head < 1 ? (
              <div
                style={{
                  position: 'absolute',
                  left: -6,
                  top: -44,
                  opacity: (1 - head) * enter(t, Q.messy + 0.5),
                }}
              >
                <Chip tone="light" size={13}>
                  <Icon name="question" size={14} color={C.danger} />
                  מה יש בכל עמודה?
                </Chip>
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};
