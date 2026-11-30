import React from 'react';
import {C, FONT} from '../../design/theme';
import {Icon} from '../brand/Icon';
import {CopilotLogo, ExcelLogo} from '../brand/Logos';
import {LineChart} from './LineChart';
import {
  CHART,
  COLHDR_H,
  COLHDR_Y,
  COLS,
  Col,
  DAB,
  FBAR_H,
  FBAR_Y,
  GRID_Y,
  NAMEBOX_W,
  PANE_X,
  RIBBON_H,
  RIBBON_Y,
  ROWHDR_W,
  SHEETTABS_H,
  SHEETTABS_Y,
  STATUS_H,
  STATUS_Y,
  TABS_H,
  TABS_Y,
  TITLE_H,
  VISIBLE_ROWS,
  WIN,
  colW,
  colX,
  rowH,
  rowY,
} from './layout';

export type CellValue = {text: string; bold?: boolean; tint?: string};
export type CellMap = Partial<Record<string, CellValue>>; // key "C4"

export type ChartState = {
  /** 0..1 frame + axes appear */
  appear: number;
  /** 0..1 line drawing progress */
  draw: number;
  selected: number;
  dy: number;
  styled: number;
  title: string;
  titleCaret: boolean;
  titleEditing: number;
};

export type ExcelState = {
  fileName: string;
  savedLabel: string;
  cells: CellMap;
  selection: {col: Col; row: number} | null;
  formula: string;
  ribbonTab: 'Home';
  contextualTabs: number;
  contextualGlow: number;
  chart: ChartState | null;
  dab: number; // visibility 0..1
  dabPulse: number; // 0..1 ring pulse
  sheetDot: number; // modified-sheet dot
  saveFlash: number;
};

const ui: React.CSSProperties = {
  fontFamily: FONT,
  color: C.officeText,
  position: 'absolute',
};

/* ------------------------------------------------------------------ */

