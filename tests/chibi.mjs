import assert from 'node:assert/strict';
import {tools} from '../engine/worlds/tools.mjs';
import {shiftPose} from '../engine/worlds/shift-actions.mjs';
import {drawBody,palettes} from '../engine/worlds/chibi-skin.mjs';
import {outside,seated,taxiPose} from '../engine/worlds/taxi-rig.mjs';

// Check the actual drawing commands in actor-local coordinates, before camera scale.
function record(draw){
 const calls=[];
 const c=new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args])});
 draw(tools(c));
 return calls;
}
function original(calls,panic=false){
 const ellipses=calls.filter(c=>c[0]==='ellipse');
 assert.equal(ellipses.filter(([,x,y,a,b])=>x===0&&y===0&&a===42&&b===40).length,1);
 assert.equal(ellipses.filter(([,x,y,a,b])=>a===3.5&&b===5).length,2);
 assert.equal(ellipses.filter(([,x,y,a,b])=>a===12&&b===13).length,panic?2:0);
 for(const expected of [['lineTo',-52,-38],['lineTo',5,-51],['roundRect',-9,-4,19,8,2]])
  assert.ok(calls.some(c=>JSON.stringify(c)===JSON.stringify(expected)));
}
for(const u of [.33,1]){
 const r=shiftPose({blocking:'wake_bench'},u,.4,1);
 original(record(g=>drawBody(g,r,palettes.courier)),u===.33);
 if(u===1)assert.ok(Math.abs((r.hip[1]-r.head[1])/r.unit-81)<1e-6);
}
const taxi=taxiPose(564,{position:'curb',approach:.5},{reach:0,board:0,door:0,handle:[473,402]},1,'courier');
original(record(g=>outside(g,taxi)));
original(record(g=>seated(g,512,360,'courier')));
console.log('PASS V11.1 face, eyes, hair and bandage in M1 and both M2 layers');
