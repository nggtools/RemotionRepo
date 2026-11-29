#!/usr/bin/env node
/**
 * Checks the storyboard of a narrated video against its narration and its
 * code, and helps while writing one.
 *
 *   npm run storyboard -- --project spring-campaign
 *   npm run storyboard -- --project spring-campaign --find "word"
 *   npm run storyboard -- --project spring-campaign --init
 *   npm run storyboard -- --all
 *
 * Options
 *   --project <id>   Project to work on.
 *   --all            Check every narration in every project (used by `npm run check`).
 *   --find <text>    List when a word or phrase is spoken, to write cues from.
 *   --init           Write a starting storyboard.json: one scene per block
 *                    of speech, with correct timings, ready to be redesigned.
 *
 * What the check verifies
 *   - the transcript files exist and belong to the current audio file
 *   - scenes cover the narration from 0 to its end with no gaps or overlaps
 *   - no scene starts in the middle of a word
 *   - every cue lies inside its scene and, when it names a word, on that
 *     word as spoken
 *   - every scene has an id, a summary and a visual concept
 *   - every scene is used once in the project's code, and the code uses no
 *     scene that the storyboard does not have
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { parseArgs, RenderError, root, runMain } from "./lib/engine.mjs";

const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".m4a", ".aac", ".flac"]);
const CUE_TOLERANCE_MS = 150;
const MIN_SCENE_MS = 1500;
const LONG_SCENE_MS = 20000;

const relative = (file) => path.relative(root, file).split(path.sep).join("/");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const normalise = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const clock = (ms) => `${(ms / 1000).toFixed(2)}s`;

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      })
    : [];

/** Narration recordings of a project, each with its results folder. */
const narrationsOf = (projectId) => {
  const folder = path.join(root, "public", "projects", projectId, "narration");
  if (!existsSync(folder)) {
    return [];
  }

  return readdirSync(folder)
    .filter((name) => AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .map((name) => ({
      projectId,
      audio: path.join(folder, name),
      dir: path.join(folder, path.basename(name, path.extname(name))),
    }));
};

const allProjects = () => {
  const folder = path.join(root, "public", "projects");
  return existsSync(folder)
    ? readdirSync(folder).filter((name) =>
        statSync(path.join(folder, name)).isDirectory(),
      )
    : [];
};

const wordsOf = (transcript) =>
  transcript.segments.flatMap((segment) => segment.words);

/** Scene ids referenced by <NarrationScene id="..."> in a project's code. */
const sceneIdsInCode = (projectId) => {
  const ids = [];
  for (const file of walk(path.join(root, "src", "projects", projectId))) {
    if (!/\.tsx?$/.test(file)) {
      continue;
    }

    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(
      /<NarrationScene\b[^>]*?\bid=(?:"([^"]+)"|\{"([^"]+)"\})/gs,
    )) {
      ids.push(match[1] ?? match[2]);
    }
  }

  return ids;
};

