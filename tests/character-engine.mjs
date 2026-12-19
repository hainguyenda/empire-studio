import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
import {prepareScenes,renderPack} from '../engine/scenes/packs/lazy.mjs';
import {shiftPose} from '../engine/worlds/shift-actions.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const near=(a,b)=>assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6,JSON.stringify([a,b]));
for(const sample of ['M1-Night-Shift','M1-Garage']){
 const ep=normalizeEpisode(read('samples/'+sample+'.json'),read('core/assets.json'));
 await prepareScenes(ep.beats);
 for(const fps of [24,30,60]){
  ep.meta.fps=fps;
  const tl=bake(ep,{words:layout(ep.beats,{}).words});
  assert.deepEqual(validate(ep,tl).filter(v=>v.s==='FAIL'),[]);
  const [wake,wear,pick]=tl.beats;
  const item=sample.endsWith('Garage')?'pass':'key';
  assert.equal(wear.blockingFrame.after.owners.jacket,'hero');
  assert.equal(pick.blockingFrame.before.owners.jacket,'hero');
  assert.equal(pick.blockingFrame.after.owners[item],'hero');
  const views=new Set();
  function pose(b,f){
   return shiftPose(b.params,(f-b.f0)/(b.f1-b.f0),b.blockingFrame.at,f/fps);
  }
  for(const b of tl.beats){
   const hit=b.blockingFrame.contactFrame;
   if(b!==wake)assert.equal(hit,b.words.find(w=>w.w.replace(/\W/g,'')===b.params.contactCue[0]).f0);
   let prev;
   for(let f=b.f0;f<b.f1;f++){
    const r=pose(b,f);
    views.add(r.yaw>2.5?'back':r.yaw<.1?'front':'side');
    near(r.legs[0][2],[414,445]);near(r.legs[1][2],[485,445]);
    for(const [i,chain] of [...r.arms,...r.legs].entries()){
     near(chain[2],[...r.hands,...r.feet][i]);
     for(let j=1;j<3;j++)assert.ok(Math.abs(Math.hypot(chain[j][0]-chain[j-1][0],chain[j][1]-chain[j-1][1])-(i<2?52.8:41.8))<1e-5);
    }
    if(b===wear){
     if(f<hit)near(r.jacket,[569,217]);
     else if(r.loose>0)near(r.grip,r.jacket);
     if(r.thread===1&&r.drape>0)assert.ok(r.arms[0][2][0]<r.neck[0]);
    }
    if(b===pick){
     assert.equal(r.itemHeld,f>=hit);
     near(r.item,f>=hit?r.grip:[628,299]);
     if(f===hit)near(r.grip,[628,299]);
    }
    if(prev)assert.ok(Math.hypot(prev[0]-r.grip[0],prev[1]-r.grip[1])<16);
    prev=r.grip;
   }
  }
  assert.equal(views.size,3);
  function paint(f){
   const b=tl.beats.find(b=>b.f1>f),u=(f-b.f0)/(b.f1-b.f0),calls=[];
   const c=new Proxy({},{set:(_,k,v)=>{calls.push([k,v]);return true},get:(_,k)=>(...args)=>{assert.ok(!args.some(v=>typeof v==='number'&&!Number.isFinite(v)));calls.push([k,...args]);return {addColorStop(){}}}});
   renderPack(b.scene,c,u*4,b.params,{u,frame:f,fps,blockingFrame:b.blockingFrame});
   assert.ok(calls.length>100);
   return JSON.stringify(calls);
  }
  const end=paint(tl.frames-1);paint(0);paint(wear.blockingFrame.contactFrame);
  assert.equal(paint(tl.frames-1),end);
  assert.ok(end.includes(item==='pass'?'A2':'#ffd675'));
  console.log('PASS',sample,fps,tl.frames,wear.blockingFrame.contactFrame,pick.blockingFrame.contactFrame);
 }
 const invalid=structuredClone(ep);invalid.beats[2].params.contactCue=['absent'];
 assert.ok(validate(invalid,bake(invalid)).some(v=>v.s==='FAIL'));
}
