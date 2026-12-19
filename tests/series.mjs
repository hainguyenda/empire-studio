import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {compileNative,sampleNative} from '../core/native-actions.mjs';
import {validate} from '../core/validate.mjs';
import {makeShortProject,shortCandidates} from '../core/short-cuts.mjs';
import {controlPose} from '../engine/worlds/harbor.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const normalize=x=>normalizeEpisode(x,read('core/assets.json'));
const episode=f=>normalize(read('samples/'+f+'.json'));
function check(ep){
 const tl=bake(ep,{words:layout(ep.beats,{},{short:ep.meta.format==='short'}).words});
 assert.deepEqual(validate(ep,tl).filter(x=>x.s==='FAIL'),[]);
 console.log(ep.meta.episode_id,tl.frames,tl.frames/tl.fps);
 return tl;
}
for(const name of ['M6-Harbor','M7-Channel17']){
 const ep=episode(name),tl=check(ep);
 assert.ok(name.startsWith('M6')?Math.abs(tl.frames/30-180)<10:tl.frames/30>=360&&tl.frames/30<=480);
 const last=tl.beats.at(-1).nativeSceneFrame.plan.final.harbor;
 assert.ok(last.home&&last.bridge===0&&last.dawn===1);
 for(const chapter of ep.chapters){
  const part=bake(ep,{chapter:chapter.id});
  const original=tl.beats.filter(b=>b.chapter===chapter.id);
  assert.deepEqual(part.beats.map(b=>b.nativeSceneFrame),original.map(b=>b.nativeSceneFrame));
 }
 for(const [i,b] of tl.beats.entries()){
  const plan=b.nativeSceneFrame?.plan;if(!plan?.steps[0].station)continue;
  assert.deepEqual(plan.initial,tl.beats[i-1].nativeSceneFrame.plan.final);
  for(let f=b.f0;f<b.f1;f++){
   const h=sampleNative(plan,(f-b.f0)/(b.f1-b.f0)).harbor;
   if(h.van>286&&h.van<674)assert.equal(h.bridge,0);
   if(h.boat>440&&h.boat<520)assert.ok(h.bridge>=.95);
   if(h.press===1)assert.deepEqual(controlPose(h,f/30).arms[1][2],[450,359]);
  }
 }
 if(name.startsWith('M6'))continue;
 const middle=tl.beats.find(b=>b.nativeSceneFrame?.plan?.final.harbor?.van===482);
 const invalid=structuredClone(middle.params);Object.assign(invalid.actions[0],{control:'bridge',value:1});
 assert.throws(()=>compileNative(invalid,middle.nativeSceneFrame.plan));
 const cuts=shortCandidates(ep,tl);assert.equal(cuts.length,3);
 for(const [i,cut] of cuts.entries()){
  const {project}=makeShortProject(ep,cut,cut,tl);
  const short=check(normalize(project)),saved=check(episode('M8-S'+(i+1)));
  assert.equal(short.frames,saved.frames);
  assert.ok(short.frames<=60*short.fps);
  for(const [j,b] of short.beats.entries()){
   const orig=tl.beats[cut.a+j];
   assert.deepEqual(b.nativeSceneFrame,orig.nativeSceneFrame);
   assert.deepEqual(saved.beats[j].nativeSceneFrame,b.nativeSceneFrame);
   assert.deepEqual(b.survivalFrame,orig.survivalFrame);
  }
  if(i>0){
   const repeated=structuredClone(project);
   repeated.beats.forEach(b=>b.params.shot='wide');
   assert.ok(validate(repeated,bake(repeated)).some(r=>r.id==='Không lặp cảnh'&&r.s==='FAIL'));
   project.beats[0].params.routeHistory.shift();
   assert.ok(bake(project).beats[0].nativeSceneFrame.error);
  }
 }
}
