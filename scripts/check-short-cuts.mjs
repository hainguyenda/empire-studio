import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake} from '../core/bake.mjs';
import {shortCandidates,makeShortProject} from '../core/short-cuts.mjs';
const ep=JSON.parse(readFileSync(new URL('../samples/Shorts-V8.9.json',import.meta.url)));
const before=JSON.stringify(ep), tl=bake(ep);
const cuts=shortCandidates(ep,tl);
assert.equal(cuts.length,3);
assert.deepEqual(cuts.map(c=>[c.a+1,c.b+1]),[[1,5],[6,10],[11,15]]);
const projects=cuts.map(c=>makeShortProject(ep,c,c,tl));
for(const [i,q] of projects.entries()){
 assert.equal(q.project.meta.format,'short');assert.equal(q.project.beats.length,5);assert.ok(q.estimated<60);
 assert.equal(q.project.meta.hook_text,cuts[i].hook);assert.equal(q.project.meta.end_text,cuts[i].payoff);
 assert.deepEqual(q.originalIds,ep.beats.slice(i*5,i*5+5).map(b=>b.id));
}
assert.equal(new Set(projects.map(q=>q.project.meta.short_id)).size,3);
assert.equal(JSON.stringify(ep),before);
assert.throws(()=>makeShortProject(ep,cuts[0],{hook:'hi',payoff:''},tl),/câu chốt/);
console.log('PASS • three distinct vertical projects • custom hooks and endings • Long unchanged');
