/**
 * Facts taken from the paper this video reviews, each with the page it
 * comes from. Everything numeric on screen is read from here.
 *
 * Morey, C. C., & Cowan, N. (2004). When visual and verbal memories
 * compete: Evidence of cross-domain limits in working memory.
 * Psychonomic Bulletin & Review, 11(2), 296-301.
 */
export const paper = {
  citation:
    "Morey & Cowan (2004), Psychonomic Bulletin & Review, 11(2), 296–301",
  title: "When visual and verbal memories compete",
  subtitle: "Evidence of cross-domain limits in working memory",
  journal: "Psychonomic Bulletin & Review, 11(2), 296–301",

  // Method, pp. 297-298.
  participants: 24,
  arraySizes: [4, 6, 8],
  sampleArrayMs: 500,
  retentionMs: 900,
  recitationDigitsPerSecond: 3,

  // Results, pp. 298-299. Percent correct on the visual array task.
  visualAccuracy: {
    noLoad: 91,
    twoDigits: 92,
    phoneNumber: 90,
    sevenDigitsCorrect: 85,
    sevenDigitsError: 74,
  },
  /** Trials on which the digit load was recited without error, in percent. */
  digitRecall: { twoDigits: 98, sevenDigits: 45 },
  /** Trial-by-trial relation between the two tasks, p. 299. */
  covariation: {
    /** Visual accuracy when the seven digits were recalled correctly / incorrectly. */
    visualWhenDigitsCorrect: 84,
    visualWhenDigitsWrong: 72,
    /** Seven-digit recall when the visual response was correct / incorrect. */
    digitsWhenVisualCorrect: 48,
    digitsWhenVisualWrong: 33,
  },

  // Discussion, p. 300. Cowan's k: squares held in visual working memory.
  k: {
    noLoad: 4.9,
    twoDigits: 5.0,
    phoneNumber: 4.8,
    sevenDigitsCorrect: 4.2,
    sevenDigitsError: 2.9,
  },
  /** Cost of a correctly remembered seven-digit load, in squares. */
  costRange: "0.6–0.8",
  /** Seven digits are typically combined into about this many chunks. */
  sevenDigitChunks: 3.5,
} as const;
