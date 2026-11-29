# Remotion video workspace

A multi-project Remotion (React + TypeScript) workspace that is operated entirely from cloud tools: Claude Code cloud sessions for editing, GitHub Codespaces for live preview, and GitHub Actions for rendering. The owner works from an Android tablet. Never propose a step that needs a personal computer, a paid third-party service, or extra infrastructure.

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
| `npm run check` | ESLint, TypeScript, project-isolation check, list compositions |
| `npm run compositions` | List composition IDs |
| `npm run render -- --comp <id> --format <landscape\|portrait\|square\|default> --quality <preview\|final>` | Render an H.264 MP4 into `out/` |
| `npm run new-project -- <kebab-name>` | Scaffold an isolated project from the template |
| `npm run sync -- [branch]` | Fast-forward to GitHub, reinstall if the lockfile changed |
| `npx remotion add <package>` | Add a Remotion package at the matching version |
| `npx remotion skills update` | Update the Remotion agent skills |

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
scripts/                   render.mjs, new-project.mjs, check-isolation.mjs, sync.sh
.devcontainer/             GitHub Codespaces image and setup
.github/workflows/render.yml   manually triggered render
.agents/skills/            official Remotion agent skills (.claude/skills links to them)
```

## Project isolation

These rules are enforced by `scripts/check-isolation.mjs` (part of `npm run check`).

- A project imports only from its own folder and from `src/lib`. It never imports from another project.
- `src/lib` never imports from `src/projects`.
- A project reads media only through its own `asset()` (files in `public/projects/<project-id>/`) or `sharedAsset()` (files in `public/shared/`).
- When two projects need the same component, move it into `src/lib` and export it from `src/lib/index.ts`. Do not copy across projects and do not import sideways.
- When working on one project, do not edit another project's files. A change to `src/lib` affects every project: keep existing props backwards compatible and re-check the other projects' compositions.

## Creating a project

Run `npm run new-project -- spring-campaign`. This creates `src/projects/spring-campaign/`, `public/projects/spring-campaign/`, and registers `<SpringCampaignCompositions />` in `src/Root.tsx` between the `projects:start` / `projects:end` markers. Keep those markers.

Composition IDs follow `<ProjectName>-<Format>`: `SpringCampaign-Landscape`, `SpringCampaign-Portrait`, `SpringCampaign-Square`. A project with several videos adds a middle part: `SpringCampaign-Teaser-Portrait`. IDs use letters, numbers and hyphens only.

## Compositions and formats

| Format | Size | ID suffix |
| --- | --- | --- |
| Landscape 16:9 | 1920x1080 | `-Landscape` |
| Portrait 9:16 | 1080x1920 | `-Portrait` |
| Square 1:1 | 1080x1080 | `-Square` |

- Register each format as its own `<Composition>` JSX node with a string-literal `id` and inline `width`, `height`, `fps`, `durationInFrames` and `defaultProps`. Do not generate registrations in a loop or move `defaultProps` into a variable; Studio can only save edits to inline values.
- Default frame rate is 30 fps.
- One component serves all three formats. Read the canvas through `useLayout()`:
  - `px(n)` converts a size designed for a 1080px-wide canvas into pixels for the current canvas. Use it for font sizes, gaps, padding and radii.
  - `safeX` / `safeY` are the safe-area paddings. Keep text inside them.
  - `format` with `pickByFormat()` switches layout, for example a row in landscape and a column in portrait.
- Minimum text sizes on a 1080px-wide canvas: 84px for a main headline, 44px for important supporting text (pass these through `px()`).
- When scene timings change, recompute `durationInFrames`: the sum of scene lengths minus the length of every transition, since transitions overlap neighbouring scenes.
- Props that should be editable in the Studio sidebar or passed with `--props` get a Zod schema (`schema.ts`); use `zColor()` for colours. Use `type`, not `interface`, for props.

## Animation conventions

- All motion is a function of `useCurrentFrame()`. CSS transitions, CSS animations and Tailwind animation classes do not render and must not be used.
- Express time in seconds multiplied by `fps` from `useVideoConfig()` (`delay={0.5 * fps}`), never as a hard-coded frame count tied to 30 fps.
- Use the shared curves in `EASE` (`out` for entrances, `in` for exits, `inOut` for moves, `spring` for a push without bounce) and the `progress()` helper for clamped 0-to-1 progress. Always clamp interpolations.
- Animate `opacity`, `translate`, `scale` and `rotate` as individual CSS properties rather than a `transform` string.
- Keep `useCurrentFrame()` in the smallest component that needs it.
- Prefer the library components before writing new motion. Stagger a group by giving each item a larger `delay`; use `from` / `durationInFrames` only when an item should appear or disappear on the timeline.
- Scene changes use `<TransitionSeries>` with a presentation from `src/lib/transitions` and `easedTiming({ fps })`.
- Right-to-left copy (Hebrew, Arabic): `AnimatedTitle`, `Kicker`, `InfoCard` and `LowerThird` detect direction from the text. Animate whole words, never single letters, and do not apply `letterSpacing` or `textTransform` to such text.

### Studio editability

Follow the Remotion interactivity guidance so work stays editable in Remotion Studio:

- Reusable components are exported through `Interactive.create()` with a schema, which gives them a timeline entry, timing props (`from`, `durationInFrames`, `trimBefore`) and editable controls. Give every instance a literal `name`.
- One-off elements inside a scene use `Interactive.Div` and similar, with plain inline `style` objects and inline `interpolate()` calls.
- Values computed per format (`px()`, `pickByFormat()`) or per frame inside library components are not editable in Studio's visual controls. This is the accepted trade-off for serving three formats from one component; say so when it affects a request.

## Assets

- Project media: `public/projects/<project-id>/`, grouped by type (`images/`, `footage/`, `music/`, `narration/`, `fonts/`). Reference with `asset("music/theme.mp3")` from the project's `assets.ts`. Never build `staticFile()` paths by hand inside a project.
- Shared media (logo, signature sound): `public/shared/`, referenced with `sharedAsset()`.
- File names: lower-case, hyphen-separated, no spaces.
- Video and audio use `<Video>` and `<Audio>` from `@remotion/media`, or the wrappers `VideoClip`, `MusicBed`, `Narration`. Images use `<Img>` (or `KenBurns`); never a plain `<img>` or CSS `background-image`, which do not wait for loading.
- Preferred formats: MP4 (H.264 + AAC) for footage, MP3 or M4A for audio, JPG/PNG/WebP/SVG for images, WOFF2 for fonts.
- Git limits: GitHub rejects files over 100 MB and the web upload accepts 25 MB per file. Ask the owner to compress or trim larger media before upload. Do not introduce Git LFS or external storage without being asked.
- Fonts: the workspace loads Inter, Heebo (Hebrew) and JetBrains Mono from `public/fonts` in `src/lib/fonts.ts`; use `FONT_FAMILY` and `MONO_FONT_FAMILY`. A project font goes in `public/projects/<project-id>/fonts/` and is loaded with `loadFont()` from `@remotion/fonts` in a module inside the project. Loading fonts from local files keeps renders independent of external services.
- When scene timing depends on a narration or music file, measure the file and set the duration through `calculateMetadata` (see the `remotion-markup` skill, `calculate-metadata.md`).
- Do not download media from the internet into the repository unless the owner supplies it or confirms its licence.

## Rendering

- `scripts/render.mjs` is the single render path for local runs, Codespaces and CI. It always produces H.264 MP4 (yuv420p, AAC audio) in `out/`.
  - `preview`: half resolution, CRF 28, fast encode. For timing and layout checks.
  - `final`: full resolution, CRF 18.
  - `--comp Showcase --format portrait` resolves to `Showcase-Portrait`. If no such registration exists, the plain ID is rendered and resized to the requested format.
  - `--frames 0-89` renders a range; `--props '{"headline":"..."}'` or `--props file.json` overrides input props.
- CI: `.github/workflows/render.yml` (Actions tab, "Render video", Run workflow). Inputs: branch, composition, resolution, quality, optional frame range. The MP4 is uploaded as an unzipped artifact, kept 1 day for previews and 3 days for finals. The workflow appears in the Actions tab only once the file is on the default branch.
- Render a full video only when the owner asks for it. For your own verification use stills or a short frame range.
- Licence: Remotion is free for individuals and for companies of up to three people; larger companies need a company licence (https://www.remotion.dev/docs/license). If the secret `REMOTION_LICENSE_KEY` is set, the render script passes it to Remotion and marks preview renders as non-production. Never write a licence key into the repository.
- `out/`, `build/` and `node_modules/` are ignored by Git. Never commit rendered videos, stills or dependency folders.

## Validation before committing

1. `npm run check` passes (lint, types, isolation, composition list shows the expected IDs and durations).
2. Render representative stills of every changed composition in each format it is registered in, and look at them:

   ```bash
   npx remotion render <Composition-ID> out/stills/<name> --frames=30,120,240 --image-format=png --sequence --scale=0.5
   ```

   Check for text overflow, content outside the safe area, overlapping elements and missing fonts. Pick frames after entrances have finished and at least one mid-transition frame.
3. For timing, audio or media changes, render a short preview: `npm run render -- --comp <id> --quality preview --frames 0-89`.
4. Report what was verified and what was not. A Claude Code cloud session cannot show Studio to the owner; live preview happens in Codespaces.

## Git workflow

- Work on the branch assigned to the session. Commit small, descriptive changes and push, so the owner can pull them into Codespaces with `npm run sync -- <branch>`.
- The owner may edit in Codespaces or upload media through the GitHub website between sessions. Pull before starting work. If a file changed unexpectedly, treat the change as intentional and do not overwrite it.
- Never delete the owner's media or project folders unless explicitly asked.

## Remotion agent skills and documentation

The official Remotion skills are installed in `.agents/skills/` (source: `remotion-dev/skills`, pinned in `skills-lock.json`). Load `remotion-best-practices` when unsure; it routes to the others (`remotion-markup`, `remotion-interactivity`, `remotion-render`, `remotion-captions`, `remotion-docs`, `remotion-upgrade`, and more). Read the relevant skill before using a Remotion API you have not used in this session; Remotion changes quickly, and the skills and current docs take precedence over memory.

- Any docs page is available as Markdown by appending `.md`, for example `https://www.remotion.dev/docs/cli/render.md`.
- Upgrade Remotion with the `remotion-upgrade` skill (`npx remotion upgrade`), which keeps all `@remotion/*` packages on the same version, then run the validation steps.
- Where a skill suggests opening Studio in a local browser, apply the cloud equivalent described above.
