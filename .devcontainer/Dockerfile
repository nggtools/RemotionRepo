# Development image for GitHub Codespaces.
# Node.js 22 on Debian 12 (glibc 2.36; Remotion requires 2.35 or later).
FROM mcr.microsoft.com/devcontainers/typescript-node:22-bookworm

# Shared libraries required by Chrome Headless Shell, as listed for Debian at
# https://www.remotion.dev/docs/miscellaneous/linux-dependencies
# plus fallback fonts (emoji and wide language coverage) for text that is not
# covered by the fonts bundled in public/fonts.
RUN apt-get update \
  && export DEBIAN_FRONTEND=noninteractive \
  && apt-get install -y --no-install-recommends \
    libnss3 \
    libdbus-1-3 \
    libatk1.0-0 \
    libgbm-dev \
    libasound2 \
    libxrandr2 \
    libxkbcommon-dev \
    libxfixes3 \
    libxcomposite1 \
    libxdamage1 \
    libpango-1.0-0 \
    libcairo2 \
    libcups2 \
    libatk-bridge2.0-0 \
    fonts-liberation \
    fonts-noto-core \
    fonts-noto-color-emoji \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# uv runs the transcription tool (tools/transcribe) in its own pinned Python
# environment. The same version is pinned in scripts/transcribe.mjs.
COPY --from=ghcr.io/astral-sh/uv:0.11.32 /uv /uvx /usr/local/bin/
