# Remotion Video Workspace

A video production workspace built on [Remotion](https://www.remotion.dev) (React and TypeScript) that runs entirely in the cloud. Everything in this guide can be done from an Android tablet with a web browser. No personal computer is needed at any stage.

| Task | Tool | Where |
| --- | --- | --- |
| Write and change videos | Claude Code (cloud session) | Claude app |
| Watch a live preview | Remotion Studio in GitHub Codespaces | Browser |
| Produce the MP4 | GitHub Actions | Browser |
| Store everything | This GitHub repository | Browser |

## Contents

- [Start here: a video from a narration recording](#start-here-a-video-from-a-narration-recording)

1. [How the workflow fits together](#1-how-the-workflow-fits-together)
2. [One-time setup](#2-one-time-setup)
3. [Preview a video in Codespaces](#3-preview-a-video-in-codespaces)
4. [Edit with Claude Code](#4-edit-with-claude-code)
5. [Keep Claude Code and Codespaces in sync](#5-keep-claude-code-and-codespaces-in-sync)
6. [Upload images, video, music, narration and fonts](#6-upload-images-video-music-narration-and-fonts)
7. [Render and download an MP4](#7-render-and-download-an-mp4)
8. [Start a new video project](#8-start-a-new-video-project)
9. [What is in the repository](#9-what-is-in-the-repository)
10. [Command reference](#10-command-reference)
11. [Costs and licensing](#11-costs-and-licensing)
12. [Troubleshooting](#12-troubleshooting)

## Start here: a video from a narration recording

The main way to use this workspace: record a narration, upload it, and ask Claude for the video. Claude transcribes the recording, plans the scenes, builds the animation in time with your voice, and shows you preview frames. You do not run any command.

### 1. Upload the recording from the tablet

1. On github.com, open the repository and switch to the branch you are working on.
2. Open the `uploads` folder.
3. Tap **Add file > Upload files**, choose the recording, and commit.

Supported formats are MP3, WAV, M4A, AAC and FLAC. The GitHub website accepts files up to 25 MB, which is about 25 minutes of MP3 or M4A at normal quality but only about 2 minutes of WAV. For a long recording use MP3 or M4A, or upload inside a Codespace (long-press the `uploads` folder, then **Upload...**, then commit and push).

Tips for a good result: record in a quiet room, speak at a normal level, and leave a short pause between topics. Pauses become natural scene changes.

### 2. Ask Claude

Start a Claude Code session on the same branch and write, for example:

- "Create a video from `uploads/spring-talk.mp3`. Call the project `spring-talk`. Landscape and portrait."
- For English: "The narration is in English."
- For a talk that switches between Hebrew and English sentences: "The narration mixes Hebrew and English."
- For one video from several recordings: upload all of them and write "Create one video from these three recordings, in this order." Claude keeps the files as they are and plays them one after another.

Hebrew is assumed unless you say otherwise. A Hebrew talk that only contains a few English terms counts as Hebrew. If the talk contains names or special terms, list them in your message so they are spelled correctly.

### 3. What Claude does

1. Moves the recording into its own project folder, unchanged. Your recording is the sound of the final video.
2. Transcribes it, word by word, with timing. This takes roughly a third to a half of the recording's length, plus about a minute the first time in a session.
3. Reads the transcript and decides what the talk is about, who it is for and what it should achieve.
4. Divides it into scenes, designs one visual style for the whole video, and ties the animation to the words you speak.
5. Checks the result and looks at preview frames before reporting back.

Claude may come back with questions about words it could not make out. Speech recognition is good but not perfect, and names and numbers are where it slips.

### 4. Review

Ask for what you want to see: "Show me stills of every scene", or "Render a quick preview of the landscape version". For a live preview, open a Codespace and pull the branch (sections 3 and 5). When you are satisfied, run the final render (section 7).

To change something, say it in plain words: "Scene three should start when I say 'second step'", "Make the captions larger", "Use a lighter colour scheme".

### What is stored with each recording

Next to every recording, a folder of the same name holds the results. They are saved in the repository, so nothing is transcribed twice.

| File | Contents |
| --- | --- |
| `transcript.txt` | The transcript, easy to read |
| `transcript.json` | Every word with its timing and a confidence value |
| `captions.json` | Word-by-word captions used by the video |
| `subtitles.srt` | Standard subtitles, usable in other players and platforms |
| `audio-metadata.json` | Exact length and technical details of the recording |
| `corrections.json` | Words Claude corrected after checking the transcript, if any |
| `storyboard.json` | Claude's plan: scenes, visual style and timing cues |

The repository includes a short Hebrew example, `NarrationDemo`, that you can render to see captions, right-to-left layout and word-timed animation.

### If transcription cannot run in the Claude session

Transcription needs about 3 GB of memory. If a session cannot provide that, Claude will ask you to run it on GitHub instead:

1. Open the **Actions** tab and select **Transcribe narration**.
2. Tap **Run workflow**. Choose the branch, enter the path of the recording (for example `uploads/spring-talk.mp3`) and the language, then tap **Run workflow**.
3. When the run shows a green tick, tell Claude: "The transcript is on the branch. Pull and continue."

The workflow saves the transcript files to your branch, so Claude receives them directly. Like the render workflow, it appears in the Actions tab only after this workspace has been merged into `main`.

## 1. How the workflow fits together

```
        Claude Code session                 GitHub repository               GitHub Actions
   (edits code, pushes a branch)  ───────►  (branches, media)  ───────►  (renders the MP4)
                                                   │    ▲
                                          pull     ▼    │  push
                                            GitHub Codespaces
                                     (Remotion Studio live preview)
```

GitHub is the single source of truth. Claude Code and Codespaces each hold their own copy of a branch, and both exchange changes through GitHub. A typical cycle:

1. Ask Claude Code for a change. Claude commits it and pushes it to a branch.
2. In Codespaces, pull that branch and watch the result in Remotion Studio.
3. Repeat until the video is right.
4. Run the **Render video** workflow and download the MP4.

Tip for Android: use Chrome, and switch on **Desktop site** in the Chrome menu when a GitHub or Codespaces page feels cramped.

## 2. One-time setup

1. **Merge this workspace into the default branch (`main`).** The **Render video** workflow only appears in the Actions tab after its file exists on the default branch.
2. **Check that Codespaces and Actions are enabled** for the repository. For a repository owned by an organisation, an organisation owner may need to allow both under the organisation settings.
3. **Create a Codespace** (see the next section). The first start takes a few minutes while the environment is built; later starts are quick.

## 3. Preview a video in Codespaces

### Open a Codespace

1. Open the repository on github.com.
2. Tap the green **Code** button, then the **Codespaces** tab.
3. Tap **Create codespace on main**. To open a specific branch instead, tap the **...** menu, choose **New with options**, and select the branch.

The Codespace installs Node.js dependencies, the Linux libraries Remotion needs, and the Chrome Headless Shell that Remotion renders with. When setup finishes, Remotion Studio starts automatically in the terminal.

### Open Remotion Studio

1. In the Codespace, open the **Ports** panel (next to **Terminal** at the bottom).
2. Find the row **Remotion Studio (3000)** and tap the globe icon to open it in a new browser tab.

The address looks like `https://<codespace-name>-3000.app.github.dev`. The port is private: it only opens for you while you are signed in to GitHub. Do not change its visibility to public.

In Studio, pick a composition in the left sidebar (for example **Showcase > Showcase-Landscape**) and press play. Changes to the code appear in Studio within a second or two.

If Studio is not running, type `npm run dev` in the terminal.

### Stop the Codespace when finished

A running Codespace uses your Codespaces allowance. Stop it from github.com/codespaces (**...** > **Stop codespace**). It also stops by itself after a period of inactivity. Uncommitted work stays in the Codespace, but commit and push anything you want to keep.

## 4. Edit with Claude Code

Start a Claude Code cloud session on this repository and describe what you want in plain language. Examples:

- "Create a new project called `spring-campaign` with a 20-second portrait video introducing our workshop."
- "In the Showcase project, change the headline to 'Learning that lasts' and make the accent colour orange."
- "Add the narration file I uploaded to `public/projects/spring-campaign/narration/` and time the scenes to it."
- "Render stills of all three formats and check that no text is cut off."
- "Render a quick preview of frames 0 to 150 of the portrait version."

Claude reads `CLAUDE.md` at the start of every session. That file describes the project structure, animation conventions, asset rules and validation steps, so you do not need to repeat them. The repository also contains the official Remotion agent skills (in `.agents/skills`), which give Claude current Remotion guidance.

At the end of a task, Claude commits the work and pushes it to a branch. Note the branch name; you need it for the next two sections.

## 5. Keep Claude Code and Codespaces in sync

Claude Code and Codespaces do not see each other's files directly. Each one sends changes to GitHub (**push**) and receives them from GitHub (**pull**).

### Bring Claude's changes into Codespaces

In the Codespace terminal:

```bash
npm run sync -- <branch-name>
```

This switches to the branch, downloads the latest commits, and reinstalls dependencies if they changed. Studio refreshes on its own. When you are already on the right branch, `npm run sync` is enough. Run it again each time Claude pushes.

### Send Codespaces changes to Claude

If you edited files or uploaded media in the Codespace:

1. Open the **Source Control** panel (branch icon in the left bar).
2. Type a short message, tap **Commit**, then **Sync Changes**.
3. Tell Claude: "Pull the latest changes from the branch before continuing."

### Avoid conflicts

- Let one side work at a time: wait for Claude to finish and push before editing the same branch in Codespaces, and push your own edits before giving Claude the next task.
- `npm run sync` never discards your work. If it cannot update cleanly, it stops and tells you what to do.

## 6. Upload images, video, music, narration and fonts

A narration recording for a new video goes in the `uploads` folder; see "Start here" above. Everything else is uploaded as follows.

Each project keeps its media in its own folder: `public/projects/<project-name>/`. Suggested sub-folders are `images/`, `footage/`, `music/`, `narration/` and `fonts/`. Media used by several projects (a logo, for example) goes in `public/shared/`.

### Option A: upload through the GitHub website

1. On github.com, switch to the branch you are working on.
2. Browse to `public/projects/<project-name>/`.
3. Tap **Add file > Upload files**, choose the files from the tablet, and commit to the same branch.
4. Tell Claude what you uploaded and where. In Codespaces, run `npm run sync` to receive the files.

To put files in a new sub-folder, use **Add file > Create new file** and type the folder name followed by a slash and a file name (for example `narration/notes.txt`); then upload into that folder.

### Option B: upload inside the Codespace

1. In the file explorer, long-press the target folder and choose **Upload...**.
2. Pick the files, then commit and push as described in section 5.

### Limits and formats

- The GitHub website accepts up to **25 MB per file**. GitHub rejects any single file above **100 MB**. Trim or compress longer recordings before uploading.
- Preferred formats: **MP4** for video, **MP3** or **M4A** for music and narration, **JPG / PNG / WebP / SVG** for images, **WOFF2** for fonts.
- Use lower-case file names with hyphens and no spaces: `team-interview.mp4`.
- Only upload media you have the right to use.

The workspace already includes open-licensed fonts: Inter for Latin text, JetBrains Mono for code and numbers, and four families that cover both Hebrew and Latin (Heebo, Rubik, Assistant and Frank Ruhl Libre).

## 7. Render and download an MP4

### Run the workflow

1. On github.com, open the **Actions** tab and select **Render video** in the left list.
2. Tap **Run workflow** and fill in the form:

| Field | What to enter |
| --- | --- |
| **Use workflow from** | The branch to render. |
| **Branch to render** | Optional. Type a branch name here only if it differs from the one selected above. |
| **Composition** | A project name such as `Showcase`, or a full composition ID such as `Showcase-Portrait`. |
| **Format** | `landscape-1280x720`, `portrait-720x1280`, `square-720x720`, or `composition-default`. |
| **Profile** | `preview` for a Quick Preview, or `final` for the Final Render (see below). |
| **Frame range** | Optional, for example `0-89` to render only the first three seconds. Useful for checking one scene. |

3. Tap the green **Run workflow** button. A new run appears in the list after a few seconds.

With a project name and a format, the workflow renders the matching registered composition (`Showcase` + portrait gives `Showcase-Portrait`).

### The two profiles

| Profile | Picture size | Purpose |
| --- | --- | --- |
| **Quick Preview** (`preview`) | Half the final width and height, for example 640 x 360 | Reviewing timing and content. Smaller file, lower picture quality. |
| **Final Render** (`final`) | Full 720p, for example 1280 x 720 | Publication. Good quality at a moderate file size. |

Both produce an MP4 with H.264 video at 30 frames per second and AAC audio at 128 kbps. The sample video (15 seconds) is about 0.7 MB as a Quick Preview and about 1 MB as a Final Render.

720p is the standard and the upper limit for this workspace, because it keeps rendering fast on the small machines that GitHub provides. If you need a larger video for a specific purpose, ask Claude for it explicitly.

On the sample video, both profiles took about the same time to render. The Quick Preview saves download size rather than waiting time. To check something quickly, render a frame range, or ask Claude for still images.

### Download the video

1. Open the finished run (green tick).
2. Scroll to **Artifacts** at the bottom of the page and tap the file. It downloads as a ready-to-play `.mp4` to the tablet's Downloads folder.

Rendered files are deleted automatically to keep storage usage low: **previews after 1 day, finals after 3 days**. Download what you need promptly; you can always render again.

### Render inside a Codespace (optional)

```bash
npm run render:preview -- --comp Showcase --format portrait
npm run render:final -- --comp Showcase --format all
```

Files are written to the `out/` folder. Long-press a file in the file explorer and choose **Download**. `--format all` renders landscape, portrait and square in one go. For full-length final renders, the GitHub Actions workflow is the better choice: it does not use Codespaces time and runs on a clean machine.

To look at single frames instead of a video, which takes a few seconds:

```bash
npm run stills -- --comp Showcase --format all
```

The images appear in `out/stills/`.

### Large photos and video clips

Photos from a phone and high-resolution clips contain far more detail than a 720p video can show, and they slow rendering considerably. Before each render, the workspace automatically prepares smaller working copies of such files. Your uploaded files are never changed, and the sound of a clip is kept exactly as it is. You do not need to do anything.

## 8. Start a new video project

Ask Claude ("Create a new project called `spring-campaign`"), or run this in a Codespace:

```bash
npm run new-project -- spring-campaign
```

This creates:

- `src/projects/spring-campaign/` with the video's code,
- `public/projects/spring-campaign/` for its media,
- three compositions: `SpringCampaign-Landscape`, `SpringCampaign-Portrait` and `SpringCampaign-Square`.

Projects are isolated from one another. A project uses only its own files plus the shared library in `src/lib`, so work on one video cannot break another. `npm run check` verifies this.

## 9. What is in the repository

| Path | Purpose |
| --- | --- |
| `src/projects/` | One folder per video project. `showcase` is the sample; `_template` is the starting point for new projects. |
| `src/lib/` | Shared building blocks: animated titles, counters, lower thirds, backgrounds, transitions, music and video helpers, format-aware layout. |
| `public/` | Media: `projects/<name>/`, `shared/` and `fonts/`. |
| `scripts/` | Render, stills, benchmark, media preparation, new-project, sync and validation scripts. |
| `render-settings.json` | Limits for media preparation, transcription defaults and measured rendering settings. |
| `tools/transcribe/` | The transcription tool. |
| `uploads/` | Where you upload new narration recordings. |
| `.devcontainer/` | The Codespaces environment definition. |
| `.github/workflows/render.yml` | The **Render video** workflow. |
| `.github/workflows/transcribe.yml` | The **Transcribe narration** workflow. |
| `.agents/skills/` | Official Remotion skills for AI coding agents. |
| `CLAUDE.md` | Working instructions for Claude Code. |

Every project supports three formats from one piece of code:

| Format | Size | Typical use |
| --- | --- | --- |
| Landscape 16:9 | 1280 x 720 | Presentations, YouTube, websites |
| Portrait 9:16 | 720 x 1280 | Stories, Reels, Shorts |
| Square 1:1 | 720 x 720 | Social feeds |

## 10. Command reference

Run these in a Codespace terminal. Claude Code uses the same commands.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Remotion Studio on port 3000 |
| `npm run sync -- <branch>` | Switch to a branch and download the latest changes |
| `npm run check` | Check code quality, project isolation, and that every composition is 720p at 30 fps |
| `npm run compositions` | List composition IDs, sizes and durations |
| `npm run stills -- --comp <name> --format all` | Render still images into `out/stills/` |
| `npm run render:preview -- --comp <name> --format <format>` | Quick Preview MP4 into `out/` |
| `npm run render:final -- --comp <name> --format <format>` | Final Render MP4 into `out/` |
| `npm run benchmark -- --comp <name>` | Measure how fast a composition renders on the current machine |
| `npm run transcribe -- <recording>` | Transcribe a narration recording (Claude normally does this) |
| `npm run storyboard -- --project <name>` | Check that a narrated video's plan matches its recording |
| `npm run new-project -- <name>` | Create a new video project |

Add `--frames 0-89` to a render command to render only part of a video. `<format>` is `landscape`, `portrait`, `square` or `all`.

## 11. Costs and licensing

No paid third-party service is used. Three points need your attention; allowances and prices change, so confirm the current figures at the linked sources.

- **Remotion licence.** Remotion is free for individuals and for companies of up to three people. Larger companies need a paid company licence. Check which case applies to your organisation before producing videos for business use: https://www.remotion.dev/docs/license/pricing. If you hold a licence key, add it as a repository secret named `REMOTION_LICENSE_KEY` (**Settings > Secrets and variables > Actions**); the render script then passes it to Remotion.
- **GitHub Actions.** Rendering uses GitHub Actions minutes. Public repositories render free of charge; private repositories draw on the monthly allowance of the account or organisation that owns the repository. The workflow runs only when you start it. See https://docs.github.com/en/billing/concepts/product-billing/github-actions.
- **GitHub Codespaces.** Personal accounts include a monthly allowance of free usage; beyond it, or when an organisation pays for Codespaces, usage is billed. Stop the Codespace when you are not previewing. See https://docs.github.com/en/billing/concepts/product-billing/github-codespaces.

- **Transcription.** It runs on the machine in use with open-source software (faster-whisper) and openly licensed speech models downloaded from Hugging Face. No paid service or account is involved. When it runs in GitHub Actions it uses Actions minutes, like rendering.

Fonts in `public/fonts` are distributed under the SIL Open Font License; the licence texts are stored next to them. The recording in the `NarrationDemo` example comes from the FLEURS data set (CC BY 4.0); see the attribution file in its project folder. The music bed in the sample project was generated for this repository and carries no third-party rights.

## 12. Troubleshooting

| Situation | What to do |
| --- | --- |
| **Render video** is missing from the Actions tab | The workflow file must be on the default branch. Merge this workspace into `main`. |
| The workflow reports "No composition matches" | The error lists the valid IDs. Check spelling and that you selected the branch that contains the project. |
| Studio tab shows an error or a blank page | In the Codespace terminal, run `npm run dev`, then reopen port 3000 from the **Ports** panel. Make sure you are signed in to GitHub in the same browser. |
| Studio does not show Claude's latest change | Run `npm run sync -- <branch-name>` in the Codespace. |
| `npm run sync` stops with a message about both sides having changed | Commit your Codespaces work first, then run the command shown in the message, or ask Claude to reconcile the branch. |
| A file will not upload | It is probably over 25 MB (website) or 100 MB (GitHub limit). Compress or shorten it. |
| Claude reports that transcription failed | Run the **Transcribe narration** workflow as described in "Start here", then tell Claude to pull. |
| Words in the captions are wrong | Tell Claude the correct words. Claude corrects the transcript without transcribing again, and timing is kept. |
| Parts of the talk are missing from the transcript | The recording is probably very quiet in those parts. Record again closer to the microphone, or raise the volume before uploading. |
| Animation is slightly early or late on a word | Tell Claude which word and which direction; the timing cue is adjusted in the storyboard. |
| You replaced a recording with a new take | Tell Claude. It is transcribed again and the scene timing is re-checked against the new take. |
| A render takes much longer than expected | Ask Claude to benchmark the composition. Very large video clips and heavy visual effects are the usual causes. |
| A photo or clip looks soft when zoomed in | Ask Claude to use the original file for that item instead of the smaller working copy. |
| Text looks different from Studio in the rendered file | Use the bundled fonts or add your font file to the project so both environments use the same one. |
| The Codespace feels slow | When creating it, choose **New with options** and pick a larger machine type. Larger machines use the allowance faster. |

Remotion documentation: https://www.remotion.dev/docs
