import {
  CHART,
  DAB,
  FBAR_Y,
  INPUT_CENTER,
  MODE_PILL_CENTER,
  PANE_X,
  SEND_BTN,
  WIN,
  colCenter,
  menuItemCenter,
  rowCenter,
} from '../../../components/excel/layout';
import {CursorTrack, Shot, Viewport} from '../../../components/motion/stage';
import {INSPECT_ROW} from '../data';
import {CUE} from '../timeline';

/** Window drawn at 1024×576, centred under the header band. */
export const VIEWPORT: Viewport = {cx: 640, cy: 364, base: 1024 / WIN.w};

const WIDE = {cx: WIN.w / 2, cy: WIN.h / 2, z: 1};

/* Framing helpers: keep the window edge pinned near the frame edge when zoomed */
const k = (z: number) => VIEWPORT.base * z;
/** cx that puts the window's right edge ~40px from the frame's right edge. */
const rightCx = (z: number) => WIN.w - (640 - 40) / k(z);
/** cx that puts the window's left edge ~40px from the frame's left edge. */
const leftCx = (z: number) => (640 - 40) / k(z);
/** cy that puts the window's bottom edge ~16px above the frame bottom. */
const bottomCy = (z: number) => WIN.h - (720 - 16 - VIEWPORT.cy) / k(z);
const paneShot = (t: number, z: number, dur = 1.1, cy?: number): Shot => ({
  t,
  dur,
  z,
  cx: rightCx(z),
  cy: cy ?? bottomCy(z),
});

/**
 * Camera shots. Each shot starts moving at `t` and settles after `dur`.
 * Zoom (z) is relative to the full-window framing.
 */
export const SHOTS: Shot[] = [
  {t: 0, ...WIDE, z: 0.95},
  // Workbook arrives, then we read the header row
  {t: 23.3, dur: 1.6, ...WIDE},
  {t: 26.6, dur: 2.0, cx: leftCx(1.3), cy: 300, z: 1.3},
  {t: 28.7, dur: 1.2, cx: leftCx(1.95), cy: 252, z: 1.95},
  {t: 36.3, dur: 1.4, cx: leftCx(1.35), cy: 300, z: 1.35},

  // Locate the Copilot button
  {t: 44.9, dur: 0.01, ...WIDE},
  {t: 46.9, dur: 2.2, cx: rightCx(2.2), cy: bottomCy(2.2), z: 2.2},
  {t: 52.0, dur: 1.1, cx: 720, cy: 420, z: 1.25},
  {t: 56.8, dur: 0.9, cx: rightCx(1.95), cy: bottomCy(1.95), z: 1.95},
  // Pane opens
  {t: 58.6, dur: 1.3, cx: 700, cy: 360, z: 1.2},
  paneShot(60.5, 1.32, 1.1),
  paneShot(64.4, 2.25, 1.2),
  // slow push while the input box is explained
  {...paneShot(65.7, 2.45, 5.6), cy: bottomCy(2.45) + 12},
  paneShot(74.0, 1.95, 1.2),

  // Chat only question
  paneShot(99.0, 1.95, 0.01),
  paneShot(108.0, 2.15, 1.0),
  paneShot(117.6, 2.6, 1.2),
  paneShot(123.5, 1.7, 1.1),
  {t: 129.5, dur: 1.0, cx: 600, cy: 345, z: 1.12},
  paneShot(131.6, 1.55, 1.0),
  {t: 136.0, dur: 1.2, ...WIDE, z: 1.02},
  // Comparison table
  paneShot(140.4, 2.1, 1.0),
  paneShot(149.7, 1.75, 1.1),
  // Chart
  {t: 156.9, dur: 1.3, cx: 650, cy: 330, z: 1.06},
  paneShot(162.2, 1.9, 1.0),
  paneShot(166.9, 2.1, 0.8),
  paneShot(175.2, 1.6, 1.1),
  {t: 180.3, dur: 1.3, cx: rightCx(1.1), cy: 345, z: 1.1},
  {t: 187.0, dur: 1.1, cx: CHART.x + CHART.w / 2, cy: CHART.y + CHART.h / 2 + 8, z: 1.75},
  {t: 190.2, dur: 1.0, cx: 560, cy: 230, z: 1.4},
  {t: 192.5, dur: 1.0, cx: CHART.x + CHART.w / 2 - 10, cy: CHART.y + CHART.h / 2 + 80, z: 1.6},

  // Formula
  {t: 200.0, dur: 0.01, cx: leftCx(1.45), cy: 300, z: 1.45},
  {t: 201.6, dur: 1.4, cx: leftCx(1.85), cy: 290, z: 1.85},
  paneShot(210.6, 1.85, 1.1),
  {t: 225.2, dur: 1.2, cx: rightCx(1.1), cy: 340, z: 1.1},
  {t: 229.9, dur: 1.0, cx: leftCx(1.9), cy: rowCenter(INSPECT_ROW) + 46, z: 1.9},
  {t: 233.0, dur: 1.0, cx: leftCx(2.2), cy: FBAR_Y + 128, z: 2.2},
  paneShot(238.3, 1.7, 1.1),
];

