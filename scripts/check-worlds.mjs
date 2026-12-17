// Run after node scripts/build-catalog.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {choices,worlds} from '../engine/worlds/choices.mjs';
import {prepareScenes} from '../engine/scenes/packs/lazy.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const ep=normalizeEpisode(read('samples/Worlds-V8.4.json'),read('core/assets.json'));
const tl=bake(ep,{words:layout(ep.beats,{}).words});
assert.equal(tl.frames,1800);
assert.equal(tl.beats.length,15);
assert.deepEqual(validate(ep,tl).filter(x=>x.s==='FAIL'),[]);
assert.equal(choices.action.length-1,64);
const seen=new Set();
for(const b of tl.beats){
 const [,w,l]=b.scene.split('_');
 assert.ok(w in worlds);
 seen.add(w);
 assert.ok(choices.layout.some(s=>s.startsWith(l+'|')));
 assert.ok(choices.action.some(s=>s.startsWith(b.params.action+'|')));
 await prepareScenes([b]);
}
assert.equal(seen.size,3);
console.log('PASS • 3 worlds • 15 shots • 1800 frames at 30 fps');
