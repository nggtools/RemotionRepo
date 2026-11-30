// Render QA stills at given timestamps (seconds) from one bundle.
// Usage: node scripts/stills.mjs <outDir> <t1> <t2> ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [outDir, ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'CopilotExcel'});
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
  const output = path.join(outDir, `t${String(t).padStart(6, '0')}.png`);
  await renderStill({serveUrl, composition, frame, output, scale: 1});
  console.log('rendered', output);
}
