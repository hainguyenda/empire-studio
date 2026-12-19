import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bake} from '../core/bake.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
import {layout} from '../core/voice.mjs';
import {sampleNative} from '../core/native-actions.mjs';
import {routeFrame} from '../engine/worlds/rain-route.mjs';
import {prepareScenes,renderPack} from '../engine/scenes/packs/lazy.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const ep=normalizeEpisode(read('samples/M3-Two-Shots.json'),read('core/assets.json'));
assert.equal(ep.beats.length,2);
assert.deepEqual(ep.beats[1].params.actions.map(x=>x.action),['cruise','arrive_at','hold']);
assert.equal(ep.beats[0].params.actions.filter(x=>x.action==='enter_vehicle').length,1);
await prepareScenes(ep.beats);
for(const fps of [24,30,60])for(const voice of [false,true]){
 ep.meta.fps=fps;
 // Two unmodified 48 kHz Flite test takes, length in samples.
 const takes=voice?Object.fromEntries(ep.beats.map((b,i)=>[b.id,{duration:[765840,399120][i]/48000}])):{};
 const tl=bake(ep,{words:layout(ep.beats,takes).words});
 const [a,b]=tl.beats,cut=b.f0,plan=b.nativeSceneFrame.plan;
 assert.deepEqual(a.nativeSceneFrame.plan.final,plan.initial);
 let last=-1,parked=0;
 function shot(f){
  const beat=f<cut?a:b,u=(f-beat.f0)/(beat.f1-beat.f0),nativeSceneFrame=beat.nativeSceneFrame;
  const cmds=[];
  const c=new Proxy({},{get:(_,k)=>(...args)=>{cmds.push([k,...args]);return {addColorStop(){}}},set:(_,k,v)=>{cmds.push([k,v]);return true}});
  renderPack(beat.scene,c,u,beat.params,{u,nativeSceneFrame,frame:f,fps});
  const data=JSON.stringify(cmds);
  for(const token of ['#ea3d49','#f1b882','#aa704e','TAXI','#cff4ff60','#f7b638'])assert.ok(data.includes(token),token);
  assert.ok(cmds.some(([k,x,y])=>k==='translate'&&x===512&&y===360));
  assert.ok(cmds.some(([k,x,y])=>k==='ellipse'&&x===601&&y===360));
  return data;
 }
 const left=shot(cut-1),right=shot(cut);
 for(let f=cut;f<tl.frames;f++){
  const u=(f-cut)/(b.f1-cut),s=sampleNative(plan,u),r=routeFrame(plan,u,s);
  assert.equal(s.seat,'guest');assert.equal(s.actors.driver.position,'driver');
  assert.ok(r.distance>=last); last=r.distance;
  if(s.vehicleStatus==='parked'){parked++;assert.deepEqual([r.speed,r.pitch,r.bounce,r.x],[0,0,0,564]);}
 }
 assert.ok(parked/fps>=1.5);
 shot(tl.frames-1);
 assert.equal(shot(cut-1),left);assert.equal(shot(cut),right);assert.equal(shot(cut-1),left);
 console.log({fps,voice,cut,frames:tl.frames,stopped:parked/fps});
}
