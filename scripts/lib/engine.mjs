/**
 * Shared rendering engine for render.mjs, stills.mjs and benchmark.mjs.
 *
 * One process bundles the project once and opens one browser, then reuses
 * both for every composition lookup, still and video it produces.
 *
 * These scripts call the Remotion Node.js APIs, which do not read
 * remotion.config.ts. Every rendering setting therefore lives in this file.
 */
import { bundle } from "@remotion/bundler";
import {
  ensureBrowser,
  getCompositions,
  openBrowser,
} from "@remotion/renderer";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSettings } from "./settings.mjs";
import { availableMemoryMb, cpuCount } from "./system.mjs";

export const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

/** The three delivery formats. 720p is the default and the maximum. */
export const FORMATS = {
  landscape: { width: 1280, height: 720 },
  portrait: { width: 720, height: 1280 },
  square: { width: 720, height: 720 },
};

/** Short side, in pixels, of the largest output produced without an explicit request. */
export const DEFAULT_RESOLUTION = 720;

export const DEFAULT_FPS = 30;

/** Settings shared by both profiles: MP4, H.264 video, AAC audio at 128 kbps. */
export const ENCODING = {
  codec: "h264",
  audioCodec: "aac",
  audioBitrate: "128k",
  pixelFormat: "yuv420p",
};

/**
 * The two standard rendering profiles.
 * `relativeScale` is applied on top of the final output size, so a Quick
 * Preview is always half the width and height of the Final Render.
 */
export const PROFILES = {
  preview: {
    label: "Quick Preview",
    relativeScale: 0.5,
    crf: 28,
    x264Preset: "ultrafast",
  },
  final: {
    label: "Final Render",
    relativeScale: 1,
    crf: 23,
    x264Preset: "veryfast",
  },
};

export class RenderError extends Error {}

const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

// --- Concurrency -----------------------------------------------------------

/**
 * Memory budget, from `npm run benchmark` measurements at 720p (CLAUDE.md
 * lists them). A composition with 1080p footage used about 1.4 GB with one
 * browser tab and about 400 MB more per extra tab; text-and-graphics
 * compositions used far less. The budget is set above the footage case.
 */
export const MEMORY_BASE_MB = 1500;
export const MEMORY_PER_TAB_MB = 600;

/**
 * The largest concurrency that has been benchmarked. Larger machines stay at
 * this value until `npm run benchmark` shows that more tabs help there.
 */
export const MAX_AUTOMATIC_CONCURRENCY = 4;

/**
 * Chooses how many browser tabs render in parallel. More is not always
 * faster: with heavy footage, extra tabs measured slower and used several
 * times the memory. In order of precedence:
 *
 * 1. An explicit request (`--concurrency` or RENDER_CONCURRENCY).
 * 2. A value measured for this composition and saved by
 *    `npm run benchmark -- --save` in render-settings.json.
 * 3. Automatic: one tab per CPU core, up to MAX_AUTOMATIC_CONCURRENCY.
 *
 * Every choice is capped by the CPU core count, which Remotion enforces.
 * Saved and automatic values are also capped by available memory.
 */
export const pickConcurrency = ({ requested, compositionId } = {}) =>
  chooseConcurrency({
    cores: cpuCount(),
    memoryMb: availableMemoryMb(),
    requested: requested ?? process.env.RENDER_CONCURRENCY,
    saved: compositionId ? savedConcurrency(compositionId) : null,
  });

/** The decision itself, separated from the machine so it can be verified. */
export const chooseConcurrency = ({
  cores,
  memoryMb,
  requested,
  saved = null,
}) => {
  const byMemory = Math.max(
    1,
    Math.floor((memoryMb - MEMORY_BASE_MB) / MEMORY_PER_TAB_MB),
  );
  const machine = `${cores} CPU cores, ${memoryMb} MB available`;

  if (requested !== undefined && requested !== "") {
    const parsed = Number(requested);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new RenderError(
        `Invalid concurrency "${requested}". Use a whole number of 1 or more.`,
      );
    }

    return {
      value: Math.min(parsed, cores),
      reason:
        (parsed > cores
          ? `requested ${parsed}, limited to the core count`
          : "requested explicitly") +
        (Math.min(parsed, cores) > byMemory
          ? "; above the memory guideline for this machine"
          : ""),
      cores,
      memoryMb,
    };
  }

  if (saved !== null) {
    return {
      value: Math.max(1, Math.min(saved, cores, byMemory)),
      reason: `benchmarked value ${saved} from render-settings.json; ${machine}`,
      cores,
      memoryMb,
    };
  }

  const byCpu = Math.min(cores, MAX_AUTOMATIC_CONCURRENCY);
  return {
    value: Math.max(1, Math.min(byCpu, byMemory)),
    reason: machine + (byMemory < byCpu ? ", limited by memory" : ""),
    cores,
    memoryMb,
  };
};

/** Looks up a saved value by exact composition ID, then by project prefix. */
const savedConcurrency = (compositionId) => {
  const { concurrency } = readSettings();
  const key = Object.keys(concurrency)
    .filter(
      (candidate) =>
        compositionId === candidate ||
        compositionId.startsWith(`${candidate}-`),
    )
    .sort((a, b) => b.length - a.length)[0];
  const value = key === undefined ? null : Number(concurrency[key]);
  return Number.isInteger(value) && value >= 1 ? value : null;
};

// --- Output size -----------------------------------------------------------

const even = (value) => Math.round(value / 2) * 2;

