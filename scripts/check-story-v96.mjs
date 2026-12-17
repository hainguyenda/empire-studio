import {buildSrt} from '../core/srt.mjs';
import {buildSurvivalChatPrompt} from '../core/gemini.mjs';
import {clockDisplay} from '../core/survival.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake} from '../core/bake.mjs';
import {reviewCut} from '../core/director.mjs';
import {validate} from '../core/validate.mjs';
import {shortCandidates,makeShortProject} from '../core/short-cuts.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../samples/'+name+'.json',import.meta.url),'utf8'));
for(const name of ['OutOfTime-V9-Visual','OutOfTime-V9.6-Long']){
  const e=read(name),t=bake(e);
  assert.deepEqual(validate(e,t).filter(g=>g.s!=='PASS'),[]);
  assert.deepEqual(reviewCut(e,t),[]);
}
const e=read('OutOfTime-V9.6-Long'), tl=bake(e);
assert.equal(e.beats.length,96);
assert.ok(tl.frames/tl.fps>=360&&tl.frames/tl.fps<=480);
assert.deepEqual([...new Set(e.beats.map(b=>b.speaker))].length,3);
assert.ok(e.beats.filter(b=>b.params?.dressing).length>=40);
for(const ep of [e,read('OutOfTime-V9-Visual')]){
 const b=bake(ep).beats.find(b=>b.params?.blocking==='show_timer'), timer=b.survivalFrame;
 assert.equal(timer.at,0); // speech describes a value already reached before the shot
 assert.notEqual(clockDisplay(timer,-.001),'06:00');
 assert.equal(clockDisplay(timer,timer.at),'06:00');
 const scenes=bake(ep).beats, reset=scenes.find(b=>['flip_clock','reset_clock'].includes(b.params?.blocking));
 const c=reset.survivalFrame;
 assert.equal(clockDisplay(c,c.at-.001),'00:00');
 assert.equal(clockDisplay(c,c.at),'30:00');
 if(reset.params.blocking==='reset_clock'){
   const turn=scenes[scenes.indexOf(reset)+1];
   assert.equal(turn.params.blocking,'turn_clock_down');
   assert.equal(turn.text,e.beats[79].text);
   assert.equal(clockDisplay(turn.survivalFrame,0),'30:00');
   assert.equal(clockDisplay(turn.survivalFrame,.95),'30:00');
 }
}
const cuts=shortCandidates(e,tl).slice(0,3);
assert.deepEqual(cuts.map(c=>[c.a+1,c.b+1]),[[1,6],[33,41],[64,72]]);
const prompt=buildSurvivalChatPrompt('Tỉnh dậy thành người gác ga',6);
for(const key of ['Tỉnh dậy thành người gác ga','90–110','narrativeEvent','contactCue','short_layout','25 giây','world_coast_shop'])assert.ok(prompt.includes(key),key);
assert.ok(!prompt.includes('throne_hall'));
for(const lang of ['en','vi']){
 const timed={fps:30,frames:30,beats:[{f0:0,text_vi:'Tỉnh dậy.',words:[{w:'Awake.',f0:0,f1:29}]}]};
 assert.match(buildSrt(timed,lang),/00:00:00,000 --> 00:00:00,960/);
}
const before=JSON.stringify(e);
for(const c of cuts){
 const {project,estimated}=makeShortProject(e,c,{hook:c.hook,payoff:c.payoff},tl);
 assert.equal(project.meta.format,'short');
 assert.equal(project.meta.short_layout,'adaptive');
 assert.ok(estimated<60);
 assert.deepEqual(project.beats.map(b=>b.text),e.beats.slice(c.a,c.b+1).map(b=>b.text));
}
assert.equal(JSON.stringify(e),before);
console.log('PASS • 96 bilingual beats, 3 free voices, 3 adaptive story cuts, 6–8 minute timing and no preflight findings');
