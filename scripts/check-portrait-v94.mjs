import assert from 'node:assert/strict';
import {bake} from '../core/bake.mjs';
import {shortCandidatesReport, manualShortCandidate, makeShortProject} from '../core/short-cuts.mjs';
import {LW, LH, SW, SHORT_SAFE, shortLayoutMode, shortViewport, shortSampleFrames, makeShort} from '../engine/short.mjs';

import {portraitCardLines} from '../engine/worlds/blocking-sets.mjs';

const box=(role,x,y,w=100,h=90)=>({role,x,y,w,h});
const includes=(viewport,b)=>b.x>=viewport.x-.01&&b.y>=viewport.y-.01&&b.x+b.w<=viewport.x+viewport.w+.01&&b.y+b.h<=viewport.y+viewport.h+.01;
const all=(viewport,list)=>list.every(b=>includes(viewport,b));
const whole={x:0,y:0,w:LW,h:LH};
const solo=[box('hero_face',304,160),box('hero_hand',404,427),box('prop',424,428,150,130)];
const moving=[...solo,box('hero_hand',684,501),box('prop',630,421,150,130)];
const duet=[...moving,box('npc_face',790,245),box('contact',651,540,120,60)];
const wide=[...duet,box('landmark',1540,230)];
const far=[...duet,box('npc_face',1640,245)];
assert.equal(shortLayoutMode({format:'short'},{}),'legacy','old projects remain untouched');
assert.equal(shortLayoutMode({short_layout:'adaptive'},{short_layout:'fit'}),'fit','per-beat fit override');
assert.equal(shortLayoutMode({short_layout:'adaptive'},{short_layout:'legacy'}),'legacy','per-beat original layout');
assert.equal(shortLayoutMode({short_layout:'adaptive'},{short_layout:'unsupported-mode'}),'adaptive','safe generated fallback');
assert.deepEqual(shortViewport([]),whole);
assert.deepEqual(shortViewport([box('npc_face',NaN,0)]),whole);
for(const list of [solo,moving,duet]) {
 const view=shortViewport(list);
 assert.ok(view.w<LW&&all(view,list),'full visible bounds are kept while cropping');
 assert.ok(Math.abs(view.w/view.h-SW/SHORT_SAFE.pictureH)<1e-8,'no stretch in portrait');
 assert.deepEqual(shortViewport(list.slice().reverse()),view,'independent of face/hand collector order');
}
assert.deepEqual(shortViewport(wide),whole,'essential landmark keeps geography');
assert.deepEqual(shortViewport(duet,{shot:'wide'}),whole,'explicit widescreen ');
assert.deepEqual(shortViewport(far),whole,'do not lose an NPC when its face cannot fit');
// The explicit framed override is conservative even on a wide landscape shot:
// it can't discard a face, important object, or a registered location cue.
const set=[...solo,box('landmark',685,280,100,88)];
const framed=shortViewport(set,{shot:'wide',short_focus:'framed'});
assert.ok(framed.w<LW&&all(framed,set),'framed portrait includes the face, hand, prop and landmark');
assert.deepEqual(shortViewport(wide,{shot:'wide',short_focus:'framed'}),whole,'geography wins if all cues cannot fit');
assert.deepEqual(shortViewport(set,{shot:'wide',short_focus:'framed',short_layout:'fit'}),whole,'explicit fit still wins');
const length=s=>s.length*10;
assert.deepEqual(portraitCardLines('  CLEAR THE BLOCK   BEFORE THE SIREN ',length,175),['CLEAR THE BLOCK','BEFORE THE SIREN']);
assert.deepEqual(portraitCardLines('06:00',length,100),['06:00']);
assert.equal(portraitCardLines('SIGNATURE WITHOUT MUFFLED TINY TEXT',length,125).join(' '),'SIGNATURE WITHOUT MUFFLED TINY TEXT');
const detail=shortViewport(far,{short_focus:'contact'});
assert.ok(detail.w<LW&&all(detail,far.filter(b=>['hero_hand','prop','contact'].includes(b.role))),'detail can omit both faces but not hands/contact/prop');
assert.deepEqual(shortViewport(duet,{},far),whole,'guard unsampled movement');
assert.equal(shortSampleFrames({f0:1,f1:80,events:[{f:23},{f:36,missing:true},{f:900}]},80).includes(23),true);