const checkNarration = ({ projectId, audio, dir }) => {
  const errors = [];
  const warnings = [];
  const transcriptFile = path.join(dir, "transcript.json");
  const metadataFile = path.join(dir, "audio-metadata.json");
  const storyboardFile = path.join(dir, "storyboard.json");

  if (!existsSync(transcriptFile) || !existsSync(metadataFile)) {
    errors.push(
      `No transcript yet. Run: npm run transcribe -- ${relative(audio)}`,
    );
    return { errors, warnings };
  }

  const transcript = readJson(transcriptFile);
  const metadata = readJson(metadataFile);
  const hash = createHash("sha256").update(readFileSync(audio)).digest("hex");
  if (transcript.source.sha256 !== hash || metadata.sha256 !== hash) {
    errors.push(
      `The audio file has changed since it was transcribed. Run: npm run transcribe -- ${relative(audio)}`,
    );
  }

  for (const name of ["captions.json", "subtitles.srt", "transcript.txt"]) {
    if (!existsSync(path.join(dir, name))) {
      errors.push(
        `${name} is missing. Run: npm run transcribe -- ${relative(audio)}`,
      );
    }
  }

  if (!existsSync(storyboardFile)) {
    warnings.push(
      "No storyboard.json yet. The video shows a placeholder until it is written.",
    );
    return { errors, warnings };
  }

  let storyboard;
  try {
    storyboard = readJson(storyboardFile);
  } catch (error) {
    errors.push(`storyboard.json is not valid JSON: ${error.message}`);
    return { errors, warnings };
  }

  const durationMs = metadata.durationMs;
  const words = wordsOf(transcript);
  const scenes = Array.isArray(storyboard.scenes) ? storyboard.scenes : [];

  if (storyboard.version !== 1) {
    errors.push('"version" must be 1.');
  }

  if (storyboard.source?.sha256 !== hash) {
    errors.push(
      `"source.sha256" does not match the audio file. It must be "${hash}".`,
    );
  }

  for (const field of ["title", "audience", "goal", "tone"]) {
    if (
      typeof storyboard[field] !== "string" ||
      storyboard[field].trim() === ""
    ) {
      errors.push(`"${field}" is missing or empty.`);
    }
  }

  if (!["rtl", "ltr"].includes(storyboard.direction)) {
    errors.push('"direction" must be "rtl" or "ltr".');
  }

  const visual = storyboard.visualLanguage ?? {};
  for (const field of ["concept", "typography", "motion"]) {
    if (typeof visual[field] !== "string" || visual[field].trim() === "") {
      errors.push(`"visualLanguage.${field}" is missing or empty.`);
    }
  }

  if (!visual.palette || Object.keys(visual.palette).length === 0) {
    errors.push('"visualLanguage.palette" must list the colours of the video.');
  }

  if (scenes.length === 0) {
    errors.push("The storyboard has no scenes.");
    return { errors, warnings };
  }

  const seen = new Set();
  scenes.forEach((scene, index) => {
    const label = `Scene ${index + 1} ("${scene.id}")`;
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(scene.id ?? "")) {
      errors.push(`${label}: "id" must be lower-case and hyphen-separated.`);
    }

    if (seen.has(scene.id)) {
      errors.push(`${label}: the id is used more than once.`);
    }

    seen.add(scene.id);

    if (!Number.isInteger(scene.startMs) || !Number.isInteger(scene.endMs)) {
      errors.push(
        `${label}: "startMs" and "endMs" must be whole milliseconds.`,
      );
      return;
    }

    const expectedStart = index === 0 ? 0 : scenes[index - 1].endMs;
    if (scene.startMs !== expectedStart) {
      errors.push(
        `${label}: starts at ${scene.startMs} ms but must start at ${expectedStart} ms, ` +
          (index === 0
            ? "the beginning of the narration."
            : "where the previous scene ends."),
      );
    }

    if (scene.endMs - scene.startMs < MIN_SCENE_MS) {
      errors.push(`${label}: is shorter than ${MIN_SCENE_MS / 1000} seconds.`);
    }

    const cut = words.find(
      (word) => word.startMs < scene.startMs && scene.startMs < word.endMs,
    );
    if (cut) {
      errors.push(
        `${label}: starts at ${scene.startMs} ms, in the middle of the word "${cut.text}" ` +
          `(${cut.startMs}-${cut.endMs} ms). Start it in the pause before or after.`,
      );
    }

    for (const field of ["title", "summary", "narration"]) {
      if (typeof scene[field] !== "string" || scene[field].trim() === "") {
        errors.push(`${label}: "${field}" is missing or empty.`);
      }
    }

    if (!scene.visual?.type || !scene.visual?.concept) {
      errors.push(`${label}: "visual.type" and "visual.concept" are required.`);
    }

    const cueIds = new Set();
    for (const cue of scene.cues ?? []) {
      const cueLabel = `${label}, cue "${cue.id}"`;
      if (!cue.id || cueIds.has(cue.id)) {
        errors.push(
          `${cueLabel}: cue ids must be present and unique within the scene.`,
        );
      }

      cueIds.add(cue.id);
      if (
        !Number.isInteger(cue.atMs) ||
        cue.atMs < scene.startMs ||
        cue.atMs > scene.endMs
      ) {
        errors.push(
          `${cueLabel}: "atMs" must lie inside the scene (${scene.startMs}-${scene.endMs} ms).`,
        );
        continue;
      }

      if (cue.word) {
        const target = normalise(cue.word);
        const matches = words.filter((word) => normalise(word.text) === target);
        const near = matches.find(
          (word) => Math.abs(word.startMs - cue.atMs) <= CUE_TOLERANCE_MS,
        );
        if (matches.length === 0) {
          errors.push(
            `${cueLabel}: the word "${cue.word}" is not in the transcript.`,
          );
        } else if (!near) {
          errors.push(
            `${cueLabel}: "${cue.word}" is not spoken at ${cue.atMs} ms. It is spoken at ` +
              `${matches.map((word) => `${word.startMs} ms`).join(", ")}.`,
          );
        }
      }
    }

    if (
      scene.endMs - scene.startMs > LONG_SCENE_MS &&
      (scene.cues ?? []).length === 0
    ) {
      warnings.push(
        `${label}: runs for ${clock(scene.endMs - scene.startMs)} without any cue. ` +
          "Long scenes need changes on screen that follow the narration.",
      );
    }
  });

  const last = scenes.at(-1);
  if (Number.isInteger(last.endMs) && last.endMs !== durationMs) {
    errors.push(
      `The last scene ends at ${last.endMs} ms but the narration is ${durationMs} ms long. ` +
        "The last scene must end exactly at the end of the audio.",
    );
  }

  const inCode = sceneIdsInCode(projectId);
  const inStoryboard = scenes.map((scene) => scene.id);
  for (const id of inStoryboard) {
    const uses = inCode.filter((used) => used === id).length;
    if (uses === 0) {
      errors.push(
        `Scene "${id}" is in the storyboard but no <NarrationScene id="${id}"> exists in src/projects/${projectId}/.`,
      );
    } else if (uses > 1) {
      errors.push(
        `Scene "${id}" is used ${uses} times in the code. Use each scene once.`,
      );
    }
  }

  // A project built on several recordings uses the scenes of all of them,
  // so scene ids must be unique across the project's storyboards.
  const siblingIds = narrationsOf(projectId)
    .filter((item) => item.dir !== dir)
    .flatMap((item) => {
      const file = path.join(item.dir, "storyboard.json");
      try {
        return existsSync(file)
          ? (readJson(file).scenes ?? []).map((scene) => scene.id)
          : [];
      } catch {
        return [];
      }
    });
  for (const id of inStoryboard) {
    if (siblingIds.includes(id)) {
      errors.push(
        `Scene "${id}" is also in the storyboard of another recording of this project. Scene ids must be unique within a project.`,
      );
    }
  }

  for (const id of new Set(inCode)) {
    if (!inStoryboard.includes(id) && !siblingIds.includes(id)) {
      errors.push(
        `<NarrationScene id="${id}"> is used in the code but the storyboard has no such scene.`,
      );
    }
  }

  return { errors, warnings, scenes: scenes.length, durationMs };
};

