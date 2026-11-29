const RTL_CHARACTERS = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/**
 * Detects right-to-left copy (Hebrew, Arabic and related scripts) by
 * counting words, so a sentence that opens with a Latin brand name is
 * still laid out correctly.
 */
export const isRtlText = (text: string): boolean => {
  const words = text.split(/\s+/).filter(Boolean);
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
