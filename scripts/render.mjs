#!/usr/bin/env node
/**
 * Renders compositions to MP4 (H.264 video, AAC audio at 128 kbps) with one
 * of the two standard profiles. Codespaces, Claude Code sessions and the
 * GitHub Actions workflow all render through this script.
 *
 *   npm run render:preview -- --comp Showcase --format portrait
 *   npm run render:final   -- --comp Showcase --format all
 *
 * Profiles
 *   preview   Quick Preview: half the final width and height, CRF 28, x264 ultrafast.
 *   final     Final Render: full 720p size, CRF 23, x264 veryfast.
 *
 * Options
 *   --comp <id>          Composition ID, or a project name such as "Showcase".
 *   --format <names>     landscape | portrait | square | default | all, or a
 *                        comma-separated list. Default: default.
 *   --profile <name>     preview | final. Default: preview.
 *   --frames <range>     Render only a frame range, e.g. 0-89, to test one scene.
 *   --props <value>      Input props: inline JSON or a path to a JSON file.
 *   --concurrency <n>    Browser tabs rendering in parallel. Default: chosen
 *                        from CPU cores, memory and saved benchmark results.
 *   --resolution <px>    Short side of the final output. 720 is the default and
 *                        the maximum; pass a larger value only when the owner
 *                        has explicitly asked for it.
 *   --out <file>         Output path (single format only). Default:
 *                        out/<id>-<profile>.mp4
 *   --tag <text>         Suffix for the default file name, e.g. a run number.
 *   --list               Print the registered compositions and exit.
 *
 * The project is bundled once and one browser is opened; both are reused
 * for every format rendered in the same run.
 */
