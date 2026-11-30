/**
 * Production timeline for "Copilot ב-Excel".
 *
 * Every value is in SECONDS of narration time and was taken from word-level
 * timestamps of the local Whisper transcription (ivrit-ai/whisper-large-v3-turbo),
 * cross-checked against silence boundaries in the audio. The word each cue is
 * anchored to is noted in the comment so timings stay editable.
 */

export const SERIES = {
  name: 'Copilot Essentials',
  unit: 'יחידה 2',
  // The reference episode (Unit 2, Nugget 4: PowerPoint) names Excel as the next nugget.
  nugget: 'נאגט 5',
  title: 'Copilot ב-Excel',
} as const;

export const AUDIO = {
  src: 'copilot-excel/narration.mp3',
  /** Final visual hold after the last word, in seconds (brief requires ≤ 2 s). */
  tailHold: 1.6,
} as const;

export type SourceKind = 'ui' | 'concept' | 'none';

export type SceneDef = {
  id: string;
  start: number;
  end: number;
  /** Bold section label shown in the header breadcrumb. */
  section: string;
  /** Bottom-left honesty label. */
  source: SourceKind;
};

/**
 * Scene windows. Neighbouring scenes overlap by ~0.4 s for cross-fades.
 * `ui` scenes are reconstructions of the Excel interface, `concept` scenes are
 * explanatory illustrations.
 */
export const SCENES: SceneDef[] = [
  {id: 'intro', start: 0, end: 17.3, section: 'פתיחה', source: 'concept'},
  {id: 'open', start: 16.9, end: 23.7, section: 'פותחים את הקובץ', source: 'ui'},
  {id: 'data', start: 23.3, end: 37.5, section: 'היכרות עם הנתונים', source: 'ui'},
  {id: 'tips', start: 37.1, end: 45.4, section: 'לפני שמתחילים', source: 'concept'},
  {id: 'locate', start: 45.0, end: 78.9, section: 'איפה נמצא Copilot', source: 'ui'},
  {id: 'modes', start: 78.6, end: 99.6, section: 'מצבי העבודה', source: 'concept'},
  {id: 'ask', start: 99.2, end: 196.9, section: 'שואלים את Copilot', source: 'ui'},
  {id: 'formulaCard', start: 196.5, end: 200.6, section: 'יצירת נוסחאות', source: 'concept'},
  {id: 'formula', start: 200.2, end: 247.3, section: 'יצירת נוסחאות', source: 'ui'},
  {id: 'verify', start: 246.9, end: 267.6, section: 'בודקים את התוצאות', source: 'concept'},
  {id: 'save', start: 267.2, end: 282.4, section: 'שמירה וזמינות', source: 'concept'},
  {id: 'summary', start: 282.0, end: 299.2, section: 'סיכום', source: 'concept'},
];

/** Header section changes inside the long UI scene. */
export const SECTION_OVERRIDES: {from: number; section: string}[] = [
  {from: 58.4, section: 'חלונית Copilot'},
  {from: 73.8, section: 'מצבי העבודה'},
  {from: 99.2, section: 'שאלה במצב Chat only'},
  {from: 140.4, section: 'השוואה בטבלה'},
  {from: 156.9, section: 'יצירת תרשים'},
];

/* ------------------------------------------------------------------ */
/* Interaction cues for the reconstructed Excel stage                  */
/* ------------------------------------------------------------------ */

