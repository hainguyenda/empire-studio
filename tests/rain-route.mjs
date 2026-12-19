import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {bake} from '../core/bake.mjs';
import {layout} from '../core/voice.mjs';
import {validate} from '../core/validate.mjs';
import {routeSound} from '../core/route-audio.mjs';
import {compileNative,sampleNative} from '../core/native-actions.mjs';
import {routeFrame} from '../engine/worlds/rain-route.mjs';
import {prepareScenes,renderPack} from '../engine/scenes/packs/lazy.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const ep=normalizeEpisode(read('samples/M3-Rain.json'),read('core/assets.json'));
await prepareScenes(ep.beats);
for(const fps of [24,30,60]){
 ep.meta.fps=fps;
 const tl=bake(ep,{words:layout(ep.beats,{}).words});
 assert.deepEqual(validate(ep,tl).filter(v=>v.s==='FAIL'),[]);
 const plans=tl.beats.map(b=>b.nativeSceneFrame.plan);
 assert.throws(()=>compileNative(ep.beats[1].params));
 assert.throws(()=>compileNative(ep.beats[1].params,plans.at(-1)));
 let last=-1;
 for(const [i,plan] of plans.entries()){
  const b=tl.beats[i];
  for(let f=b.f0;f<b.f1;f++){
   const u=(f-b.f0)/(b.f1-b.f0),s=sampleNative(plan,u),r=routeFrame(plan,u,s);
   if(i||s.seat){
    assert.equal(s.seat,'guest');assert.equal(s.actors.driver.position,'driver');
    assert.equal(s.actors.guest.position,'passenger');
    assert.ok(r.distance>=last);last=r.distance;
   }
   if(i===3&&u>=.8)assert.deepEqual([r.x,r.pitch,r.bounce,r.speed],[564,0,0,0]);
  }
 }
 function view(i,u){
  const cmds=[];
  const c=new Proxy({},{get:(_,k)=>(...a)=>{cmds.push([k,...a]);return {addColorStop(){}}}});
  const b=tl.beats[i];
  renderPack(b.scene,c,u*4,b.params,{u,frame:b.f0,fps,nativeSceneFrame:b.nativeSceneFrame});
  assert.equal(cmds.filter(([k,x,y,w,h])=>k==='roundRect'&&x===-9&&y===-4&&w===19&&h===8).length,1);
  assert.ok(cmds.some(([k,x,y])=>k==='translate'&&x===(i===3?512:428)&&y===360));
  return JSON.stringify(cmds);
 }
 const first=view(2,.2);view(3,.93);view(1,.4);assert.equal(first,view(2,.2));
 const sound=routeSound(tl);
 assert.equal(sound.length,tl.frames*48000/fps);
 assert.ok(sound.some(v=>Math.abs(v)>.08)&&sound.every(v=>Math.abs(v)<1));
 console.log('PASS',fps,tl.frames,'rear seat, braking, distance, seek and audio');
}
