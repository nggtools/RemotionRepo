import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Icon} from '../../../components/brand/Icon';
import {CopilotLogo} from '../../../components/brand/Logos';
import {
  ActionChips,
  BotBlock,
  CopilotPane,
  Mode,
  ProgressSteps,
  Thinking,
  UserBubble,
} from '../../../components/excel/CopilotPane';
import {CellMap, ExcelState, ExcelWindow, RibbonStrip} from '../../../components/excel/ExcelWindow';
import {
  CHART,
  COLHDR_Y,
  Col,
  DAB,
  FBAR_H,
  FBAR_Y,
  INPUT,
  MENU,
  MODE_PILL,
  NAMEBOX_W,
  PANE,
  PANE_BOTTOM,
  PANE_W,
  PANE_X,
  PANE_Y,
  SEND_BTN,
  colCenter,
  colW,
  colX,
  menuItemCenter,
  rowH,
  rowY,
} from '../../../components/excel/layout';
import {
  CameraLayer,
  Callout,
  CursorSprite,
  camAt,
  caretBlink,
  cursorAt,
  toScreen,
  typed,
} from '../../../components/motion/stage';
import {C, FONT, SHADOW} from '../../../design/theme';
import {EASE_OUT, lerpAt, prog, useAbsTime, window01} from '../../../design/time';
import {
  HEADERS,
  INSPECT_ROW,
  NEW_COLUMN_HEADER,
  ROWS,
  centerAverages,
  fmt1,
  fmtInt,
  octoberTop,
  pct,
  sheetRowOf,
} from '../data';
import {CUE, PROMPTS} from '../timeline';
import {CURSOR, SHOTS, VIEWPORT} from './choreography';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const between = (t: number, a: number, b: number) => t >= a && t < b;

