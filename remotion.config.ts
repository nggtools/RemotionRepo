/**
 * Remotion CLI configuration (Studio, `remotion render`, `remotion still`).
 *
 * Note: this file does not apply to the Node.js rendering APIs, which the
 * scripts in scripts/ use. Their settings live in scripts/lib/engine.mjs.
 * All options: https://www.remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);

// Defaults for the render dialog in Studio and for direct `remotion render`
// calls. They mirror the Final Render profile in scripts/lib/engine.mjs,
// which is what `npm run render:*` and the GitHub workflow use.
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setCrf(23);
Config.setX264Preset("veryfast");
Config.setAudioCodec("aac");
Config.setAudioBitrate("128k");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Studio runs on a fixed port so the Codespaces forwarding rule in
// .devcontainer/devcontainer.json always matches. Cloud machines have no
// local browser, so Studio prints its URL instead of trying to open one.
Config.setStudioPort(3000);
Config.setShouldOpenBrowser(false);
// Bind to IPv4 so port forwarding (which targets 127.0.0.1) always reaches Studio.
Config.setIPv4(true);
