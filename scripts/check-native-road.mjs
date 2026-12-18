import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake} from '../core/bake.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {validate} from '../core/validate.mjs';
import {nativeBeatErrors} from '../core/native-actions.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8')),assets=read('../core/assets.json');
const expected=[['lead','past_gate'],['pocket',true],['npc','passenger']];
for(let n=1;n<=3;n++){
 const ep=normalizeEpisode(read('../samples/g01-s'+n+'-native.json'),assets),tl=bake(ep);
 const plans=tl.beats.map(b=>b.nativeSceneFrame.plan);
 assert(plans.every(p=>p.road));
 assert(tl.beats.every(b=>b.footage==null));
 assert.equal(tl.meta.format,'short');
 assert(tl.frames/tl.fps<60);
 assert(!validate(ep,tl).some(r=>r.s==='FAIL'),JSON.stringify(validate(ep,tl)));
 for(let i=1;i<plans.length;i++)assert.deepEqual(plans[i].initial,plans[i-1].final);
 const [key,value]=expected[n-1];assert.equal(plans.at(-1).final[key],value);
 const alt=structuredClone(ep);
 Object.assign(alt.beats[0].params.setup,{area:'harbor',lead:'market_guest',vehicle:'teal_van',look:'graphic'});
 const changed=bake(alt);
 assert(changed.beats.every(b=>b.nativeSceneFrame.plan.desc.vehicle==='teal_van'));
 let bad=structuredClone(ep);bad.beats[1].params.action=bad.beats[2].params.action;
 assert(nativeBeatErrors(bake(bad).beats[1]).length);
 bad=structuredClone(ep);bad.beats[1].params.setup=bad.beats[0].params.setup;
 assert(nativeBeatErrors(bake(bad).beats[1]).length);
}
console.log('PASS three vertical Shorts; continuous state, zero footage refs, reusable cast/cars and invalid order rejected');
