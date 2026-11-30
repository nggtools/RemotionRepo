import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/**
 * Heebo (SIL Open Font License) is bundled locally in public/fonts so that
 * rendering never depends on a network font request. loadFont() blocks the
 * render internally (delayRender) until each face is ready.
 */
let requested = false;

export const loadSeriesFonts = () => {
  if (requested) {
    return;
  }
  requested = true;
  loadFont({
    family: 'Heebo',
    url: staticFile('fonts/heebo-hebrew-wght-normal.woff2'),
    weight: '100 900',
    unicodeRange:
      'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',
  });
  loadFont({
    family: 'Heebo',
    url: staticFile('fonts/heebo-latin-wght-normal.woff2'),
    weight: '100 900',
    unicodeRange:
      'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  });
};
