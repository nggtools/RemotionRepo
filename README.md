# RemotionRepo

Remotion (React + TypeScript) project for the **Copilot Essentials** learning series.

## Videos

| Composition | Topic | Source | Deliverables |
|---|---|---|---|
| `CopilotExcel` | Copilot ב-Excel (Unit 2) | `src/videos/copilot-excel/` | `deliverables/copilot-excel/` |

## Commands

```bash
npm i
npx remotion studio                                   # preview and edit
npx remotion render CopilotExcel out/copilot-excel.mp4 --codec=h264 --audio-codec=aac --jpeg-quality=92
node scripts/stills.mjs out/stills 30 62.5 121       # QA stills at given seconds
```

## Structure

```
src/
  design/         theme tokens, local fonts (Heebo), timing helpers (SceneAt, useAbsTime, easing)
  components/
    chrome/       series background, RTL progress line, breadcrumb header, source label
    excel/        reconstructed Excel window, Copilot pane, line chart, shared layout geometry
    motion/       camera shots, cursor track + click ripple, screen-space callouts, typing
    concept/      cards, badges, chips, mini sheets for explanatory scenes
    brand/        icon set, simplified Copilot / Excel marks
  videos/copilot-excel/
    timeline.ts   scene windows + word-anchored cues (seconds)
    data.ts       fictional example dataset and derived values
    stage/        the continuous Excel stage (state as a function of narration time)
    scenes/       concept scenes
public/           narration audio, fonts
```

## Making the next video

1. Put the narration in `public/<video>/` and transcribe it with word timestamps.
2. Copy `src/videos/copilot-excel/` as a starting point, then rewrite `timeline.ts` (scenes, cues) and `data.ts`.
3. Reuse the `components/` (Excel window, Copilot pane, camera, cursor, callouts, concept kit).
4. Register the composition in `src/Root.tsx`; the duration comes from the audio via `calculateMetadata`.
