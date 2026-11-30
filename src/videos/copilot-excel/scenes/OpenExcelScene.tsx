import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Icon, IconName} from '../../../components/brand/Icon';
import {ExcelLogo} from '../../../components/brand/Logos';
import {WIN} from '../../../components/excel/layout';
import {
  CameraLayer,
  Callout,
  CursorSprite,
  CursorTrack,
  cursorAt,
  toScreen,
} from '../../../components/motion/stage';
import {C, FONT, SHADOW} from '../../../design/theme';
import {EASE_OUT, prog, useAbsTime, window01} from '../../../design/time';
import {VIEWPORT} from '../stage/choreography';

const Q = {
  excelClick: 18.75, // "תוכנת אקסל" 18.70
  appOpen: 18.8,
  openClick: 21.0, // "פתיחה" 20.96
  fileClick: 22.55, // "הקובץ" 22.30
} as const;

const TASKBAR_H = 46;
const TB_Y = WIN.h - TASKBAR_H / 2;
const TB_ICONS: {key: string; icon: IconName | 'excel'}[] = [
  {key: 'start', icon: 'windows'},
  {key: 'search', icon: 'search'},
  {key: 'files', icon: 'folder'},
  {key: 'web', icon: 'globe'},
  {key: 'excel', icon: 'excel'},
  {key: 'settings', icon: 'gear'},
];
const tbX = (i: number) => WIN.w / 2 + (i - (TB_ICONS.length - 1) / 2) * 46;
const EXCEL_ICON = {x: tbX(4), y: TB_Y};

const NAV_W = 170;
const NAV = [
  {label: 'Home', icon: 'home' as IconName, y: 92},
  {label: 'New', icon: 'newDoc' as IconName, y: 132},
  {label: 'Open', icon: 'openFolder' as IconName, y: 172},
];
const OPEN_NAV = {x: 70, y: 172};
const FILE_ROW = {x: 520, y: 156};

const FILES = [
  {name: 'פניות מוקדי שירות.xlsx', where: 'Documents › דוחות שירות', when: 'Yesterday'},
  {name: 'תקציב רבעון 3.xlsx', where: 'Documents › כספים', when: 'Last week'},
  {name: 'מלאי ציוד משרדי.xlsx', where: 'Documents', when: 'Last week'},
  {name: 'דוח נוכחות.xlsx', where: 'Desktop', when: 'Last month'},
];

const TRACK: CursorTrack = {
  show: [[17.1, 23.7]],
  keys: [
    {t: 0, x: 780, y: 360},
    {t: Q.excelClick - 0.08, x: EXCEL_ICON.x + 2, y: EXCEL_ICON.y + 2, dur: 1.1},
    {t: Q.openClick - 0.08, x: OPEN_NAV.x, y: OPEN_NAV.y + 2, dur: 1.2},
    {t: Q.fileClick - 0.08, x: FILE_ROW.x, y: FILE_ROW.y + 4, dur: 0.95},
  ],
  clicks: [Q.excelClick, Q.openClick, Q.fileClick],
};

