"""Transcribes one audio file with faster-whisper on the CPU.

This script is called by scripts/transcribe.mjs, which prepares the audio,
decides whether a cached result can be reused, and writes the output files.
It does one thing: turn a 16 kHz mono WAV into timestamped segments and
words, and report which parts of the recording contain speech.

Two modes:

- Single model (default): the whole recording is decoded by one model, in a
  given language or in a language detected once.
- Routed (--route-languages he,en): for narration that switches between
  languages. Each stretch of speech is assigned the more likely of the listed
  languages and decoded by the model configured for that language, with the
  language stated explicitly. This avoids the failure seen with automatic
  modes, where speech in one language is translated into the other.

Timestamps are in seconds on the timeline of the file it is given. Silence
removed by the voice-activity filter does not shift them.
"""

from __future__ import annotations

import argparse
import json
import math
import resource
import sys
import time
import wave
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.vad import VadOptions, get_speech_timestamps

SAMPLE_RATE = 16000
# A stretch of speech shorter than this is too short to identify reliably;
# it takes the language of the speech around it.
MIN_DETECTION_SECONDS = 1.5


def log(message: str) -> None:
    print(message, file=sys.stderr, flush=True)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audio", required=True, help="16 kHz mono 16-bit WAV file")
    parser.add_argument("--output", required=True, help="Path of the JSON result")
    parser.add_argument("--model", required=True, help="Model name or Hugging Face repository")
    parser.add_argument("--cache-dir", required=True, help="Where model files are stored")
    parser.add_argument("--language", default=None, help="Language code, or omit to detect")
    parser.add_argument(
        "--route-languages",
        default=None,
        help="Comma-separated languages to route between, e.g. he,en",
    )
    parser.add_argument(
        "--language-models",
        default="{}",
        help="JSON object mapping a language to its model, for routed mode",
    )
    parser.add_argument("--compute-type", default="int8")
    parser.add_argument("--threads", type=int, default=0, help="CPU threads; 0 lets the library decide")
    parser.add_argument("--beam-size", type=int, default=5)
    parser.add_argument("--initial-prompt", default=None)
    parser.add_argument("--vad-min-silence-ms", type=int, default=500)
    parser.add_argument("--vad-speech-pad-ms", type=int, default=200)
    parser.add_argument("--offline", action="store_true", help="Never download; fail if the model is not cached")
    return parser.parse_args()


def read_wav(path: str) -> np.ndarray:
    """Reads the 16 kHz mono 16-bit WAV that FFmpeg prepared."""
    with wave.open(path, "rb") as handle:
        if (
            handle.getframerate() != SAMPLE_RATE
            or handle.getnchannels() != 1
            or handle.getsampwidth() != 2
        ):
            raise SystemExit("Expected a 16 kHz mono 16-bit WAV file.")
        frames = handle.readframes(handle.getnframes())
    return np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0


def confidence_from_logprob(avg_logprob: float) -> float:
    return round(max(0.0, min(1.0, math.exp(avg_logprob))), 4)


def to_db(value: float) -> float | None:
    return round(20 * math.log10(value), 1) if value > 0 else None


class Models:
    """Loads each model once and keeps it for the rest of the run."""

    def __init__(self, args: argparse.Namespace) -> None:
        self.args = args
        self.loaded: dict[str, WhisperModel] = {}
        self.load_seconds = 0.0

    def get(self, name: str) -> WhisperModel:
        if name not in self.loaded:
            started = time.monotonic()
            log(f"Loading model {name} ({self.args.compute_type}, CPU). The first run downloads it.")
            self.loaded[name] = WhisperModel(
                name,
                device="cpu",
                compute_type=self.args.compute_type,
                cpu_threads=self.args.threads,
                download_root=self.args.cache_dir,
                local_files_only=self.args.offline,
            )
            self.load_seconds += time.monotonic() - started
        return self.loaded[name]


def decode(
    model: WhisperModel,
    samples: np.ndarray,
    *,
    language: str | None,
    offset: float,
    args: argparse.Namespace,
    vad_options: VadOptions,
    on_progress,
) -> tuple[list[dict], object]:
    """Decodes `samples` and returns segments with times shifted by `offset`."""
    iterator, info = model.transcribe(
        samples,
        language=language,
        task="transcribe",
        beam_size=args.beam_size,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters=vad_options,
        # Each window is decoded on its own merits. Carrying text forward can
        # make a mistake repeat through the rest of a long narration.
        condition_on_previous_text=False,
        initial_prompt=args.initial_prompt,
    )

    segments = []
    for segment in iterator:
        segments.append(
            {
                "start": round(segment.start + offset, 3),
                "end": round(segment.end + offset, 3),
                "text": segment.text,
                "language": language or info.language,
                "confidence": confidence_from_logprob(segment.avg_logprob),
                "avg_logprob": round(segment.avg_logprob, 4),
                "no_speech_prob": round(segment.no_speech_prob, 4),
                "compression_ratio": round(segment.compression_ratio, 3),
                "words": [
                    {
                        "word": word.word,
                        "start": round(word.start + offset, 3),
                        "end": round(word.end + offset, 3),
                        "probability": round(word.probability, 4),
                    }
                    for word in (segment.words or [])
                ],
            }
        )
        on_progress(segment.end + offset)
    return segments, info