/** Segments of rich text revealed word by word without re-flowing layout. */
type Seg = {text: string; bold?: boolean; ltr?: boolean};
const RevealText: React.FC<{segs: Seg[]; p: number}> = ({segs, p}) => {
  const words: {w: string; bold?: boolean; ltr?: boolean}[] = [];
  for (const s of segs) {
    if (s.ltr) {
      words.push({w: s.text, bold: s.bold, ltr: true});
      continue;
    }
    for (const part of s.text.split(/(\s+)/)) {
      if (part.length > 0) {
        words.push({w: part, bold: s.bold});
      }
    }
  }
  const n = words.length;
  return (
    <>
      {words.map((w, i) => {
        const o = Math.min(1, Math.max(0, p * n * 1.15 - i));
        return (
          <span
            key={i}
            dir={w.ltr ? 'ltr' : undefined}
            style={{
              opacity: o,
              fontWeight: w.bold ? 700 : undefined,
              unicodeBidi: w.ltr ? 'isolate' : undefined,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </>
  );
};

const Cite: React.FC<{n: number; p: number}> = ({n, p}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: '#E3E3E3',
      fontSize: 9.5,
      fontWeight: 700,
      verticalAlign: 4,
      marginInline: 3,
      opacity: p,
    }}
  >
    {n}
  </span>
);

/* ------------------------------------------------------------------ */
/* Sheet content                                                       */
/* ------------------------------------------------------------------ */

const DATA_COLS: Col[] = ['A', 'B', 'C', 'D', 'E'];

const buildCells = (t: number): CellMap => {
  const cells: CellMap = {};
  HEADERS.forEach((h, i) => {
    cells[`${DATA_COLS[i]}1`] = {text: h, bold: true, tint: '#EAF2EC'};
  });
  ROWS.forEach((r, i) => {
    const row = i + 2;
    cells[`A${row}`] = {text: r.month};
    cells[`B${row}`] = {text: r.center};
    cells[`C${row}`] = {text: fmtInt(r.received)};
    cells[`D${row}`] = {text: fmtInt(r.handled)};
    cells[`E${row}`] = {text: fmt1(r.avgMinutes)};
  });
  // New column F, written by Copilot
  if (t >= CUE.colFHeader) {
    const changeTint = 1 - prog(t, 233.2, 234.4);
    const tint = changeTint > 0 ? `rgba(30,142,78,${0.13 * changeTint})` : undefined;
    cells.F1 = {text: NEW_COLUMN_HEADER, bold: true, tint: '#EAF2EC'};
    const fillStart = CUE.colFHeader + 0.3;
    ROWS.forEach((r, i) => {
      const at = fillStart + (i / (ROWS.length - 1)) * (CUE.colFFillEnd - fillStart);
      if (t >= at) {
        cells[`F${i + 2}`] = {text: `${pct(r)}%`, tint};
      }
    });
  }
  return cells;
};

const CHART_TITLE_A = 'זמן טיפול ממוצע לפי חודש';
const CHART_TITLE_B = 'זמני טיפול ממוצעים · יוני–אוקטובר';

const excelStateAt = (t: number): ExcelState => {
  const selection =
    t >= CUE.cellClick ? {col: 'F' as Col, row: INSPECT_ROW} : {col: 'A' as Col, row: 1};
  const formula =
    t >= CUE.cellClick ? `=D${INSPECT_ROW}/C${INSPECT_ROW}` : HEADERS[0];

  let chart: ExcelState['chart'] = null;
  if (t >= CUE.chartDrawStart - 0.2) {
    const editing = window01(t, CUE.titleClick, 197.2, 0.15);
    const titleText =
      t < CUE.titleClick + 0.15
        ? CHART_TITLE_A
        : typed(CHART_TITLE_B, t, CUE.titleClick + 0.15, CUE.titleTypeEnd);
    chart = {
      appear: prog(t, CUE.chartDrawStart - 0.2, CUE.chartDrawStart + 0.4),
      draw: prog(t, CUE.chartDrawStart + 0.2, CUE.chartDrawEnd, Easing.inOut(Easing.quad)),
      selected: window01(t, CUE.chartClick, 197.2, 0.12),
      dy: lerpAt(t, [CUE.moveStart, CUE.moveEnd], [0, CHART.moveDy]),
      styled: prog(t, CUE.styleClick + 0.05, CUE.styleClick + 0.45),
      title: titleText,
      titleCaret: editing > 0.5 && (t < CUE.titleTypeEnd || caretBlink(t)),
      titleEditing: editing,
    };
  }

  const dabPulse = (a: number, b: number) =>
    between(t, a, b) ? ((t - a) % 1.25) / 1.25 : 0;

  return {
    fileName: 'פניות מוקדי שירות.xlsx',
    savedLabel: '- Excel',
    cells: buildCells(t),
    selection,
    formula,
    ribbonTab: 'Home',
    contextualTabs: window01(t, CUE.chartClick + 0.05, 197.2, 0.25),
    contextualGlow: window01(t, CUE.anyChart - 0.4, 192.8, 0.3),
    chart,
    dab: 1 - prog(t, CUE.paneOpen, CUE.paneOpen + 0.3),
    dabPulse: Math.max(dabPulse(CUE.dabPulse, 52.0), dabPulse(56.9, 57.75)),
    sheetDot: prog(t, CUE.chartDrawStart, CUE.chartDrawStart + 0.4),
    saveFlash: 0,
  };
};

/* ------------------------------------------------------------------ */
/* Copilot pane state                                                  */
/* ------------------------------------------------------------------ */

const TYPING: {text: string; start: number; end: number; send: number; focus: number}[] = [
  {text: PROMPTS.p1, start: CUE.type1Start, end: CUE.type1End, send: CUE.send1, focus: CUE.inputClick1},
  {text: PROMPTS.p2, start: CUE.type2Start, end: CUE.type2End, send: CUE.send2, focus: CUE.inputClick2},
  {text: PROMPTS.p3, start: CUE.type3Start, end: CUE.type3End, send: CUE.send3, focus: CUE.inputClick3},
  {text: PROMPTS.p4, start: CUE.type4Start, end: CUE.type4End, send: CUE.send4, focus: CUE.inputClick4},
  {text: PROMPTS.p5, start: CUE.type5Start, end: CUE.type5End, send: CUE.send5, focus: CUE.explainClick},
];

const WORKING: [number, number][] = [
  [CUE.send1, CUE.answer1],
  [CUE.send2, CUE.answer2],
  [CUE.send3, CUE.work3Done],
  [CUE.send4, 228.6],
  [CUE.send5, CUE.answer5],
];

const MENUS: {open: number; close: number; hoverFrom: number; pick: Mode | null}[] = [
  {open: CUE.modeMenuOpen1, close: CUE.modeMenuClose1, hoverFrom: 999, pick: null},
  {open: CUE.modeMenuOpen2, close: CUE.chatOnlyPick + 0.08, hoverFrom: 106.45, pick: 'chat'},
  {open: CUE.modeMenuOpen3, close: CUE.editPick + 0.08, hoverFrom: 165.2, pick: 'edit'},
];

const modeAt = (t: number): Mode =>
  t >= CUE.editPick ? 'edit' : t >= CUE.chatOnlyPick ? 'chat' : 'edit';

const Messages: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  const appear = (a: number) => prog(t, a, a + 0.35);

  // 1 — Chat only question
  if (t >= CUE.send1) {
    out.push(<UserBubble key="u1" text={PROMPTS.p1} appear={appear(CUE.send1)} />);
  }
  if (between(t, CUE.send1 + 0.25, CUE.answer1)) {
    out.push(<Thinking key="w1" t={t} appear={appear(CUE.send1 + 0.25)} />);
  }
  if (t >= CUE.answer1) {
    const p = prog(t, CUE.answer1, CUE.answer1 + 2.6, Easing.linear);
    out.push(
      <BotBlock key="r1" appear={appear(CUE.answer1)}>
        <div>
          <RevealText
            p={p}
            segs={[
              {text: 'בחודש אוקטובר, זמן הטיפול הממוצע הגבוה ביותר היה במוקד '},
              {text: octoberTop.center, bold: true},
              {text: ': '},
              {text: `${fmt1(octoberTop.avgMinutes)} דקות`, bold: true},
              {text: ' בממוצע.'},
            ]}
          />
          <Cite n={1} p={prog(t, CUE.answer1Cite - 0.4, CUE.answer1Cite)} />
        </div>
        <div style={{marginTop: 6, color: '#5A5A5A'}}>
          <RevealText
            p={prog(t, CUE.answer1 + 1.6, CUE.answer1 + 3.2, Easing.linear)}
            segs={[{text: 'במוקדים האחרים: צפון 8.0, מרכז 7.0 ושרון 6.8 דקות.'}]}
          />
        </div>
      </BotBlock>,
    );
  }

  // 2 — Comparison table
  if (t >= CUE.send2) {
    out.push(<UserBubble key="u2" text={PROMPTS.p2} appear={appear(CUE.send2)} />);
  }
  if (between(t, CUE.send2 + 0.25, CUE.answer2)) {
    out.push(<Thinking key="w2" t={t} appear={appear(CUE.send2 + 0.25)} />);
  }
  if (t >= CUE.answer2) {
    const maxMean = Math.max(...centerAverages.map((c) => c.mean));
    const broad = window01(t, CUE.broadPicture, 157.5, 0.3);
    out.push(
      <BotBlock key="r2" appear={appear(CUE.answer2)}>
        <div style={{marginBottom: 7}}>
          <RevealText
            p={prog(t, CUE.answer2, CUE.answer2 + 1.0, Easing.linear)}
            segs={[{text: 'זמן הטיפול הממוצע בכל מוקד (יוני–אוקטובר):'}]}
          />
        </div>
        <div
          style={{
            border: '1px solid #DADADA',
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            outline: broad > 0 ? `2px solid rgba(226,118,15,${broad})` : 'none',
            outlineOffset: 2,
          }}
        >
          <div
            style={{
              display: 'flex',
              backgroundColor: '#F2F2F2',
              fontWeight: 700,
              fontSize: 12,
              padding: '5px 10px',
            }}
          >
            <span style={{flex: 1}}>מוקד</span>
            <span>זמן טיפול ממוצע (דקות)</span>
          </div>
          {centerAverages.map((c, i) => {
            const a = prog(t, CUE.answer2 + 0.5 + i * 0.22, CUE.answer2 + 0.85 + i * 0.22);
            const top = c.mean === maxMean;
            return (
              <div
                key={c.center}
                style={{
                  display: 'flex',
                  padding: '4px 10px',
                  borderTop: '1px solid #EEEEEE',
                  opacity: a,
                  fontWeight: top ? 700 : 400,
                  fontSize: 12.5,
                }}
              >
                <span style={{flex: 1}}>{c.center}</span>
                <span style={{fontVariantNumeric: 'tabular-nums'}}>{fmt1(c.mean)}</span>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 7, opacity: prog(t, CUE.answer2 + 1.6, CUE.answer2 + 2.0)}}>
          הזמן הממוצע הארוך ביותר: <b>מוקד דרום</b>.
        </div>
      </BotBlock>,
    );
  }

  // 3 — Chart (Allow editing)
  if (t >= CUE.send3) {
    out.push(<UserBubble key="u3" text={PROMPTS.p3} appear={appear(CUE.send3)} />);
  }
  if (t >= CUE.work3Start) {
    out.push(
      <BotBlock key="r3" appear={appear(CUE.work3Start)}>
        <ProgressSteps
          t={t}
          title="יוצר תרשים קו"
          steps={[
            {label: 'קורא את נתוני הגיליון', start: CUE.step3a, done: CUE.step3b},
            {label: 'מסכם את זמני הטיפול לפי חודש ומוקד', start: CUE.step3b, done: CUE.step3c},
            {label: 'מוסיף תרשים קו לגיליון', start: CUE.step3c, done: CUE.work3Done},
          ]}
        />
        {t >= CUE.work3Done ? (
          <div style={{marginTop: 8, opacity: appear(CUE.work3Done)}}>
            הוספתי לגיליון תרשים קו שמציג את זמן הטיפול הממוצע בכל מוקד לאורך החודשים.
            <ActionChips appear={appear(CUE.work3Done + 0.3)} />
          </div>
        ) : null}
      </BotBlock>,
    );
  }

  // 4 — New percentage column
  if (t >= CUE.send4) {
    out.push(<UserBubble key="u4" text={PROMPTS.p4} appear={appear(CUE.send4)} />);
  }
  if (t >= CUE.work4Start) {
    out.push(
      <BotBlock key="r4" appear={appear(CUE.work4Start)}>
        <ProgressSteps
          t={t}
          title="מוסיף עמודת אחוזים"
          steps={[
            {label: 'מוסיף את העמודה F', start: 225.4, done: 226.3},
            {label: 'כותב נוסחה בכל שורה', start: 226.3, done: 227.3},
            {label: 'מעצב את התוצאות כאחוזים', start: 227.3, done: 228.6},
          ]}
        />
        {t >= 228.6 ? (
          <div style={{marginTop: 8, opacity: appear(228.6)}}>
            הוספתי את העמודה "{NEW_COLUMN_HEADER}" (F). בכל שורה הנוסחה מחלקת את מספר
            הפניות שטופלו במספר הפניות שהתקבלו.
            <ActionChips appear={appear(228.9)} />
          </div>
        ) : null}
      </BotBlock>,
    );
  }

  // 5 — Explain the formula
  if (t >= CUE.send5) {
    out.push(<UserBubble key="u5" text={PROMPTS.p5} appear={appear(CUE.send5)} />);
  }
  if (between(t, CUE.send5 + 0.15, CUE.answer5)) {
    out.push(<Thinking key="w5" t={t} appear={appear(CUE.send5 + 0.15)} />);
  }
  if (t >= CUE.answer5) {
    const r = ROWS[INSPECT_ROW - 2];
    out.push(
      <BotBlock key="r5" appear={appear(CUE.answer5)}>
        <RevealText
          p={prog(t, CUE.answer5, CUE.answer5 + 1.6, Easing.linear)}
          segs={[
            {text: 'בשפה פשוטה: הנוסחה '},
            {text: `=D${INSPECT_ROW}/C${INSPECT_ROW}`, ltr: true, bold: true},
            {text: ' מחלקת את מספר הפניות שטופלו (עמודה D) במספר הפניות שהתקבלו (עמודה C). '},
            {text: `למשל: ${fmtInt(r.handled)} מתוך ${fmtInt(r.received)} פניות הן ${pct(r)}%.`},
          ]}
        />
      </BotBlock>,
    );
  }
  return <>{out}</>;
};

/* ------------------------------------------------------------------ */
/* Screen-space highlight rectangle                                    */
/* ------------------------------------------------------------------ */

const ScreenRing: React.FC<{
  r: {x: number; y: number; w: number; h: number};
  map: (x: number, y: number) => {x: number; y: number};
  p: number;
  radius?: number;
  pad?: number;
}> = ({r, map, p, radius = 10, pad = 5}) => {
  if (p <= 0) {
    return null;
  }
  const a = map(r.x, r.y);
  const b = map(r.x + r.w, r.y + r.h);
  const grow = (1 - EASE_OUT(p)) * 8;
  return (
    <div
      style={{
        position: 'absolute',
        left: a.x - pad - grow,
        top: a.y - pad - grow,
        width: b.x - a.x + (pad + grow) * 2,
        height: b.y - a.y + (pad + grow) * 2,
        borderRadius: radius,
        border: `2.5px solid ${C.accent}`,
        boxShadow: '0 0 0 5px rgba(226,118,15,0.16)',
        opacity: p,
        boxSizing: 'border-box',
      }}
    />
  );
};

/* ------------------------------------------------------------------ */
/* Main stage                                                          */
/* ------------------------------------------------------------------ */

export const ExcelStage: React.FC = () => {
  const t = useAbsTime();
  const cam = camAt(SHOTS, t);
  const map = (x: number, y: number) => toScreen(cam, VIEWPORT, x, y);
  const state = excelStateAt(t);

  /* --- pane --- */
  const typing = TYPING.find((k) => t >= k.focus - 0.01 && t < k.send);
  const inputText = typing ? typed(typing.text, t, typing.start, typing.end) : '';
  const isTyping = typing ? t >= typing.start && t < typing.end : false;
  const working = WORKING.some(([a, b]) => between(t, a, b));
  const menu = MENUS.find((m) => t >= m.open - 0.01 && t < m.close + 0.3);
  const menuOpen = menu
    ? Math.min(prog(t, menu.open, menu.open + 0.22), 1 - prog(t, menu.close, menu.close + 0.2))
    : 0;
  const menuHover: Mode | null = menu && t >= menu.hoverFrom ? (menu.pick ?? null) : null;
  const sendHover = Math.max(
    window01(t, CUE.sendHover1 + 0.6, CUE.send1 + 0.1, 0.15),
    window01(t, CUE.send2 - 0.15, CUE.send2 + 0.1, 0.1),
    window01(t, CUE.send3 - 0.15, CUE.send3 + 0.1, 0.1),
    window01(t, CUE.send4 - 0.15, CUE.send4 + 0.1, 0.1),
    window01(t, CUE.send5 - 0.1, CUE.send5 + 0.1, 0.05),
  );
  const pillHover = Math.max(
    window01(t, CUE.modeMenuOpen1 - 0.3, CUE.modeMenuOpen1 + 0.2, 0.1),
    window01(t, CUE.modeMenuOpen2 - 0.3, CUE.modeMenuOpen2 + 0.2, 0.1),
    window01(t, CUE.modeMenuOpen3 - 0.3, CUE.modeMenuOpen3 + 0.2, 0.1),
  );

  const pane = (
    <CopilotPane
      open={prog(t, CUE.paneOpen, CUE.paneOpen + 0.7, Easing.bezier(0.16, 1, 0.3, 1))}
      mode={modeAt(t)}
      menuOpen={menuOpen}
      menuHover={menuHover}
      modePillHover={pillHover}
      inputText={inputText}
      inputFocus={typing ? 1 : 0}
      caretOn={isTyping || caretBlink(t)}
      sendState={working ? 'stop' : inputText ? 'ready' : 'empty'}
      sendHover={sendHover}
      welcome={1 - prog(t, CUE.send1, CUE.send1 + 0.3)}
      messages={<Messages t={t} />}
    />
  );

  /* --- window-space overlays under the pane --- */
  const colTint = (c: Col, p: number, strong: boolean) =>
    p > 0 ? (
      <div
        key={`tint${c}`}
        style={{
          position: 'absolute',
          left: colX(c),
          top: rowY(1),
          width: colW(c),
          height: rowY(22) - rowY(1),
          backgroundColor: `rgba(226,118,15,${(strong ? 0.13 : 0.05) * p})`,
        }}
      />
    ) : null;

  const dataCols: [Col, number][] = [
    ['A', CUE.colA],
    ['B', CUE.colB],
    ['C', CUE.colC],
    ['D', CUE.colD],
    ['E', CUE.colE],
  ];
  const tints: React.ReactNode[] = [];
  dataCols.forEach(([c, at], i) => {
    const next = i < 4 ? dataCols[i + 1][1] : 36.6;
    const strong = window01(t, at, next, 0.2);
    const soft = window01(t, at, 36.9, 0.3);
    tints.push(colTint(c, Math.max(strong, soft * 0.999), strong > 0.5));
  });
  // formula scene: received / handled columns
  tints.push(colTint('C', window01(t, CUE.colsCD, 210.8, 0.3), true));
  tints.push(colTint('D', window01(t, CUE.colD2, 210.8, 0.3), true));

  const rowSweep = window01(t, CUE.rowSweep, CUE.colA + 0.2, 0.25);
  const ghost = window01(t, CUE.chartGhost, 162.3, 0.35);
  const gridOverlay = (
    <>
      {tints}
      {rowSweep > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: colX('A'),
            top: rowY(3),
            width: (colX('F') - colX('A')) * prog(t, CUE.rowSweep, CUE.rowSweep + 0.6),
            height: rowH(3),
            backgroundColor: `rgba(226,118,15,${0.2 * rowSweep})`,
            borderRadius: 3,
          }}
        />
      ) : null}
      {ghost > 0 ? (
        <div
          dir="rtl"
          style={{
            position: 'absolute',
            left: CHART.x,
            top: CHART.y,
            width: CHART.w,
            height: CHART.h,
            border: `2px dashed rgba(226,118,15,${ghost})`,
            borderRadius: 8,
            backgroundColor: `rgba(255,232,209,${0.55 * ghost})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            color: C.accentInk,
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: 700,
            opacity: ghost,
          }}
        >
          <Icon name="chart" size={34} color={C.accent} />
          התרשים ייווצר כאן, בתוך הגיליון
        </div>
      ) : null}
    </>
  );

  /* --- cursor --- */
  const cur = cursorAt(CURSOR, t);
  const curScreen = map(cur.x, cur.y);

  /* --- screen-space rings & callouts --- */
  const pillRect = {x: MODE_PILL.x, y: MODE_PILL.y, w: 104, h: MODE_PILL.h};
  const inputRect = {x: INPUT.x, y: INPUT.bottom - PANE.inputH, w: INPUT.w, h: PANE.inputH};
  const sendRect = {x: SEND_BTN.x - 16, y: SEND_BTN.y - 16, w: 32, h: 32};
  const menuItemRect = (i: 0 | 1 | 2) => {
    const c = menuItemCenter(i);
    return {x: MENU.x + MENU.pad, y: c.y - MENU.itemH / 2, w: MENU.w - MENU.pad * 2, h: MENU.itemH};
  };
  const paneRect = {x: PANE_X, y: PANE_Y, w: PANE_W, h: PANE_BOTTOM - PANE_Y};
  const convoRect = {x: PANE_X + 8, y: PANE_Y + 44, w: PANE_W - 16, h: MODE_PILL.y - PANE_Y - 54};
  const chartRect = {x: CHART.x, y: CHART.y, w: CHART.w, h: CHART.h};
  const fbarRect = {x: NAMEBOX_W + 10, y: FBAR_Y + 2, w: 200, h: FBAR_H - 4};
  const fbarRectEnd = fbarRect.x + fbarRect.w + 4;
  const fileRect = {x: 286, y: 7, w: 196, h: 22};
  const citeRow = sheetRowOf(octoberTop);
  const citeRect = {x: colX('A'), y: rowY(citeRow), w: colX('F') - colX('A'), h: rowH(citeRow)};
  const colRect = (c: Col) => ({x: colX(c), y: rowY(1), w: colW(c), h: rowY(22) - rowY(1)});
  const cellRect = (c: Col, r: number) => ({x: colX(c), y: rowY(r), w: colW(c), h: rowH(r)});

  const dabScreen = map(DAB.cx, DAB.cy);
  const pillScreen = map(MODE_PILL.x, MODE_PILL.y + MODE_PILL.h / 2);
  const inputLeft = map(INPUT.x - 6, INPUT.bottom - PANE.inputH / 2);
  const sendTop = map(SEND_BTN.x, SEND_BTN.y - 18);
  const paneLeft = map(PANE_X, 300);
  const convoLeft = map(PANE_X, 430);
  const chartTop = map(CHART.x + CHART.w / 2, CHART.y + CHART.moveDy * prog(t, CUE.moveStart, CUE.moveEnd));
  const chartLeft = map(CHART.x, CHART.y + CHART.moveDy + CHART.h / 2);

  // Column labels during the data walkthrough
  const colLabels = dataCols.map(([c, at], i) => {
    const next = i < 4 ? dataCols[i + 1][1] : 36.5;
    const p = window01(t, at, next + 0.05, 0.2);
    const pos = map(colCenter(c), COLHDR_Y);
    return (
      <Callout key={`cl${c}`} x={pos.x} y={pos.y} side="top" p={p} gap={8}>
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: C.accent,
            fontSize: 12,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {i + 1}
        </span>
        {['החודש', 'שם המוקד', 'פניות שהתקבלו', 'פניות שטופלו', 'זמן טיפול ממוצע'][i]}
      </Callout>
    );
  });

  // Ribbon inset ("in other versions")
  const inset = window01(t, CUE.ribbonInset, CUE.insetOut + 0.4, 0.4);
  const homeGlow = prog(t, CUE.ribbonHome - 0.3, CUE.ribbonHome + 0.2);
  const copilotGlow = prog(t, CUE.ribbonHome + 0.2, CUE.ribbonHome + 0.6);

  // Chart edit checklist
  const editSteps: [string, number][] = [
    ['מיקום', CUE.moveStart],
    ['עיצוב', CUE.styleClick],
    ['כותרת', CUE.titleClick],
  ];
  const editList = window01(t, CUE.moveStart - 0.3, 197.0, 0.25);

  // Formula parts
  const parts = window01(t, CUE.formulaParts, 238.6, 0.25);
  const fParts = map(fbarRectEnd, FBAR_Y + FBAR_H / 2);

  const r = ROWS[INSPECT_ROW - 2];

  return (
    <AbsoluteFill style={{clipPath: 'inset(60px 0 0 0)'}}>
      <CameraLayer cam={cam} vp={VIEWPORT}>
        <div style={{borderRadius: 10, boxShadow: SHADOW.window}}>
          <ExcelWindow state={state} gridOverlay={gridOverlay} pane={pane} />
        </div>
      </CameraLayer>

      {/* Data walkthrough */}
      {colLabels}

      {/* Locate Copilot */}
      <Callout
        x={dabScreen.x - 40}
        y={dabScreen.y}
        side="left"
        p={window01(t, 48.2, 52.1, 0.3)}
      >
        <CopilotLogo size={18} id="co1" />
        סמל Copilot · בפינה הימנית התחתונה
      </Callout>
      {inset > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 640,
            top: 92,
            translate: `-50% ${(1 - EASE_OUT(inset)) * -14}px`,
            opacity: inset,
            width: 700,
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: `1.5px solid ${C.ink}`,
            boxShadow: SHADOW.card,
            padding: '14px 18px 18px',
            fontFamily: FONT,
          }}
        >
          <div
            dir="rtl"
            style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12}}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: C.accentInk,
                backgroundColor: C.accentSoft,
                padding: '3px 10px',
                borderRadius: 999,
              }}
            >
              בגרסאות אחרות
            </span>
            <span style={{fontSize: 17, fontWeight: 700, color: C.ink}}>
              לשונית Home ← כפתור Copilot בסרגל הכלים
            </span>
          </div>
          <div
            style={{
              borderRadius: 8,
              overflow: 'hidden',
              border: `1px solid ${C.officeBorder}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 2,
                padding: '0 8px',
                height: 30,
                alignItems: 'center',
                backgroundColor: C.officeChrome,
                fontSize: 13,
                color: C.officeText,
              }}
            >
              {['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'].map(
                (tab) => (
                  <span
                    key={tab}
                    style={{
                      padding: '3px 9px',
                      borderRadius: 4,
                      fontWeight: tab === 'Home' ? 700 : 400,
                      color: tab === 'Home' ? C.xlGreenDark : C.officeText,
                      borderBottom: tab === 'Home' ? `2.5px solid ${C.xlGreen}` : '2.5px solid transparent',
                      outline: tab === 'Home' && homeGlow > 0 ? `2px solid rgba(226,118,15,${homeGlow})` : 'none',
                      backgroundColor: tab === 'Home' ? `rgba(226,118,15,${0.1 * homeGlow})` : 'transparent',
                    }}
                  >
                    {tab}
                  </span>
                ),
              )}
            </div>
            <div style={{height: 40, overflow: 'hidden', position: 'relative'}}>
              <div style={{position: 'absolute', right: 0, top: 0}}>
                <RibbonStrip withCopilot copilotGlow={copilotGlow} width={820} />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Pane anatomy */}
      <ScreenRing r={paneRect} map={map} p={window01(t, CUE.paneLabel - 0.2, 64.2, 0.3)} radius={8} />
      <Callout x={paneLeft.x - 12} y={paneLeft.y} side="left" p={window01(t, CUE.paneLabel, 64.2, 0.3)}>
        <CopilotLogo size={18} id="co2" />
        חלונית Copilot · כאן מנהלים את השיחה
      </Callout>
      <ScreenRing r={inputRect} map={map} p={window01(t, CUE.inputFocus + 0.6, 73.9, 0.3)} radius={30} />
      <Callout x={inputLeft.x} y={inputLeft.y} side="left" p={window01(t, CUE.inputLabel, 71.4, 0.3)}>
        <Icon name="pencil" size={16} color="#fff" />
        תיבת הטקסט · כותבים כאן את הבקשה
      </Callout>
      <Callout x={inputLeft.x} y={inputLeft.y} side="left" p={window01(t, CUE.likeMessage - 0.2, 73.9, 0.3)}>
        <Icon name="chat" size={16} color="#fff" />
        בדיוק כמו לכתוב הודעה לאדם אחר
      </Callout>
      <ScreenRing r={pillRect} map={map} p={window01(t, 74.6, CUE.modeMenuOpen1 + 0.1, 0.25)} radius={9} />
      <Callout x={pillScreen.x - 14} y={pillScreen.y} side="left" p={window01(t, 75.3, 78.9, 0.3)}>
        תפריט מצבי העבודה
      </Callout>

      {/* Chat only */}
      <Callout
        x={pillScreen.x - 14}
        y={pillScreen.y}
        side="left"
        p={window01(t, 100.2, CUE.modeMenuOpen2 - 0.1, 0.3)}
      >
        <Icon name="chat" size={16} color="#fff" />
        Chat only · שואלים בלי לשנות את הגיליון
      </Callout>
      <ScreenRing r={menuItemRect(2)} map={map} p={window01(t, 106.1, CUE.chatOnlyPick + 0.25, 0.2)} />
      <ScreenRing r={inputRect} map={map} p={window01(t, 108.6, 110.8, 0.25)} radius={30} />
      <ScreenRing r={sendRect} map={map} p={window01(t, CUE.sendHover1, CUE.send1 + 0.2, 0.25)} radius={30} pad={6} />
      <Callout x={sendTop.x + 26} y={sendTop.y} side="top" align="end" p={window01(t, CUE.sendHover1 + 0.3, CUE.send1 + 0.3, 0.3)} gap={20}>
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="arrowUp" size={14} color={C.ink} stroke={2.4} />
        </span>
        כפתור השליחה · מסומן בחץ
      </Callout>
      <ScreenRing r={citeRect} map={map} p={window01(t, CUE.answer1Cite, 133.2, 0.3)} radius={4} pad={3} />
      <Callout
        x={map(colX('F'), rowY(citeRow) + rowH(citeRow) / 2).x + 4}
        y={map(colX('F'), rowY(citeRow) + rowH(citeRow) / 2).y}
        side="right"
        p={window01(t, CUE.answer1Cite + 0.3, 133.2, 0.3)}
        tone="light"
      >
        <Cite n={1} p={1} />
        מקור התשובה: שורה {citeRow}
      </Callout>
      <ScreenRing r={convoRect} map={map} p={window01(t, CUE.sameThread - 0.3, 140.2, 0.3)} radius={10} />
      <Callout x={convoLeft.x - 14} y={convoLeft.y} side="left" p={window01(t, CUE.sameThread, 140.2, 0.3)}>
        <Icon name="chat" size={16} color="#fff" />
        ממשיכים לשאול באותה שיחה
      </Callout>
      <ScreenRing r={fileRect} map={map} p={window01(t, CUE.sameFile - 0.2, 140.2, 0.3)} radius={6} />
      <Callout
        x={map(fileRect.x + fileRect.w / 2, fileRect.y + fileRect.h).x}
        y={map(fileRect.x + fileRect.w / 2, fileRect.y + fileRect.h).y}
        side="bottom"
        p={window01(t, CUE.sameFile, 140.2, 0.3)}
      >
        <Icon name="file" size={16} color="#fff" />
        Copilot כבר יודע באיזה קובץ מדובר
      </Callout>

      {/* Comparison */}
      <Callout x={convoLeft.x - 14} y={convoLeft.y} side="left" p={window01(t, CUE.broadPicture, 157.0, 0.3)}>
        <Icon name="table" size={16} color="#fff" />
        תמונה רחבה: כל המוקדים בטבלה אחת
      </Callout>

      {/* Chart */}
      <ScreenRing r={menuItemRect(0)} map={map} p={window01(t, 165.0, CUE.editPick + 0.25, 0.2)} />
      <Callout x={pillScreen.x - 14} y={pillScreen.y} side="left" p={window01(t, 162.0, CUE.modeMenuOpen3 - 0.1, 0.3)}>
        <Icon name="pencil" size={16} color="#fff" />
        עוברים למצב עריכה: Allow editing
      </Callout>
      <ScreenRing r={convoRect} map={map} p={window01(t, CUE.progressLabel - 0.3, CUE.sheetChanges + 0.1, 0.3)} radius={10} />
      <Callout x={convoLeft.x - 14} y={convoLeft.y} side="left" p={window01(t, CUE.progressLabel, CUE.sheetChanges + 0.1, 0.3)}>
        ההתקדמות מוצגת בחלונית
      </Callout>
      <ScreenRing r={chartRect} map={map} p={window01(t, CUE.sheetChanges, 186.8, 0.3)} radius={6} />
      <Callout x={chartTop.x} y={chartTop.y - 8} side="top" p={window01(t, CUE.sheetChanges, 186.8, 0.3)}>
        השינויים מתבצעים בגיליון עצמו
      </Callout>
      <Callout
        x={map(560, 70).x}
        y={map(560, 70).y}
        side="bottom"
        p={window01(t, CUE.anyChart - 0.2, 192.8, 0.3)}
        gap={26}
      >
        Chart Design · Format: כלי העריכה הרגילים של Excel
      </Callout>
      {editList > 0 ? (
        <div
          dir="rtl"
          style={{
            position: 'absolute',
            left: chartLeft.x - 24,
            top: chartLeft.y,
            translate: '-100% -50%',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: editList,
            fontFamily: FONT,
          }}
        >
          {editSteps.map(([label, at]) => {
            const on = prog(t, at, at + 0.25);
            return (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px 7px 14px',
                  borderRadius: 999,
                  backgroundColor: on > 0.5 ? C.ink : '#FFFFFF',
                  color: on > 0.5 ? '#FFFFFF' : C.muted,
                  border: `1px solid ${on > 0.5 ? C.ink : C.line}`,
                  fontSize: 15,
                  fontWeight: 600,
                  boxShadow: SHADOW.card,
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: on > 0.5 ? C.accent : C.hairline,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on > 0.5 ? <Icon name="check" size={12} color="#fff" stroke={2.6} /> : null}
                </span>
                {label}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Formula */}
      <Callout
        x={map(colCenter('C'), COLHDR_Y).x}
        y={map(colCenter('C'), COLHDR_Y).y}
        side="top"
        p={window01(t, CUE.colsCD, 210.8, 0.3)}
        gap={8}
      >
        פניות שהתקבלו
      </Callout>
      <Callout
        x={map(colCenter('D'), COLHDR_Y + 60).x + 0}
        y={map(colCenter('D'), COLHDR_Y + 60).y}
        side="right"
        p={window01(t, CUE.colD2, 210.8, 0.3)}
        gap={60}
      >
        פניות שטופלו
      </Callout>
      {(() => {
        const p = window01(t, CUE.pctIdea - 0.2, 211.0, 0.35);
        if (p <= 0) {
          return null;
        }
        const pos = map(colX('G') + 6, rowY(2) + 4);
        return (
          <div
            dir="rtl"
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              opacity: p,
              translate: `0 ${(1 - EASE_OUT(p)) * 12}px`,
              backgroundColor: '#FFFFFF',
              border: `1.5px solid ${C.ink}`,
              borderRadius: 14,
              boxShadow: SHADOW.card,
              padding: '12px 16px',
              fontFamily: FONT,
              color: C.ink,
              width: 300,
            }}
          >
            <div style={{fontSize: 13, color: C.muted, fontWeight: 600}}>מה רוצים לדעת?</div>
            <div style={{fontSize: 18, fontWeight: 800, marginTop: 4}}>אחוז הפניות שטופלו</div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 10,
                fontSize: 14.5,
                fontWeight: 600,
              }}
            >
              <span style={{backgroundColor: C.accentSoft, color: C.accentInk, padding: '2px 8px', borderRadius: 6}}>
                שטופלו
              </span>
              <span>÷</span>
              <span style={{backgroundColor: C.accentSoft, color: C.accentInk, padding: '2px 8px', borderRadius: 6}}>
                שהתקבלו
              </span>
              <span>=</span>
              <span>%</span>
            </div>
            <div
              style={{
                marginTop: 10,
                paddingTop: 8,
                borderTop: `1px solid ${C.hairline}`,
                fontSize: 13.5,
                color: C.ink2,
                opacity: prog(t, CUE.noManual, CUE.noManual + 0.4),
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CopilotLogo size={16} id="co3" />
              במקום לכתוב נוסחה בעצמנו — מבקשים מ-Copilot
            </div>
          </div>
        );
      })()}
      <ScreenRing r={colRect('F')} map={map} p={window01(t, CUE.colFHeader, 230.7, 0.3)} radius={4} pad={2} />
      <Callout
        x={map(colCenter('F'), COLHDR_Y).x}
        y={map(colCenter('F'), COLHDR_Y).y}
        side="top"
        p={window01(t, CUE.colFHeader + 0.2, 230.7, 0.3)}
        gap={8}
      >
        <Icon name="sparkle" size={14} color={C.accent} />
        עמודה חדשה (F)
      </Callout>
      <ScreenRing r={fbarRect} map={map} p={window01(t, CUE.formulaBar - 0.2, 238.4, 0.3)} radius={6} pad={3} />
      <Callout x={fParts.x} y={fParts.y} side="right" p={window01(t, CUE.formulaBar, 236.3, 0.3)} gap={12}>
        <span style={{fontStyle: 'italic', fontWeight: 700}}>fx</span>
        שורת הנוסחאות
      </Callout>
      <ScreenRing r={cellRect('D', INSPECT_ROW)} map={map} p={parts} radius={3} pad={2} />
      <ScreenRing r={cellRect('C', INSPECT_ROW)} map={map} p={parts} radius={3} pad={2} />
      {parts > 0 ? (
        <Callout x={fParts.x} y={fParts.y} side="right" p={parts} gap={12} tone="light">
          <span dir="ltr" style={{fontWeight: 800, unicodeBidi: 'isolate'}}>
            =D{INSPECT_ROW}/C{INSPECT_ROW}
          </span>
          <span style={{color: C.muted, fontWeight: 500}}>
            ← {fmtInt(r.handled)} שטופלו ÷ {fmtInt(r.received)} שהתקבלו = {pct(r)}%
          </span>
        </Callout>
      ) : null}
      <Callout
        x={map(PANE_X, 455).x - 14}
        y={map(PANE_X, 455).y}
        side="left"
        p={window01(t, 238.9, CUE.send5, 0.3)}
      >
        <Icon name="question" size={16} color="#fff" />
        לא ברור? מבקשים הסבר בשפה פשוטה
      </Callout>
      {(() => {
        const p = window01(t, CUE.mistakeWarn, 248, 0.35);
        if (p <= 0) {
          return null;
        }
        return (
          <div
            dir="rtl"
            style={{
              position: 'absolute',
              left: 380,
              top: 560,
              translate: `-50% ${(1 - EASE_OUT(p)) * 14}px`,
              opacity: p,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: C.ink,
              color: '#FFFFFF',
              borderRadius: 14,
              padding: '12px 18px',
              fontFamily: FONT,
              fontSize: 19,
              fontWeight: 700,
              boxShadow: SHADOW.pop,
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: C.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="warning" size={19} color="#fff" stroke={2} />
            </span>
            חשוב לזכור: Copilot עשוי לטעות
          </div>
        );
      })()}

      <CursorSprite
        x={curScreen.x}
        y={curScreen.y}
        size={20 * Math.pow(cam.z, 0.35)}
        press={cur.press}
        ripple={cur.ripple}
        visible={cur.visible}
      />
    </AbsoluteFill>
  );
};