const TitleBar: React.FC<{state: ExcelState}> = ({state}) => (
  <div
    style={{
      ...ui,
      left: 0,
      top: 0,
      width: WIN.w,
      height: TITLE_H,
      backgroundColor: C.officeChrome,
      display: 'flex',
      alignItems: 'center',
      fontSize: 12.5,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 12}}>
      <ExcelLogo size={18} />
      <span style={{color: C.officeSubtle}}>AutoSave</span>
      <span
        style={{
          width: 30,
          height: 15,
          borderRadius: 8,
          border: `1px solid ${C.officeSubtle}`,
          position: 'relative',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 3,
            top: 3,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: C.officeSubtle,
          }}
        />
      </span>
      <span style={{color: C.officeSubtle, fontSize: 11.5}}>Off</span>
      <div
        style={{
          borderRadius: 4,
          padding: 2,
          backgroundColor: `rgba(16,124,65,${0.18 * state.saveFlash})`,
        }}
      >
        <Icon name="save" size={16} color={C.officeSubtle} />
      </div>
      <Icon name="undo" size={16} color={C.officeSubtle} />
      <Icon name="redo" size={16} color={C.faint} />
    </div>
    <div
      style={{
        position: 'absolute',
        left: 292,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 12.5,
      }}
    >
      <span dir="ltr" style={{fontWeight: 600, unicodeBidi: 'isolate'}}>
        {state.fileName}
      </span>
      <span style={{color: C.officeSubtle}}>{state.savedLabel}</span>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 520,
        width: 280,
        height: 24,
        borderRadius: 5,
        backgroundColor: '#FFFFFF',
        border: `1px solid ${C.officeBorder}`,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        paddingLeft: 8,
        color: C.officeSubtle,
      }}
    >
      <Icon name="search" size={13} color={C.officeSubtle} />
      <span style={{fontSize: 12}}>Search</span>
    </div>
    <div
      style={{
        position: 'absolute',
        right: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        color: C.officeSubtle,
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: C.taupe,
          color: '#fff',
          fontSize: 11,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ע
      </span>
      <span style={{width: 10, height: 1.2, backgroundColor: C.officeSubtle}} />
      <span style={{width: 10, height: 10, border: `1.2px solid ${C.officeSubtle}`}} />
      <Icon name="x" size={14} color={C.officeSubtle} stroke={1.6} />
    </div>
  </div>
);

const TABS = ['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Help'];

const TabsRow: React.FC<{state: ExcelState}> = ({state}) => (
  <div
    style={{
      ...ui,
      left: 0,
      top: TABS_Y,
      width: WIN.w,
      height: TABS_H,
      backgroundColor: C.officeChrome,
      display: 'flex',
      alignItems: 'center',
      fontSize: 12.5,
      paddingLeft: 10,
    }}
  >
    {TABS.map((tab) => {
      const active = tab === state.ribbonTab;
      return (
        <div
          key={tab}
          style={{
            padding: '0 9px',
            height: TABS_H,
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            fontWeight: active ? 600 : 400,
            color: active ? C.xlGreenDark : C.officeText,
          }}
        >
          {tab}
          {active ? (
            <span
              style={{
                position: 'absolute',
                left: 9,
                right: 9,
                bottom: 3,
                height: 2.5,
                borderRadius: 2,
                backgroundColor: C.xlGreen,
              }}
            />
          ) : null}
        </div>
      );
    })}
    {state.contextualTabs > 0
      ? ['Chart Design', 'Format'].map((tab, i) => (
          <div
            key={tab}
            style={{
              padding: '0 9px',
              height: TABS_H,
              display: 'flex',
              alignItems: 'center',
              color: C.xlGreen,
              fontWeight: 600,
              borderRadius: 4,
              backgroundColor: `rgba(226,118,15,${0.12 * state.contextualGlow})`,
              outline:
                state.contextualGlow > 0
                  ? `2px solid rgba(226,118,15,${state.contextualGlow})`
                  : 'none',
              outlineOffset: -3,
              opacity: state.contextualTabs,
              translate: `0 ${(1 - state.contextualTabs) * 6 * (i + 1)}px`,
            }}
          >
            {tab}
          </div>
        ))
      : null}
    <div
      style={{
        position: 'absolute',
        right: 12,
        display: 'flex',
        gap: 8,
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          border: `1px solid ${C.officeBorder}`,
          borderRadius: 4,
          padding: '2px 8px',
          backgroundColor: '#fff',
          fontSize: 12,
        }}
      >
        <Icon name="comment" size={13} color={C.officeSubtle} />
        Comments
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          borderRadius: 4,
          padding: '3px 9px',
          backgroundColor: C.xlGreen,
          color: '#fff',
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <Icon name="share" size={13} color="#fff" />
        Share
        <Icon name="chevronDown" size={11} color="#fff" />
      </div>
    </div>
  </div>
);

const Sep = () => (
  <span style={{width: 1, height: 20, backgroundColor: C.officeBorder, margin: '0 6px'}} />
);

const Dropdown: React.FC<{label: string; w: number}> = ({label, w}) => (
  <div
    style={{
      width: w,
      height: 22,
      border: `1px solid ${C.officeBorder}`,
      borderRadius: 3,
      backgroundColor: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 4px 0 6px',
      fontSize: 11.5,
    }}
  >
    {label}
    <Icon name="chevronDown" size={11} color={C.officeSubtle} />
  </div>
);

/**
 * Single-line ("simplified") Home ribbon. When `withCopilot` is set it shows the
 * ribbon-docked Copilot button used in builds without the floating button.
 */
export const RibbonStrip: React.FC<{
  readonly withCopilot?: boolean;
  readonly copilotGlow?: number;
  readonly width?: number;
}> = ({withCopilot = false, copilotGlow = 0, width = WIN.w}) => {
  const g = C.officeSubtle;
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: RIBBON_H,
        backgroundColor: '#FFFFFF',
        borderTop: `1px solid ${C.officeBorder}`,
        borderBottom: `1px solid ${C.officeBorder}`,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 10,
        gap: 9,
        fontFamily: FONT,
        color: C.officeText,
        boxSizing: 'border-box',
      }}
    >
      <Icon name="undo" size={16} color={g} />
      <Icon name="paste" size={16} color={g} />
      <Sep />
      <Dropdown label="Aptos Narrow" w={104} />
      <Dropdown label="11" w={40} />
      <Sep />
      <Icon name="bold" size={15} color={g} />
      <Icon name="italic" size={15} color={g} />
      <Icon name="underline" size={15} color={g} />
      <Sep />
      <Icon name="grid" size={16} color={g} />
      <Icon name="bucket" size={16} color={g} />
      <Sep />
      <Icon name="alignRight" size={16} color={g} />
      <Sep />
      <Dropdown label="General" w={78} />
      <Icon name="percent" size={15} color={g} />
      <Sep />
      <Icon name="sigma" size={16} color={g} />
      <Icon name="sort" size={16} color={g} />
      <Icon name="search" size={15} color={g} />
      <Icon name="dots" size={16} color={g} />
      {withCopilot ? (
        <div
          style={{
            marginLeft: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '3px 8px',
            borderRadius: 5,
            fontSize: 12.5,
            fontWeight: 600,
            backgroundColor: `rgba(226,118,15,${0.12 * copilotGlow})`,
            outline: copilotGlow > 0 ? `2px solid rgba(226,118,15,${copilotGlow})` : 'none',
            outlineOffset: 1,
          }}
        >
          <CopilotLogo size={18} id="rib" />
          Copilot
          <Icon name="chevronDown" size={11} color={g} />
        </div>
      ) : null}
    </div>
  );
};

