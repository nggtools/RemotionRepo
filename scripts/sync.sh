#!/usr/bin/env bash
# Brings this checkout up to date with GitHub, for example after a Claude Code
# session has pushed new commits.
#
#   npm run sync                  Update the current branch.
#   npm run sync -- <branch>      Switch to <branch> first, then update it.
#
# Local edits are never discarded: the script stops if a fast-forward is not
# possible and explains what to do.
set -euo pipefail

cd "$(dirname "$0")/.."

target="${1:-}"
before="$(git rev-parse HEAD)"

echo "Fetching from GitHub..."
git fetch --prune origin

if [ -n "$target" ] && [ "$target" != "$(git branch --show-current)" ]; then
  if [ -n "$(git status --porcelain)" ]; then
    echo
    echo "You have uncommitted changes. Commit them (or stash them) before switching branches."
    exit 1
  fi
  git switch "$target"
fi

branch="$(git branch --show-current)"

if ! git rev-parse --verify --quiet "origin/$branch" >/dev/null; then
  echo
  echo "Branch '$branch' does not exist on GitHub yet. Nothing to update."
  exit 0
fi

if ! git merge --ff-only "origin/$branch"; then
  echo
  echo "This checkout and GitHub have both changed '$branch'."
  echo "Commit your work, then run:  git pull --rebase origin $branch"
  exit 1
fi

after="$(git rev-parse HEAD)"

if [ "$before" != "$after" ] && ! git diff --quiet "$before" "$after" -- package-lock.json; then
  echo "Dependencies changed. Installing..."
  npm ci --no-audit --no-fund
fi

echo
echo "Up to date on '$branch' at $(git rev-parse --short HEAD)."