const Desktop: React.FC<{t: number}> = ({t}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: 'linear-gradient(160deg, #DCE5EE 0%, #E9EDF2 55%, #F1EFEA 100%)',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: TASKBAR_H,
        backgroundColor: 'rgba(248,248,248,0.92)',
        borderTop: '1px solid #D8D8D8',
      }}
    />
    {TB_ICONS.map((ic, i) => {
      const isExcel = ic.key === 'excel';
      const hover = isExcel ? window01(t, Q.excelClick - 0.35, Q.excelClick + 0.4, 0.15) : 0;
      return (
        <div
          key={ic.key}
          style={{
            position: 'absolute',
            left: tbX(i) - 18,
            top: TB_Y - 18,
            width: 36,
            height: 36,
            borderRadius: 6,
            backgroundColor: hover > 0 ? `rgba(0,0,0,${0.07 * hover})` : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {ic.icon === 'excel' ? (
            <ExcelLogo size={26} />
          ) : (
            <Icon name={ic.icon} size={22} color={ic.key === 'start' ? '#2F6FD0' : '#4A4A4A'} />
          )}
        </div>
      );
    })}
  </div>
);

const StartScreen: React.FC<{t: number}> = ({t}) => {
  const onOpen = t >= Q.openClick;
  const fileSel = window01(t, Q.fileClick, 30, 0.1);
  const page = prog(t, Q.openClick, Q.openClick + 0.35);
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: '#FFFFFF', fontFamily: FONT, color: C.officeText}}>
      {/* title strip */}
      <div
        style={{
          height: 36,
          backgroundColor: C.officeChrome,
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: 10,
          fontSize: 13,
        }}
      >
        <ExcelLogo size={18} />
        <span style={{fontWeight: 600}}>Excel</span>
      </div>
      {/* left navigation */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 36,
          bottom: 0,
          width: NAV_W,
          backgroundColor: '#F5F5F5',
          borderRight: `1px solid ${C.officeBorder}`,
        }}
      >
        {NAV.map((n) => {
          const active = (n.label === 'Open') === onOpen && (n.label === 'Home' || n.label === 'Open');
          const hover = n.label === 'Open' ? window01(t, Q.openClick - 0.3, Q.openClick + 0.2, 0.1) : 0;
          return (
            <div
              key={n.label}
              style={{
                position: 'absolute',
                left: 10,
                right: 10,
                top: n.y - 36 - 16,
                height: 32,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 10px',
                fontSize: 14,
                fontWeight: active ? 700 : 400,
                backgroundColor: active ? '#E6F0EA' : hover > 0 ? `rgba(0,0,0,${0.05 * hover})` : 'transparent',
                color: active ? C.xlGreenDark : C.officeText,
              }}
            >
              {active ? (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 7,
                    width: 3,
                    height: 18,
                    borderRadius: 2,
                    backgroundColor: C.xlGreen,
                  }}
                />
              ) : null}
              <Icon name={n.icon} size={17} color={active ? C.xlGreenDark : C.officeSubtle} />
              {n.label}
            </div>
          );
        })}
        {['Account', 'Feedback', 'Options'].map((l, i) => (
          <div
            key={l}
            style={{position: 'absolute', left: 30, bottom: 26 + (2 - i) * 32, fontSize: 13.5, color: C.officeSubtle}}
          >
            {l}
          </div>
        ))}
      </div>

      {/* Home page */}
      <div style={{position: 'absolute', left: NAV_W + 34, top: 60, right: 30, opacity: 1 - page}}>
        <div style={{fontSize: 24, fontWeight: 600}}>Good morning</div>
        <div style={{display: 'flex', gap: 16, marginTop: 20}}>
          {['Blank workbook', 'Welcome to Excel', 'Monthly budget'].map((n, i) => (
            <div key={n} style={{width: 150}}>
              <div
                style={{
                  height: 96,
                  border: `1px solid ${C.officeBorder}`,
                  borderRadius: 4,
                  backgroundColor: i === 0 ? '#FFFFFF' : '#F3F7F4',
                  backgroundImage:
                    i === 0
                      ? 'linear-gradient(#ECECEC 1px, transparent 1px), linear-gradient(90deg, #ECECEC 1px, transparent 1px)'
                      : undefined,
                  backgroundSize: '30px 16px',
                }}
              />
              <div style={{fontSize: 12.5, marginTop: 6}}>{n}</div>
            </div>
          ))}
        </div>
        <div style={{fontSize: 15, fontWeight: 600, marginTop: 30}}>Recent</div>
        <div style={{marginTop: 8, borderTop: `1px solid ${C.officeBorder}`}}>
          {FILES.slice(0, 3).map((f) => (
            <div key={f.name} style={{display: 'flex', alignItems: 'center', gap: 10, height: 38, fontSize: 13}}>
              <ExcelLogo size={20} />
              <span dir="ltr" style={{unicodeBidi: 'isolate'}}>{f.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Open page */}
      {page > 0 ? (
        <div style={{position: 'absolute', left: NAV_W + 34, top: 60, right: 30, opacity: page}}>
          <div style={{fontSize: 24, fontWeight: 600}}>Open</div>
          <div style={{display: 'flex', marginTop: 20, gap: 30}}>
            <div style={{width: 170, display: 'flex', flexDirection: 'column', gap: 4}}>
              {[
                {l: 'Recent', i: 'history' as IconName},
                {l: 'Shared with Me', i: 'user' as IconName},
                {l: 'OneDrive', i: 'cloud' as IconName},
                {l: 'This PC', i: 'file' as IconName},
                {l: 'Browse', i: 'folder' as IconName},
              ].map((x, i) => (
                <div
                  key={x.l}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    height: 34,
                    padding: '0 10px',
                    borderRadius: 6,
                    fontSize: 13.5,
                    backgroundColor: i === 0 ? '#E6F0EA' : 'transparent',
                    fontWeight: i === 0 ? 700 : 400,
                  }}
                >
                  <Icon name={x.i} size={16} color={C.officeSubtle} />
                  {x.l}
                </div>
              ))}
            </div>
            <div style={{flex: 1}}>
              <div
                style={{
                  display: 'flex',
                  fontSize: 12,
                  color: C.officeSubtle,
                  padding: '0 10px 6px',
                  borderBottom: `1px solid ${C.officeBorder}`,
                }}
              >
                <span style={{flex: 1}}>Name</span>
                <span style={{width: 120}}>Date modified</span>
              </div>
              {FILES.map((f, i) => {
                const sel = i === 0 ? fileSel : 0;
                const hover = i === 0 ? window01(t, Q.fileClick - 0.35, Q.fileClick + 0.1, 0.1) : 0;
                return (
                  <div
                    key={f.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      height: 50,
                      padding: '0 10px',
                      borderRadius: 6,
                      backgroundColor:
                        sel > 0 ? `rgba(16,124,65,${0.12 * sel})` : hover > 0 ? `rgba(0,0,0,${0.05 * hover})` : 'transparent',
                    }}
                  >
                    <ExcelLogo size={24} />
                    <div style={{flex: 1}}>
                      <div dir="ltr" style={{fontSize: 14, fontWeight: 600, unicodeBidi: 'isolate'}}>
                        {f.name}
                      </div>
                      <div dir="ltr" style={{fontSize: 11.5, color: C.officeSubtle, unicodeBidi: 'isolate'}}>
                        {f.where}
                      </div>
                    </div>
                    <span style={{width: 120, fontSize: 12.5, color: C.officeSubtle}}>{f.when}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const OpenExcelScene: React.FC = () => {
  const t = useAbsTime();
  const cam = {cx: WIN.w / 2, cy: WIN.h / 2, z: 0.95};
  const map = (x: number, y: number) => toScreen(cam, VIEWPORT, x, y);
  const app = prog(t, Q.appOpen, Q.appOpen + 0.55, EASE_OUT);
  const cur = cursorAt(TRACK, t);
  const cs = map(cur.x, cur.y);

  const excelIcon = map(EXCEL_ICON.x, EXCEL_ICON.y - 22);
  const openNav = map(NAV_W, OPEN_NAV.y);
  const fileRow = map(FILE_ROW.x + 240, FILE_ROW.y + 25);

  return (
    <AbsoluteFill>
      <CameraLayer cam={cam} vp={VIEWPORT}>
        <div
          style={{
            position: 'relative',
            width: WIN.w,
            height: WIN.h,
            borderRadius: 10,
            overflow: 'hidden',
            boxShadow: SHADOW.window,
            border: `1px solid ${C.officeBorder}`,
          }}
        >
          <Desktop t={t} />
          {app > 0 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: app,
                transformOrigin: `${EXCEL_ICON.x}px ${EXCEL_ICON.y}px`,
                scale: `${0.2 + 0.8 * app}`,
              }}
            >
              <StartScreen t={t} />
            </div>
          ) : null}
        </div>
      </CameraLayer>

      <Callout x={excelIcon.x} y={excelIcon.y} side="top" p={window01(t, 17.6, Q.excelClick + 0.2, 0.25)}>
        <ExcelLogo size={18} />
        פותחים את Excel
      </Callout>
      <Callout x={openNav.x + 10} y={openNav.y} side="right" p={window01(t, 20.3, 21.9, 0.25)}>
        <Icon name="openFolder" size={16} color="#fff" />
        Open · פתיחה
      </Callout>
      <Callout x={fileRow.x} y={fileRow.y} side="bottom" p={window01(t, 21.9, 23.5, 0.25)}>
        <Icon name="file" size={16} color="#fff" />
        הקובץ שאיתו נעבוד
      </Callout>

      <CursorSprite
        x={cs.x}
        y={cs.y}
        size={20}
        press={cur.press}
        ripple={cur.ripple}
        visible={cur.visible}
      />
    </AbsoluteFill>
  );
};