def route_spans(
    detector: WhisperModel,
    samples: np.ndarray,
    speech: list[dict],
    languages: list[str],
) -> list[dict]:
    """Assigns a language to every stretch of speech and merges neighbours."""
    labelled = []
    for part in speech:
        chunk = samples[int(part["start"] * SAMPLE_RATE) : int(part["end"] * SAMPLE_RATE)]
        language = None
        probability = None
        if len(chunk) >= MIN_DETECTION_SECONDS * SAMPLE_RATE:
            _, _, all_probabilities = detector.detect_language(audio=chunk)
            scores = dict(all_probabilities)
            language = max(languages, key=lambda code: scores.get(code, 0.0))
            total = sum(scores.get(code, 0.0) for code in languages)
            probability = round(scores.get(language, 0.0) / total, 4) if total > 0 else None
        labelled.append({**part, "language": language, "probability": probability})

    # Very short stretches take the language of the nearest identified one.
    known = [item["language"] for item in labelled if item["language"]]
    fallback = known[0] if known else languages[0]
    previous = None
    for index, item in enumerate(labelled):
        if item["language"] is None:
            following = next((x["language"] for x in labelled[index + 1 :] if x["language"]), None)
            item["language"] = previous or following or fallback
        previous = item["language"]

    spans: list[dict] = []
    for item in labelled:
        if spans and spans[-1]["language"] == item["language"]:
            spans[-1]["end"] = item["end"]
        else:
            spans.append({"start": item["start"], "end": item["end"], "language": item["language"]})
    return spans


def main() -> None:
    args = parse_args()
    Path(args.cache_dir).mkdir(parents=True, exist_ok=True)
    models = Models(args)

    samples = read_wav(args.audio)
    duration = len(samples) / SAMPLE_RATE
    vad_options = VadOptions(
        min_silence_duration_ms=args.vad_min_silence_ms,
        speech_pad_ms=args.vad_speech_pad_ms,
    )

    # Speech regions, reported separately so the video can react to pauses.
    speech = [
        {
            "start": round(chunk["start"] / SAMPLE_RATE, 3),
            "end": round(chunk["end"] / SAMPLE_RATE, 3),
        }
        for chunk in get_speech_timestamps(samples, vad_options)
    ]

    last_report = [0.0]

    def on_progress(position: float) -> None:
        if duration > 0 and position - last_report[0] >= 30:
            last_report[0] = position
            log(f"  {min(100, round(100 * position / duration))}%  {position:.0f}s of {duration:.0f}s")

    started = time.monotonic()
    spans: list[dict] = []
    if args.route_languages:
        languages = [code.strip() for code in args.route_languages.split(",") if code.strip()]
        language_models = json.loads(args.language_models)
        spans = route_spans(models.get(args.model), samples, speech, languages)
        log("  Languages found: " + ", ".join(f"{s['language']} {s['start']:.0f}-{s['end']:.0f}s" for s in spans))

        segments = []
        for span in spans:
            # Half a second of context on each side; the voice filter trims it.
            start = max(0.0, span["start"] - 0.5)
            end = min(duration, span["end"] + 0.5)
            part, _ = decode(
                models.get(language_models.get(span["language"], args.model)),
                samples[int(start * SAMPLE_RATE) : int(end * SAMPLE_RATE)],
                language=span["language"],
                offset=start,
                args=args,
                vad_options=vad_options,
                on_progress=on_progress,
            )
            segments.extend(part)

        seconds_by_language: dict[str, float] = {}
        for span in spans:
            seconds_by_language[span["language"]] = (
                seconds_by_language.get(span["language"], 0.0) + span["end"] - span["start"]
            )
        language = max(seconds_by_language, key=seconds_by_language.get) if seconds_by_language else languages[0]
        language_probability = None
    else:
        segments, info = decode(
            models.get(args.model),
            samples,
            language=args.language,
            offset=0.0,
            args=args,
            vad_options=vad_options,
            on_progress=on_progress,
        )
        language = info.language
        language_probability = round(info.language_probability, 4)

    transcribe_seconds = time.monotonic() - started - models.load_seconds
    peak = float(np.max(np.abs(samples))) if len(samples) else 0.0
    rms = float(np.sqrt(np.mean(np.square(samples)))) if len(samples) else 0.0

    result = {
        "language": language,
        "language_probability": language_probability,
        "language_spans": spans,
        "duration": round(duration, 3),
        "level": {"peak_db": to_db(peak), "rms_db": to_db(rms)},
        "speech": speech,
        "segments": segments,
        "timing": {
            "model_load_seconds": round(models.load_seconds, 2),
            "transcribe_seconds": round(transcribe_seconds, 2),
            "realtime_factor": round(transcribe_seconds / duration, 3) if duration else None,
            # Linux reports the peak resident set size in kilobytes.
            "peak_memory_mb": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024),
        },
    }
    Path(args.output).write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    log(
        f"Transcribed {duration:.1f}s of audio in {transcribe_seconds:.1f}s "
        f"({len(segments)} segments, main language {language})."
    )


if __name__ == "__main__":
    main()
