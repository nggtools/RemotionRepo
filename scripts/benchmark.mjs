#!/usr/bin/env node
/**
 * Measures render time and peak memory at different concurrency levels, so
 * concurrency is set from evidence instead of assumption.
 *
 *   npm run benchmark -- --comp Showcase-Landscape
 *
 * Options
 *   --comp <id>              Composition ID or project name. Default: Showcase.
 *   --format <name>          landscape | portrait | square | default.
 *   --profile <name>         preview | final. Default: final.
 *   --concurrencies <list>   Values to test, e.g. 1,2,3,4. Default: 1..CPU cores.
 *   --frames <range>         Frame range, e.g. 0-149. Default: the whole video.
 *   --runs <n>               Repetitions per value; the fastest is reported. Default: 1.
 *   --gl <name>              Chrome OpenGL backend to test (angle, egl, swangle, ...).
 *   --resolution <px>        Short side of the final output. Default: 720.
 *   --props <value>          Input props: inline JSON or a path to a JSON file.
 *   --save                   Store the most efficient value for this composition
 *                            in render-settings.json; later renders use it.
 *
 * The bundle and the browser are created once and reused for every run.
 * Nothing is kept: benchmark videos are written to out/benchmark/.
 */
import { renderMedia } from "@remotion/renderer";
import { mkdirSync, statSync } from "node:fs";
import path from "node:path";
import {
  ENCODING,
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
import { readSettings, writeSettings } from "./lib/settings.mjs";
import { availableMemoryMb, cpuCount, trackPeakMemory } from "./lib/system.mjs";
import { optimizeAssets } from "./optimize-assets.mjs";

runMain(async () => {
  const options = parseArgs(process.argv.slice(2), {
    values: [
      "comp",
      "format",
      "profile",
      "concurrencies",
      "frames",
      "runs",
      "gl",
      "resolution",
      "props",
    ],
    flags: ["save"],
  });

  const profile = options.profile ?? "final";
  if (!PROFILES[profile]) {
    throw new RenderError(
      `Unknown profile "${profile}". Use preview or final.`,
    );
  }

  const cores = cpuCount();
  const concurrencies = (
    options.concurrencies ??
    Array.from({ length: cores }, (_, i) => i + 1).join(",")
  )
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= cores);
  if (concurrencies.length === 0) {
    throw new RenderError(
      `No valid concurrency values. This machine has ${cores} CPU cores.`,
    );
  }

  const runs = Number(options.runs ?? 1);
  const frameRange = options.frames ? parseFrameRange(options.frames) : null;
  const resolution = options.resolution
    ? Number(options.resolution)
    : undefined;
  const inputProps = readProps(options.props);

  await optimizeAssets({ quiet: true });
  const session = await openSession({ gl: options.gl ?? null });
  try {
    const composition = resolveComposition(
      await session.compositions(inputProps),
      options.comp ?? "Showcase",
      options.format ?? "default",
    );
    const output = planOutput({ composition, profile, resolution });
    const frameCount = Array.isArray(frameRange)
      ? frameRange[1] - frameRange[0] + 1
      : composition.durationInFrames;
    const outDir = path.join(root, "out", "benchmark");
    mkdirSync(outDir, { recursive: true });

    console.log(
      `\nBenchmark: ${composition.id} | ${PROFILES[profile].label} | ` +
        `${output.width}x${output.height} | ${frameCount} frames | ` +
        `${cores} CPU cores, ${availableMemoryMb()} MB available` +
        (options.gl ? ` | gl=${options.gl}` : "") +
        "\n",
    );

    const results = [];
    for (const concurrency of concurrencies) {
      let best = null;
      for (let run = 0; run < runs; run++) {
        const file = path.join(outDir, `${composition.id}-c${concurrency}.mp4`);
        const memory = trackPeakMemory();
        const startedAt = performance.now();
        await renderMedia({
          ...ENCODING,
          serveUrl: session.serveUrl,
          composition,
          inputProps,
          puppeteerInstance: session.browser,
          chromiumOptions: session.chromiumOptions,
          outputLocation: file,
          overwrite: true,
          concurrency,
          scale: output.scale,
          crf: PROFILES[profile].crf,
          x264Preset: PROFILES[profile].x264Preset,
          frameRange,
          logLevel: "error",
        });
        const seconds = (performance.now() - startedAt) / 1000;
        const { peakTreeMb, availableDropMb } = memory.stop();
        const result = {
          concurrency,
          seconds,
          fps: frameCount / seconds,
          peakTreeMb,
          availableDropMb,
          sizeMb: statSync(file).size / (1024 * 1024),
        };
        if (!best || result.seconds < best.seconds) {
          best = result;
        }
      }

      results.push(best);
      console.log(
        `  concurrency ${String(best.concurrency).padStart(2)}  ` +
          `${best.seconds.toFixed(1).padStart(6)}s  ` +
          `${best.fps.toFixed(1).padStart(6)} frames/s  ` +
          `peak memory ${String(best.peakTreeMb).padStart(5)} MB  ` +
          `(available memory fell by ${best.availableDropMb} MB)`,
      );
    }

    const fastest = results.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    // The lowest concurrency within 5% of the fastest time: extra tabs that
    // buy less than that are not worth their memory.
    const efficient = results.find((r) => r.seconds <= fastest.seconds * 1.05);
    const automatic = pickConcurrency({ compositionId: composition.id });

    console.log(
      `\nFastest: concurrency ${fastest.concurrency} (${fastest.seconds.toFixed(1)}s).` +
        `\nMost efficient within 5% of the fastest: concurrency ${efficient.concurrency}.` +
        `\nBefore this run, the render scripts would have chosen ${automatic.value} ` +
        `(${automatic.reason}).`,
    );

    if (options.save) {
      const settings = readSettings();
      settings.concurrency[composition.id] = efficient.concurrency;
      writeSettings(settings);
      console.log(
        `Saved concurrency ${efficient.concurrency} for ${composition.id} in render-settings.json ` +
          `(measured on ${cores} CPU cores).`,
      );
    }

    console.log("");
  } finally {
    await session.close();
  }
});
