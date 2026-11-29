/**
 * Remotion CLI configuration (Studio, `remotion render`, `remotion still`).
 *
 * Note: this file does not apply to the Node.js rendering APIs.
 * All options: https://www.remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);

// Rendering defaults. Quality presets are applied on top by scripts/render.mjs.
Config.setCodec("h264");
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
