// node pipeline/bake.mjs episodes/ep01 [--chapter ch01]  -> out/plan/<chapter|all>_timeline.json (uses audio/<ch>_words.json when present)
import fs from 'fs'; import path from 'path';
import { bake as bakeCore } from '../core/bake.mjs';
export function bake(epDir, chapter) {
  const ep = JSON.parse(fs.readFileSync(path.join(epDir, 'episode.json'), 'utf8')), tag = chapter || 'all';
  const wf = path.join(epDir, 'audio', `${tag}_words.json`), words = fs.existsSync(wf) ? JSON.parse(fs.readFileSync(wf, 'utf8')) : null;
  const tl = bakeCore(ep, { words, chapter });
  const od = path.join(epDir, 'out', 'plan'); fs.mkdirSync(od, { recursive: true }); fs.writeFileSync(path.join(od, `${tag}_timeline.json`), JSON.stringify(tl));
  return tl;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const ci = process.argv.indexOf('--chapter'), tl = bake(process.argv[2], ci > 0 ? process.argv[ci + 1] : null);
  console.log(`${tl.beats.length} beats, ${tl.frames} frames = ${(tl.frames / tl.fps).toFixed(1)} s (${tl.timing})`);
}
