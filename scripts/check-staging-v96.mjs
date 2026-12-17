import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake} from '../core/bake.mjs';
import {reviewCut} from '../core/director.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../samples/'+name+'.json',import.meta.url),'utf8'));
const ep=read('OutOfTime-V9.6-Long');
const seen=(e,opts)=>reviewCut(e,bake(e),opts);
const at=(result,i,code)=>result.find(x=>x.i===i&&x.code===code);
const keyShots=[6,29,50,54];
for(const i of keyShots){
 const fixed=ep.beats[i];
 assert.ok(fixed.continuity.onScreen.some(r=>r.role==='visitor'&&r.action),`expected authored choreographed visitor at ${i+1}`);
 assert.ok(!at(seen(ep),i,'onscreen-actor')&&!at(seen(ep),i,'onscreen-action'));

 const noName=structuredClone(ep);
 delete noName.beats[i].params.visitorName;
 noName.beats[i].params.npcCount=8; // more background people is not a replacement
 assert.equal(at(seen(noName),i,'onscreen-actor')?.level,'warning');

 const wrongName=structuredClone(ep);
 wrongName.beats[i].params.visitorName='Wrong Named Person';
 assert.equal(at(seen(wrongName),i,'onscreen-actor')?.level,'warning');

 const wrongAction=structuredClone(ep);
 wrongAction.beats[i].params.blocking='show_stamp'; // still stages that visitor, but doing something else
 assert.equal(at(seen(wrongAction),i,'onscreen-action')?.level,'warning');

 const noBlocking=structuredClone(ep);
 delete noBlocking.beats[i].params.blocking;
 assert.equal(at(seen(noBlocking),i,'onscreen-actor')?.level,'warning'); // a bare name isn't shown

 const lyricsOnly=structuredClone(noBlocking);
 delete lyricsOnly.beats[i].continuity.onScreen;
 const hints=seen(lyricsOnly);
 assert.equal(at(hints,i,'visual-suggestion')?.level,'suggestion');
 assert.match(at(hints,i,'visual-suggestion').msg,/chưa đối chiếu hình/);
 assert.ok(!at(hints,i,'onscreen-actor'));
 assert.ok(!at(seen(lyricsOnly,{suggestUnstructured:false}),i,'visual-suggestion'));
}

const missingNeighbor=structuredClone(ep);
const assistReq=missingNeighbor.beats[54].continuity.onScreen.find(r=>r.role==='neighbor');
assert.equal(assistReq.action,'be_assisted');
delete missingNeighbor.beats[54].params.neighborName;
assert.match(at(seen(missingNeighbor),54,'onscreen-actor')?.msg||'',new RegExp(assistReq.name,'i'));

for(const name of ['Worlds-V8.4','Waterloo-V7.5-Long']){
  assert.ok(!seen(read(name)).some(x=>x.code.startsWith('onscreen-')));
}
console.log('PASS • Long shots 7/30/51/55: omitted cast, wrong actor, wrong action, supporting participant, and cautious unstructured hints');
