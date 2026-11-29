#!/usr/bin/env node
/**
 * Prepares render-sized copies of oversized media, so the browser does not
 * decode far more pixels than a 720p video can show.
 *
 *   npm run assets
 *
 * - Images (JPG, PNG) whose long side exceeds the limit are resized.
 * - Footage (MP4, MOV, M4V) whose short side exceeds the limit is scaled
 *   down. The audio track is copied bit for bit, so sound quality and
 *   synchronisation are unchanged.
 * - Audio files are never touched.
 * - Source files are never modified. Copies are written to public/_cache/
 *   under the same relative path, and `asset()` picks them up automatically.
 * - Work is cached: a file is processed again only when its content or the
 *   settings change. Copies whose source has gone are removed.
 *
 * Limits and exclusions are set in render-settings.json. The render,
 * stills and benchmark scripts run this step automatically.
 *
 * Options
 *   --quiet    Print only when something was processed or skipped.
 *   --force    Rebuild every cached copy.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSettings } from "./lib/settings.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const cacheDir = path.join(publicDir, "_cache");
const manifestFile = path.join(cacheDir, "manifest.json");
const remotionBin = path.join(root, "node_modules", ".bin", "remotion");

// Bump when the processing commands change, to invalidate existing copies.
const PIPELINE_VERSION = 1;
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".m4v"]);
const SCANNED_FOLDERS = ["projects", "shared"];

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      })
    : [];

const sha256 = (file) =>
  new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    createReadStream(file)
      .on("data", (chunk) => hash.update(chunk))
      .on("end", () => resolve(hash.digest("hex")))
      .on("error", reject);
  });

// Remotion ships its own FFmpeg and ffprobe, so no system package is needed.
const ffmpeg = (args) =>
  spawnSync(
    remotionBin,
    ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", ...args],
    {
      encoding: "utf8",
    },
  );

const probe = (file) => {
  const result = spawnSync(
    remotionBin,
    [
      "ffprobe",
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,pix_fmt,codec_name:stream_side_data=rotation",
      "-of",
      "json",
      file,
    ],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    return null;
  }

  try {
    const stream = JSON.parse(result.stdout).streams?.[0];
    return stream?.width && stream?.height ? stream : null;
  } catch {
    return null;
  }
};

/** Decides what to do with one file. Returns null when it is fine as it is. */
const plan = (relative, info, assets) => {
  const extension = path.extname(relative).toLowerCase();
  const longSide = Math.max(info.width, info.height);
  const shortSide = Math.min(info.width, info.height);

  if (IMAGE_EXTENSIONS.has(extension)) {
    if (longSide <= assets.imageLongSide) {
      return null;
    }

    const limit = assets.imageLongSide;
    return {
      kind: "image",
      args: [
        "-vf",
        `scale=w=${limit}:h=${limit}:force_original_aspect_ratio=decrease:force_divisible_by=2`,
        "-frames:v",
        "1",
        "-update",
        "1",
        ...(extension === ".png" ? [] : ["-q:v", "3"]),
      ],
    };
  }

  if (shortSide <= assets.videoShortSide) {
    return null;
  }

  // 10-bit and HDR footage needs colour conversion that this step does not
  // attempt; such files are used as they are.
  if (!["yuv420p", "yuvj420p"].includes(info.pix_fmt)) {
    return {
      kind: "skip",
      reason: `pixel format ${info.pix_fmt} is left untouched`,
    };
  }

  const limit = assets.videoShortSide;
  return {
    kind: "video",
    args: [
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-vf",
      `scale=w=${limit}:h=${limit}:force_original_aspect_ratio=increase:force_divisible_by=2`,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "copy",
      "-movflags",
      "+faststart",
    ],
  };
};

/**
 * Brings public/_cache up to date. Returns a summary; never throws for a
 * single bad file, so one unreadable upload cannot block a render.
 */
