# Copilot ב-Excel — Production Report

## Deliverables

| Item | Location |
|---|---|
| Remotion composition | `src/videos/copilot-excel/` (composition id `CopilotExcel`, registered in `src/Root.tsx`) |
| Reusable components | `src/components/` (Excel window, Copilot pane, line chart, camera, cursor, callouts, concept kit, series chrome) |
| Timestamped transcription | `deliverables/copilot-excel/transcript.json` (word level), `transcript.md` (segment level) |
| Scene timeline | `deliverables/copilot-excel/scene-timeline.md`; editable values in `timeline.ts` and `stage/choreography.ts` |
| Subtitles (Hebrew, optional) | `deliverables/copilot-excel/captions.he.srt` (not burned in) |
| Final video | `out/copilot-excel.mp4` — 1280×720, 30 fps, H.264 + AAC, 299.0 s |

Re-render: `npx remotion render CopilotExcel out/copilot-excel.mp4 --codec=h264 --audio-codec=aac --jpeg-quality=92`

## How it was made

**Narration.** The MP3 (297.4 s) was transcribed locally with faster-whisper using the Hebrew-tuned `ivrit-ai/whisper-large-v3-turbo-ct2` model, with word timestamps. The audio never left the work environment. Segment boundaries were cross-checked against silence detection; where Whisper ran early (e.g. "נלחץ עליו" actually starts at 57.41 s), the visual cue was anchored to the audio onset. The narration audio is used unmodified, with no music or effects added.

Transcript corrections (homophone and naming errors):
- "יתחיל **לאבד** את הבקשה" → "יתחיל **לעבד** את הבקשה" (124.0 s), and likewise "יאבד" → "יעבד" (176.5 s)
- "**אוסף** עמודה" → "**הוסף** עמודה" (213.5 s)
- "**דעצמנו**" → "**בעצמנו**" (210.7 s)
- Product names normalised to "Copilot" and "Excel"

**Visual style.** Matched to the supplied reference episode (Unit 2, Nugget 4): warm paper background with dot grid, RTL progress line along the top edge, breadcrumb header, white bordered cards, dark badges, a single orange accent, and a bottom-left label that distinguishes interface reconstructions from conceptual illustrations. Font: Heebo (SIL OFL), bundled locally.

## Interface accuracy

Verified against Microsoft Support (including Microsoft's own screenshots) and shown as documented:
- Copilot opens from the colourful icon in the lower-right corner of Excel (Dynamic Action Button); some builds have the Copilot button in the ribbon instead.
- The Copilot pane opens on the right; the chat box is at the bottom of the pane; the mode selector sits directly above it.
- Mode names and descriptions: **Allow editing** ("Copilot can edit your document directly."), **Plan** ("Come up with a plan before editing."), **Chat only** ("Copilot will respond in chat only."). Allow editing is the default.
- Input placeholder in edit mode: "Edit with Copilot"; send button is a dark circle with an up arrow; it becomes a Stop button while Copilot works.
- Answers can include citation numbers; Excel highlights changed cells and marks the modified sheet tab.
- A **Proceed** button follows a plan; **Undo** and **Done** follow Copilot's changes.
- Version history: File › Info › Version History, available for files stored in OneDrive or SharePoint.

Sources: [Get started with Copilot in Excel](https://support.microsoft.com/en-us/excel/copilot/get-started-with-copilot-in-excel) · [The Copilot Dynamic Action Button](https://support.microsoft.com/en-us/office/foundations-experiences/copilot-dab/the-copilot-dynamic-action-button-in-word-excel-and-powerpoint) · [Copilot in Excel – screen reader tutorial](https://support.microsoft.com/en-us/accessibility/copilot/copilot-with-excel-tutorial-for-screen-reader-users) · [View previous versions of Office files](https://support.microsoft.com/en-us/office/view-previous-versions-of-office-files-5c1e076f-a9c9-41b8-8ace-f77b9642e2c2)

Reconstructed or simplified (not verified pixel for pixel). These scenes are labelled "שחזור של ממשק Excel להמחשה · לא צילום מסך":
- The general Excel chrome (title bar, simplified single-line ribbon, start screen with Home/New/Open, status bar) follows the current Microsoft 365 layout but is simplified. Fonts are Heebo, not Segoe UI or Aptos.
- The Copilot and Excel marks are simplified vector renditions, not the official artwork.
- The **Chat only** placeholder text ("Message Copilot") and the welcome suggestions in the pane are assumptions. The suggestions are taken from Microsoft's Dynamic Action Button screenshot.
- One Microsoft screenshot labels the mode pill "Edit" and another "Allow editing". The video uses "Allow editing" throughout.
- Copilot's replies, progress-step wording and the exact intermediate steps it takes to build the chart are illustrative. Real responses will be worded differently and may vary between runs.

## Assumptions to confirm

1. **Nugget number.** The breadcrumb says "יחידה 2 · נאגט 5" because the reference episode (Nugget 4) names Excel as the next nugget. It is a single value in `timeline.ts` (`SERIES.nugget`).
2. **Example data.** The workbook (four service centres, June–October) is fictional. All on-screen answers are calculated from that data, so they are internally consistent (October maximum: South, 9.6 min; overall averages 7.8 / 7.5 / 9.0 / 6.6; F4 = 874 ÷ 960 = 91%).
3. **Added examples.** The narration does not specify the intro example request, the wording of the "explain the formula" request, or the 100/80 verification row. These were added as short illustrations.

## Quality assurance performed

- TypeScript (`tsc`) and ESLint pass with no errors.
- I rendered about 60 preview stills at the start, middle and end of every scene and inspected each one. Fixes made after inspection: camera framing that left empty margins, a filename bidi error in the title bar, callouts clipped at the frame edge, chart controls hidden behind the pane, an explainer card overlapping the chart, a formula callout covering the header row, and undersized mode illustrations.
- Hebrew is set RTL throughout, with English UI labels isolated, so ".xlsx", formulas and "Copilot ב-Excel" render in the correct order. The Excel interface itself stays LTR, as it is in English Excel.
- All animation is frame-driven (`useCurrentFrame` / `interpolate` / deterministic easing). It uses no CSS animations, timers or randomness.
- Duration is calculated from the audio file (`calculateMetadata`) plus a 1.6 s hold.

## Limitations

- Copilot in Excel changes frequently. The corner button rolled out between April and June 2026, and availability depends on version, licence and organisation settings. Check the interface against your organisation's build before publishing.
- I reviewed the final render from sampled frames and the encoded file's metadata, not by watching it through in real time.
