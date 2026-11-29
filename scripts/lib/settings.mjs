/**
 * Reads and writes render-settings.json, the one file that holds
 * workspace-level rendering settings that are data rather than code:
 * asset size limits, transcription defaults, measured concurrency per
 * composition, and approved exceptions to the 720p / 30 fps standard.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
export const settingsFile = path.join(root, "render-settings.json");

const DEFAULTS = {
  assets: {
    /** Images with a longer side than this are resized for rendering. */
    imageLongSide: 1920,
    /** Footage with a shorter side than this is left alone; larger is scaled down. */
    videoShortSide: 720,
    /** Paths under public/ that must always be used at original size. */
    keepOriginal: [],
  },
  transcription: {
    /** Language assumed when `npm run transcribe` is run without --language. */
    defaultLanguage: "he",
    /** Model per language. Other languages use `multilingualModel`. */
    models: {
      he: "ivrit-ai/whisper-large-v3-turbo-ct2",
    },
    /** Standard Whisper model for all other languages and for `auto`. */
    multilingualModel: "large-v3-turbo",
    /** Languages that `--language mixed` chooses between, passage by passage. */
    mixedLanguages: ["he", "en"],
    /** INT8 quantisation: the fastest and smallest option on a CPU. */
    computeType: "int8",
    beamSize: 5,
    /** Below this much free memory, the command warns before it starts. */
    minimumMemoryMb: 3000,
    /** What counts as silence in audio-metadata.json. */
    silence: { thresholdDb: -35, minDurationMs: 400 },
  },
  /** Concurrency measured with `npm run benchmark -- --save`, by composition ID. */
  concurrency: {},
  /** Compositions the owner has approved above 720p or at another frame rate. */
  exceptions: {},
};

export const readSettings = () => {
  let stored = {};
  if (existsSync(settingsFile)) {
    try {
      stored = JSON.parse(readFileSync(settingsFile, "utf8"));
    } catch (error) {
      throw new Error(
        `render-settings.json is not valid JSON: ${error.message}`,
      );
    }
  }

  return {
    assets: { ...DEFAULTS.assets, ...stored.assets },
    transcription: {
      ...DEFAULTS.transcription,
      ...stored.transcription,
      models: {
        ...DEFAULTS.transcription.models,
        ...stored.transcription?.models,
      },
      silence: {
        ...DEFAULTS.transcription.silence,
        ...stored.transcription?.silence,
      },
    },
    concurrency: { ...stored.concurrency },
    exceptions: { ...stored.exceptions },
  };
};

export const writeSettings = (settings) => {
  writeFileSync(settingsFile, `${JSON.stringify(settings, null, 2)}\n`);
};
