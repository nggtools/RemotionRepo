import type { Caption } from "@remotion/captions";

export type CaptionWord = {
  readonly text: string;
  readonly startMs: number;
  readonly endMs: number;
};

export type CaptionPage = {
  readonly startMs: number;
  /** Until when the page stays on screen. */
  readonly endMs: number;
  readonly words: readonly CaptionWord[];
};

export type PageOptions = {
  /** Longest page, in characters. Shorter pages read faster. */
  readonly maxChars?: number;
  readonly maxWords?: number;
  /** A pause at least this long always starts a new page. */
  readonly pauseMs?: number;
  /** How long a page lingers after its last word when a pause follows. */
  readonly lingerMs?: number;
};

const ENDS_SENTENCE = /[.!?…]["')\]]?$/;

/**
 * Groups word-level captions into short pages that are shown one at a time.
 * A page ends at a sentence end, at a pause, or when it is full.
 */
export const paginateCaptions = (
  captions: readonly Caption[],
  {
    maxChars = 30,
    maxWords = 6,
    pauseMs = 450,
    lingerMs = 350,
  }: PageOptions = {},
): CaptionPage[] => {
  const pages: { startMs: number; endMs: number; words: CaptionWord[] }[] = [];
  let current: CaptionWord[] = [];

  const flush = () => {
    if (current.length > 0) {
      pages.push({
        startMs: current[0].startMs,
        endMs: current[current.length - 1].endMs,
        words: current,
      });
      current = [];
    }
  };

  for (const caption of captions) {
    const text = caption.text.trim();
    if (text.length === 0) {
      continue;
    }

    const last = current[current.length - 1];
    if (last) {
      const length = current.reduce(
        (sum, word) => sum + word.text.length + 1,
        0,
      );
      const full =
        length + text.length > maxChars || current.length >= maxWords;
      const paused = caption.startMs - last.endMs >= pauseMs;
      if (full || paused || ENDS_SENTENCE.test(last.text)) {
        flush();
      }
    }

    current.push({ text, startMs: caption.startMs, endMs: caption.endMs });
  }

  flush();

  // A page stays until the next one starts, or lingers briefly before a pause.
  return pages.map((page, index) => {
    const next = pages[index + 1];
    const endMs =
      next && next.startMs - page.endMs < pauseMs
        ? next.startMs
        : page.endMs + lingerMs;
    return { ...page, endMs: next ? Math.min(endMs, next.startMs) : endMs };
  });
};

/** The page on screen at a given time, if any. */
export const pageAt = (
  pages: readonly CaptionPage[],
  ms: number,
): CaptionPage | null =>
  pages.find((page) => ms >= page.startMs && ms < page.endMs) ?? null;

/** The caption words spoken within a time range. */
export const wordsBetween = (
  captions: readonly Caption[],
  fromMs: number,
  toMs: number,
): CaptionWord[] =>
  captions
    .filter((caption) => caption.startMs >= fromMs && caption.startMs < toMs)
    .map((caption) => ({
      text: caption.text.trim(),
      startMs: caption.startMs,
      endMs: caption.endMs,
    }))
    .filter((word) => word.text.length > 0);