/**
 * Works out the render scale and the resulting pixel size.
 *
 * The final output never exceeds `resolution` on its short side (720 unless
 * the owner explicitly asked for more). A composition that is larger is
 * scaled down; a smaller one is left at its own size unless a resolution was
 * requested explicitly.
 */
export const planOutput = ({ composition, profile, resolution }) => {
  const shortSide = Math.min(composition.width, composition.height);
  const target = resolution ?? DEFAULT_RESOLUTION;
  const finalScale =
    resolution === undefined
      ? Math.min(1, target / shortSide)
      : target / shortSide;
  const scale = finalScale * PROFILES[profile].relativeScale;

  return {
    scale,
    width: even(composition.width * scale),
    height: even(composition.height * scale),
  };
};

// --- Bundle and browser ----------------------------------------------------

/**
 * Bundles the project once and opens one browser. Returns helpers that
 * reuse both, and `close()` to release them.
 */
export const openSession = async ({ log = console.log, gl = null } = {}) => {
  const entryPoint = path.join(root, "src", "index.ts");
  if (!existsSync(entryPoint)) {
    throw new RenderError("src/index.ts was not found.");
  }

  const startedAt = Date.now();
  let lastPercent = -1;
  const serveUrl = await bundle({
    entryPoint,
    rspack: true,
    enableCaching: true,
    publicDir: path.join(root, "public"),
    onProgress: (percent) => {
      if (percent === 100 && lastPercent !== 100) {
        log(
          `Bundled the project in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`,
        );
      }

      lastPercent = percent;
    },
  });

  await ensureBrowser({ logLevel: "error" });
  const chromiumOptions = { gl };
  const browser = await openBrowser("chrome", {
    logLevel: "error",
    chromiumOptions,
  });

  let compositions = null;
  return {
    serveUrl,
    browser,
    chromiumOptions,
    /** All registered compositions with their default props resolved. */
    compositions: async (inputProps = {}) => {
      compositions ??= await getCompositions(serveUrl, {
        puppeteerInstance: browser,
        inputProps,
        logLevel: "error",
      });
      return compositions;
    },
    close: async () => {
      await browser.close({ silent: true });
    },
  };
};

// --- Composition lookup ----------------------------------------------------

/**
 * Maps a requested name and format to a registered composition.
 *
 * 1. "<name>-<Format>" is registered -> use it as registered.
 * 2. "<name>" is registered          -> use it; a named format resizes the canvas.
 * 3. No format given and only
 *    "<name>-Landscape" exists       -> use the landscape registration.
 */
export const resolveComposition = (compositions, name, format) => {
  const find = (candidate) =>
    compositions.find((c) => c.id.toLowerCase() === candidate.toLowerCase());

  if (format !== "default") {
    const variant = find(`${name}-${capitalise(format)}`);
    if (variant) {
      return variant;
    }
  }

  const exact = find(name);
  if (exact) {
    return format === "default" ? exact : { ...exact, ...FORMATS[format] };
  }

  if (format === "default") {
    const landscape = find(`${name}-Landscape`);
    if (landscape) {
      return landscape;
    }
  }

  throw new RenderError(
    `No composition matches "${name}". Available: ${compositions
      .map((c) => c.id)
      .join(", ")}`,
  );
};

/** Parses "--key value" and "--key=value" pairs, plus bare "--flag" switches. */
export const parseArgs = (argv, { values, flags = [] }) => {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const match = /^--([a-z-]+)(?:=(.*))?$/.exec(arg);
    if (!match) {
      throw new RenderError(`Unexpected argument "${arg}".`);
    }

    const key = match[1];
    if (flags.includes(key)) {
      options[key] = true;
      continue;
    }

    if (!values.includes(key)) {
      throw new RenderError(
        `Unknown option "--${key}". Valid options: ${[...values, ...flags]
          .map((v) => `--${v}`)
          .join(", ")}`,
      );
    }

    const value = match[2] ?? argv[++i];
    // An empty value means "not set"; the workflow passes optional inputs this way.
    if (value !== undefined && value.trim() !== "") {
      options[key] = value.trim();
    }
  }

  return options;
};

/** Reads input props given as inline JSON or as a path to a JSON file. */
export const readProps = (value) => {
  if (value === undefined) {
    return {};
  }

  try {
    const text = value.trim().startsWith("{")
      ? value
      : readFileSync(path.resolve(root, value), "utf8");
    const props = JSON.parse(text);
    if (props === null || typeof props !== "object" || Array.isArray(props)) {
      throw new Error("the top level must be a JSON object");
    }

    return props;
  } catch (error) {
    throw new RenderError(`Could not read --props: ${error.message}`);
  }
};

/** Parses "30" or "0-89" into the form the Remotion APIs expect. */
export const parseFrameRange = (text) => {
  if (!/^\d+(-\d+)?$/.test(text)) {
    throw new RenderError(
      `Invalid frame range "${text}". Use a form such as 0-89.`,
    );
  }

  const [from, to] = text.split("-").map(Number);
  if (to !== undefined && to < from) {
    throw new RenderError(
      `Invalid frame range "${text}": the end is before the start.`,
    );
  }

  return to === undefined ? from : [from, to];
};

/** Runs a script's main function with consistent error reporting. */
export const runMain = async (main) => {
  try {
    await main();
    process.exit(0);
  } catch (error) {
    if (error instanceof RenderError) {
      console.error(`\nStopped: ${error.message}\n`);
    } else {
      console.error(error);
    }

    process.exit(1);
  }
};