export const CUE = {
  // Data walkthrough
  workbookIn: 24.3,
  rowSweep: 29.0, // "בכל שורה"
  colA: 30.22, // "החודש"
  colB: 31.02, // "שם המוקד"
  colC: 32.28, // "מספר הפניות שהתקבלו"
  colD: 33.92, // "מספר הפניות שטופלו"
  colE: 35.24, // "וזמן הטיפול הממוצע"

  // Locate Copilot
  dabPulse: 46.6, // "הסמל הצבעוני"
  dabCorner: 49.94, // "בפינה התחתונה"
  ribbonInset: 52.18, // "בגרסאות אחרות"
  ribbonHome: 55.86, // "בלשונית בית"
  insetOut: 57.0,
  dabClick: 57.85, // "נלחץ עליו" (audio onset 57.41)

  // Pane
  paneOpen: 58.55, // "בעקבות הלחיצה"
  paneLabel: 60.94, // "חלונית"
  inputFocus: 64.58, // "בתחתית החלונית"
  inputLabel: 66.02, // "תיבה"
  likeMessage: 71.72, // "כמו שאנחנו כותבים הודעה"

  // Mode menu preview
  modeMenuOpen1: 77.3, // "מצבי עבודה" (77.84)
  modeMenuClose1: 79.6,

  // Chat only question
  modeMenuOpen2: 104.35, // "תפריט"
  chatOnlyPick: 107.0, // "chat בלבד"
  inputClick1: 109.25, // "בתוך"
  type1Start: 112.15,
  type1End: 116.7,
  sendHover1: 119.6, // "כפתור השליחה"
  arrowLabel: 122.0, // "ומסומן באמצעות חץ"
  send1: 123.15,
  answer1: 127.6, // "תופיע בחלונית תשובה"
  answer1Cite: 130.0, // "הנתונים שבקובץ"
  sameThread: 133.48, // "להמשיך לשאול"
  sameFile: 138.68, // "באיזה קובץ"

  // Comparison table
  inputClick2: 141.25, // "בתוך תיבת הטקסט"
  type2Start: 143.46,
  type2End: 148.5,
  send2: 149.6, // "נשלח את הבקשה"
  answer2: 151.0,
  oneCenter: 151.88, // "תשובה על מוקד אחד"
  broadPicture: 154.54, // "תמונה רחבה"

  // Chart
  chartGhost: 158.94, // "לתרשים"
  inSheet: 160.12, // "בתוך גיליון"
  modeMenuOpen3: 163.5, // "למצב עריכה" → "באמצעות תפריט"
  editPick: 165.75, // "של Copilot"
  inputClick3: 167.6, // "בתיבת"
  type3Start: 168.76,
  type3End: 173.3,
  send3: 174.95, // "השליחה"
  work3Start: 175.3,
  step3a: 176.5,
  step3b: 178.2, // "בכלים של Excel"
  step3c: 179.7, // "ליצור את התרשים"
  progressLabel: 182.74, // "ההתקדמות"
  chartDrawStart: 181.2,
  sheetChanges: 184.28, // "השינויים"
  chartDrawEnd: 185.8,
  work3Done: 186.1, // "כאשר הפעולה תסתיים"
  chartClick: 188.5, // "התרשים"
  anyChart: 191.3, // "כמו כל תרשים אחר"
  moveStart: 193.35, // "המיקום"
  moveEnd: 194.2,
  styleClick: 194.9, // "העיצוב"
  titleClick: 195.6, // "הכותרת"
  titleTypeEnd: 196.6,

  // Formula
  stageBack: 200.4,
  colsCD: 202.98, // "שהתקבלו"
  colD2: 204.76, // "שטופלו"
  pctIdea: 207.08, // "אחוז"
  noManual: 209.94, // "לכתוב נוסחה בעצמנו"
  inputClick4: 212.55, // "ונכתוב"
  type4Start: 213.46,
  type4End: 222.95,
  send4: 224.85, // "השליחה"
  work4Start: 225.1,
  colFHeader: 228.0, // "נוכל לראות את העמודה"
  colFFillEnd: 229.9,
  cellClick: 231.5, // "התאים"
  formulaBar: 233.7, // "הנוסחאות"
  formulaParts: 236.4, // "שבאמצעותה"
  explainClick: 240.6, // "לחזור ל-Copilot"
  type5Start: 241.0,
  type5End: 242.45,
  send5: 242.75,
  answer5: 243.3,
  mistakeWarn: 244.52, // "חשוב לזכור"
} as const;

/** The exact requests spoken in the narration (typed on screen). */
export const PROMPTS = {
  p1: 'באיזה מוקד שירות היה זמן הטיפול הממוצע הגבוה ביותר בחודש אוקטובר?',
  p2: 'השווה את זמני הטיפול הממוצעים בכל מוקדי השירות והצג את התוצאה בטבלה מסודרת',
  p3: 'צור תרשים קו המציג את השינוי בזמני הטיפול הממוצעים לאורך החודשים',
  p4: 'הוסף עמודה בשם "אחוז הפניות שטופלו". חשב בכל שורה את מספר הפניות שטופלו מתוך מספר הפניות שהתקבלו, והצג את התוצאה באחוזים.',
  // Not spoken verbatim: illustrates "ask it to explain in simple language".
  p5: 'הסבר לי את הנוסחה בעמודה F בשפה פשוטה',
} as const;

export const lastScene = SCENES[SCENES.length - 1];