const AWAY_SHEET = {x: 700, y: 470};
const chartGrab = {x: CHART.x + 205, y: CHART.y + 150};
const brushBtn = {x: CHART.x + CHART.w + 19, y: CHART.y + CHART.moveDy + 43};
const chartTitle = {x: CHART.x + CHART.w / 2 + 20, y: CHART.y + CHART.moveDy + 17};
const cellInspect = {x: colCenter('F') + 6, y: rowCenter(INSPECT_ROW) + 2};
const nearPill = {x: MODE_PILL_CENTER.x + 40, y: MODE_PILL_CENTER.y + 46};

export const CURSOR: CursorTrack = {
  show: [
    [56.4, 59.9],
    [75.6, 79.4],
    [99.2, 197.0],
    [200.2, 247.3],
  ],
  keys: [
    {t: 0, x: 900, y: 470},
    // click the floating Copilot button
    {t: 57.75, x: DAB.cx + 2, y: DAB.cy + 2, dur: 1.0},
    {t: 59.6, x: 760, y: 430, dur: 0.9},
    // open the mode menu (preview)
    {t: 77.2, x: MODE_PILL_CENTER.x, y: MODE_PILL_CENTER.y, dur: 1.2},
    {t: 79.3, x: nearPill.x, y: nearPill.y, dur: 0.8},
    // choose Chat only
    {t: 104.25, x: MODE_PILL_CENTER.x, y: MODE_PILL_CENTER.y, dur: 0.6},
    {t: 106.9, x: menuItemCenter(2).x, y: menuItemCenter(2).y, dur: 1.1},
    {t: 109.15, x: INPUT_CENTER.x + 20, y: INPUT_CENTER.y, dur: 0.9},
    {t: 111.4, x: INPUT_CENTER.x + 40, y: INPUT_CENTER.y + 34, dur: 0.6},
    {t: 120.3, x: SEND_BTN.x, y: SEND_BTN.y, dur: 0.8},
    {t: 124.6, x: AWAY_SHEET.x, y: AWAY_SHEET.y, dur: 1.0},
    // comparison question
    {t: 141.15, x: INPUT_CENTER.x + 10, y: INPUT_CENTER.y, dur: 0.8},
    {t: 142.6, x: INPUT_CENTER.x + 40, y: INPUT_CENTER.y + 34, dur: 0.5},
    {t: 149.5, x: SEND_BTN.x, y: SEND_BTN.y, dur: 0.6},
    {t: 150.6, x: AWAY_SHEET.x, y: AWAY_SHEET.y, dur: 0.9},
    // switch to Allow editing
    {t: 163.4, x: MODE_PILL_CENTER.x, y: MODE_PILL_CENTER.y, dur: 1.0},
    {t: 165.65, x: menuItemCenter(0).x, y: menuItemCenter(0).y, dur: 1.0},
    {t: 167.5, x: INPUT_CENTER.x + 10, y: INPUT_CENTER.y, dur: 0.8},
    {t: 168.6, x: INPUT_CENTER.x + 40, y: INPUT_CENTER.y + 34, dur: 0.5},
    {t: 174.85, x: SEND_BTN.x, y: SEND_BTN.y, dur: 0.7},
    {t: 176.2, x: 760, y: 300, dur: 0.9},
    // select and edit the chart
    {t: 188.4, x: chartGrab.x, y: chartGrab.y, dur: 1.0},
    {t: 193.3, x: chartGrab.x, y: chartGrab.y, dur: 0.3},
    {t: 194.2, x: chartGrab.x, y: chartGrab.y + CHART.moveDy, dur: 0.85},
    {t: 194.85, x: brushBtn.x, y: brushBtn.y, dur: 0.55},
    {t: 195.55, x: chartTitle.x, y: chartTitle.y, dur: 0.55},
    {t: 196.6, x: chartTitle.x + 30, y: chartTitle.y + 40, dur: 0.6},
    // formula
    {t: 200.2, x: AWAY_SHEET.x, y: AWAY_SHEET.y, dur: 0.01},
    {t: 212.45, x: INPUT_CENTER.x + 10, y: INPUT_CENTER.y, dur: 1.0},
    {t: 213.4, x: INPUT_CENTER.x + 40, y: INPUT_CENTER.y + 34, dur: 0.5},
    {t: 224.75, x: SEND_BTN.x, y: SEND_BTN.y, dur: 0.7},
    {t: 225.8, x: AWAY_SHEET.x, y: AWAY_SHEET.y - 60, dur: 0.9},
    {t: 231.4, x: cellInspect.x, y: cellInspect.y, dur: 1.0},
    {t: 232.6, x: cellInspect.x + 34, y: cellInspect.y + 40, dur: 0.6},
    {t: 240.5, x: INPUT_CENTER.x + 10, y: INPUT_CENTER.y, dur: 1.1},
    {t: 242.7, x: SEND_BTN.x, y: SEND_BTN.y, dur: 0.5},
    {t: 243.6, x: PANE_X - 50, y: 500, dur: 0.8},
  ],
  clicks: [
    CUE.dabClick,
    CUE.modeMenuOpen1,
    CUE.modeMenuOpen2,
    CUE.chatOnlyPick,
    CUE.inputClick1,
    CUE.send1,
    CUE.inputClick2,
    CUE.send2,
    CUE.modeMenuOpen3,
    CUE.editPick,
    CUE.inputClick3,
    CUE.send3,
    CUE.chartClick,
    CUE.styleClick,
    CUE.titleClick,
    CUE.inputClick4,
    CUE.send4,
    CUE.cellClick,
    CUE.explainClick,
    CUE.send5,
  ],
  holds: [[CUE.moveStart - 0.05, CUE.moveEnd]],
};
