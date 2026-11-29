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
| `npm run benchmark -- --comp <id> [--save]` | Measure render time and memory per concurrency level |
| `npm run new-project -- <kebab-name>` | Scaffold an isolated project from the template |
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
- Do not fetch data during render. Put data in the repository.

### Media

- Run nothing by hand: `npm run dev`, the render scripts, `npm run stills` and `npm run benchmark` all run the asset step first. Run `npm run assets` yourself only after adding media while Studio is already open.
- The asset step writes render-sized copies of oversized media to `public/_cache/` (ignored by Git) and `asset()` uses them automatically. Images above 1920px on the long side are resized; footage above 720px on the short side is scaled down. A copy is rebuilt only when the source file or the limits change. In GitHub Actions the folder is restored from the Actions cache.
- Source files are never modified or deleted. Do not overwrite an uploaded file with a processed version.
- Footage copies keep their audio track bit for bit (`-c:a copy`), and audio-only files (narration, music) are never processed, so narration quality and synchronisation are preserved. Do not re-encode, trim or resample narration files; trim with `trimBefore` / `durationInFrames` in the composition.
- When footage or an image is zoomed, cropped hard, or shown in a different orientation than it was shot, the smaller copy can look soft. Check a still. If it does, list the file under `assets.keepOriginal` in `render-settings.json` (path relative to `public/`), or pass `asset(path, { original: true })`.
- Left untouched by design: 10-bit / HDR footage, WebP and GIF images, and anything that fails to process. The script reports these. Footage larger than 1080p that is left untouched makes renders several times slower; tell the owner.
- Transcription is slow on CPU. Save every transcription result as JSON next to the audio it belongs to (`public/projects/<project-id>/captions/<audio-file-name>.json`), commit it, and reuse it. Transcribe again only when the audio file itself has changed.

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
  projects/
    _template/             copied by new-project; not registered in Root.tsx
    <project-id>/          one folder per video project
      index.tsx            <Folder> + <Composition> registrations
      assets.ts            asset() resolver for this project
      schema.ts            optional Zod schema for input props
      <Main>.tsx, scenes/  the video itself
public/
  fonts/                   workspace fonts (Inter, Heebo, JetBrains Mono)
  shared/                  media used by more than one project
  projects/<project-id>/   media owned by one project
  _cache/                  generated render-sized copies (ignored by Git)
scripts/
  lib/engine.mjs           profiles, encoding, 720p cap, concurrency, shared bundle and browser
  lib/settings.mjs         reads and writes render-settings.json
  lib/system.mjs           CPU and memory detection
  render.mjs stills.mjs benchmark.mjs optimize-assets.mjs
  check-isolation.mjs check-compositions.mjs new-project.mjs sync.sh
render-settings.json       asset limits, saved concurrency, approved exceptions
.devcontainer/             GitHub Codespaces image and setup
.github/workflows/render.yml   manually triggered render
.agents/skills/            official Remotion agent skills (.claude/skills links to them)
```

The render, stills and benchmark scripts use the Remotion Node.js APIs so that one bundle and one browser serve a whole run, for example all three formats. Those APIs do not read `remotion.config.ts`; rendering settings belong in `scripts/lib/engine.mjs`.

## Project isolation

These rules are enforced by `scripts/check-isolation.mjs` (part of `npm run check`).

- A project imports only from its own folder and from `src/lib`. It never imports from another project.
- `src/lib` never imports from `src/projects`.
- A project reads media only through its own `asset()` (files in `public/projects/<project-id>/`) or `sharedAsset()` (files in `public/shared/`).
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

- Project media: `public/projects/<project-id>/`, grouped by type (`images/`, `footage/`, `music/`, `narration/`, `captions/`, `fonts/`). Reference with `asset("music/theme.mp3")` from the project's `assets.ts`. Never build `staticFile()` paths by hand inside a project; that bypasses the render-sized copies.
- Shared media (logo, signature sound): `public/shared/`, referenced with `sharedAsset()`.
- File names: lower-case, hyphen-separated, no spaces.
- Video and audio use `<Video>` and `<Audio>` from `@remotion/media`, or the wrappers `VideoClip`, `MusicBed`, `Narration`. Images use `<Img>` (or `KenBurns`); never a plain `<img>` or CSS `background-image` for photographs, which do not wait for loading.
- Preferred formats: MP4 (H.264 + AAC) for footage, MP3 or M4A for audio, JPG or PNG for images, SVG for graphics, WOFF2 for fonts.
- Git limits: GitHub rejects files over 100 MB and the web upload accepts 25 MB per file. Ask the owner to compress or trim larger media before upload. Do not introduce Git LFS or external storage without being asked.
- Fonts: the workspace loads Inter, Heebo (Hebrew) and JetBrains Mono from `public/fonts` in `src/lib/fonts.ts`; use `FONT_FAMILY` and `MONO_FONT_FAMILY`. A project font goes in `public/projects/<project-id>/fonts/` and is loaded with `loadFont()` from `@remotion/fonts` in a module inside the project. Loading fonts from local files keeps renders independent of external services.
- When scene timing depends on a narration or music file, measure the file and set the duration through `calculateMetadata` (see the `remotion-markup` skill, `calculate-metadata.md`).
- Do not download media from the internet into the repository unless the owner supplies it or confirms its licence.

## Rendering in GitHub Actions

`.github/workflows/render.yml` (Actions tab, "Render video", Run workflow). Inputs: branch, composition, format, profile (`preview` or `final`), optional frame range. It runs `scripts/render.mjs`, so the standard, the 720p cap and the concurrency rules apply unchanged. The MP4 is uploaded as an unzipped artifact, kept 1 day for previews and 3 days for finals. The workflow appears in the Actions tab only once the file is on the default branch.

Licence: Remotion is free for individuals and for companies of up to three people; larger companies need a company licence (https://www.remotion.dev/docs/license). If the secret `REMOTION_LICENSE_KEY` is set, the render script passes it to Remotion and marks Quick Previews as non-production. Never write a licence key into the repository.

`out/`, `build/`, `public/_cache/` and `node_modules/` are ignored by Git. Never commit rendered videos, stills, generated media copies or dependency folders.

## Validation before committing

1. `npm run check` passes: lint, types, isolation, and every composition at 720p / 30 fps (or listed as an approved exception).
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
- Where a skill conflicts with this file on rendering (for example by suggesting `npx remotion render` directly, or opening Studio in a local browser), this file takes precedence.
