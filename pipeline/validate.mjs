// node pipeline/validate.mjs episodes/ep01 [--chapter ch01]
import fs from 'fs'; import path from 'path'; import { bake } from './bake.mjs'; import { validate } from '../core/validate.mjs';
const dir = process.argv[2], ci = process.argv.indexOf('--chapter'), ch = ci > 0 ? process.argv[ci + 1] : null;
const ep = JSON.parse(fs.readFileSync(path.join(dir, 'episode.json'), 'utf8')), A = JSON.parse(fs.readFileSync(new URL('../core/assets.json', import.meta.url)));
const keys = { outfits: new Set(Object.keys(A.outfits)), hair: new Set(A.hair), hats: new Set(A.hats), gear: new Set(A.gear), faces: new Set(A.faces) };
const R = validate(ep, bake(dir, ch), keys); for (const r of R) console.log(`${r.s.padEnd(4)}  ${r.id.padEnd(34)} ${r.msg}`);
const f = R.filter(r => r.s === 'FAIL').length; console.log(`RESULT: ${f} FAIL, ${R.filter(r => r.s === 'WARN').length} WARN`); process.exit(f ? 1 : 0);
