import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileNative,sampleNative,nativeBeatErrors} from '../core/native-actions.mjs';
import {bake} from '../core/bake.mjs';
import {validate} from '../core/validate.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const assets=json('../core/assets.json');
for(const f of ['native-taxi','native-van']){
 const ep=normalizeEpisode(json('../samples/'+f+'.json'),assets),[beat]=ep.beats;
 const plan=compileNative(beat.params), frozen=JSON.stringify(plan);
 const at=x=>sampleNative(plan,x/plan.total);
 assert.equal(at(0).actors.guest.position,'curb');
 assert(at(1).actors.guest.running);
 assert.equal(at(2).actors.guest.position,'door');
 assert(at(3.2).door>.95);
 assert(at(4).actors.guest.board>.3);
 assert.equal(at(6).door,0);
 assert.equal(at(6).actors.guest.position,'passenger');
 assert(at(7).vehicleX>at(6).vehicleX);
 assert.equal(at(9).vehicleX,1170);
 assert.deepEqual(at(3.2),at(3.2));
 assert.equal(JSON.stringify(plan),frozen);
 assert.equal(validate(ep,bake(ep)).filter(x=>x.s==='FAIL').length,0);
 for(const modify of [p=>p.actions.reverse(),p=>p.actions[1].seat='driver',p=>p.actions[0].target='missing',p=>p.actions[2].actor='guest',p=>p.actors.driver.model='missing']){
  const bad=structuredClone(ep);modify(bad.beats[0].params);assert(nativeBeatErrors(bad.beats[0]).length);
  assert.equal(validate(bad,bake(bad)).find(x=>x.id==='Tương tác bằng JSON').s,'FAIL');
 }
}
console.log('PASS native actions: two casts and vehicles, frame-independent state, wrong inputs fail');
