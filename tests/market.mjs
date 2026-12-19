import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compileNative,sampleNative} from '../core/native-actions.mjs';
import {boardingState,taxiPose} from '../engine/worlds/taxi-rig.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const ep=normalizeEpisode(read('samples/M4-Market.json'),read('core/assets.json'));
assert.throws(()=>compileNative({...ep.beats[0].params,crowd:[{x:NaN,model:'mina',action:'walk'}]}));
for(const fps of [24,30,60]){
 ep.meta.fps=fps;
 const tl=bake(ep,{words:layout(ep.beats,{}).words});
 assert.deepEqual(validate(ep,tl).filter(v=>v.s==='FAIL'),[]);
 const [a,b,c,d]=tl.beats.map(b=>b.nativeSceneFrame.plan);
 assert.deepEqual(b.final,c.initial);assert.deepEqual(c.final,d.initial);
 assert.equal(c.initial.seat,'guest');assert.equal(c.initial.vehicleStatus,'parked');
 assert.equal(c.final.seat,null);assert.equal(d.final.actors.guest.position,'walked_away');
 assert.equal(d.crowd.length,4);assert.deepEqual(d.crowd,a.crowd);
 assert.throws(()=>compileNative(ep.beats[2].params,a));
 let grip=0,prev;
 for(const beat of tl.beats.slice(2)){
  const plan=beat.nativeSceneFrame.plan;
  for(let f=beat.f0;f<beat.f1;f++){
   const u=(f-beat.f0)/(beat.f1-beat.f0),s=sampleNative(plan,u);
   assert.equal(s.vehicleX,564);assert.equal(s.actors.driver.position,'driver');
   const step=boardingState(plan,u,s)||{reach:0,board:0,door:0,handle:[473,402]};
   const pose=taxiPose(s.vehicleX,s.actors.guest,step,f/fps,'courier');
   if(step.reach===1){assert.ok(Math.hypot(...pose.grip.map((v,i)=>v-step.handle[i]))<.001);grip++}
   if(plan===d){
    const feet=pose.rig.legs.map(chain=>chain[2].map((v,i)=>v*pose.z+(i?pose.ground:pose.root)));
    if(prev)for(let i=0;i<2;i++)if(feet[i][1]===454&&prev[i][1]===454)assert.ok(Math.abs(prev[i][0]-feet[i][0])<.001);
    prev=feet;
   }
  }
 }
 assert.ok(grip>10);
 console.log('PASS',fps,tl.frames,grip,'frames of contact, four bystanders, seated driver');
}
