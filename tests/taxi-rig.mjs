import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileNative,sampleNative} from '../core/native-actions.mjs';
import {boardingState,taxiPose} from '../engine/worlds/taxi-rig.mjs';
const p=JSON.parse(readFileSync(new URL('../samples/M2-Taxi.json',import.meta.url))).beats[0].params;
for(const model of ['taxi','van']){
 p.vehicle.model=model;
 const plan=compileNative(p);
 let held=0,miss=0,slide=0,prev=[];
 for(let f=0;f<581;f++){
  const u=f/581,s=sampleNative(plan,u),b=boardingState(plan,u,s);
  const a=s.actors.guest;
  if(b.board>=.97){
   if(a.position!=='passenger'){
    const rise=model==='van'?16:0;
    const pose=taxiPose(s.vehicleX,a,b,f/30,'courier',rise);
    assert.ok(Math.abs(pose.root+pose.rig.neck[0]*pose.z-(s.vehicleX-52))<.001);
    assert.ok(Math.abs(pose.ground+(pose.rig.neck[1]-68)*pose.z-(360-rise*.6))<.001);
   }
   continue;
  }
  const pose=taxiPose(s.vehicleX,a,b,f/30,'courier');
  if(b.reach===1){
   held++;
   miss=Math.max(miss,Math.hypot(pose.grip[0]-b.handle[0],pose.grip[1]-b.handle[1]));
  }
  if(a.approach>.12&&a.approach<.88)for(const i of [0,1]){
   const foot=pose.rig.legs[i][2].map((v,j)=>v*pose.z+(j?pose.ground:pose.root));
   if(prev[i]?.[1]===454&&foot[1]===454)slide=Math.max(slide,Math.abs(foot[0]-prev[i][0]));
   prev[i]=foot;
  }
 }
 console.log({model,held,miss,slide});
 assert.ok(held>30&&miss<.001&&slide<.001);
}
