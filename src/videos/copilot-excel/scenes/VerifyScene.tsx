import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon} from '../../../components/brand/Icon';
import {Badge, Card, Chip, Headline, Key, Rise, enter} from '../../../components/concept/kit';
import {C, FONT} from '../../../design/theme';
import {pop, prog, useAbsTime} from '../../../design/time';

const Q = {
  head: 247.1, // "לכן, לפני שאנחנו משתמשים בתוצאות"
  sub: 249.36, // "כדאי לבצע בדיקה קצרה"
  example: 251.26, // "למשל"
  received: 252.76, // "100 פניות"
  handled: 254.08, // "טופלו 80"
  verify: 255.22, // "נוודא"
  pct: 257.54, // "80%"
  partB: 258.0, // "אם Copilot ביצע שינוי שלא רצינו"
  undo: 262.5, // "ביטול הפעולה"
  versions: 263.68, // "שחזור גרסאות"
  depends: 265.22, // "בהתאם לקובץ"
} as const;

const Cell: React.FC<{label: string; value: string; p: number; accent?: boolean}> = ({label, value, p, accent}) => (
  <div style={{width: 150, display: 'flex', flexDirection: 'column', alignItems: 'stretch'}}>
    <div
      style={{
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: accent ? C.accentSoft : '#F3F1EC',
        color: accent ? C.accentInk : C.ink2,
        fontWeight: 700,
        fontSize: 16,
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      {label}
    </div>
    <div
      style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 32,
        fontWeight: 800,
        color: C.ink,
        opacity: p,
        scale: `${0.85 + 0.15 * p}`,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
  </div>
);

export const VerifyScene: React.FC = () => {
  const t = useAbsTime();
  const aOut = 1 - prog(t, Q.partB - 0.1, Q.partB + 0.35);
  const ok = pop(t, Q.pct);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {/* Part A: a quick check */}
      {aOut > 0 ? (
        <AbsoluteFill style={{opacity: aOut}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <Headline t={t} at={Q.head} text="לפני שמשתמשים בתוצאות" size={42} />
            <Headline t={t} at={Q.sub} text="עושים בדיקה קצרה" size={28} weight={600} color={C.accent} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
            <Rise t={t} at={Q.example} dy={14}>
              <div style={{position: 'relative'}}>
                <div style={{position: 'absolute', right: 0, top: -38}}>
                  <Chip tone="light" size={13}>דוגמה</Chip>
                </div>
                <Card style={{overflow: 'hidden', padding: 0}}>
                  <div dir="rtl" style={{display: 'flex'}}>
                    <Cell label="התקבלו" value="100" p={enter(t, Q.received, 0.4)} />
                    <div style={{width: 1, backgroundColor: C.line}} />
                    <Cell label="טופלו" value="80" p={enter(t, Q.handled, 0.4)} />
                    <div style={{width: 1, backgroundColor: C.line}} />
                    <Cell label="אחוז שטופלו" value="80%" p={enter(t, Q.verify + 0.4, 0.45)} accent />
                  </div>
                </Card>
                {/* check badge */}
                <div
                  style={{
                    position: 'absolute',
                    left: -22,
                    bottom: -22,
                    opacity: Math.min(1, ok),
                    scale: `${0.5 + 0.5 * ok}`,
                  }}
                >
                  <Badge icon="check" size={48} bg={C.success} />
                </div>
              </div>
            </Rise>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 488, display: 'flex', justifyContent: 'center'}}>
            <Rise t={t} at={Q.verify} dy={10}>
              <div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 700, color: C.ink2}}>
                <span>80</span>
                <span style={{color: C.muted}}>÷</span>
                <span>100</span>
                <span style={{color: C.muted}}>=</span>
                <span
                  style={{
                    color: C.success,
                    backgroundColor: ok > 0 ? C.successSoft : 'transparent',
                    padding: '2px 10px',
                    borderRadius: 8,
                  }}
                >
                  80%
                </span>
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Part B: undo / version history */}
      {t >= Q.partB ? (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', justifyContent: 'center'}}>
            <Headline t={t} at={Q.partB + 0.1} text="שינוי שלא רצינו? אפשר לחזור אחורה" size={40} accent="לחזור" />
          </div>
          <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', gap: 28}}>
            <Rise t={t} at={Q.undo - 0.4} dy={16}>
              <Card style={{width: 420, height: 250, padding: 24, display: 'flex', flexDirection: 'column', gap: 16}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  <Badge icon="undo" size={48} />
                  <div style={{fontSize: 26, fontWeight: 800}}>ביטול הפעולה</div>
                </div>
                <div style={{fontSize: 17, color: C.ink2, lineHeight: 1.4}}>
                  מבטלים את השינוי האחרון מיד אחרי שבוצע
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto'}}>
                  <span
                    dir="ltr"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 15,
                      fontWeight: 600,
                      padding: '5px 14px',
                      borderRadius: 8,
                      border: `1px solid ${C.line}`,
                    }}
                  >
                    <Icon name="undo" size={15} color={C.ink} />
                    Undo
                  </span>
                  <span style={{color: C.muted, fontSize: 15}}>או</span>
                  <Key>Ctrl + Z</Key>
                </div>
              </Card>
            </Rise>
            <Rise t={t} at={Q.versions - 0.3} dy={16}>
              <Card style={{width: 420, height: 250, padding: 24, display: 'flex', flexDirection: 'column', gap: 16}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  <Badge icon="history" size={48} />
                  <div style={{fontSize: 26, fontWeight: 800}}>שחזור גרסאות</div>
                </div>
                <div style={{fontSize: 17, color: C.ink2, lineHeight: 1.4}}>
                  חוזרים לגרסה קודמת של הקובץ
                </div>
                <div
                  dir="ltr"
                  style={{
                    marginTop: 'auto',
                    alignSelf: 'flex-end',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 15,
                    fontWeight: 600,
                    color: C.ink2,
                  }}
                >
                  File <Icon name="chevronRight" size={14} color={C.muted} /> Info{' '}
                  <Icon name="chevronRight" size={14} color={C.muted} /> Version History
                </div>
              </Card>
            </Rise>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 506, display: 'flex', justifyContent: 'center'}}>
            <Rise t={t} at={Q.depends} dy={10}>
              <div
                dir="rtl"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 20px',
                  borderRadius: 999,
                  backgroundColor: C.paper,
                  border: `1px solid ${C.line}`,
                  fontSize: 17,
                  color: C.ink2,
                }}
              >
                <Icon name="info" size={20} color={C.ink} />
                <b>תלוי בקובץ:</b> היסטוריית גרסאות זמינה לקבצים השמורים ב-OneDrive או ב-SharePoint
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
