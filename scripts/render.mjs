#!/usr/bin/env node
/**
 * Renders a composition to an H.264 MP4 with a named quality preset.
 * Used locally, in Codespaces and by the GitHub Actions workflow, so every
 * environment renders the same way.
 *
 *   npm run render -- --comp Showcase --format portrait --quality preview
 *
 * Options
 *   --comp <id>        Composition ID, or a project prefix such as "Showcase".
 *   --format <name>    landscape | portrait | square | default   (default: default)
 *   --quality <name>   preview | final                            (default: preview)
 *   --frames <range>   Optional frame range, e.g. 0-89.
 *   --props <value>    Optional input props: inline JSON or a path to a JSON file.
 *   --out <file>       Optional output path. Default: out/<id>-<quality>.mp4
 *   --tag <text>       Optional suffix for the default file name, e.g. a run number.
 *   --list             Print the available composition IDs and exit.
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const remotionBin = path.join(root, "node_modules", ".bin", "remotion");

const FORMATS = {
  landscape: { width: 1920, height: 1080 },
  portrait: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

// Preview: half resolution and fast encoding, for checking timing and layout.
// Final: full resolution at a visually lossless quality level.
const QUALITY = {
  preview: [
    "--scale=0.5",
    "--crf=28",
    "--jpeg-quality=70",
    "--x264-preset=veryfast",
  ],
  final: ["--scale=1", "--crf=18", "--jpeg-quality=95", "--x264-preset=medium"],
};

const fail = (message) => {
  console.error(`\nRender stopped: ${message}\n`);
  process.exit(1);
};

const parseArgs = (argv) => {
  const options = { format: "default", quality: "preview" };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--list") {
      options.list = true;
      continue;
    }

    const match =
      /^--(comp|format|quality|frames|props|out|tag)(?:=(.*))?$/.exec(arg);
    if (!match) {
      fail(`Unknown option "${arg}". See the header of scripts/render.mjs.`);
    }

    const value = match[2] ?? argv[++i];
    if (value === undefined || value === "") {
      // An empty value means "not set"; the workflow passes optional inputs this way.
      continue;
    }

    options[match[1]] = value.trim();
  }

  return options;
};

const run = (args, { capture = false } = {}) => {
  const result = spawnSync(remotionBin, args, {
    cwd: root,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  });
  if (result.error) {
    fail(
      `Could not start Remotion (${result.error.message}). Run "npm ci" first.`,
    );
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  return result.stdout ?? "";
};

const listCompositions = () => {
  const output = run(["compositions", "--quiet"], { capture: true });
  const lines = output
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return (lines.at(-1) ?? "").split(/\s+/).filter(Boolean);
};

const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Maps the requested composition and format to a registered ID.
 *
 * 1. "<comp>-<Format>" exists           -> render it as registered.
 * 2. "<comp>" exists                    -> render it; a named format resizes the canvas.
 * 3. Only "<comp>-Landscape" exists and
 *    no format was requested            -> render the landscape registration.
 */
const resolveComposition = (ids, comp, format) => {
  const find = (candidate) =>
    ids.find((id) => id.toLowerCase() === candidate.toLowerCase());

  if (format !== "default") {
    const variant = find(`${comp}-${capitalise(format)}`);
    if (variant) {
      return { id: variant, resize: null };
    }
  }

  const exact = find(comp);
  if (exact) {
    return { id: exact, resize: format === "default" ? null : FORMATS[format] };
  }

  if (format === "default") {
    const landscape = find(`${comp}-Landscape`);
    if (landscape) {
      return { id: landscape, resize: null };
    }
  }

  return null;
};

const options = parseArgs(process.argv.slice(2));

if (!existsSync(remotionBin)) {
  fail('Dependencies are not installed. Run "npm ci" first.');
}

const ids = listCompositions();

if (options.list) {
  console.log(ids.join("\n"));
  process.exit(0);
}

if (!options.comp) {
  fail(`Pass a composition with --comp. Available: ${ids.join(", ")}`);
}

if (options.format !== "default" && !FORMATS[options.format]) {
  fail(
    `Unknown format "${options.format}". Use landscape, portrait, square or default.`,
  );
}

if (!QUALITY[options.quality]) {
  fail(`Unknown quality "${options.quality}". Use preview or final.`);
}

if (options.frames && !/^\d+(-\d+)?$/.test(options.frames)) {
  fail(`Invalid frame range "${options.frames}". Use a form such as 0-89.`);
}

const resolved = resolveComposition(ids, options.comp, options.format);
if (!resolved) {
  fail(
    `No composition matches "${options.comp}". Available: ${ids.join(", ")}`,
  );
}

if (options.tag && !/^[A-Za-z0-9._-]+$/.test(options.tag)) {
  fail(
    `Invalid tag "${options.tag}". Use letters, numbers, dots, dashes or underscores.`,
  );
}

const fileName = [resolved.id, options.quality, options.tag]
  .filter(Boolean)
  .join("-");
const output = path.resolve(
  root,
  options.out ?? path.join("out", `${fileName}.mp4`),
);
mkdirSync(path.dirname(output), { recursive: true });

const args = [
  "render",
  resolved.id,
  output,
  "--codec=h264",
  "--pixel-format=yuv420p",
  ...QUALITY[options.quality],
];

if (resolved.resize) {
  args.push(
    `--width=${resolved.resize.width}`,
    `--height=${resolved.resize.height}`,
  );
}

if (options.frames) {
  args.push(`--frames=${options.frames}`);
}

if (options.props) {
  args.push(`--props=${options.props}`);
}

// Organisations that hold a Remotion company licence set REMOTION_LICENSE_KEY
// (as a repository or Codespaces secret). Preview renders are reported as
// non-production so they are not counted as billable renders.
if (process.env.REMOTION_LICENSE_KEY) {
  args.push(`--license-key=${process.env.REMOTION_LICENSE_KEY}`);
  if (options.quality === "preview") {
    args.push("--is-production=false");
  }
}

console.log(
  `\nRendering ${resolved.id} | quality: ${options.quality}` +
    (resolved.resize
      ? ` | resized to ${resolved.resize.width}x${resolved.resize.height}`
      : "") +
    (options.frames ? ` | frames ${options.frames}` : "") +
    "\n",
);

run(args);

const sizeMb = (statSync(output).size / (1024 * 1024)).toFixed(2);
const relative = path.relative(root, output);
console.log(`\nDone: ${relative} (${sizeMb} MB)\n`);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `file=${relative}\ncomposition=${resolved.id}\nsize_mb=${sizeMb}\n`,
  );
}
