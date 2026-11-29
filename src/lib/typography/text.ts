const RTL_CHARACTERS = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/**
 * Detects right-to-left copy (Hebrew, Arabic and related scripts) by
 * counting words, so a sentence that opens with a Latin brand name is
 * still laid out correctly.
 */
export const isRtlText = (text: string): boolean => {
  // Only words that contain letters decide. Numbers and punctuation are
  // neutral, so "6 or 7 digits" in Hebrew is still a right-to-left line.
  const words = text.split(/\s+/).filter((word) => /\p{L}/u.test(word));
  if (words.length === 0) {
    return false;
  }

  return (
    words.filter((word) => RTL_CHARACTERS.test(word)).length > words.length / 2
  );
};

/** Splits copy into words. Animating whole words keeps joined scripts intact. */
export const splitWords = (text: string): string[] =>
  text.split(/\s+/).filter(Boolean);

export type TextDirection = "rtl" | "ltr";

/** Direction of a piece of copy, decided by the majority of its words. */
export const directionOf = (text: string): TextDirection =>
  isRtlText(text) ? "rtl" : "ltr";

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/**
 * Direction of a single word. Returns null for a word that is only
 * punctuation or symbols, which takes the direction of its surroundings.
 * Numbers are left-to-right in every script.
 */
export const wordDirection = (word: string): TextDirection | null => {
  if (RTL_CHARACTERS.test(word)) {
    return "rtl";
  }

  return LETTER_OR_DIGIT.test(word) ? "ltr" : null;
};

export type BidiRun<T> = {
  readonly direction: TextDirection;
  readonly items: readonly T[];
};

/**
 * Groups consecutive words of the same direction into runs.
 *
 * Animating words individually means placing each one in its own box, and a
 * box is laid out in the direction of the line. In a Hebrew line, the two
 * boxes "Machine" and "Learning" would therefore appear in reverse order.
 * Keeping such a phrase together in one left-to-right run preserves its
 * reading order, while the words inside can still be animated one by one.
 *
 * Words without letters or digits (a dash, for example) join the run before
 * them.
 */
export const groupBidiRuns = <T>(
  items: readonly T[],
  getText: (item: T) => string,
  base: TextDirection,
): BidiRun<T>[] => {
  const runs: { direction: TextDirection; items: T[] }[] = [];
  for (const item of items) {
    const direction =
      wordDirection(getText(item)) ?? runs.at(-1)?.direction ?? base;
    const current = runs.at(-1);
    if (current && current.direction === direction) {
      current.items.push(item);
    } else {
      runs.push({ direction, items: [item] });
    }
  }

  return runs;
};
