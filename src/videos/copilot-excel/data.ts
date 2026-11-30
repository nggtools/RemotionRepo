/**
 * Fictional example data (no real organisational data).
 * One row per month per service centre, exactly the five columns the narration lists.
 */

export const MONTHS = ['יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר'] as const;
export const CENTERS = ['צפון', 'מרכז', 'דרום', 'שרון'] as const;

export type Row = {
  month: (typeof MONTHS)[number];
  center: (typeof CENTERS)[number];
  received: number;
  handled: number;
  avgMinutes: number;
};

// [received, handled, avg minutes] per centre, per month (in CENTERS order)
const RAW: [number, number, number][][] = [
  [[1240, 1188, 7.8], [1580, 1502, 8.1], [960, 874, 8.4], [820, 797, 6.4]],
  [[1310, 1246, 7.9], [1625, 1541, 7.8], [1005, 905, 8.7], [845, 819, 6.6]],
  [[1185, 1139, 7.6], [1490, 1428, 7.5], [1080, 961, 9.0], [790, 770, 6.5]],
  [[1270, 1215, 7.8], [1555, 1487, 7.2], [1120, 986, 9.3], [860, 834, 6.7]],
  [[1345, 1286, 8.0], [1610, 1543, 7.0], [1190, 1041, 9.6], [905, 880, 6.8]],
];

export const ROWS: Row[] = RAW.flatMap((perCenter, mi) =>
  perCenter.map(([received, handled, avgMinutes], ci) => ({
    month: MONTHS[mi],
    center: CENTERS[ci],
    received,
    handled,
    avgMinutes,
  })),
);

export const HEADERS = [
  'חודש',
  'שם המוקד',
  'פניות שהתקבלו',
  'פניות שטופלו',
  'זמן טיפול ממוצע (דקות)',
] as const;

export const NEW_COLUMN_HEADER = 'אחוז הפניות שטופלו';

export const pct = (r: Row) => Math.round((r.handled / r.received) * 100);

export const fmtInt = (n: number) => n.toLocaleString('en-US');
export const fmt1 = (n: number) => n.toFixed(1);

/** Average handling time per centre across all months (simple mean). */
export const centerAverages = CENTERS.map((center) => {
  const rows = ROWS.filter((r) => r.center === center);
  const mean = rows.reduce((s, r) => s + r.avgMinutes, 0) / rows.length;
  return {center, mean: Math.round(mean * 10) / 10};
});

/** Series for the line chart: one line per centre across the months. */
export const chartSeries = CENTERS.map((center) => ({
  center,
  values: MONTHS.map(
    (m) => ROWS.find((r) => r.center === center && r.month === m)!.avgMinutes,
  ),
}));

const october = ROWS.filter((r) => r.month === 'אוקטובר');
export const octoberTop = october.reduce((a, b) =>
  b.avgMinutes > a.avgMinutes ? b : a,
);
/** 1-based sheet row (header is row 1) of a data row. */
export const sheetRowOf = (r: Row) => ROWS.indexOf(r) + 2;

/** The cell the viewer clicks to inspect the generated formula. */
export const INSPECT_ROW = 4; // דרום · יוני → =D4/C4