export const optimizeAssets = async ({
  quiet = false,
  force = false,
  log = console.log,
} = {}) => {
  const { assets } = readSettings();
  const settingsKey = `v${PIPELINE_VERSION}-i${assets.imageLongSide}-v${assets.videoShortSide}`;
  const keep = assets.keepOriginal.map((entry) =>
    entry.replace(/^public\//, ""),
  );
  const isKept = (relative) =>
    keep.some(
      (entry) =>
        relative === entry ||
        relative.startsWith(`${entry.replace(/\/$/, "")}/`),
    );

  let manifest = { entries: {} };
  if (!force && existsSync(manifestFile)) {
    try {
      manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
      manifest.entries ??= {};
    } catch {
      manifest = { entries: {} };
    }
  }

  const summary = { processed: [], reused: 0, skipped: [], removed: 0 };
  const entries = {};
  const candidates = SCANNED_FOLDERS.flatMap((folder) =>
    walk(path.join(publicDir, folder)),
  )
    .map((file) => path.relative(publicDir, file).split(path.sep).join("/"))
    .filter((relative) => {
      const extension = path.extname(relative).toLowerCase();
      return IMAGE_EXTENSIONS.has(extension) || VIDEO_EXTENSIONS.has(extension);
    });

  for (const relative of candidates) {
    if (isKept(relative)) {
      continue;
    }

    const source = path.join(publicDir, relative);
    const target = path.join(cacheDir, relative);
    const hash = await sha256(source);
    const previous = manifest.entries[relative];
    const unchanged =
      previous?.sha256 === hash && previous?.settings === settingsKey;

    if (unchanged && (previous.result === "none" || existsSync(target))) {
      entries[relative] = previous;
      summary.reused += previous.result === "optimized" ? 1 : 0;
      continue;
    }

    const info = probe(source);
    if (!info) {
      summary.skipped.push(`${relative}: could not be read`);
      continue;
    }

    const action = plan(relative, info, assets);
    if (!action) {
      entries[relative] = {
        sha256: hash,
        settings: settingsKey,
        result: "none",
      };
      continue;
    }

    if (action.kind === "skip") {
      summary.skipped.push(`${relative}: ${action.reason}`);
      entries[relative] = {
        sha256: hash,
        settings: settingsKey,
        result: "none",
      };
      continue;
    }

    mkdirSync(path.dirname(target), { recursive: true });
    const startedAt = Date.now();
    const result = ffmpeg(["-i", source, ...action.args, target]);
    const output = result.status === 0 ? probe(target) : null;
    if (!output) {
      rmSync(target, { force: true });
      summary.skipped.push(
        `${relative}: processing failed, the original is used (${(result.stderr ?? "").trim().split("\n").at(-1)})`,
      );
      continue;
    }

    entries[relative] = {
      sha256: hash,
      settings: settingsKey,
      result: "optimized",
    };
    summary.processed.push(
      `${relative}: ${info.width}x${info.height} -> ${output.width}x${output.height}, ` +
        `${(statSync(source).size / 1e6).toFixed(1)} MB -> ${(statSync(target).size / 1e6).toFixed(1)} MB ` +
        `(${((Date.now() - startedAt) / 1000).toFixed(1)}s)`,
    );
  }

  // Remove copies whose source was deleted, excluded or no longer needs one.
  for (const file of walk(cacheDir)) {
    const relative = path.relative(cacheDir, file).split(path.sep).join("/");
    if (
      relative !== "manifest.json" &&
      entries[relative]?.result !== "optimized"
    ) {
      rmSync(file, { force: true });
      summary.removed += 1;
    }
  }

  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(manifestFile, `${JSON.stringify({ entries }, null, 2)}\n`);

  const changed =
    summary.processed.length + summary.skipped.length + summary.removed > 0;
  if (!quiet || changed) {
    log(
      `Assets: ${summary.processed.length} optimised, ${summary.reused} reused from cache, ` +
        `${summary.skipped.length} left as they are` +
        (summary.removed ? `, ${summary.removed} stale copies removed` : ""),
    );
    for (const line of summary.processed) {
      log(`  optimised  ${line}`);
    }

    for (const line of summary.skipped) {
      log(`  untouched  ${line}`);
    }
  }

  return summary;
};

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2);
  optimizeAssets({
    quiet: args.includes("--quiet"),
    force: args.includes("--force"),
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
