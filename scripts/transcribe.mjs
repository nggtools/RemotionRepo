#!/usr/bin/env node
/**
 * Transcribes narration audio on the CPU with faster-whisper and writes the
 * files a narrated video is built from.
 *
 *   npm run transcribe -- public/projects/spring-campaign/narration/talk.mp3
 *   npm run transcribe -- --project spring-campaign
 *   npm run transcribe -- uploads/interview.m4a --language en
 *
 * For an audio file <folder>/<name>.<ext> the results go to <folder>/<name>/:
 *
 *   transcript.txt        readable transcript, one paragraph per block of speech
 *   transcript.json       segments, words, confidence, speech and silence
 *   captions.json         word-level captions for @remotion/captions
 *   subtitles.srt         standard subtitles
 *   audio-metadata.json   exact duration and technical metadata
 *
 * storyboard.json is written afterwards by Claude; see CLAUDE.md.
 *
 * Mis-heard words are fixed in corrections.json in the same folder, a list
 * of { "atMs": 3330, "heard": "as recognised", "text": "as it should read" }.
 * Corrections are applied on every run and survive a new transcription.
 *
 * The audio file is only read. Results are cached by the SHA-256 of its
 * content: an unchanged file with unchanged settings is not transcribed again.
 *
 * Options
 *   --project <id>       Transcribe every audio file in public/projects/<id>/narration/.
 *   --language <code>    he (default), en, another Whisper language code,
 *                        auto (detect one language), or mixed (detect the
 *                        language of every segment).
 *   --model <name>       Override the model: tiny, base, small, medium,
 *                        large-v3, large-v3-turbo, or a Hugging Face repository
 *                        in CTranslate2 format.
 *   --prompt <text>      Names and terms as they should be spelled.
 *   --threads <n>        CPU threads. Default: all available cores.
 *   --force              Transcribe again even when a cached result exists.
 *   --offline            Never download a model; fail if it is not cached.
 *   --check              Report whether cached results are valid; change nothing.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs, RenderError, root, runMain } from "./lib/engine.mjs";
import {
  applyCorrections,
  buildTranscript,
  refreshTranscript,
  toCaptions,
  toSrt,
  toText,
} from "./lib/narration-formats.mjs";
import { readSettings } from "./lib/settings.mjs";
import { availableMemoryMb, cpuCount } from "./lib/system.mjs";

// Bump when the output format or the processing changes, to invalidate caches.
const PIPELINE_VERSION = 1;
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".m4a", ".aac", ".flac"]);
const UV_VERSION = "0.11.32";

const remotionBin = path.join(root, "node_modules", ".bin", "remotion");
const toolDir = path.join(root, "tools", "transcribe");
const cacheRoot = process.env.TRANSCRIBE_CACHE_DIR
  ? path.resolve(process.env.TRANSCRIBE_CACHE_DIR)
  : path.join(root, ".cache", "transcribe");

const relative = (file) => path.relative(root, file).split(path.sep).join("/");

const sha256 = (file) =>
  new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    createReadStream(file)
      .on("data", (chunk) => hash.update(chunk))
      .on("end", () => resolve(hash.digest("hex")))
      .on("error", reject);
  });

// Remotion ships FFmpeg and ffprobe, so no system package is required.
const ffmpeg = (args) =>
  spawnSync(remotionBin, ["ffmpeg", "-hide_banner", ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });

const ffprobe = (file) => {
  const result = spawnSync(
    remotionBin,
    [
      "ffprobe",
      "-v",
      "error",
      "-show_format",
      "-show_streams",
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
    return JSON.parse(result.stdout);
  } catch {
    return null;
  }
};

const number = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** Finds uv, or installs the pinned version into the cache folder. */
const findUv = () => {
  const bootstrap = path.join(cacheRoot, "uv", "bin", "uv");
  const candidates = [
    "uv",
    path.join(os.homedir(), ".local", "bin", "uv"),
    bootstrap,
  ];
  for (const candidate of candidates) {
    if (spawnSync(candidate, ["--version"], { stdio: "ignore" }).status === 0) {
      return candidate;
    }
  }

  console.log(
    `Installing uv ${UV_VERSION} (Python package manager) into .cache/ ...`,
  );
  const venv = path.join(cacheRoot, "uv");
  const created = spawnSync("python3", ["-m", "venv", venv], {
    stdio: "inherit",
  });
  if (created.status !== 0) {
    throw new RenderError(
      "Python 3 with the venv module is needed to set up transcription. " +
        "In Codespaces, rebuild the container; elsewhere install python3-venv, or install uv.",
    );
  }

  const installed = spawnSync(
    path.join(venv, "bin", "python"),
    [
      "-m",
      "pip",
      "install",
      "--quiet",
      "--disable-pip-version-check",
      `uv==${UV_VERSION}`,
    ],
    { stdio: "inherit" },
  );
  if (installed.status !== 0) {
    throw new RenderError(
      "Could not install uv. Check the network connection and try again.",
    );
  }

  return bootstrap;
};