const initStoryboard = ({ audio, dir }) => {
  const file = path.join(dir, "storyboard.json");
  if (existsSync(file)) {
    throw new RenderError(`${relative(file)} already exists. Edit it instead.`);
  }

  if (!existsSync(path.join(dir, "transcript.json"))) {
    throw new RenderError(
      `Transcribe first: npm run transcribe -- ${relative(audio)}`,
    );
  }

  const transcript = readJson(path.join(dir, "transcript.json"));
  const paragraphs = transcript.paragraphs;
  // Each scene runs to the middle of the pause before the next block of speech.
  const boundaries = paragraphs
    .slice(1)
    .map((paragraph, index) =>
      Math.round((paragraphs[index].endMs + paragraph.startMs) / 2),
    );
  const starts = [0, ...boundaries];
  const ends = [...boundaries, transcript.durationMs];

  const storyboard = {
    version: 1,
    source: {
      audio: path.basename(audio),
      sha256: transcript.source.sha256,
      durationMs: transcript.durationMs,
    },
    language: transcript.language,
    direction: transcript.direction,
    title: "",
    audience: "",
    goal: "",
    tone: "",
    visualLanguage: {
      concept: "",
      palette: {},
      typography: "",
      motifs: [],
      motion: "",
    },
    scenes: paragraphs.map((paragraph, index) => ({
      id: `scene-${index + 1}`,
      startMs: starts[index],
      endMs: ends[index],
      title: "",
      summary: "",
      narration: paragraph.text,
      visual: { type: "", concept: "", elements: [] },
      onScreenText: [],
      cues: [],
    })),
  };

  writeFileSync(file, `${JSON.stringify(storyboard, null, 2)}\n`);
  console.log(
    `\nWrote ${relative(file)} with ${storyboard.scenes.length} scenes, one per block of speech.\n` +
      "This is only a timing skeleton. Regroup the scenes by meaning, then fill in every field.\n",
  );
};

