import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compileNative,sampleNative} from '../core/native-actions.mjs';
import {taxiPose} from '../engine/worlds/taxi-rig.mjs';
import {rescuePose,socket} from '../engine/worlds/market-rescue.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const ep=normalizeEpisode(read('samples/M5-Exit.json'),read('core/assets.json'));
for(const fps of [24,30,60]){
 ep.meta.fps=fps;
 const tl=bake(ep,{words:layout(ep.beats,{}).words});
 assert.deepEqual(validate(ep,tl).filter(v=>v.s==='FAIL'),[]);
 const [dark,light,exit]=tl.beats.slice(-3);
 const plan=light.nativeSceneFrame.plan;
 assert.throws(()=>compileNative(exit.params,dark.nativeSceneFrame.plan));
 assert.throws(()=>compileNative(light.params,{...plan,final:{...plan.initial,hasKey:false}}));
 assert.equal(light.survivalFrame.before.items.key17,1);
 assert.equal(light.survivalFrame.after.items.key17,0);
 assert.equal(exit.nativeSceneFrame.plan.final.safe,true);
 let hits=0;
 for(let f=light.f0;f<light.f1;f++){
  const u=(f-light.f0)/(light.f1-light.f0),s=sampleNative(plan,u);
  const pose=taxiPose(564,s.actors.guest,{board:0,door:0,reach:0,handle:[473,402]},f/fps,'courier');
  const r=rescuePose(pose,s);
  if(u>=light.survivalFrame.at){assert.deepEqual(r.grip,socket);hits++}
  else assert.ok((s.insert??0)<1);
 }
 assert.ok(hits>fps);
 console.log('PASS market rescue',fps,tl.frames,hits);
}
