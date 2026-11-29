#!/usr/bin/env bash
# Runs once when the Codespace is created.
set -euo pipefail

echo "Installing project dependencies..."
npm ci --no-audit --no-fund

echo "Installing the Chrome Headless Shell used by Remotion..."
npx remotion browser ensure

echo
echo "Workspace ready."
echo "  npm run dev      Start Remotion Studio on port 3000"
echo "  npm run check    Lint, type-check and list compositions"
echo "  npm run render   Render an MP4 (see README.md)"
