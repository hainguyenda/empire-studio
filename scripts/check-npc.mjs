import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {npcEvent,npcPose} from '../engine/worlds/npc.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {prepareScenes} from '../engine/scenes/packs/lazy.mjs';

assert.equal(npcEvent(undefined,'run'),null);
assert.equal(npcEvent('off','run'),null);
assert.equal(npcEvent('invalid','run'),null);
assert.equal(npcEvent('auto','sprint'),'yield');
assert.equal(npcEvent('auto','trip'),'startle');
assert.equal(npcEvent('auto','clap'),'cheer');
for(const ev of ['yield','startle','shelter','cheer','stare','flee']){
 const before=npcPose(ev,0,.1,450,1);
 assert.equal(before.action,'idle');
 assert.notDeepEqual(npcPose(ev,0,.42,450,1),before);
 assert.deepEqual(npcPose(ev,0,.7,450,1),npcPose(ev,0,.7,450,1));
}
assert.ok(npcPose('yield',0,.9,450,1).x<npcPose('yield',0,.1,450,1).x);
assert.ok(npcPose('yield',0,.9,450,-1).x>npcPose('yield',0,.1,450,-1).x);
const read=x=>JSON.parse(readFileSync(new URL('../'+x,import.meta.url),'utf8'));
const ep=normalizeEpisode(read('samples/NPC-V8.5.json'),read('core/assets.json'));
const tl=bake(ep,{words:layout(ep.beats,{}).words});
assert.equal(tl.beats.length,6);
assert.equal(new Set(tl.beats.map(b=>b.scene.split('_')[1])).size,3);
assert.equal(new Set(tl.beats.map(b=>npcEvent(b.params.npcEvent,b.params.action))).size,6);
assert.deepEqual(validate(ep,tl).filter(x=>x.s==='FAIL'),[]);
await prepareScenes(tl.beats);
console.log('PASS • 6 NPC reactions • 3 worlds • '+(tl.frames/tl.fps).toFixed(1)+'s • deterministic seeking');
