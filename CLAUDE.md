# Remotion video workspace

A multi-project Remotion (React + TypeScript) workspace that is operated entirely from cloud tools: Claude Code cloud sessions for editing, GitHub Codespaces for live preview, and GitHub Actions for rendering. The owner works from an Android tablet. Never propose a step that needs a personal computer, a paid third-party service, or extra infrastructure.

All machines involved are CPU-only and small (2 to 4 cores). Fast, resource-efficient production is a requirement, not a preference. The sections "Rendering standard" and "Performance rules" apply to every video project and every session.

## Start of every session

A fresh cloud container has no dependencies installed.

```bash
npm ci
npx remotion browser ensure   # Chrome Headless Shell used for rendering
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Remotion Studio on port 3000 (does not open a browser) |
| `npm run check` | ESLint, TypeScript, project isolation, and the 720p / 30 fps composition check |
| `npm run compositions` | List composition IDs, sizes and durations |
| `npm run stills -- --comp <id> [--format all] [--frames 30,120]` | PNG stills in `out/stills/` for visual checks |
| `npm run render:preview -- --comp <id> [--format <f>] [--frames 0-89]` | Quick Preview MP4 in `out/` |
| `npm run render:final -- --comp <id> [--format <f>]` | Final Render MP4 in `out/` |
| `npm run assets` | Build render-sized copies of oversized media in `public/_cache/` |
| `npm run transcribe -- <audio> [--language he\|en\|mixed\|auto]` | Transcribe a narration recording; skipped when a valid transcript exists |
| `npm run transcribe -- --project <id>` | Transcribe every recording of a project |
| `npm run storyboard -- --project <id>` | Check storyboard.json against the audio, the transcript and the code |
| `npm run storyboard -- --project <id> --find "<words>"` | Show when a word or phrase is spoken, for writing cues |
| `npm run storyboard -- --project <id> --init` | Write a timing skeleton for storyboard.json |
| `npm run benchmark -- --comp <id> [--save]` | Measure render time and memory per concurrency level |
| `npm run new-project -- <kebab-name>` | Scaffold an isolated project from the template |
| `npm run new-project -- <kebab-name> --narration <audio>` | Scaffold a narrated project and move the recording into it |
| `npm run sync -- [branch]` | Fast-forward to GitHub, reinstall if the lockfile changed |
| `npx remotion add <package>` | Add a Remotion package at the matching version |
| `npx remotion skills update` | Update the Remotion agent skills |

`--format` accepts `landscape`, `portrait`, `square`, `default`, `all`, or a comma-separated list.

## Rendering standard

These values are fixed. Change them only when the owner explicitly asks, and say so in the reply.

| Setting | Value |
| --- | --- |
| Output size | 720p, which is both the default and the maximum: 1280x720 landscape, 720x1280 portrait, 720x720 square |
| Frame rate | 30 fps |
| Container and codecs | MP4, H.264 video (yuv420p), AAC audio at 128 kbps |

| Profile | Command | Size | CRF | x264 preset | Use |
| --- | --- | --- | --- | --- | --- |
| Quick Preview | `npm run render:preview` | 50% of the final width and height | 28 | `ultrafast` | Review and iteration |
| Final Render | `npm run render:final` | Full 720p | 23 | `veryfast` | Publication |

How the standard is enforced:

- The profiles and encoding settings are defined once, in `scripts/lib/engine.mjs`. `scripts/render.mjs` is the only render path for Claude Code, Codespaces and the GitHub workflow. Do not render with ad-hoc `npx remotion render` flags, and do not add a second set of settings elsewhere.
- `npm run check` fails if a composition is registered above 720p, at a frame rate other than 30, or with odd dimensions.
- The render script never outputs more than 720p: a larger composition is scaled down automatically.
- Going above 720p or away from 30 fps requires an explicit request from the owner. For a one-off, pass `--resolution <short side>` (for example `--resolution 1080`). For a standing exception, register the composition as requested and record it in `render-settings.json` under `exceptions` with the reason, for example `"Launch-Landscape": "1080p requested by owner for the event screen"`.
- `remotion.config.ts` mirrors the Final Render settings so the render dialog in Studio starts from the same values.

## Performance rules

### Work in this order

1. **Stills first.** Validate layout, type and colour with `npm run stills` (about half a second per frame). Do not render video to check a design.
2. **Frame range next.** Check the motion of one scene with `--frames`, for example `npm run render:preview -- --comp <id> --frames 120-239`.
3. **Full Quick Preview** only when the whole video needs review, or the owner asks.
4. **Final Render** only when the owner asks for the finished video.

Render one format while iterating; render the other formats once the first is approved. Never create intermediate video files to feed into another render: compose in Remotion and render once.

### Keep frames cheap

Every frame is drawn by a browser without a GPU. Measured on the sample composition, an animated full-frame gradient backdrop built from stacked translucent layers accounted for about a third of the render time.

- Avoid `filter: blur()`, `backdrop-filter`, large `box-shadow` / `text-shadow` / `drop-shadow`, and CSS `mask` on large areas. Use them only when they clearly improve the result, keep the affected area small, and prefer a pre-rendered image for a static look.
- Gradients are among the more expensive paints. Put them in one element (several `background-image` layers) rather than stacking full-frame translucent elements, and keep them still unless the motion matters.
- Avoid particle systems and large numbers of animated elements. Tens of elements are fine; hundreds are not.
- Animate `opacity`, `translate`, `scale` and `rotate`. Prefer SVG and plain DOM over canvas and WebGL.
- Keep per-frame JavaScript small: no layout measurement, sorting or data processing inside components that run every frame. Compute once with `useMemo` or at module level, and keep `useCurrentFrame()` in the smallest component that needs it.
- Animation must be a deterministic function of the frame number. No `Math.random()` without a fixed seed, no timers, no CSS transitions or animations.
- Do not fetch from the network during render. Put data in the repository. Local JSON is loaded once, in `calculateMetadata` (as `narrationMetadata()` does), not in components.

### Media

- Run nothing by hand: `npm run dev`, the render scripts, `npm run stills` and `npm run benchmark` all run the asset step first. Run `npm run assets` yourself only after adding media while Studio is already open.
- The asset step writes render-sized copies of oversized media to `public/_cache/` (ignored by Git) and `asset()` uses them automatically. Images above 1920px on the long side are resized; footage above 720px on the short side is scaled down. A copy is rebuilt only when the source file or the limits change. In GitHub Actions the folder is restored from the Actions cache.
- Source files are never modified or deleted. Do not overwrite an uploaded file with a processed version.
- Footage copies keep their audio track bit for bit (`-c:a copy`), and audio-only files (narration, music) are never processed, so narration quality and synchronisation are preserved. Do not re-encode, trim or resample narration files; trim with `trimBefore` / `durationInFrames` in the composition.
- When footage or an image is zoomed, cropped hard, or shown in a different orientation than it was shot, the smaller copy can look soft. Check a still. If it does, list the file under `assets.keepOriginal` in `render-settings.json` (path relative to `public/`), or pass `asset(path, { original: true })`.
- Left untouched by design: 10-bit / HDR footage, WebP and GIF images, and anything that fails to process. The script reports these. Footage larger than 1080p that is left untouched makes renders several times slower; tell the owner.
- Transcription results are cached next to the recording and committed; see "Narrated videos". Never transcribe a recording whose transcript is valid, and never delete transcript files to force a re-run: use `--force` only when the settings must change.

### Concurrency

Concurrency is the number of browser tabs rendering in parallel. More is not always faster; see the measurements below. The render script chooses it in this order:

1. `--concurrency <n>` or the `RENDER_CONCURRENCY` environment variable.
2. A value saved for the composition in `render-settings.json` by `npm run benchmark -- --comp <id> --save`.
3. Automatic: one tab per CPU core, up to 4 (the largest value benchmarked), reduced when memory is short (1.5 GB base plus 600 MB per tab must fit in available memory).

Rules:

- Do not pass `--concurrency` by habit. Leave the choice to the script.
- When a composition contains footage, many large images, or renders slower than expected, run `npm run benchmark -- --comp <id> --save` once and commit `render-settings.json`. Use `--frames` to benchmark a representative range of a long video.
- A saved value is still capped by the cores and memory of the machine that renders.
- On a machine with more than 4 cores, benchmark before raising concurrency above 4.

### Measured on this workspace

Remotion 4.0.547, Final Render profile at 1280x720, 4-core cloud machine (Intel Xeon 2.3 GHz, 16 GB), two-core figures taken on the same machine restricted to two cores. Times vary by about one second between runs. Re-measure with `npm run benchmark` after upgrading Remotion or changing machine type.

Sample composition (`Showcase-Landscape`, text and graphics, 456 frames):

| CPU cores | Concurrency | Render time | Frames per second | Peak memory |
| --- | --- | --- | --- | --- |
| 4 | 1 | 26.1 s | 17.5 | 0.7 GB |
| 4 | 2 | 16.3 s | 28.0 | 0.8 GB |
| 4 | 3 | 12.4 s | 36.8 | 0.9 GB |
| 4 | 4 | 11.1 s | 40.9 | 1.0 GB |
| 2 | 1 | 32.8 s | 13.9 | 0.8 GB |
| 2 | 2 | 19.4 s | 23.5 | 0.7 GB |

Full-frame footage (synthetic test clip, 450 frames, 4 cores), render time by concurrency:

| Footage | 1 | 2 | 3 | 4 | Peak memory at 4 |
| --- | --- | --- | --- | --- | --- |
| 3840x2160 source | 48.2 s | 61.3 s | 70.5 s | 78.4 s | 5.5 GB |
| 1920x1080 source | 35.0 s | 29.6 s | 28.2 s | 26.9 s | 2.6 GB |
| 1280x720 copy from the asset step | 30.3 s | 21.1 s | 16.7 s | 15.8 s | 1.9 GB |

What these show:

- For text and graphics, one tab per core is fastest up to 4 cores. Remotion's own default (half the cores) was 32% slower on 4 cores and 41% slower on 2.
- With 4K footage, every added tab made the render slower and used far more memory. Footage size matters more than any other setting, which is why the asset step exists.
- An empty composition already takes about 46 ms per frame with one tab. Simple scenes are close to that floor, so removing an expensive effect helps more than tuning encoder settings.
- Quick Preview and Final Render took the same time on the sample (20.6 s and 20.1 s on two cores). At these sizes, drawing frames dominates and encoding does not. Quick Preview saves file size, not time; for speed, use stills and frame ranges.
- Chrome's default graphics backend was as fast as any alternative; `swangle` was about 30% slower. Do not set `gl`.

## Narrated videos

The owner's main workflow: upload a narration recording, then ask for a video. When a request names an audio file (usually in `uploads/`) or asks for a video "from the narration", carry out all ten steps without being asked for each one. Do not ask the owner to run any command.

### The ten steps

1. **Locate and validate the recording.** Pull the branch first. Look in `uploads/` and in `public/projects/*/narration/`. Supported: MP3, WAV, M4A, AAC, FLAC. If several files could be meant, or none is found, ask. Then create the project with the recording: `npm run new-project -- <project-id> --narration uploads/<file>`. This moves the file, byte for byte, to `public/projects/<project-id>/narration/` with a tidy name. Never convert, trim, normalise or re-encode the recording: it is the audio of the final video.
2. **Transcribe, unless a valid transcript exists.** `npm run transcribe -- --project <project-id>`. The command decides by the SHA-256 of the audio; an unchanged file is not transcribed again. Language: Hebrew is the default. Pass `--language en` for English, `--language mixed` when the speaker alternates between Hebrew and English passages. A Hebrew talk with occasional English terms is `he`, not `mixed`.
3. **Read everything.** Read `transcript.txt` in full, then `transcript.json` for timings, `audio-metadata.json` for duration and pauses. Do not design from a skim.
4. **Analyse.** Decide what the narration argues, who it is for, what the viewer should know or do afterwards, and its tone. Record this in the storyboard (`title`, `audience`, `goal`, `tone`).
5. **Divide into scenes by meaning.** One idea per scene. Put boundaries in pauses (`silences` in the transcript), never inside a word. Scenes must cover the narration from 0 to its exact end with no gaps. `--init` gives a timing skeleton by pauses; regroup it by meaning.
6. **Design one visual language** for the whole video and record it under `visualLanguage`: concept, palette, typography, recurring motifs, motion principles. Create the project's `theme.ts` from it.
7. **Synchronise.** For every moment where something on screen should react to a word, add a cue with the word and its time (`--find` lists them). Animate from cues with `useCueFrame()` / `useCueProgress()`, never from guessed frame numbers.
8. **Build the composition.** One component per scene in `scenes/`, one `<NarrationScene id="...">` per storyboard scene in the project's main component.
9. **Duration comes from the audio.** Keep `calculateMetadata={loadNarration}` on every registration; it measures the recording and sets `durationInFrames`. Never hard-code the length of a narrated video.
10. **Validate and inspect.** `npm run check`, then stills at the cue moments of every scene in every registered format (`npm run stills -- --comp <Project> --format all --frames ...`). Look at each still. Then render a Quick Preview of one format and report.

### Files of a narration

```
public/projects/<project-id>/narration/
  <name>.mp3                 the recording, exactly as uploaded
  <name>/
    transcript.txt           readable transcript, one paragraph per block of speech
    transcript.json          segments, words, confidence, paragraphs, speech and silence (ms)
    captions.json            one entry per word, in the Caption format of @remotion/captions
    subtitles.srt            standard subtitles
    audio-metadata.json      exact duration, format details, loudness, speech and silence
    corrections.json         optional, written by Claude: fixes for mis-heard words
    storyboard.json          written by Claude: analysis, visual language, scenes, cues
```

All of these are committed. They are the cache: a later session, a Codespace and GitHub Actions reuse them without transcribing again. All times are whole milliseconds on the timeline of the original recording.

### Checking and correcting the transcript

Speech recognition makes mistakes, including confident ones. In testing, two words of a 35-second Hebrew clip were wrong.

- Read the transcript critically. Names, numbers, technical terms and English terms inside Hebrew speech are the usual errors. The command lists low-confidence words.
- When the intended word is clear from context, add it to `corrections.json` in the narration folder: a list of `{ "atMs": 3330, "heard": "word as recognised", "text": "word as it should read", "note": "why" }`. Then run `npm run transcribe` again: nothing is transcribed, the correction is applied, and every file is rebuilt. Timings never change, and corrections survive a later re-transcription of the same recording.
- Do not edit `transcript.json`, `captions.json`, `subtitles.srt` or `transcript.txt` by hand; they are generated.
- When it is not clear, ask the owner. Never put a guessed name or number on screen.
- Terms can be supplied up front: `--prompt "Remotion, GitHub Actions"`.
- On-screen text is written copy, not transcript. It may use the correct form even where the speaker was informal.

### Storyboard rules

`npm run storyboard -- --project <id>` (part of `npm run check`) enforces:

- `source.sha256` equals the audio file's hash; the transcript belongs to the current audio.
- Scenes are contiguous from 0 to the exact audio duration; none shorter than 1.5 seconds; none starting inside a word.
- Every cue lies in its scene; a cue that names a `word` must be within 150 ms of that word as spoken.
- Every scene has `id`, `title`, `summary`, `narration`, `visual.type` and `visual.concept`; the storyboard has `audience`, `goal`, `tone` and a `visualLanguage`.
- Every storyboard scene is used exactly once as `<NarrationScene id>` in the project, and the code uses no other scene.

To retime a scene or cue, edit `storyboard.json`; the code follows. Types: `src/lib/narration/types.ts`. References: `src/projects/narration-demo/` (short), `src/projects/cross-domain-limits/` (a 7.5-minute lecture in 18 scenes, with a project-local kit of graphic parts in `kit.tsx`) and `src/projects/r-python/` (a 25-minute lesson on three recordings, 59 scenes, with a kit of windows, terminals and diagrams in `kit/`).

### One video from several recordings

When the owner uploads several recordings for one video, keep them as separate files in the project's `narration/` folder. Do not join them into one file.

- Each recording has its own transcript, corrections and `storyboard.json`. Scene ids must be unique across the project; prefix them by recording (`p1-...`, `p2-...`).
- In `narration.ts`, list the files in playing order and use `narrationSeriesMetadata({ project, files })` as `calculateMetadata`. The composition receives `parts`; the video is as long as all recordings together, with a short pause between them (`gapSeconds`).
- In the main component, wrap the scenes and captions of each recording in `<NarrationPart part={parts[n]}>`. Inside it, scenes, captions and cue hooks work on that recording's own timeline.
- `npm run storyboard -- --project <id> --find "<words>" --narration <name>` and `--init --narration <name>` address one recording.
- When a recording breaks off in the middle of a sentence, do not edit the file. Give `{ file, playUntilMs }` in `files`, with a time inside the pause after the last complete sentence: playback stops there and later captions are dropped. The storyboard still covers the whole file. Tell the owner where and why playback stops.

### Building blocks

| Need | Use |
| --- | --- |
| Root of a narrated video (plays the recording) | `<NarratedVideo narration={narration}>` |
| One recording of a video built on several recordings | `<NarrationPart part={parts[n]}>` |
| A scene timed by the storyboard, cross-faded with its neighbours | `<NarrationScene id="...">` |
| Frame of a cue, for a component's `delay` | `useCueFrame("cue-id")` |
| Eased 0-to-1 progress starting on a cue | `useCueProgress("cue-id", { seconds, ease })` |
| An element that appears on a cue (and may leave on a later one) | `<OnCue cue="id" until="id" from="up">` |
| A group that follows one cue, item after item | `const stagger = useCueStagger()`, then `stagger("id", index)` |
| All cues of a scene through one hook, for scenes with many cues | `const cues = useCues()`, then `cues.at("id")`, `cues.frame("id")`, `cues.passed("id")` |
| Position in the narration, in ms | `useNarrationMs()` |
| Scene timing and progress | `useScene()` |
| Word-synchronised captions (`highlight`, `karaoke`, `pop`) | `<AnimatedCaptions />` |
| A key phrase arriving word by word | `<KineticWords fromMs toMs emphasis />` |
| Process or sequence | `<StepFlow steps />` |
| Quantities | `<BarChart />`, `<RingStat />`, `<Counter />` |
| Line icons that draw themselves | `<Icon icon="..." draw />` |

### Creative standard

A narrated video is not the transcript set in motion. For each scene, ask what picture would explain the idea to someone watching without sound, and build that.

- Carry each idea with a diagram, a chart, an illustration, an icon system or a visual metaphor that develops as the narration proceeds. Layer foreground, supporting elements and background.
- Text on screen is short: a title, a label, a number, a key phrase. `KineticWords` is for one emphatic statement in a scene, not for running narration.
- Captions are optional support, placed in the lower safe area. Leave that area free in every scene (see `SceneFrame` in the demo).
- Motion has a reason in the narration: an element arrives on the word that names it. No movement for decoration.
- Show only what the narration states. Do not invent figures, names or facts to fill a chart.
- One visual language per video. Do not restyle scene by scene.
- The library components are starting points. Build bespoke scene graphics (SVG and DOM) when the idea needs them, within the performance rules.

### Hebrew and mixed-direction text

- Set `dir="rtl"` on the layout root of a Hebrew video; start-aligned layouts then begin on the right. Use logical CSS (`insetInlineStart`, `marginInlineEnd`, `textAlign: "start"`), not `left` / `right`.
- Fonts with Hebrew and Latin in one design: `loadHebrewFont("Heebo" | "Rubik" | "Assistant" | "Frank Ruhl Libre")`, called at module level in the project's `theme.ts`. The default `FONT_FAMILY` (Inter with Heebo) is also Hebrew-capable.
- Animate whole words. When words are animated individually, group them with `groupBidiRuns()` so an English phrase inside a Hebrew line keeps its reading order; `AnimatedCaptions` and `KineticWords` do this already.
- Numbers and Latin terms are left-to-right inside right-to-left text: wrap a standalone number in `dir="ltr"`.
- No `letterSpacing` or `textTransform` on Hebrew.
- Charts and flows read right to left: `BarChart` and `StepFlow` take their direction from their labels.

### Transcription: requirements, limits, recovery

Engine: faster-whisper 1.2.1 on CPU with INT8 quantisation, word timestamps and voice-activity filtering, in a pinned Python 3.12 environment managed by uv (`tools/transcribe/`, `uv.lock`). No paid service and no external transcription API. Models download from Hugging Face on first use into `.cache/transcribe/models/` (ignored by Git; never commit model files).

| Language option | Model | Notes |
| --- | --- | --- |
| `he` (default) | `ivrit-ai/whisper-large-v3-turbo-ct2` | Hebrew. English terms inside Hebrew speech may come out transliterated. |
| `en`, other codes, `auto` | `large-v3-turbo` | Standard multilingual Whisper. `--model small` and others are accepted. |
| `mixed` | both | Each passage is assigned Hebrew or English and sent to that language's model. |

Measured (4-core cloud machine; two-core figures on the same machine restricted to two cores):

| Case | Speed | Peak memory |
| --- | --- | --- |
| Hebrew, 5 min 15 s recording, 4 cores | 94 s (3.3x faster than real time) | 2.7 GB |
| Hebrew, same recording, 2 cores | 119 s (2.6x faster than real time) | 2.8 GB |
| English, 28 s clip, 4 cores | 6 s (4.8x) | 2.1 GB |
| Mixed, 51 s clip, 4 cores | 47 s (1.1x) | 3.7 GB |
| Any recording with a valid transcript | under 1 s | none |

Limits to keep in mind and state when relevant:

- A Claude Code cloud session starts without the models. The first transcription in a session downloads 1.6 GB per model (about 20 seconds here), plus the Python packages.
- `mixed` was tested on a recording that alternates whole sentences; it identified all five passages correctly. Switching language inside a sentence is not separated: the passage goes to its dominant language. Single-pass automatic modes were rejected because the standard model translated Hebrew passages into English.
- Very quiet recordings lose passages; the command warns when the peak level is low or little speech is found.
- Two recordings in one folder must not share a name (`talk.mp3` and `talk.wav`).
- Timings from different encodings of the same recording agreed within 20 ms. Raw `.aac` files state a wrong duration in their header; the measured duration in `audio-metadata.json` is correct.
- This replaces the transcription method in the `remotion-captions` skill (`@remotion/whisper-webgpu`), which needs a GPU.

Recovery:

| Problem | Action |
| --- | --- |
| Model download interrupted | Run the command again; the download resumes. |
| Out of memory, or the process is killed | Try `--model small` for a draft, or use the GitHub Actions fallback below. |
| "Python 3 with the venv module is needed" | The machine has neither uv nor a usable Python. In Codespaces rebuild the container. In a Claude session, use the fallback. |
| Audio changed after transcription | `npm run check` reports it. Run `npm run transcribe` again, then re-check every cue in the storyboard. |
| Wrong language detected or garbled text | Run again with an explicit `--language` and `--force`. |

### GitHub Actions fallback

When transcription cannot run in the current session, use the "Transcribe narration" workflow (`.github/workflows/transcribe.yml`): inputs are the branch, the recording's path (or a project name), the language, and whether to force. It transcribes on a GitHub runner and commits the result files to the branch.

1. Make sure the recording is committed and pushed on the working branch.
2. Start the workflow: with the GitHub tool `actions_run_trigger` if it is available in the session, otherwise ask the owner to run it from the Actions tab and give them the exact field values.
3. When the run has finished, `git pull`. The transcript files are then in the working copy. Continue from step 3 of the ten steps.

The workflow exists in the Actions tab only once its file is on the default branch, and it cannot push to a branch that blocks direct pushes.

## Architecture

```
src/
  index.ts                 registerRoot
  Root.tsx                 lists one <NameCompositions /> per project
  lib/                     shared, reusable production library
    formats.ts layout.ts theme.ts fonts.ts
    animation/             EASE curves, progress(), <Reveal>
    typography/            <AnimatedTitle> <Kicker> <Typewriter> <Counter>
    motion/                <GradientBackground> <InfoCard> <LowerThird> <OrbitRings> <ProgressBar>
    transitions/           fade/slide/wipe/flip/clockWipe, zoomFade, easedTiming
    media/                 createProjectAssets, <MusicBed> <Narration> <VideoClip> <KenBurns>
    narration/             <NarratedVideo> <NarrationPart> <NarrationScene> <OnCue>, cue hooks,
                           narrationMetadata, narrationSeriesMetadata
    captions/              <AnimatedCaptions> <KineticWords>, caption paging
    visuals/               <Icon> <BarChart> <RingStat> <StepFlow>
    hebrewFonts.ts         loadHebrewFont: Heebo, Rubik, Assistant, Frank Ruhl Libre
  projects/
    _template/             copied by new-project; not registered in Root.tsx
    _template-narrated/    copied by new-project --narration
    narration-demo/        reference example of a narrated Hebrew video
    <project-id>/          one folder per video project
      index.tsx            <Folder> + <Composition> registrations
      assets.ts            asset() resolver for this project
      schema.ts            optional Zod schema for input props
      <Main>.tsx, scenes/  the video itself
public/
  fonts/                   workspace fonts (Inter, JetBrains Mono, and four Hebrew-capable families)
  shared/                  media used by more than one project
  projects/<project-id>/   media owned by one project
  _cache/                  generated render-sized copies (ignored by Git)
scripts/
  lib/engine.mjs           profiles, encoding, 720p cap, concurrency, shared bundle and browser
  lib/settings.mjs         reads and writes render-settings.json
  lib/system.mjs           CPU and memory detection
  lib/narration-formats.mjs  builds transcript, captions, subtitles and text files
  render.mjs stills.mjs benchmark.mjs optimize-assets.mjs
  transcribe.mjs storyboard.mjs
  check-isolation.mjs check-compositions.mjs new-project.mjs sync.sh
tools/transcribe/          Python transcription tool (faster-whisper), pinned with uv.lock
uploads/                   inbox for recordings uploaded from the tablet
render-settings.json       asset limits, transcription defaults, saved concurrency, approved exceptions
.devcontainer/             GitHub Codespaces image and setup
.github/workflows/render.yml       manually triggered render
.github/workflows/transcribe.yml   manually triggered transcription fallback
.agents/skills/            official Remotion agent skills (.claude/skills links to them)
```

The render, stills and benchmark scripts use the Remotion Node.js APIs so that one bundle and one browser serve a whole run, for example all three formats. Those APIs do not read `remotion.config.ts`; rendering settings belong in `scripts/lib/engine.mjs`.

## Project isolation

These rules are enforced by `scripts/check-isolation.mjs` (part of `npm run check`).

- A project imports only from its own folder and from `src/lib`. It never imports from another project.
- `src/lib` never imports from `src/projects`.
- A project reads media only through its own `asset()` (files in `public/projects/<project-id>/`) or `sharedAsset()` (files in `public/shared/`). A narrated project names its own project id and recording in its `narration.ts`.
- When two projects need the same component, move it into `src/lib` and export it from `src/lib/index.ts`. Do not copy across projects and do not import sideways.
- When working on one project, do not edit another project's files. A change to `src/lib` affects every project: keep existing props backwards compatible and re-check the other projects' compositions.

## Creating a project

Run `npm run new-project -- spring-campaign`. This creates `src/projects/spring-campaign/`, `public/projects/spring-campaign/`, and registers `<SpringCampaignCompositions />` in `src/Root.tsx` between the `projects:start` / `projects:end` markers. Keep those markers.

Composition IDs follow `<ProjectName>-<Format>`: `SpringCampaign-Landscape`, `SpringCampaign-Portrait`, `SpringCampaign-Square`. A project with several videos adds a middle part: `SpringCampaign-Teaser-Portrait`. IDs use letters, numbers and hyphens only. Register only the formats the owner needs; each extra format is extra render time.

## Compositions and formats

| Format | Size | ID suffix |
| --- | --- | --- |
| Landscape 16:9 | 1280x720 | `-Landscape` |
| Portrait 9:16 | 720x1280 | `-Portrait` |
| Square 1:1 | 720x720 | `-Square` |

- Register each format as its own `<Composition>` JSX node with a string-literal `id` and inline `width`, `height`, `fps={30}`, `durationInFrames` and `defaultProps`. Do not generate registrations in a loop or move `defaultProps` into a variable; Studio can only save edits to inline values.
- One component serves all three formats. Read the canvas through `useLayout()`:
  - `px(n)` converts a size from the design grid into pixels for the current canvas. The grid is 1080 units wide in portrait and square and 1440 units wide in landscape, so one layout holds at any output size. Use it for font sizes, gaps, padding and radii; do not hard-code pixel values.
  - `safeX` / `safeY` are the safe-area paddings. Keep text inside them.
  - `format` with `pickByFormat()` switches layout, for example a row in landscape and a column in portrait.
- Minimum text sizes in design units: 84 for a main headline, 44 for important supporting text (`px(84)`, `px(44)`). At 720p these are small in absolute pixels, so do not go below them.
- When scene timings change, recompute `durationInFrames`: the sum of scene lengths minus the length of every transition, since transitions overlap neighbouring scenes.
- Props that should be editable in the Studio sidebar or passed with `--props` get a Zod schema (`schema.ts`); use `zColor()` for colours. Use `type`, not `interface`, for props.

## Animation conventions

- All motion is a function of `useCurrentFrame()`. CSS transitions, CSS animations and Tailwind animation classes do not render and must not be used.
- Express time in seconds multiplied by `fps` from `useVideoConfig()` (`delay={0.5 * fps}`), never as a hard-coded frame count.
- Use the shared curves in `EASE` (`out` for entrances, `in` for exits, `inOut` for moves, `spring` for a push without bounce) and the `progress()` helper for clamped 0-to-1 progress. Always clamp interpolations.
- Animate `opacity`, `translate`, `scale` and `rotate` as individual CSS properties rather than a `transform` string.
- Prefer the library components before writing new motion. Stagger a group by giving each item a larger `delay`; use `from` / `durationInFrames` only when an item should appear or disappear on the timeline.
- Scene changes use `<TransitionSeries>` with a presentation from `src/lib/transitions` and `easedTiming({ fps })`.
- Right-to-left copy (Hebrew, Arabic): `AnimatedTitle`, `Kicker`, `InfoCard` and `LowerThird` detect direction from the text. Animate whole words, never single letters, and do not apply `letterSpacing` or `textTransform` to such text.
- `GradientBackground` is still cheapest with `speed={0}`; its grid is off by default because it adds render time.

### Studio editability

Follow the Remotion interactivity guidance so work stays editable in Remotion Studio:

- Reusable components are exported through `Interactive.create()` with a schema, which gives them a timeline entry, timing props (`from`, `durationInFrames`, `trimBefore`) and editable controls. Give every instance a literal `name`.
- One-off elements inside a scene use `Interactive.Div` and similar, with plain inline `style` objects and inline `interpolate()` calls.
- Values computed per format (`px()`, `pickByFormat()`) or per frame inside library components are not editable in Studio's visual controls. This is the accepted trade-off for serving three formats from one component; say so when it affects a request.

## Assets

- Project media: `public/projects/<project-id>/`, grouped by type (`images/`, `footage/`, `music/`, `narration/`, `fonts/`). Reference with `asset("music/theme.mp3")` from the project's `assets.ts`. Never build `staticFile()` paths by hand inside a project; that bypasses the render-sized copies.
- Shared media (logo, signature sound): `public/shared/`, referenced with `sharedAsset()`.
- File names: lower-case, hyphen-separated, no spaces.
- Video and audio use `<Video>` and `<Audio>` from `@remotion/media`, or the wrappers `VideoClip`, `MusicBed`, `Narration`. Images use `<Img>` (or `KenBurns`); never a plain `<img>` or CSS `background-image` for photographs, which do not wait for loading.
- Preferred formats: MP4 (H.264 + AAC) for footage, MP3 or M4A for audio, JPG or PNG for images, SVG for graphics, WOFF2 for fonts.
- Git limits: GitHub rejects files over 100 MB and the web upload accepts 25 MB per file. Ask the owner to compress or trim larger media before upload. Do not introduce Git LFS or external storage without being asked.
- Fonts: the workspace loads Inter, Heebo (Hebrew) and JetBrains Mono from `public/fonts` in `src/lib/fonts.ts`; use `FONT_FAMILY` and `MONO_FONT_FAMILY`. Further Hebrew-capable families load on request with `loadHebrewFont()`. A project font goes in `public/projects/<project-id>/fonts/` and is loaded with `loadFont()` from `@remotion/fonts` in a module inside the project. Loading fonts from local files keeps renders independent of external services.
- A video built on a narration uses `narrationMetadata()`, which measures the recording and sets the duration; see "Narrated videos". For music-driven timing, measure the file in `calculateMetadata` in the same way.
- Do not download media from the internet into the repository unless the owner supplies it or confirms its licence.

## Rendering in GitHub Actions

`.github/workflows/render.yml` (Actions tab, "Render video", Run workflow). Inputs: branch, composition, format, profile (`preview` or `final`), optional frame range. It runs `scripts/render.mjs`, so the standard, the 720p cap and the concurrency rules apply unchanged. The MP4 is uploaded as an unzipped artifact, kept 1 day for previews and 3 days for finals. The workflow appears in the Actions tab only once the file is on the default branch.

Licence: Remotion is free for individuals and for companies of up to three people; larger companies need a company licence (https://www.remotion.dev/docs/license). If the secret `REMOTION_LICENSE_KEY` is set, the render script passes it to Remotion and marks Quick Previews as non-production. Never write a licence key into the repository.

`out/`, `build/`, `public/_cache/` and `node_modules/` are ignored by Git. Never commit rendered videos, stills, generated media copies or dependency folders.

## Validation before committing

1. `npm run check` passes: lint, types, isolation, narration and storyboard consistency, and every composition at 720p / 30 fps (or listed as an approved exception).
2. Render stills of every changed composition in each format it is registered in, and look at them:

   ```bash
   npm run stills -- --comp <ProjectName> --format all --frames 30,120,240
   ```

   Check for text overflow, content outside the safe area, overlapping elements, soft or stretched media and missing fonts. Pick frames after entrances have finished and at least one mid-transition frame.
3. For timing, audio or media changes, render a short range: `npm run render:preview -- --comp <id> --frames 0-89`.
4. For a new composition with footage or many images, run `npm run benchmark -- --comp <id> --save` and commit the result.
5. Report what was verified and what was not, including render time when a full render was made. A Claude Code cloud session cannot show Studio to the owner; live preview happens in Codespaces.

## Git workflow

- Work on the branch assigned to the session. Commit small, descriptive changes and push, so the owner can pull them into Codespaces with `npm run sync -- <branch>`.
- The owner may edit in Codespaces or upload media through the GitHub website between sessions. Pull before starting work. If a file changed unexpectedly, treat the change as intentional and do not overwrite it.
- Never delete the owner's media or project folders unless explicitly asked.

## Remotion agent skills and documentation

The official Remotion skills are installed in `.agents/skills/` (source: `remotion-dev/skills`, pinned in `skills-lock.json`). Load `remotion-best-practices` when unsure; it routes to the others (`remotion-markup`, `remotion-interactivity`, `remotion-render`, `remotion-captions`, `remotion-docs`, `remotion-upgrade`, and more). Read the relevant skill before using a Remotion API you have not used in this session; Remotion changes quickly, and the skills and current docs take precedence over memory.

- Any docs page is available as Markdown by appending `.md`, for example `https://www.remotion.dev/docs/renderer/render-media.md`.
- Verify a rendering option against the installed version before relying on it (`npx remotion render --help`, or the type definitions in `node_modules/@remotion/renderer`).
- Upgrade Remotion with the `remotion-upgrade` skill (`npx remotion upgrade`), which keeps all `@remotion/*` packages on the same version. Afterwards run the validation steps and `npm run benchmark -- --comp Showcase-Landscape`, and update the measurements above if they have moved.
- Where a skill conflicts with this file on rendering or transcription (for example by suggesting `npx remotion render` directly, GPU transcription, or opening Studio in a local browser), this file takes precedence.