/**
 * Chooses the model and decoding mode for the requested language.
 *
 * `mixed` routes each passage of speech to the model of its own language.
 * The single-pass alternatives were tested and rejected: with automatic
 * language detection, the standard model translated Hebrew passages into
 * English instead of transcribing them.
 */
const resolveModel = ({ language, model }, settings) => {
  const { transcription } = settings;
  const modelFor = (code) =>
    model ?? transcription.models[code] ?? transcription.multilingualModel;

  if (language === "mixed") {
    const languages = transcription.mixedLanguages;
    return {
      // The standard model identifies the language of each passage.
      model: transcription.multilingualModel,
      language: null,
      routeLanguages: languages,
      languageModels: Object.fromEntries(
        languages.map((code) => [code, modelFor(code)]),
      ),
      label: languages.map((code) => `${code}: ${modelFor(code)}`).join(", "),
    };
  }

  if (language === "auto") {
    const chosen = model ?? transcription.multilingualModel;
    return { model: chosen, language: null, label: chosen };
  }

  return { model: modelFor(language), language, label: modelFor(language) };
};

/** Exact duration from the decoded samples of the 16 kHz mono WAV. */
const wavDurationSeconds = (file) => {
  const header = readFileSync(file).subarray(0, 4096);
  const dataAt = header.indexOf("data");
  const headerBytes = dataAt === -1 ? 44 : dataAt + 8;
  return (statSync(file).size - headerBytes) / 2 / 16000;
};

const detectSilence = (file, { thresholdDb, minDurationMs }) => {
  const result = ffmpeg([
    "-i",
    file,
    "-map",
    "0:a:0",
    "-af",
    `silencedetect=noise=${thresholdDb}dB:d=${minDurationMs / 1000}`,
    "-f",
    "null",
    "-",
  ]);
  const intervals = [];
  let start = null;
  for (const line of (result.stderr ?? "").split("\n")) {
    const startMatch = /silence_start: (-?[\d.]+)/.exec(line);
    const endMatch = /silence_end: ([\d.]+)/.exec(line);
    if (startMatch) {
      start = Math.max(0, Number(startMatch[1]));
    } else if (endMatch && start !== null) {
      intervals.push({
        startMs: Math.round(start * 1000),
        endMs: Math.round(Number(endMatch[1]) * 1000),
      });
      start = null;
    }
  }

  return { intervals, openStart: start };
};

