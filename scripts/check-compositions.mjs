#!/usr/bin/env node
/**
 * Lists every registered composition and verifies the workspace standard:
 *
 * - no larger than 720p (1280x720, 720x1280 or 720x720)
 * - 30 frames per second
 * - even width and height, as H.264 requires
 *
 * A composition the owner has explicitly approved outside the standard is
 * listed under "exceptions" in render-settings.json, with the reason.
 *
 * Run with `npm run check`.
 */
import {
  DEFAULT_FPS,
  DEFAULT_RESOLUTION,
  openSession,
  runMain,
} from "./lib/engine.mjs";
import { readSettings } from "./lib/settings.mjs";

runMain(async () => {
  const { exceptions } = readSettings();
  const longSideLimit = Math.round((DEFAULT_RESOLUTION * 16) / 9);
  const session = await openSession({ log: () => {} });

  try {
    const compositions = await session.compositions();
    const problems = [];

    console.log("\nCompositions\n");
    for (const c of compositions) {
      const issues = [];
      if (
        Math.min(c.width, c.height) > DEFAULT_RESOLUTION ||
        Math.max(c.width, c.height) > longSideLimit
      ) {
        issues.push(`larger than ${DEFAULT_RESOLUTION}p`);
      }

      if (c.fps !== DEFAULT_FPS) {
        issues.push(`${c.fps} fps instead of ${DEFAULT_FPS}`);
      }

      if (c.width % 2 !== 0 || c.height % 2 !== 0) {
        issues.push("odd width or height");
      }

      const approved = exceptions[c.id];
      const note =
        issues.length === 0
          ? ""
          : approved
            ? `  (approved exception: ${approved})`
            : `  <- ${issues.join(", ")}`;
      console.log(
        `  ${c.id.padEnd(32)} ${`${c.width}x${c.height}`.padEnd(10)} ${String(c.fps).padStart(2)} fps  ` +
          `${String(c.durationInFrames).padStart(5)} frames (${(c.durationInFrames / c.fps).toFixed(1)}s)${note}`,
      );

      if (issues.length > 0 && !approved) {
        problems.push(`${c.id}: ${issues.join(", ")}`);
      }
    }

    if (problems.length > 0) {
      console.error(
        `\nComposition check failed:\n${problems.map((p) => `  - ${p}`).join("\n")}\n\n` +
          `The standard is ${DEFAULT_RESOLUTION}p at ${DEFAULT_FPS} fps. If the owner explicitly asked for ` +
          'something else, record it under "exceptions" in render-settings.json.\n',
      );
      process.exit(1);
    }

    console.log(
      `\nAll ${compositions.length} compositions meet the ${DEFAULT_RESOLUTION}p / ${DEFAULT_FPS} fps standard.\n`,
    );
  } finally {
    await session.close();
  }
});
