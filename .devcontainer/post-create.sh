#!/usr/bin/env bash
# Runs once when the Codespace is created.
set -euo pipefail

echo "Installing project dependencies..."
npm ci --no-audit --no-fund

echo "Installing the Chrome Headless Shell used by Remotion..."
npx remotion browser ensure

echo "Preparing the transcription environment (Python packages, no model yet)..."
UV_PROJECT_ENVIRONMENT=.cache/transcribe/venv uv sync --project tools/transcribe --frozen --no-dev \
  || echo "Transcription setup was skipped; it will be completed on first use."

echo
echo "Workspace ready."
echo "  npm run dev              Start Remotion Studio on port 3000"
echo "  npm run check            Lint, type-check and verify compositions"
echo "  npm run stills           Render still frames for a quick visual check"
echo "  npm run render:preview   Quick Preview MP4 (see README.md)"
echo "  npm run render:final     Final Render MP4 at 720p"
echo "  npm run transcribe       Transcribe a narration recording"
