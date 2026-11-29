# Remotion Video Workspace

A video production workspace built on [Remotion](https://www.remotion.dev) (React and TypeScript) that runs entirely in the cloud. Everything in this guide can be done from an Android tablet with a web browser. No personal computer is needed at any stage.

| Task | Tool | Where |
| --- | --- | --- |
| Write and change videos | Claude Code (cloud session) | Claude app |
| Watch a live preview | Remotion Studio in GitHub Codespaces | Browser |
| Produce the MP4 | GitHub Actions | Browser |
| Store everything | This GitHub repository | Browser |

## Contents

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
- "Render preview stills of all three formats and check that no text is cut off."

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

The workspace already includes three open-licensed fonts: Inter (Latin text), Heebo (Hebrew) and JetBrains Mono (code and numbers).

## 7. Render and download an MP4

### Run the workflow

1. On github.com, open the **Actions** tab and select **Render video** in the left list.
2. Tap **Run workflow** and fill in the form:

| Field | What to enter |
| --- | --- |
| **Use workflow from** | The branch to render. |
| **Branch to render** | Optional. Type a branch name here only if it differs from the one selected above. |
| **Composition** | A project name such as `Showcase`, or a full composition ID such as `Showcase-Portrait`. |
| **Resolution** | `landscape-1920x1080`, `portrait-1080x1920`, `square-1080x1080`, or `composition-default`. |
| **Quality** | `preview` (half-size, fast, for checking) or `final` (full-size, for delivery). |
| **Frame range** | Optional, for example `0-89` to render only the first three seconds. |

3. Tap the green **Run workflow** button. A new run appears in the list after a few seconds.

With a project name and a resolution, the workflow renders the matching registered composition (`Showcase` + portrait gives `Showcase-Portrait`).

### Download the video

1. Open the finished run (green tick).
2. Scroll to **Artifacts** at the bottom of the page and tap the file. It downloads as a ready-to-play `.mp4` to the tablet's Downloads folder.

Rendered files are deleted automatically to keep storage usage low: **previews after 1 day, finals after 3 days**. Download what you need promptly; you can always render again.

Every video is encoded as H.264 MP4 with AAC audio, which plays on all common devices and platforms.

### Render inside a Codespace (optional)

```bash
npm run render -- --comp Showcase --format portrait --quality preview
```

The file is written to the `out/` folder. Long-press it in the file explorer and choose **Download**. For full-length final renders, the GitHub Actions workflow is the better choice: it does not use Codespaces time and runs on a clean machine.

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
| `scripts/` | Render, new-project, sync and validation scripts. |
| `.devcontainer/` | The Codespaces environment definition. |
| `.github/workflows/render.yml` | The **Render video** workflow. |
| `.agents/skills/` | Official Remotion skills for AI coding agents. |
| `CLAUDE.md` | Working instructions for Claude Code. |

Every project supports three formats from one piece of code:

| Format | Size | Typical use |
| --- | --- | --- |
| Landscape 16:9 | 1920 x 1080 | Presentations, YouTube, websites |
| Portrait 9:16 | 1080 x 1920 | Stories, Reels, Shorts |
| Square 1:1 | 1080 x 1080 | Social feeds |

## 10. Command reference

Run these in a Codespace terminal. Claude Code uses the same commands.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Remotion Studio on port 3000 |
| `npm run sync -- <branch>` | Switch to a branch and download the latest changes |
| `npm run check` | Check code quality, project isolation, and list all compositions |
| `npm run compositions` | List composition IDs |
| `npm run render -- --comp <name> --format <format> --quality <preview or final>` | Render an MP4 into `out/` |
| `npm run new-project -- <name>` | Create a new video project |

## 11. Costs and licensing

No paid third-party service is used. Three points need your attention; allowances and prices change, so confirm the current figures at the linked sources.

- **Remotion licence.** Remotion is free for individuals and for companies of up to three people. Larger companies need a paid company licence. Check which case applies to your organisation before producing videos for business use: https://www.remotion.dev/docs/license/pricing. If you hold a licence key, add it as a repository secret named `REMOTION_LICENSE_KEY` (**Settings > Secrets and variables > Actions**); the render script then passes it to Remotion.
- **GitHub Actions.** Rendering uses GitHub Actions minutes. Public repositories render free of charge; private repositories draw on the monthly allowance of the account or organisation that owns the repository. The workflow runs only when you start it. See https://docs.github.com/en/billing/concepts/product-billing/github-actions.
- **GitHub Codespaces.** Personal accounts include a monthly allowance of free usage; beyond it, or when an organisation pays for Codespaces, usage is billed. Stop the Codespace when you are not previewing. See https://docs.github.com/en/billing/concepts/product-billing/github-codespaces.

Fonts in `public/fonts` are distributed under the SIL Open Font License; the licence texts are stored next to them. The music bed in the sample project was generated for this repository and carries no third-party rights.

## 12. Troubleshooting

| Situation | What to do |
| --- | --- |
| **Render video** is missing from the Actions tab | The workflow file must be on the default branch. Merge this workspace into `main`. |
| The workflow reports "No composition matches" | The error lists the valid IDs. Check spelling and that you selected the branch that contains the project. |
| Studio tab shows an error or a blank page | In the Codespace terminal, run `npm run dev`, then reopen port 3000 from the **Ports** panel. Make sure you are signed in to GitHub in the same browser. |
| Studio does not show Claude's latest change | Run `npm run sync -- <branch-name>` in the Codespace. |
| `npm run sync` stops with a message about both sides having changed | Commit your Codespaces work first, then run the command shown in the message, or ask Claude to reconcile the branch. |
| A file will not upload | It is probably over 25 MB (website) or 100 MB (GitHub limit). Compress or shorten it. |
| Text looks different from Studio in the rendered file | Use the bundled fonts or add your font file to the project so both environments use the same one. |
| The Codespace feels slow | When creating it, choose **New with options** and pick a larger machine type. Larger machines use the allowance faster. |

Remotion documentation: https://www.remotion.dev/docs
