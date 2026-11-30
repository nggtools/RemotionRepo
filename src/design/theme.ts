/**
 * Design tokens for the "Copilot Essentials" learning series.
 * Values were sampled from the series reference video (warm paper background,
 * near-black ink, a single orange accent) and scaled for a 1280×720 canvas.
 */
export const C = {
  bg: '#F4F2EC',
  bgEdge: '#E9E5DC',
  dot: 'rgba(22, 23, 30, 0.055)',
  ink: '#16171E',
  ink2: '#3B3C44',
  muted: '#76777E',
  faint: '#A9A8A2',
  line: '#DAD6CE',
  hairline: '#E7E4DD',
  white: '#FFFFFF',
  paper: '#FCFBF8',
  accent: '#E2760F',
  accentInk: '#B85D06',
  accentSoft: '#FFE8D1',
  taupe: '#6B5D47',
  success: '#1E8E4E',
  successSoft: '#DDF1E4',
  danger: '#C4382F',
  dangerSoft: '#FBE3E0',
  // Excel / Office UI colours (used only inside the reconstructed interface)
  xlGreen: '#107C41',
  xlGreenDark: '#0B5A2F',
  xlSelect: '#1F7A45',
  xlGridLine: '#E1E1E1',
  xlHeaderBg: '#F5F5F5',
  xlHeaderText: '#5E5E5E',
  officeChrome: '#F3F3F3',
  officeText: '#242424',
  officeSubtle: '#616161',
  officeBorder: '#D1D1D1',
  chart: ['#2F6FD0', '#E2760F', '#1E8E4E', '#8A5CC2'],
} as const;

export const FONT = 'Heebo, "Liberation Sans", Arial, sans-serif';

export const CANVAS = {width: 1280, height: 720, fps: 30} as const;

/** Shadows are kept small; large blurs are expensive to render. */
export const SHADOW = {
  card: '0 1px 2px rgba(22,23,30,0.06), 0 8px 24px rgba(22,23,30,0.08)',
  window: '0 2px 6px rgba(22,23,30,0.08), 0 18px 40px rgba(22,23,30,0.12)',
  pop: '0 2px 4px rgba(0,0,0,0.08), 0 10px 22px rgba(0,0,0,0.14)',
} as const;
