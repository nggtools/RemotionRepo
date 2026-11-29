#!/usr/bin/env node
/**
 * Renders single frames as PNG images. Use it to check layout, type and
 * colour before spending time on a video render.
 *
 *   npm run stills -- --comp Showcase --format all
 *   npm run stills -- --comp Showcase-Portrait --frames 30,120,300
 *
 * Options
 *   --comp <id>        Composition ID, or a project name such as "Showcase".
 *   --format <names>   landscape | portrait | square | default | all, or a
 *                      comma-separated list. Default: default.
 *   --frames <list>    Comma-separated frame numbers. Default: five frames
 *                      spread evenly across the video.
 *   --profile <name>   final (full size, default) or preview (half size).
 *   --props <value>    Input props: inline JSON or a path to a JSON file.
 *
 * Images are written to out/stills/<composition-id>/frame-<number>.png.
 * One bundle and one browser serve every still in the run.
 */
import { renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import {
  FORMATS,
  openSession,
  parseArgs,
  planOutput,
  PROFILES,
  readProps,
  RenderError,
  resolveComposition,
  root,
  runMain,
} from "./lib/engine.mjs";
import { optimizeAssets } from "./optimize-assets.mjs";

runMain(async () => {
  const options = parseArgs(process.argv.slice(2), {
    values: ["comp", "format", "frames", "profile", "props"],
  });

  if (!options.comp) {
    throw new RenderError("Pass a composition with --comp.");
  }

  const profile = options.profile ?? "final";
  if (!PROFILES[profile]) {
    throw new RenderError(
      `Unknown profile "${profile}". Use preview or final.`,
    );
  }

  const formats =
    (options.format ?? "default") === "all"
      ? Object.keys(FORMATS)
      : (options.format ?? "default").split(",").map((name) => name.trim());
  for (const name of formats) {
    if (name !== "default" && !FORMATS[name]) {
      throw new RenderError(
        `Unknown format "${name}". Use landscape, portrait, square, default or all.`,
      );
    }
  }

  if (options.frames && !/^\d+(,\d+)*$/.test(options.frames)) {
    throw new RenderError(
      `Invalid frame list "${options.frames}". Use a form such as 30,120,300.`,
    );
  }

  const inputProps = readProps(options.props);
  await optimizeAssets({ quiet: true });

  const session = await openSession();
  try {
    const compositions = await session.compositions(inputProps);
    const startedAt = performance.now();
    let count = 0;

    for (const format of formats) {
      const composition = resolveComposition(
        compositions,
        options.comp,
        format,
      );
      const output = planOutput({ composition, profile });
      const last = composition.durationInFrames - 1;
      const frames = options.frames
        ? options.frames.split(",").map(Number)
        : [0.1, 0.3, 0.5, 0.7, 0.9].map((share) => Math.round(last * share));

      const folder = path.join(root, "out", "stills", composition.id);
      mkdirSync(folder, { recursive: true });
      console.log(`\n${composition.id} at ${output.width}x${output.height}`);

      for (const frame of frames) {
        if (frame > last) {
          throw new RenderError(
            `Frame ${frame} is beyond the end of ${composition.id} (last frame: ${last}).`,
          );
        }

        const file = path.join(
          folder,
          `frame-${String(frame).padStart(5, "0")}.png`,
        );
        await renderStill({
          serveUrl: session.serveUrl,
          composition,
          inputProps,
          puppeteerInstance: session.browser,
          chromiumOptions: session.chromiumOptions,
          output: file,
          frame,
          scale: output.scale,
          imageFormat: "png",
          overwrite: true,
          logLevel: "error",
        });
        console.log(`  ${path.relative(root, file)}`);
        count += 1;
      }
    }

    console.log(
      `\n${count} stills in ${((performance.now() - startedAt) / 1000).toFixed(1)}s\n`,
    );
  } finally {
    await session.close();
  }
});