const find = ({ dir }, text) => {
  const transcript = readJson(path.join(dir, "transcript.json"));
  const words = wordsOf(transcript);
  const wanted = text.split(/\s+/).map(normalise).filter(Boolean);
  const hits = [];
  for (let index = 0; index <= words.length - wanted.length; index++) {
    if (
      wanted.every(
        (part, offset) => normalise(words[index + offset].text) === part,
      )
    ) {
      hits.push(words.slice(index, index + wanted.length));
    }
  }

  if (hits.length === 0) {
    console.log(`\n"${text}" is not in the transcript.\n`);
    return;
  }

  console.log(`\n"${text}" is spoken ${hits.length} time(s):\n`);
  for (const hit of hits) {
    console.log(
      `  atMs ${String(hit[0].startMs).padStart(7)}   until ${hit.at(-1).endMs} ms   ` +
        `"${hit.map((word) => word.text).join(" ")}"   confidence ${Math.round(Math.min(...hit.map((word) => word.confidence)) * 100)}%`,
    );
  }

  console.log("");
};

runMain(async () => {
  const options = parseArgs(process.argv.slice(2), {
    values: ["project", "find", "narration"],
    flags: ["all", "init"],
  });

  if (!options.all && !options.project) {
    throw new RenderError(
      "Pass --project <id>, or --all to check every project.",
    );
  }

  let narrations = (options.all ? allProjects() : [options.project]).flatMap(
    narrationsOf,
  );
  if (options.narration) {
    narrations = narrations.filter(
      (item) => path.basename(item.dir) === options.narration,
    );
  }

  if (narrations.length === 0) {
    if (options.all) {
      console.log("No narration recordings in any project.");
      return;
    }

    throw new RenderError(
      `No narration recording in public/projects/${options.project}/narration/.`,
    );
  }

  if (options.find || options.init) {
    if (narrations.length > 1) {
      throw new RenderError(
        `This project has several recordings. Add --narration <name>: ${narrations
          .map((item) => path.basename(item.dir))
          .join(", ")}`,
      );
    }

    if (options.find) {
      find(narrations[0], options.find);
    } else {
      initStoryboard(narrations[0]);
    }

    return;
  }

  let failed = false;
  for (const narration of narrations) {
    const result = checkNarration(narration);
    console.log(`\n${relative(narration.audio)}`);
    for (const warning of result.warnings) {
      console.log(`  note   ${warning}`);
    }

    for (const error of result.errors) {
      console.log(`  error  ${error}`);
    }

    if (result.errors.length === 0) {
      console.log(
        result.scenes
          ? `  Storyboard is consistent: ${result.scenes} scenes over ${clock(result.durationMs)}.`
          : "  Transcript files are up to date.",
      );
    } else {
      failed = true;
    }
  }

  console.log("");
  if (failed) {
    process.exit(1);
  }
});
