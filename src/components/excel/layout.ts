/**
 * Geometry of the reconstructed Excel window, in internal "window pixels".
 * The window is drawn at WIN.w × WIN.h and scaled onto the canvas by the camera.
 * Camera targets, cursor targets and overlays are all derived from these numbers,
 * so the interface, cursor and highlights can never drift apart.
 */
export const WIN = {w: 1200, h: 675} as const;

export const TITLE_H = 36;
export const TABS_Y = TITLE_H;
export const TABS_H = 30;
export const RIBBON_Y = TABS_Y + TABS_H; // 66
export const RIBBON_H = 40;
export const FBAR_Y = RIBBON_Y + RIBBON_H; // 106
export const FBAR_H = 28;
export const COLHDR_Y = FBAR_Y + FBAR_H; // 134
export const COLHDR_H = 20;
export const GRID_Y = COLHDR_Y + COLHDR_H; // 154
export const HEADER_ROW_H = 38;
export const ROW_H = 21;
export const STATUS_H = 24;
export const STATUS_Y = WIN.h - STATUS_H; // 651
export const SHEETTABS_H = 26;
export const SHEETTABS_Y = STATUS_Y - SHEETTABS_H; // 625
export const ROWHDR_W = 32;
export const NAMEBOX_W = 88;

export const PANE_W = 330;
export const PANE_X = WIN.w - PANE_W; // 870
export const PANE_Y = FBAR_Y; // pane sits below the ribbon
export const PANE_BOTTOM = STATUS_Y;

export const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'] as const;
export type Col = (typeof COLS)[number];
const WIDTHS: Record<Col, number> = {
  A: 58, B: 76, C: 78, D: 76, E: 96, F: 92,
  G: 64, H: 64, I: 64, J: 64, K: 64, L: 64, M: 64, N: 64, O: 64, P: 64,
};

export const colW = (c: Col) => WIDTHS[c];
export const colX = (c: Col) => {
  let x = ROWHDR_W;
  for (const k of COLS) {
    if (k === c) {
      return x;
    }
    x += WIDTHS[k];
  }
  return x;
};
export const colCenter = (c: Col) => colX(c) + colW(c) / 2;

export const rowH = (r: number) => (r === 1 ? HEADER_ROW_H : ROW_H);
export const rowY = (r: number) =>
  r === 1 ? GRID_Y : GRID_Y + HEADER_ROW_H + (r - 2) * ROW_H;
export const rowCenter = (r: number) => rowY(r) + rowH(r) / 2;
export const VISIBLE_ROWS = 22;

/* Floating Copilot button (Dynamic Action Button), lower-right of the grid */
export const DAB = {cx: WIN.w - 52, cy: SHEETTABS_Y - 34, r: 21} as const;

/* Copilot pane anatomy (absolute window coordinates) */
export const PANE = {
  headerH: 42,
  inputH: 46,
  inputBottomGap: 12,
  side: 12,
  modeH: 24,
  modeGap: 8,
} as const;
export const INPUT = {
  x: PANE_X + PANE.side,
  w: PANE_W - PANE.side * 2,
  bottom: PANE_BOTTOM - PANE.inputBottomGap,
};
/** Input box centre when it holds a single line. */
export const INPUT_CENTER = {
  x: INPUT.x + INPUT.w / 2,
  y: INPUT.bottom - PANE.inputH / 2,
};
export const SEND_BTN = {x: INPUT.x + INPUT.w - 23, y: INPUT.bottom - 23};
export const PLUS_BTN = {x: INPUT.x + 20, y: INPUT.bottom - 23};
export const MODE_PILL = {
  x: INPUT.x,
  y: INPUT.bottom - PANE.inputH - PANE.modeGap - PANE.modeH,
  h: PANE.modeH,
};
export const MODE_PILL_CENTER = {x: MODE_PILL.x + 62, y: MODE_PILL.y + PANE.modeH / 2 + 3};

/* Mode menu (opens upwards from the mode pill) */
export const MENU = {
  w: 296,
  itemH: 50,
  pad: 6,
  x: INPUT.x,
} as const;
export const MENU_BOTTOM = MODE_PILL.y - 6;
export const MENU_TOP = MENU_BOTTOM - (MENU.itemH * 3 + MENU.pad * 2);
export const menuItemCenter = (i: 0 | 1 | 2) => ({
  x: MENU.x + 110,
  y: MENU_TOP + MENU.pad + MENU.itemH * i + MENU.itemH / 2,
});

/* Line chart created by Copilot */
export const CHART = {
  x: colX('G') + 8,
  y: rowY(2) + 4,
  w: 312,
  h: 228,
  moveDy: 6 * ROW_H,
} as const;
