import {smooth} from './tools.mjs';
import {elbow} from './night-shift.mjs';

export const ink='#10152c',cream='#fff0bf';
export const blend=(a,b,t)=>a+(b-a)*t;
export const between=(a,b,t)=>a.map((v,i)=>blend(v,b[i],t));
export function curve(u,...keys){
 for(let i=1;i<keys.length;i++){
  const [start,a]=keys[i-1],[end,b]=keys[i];
  if(u<=end)return between(a,b,smooth((u-start)/(end-start)));
 }
 return keys.at(-1)[1];
}
// Targets are world-space anchors. Near straightness is allowed, stretching is not.
export function limb(a,b,side,length){
 const distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const end=distance>2*length?between(a,b,2*length/distance):b;
 return [a,elbow(...a,...end,side,length),end];
}
// The V11.1 actor's sockets are at (+/-14,-78), (+/-8,-38), head at (0,-119).
// The rotation is about the hips. The input neck is a direction target.
export function solveRig(pose){
 const {hip:[x,y],neck:[nx,ny],feet,hands,unit=2.2}=pose;
 const angle=Math.atan2(nx-x,y-ny);
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const point=(dx,dy)=>[x+unit*(dx*cos-dy*sin),y+unit*(dx*sin+dy*cos)];
 const arms=hands.map((h,i)=>limb(point(i?14:-14,-40),h,i?1:-1,unit*24));
 const legs=feet.map((f,i)=>limb([x+(i?8:-8)*unit,y],f,-1,unit*19));
 return {...pose,unit,angle,arms,legs,neck:point(0,-40),head:[x+unit*55*sin,y-unit*(40*cos+41)]};
}