const buildAudioMetadata = ({
  file,
  hash,
  probe,
  durationSeconds,
  transcript,
  silenceOptions,
  level = null,
}) => {
  const stream = probe.streams.find((item) => item.codec_type === "audio");
  const durationMs = Math.round(durationSeconds * 1000);
  const speech = transcript.speech;
  const speechMs = speech.reduce(
    (total, part) => total + (part.endMs - part.startMs),
    0,
  );
  const reported = number(probe.format.duration);

  return {
    version: 1,
    file: path.basename(file),
    sha256: hash,
    sizeBytes: statSync(file).size,
    /** Measured from the decoded samples. This is the value to trust. */
    durationSeconds: Number(durationSeconds.toFixed(3)),
    durationMs,
    container: {
      format: probe.format.format_name ?? null,
      formatLongName: probe.format.format_long_name ?? null,
      /** As stated by the file. For raw AAC this is only an estimate. */
      reportedDurationSeconds: reported,
      reportedDurationDiffersBySeconds:
        reported === null
          ? null
          : Number((reported - durationSeconds).toFixed(3)),
      startTimeSeconds: number(probe.format.start_time),
      bitRate: number(probe.format.bit_rate),
    },
    audio: {
      codec: stream.codec_name ?? null,
      codecLongName: stream.codec_long_name ?? null,
      profile: stream.profile ?? null,
      sampleRate: number(stream.sample_rate),
      channels: number(stream.channels),
      channelLayout: stream.channel_layout ?? null,
      bitsPerSample:
        number(stream.bits_per_raw_sample) ??
        number(stream.bits_per_sample) ??
        null,
      bitRate: number(stream.bit_rate),
    },
    /** Loudness of the recording in dBFS. A peak far below 0 means a quiet file. */
    level,
    speech: {
      segments: speech,
      totalMs: speechMs,
      firstSpeechMs: speech[0]?.startMs ?? null,
      lastSpeechMs: speech.at(-1)?.endMs ?? null,
      shareOfDuration:
        durationMs > 0 ? Number((speechMs / durationMs).toFixed(3)) : null,
    },
    silence: {
      thresholdDb: silenceOptions.thresholdDb,
      minDurationMs: silenceOptions.minDurationMs,
      intervals: transcript.silences,
      leadingMs:
        transcript.silences[0]?.startMs === 0
          ? transcript.silences[0].endMs
          : 0,
      trailingMs:
        transcript.silences.at(-1)?.endMs >= durationMs - 20
          ? durationMs - transcript.silences.at(-1).startMs
          : 0,
    },
    tags: probe.format.tags ?? {},
  };
};

const writeOutputs = ({ outputDir, transcript, metadata }) => {
  mkdirSync(outputDir, { recursive: true });
  const write = (name, content) =>
    writeFileSync(path.join(outputDir, name), content);
  write("transcript.json", `${JSON.stringify(transcript, null, 2)}\n`);
  write("transcript.txt", toText(transcript));
  write(
    "captions.json",
    `${JSON.stringify(toCaptions(transcript), null, 2)}\n`,
  );
  write("subtitles.srt", toSrt(transcript));
  write("audio-metadata.json", `${JSON.stringify(metadata, null, 2)}\n`);
};

/** Reads corrections.json and applies it; reports what could not be placed. */
const correct = (outputDir, transcript) => {
  const file = path.join(outputDir, "corrections.json");
  if (!existsSync(file)) {
    return applyCorrections(transcript, []);
  }

  let corrections;
  try {
    corrections = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new RenderError(
      `${relative(file)} is not valid JSON: ${error.message}`,
    );
  }

  if (!Array.isArray(corrections)) {
    throw new RenderError(
      `${relative(file)} must contain a list of corrections.`,
    );
  }

  const result = applyCorrections(transcript, corrections);
  if (corrections.length > 0) {
    console.log(
      `  ${result.applied} of ${corrections.length} corrections applied.`,
    );
  }

  for (const item of result.unmatched) {
    console.log(
      `  Warning: correction not applied: "${item.heard}" was not recognised near ${item.atMs} ms.`,
    );
  }

  return result;
};

const DERIVED_FILES = [
  "transcript.json",
  "transcript.txt",
  "captions.json",
  "subtitles.srt",
  "audio-metadata.json",
];

/** Returns the cached transcript when it matches the audio and the settings. */
const readCache = ({ outputDir, hash, engineKey }) => {
  const file = path.join(outputDir, "transcript.json");
  if (!existsSync(file)) {
    return { transcript: null, reason: "no transcript yet" };
  }

  try {
    const transcript = JSON.parse(readFileSync(file, "utf8"));
    if (transcript.source?.sha256 !== hash) {
      return { transcript: null, reason: "the audio file has changed" };
    }

    if (transcript.engine?.key !== engineKey) {
      return {
        transcript: null,
        reason: "the transcription settings have changed",
      };
    }

    return { transcript, reason: null };
  } catch {
    return {
      transcript: null,
      reason: "the stored transcript could not be read",
    };
  }
};