const FormulaBar: React.FC<{state: ExcelState}> = ({state}) => {
  const name = state.selection ? `${state.selection.col}${state.selection.row}` : 'A1';
  return (
    <div
      style={{
        ...ui,
        left: 0,
        top: FBAR_Y,
        width: WIN.w,
        height: FBAR_H,
        backgroundColor: '#FFFFFF',
        borderBottom: `1px solid ${C.officeBorder}`,
        display: 'flex',
        alignItems: 'center',
        fontSize: 12.5,
      }}
    >
      <div
        style={{
          width: NAMEBOX_W,
          height: 20,
          marginLeft: 6,
          border: `1px solid ${C.officeBorder}`,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 6,
          fontSize: 12,
          boxSizing: 'border-box',
        }}
      >
        {name}
      </div>
      <div
        style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', color: C.faint}}
      >
        <Icon name="x" size={12} color={C.faint} />
        <Icon name="check" size={12} color={C.faint} />
        <span style={{fontStyle: 'italic', fontWeight: 600, color: C.officeSubtle, fontSize: 12.5}}>
          fx
        </span>
      </div>
      <div
        style={{
          height: FBAR_H,
          flex: 1,
          borderLeft: `1px solid ${C.officeBorder}`,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 8,
          fontSize: 13,
          letterSpacing: 0.2,
        }}
      >
        {state.formula}
      </div>
    </div>
  );
};

