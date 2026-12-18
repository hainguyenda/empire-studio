import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileNative,sampleNative,nativeBeatErrors} from '../core/native-actions.mjs';
import {bake} from '../core/bake.mjs';
import {validate} from '../core/validate.mjs';
import {normalizeEpisode} from '../core/gemini.mjs';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const assets=json('../core/assets.json');
for(const f of ['native-taxi','native-van']){
 const ep=normalizeEpisode(json('../samples/'+f+'.json'),assets),[beat]=ep.beats;
 const plan=compileNative(beat.params), frozen=JSON.stringify(plan);
 const at=x=>sampleNative(plan,x/plan.total);
 assert.equal(at(0).actors.guest.position,'curb');
 assert(at(1).actors.guest.running);
 assert.equal(at(2).actors.guest.position,'door');
 assert(at(3.2).door>.95);
 assert(at(4).actors.guest.board>.3);
 assert.equal(at(6).door,0);
 assert.equal(at(6).actors.guest.position,'passenger');
 assert(at(7).vehicleX>at(6).vehicleX);
 assert.equal(at(9).vehicleX,1170);
 assert.deepEqual(at(3.2),at(3.2));
 assert.equal(JSON.stringify(plan),frozen);
 assert.equal(validate(ep,bake(ep)).filter(x=>x.s==='FAIL').length,0);
 for(const modify of [p=>p.actions.reverse(),p=>p.actions[1].seat='driver',p=>p.actions[0].target='missing',p=>p.actions[2].actor='guest',p=>p.actors.driver.model='missing']){
  const bad=structuredClone(ep);modify(bad.beats[0].params);assert(nativeBeatErrors(bad.beats[0]).length);
  assert.equal(validate(bad,bake(bad)).find(x=>x.id==='Tương tác bằng JSON').s,'FAIL');
 }
}
console.log('PASS native actions: two casts and vehicles, frame-independent state, wrong inputs fail');
const ep=normalizeEpisode(json('../samples/native-continuity.json'),assets);
const tl=bake(ep);
const [a,b,c]=tl.beats.map(x=>x.nativeSceneFrame.plan);
assert.deepEqual(a.final,b.initial);
assert.deepEqual(b.final,c.initial);
assert.equal(a.final.actors.guest.position,'door');
assert.equal(c.initial.actors.guest.position,'passenger');
assert.equal(c.initial.seat,'guest');
assert.equal(c.initial.vehicleX,a.initial.vehicleX);
assert.equal(c.initial.actors.driver.model,a.initial.actors.driver.model);
assert.equal(sampleNative(c,0).door,0);
assert.deepEqual(sampleNative(a,1),sampleNative(b,0));
assert.deepEqual(sampleNative(b,1),sampleNative(c,0));
assert.equal(sampleNative(c,.2).vehicleX,c.initial.vehicleX);
assert(sampleNative(c,.6).vehicleX>c.initial.vehicleX);
assert.deepEqual(bake(ep,{chapter:'ch02'}).beats[0].nativeSceneFrame.plan.initial,c.initial);
assert(bake(ep,{chapter:'ch02'}).beats.length===1);
assert(!validate(ep,tl).some(x=>x.s==='FAIL'));
for(const broken of [
 p=>{p.beats[1].params.sequence='another_ride'},
 p=>{p.beats[1].params.location='market_square'},
 p=>{p.beats[1].footage={bad:true}},
 p=>{p.beats[0].scene='world_coast_street'},
 p=>{p.beats.splice(1,1)},
]){
 const bad=structuredClone(ep);broken(bad);
 const baked=bake(bad),last=baked.beats.at(-1);
 assert(last.nativeSceneFrame.error&&nativeBeatErrors(last).length);
 assert.equal(validate(bad,baked).find(x=>x.id==='Tương tác bằng JSON').s,'FAIL');
}
assert.equal(json('../samples/native-continuity.json').beats[1].params.actors,undefined);
console.log('PASS native continuity: matching boundaries, chapter-only carry, invalid chains do not reset');
const trip=normalizeEpisode(json('../samples/native-arrival.json'),assets);
const tripLine=bake(trip);
const [board,leave,arrive,getOut]=tripLine.beats.map(b=>b.nativeSceneFrame.plan);
assert.equal(board.final.seat,'guest');
assert.equal(leave.final.location,'city_block');
assert.equal(leave.final.vehicleStatus,'in_transit');
assert(leave.final.vehicleX>960);
assert.equal(arrive.initial.location,'market_square');
assert.equal(arrive.initial.vehicleStatus,'arriving');
assert(arrive.initial.vehicleX<0);
assert.deepEqual(leave.final.actors,arrive.initial.actors);
assert.equal(leave.final.seat,arrive.initial.seat);
assert.equal(leave.vehicle,arrive.vehicle);
assert.equal(leave.vehicleId,arrive.vehicleId);
assert(sampleNative(arrive,.25).vehicleX>arrive.initial.vehicleX);
assert.equal(sampleNative(arrive,.82).vehicleStatus,'parked');
assert.equal(getOut.initial.actors.guest.position,'passenger');
assert.deepEqual(sampleNative(arrive,1),sampleNative(getOut,0));
const exiting=sampleNative(getOut,.26);
assert(exiting.door>.95);
assert(exiting.actors.guest.board>0&&exiting.actors.guest.board<1);
assert.equal(sampleNative(getOut,.7).seat,null);
assert(sampleNative(getOut,.7).actors.guest.walkProgress>0);
assert.equal(getOut.final.actors.guest.position,'walked_away');
assert.equal(getOut.final.actors.driver.position,'driver');
assert.equal(getOut.final.vehicleX,arrive.final.vehicleX);
assert.equal(getOut.final.seat,null);
assert.deepEqual(bake(trip,{chapter:'ch02'}).beats[0].nativeSceneFrame.plan.initial,arrive.initial);
assert(!validate(trip,tripLine).some(x=>x.s==='FAIL'));
const invalidTrip=[
 [p=>p.beats.splice(1,1),1],
 [p=>p.beats[2].params.actions[0].location='city_block',2],
 [p=>p.beats[2].params.actions[0].location='missing',2],
 [p=>p.beats[2].params.actions[0].actor='guest',2],
 [p=>p.beats[2].params.actions.reverse(),2],
 [p=>p.beats[3].params.actions[0].actor='driver',3],
 [p=>p.beats[3].params.actions.reverse(),3],
 [p=>p.beats[3].params.camera='door_detail',3],
 [p=>{p.beats[2].params.actions=[{actor:'guest',action:'exit_vehicle',target:'ride'}]},2]
];
for(const [mutate,index] of invalidTrip){
 const bad=structuredClone(trip);mutate(bad);
 const tl=bake(bad);
 assert(nativeBeatErrors(tl.beats[index]).length);
 assert.equal(validate(bad,tl).find(x=>x.id==='Tương tác bằng JSON').s,'FAIL');
}
console.log('PASS two locations, same occupied car on arrival, stop before exit and empty seat after walk');
const film=normalizeEpisode(json('../samples/key-17-native.json'),assets), filmLine=bake(film);
assert.equal(filmLine.beats.length,17);
assert(filmLine.frames/filmLine.fps>=120);
const shots=filmLine.beats.map(b=>b.nativeSceneFrame.plan);
const shop=(i,k)=>shots[i].final.shop[k];
assert.equal(shots[0].initial.actors.guest.position,'asleep');
assert.equal(shots[0].final.actors.guest.position,'curb');
assert.equal(shop(1,'key'),'hand');
assert.equal(shop(8,'locked'),true);
assert.equal(shop(10,'locked'),false);
assert(sampleNative(shots[11],.48).shop.shutter>0&&sampleNative(shots[11],.48).shop.shutter<1);
assert.equal(shots[12].final.actors.guest.position,'inside');
assert.equal(shots[13].initial.shop.lit,false);
assert.equal(shop(13,'lit'),true);
assert.equal(shop(14,'read'),true);
assert.equal(shop(15,'open'),true);
assert.equal(shop(16,'open'),true);
assert.equal(filmLine.beats.some(b=>b.footage!=null),false);
assert.deepEqual(bake(film,{chapter:'ch03'}).beats[0].nativeSceneFrame.plan.initial,shots[12].initial);
assert(!validate(film,filmLine).some(x=>x.s==='FAIL'));
for(const [index,change] of [[10,b=>b.params.actions[0].actor='driver'],[11,b=>b.params.actions[0].action='switch_light'],[13,b=>b.params.actions[0].action='read_note'],[15,b=>b.params.actions[0].action='run_to']]){
 const bogus=structuredClone(film);change(bogus.beats[index]);assert(nativeBeatErrors(bake(bogus).beats[index]).length);
}
console.log('PASS full native film: key stays with lead, lock then shutter, entry then lamp, changes remembered across 3 chapters');