const transcribeFile = async ({ file, options, settings, getUv }) => {
  const extension = path.extname(file).toLowerCase();
  if (!AUDIO_EXTENSIONS.has(extension)) {
    throw new RenderError(
      `${relative(file)} is not a supported audio file. Supported: MP3, WAV, M4A, AAC, FLAC.`,
    );
  }

  const probe = ffprobe(file);
  const audioStream = probe?.streams?.find(
    (item) => item.codec_type === "audio",
  );
  if (!audioStream) {
    throw new RenderError(
      `${relative(file)} could not be read as audio. The upload may be incomplete.`,
    );
  }

  const outputDir = path.join(
    path.dirname(file),
    path.basename(file, extension),
  );
  const hash = await sha256(file);
  // Without --language, a recording keeps the language it was transcribed
  // in before; a new recording gets the workspace default.
  let previousLanguage = null;
  try {
    const previous = JSON.parse(
      readFileSync(path.join(outputDir, "transcript.json"), "utf8"),
    );
    if (previous.source?.sha256 === hash) {
      previousLanguage = previous.engine?.requestedLanguage ?? null;
    }
  } catch {
    // No earlier transcript.
  }

  const language =
    options.language ??
    previousLanguage ??
    settings.transcription.defaultLanguage;
  const choice = resolveModel({ language, model: options.model }, settings);
  const { computeType, beamSize } = settings.transcription;
  const prompt = options.prompt ?? null;
  const engineKey = [
    `v${PIPELINE_VERSION}`,
    choice.label,
    language,
    computeType,
    `beam${beamSize}`,
    prompt
      ? createHash("sha256").update(prompt).digest("hex").slice(0, 12)
      : "noprompt",
  ].join("|");

  const cache = options.force
    ? { transcript: null, reason: "--force was given" }
    : readCache({ outputDir, hash, engineKey });

  console.log(`\n${relative(file)}`);

  if (options.check) {
    const missing = DERIVED_FILES.filter(
      (name) => !existsSync(path.join(outputDir, name)),
    );
    const valid = cache.transcript !== null && missing.length === 0;
    console.log(
      valid
        ? "  Cached results are valid."
        : `  Not up to date: ${cache.reason ?? `missing ${missing.join(", ")}`}.`,
    );
    return { file, outputDir, valid, cached: valid };
  }

  if (cache.transcript) {
    // Rebuild the derived files from the cached transcript. This is instant
    // and repairs a folder in which a file was deleted or edited.
    const metadataFile = path.join(outputDir, "audio-metadata.json");
    const metadata = existsSync(metadataFile)
      ? JSON.parse(readFileSync(metadataFile, "utf8"))
      : buildAudioMetadata({
          file,
          hash,
          probe,
          durationSeconds: cache.transcript.durationMs / 1000,
          transcript: cache.transcript,
          silenceOptions: settings.transcription.silence,
        });
    console.log(
      `  Using the cached transcript. The audio has not changed, so it is not transcribed again.`,
    );
    // Corrections are re-applied and every other field and file is rebuilt
    // from the words. The recording may also have been renamed or moved.
    correct(outputDir, cache.transcript);
    const transcript = refreshTranscript({
      ...cache.transcript,
      source: { ...cache.transcript.source, file: path.basename(file) },
    });
    metadata.file = path.basename(file);
    writeOutputs({ outputDir, transcript, metadata });
    console.log(
      `  ${transcript.stats.words} words, ${(transcript.durationMs / 1000).toFixed(1)}s. ` +
        `Files refreshed in ${relative(outputDir)}/`,
    );
    return { file, outputDir, transcript, cached: true };
  }

  console.log(`  Transcribing: ${cache.reason}.`);
  console.log(
    `  Model ${choice.label}; language ${language}; ${computeType} on ${options.threads ?? cpuCount()} CPU threads`,
  );

  // Mixed mode keeps two models in memory.
  const neededMb =
    settings.transcription.minimumMemoryMb + (choice.routeLanguages ? 1000 : 0);
  const memoryMb = availableMemoryMb();
  if (memoryMb < neededMb) {
    console.log(
      `  Warning: only ${memoryMb} MB of memory is available. This run needs about ` +
        `${neededMb} MB. If it fails, use the "Transcribe narration" ` +
        "workflow in GitHub Actions, or pass --model small.",
    );
  }

  const work = mkdtempSync(path.join(os.tmpdir(), "narration-"));
  try {
    // A 16 kHz mono copy is what Whisper reads. It is a temporary file; the
    // upload itself is never changed and stays the audio of the final video.
    const wav = path.join(work, "audio-16k.wav");
    const converted = ffmpeg([
      "-loglevel",
      "error",
      "-y",
      "-i",
      file,
      "-map",
      "0:a:0",
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-c:a",
      "pcm_s16le",
      wav,
    ]);
    if (converted.status !== 0 || !existsSync(wav)) {
      throw new RenderError(
        `FFmpeg could not decode ${relative(file)}: ${(converted.stderr ?? "").trim().split("\n").at(-1)}`,
      );
    }

    const durationSeconds = wavDurationSeconds(wav);
    if (durationSeconds < 0.2) {
      throw new RenderError(
        `${relative(file)} contains no audio to transcribe.`,
      );
    }

    const silence = detectSilence(file, settings.transcription.silence);
    const silences = [...silence.intervals];
    if (silence.openStart !== null) {
      silences.push({
        startMs: Math.round(silence.openStart * 1000),
        endMs: Math.round(durationSeconds * 1000),
      });
    }

    const rawFile = path.join(work, "raw.json");
    const pythonArgs = [
      "run",
      "--project",
      toolDir,
      "--frozen",
      "--no-dev",
      "python",
      path.join(toolDir, "transcribe.py"),
      "--audio",
      wav,
      "--output",
      rawFile,
      "--model",
      choice.model,
      "--cache-dir",
      path.join(cacheRoot, "models"),
      "--compute-type",
      computeType,
      "--beam-size",
      String(beamSize),
      "--threads",
      String(options.threads ?? cpuCount()),
      ...(choice.language ? ["--language", choice.language] : []),
      ...(choice.routeLanguages
        ? [
            "--route-languages",
            choice.routeLanguages.join(","),
            "--language-models",
            JSON.stringify(choice.languageModels),
          ]
        : []),
      ...(prompt ? ["--initial-prompt", prompt] : []),
      ...(options.offline ? ["--offline"] : []),
    ];

    const startedAt = Date.now();
    const run = spawnSync(getUv(), pythonArgs, {
      stdio: "inherit",
      env: {
        ...process.env,
        UV_PROJECT_ENVIRONMENT: path.join(cacheRoot, "venv"),
        HF_HUB_DISABLE_TELEMETRY: "1",
        HF_HUB_DISABLE_PROGRESS_BARS: process.stdout.isTTY ? "" : "1",
        PYTHONUNBUFFERED: "1",
      },
    });
    if (run.status !== 0 || !existsSync(rawFile)) {
      throw new RenderError(
        "Transcription did not complete. See the message above. Common causes: the model " +
          "download was interrupted (run the command again; it resumes), or the machine ran " +
          'out of memory (use the "Transcribe narration" workflow in GitHub Actions).',
      );
    }

    const raw = JSON.parse(readFileSync(rawFile, "utf8"));
    const durationMs = Math.round(durationSeconds * 1000);
    const transcript = buildTranscript({
      raw,
      silences,
      source: {
        file: path.basename(file),
        sha256: hash,
        durationSeconds: Number(durationSeconds.toFixed(3)),
        durationMs,
      },
      engine: {
        name: "faster-whisper",
        key: engineKey,
        model: choice.label,
        requestedLanguage: language,
        computeType,
        beamSize,
        wordTimestamps: true,
        vadFilter: true,
        prompt,
      },
    });
    correct(outputDir, transcript);
    Object.assign(transcript, refreshTranscript(transcript));
    const metadata = buildAudioMetadata({
      file,
      hash,
      probe,
      durationSeconds,
      transcript,
      silenceOptions: settings.transcription.silence,
      level: raw.level
        ? { peakDb: raw.level.peak_db, rmsDb: raw.level.rms_db }
        : null,
    });
    writeOutputs({ outputDir, transcript, metadata });

    const seconds = (Date.now() - startedAt) / 1000;
    console.log(
      `  Done in ${seconds.toFixed(0)}s: ${transcript.stats.words} words, language ${transcript.language} ` +
        `(${transcript.direction}), audio ${durationSeconds.toFixed(2)}s`,
    );
    if (raw.timing) {
      console.log(
        `  Decoding took ${raw.timing.transcribe_seconds}s ` +
          `(${(1 / raw.timing.realtime_factor).toFixed(1)}x faster than real time), ` +
          `model loading ${raw.timing.model_load_seconds}s, peak memory ${raw.timing.peak_memory_mb} MB`,
      );
    }
    console.log(`  Results in ${relative(outputDir)}/`);

    if (raw.level?.peak_db !== null && raw.level?.peak_db < -20) {
      console.log(
        `  Warning: the recording is very quiet (peak ${raw.level.peak_db} dBFS). ` +
          "Quiet passages may be missing from the transcript.",
      );
    }

    if (
      metadata.speech.shareOfDuration !== null &&
      metadata.speech.shareOfDuration < 0.3
    ) {
      console.log(
        `  Warning: speech was found in only ${Math.round(metadata.speech.shareOfDuration * 100)}% of the recording. ` +
          "Check that the transcript is complete.",
      );
    }

    const doubtful = transcript.segments
      .flatMap((segment) => segment.words)
      .filter((word) => word.confidence < 0.5 && word.heard === undefined);
    if (doubtful.length > 0) {
      console.log(
        `  ${doubtful.length} words have low confidence and should be checked against the audio:`,
      );
      for (const word of doubtful.slice(0, 12)) {
        console.log(
          `    ${(word.startMs / 1000).toFixed(1).padStart(6)}s  ${word.text}  (${Math.round(word.confidence * 100)}%)`,
        );
      }
    }

    return { file, outputDir, transcript, cached: false };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
};

runMain(async () => {
  const argv = process.argv.slice(2);
  const files = argv.filter((arg, index) => {
    const previous = argv[index - 1];
    const isValue =
      previous?.startsWith("--") &&
      !previous.includes("=") &&
      !["--force", "--offline", "--check"].includes(previous);
    return !arg.startsWith("--") && !isValue;
  });
  const options = parseArgs(
    argv.filter((arg) => !files.includes(arg)),
    {
      values: ["project", "language", "model", "prompt", "threads"],
      flags: ["force", "offline", "check"],
    },
  );

  if (!existsSync(remotionBin)) {
    throw new RenderError(
      'Dependencies are not installed. Run "npm ci" first.',
    );
  }

  const targets = files.map((file) => path.resolve(root, file));
  if (options.project) {
    const folder = path.join(
      root,
      "public",
      "projects",
      options.project,
      "narration",
    );
    if (!existsSync(folder)) {
      throw new RenderError(`${relative(folder)} does not exist.`);
    }

    targets.push(
      ...readdirSync(folder)
        .filter((name) =>
          AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()),
        )
        .map((name) => path.join(folder, name)),
    );
  }

  if (targets.length === 0) {
    throw new RenderError(
      "Pass an audio file, or --project <id> to transcribe the narration of a project.",
    );
  }

  const resultFolders = new Map();
  for (const file of targets) {
    if (!existsSync(file) || !statSync(file).isFile()) {
      throw new RenderError(`${relative(file)} was not found.`);
    }

    // talk.mp3 and talk.wav would both write to the folder "talk".
    const folder = path.join(
      path.dirname(file),
      path.basename(file, path.extname(file)),
    );
    if (resultFolders.has(folder)) {
      throw new RenderError(
        `${relative(file)} and ${relative(resultFolders.get(folder))} have the same name. ` +
          "Rename one of them: results are stored in a folder named after the file.",
      );
    }

    resultFolders.set(folder, file);
  }

  const settings = readSettings();
  // uv and Python are only needed when something has to be transcribed.
  let uv = null;
  const getUv = () => (uv ??= findUv());
  const results = [];
  for (const file of targets) {
    results.push(await transcribeFile({ file, options, settings, getUv }));
  }

  console.log("");
  if (options.check && results.some((result) => !result.valid)) {
    process.exit(2);
  }
});
