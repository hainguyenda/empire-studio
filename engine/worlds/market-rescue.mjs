import {smooth,ink} from './tools.mjs';
import {between,solveRig} from './character-rig.mjs';
export const socket=[344,411];
export function rescuePose(pose,state){
 const {root,ground,z,rig}=pose;
 const target=[(socket[0]-root)/z,(socket[1]-ground)/z];
 const reach=state.insert??(state.lit?1:0);
 const left=between(rig.hands[0],target,reach);
 const joint=solveRig({...rig,hands:[left,rig.hands[1]]});
 const grip=joint.arms[0][2].map((v,i)=>v*z+(i?ground:root));
 return {...pose,rig:joint,grip};
}
export function panel(g,s,pose){
 const {rect,oval,line,txt}=g;
 const [x,y]=socket;
 rect(x-6,y-32,12,76,ink);
 rect(x-14,y-34,28,50,'#475779',3,ink,2);
 rect(x-11,y-30,22,14,'#ffdd9d',2);txt('17',x,y-23,11,ink);
 oval(x,y,7,7,ink,'#f9d367',2);
 const lit=s.lit||s.turn>=.83;
 if(lit){
  g.poly('#69fbe044',x-9,y-34,x+8,y-34,578,307,454,307);
  for(let j=0;j<3;j++)g.line('#80ffe7',4,427+j*28,317,438+j*28,326,427+j*28,335);
  g.rect(498,310,76,32,'#07413d',5,'#63ffdb',2);txt('EXIT',536,326,17,'#afffe5');
 }
 oval(x,y-37,7,6,lit?'#7affde':'#ff5050',ink,2);
 if(!pose||(!s.insert&&!s.lit))return;
 const [a,b]=pose.grip;
 g.at(a,b,1,Math.PI*.5*smooth(((s.lit?1:s.turn||0)-.56)/.28),()=>{
  line(ink,7,-9,0,7,0);line('#ffcf54',4,-9,0,7,0);
  oval(0,0,5,5,'#ffcf54',ink,1);oval(0,0,2,2,ink);
  oval(5,2,4,4,'#fff9ed',ink,1);
 });
}
export function flood(g,s,t){
 if(!s.blackout&&!s.failure)return;
 const level=s.failure??1,y=539-89*level;
 g.rect(0,y,960,540-y,g.grad(y,540,'#1c81a2ca','#0b2e5e'));
 for(let i=0;i<54;i++){
  const x=(i*163+t*67)%960,h=y+(i*73%74)+Math.sin(i+4*t)*2;
  g.line('#84eeffbb',1.5,x,h,x+15,h-2,x+30,h);
 }
}