const Grid: React.FC<{state: ExcelState}> = ({state}) => {
  const sel = state.selection;
  const gridRight = WIN.w;
  const lines: React.ReactNode[] = [];
  // vertical lines
  for (const c of COLS) {
    const x = colX(c) + colW(c);
    lines.push(
      <div
        key={`v${c}`}
        style={{
          position: 'absolute',
          left: x,
          top: COLHDR_Y,
          width: 1,
          height: SHEETTABS_Y - COLHDR_Y,
          backgroundColor: C.xlGridLine,
        }}
      />,
    );
  }
  for (let r = 1; r <= VISIBLE_ROWS + 1; r++) {
    const y = rowY(r) + rowH(r);
    lines.push(
      <div
        key={`h${r}`}
        style={{
          position: 'absolute',
          left: 0,
          top: y,
          width: gridRight,
          height: 1,
          backgroundColor: C.xlGridLine,
        }}
      />,
    );
  }

  const colHeaders = COLS.map((c) => {
    const active = sel?.col === c;
    return (
      <div
        key={`ch${c}`}
        style={{
          position: 'absolute',
          left: colX(c),
          top: COLHDR_Y,
          width: colW(c),
          height: COLHDR_H,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11.5,
          color: active ? C.xlGreenDark : C.xlHeaderText,
          fontWeight: active ? 700 : 400,
          backgroundColor: active ? '#D3E8DA' : C.xlHeaderBg,
          borderBottom: active ? `2px solid ${C.xlSelect}` : `1px solid ${C.officeBorder}`,
          boxSizing: 'border-box',
        }}
      >
        {c}
      </div>
    );
  });

  const rowHeaders: React.ReactNode[] = [];
  for (let r = 1; r <= VISIBLE_ROWS; r++) {
    const active = sel?.row === r;
    rowHeaders.push(
      <div
        key={`rh${r}`}
        style={{
          position: 'absolute',
          left: 0,
          top: rowY(r),
          width: ROWHDR_W,
          height: rowH(r),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11.5,
          color: active ? C.xlGreenDark : C.xlHeaderText,
          fontWeight: active ? 700 : 400,
          backgroundColor: active ? '#D3E8DA' : C.xlHeaderBg,
          borderRight: active ? `2px solid ${C.xlSelect}` : `1px solid ${C.officeBorder}`,
          boxSizing: 'border-box',
        }}
      >
        {r}
      </div>,
    );
  }

  const cells: React.ReactNode[] = [];
  for (const [key, val] of Object.entries(state.cells)) {
    if (!val) {
      continue;
    }
    const m = /^([A-P])(\d+)$/.exec(key);
    if (!m) {
      continue;
    }
    const c = m[1] as Col;
    const r = Number(m[2]);
    if (r > VISIBLE_ROWS) {
      continue;
    }
    const header = r === 1;
    cells.push(
      <div
        key={key}
        dir="rtl"
        style={{
          position: 'absolute',
          left: colX(c) + 1,
          top: rowY(r) + 1,
          width: colW(c) - 1,
          height: rowH(r) - 1,
          display: 'flex',
          alignItems: header ? 'center' : 'flex-end',
          justifyContent: 'flex-start',
          textAlign: 'right',
          padding: header ? '0 5px' : '0 5px 3px',
          boxSizing: 'border-box',
          fontSize: header ? 11.5 : 12.5,
          lineHeight: header ? '14px' : '15px',
          fontWeight: val.bold ? 700 : 400,
          backgroundColor: val.tint,
          overflow: 'hidden',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {val.text}
      </div>,
    );
  }

  const selBox = sel ? (
    <div
      style={{
        position: 'absolute',
        left: colX(sel.col) - 1,
        top: rowY(sel.row) - 1,
        width: colW(sel.col) + 2,
        height: rowH(sel.row) + 2,
        border: `2px solid ${C.xlSelect}`,
        boxSizing: 'border-box',
      }}
    >
      <span
        style={{
          position: 'absolute',
          right: -4,
          bottom: -4,
          width: 6,
          height: 6,
          backgroundColor: C.xlSelect,
          border: '1px solid #fff',
        }}
      />
    </div>
  ) : null;

  return (
    <div style={{...ui, left: 0, top: 0, width: WIN.w, height: WIN.h}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: GRID_Y,
          width: WIN.w,
          height: SHEETTABS_Y - GRID_Y,
          backgroundColor: '#FFFFFF',
        }}
      />
      {cells}
      {lines}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: COLHDR_Y,
          width: ROWHDR_W,
          height: COLHDR_H,
          backgroundColor: C.xlHeaderBg,
          borderRight: `1px solid ${C.officeBorder}`,
          borderBottom: `1px solid ${C.officeBorder}`,
          boxSizing: 'border-box',
        }}
      />
      {colHeaders}
      {rowHeaders}
      {selBox}
    </div>
  );
};

const SheetTabs: React.FC<{state: ExcelState}> = ({state}) => (
  <div
    style={{
      ...ui,
      left: 0,
      top: SHEETTABS_Y,
      width: WIN.w,
      height: SHEETTABS_H,
      backgroundColor: C.officeChrome,
      borderTop: `1px solid ${C.officeBorder}`,
      display: 'flex',
      alignItems: 'center',
      fontSize: 12,
      boxSizing: 'border-box',
    }}
  >
    <div style={{display: 'flex', gap: 6, padding: '0 10px', color: C.faint}}>
      <Icon name="chevronLeft" size={13} color={C.faint} />
      <Icon name="chevronRight" size={13} color={C.faint} />
    </div>
    <div
      dir="rtl"
      style={{
        height: SHEETTABS_H - 1,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '0 16px',
        backgroundColor: '#FFFFFF',
        color: C.xlGreenDark,
        fontWeight: 700,
        borderBottom: `2.5px solid ${C.xlGreen}`,
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      פניות
      {state.sheetDot > 0 ? (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: C.success,
            opacity: state.sheetDot,
          }}
        />
      ) : null}
    </div>
    <div style={{padding: '0 10px'}}>
      <Icon name="plus" size={14} color={C.officeSubtle} />
    </div>
  </div>
);

