/**
 * Turns the raw faster-whisper result into the files a narration folder
 * holds. These are pure functions: the same input always gives the same
 * output, so every derived file can be rebuilt from transcript.json without
 * transcribing again.
 *
 * All times are whole milliseconds on the timeline of the original audio.
 */

const RTL_CHARACTERS = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const RTL_LANGUAGES = new Set(["he", "iw", "ar", "fa", "ur", "yi"]);

const ms = (seconds) => Math.round(seconds * 1000);

/** Share of words written in a right-to-left script. */
const rtlShare = (words) => {
  const letters = words.filter((word) => /\p{L}/u.test(word));
  if (letters.length === 0) {
    return 0;
  }

  return (
    letters.filter((word) => RTL_CHARACTERS.test(word)).length / letters.length
  );
};

/**
 * Groups segments into paragraphs at pauses, which are natural candidates
 * for scene boundaries.
 */
const buildParagraphs = (segments, pauseMs) => {
  const paragraphs = [];
  for (const segment of segments) {
    const current = paragraphs.at(-1);
    if (current && segment.startMs - current.endMs < pauseMs) {
      current.endMs = segment.endMs;
      current.text = `${current.text} ${segment.text}`.trim();
      current.segmentIds.push(segment.id);
    } else {
      paragraphs.push({
        startMs: segment.startMs,
        endMs: segment.endMs,
        text: segment.text,
        segmentIds: [segment.id],
      });
    }
  }

  return paragraphs.map((paragraph, id) => ({ id, ...paragraph }));
};

/**
 * Whisper splits some words into several timed pieces: "7,000" arrives as
 * "7" and ",000". A piece without a leading space continues the word before
 * it, so the two are joined into one word with the combined time span.
 */
const joinWordPieces = (rawWords) => {
  const words = [];
  for (const piece of rawWords) {
    const text = piece.word.trim();
    if (text.length === 0) {
      continue;
    }

    const continues = words.length > 0 && !/^\s/.test(piece.word);
    if (continues) {
      const previous = words.at(-1);
      previous.text += text;
      previous.endMs = Math.max(previous.endMs, ms(piece.end));
      previous.confidence = Math.min(previous.confidence, piece.probability);
    } else {
      words.push({
        text,
        startMs: ms(piece.start),
        endMs: Math.max(ms(piece.end), ms(piece.start) + 1),
        confidence: piece.probability,
      });
    }
  }

  return words;
};

const normaliseWord = (text) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Applies the corrections of corrections.json to the words.
 *
 * A correction names the word as it was recognised (`heard`), roughly when
 * (`atMs`), and what it should read (`text`). Timings are never changed.
 * The recognised form is kept on the word as `heard`, so a correction can
 * be withdrawn, and corrections survive a new transcription of the same
 * recording.
 */
export const applyCorrections = (
  transcript,
  corrections,
  toleranceMs = 400,
) => {
  const words = transcript.segments.flatMap((segment) => segment.words);
  // Start from what was recognised, so removed corrections are undone.
  for (const word of words) {
    if (word.heard !== undefined) {
      word.text = word.heard;
      delete word.heard;
    }
  }

  const unmatched = [];
  let applied = 0;
  for (const correction of corrections) {
    const target = words
      .filter(
        (word) =>
          word.heard === undefined &&
          normaliseWord(word.text) === normaliseWord(correction.heard ?? "") &&
          Math.abs(word.startMs - correction.atMs) <= toleranceMs,
      )
      .sort(
        (a, b) =>
          Math.abs(a.startMs - correction.atMs) -
          Math.abs(b.startMs - correction.atMs),
      )[0];
    if (
      !target ||
      typeof correction.text !== "string" ||
      correction.text.trim() === ""
    ) {
      unmatched.push(correction);
      continue;
    }

    target.heard = target.text;
    target.text = correction.text.trim();
    applied += 1;
  }

  return { applied, unmatched };
};

/**
 * Recomputes everything that is derived from the words: segment text,
 * paragraphs, full text, direction and statistics. Run after transcribing
 * and again whenever a word has been corrected by hand in transcript.json.
 */
