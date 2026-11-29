/**
 * Reads and writes render-settings.json, the one file that holds
 * workspace-level rendering settings that are data rather than code:
 * asset size limits, measured concurrency per composition, and approved
 * exceptions to the 720p / 30 fps standard.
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
    concurrency: { ...stored.concurrency },
    exceptions: { ...stored.exceptions },
  };
};

export const writeSettings = (settings) => {
  writeFileSync(settingsFile, `${JSON.stringify(settings, null, 2)}\n`);
};
