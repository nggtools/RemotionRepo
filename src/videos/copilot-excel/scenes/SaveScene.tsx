import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../../../components/brand/Icon';
import {CopilotLogo, ExcelLogo} from '../../../components/brand/Logos';
import {Badge, Card, Headline, Key, Rise, enter} from '../../../components/concept/kit';
import {C, FONT, SHADOW} from '../../../design/theme';
import {pop, prog, useAbsTime} from '../../../design/time';

const Q = {
  head: 267.56, // "לאחר שבדקנו את התוצאות"
  keepWorking: 269.6, // "להמשיך לעבוד"
  save: 270.82, // "ולשמור"
  partB: 272.2, // "ואם אינכם מוצאים"
  missing: 273.62, // "כפתור"
  version: 277.18, // "בגרסת התוכנה"
  license: 278.4, // "ברישיון"
} as const;

export const SaveScene: React.FC = () => {
  const t = useAbsTime();
  const aOut = 1 - prog(t, Q.partB - 0.1, Q.partB + 0.3);
  const saved = prog(t, Q.save + 0.25, Q.save + 0.5);
  const press = Math.max(0, 1 - Math.abs(t - Q.save) / 0.18);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {aOut > 0 ? (
        <AbsoluteFill style={{opacity: aOut}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center'}}>
            <Headline t={t} at={Q.head} text="בדקנו? ממשיכים לעבוד ושומרים כרגיל" size={40} accent="שומרים" />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center'}}>
            <Rise t={t} at={Q.keepWorking - 0.4} dy={14}>
              <div
                style={{
                  width: 640,
                  height: 64,
                  borderRadius: 12,
                  backgroundColor: C.officeChrome,
                  border: `1px solid ${C.officeBorder}`,
                  boxShadow: SHADOW.card,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '0 20px',
                  fontSize: 17,
                  color: C.officeText,
                }}
              >
                <ExcelLogo size={26} />
                <div
                  style={{
                    padding: 6,
                    borderRadius: 8,
                    backgroundColor: `rgba(16,124,65,${0.18 * press + 0.1 * saved})`,
                    scale: `${1 - 0.1 * press}`,
                    outline: `2px solid rgba(226,118,15,${prog(t, Q.save - 0.6, Q.save - 0.3) * (1 - saved)})`,
                  }}
                >
                  <Icon name="save" size={24} color={C.officeSubtle} />
                </div>
                <span dir="ltr" style={{fontWeight: 600, unicodeBidi: 'isolate'}}>
                  פניות מוקדי שירות.xlsx
                </span>
                <span
                  style={{
                    marginLeft: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: C.success,
                    fontWeight: 600,
                    opacity: saved,
                  }}
                >
                  <Icon name="check" size={18} color={C.success} stroke={2.4} />
                  Saved
                </span>
              </div>
            </Rise>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center'}}>
            <Rise t={t} at={Q.save - 0.5} dy={10}>
              <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 18, color: C.ink2}}>
                שמירה רגילה:
                <Key>Ctrl + S</Key>
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}

      {t >= Q.partB ? (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 104, display: 'flex', justifyContent: 'center'}}>
            <Headline t={t} at={Q.partB + 0.1} text="לא מוצאים את כפתור Copilot?" size={42} />
          </div>
          {/* missing button */}
          <div style={{position: 'absolute', left: 640, top: 250, translate: '-50% 0'}}>
            <Rise t={t} at={Q.missing - 0.2} dy={12}>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: 46,
                  border: `2.5px dashed ${C.faint}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  backgroundColor: 'rgba(255,255,255,0.5)',
                }}
              >
                <div style={{opacity: 0.35, filter: 'grayscale(1)'}}>
                  <CopilotLogo size={46} id="missing" />
                </div>
                <div style={{position: 'absolute', right: -10, top: -10, scale: `${pop(t, Q.missing + 0.3)}`}}>
                  <Badge icon="question" size={34} bg={C.accent} />
                </div>
              </div>
            </Rise>
          </div>
          <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', gap: 24}}>
            {(
              [
                {icon: 'windows', title: 'גרסת התוכנה', body: 'האפשרות אינה זמינה בכל גרסה של Excel', at: Q.version},
                {icon: 'lock', title: 'הרישיון', body: 'נדרש רישיון שכולל את Copilot', at: Q.license},
              ] as {icon: IconName; title: string; body: string; at: number}[]
            ).map((r) => (
              <Rise key={r.title} t={t} at={r.at - 0.25} dy={14}>
                <Card style={{width: 380, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16}}>
                  <Badge icon={r.icon} size={46} />
                  <div>
                    <div style={{fontSize: 23, fontWeight: 800}}>{r.title}</div>
                    <div style={{fontSize: 16, color: C.muted, marginTop: 4}}>{r.body}</div>
                  </div>
                </Card>
              </Rise>
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 552, display: 'flex', justifyContent: 'center', opacity: enter(t, Q.license + 0.8)}}>
            <div dir="rtl" style={{fontSize: 16, color: C.muted}}>
              ייתכן שהאפשרות אינה זמינה בגרסה או ברישיון שלכם
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