const events=[
 {kind:'setup',arc:'reveal-a'}, null, {kind:'decision',before:'wait',after:'enter',arc:'reveal-a'}, null, null, {kind:'time',before:40,after:6,phase:'payoff',arc:'reveal-a'},
 null, null, {kind:'arrival',arc:'reveal-b'}, {kind:'transfer',before:'hero has pass',after:'helper accepts pass',arc:'reveal-b'}, null, null, {kind:'warning',before:'blocked',after:'door alarm',arc:'reveal-b'}, {kind:'warning',before:'unknown',after:'room will flood',phase:'payoff',arc:'reveal-b'},
 null, null, {kind:'time',before:8,after:3,arc:'reveal-c'}, {kind:'decision',before:'wait outside',after:'help others',arc:'reveal-c'}, {kind:'evacuation',before:'crowded',after:'vacant',arc:'reveal-c'}, null, null, {kind:'outcome',before:'crew stranded',after:'crew escapes',arc:'reveal-c'}
];
const demo={
 meta:{title:'Episode',episode_id:'episode',fps:30,short_layout:'adaptive'},
 chapters:[{id:'ch01'}],
 beats:events.map((ev,i)=>({id:'x'+i,chapter:'ch01',scene:'world_coast_shop',text:'This is a short sentence.',anchors:[],characters:[],...(ev?{narrativeEvent:ev}:{})}))
};
const expected=[[1,6],[9,14],[17,22]];
const lines=cuts=>cuts.map(c=>[c.a+1,c.b+1]);
const {cuts,message}=shortCandidatesReport(demo,bake(demo));
assert.deepEqual(lines(cuts),expected,'discover natural outcomes instead of thirds');
assert.equal(message,'');
const frozen=JSON.stringify(demo);
for(const cut of cuts){
 const {project}=makeShortProject(demo,cut,cut,bake(demo));
 assert.equal(project.meta.short_layout,'adaptive');
 assert.equal(project.beats.length,6);
}
assert.equal(JSON.stringify(demo),frozen,'creating short never alters Long');
const noArc=structuredClone(demo);
for(const b of noArc.beats)delete b.narrativeEvent;
assert.match(shortCandidatesReport(noArc,bake(noArc)).message,/Chưa đủ đoạn/);
assert.deepEqual(shortCandidatesReport(noArc,bake(noArc)).cuts,[],'no bogus evenly spaced windows');
noArc.beats[1].narrativeEvent={kind:'setup'};
noArc.beats[4].narrativeEvent={kind:'decision',before:'no',after:'yes'};
noArc.beats[5].narrativeEvent={kind:'outcome',before:'still outside',after:'  Still Outside  '};
assert.deepEqual(shortCandidatesReport(noArc,bake(noArc)).cuts,[],'fake state change cannot make a payoff');
demo.meta.shortCuts=[{from:2,to:7,title:'Author pick',hook:'Open',payoff:'Close'}];
const author=shortCandidatesReport(demo,bake(demo)).cuts;
assert.deepEqual(lines(author),[[2,7],[9,14],[17,22]],'author first; overlapping automatic cut omitted');
assert.equal(author[0].marked,true);
assert.ok(manualShortCandidate(demo,bake(demo),3,8));
assert.equal(manualShortCandidate(demo,bake(demo),3,20),null);

// The active timeline may be filtered to chapter 2; copy starting values by
// source ID, not by the numeric position in the current preview.
const twoChapters=structuredClone(demo);
twoChapters.chapters.push({id:'ch02'});
for(const beat of twoChapters.beats.slice(8))beat.chapter='ch02';
twoChapters.meta.survival={stats:{time:{start:30,max:30}},items:{letter:1}};
const filtered=bake(twoChapters,{chapter:'ch02'});
const filteredFirst=filtered.beats[0];
filteredFirst.survivalFrame.before.stats.time=6;
filteredFirst.blockingFrame={before:{owners:{letter:'visitor'}}};
const second=manualShortCandidate(twoChapters,filtered,9,14);
const carried=makeShortProject(twoChapters,second,second,filtered).project;
assert.equal(carried.meta.survival.stats.time.start,6);
assert.equal(carried.meta.blockingInitial.owners.letter,'visitor');

// A simulated renderer provides actual bounds; check same geometry and samplings
// when opening directly on a frame, playing sequentially or exporting out of order.
const origDocument = globalThis.document;
const fakeCtx = () => new Proxy({lastDraw:null,setTransform(){},createLinearGradient(){return{addColorStop(){}}},drawImage(...p){this.lastDraw=p.slice(1)}},{
 get(o,k){return typeof o[k]!=='undefined'?o[k]:()=>{};}
});
globalThis.document={createElement:()=>({getContext:()=>fakeCtx()})};
try{
 const tl={meta:{format:'short',short_layout:'adaptive'},fps:30,frames:92,short_end_f:90,beats:[{f0:0,f1:90}]};
 const p={beatAt:()=>0};
 const render=()=>makeShort(f=>{
  assert.ok(globalThis.EMPIRE_SHORT_NATIVE_HUD,'skip only duplicate landscape HUD');
  const shift=60*Math.sin(f/90*Math.PI);
  globalThis.EMPIRE_FOCUS_BOUNDS.push(...solo.map(b=>({...b,x:b.x+shift})));
 });
 const ctx=fakeCtx(), seq=render(), seek=render(), exportRun=render();
 const result=(fn,f)=>{fn(ctx,f,p,tl);return ctx.lastDraw;};
 result(seq,0);
 const reference=result(seq,52);
 result(seek,20);
 assert.deepEqual(result(seek,52),reference);
 assert.deepEqual(result(exportRun,52),reference);
 assert.deepEqual(result(exportRun,7),reference,'stable while poses are covered');
 assert.equal(globalThis.EMPIRE_FOCUS_BOUNDS,undefined);
 assert.equal(globalThis.EMPIRE_SHORT_NATIVE_HUD,undefined);
}finally{globalThis.document=origDocument;}
console.log('PASS • automatic Shorts require real outcomes • author wins • reversible fit/contact crop • no clipping/distortion • stable seek/export geometry');