export const refreshTranscript = (
  transcript,
  { paragraphPauseMs = 700 } = {},
) => {
  const segments = transcript.segments
    .filter((segment) => segment.words.length > 0)
    .map((segment, id) => ({
      ...segment,
      id,
      startMs: segment.words[0].startMs,
      endMs: segment.words.at(-1).endMs,
      text: segment.words.map((word) => word.text).join(" "),
    }));

  const allWords = segments.flatMap((segment) => segment.words);
  const share = rtlShare(allWords.map((word) => word.text));
  const confidences = allWords.map((word) => word.confidence);

  return {
    ...transcript,
    direction:
      share > 0.5 || (share === 0 && RTL_LANGUAGES.has(transcript.language))
        ? "rtl"
        : "ltr",
    /** True when both right-to-left and left-to-right words occur. */
    mixedDirection: share > 0.02 && share < 0.98,
    text: segments.map((segment) => segment.text).join(" "),
    stats: {
      segments: segments.length,
      words: allWords.length,
      averageWordConfidence:
        confidences.length > 0
          ? Number(
              (
                confidences.reduce((a, b) => a + b, 0) / confidences.length
              ).toFixed(4),
            )
          : null,
      lowConfidenceWords: confidences.filter((value) => value < 0.5).length,
    },
    paragraphs: buildParagraphs(segments, paragraphPauseMs),
    segments,
  };
};

/** Builds transcript.json from the raw result. */
export const buildTranscript = ({ raw, source, engine, silences }) => {
  const segments = [...raw.segments]
    .sort((a, b) => a.start - b.start)
    .map((segment) => ({
      language: segment.language ?? raw.language,
      confidence: segment.confidence,
      words: joinWordPieces(segment.words),
    }));

  return refreshTranscript({
    version: 1,
    source,
    engine: {
      ...engine,
      detectedLanguage: raw.language,
      detectedLanguageProbability: raw.language_probability,
    },
    /** The main language. In mixed narration each segment has its own. */
    language: raw.language,
    languageSpans: (raw.language_spans ?? []).map((span) => ({
      startMs: ms(span.start),
      endMs: ms(span.end),
      language: span.language,
    })),
    durationMs: source.durationMs,
    segments,
    speech: raw.speech.map((part) => ({
      startMs: ms(part.start),
      endMs: ms(part.end),
    })),
    silences,
  });
};

/**
 * captions.json: one entry per word in the `Caption` shape of
 * @remotion/captions. As in Whisper output, every word except the first
 * starts with a space, which is what `createTikTokStyleCaptions()` expects.
 */
export const toCaptions = (transcript) =>
  transcript.segments
    .flatMap((segment) => segment.words)
    .map((word, index) => ({
      text: index === 0 ? word.text : ` ${word.text}`,
      startMs: word.startMs,
      endMs: word.endMs,
      timestampMs: Math.round((word.startMs + word.endMs) / 2),
      confidence: word.confidence,
    }));

const clock = (totalMs, separator) => {
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1000);
  const millis = totalMs % 1000;
  const pad = (value, length = 2) => String(value).padStart(length, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}${separator}${pad(millis, 3)}`;
};

/**
 * subtitles.srt: cues of at most `maxChars` characters and `maxDurationMs`,
 * broken at sentence punctuation, pauses and segment ends.
 */
export const toSrt = (
  transcript,
  {
    maxChars = 42,
    maxDurationMs = 5000,
    pauseMs = 600,
    minDurationMs = 700,
  } = {},
) => {
  const cues = [];
  let current = null;
  const flush = () => {
    if (current) {
      cues.push(current);
      current = null;
    }
  };

  for (const segment of transcript.segments) {
    for (const word of segment.words) {
      if (current) {
        const tooLong = `${current.text} ${word.text}`.length > maxChars;
        const tooSlow = word.endMs - current.startMs > maxDurationMs;
        const paused = word.startMs - current.endMs > pauseMs;
        if (tooLong || tooSlow || paused) {
          flush();
        }
      }

      if (current) {
        current.text = `${current.text} ${word.text}`;
        current.endMs = word.endMs;
      } else {
        current = { startMs: word.startMs, endMs: word.endMs, text: word.text };
      }

      if (/[.!?…:;]["')\]]?$/.test(word.text)) {
        flush();
      }
    }

    flush();
  }

  return cues
    .map((cue, index) => {
      // Keep very short cues on screen long enough to read, without
      // running into the next one.
      const nextStart = cues[index + 1]?.startMs ?? transcript.durationMs;
      const endMs = Math.max(
        cue.endMs,
        Math.min(cue.startMs + minDurationMs, nextStart - 1),
      );
      return `${index + 1}\n${clock(cue.startMs, ",")} --> ${clock(endMs, ",")}\n${cue.text}\n`;
    })
    .join("\n");
};

/** transcript.txt: one paragraph per block of speech, with its start time. */
export const toText = (transcript) => {
  const stamp = (totalMs) => {
    const minutes = Math.floor(totalMs / 60_000);
    const seconds = Math.floor((totalMs % 60_000) / 1000);
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  return `${transcript.paragraphs
    .map((paragraph) => `[${stamp(paragraph.startMs)}] ${paragraph.text}`)
    .join("\n\n")}\n`;
};
