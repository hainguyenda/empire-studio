import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bake,norm} from '../core/bake.mjs';
import {advanceBlocking} from '../core/blocking-timeline.mjs';
import {validate} from '../core/validate.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
assert.notEqual(norm('mở'),norm('mũ'));
assert.equal(norm('ĐỔ!'.normalize('NFD')),'đổ');
assert.equal(norm("It's 5%"),"it's5%");
const ep=normalizeEpisode(read('samples/key17.json'),read('core/assets.json'));
const tl=bake(ep);
console.log(validate(ep,tl).filter(g=>g.s==='FAIL'));
const [a,b]=tl.beats;
assert.equal(a.blockingFrame.before.owners.key,'visitor');
assert.equal(a.blockingFrame.after.owners.key,'hero');
assert.equal(b.blockingFrame.result,'unlocked');
for(const beat of tl.beats){
 const hits=beat.events.filter(e=>e.event==='key_click');
 assert.equal(hits.length,1);
 assert.equal(hits[0].f,beat.words.find(w=>norm(w.w)===beat.params.contactCue[0]).f0);
}
const words=['Tôi','nhận','nhận','mở'].map((word,i)=>({word,start:1+i,end:1.6+i}));
const test=structuredClone(ep);
test.beats[0].text='Tôi nhận nhận';test.beats[0].params.contactCue=['nhận',2];
test.beats[1].text='mở';
assert.equal(bake(test,{words}).beats[0].blockingFrame.contactFrame,90);
for(const [blocking,owner] of [['return_letter','hero'],['accept_letter','visitor']]){
 assert.equal(advanceBlocking({owners:{}},{params:{blocking,visitorName:'A',object:'letter'}}).after.owners.letter,owner);
}
for(const f of ['ep01','short_rabbits_demo'])assert.ok(bake(read('samples/'+f+'.json')).frames>0);
console.log(tl.frames,tl.beats.map(b=>[b.f0,b.blockingFrame.contactFrame,b.f1]));
import {timingsFromSrt} from '../core/voice-cues.mjs';
import {prepareScenes,renderPack} from '../engine/scenes/packs/lazy.mjs';
const src='1\n00:00:00,000 --> 00:00:01,000\nMở';
assert.throws(()=>timingsFromSrt(src,[{text:'Mũ'}],1));
assert.equal(timingsFromSrt(src,[{text:'Mở'.normalize('NFD')}],1).words.length,1);
assert.equal(validate(ep,tl).filter(g=>g.s==='FAIL').length,0);
assert.equal(advanceBlocking({owners:{}},b).result,null);
const bad=structuredClone(ep);
bad.beats[0].params.contactCue=['missing'];
assert.ok(bake(bad).beats[0].blockingFrame.missingCue);
await prepareScenes(tl.beats);
function draw(frame){
 const calls=[];
 const c=new Proxy({},{
  get:(_,k)=>(...args)=>{assert.ok(!args.some(x=>typeof x==='number'&&!Number.isFinite(x)));calls.push([k,...args]);return {addColorStop(){}}}
 });
 const beat=tl.beats.find(b=>b.f1>frame);
 const u=(frame-beat.f0)/(beat.f1-beat.f0);
 renderPack(beat.scene,c,u*4,beat.params,{u,frame,fps:tl.fps,blockingFrame:beat.blockingFrame});
 return calls;
}
const last=draw(240);
for(const f of [0,32,33,34,190,191,192])assert.ok(draw(f).length>50);
assert.deepEqual(draw(240),last);
assert.notDeepEqual(draw(180),last);
import {elbow} from '../engine/worlds/night-shift.mjs';
for(const dir of [1,-1]){
 const [x,y]=elbow(0,0,dir*130,10,dir);
 assert.ok(Math.abs(Math.hypot(x,y)-86)<1e-6);
 assert.ok(Math.abs(Math.hypot(x-dir*130,y-10)-86)<1e-6);
}
const contact=draw(33);
assert.ok(contact.some(a=>a[0]==='fillText'&&a[1]==='NIGHT   •   DEPOT'));
a.params.style='classic';
assert.ok(!draw(33).some(a=>a[1]==='NIGHT   •   DEPOT'));
delete a.params.style;
assert.deepEqual(draw(33),contact);