const StatusBar: React.FC = () => (
  <div
    style={{
      ...ui,
      left: 0,
      top: STATUS_Y,
      width: WIN.w,
      height: STATUS_H,
      backgroundColor: C.officeChrome,
      display: 'flex',
      alignItems: 'center',
      fontSize: 11.5,
      color: C.officeSubtle,
      padding: '0 12px',
      boxSizing: 'border-box',
    }}
  >
    <span>Ready</span>
    <span style={{marginLeft: 18}}>Accessibility: Good to go</span>
    <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10}}>
      <Icon name="grid" size={13} color={C.officeSubtle} />
      <span>−</span>
      <span style={{width: 90, height: 2, backgroundColor: C.faint, position: 'relative'}}>
        <span
          style={{
            position: 'absolute',
            left: 43,
            top: -4,
            width: 4,
            height: 10,
            backgroundColor: C.officeSubtle,
          }}
        />
      </span>
      <span>+</span>
      <span>100%</span>
    </div>
  </div>
);

/** Floating Copilot button in the lower-right corner of the sheet. */
const DynamicActionButton: React.FC<{state: ExcelState}> = ({state}) => {
  if (state.dab <= 0) {
    return null;
  }
  const ring = state.dabPulse;
  return (
    <div
      style={{
        position: 'absolute',
        left: DAB.cx - DAB.r,
        top: DAB.cy - DAB.r,
        width: DAB.r * 2,
        height: DAB.r * 2,
        opacity: state.dab,
        scale: 0.85 + 0.15 * state.dab,
      }}
    >
      {ring > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: -10 * ring,
            borderRadius: 999,
            border: `2px solid rgba(226,118,15,${0.9 * (1 - ring)})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 999,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CopilotLogo size={22} id="dab" />
      </div>
    </div>
  );
};

const ChartObject: React.FC<{chart: ChartState}> = ({chart}) => {
  const sel = chart.selected;
  const handles = sel > 0
    ? [
        [0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1],
      ]
    : [];
  return (
    <div
      style={{
        position: 'absolute',
        left: CHART.x,
        top: CHART.y + chart.dy,
        width: CHART.w,
        height: CHART.h,
        opacity: chart.appear,
        scale: 0.96 + 0.04 * chart.appear,
      }}
    >
      <LineChart
        width={CHART.w}
        height={CHART.h}
        draw={chart.draw}
        styled={chart.styled}
        title={chart.title}
        titleCaret={chart.titleCaret}
        titleEditing={chart.titleEditing}
      />
      {sel > 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: -1,
              border: `1.5px solid rgba(31,122,69,${sel})`,
            }}
          />
          {handles.map(([hx, hy]) => (
            <span
              key={`${hx}-${hy}`}
              style={{
                position: 'absolute',
                left: hx * CHART.w - 4,
                top: hy * CHART.h - 4,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#fff',
                border: `1.5px solid ${C.xlSelect}`,
                opacity: sel,
                boxSizing: 'border-box',
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              left: CHART.w + 8,
              top: 6,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              opacity: sel,
            }}
          >
            {(['plus', 'brush', 'filter'] as const).map((n) => (
              <div
                key={n}
                style={{
                  width: 22,
                  height: 22,
                  backgroundColor: '#fff',
                  border: `1px solid ${C.officeBorder}`,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={n} size={14} color={C.officeSubtle} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */

export const ExcelWindow: React.FC<{
  readonly state: ExcelState;
  /** Overlays drawn in window coordinates, above the grid (below the pane). */
  readonly gridOverlay?: React.ReactNode;
  /** The Copilot pane. */
  readonly pane?: React.ReactNode;
  /** Overlays drawn in window coordinates above everything. */
  readonly topOverlay?: React.ReactNode;
}> = ({state, gridOverlay, pane, topOverlay}) => (
  <div
    style={{
      position: 'relative',
      width: WIN.w,
      height: WIN.h,
      borderRadius: 10,
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
      fontFamily: FONT,
    }}
  >
    <Grid state={state} />
    {state.chart ? <ChartObject chart={state.chart} /> : null}
    {gridOverlay}
    <DynamicActionButton state={state} />
    <SheetTabs state={state} />
    <StatusBar />
    <FormulaBar state={state} />
    <div style={{position: 'absolute', left: 0, top: RIBBON_Y}}>
      <RibbonStrip />
    </div>
    <TabsRow state={state} />
    <TitleBar state={state} />
    {pane}
    {topOverlay}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 10,
        border: `1px solid ${C.officeBorder}`,
        pointerEvents: 'none',
      }}
    />
  </div>
);

export const PANE_LEFT = PANE_X;