import { renderMedia } from "@remotion/renderer";
import { appendFileSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import {
  DEFAULT_FPS,
  DEFAULT_RESOLUTION,
  ENCODING,
  FORMATS,
  openSession,
  parseArgs,
  parseFrameRange,
  pickConcurrency,
  planOutput,
  PROFILES,
  readProps,
  RenderError,
  resolveComposition,
  root,
  runMain,
} from "./lib/engine.mjs";
import { optimizeAssets } from "./optimize-assets.mjs";

const formatList = (value) => {
  const names =
    value === "all"
      ? Object.keys(FORMATS)
      : value.split(",").map((name) => name.trim());
  for (const name of names) {
    if (name !== "default" && !FORMATS[name]) {
      throw new RenderError(
        `Unknown format "${name}". Use landscape, portrait, square, default or all.`,
      );
    }
  }

  return [...new Set(names)];
};

runMain(async () => {
  const options = parseArgs(process.argv.slice(2), {
    values: [
      "comp",
      "format",
      "profile",
      "quality", // Earlier name of --profile, still accepted.
      "frames",
      "props",
      "concurrency",
      "resolution",
      "out",
      "tag",
    ],
    flags: ["list"],
  });

  const profile = options.profile ?? options.quality ?? "preview";
  if (!PROFILES[profile]) {
    throw new RenderError(
      `Unknown profile "${profile}". Use preview or final.`,
    );
  }

  const formats = formatList(options.format ?? "default");
  const frameRange = options.frames ? parseFrameRange(options.frames) : null;
  const inputProps = readProps(options.props);

  let resolution;
  if (options.resolution !== undefined) {
    resolution = Number(options.resolution);
    if (!Number.isInteger(resolution) || resolution < 2) {
      throw new RenderError(
        `Invalid resolution "${options.resolution}". Use a value such as 720.`,
      );
    }
  }

  if (options.tag && !/^[A-Za-z0-9._-]+$/.test(options.tag)) {
    throw new RenderError(
      `Invalid tag "${options.tag}". Use letters, numbers, dots, dashes or underscores.`,
    );
  }

  if (options.out && formats.length > 1) {
    throw new RenderError(
      "--out can only be used when rendering a single format.",
    );
  }

  if (!options.list && !options.comp) {
    throw new RenderError(
      "Pass a composition with --comp, or use --list to see the choices.",
    );
  }

  if (!options.list) {
    await optimizeAssets({ quiet: true });
  }

  const session = await openSession();
  try {
    const compositions = await session.compositions(inputProps);

    if (options.list) {
      for (const c of compositions) {
        console.log(
          `${c.id.padEnd(32)} ${`${c.width}x${c.height}`.padEnd(10)} ${c.fps} fps  ` +
            `${c.durationInFrames} frames (${(c.durationInFrames / c.fps).toFixed(1)}s)`,
        );
      }

      return;
    }

    // Resolve everything first, so a typo fails before any rendering starts.
    const jobs = formats.map((format) => {
      const composition = resolveComposition(
        compositions,
        options.comp,
        format,
      );
      const output = planOutput({ composition, profile, resolution });
      const fileName = [composition.id, profile, options.tag]
        .filter(Boolean)
        .join("-");
      return {
        composition,
        output,
        file: path.resolve(
          root,
          options.out ?? path.join("out", `${fileName}.mp4`),
        ),
      };
    });

    if (resolution !== undefined && resolution > DEFAULT_RESOLUTION) {
      console.log(
        `\nNote: rendering above the ${DEFAULT_RESOLUTION}p standard because --resolution ${resolution} was requested.`,
      );
    }

    const results = [];
    for (const { composition, output, file } of jobs) {
      const concurrency = pickConcurrency({
        requested: options.concurrency,
        compositionId: composition.id,
      });
      const frames = Array.isArray(frameRange)
        ? frameRange[1] - frameRange[0] + 1
        : frameRange === null
          ? composition.durationInFrames
          : 1;

      console.log(
        `\n${PROFILES[profile].label}: ${composition.id}\n` +
          `  Output       ${output.width}x${output.height}, ${composition.fps} fps, ${frames} frames` +
          (Array.isArray(frameRange)
            ? ` (${frameRange[0]}-${frameRange[1]})`
            : "") +
          `\n  Encoding     H.264 CRF ${PROFILES[profile].crf}, preset ${PROFILES[profile].x264Preset}, AAC ${ENCODING.audioBitrate}` +
          `\n  Concurrency  ${concurrency.value} (${concurrency.reason})`,
      );
      if (composition.fps !== DEFAULT_FPS) {
        console.log(
          `  Note         this composition runs at ${composition.fps} fps, not the ${DEFAULT_FPS} fps standard.`,
        );
      }

      mkdirSync(path.dirname(file), { recursive: true });
      const startedAt = performance.now();
      let lastReport = startedAt;
      await renderMedia({
        ...ENCODING,
        serveUrl: session.serveUrl,
        composition,
        inputProps,
        puppeteerInstance: session.browser,
        chromiumOptions: session.chromiumOptions,
        outputLocation: file,
        overwrite: true,
        concurrency: concurrency.value,
        scale: output.scale,
        crf: PROFILES[profile].crf,
        x264Preset: PROFILES[profile].x264Preset,
        frameRange,
        logLevel: "error",
        // Organisations that hold a Remotion company licence set
        // REMOTION_LICENSE_KEY as a secret. Previews are reported as
        // non-production so they are not counted as billable renders.
        ...(process.env.REMOTION_LICENSE_KEY
          ? {
              licenseKey: process.env.REMOTION_LICENSE_KEY,
              isProduction: profile === "final",
            }
          : {}),
        onProgress: ({ renderedFrames, progress }) => {
          const now = performance.now();
          if (now - lastReport > 5000 && progress < 1) {
            lastReport = now;
            console.log(
              `  ${String(Math.round(progress * 100)).padStart(3)}%          ${renderedFrames}/${frames} frames rendered`,
            );
          }
        },
      });

      const seconds = (performance.now() - startedAt) / 1000;
      const sizeMb = statSync(file).size / (1024 * 1024);
      const relative = path.relative(root, file);
      console.log(
        `  Done         ${relative} (${sizeMb.toFixed(2)} MB) in ${seconds.toFixed(1)}s, ` +
          `${(frames / seconds).toFixed(1)} frames/s`,
      );
      results.push({
        composition,
        output,
        relative,
        sizeMb,
        seconds,
        concurrency: concurrency.value,
      });
    }

    console.log("");

    if (process.env.GITHUB_OUTPUT) {
      const first = results[0];
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        `file=${first.relative}\n` +
          `composition=${first.composition.id}\n` +
          `dimensions=${first.output.width}x${first.output.height}\n` +
          `size_mb=${first.sizeMb.toFixed(2)}\n` +
          `seconds=${first.seconds.toFixed(1)}\n` +
          `concurrency=${first.concurrency}\n`,
      );
    }
  } finally {
    await session.close();
  }
});
