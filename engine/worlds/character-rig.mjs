import {smooth} from './tools.mjs';
import {elbow} from './night-shift.mjs';

export const ink='#10152c',cream='#fff0bf';
export const palettes={
 courier:{cloth:'#e54130',trim:'#ff9158',hair:'#232039',shine:'#57456e',skin:'#f7aa71',shade:'#b65d46',tee:'#32445b'},
 pilot:{cloth:'#058c96',trim:'#79efe1',hair:'#532439',shine:'#c65554',skin:'#be7353',shade:'#863d3d',tee:'#483954'}
};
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
export function solveRig(pose){
 const {hip:[x,y],neck:[nx,ny],feet,hands,yaw}=pose;
 const span=37-16*Math.sin(yaw);
 const arms=hands.map((h,i)=>limb([nx+(i?span:-span),ny+9],h,i?1:-1,78));
 const legs=feet.map((f,i)=>limb([x+(i?21:-21),y],f,-1,83));
 return {...pose,arms,legs};
}
export function face(g,pose,color){
 const {at,oval,rect,line,poly,path,grad}=g;
 const {yaw,emotion,tilt,neck,blink,variant,look}=pose;
 const turn=Math.sin(yaw),back=yaw>Math.PI*.65, dx=turn*31;
 const {hair,shine,skin,shade}=color;
 at(neck[0],neck[1]-59,1,tilt,()=>{
  if(variant==='pilot'){
   oval(-34,-51,32,30,hair,ink,5);line(shine,5,-56,-63,-34,-74,-20,-69);
  }
  oval(-6,-9,63,60,hair,ink,5);
  if(!back){
   oval(dx*.34,0,55,51,grad(-38,45,cream,skin,shade),ink,4);
   const ear=-47+turn*19;
   oval(ear,6,12,16,skin,ink,4);line(shade,4,ear-4,5,ear,1,ear+5,7);
   if(turn>.5)poly(skin,55,0,71,10,55,13);
   const shut=emotion==='sleep'||blink,shock=emotion==='shock';
   for(const side of [-1,1]){
    const x=dx+side*(20-turn*4),y=1;
    if(shut)line(ink,4,x-8,y+2,x,y+5,x+8,y+2);
    else{
     oval(x,y,side===1?10-turn*3:10,shock?14:10,'#fff6dc',ink,2.5);
     oval(x+look*3,y+2,4.6,shock?6:8,ink);oval(x+look*3+1,y-2,1.8,2,'#ffffff');
    }
    const brow=shock?-21:-15;
    line(ink,4,x-8,brow-side*2,x+8,brow+side*2);
   }
   if(emotion==='sleep'||shock)oval(dx+4,28,shock?7:5,shock?8:4,ink);
   else line(ink,3.5,dx-6,28,dx+4,30,dx+13,emotion==='smile'?24:29);
   at(dx-25,22,.9,-.14,()=>{rect(-12,-4,24,8,cream,2);line('#be8154',3,0,-4,0,4)});
  }
  if(back)oval(-4,0,62,53,hair,ink,4);
  path(hair,ink,4,-55,4,-81,-42,-61,-33,-69,-70,-43,-57,-13,-91,-15,-70,37,-85,30,-68,68,-73,54,-52,67,-27,53,-14,37,-35,8,-18,14,-42,-25,-20,-30,-38,-46,5);
  line(shine,6,-48,-47,-26,-61,-25,-49,9,-66);
  line('#65e5de',3,-75,-38,-61,-33,-69,-70,-43,-57,-14,-88);
  if(back)line(shine,4,-50,6,-22,21,17,23,36,14);
 });
}
export function drawBody(g,r,col){
 const {rect,line,at,path,oval,poly}=g;
 const {hip:[x,y],neck:[nx,ny],legs,arms,coat,yaw}=r;
 for(const [a,k,b] of legs){
  for(const [w,c] of [[38,ink],[29,'#28304b'],[12,'#455273']])line(c,w,...a,...k,...b);
  at(...b,1,0,()=>{
   rect(-17,-8,48,22,ink,7);rect(-13,-6,30,11,'#8a4852',4);
   line(cream,4,-13,10,29,10);line('#ffb96d',3,2,-5,7,1);
  });
 }
 const sleeve=(arm,i)=>{
  const [a,k,h]=arm;
  const coverage=r.sleeves?.[i]??coat;
  for(const [w,c] of [[33,ink],[25,col.tee]])line(c,w,...a,...k,...h);
  if(coverage>0){
   const joint=between(a,k,Math.min(1,coverage*2)),end=between(joint,h,Math.max(0,coverage*2-1)*.82);
   for(const [w,c] of [[40,ink],[32,col.cloth],[11,col.trim]])line(c,w,...a,...joint,...end);
   line(ink,22,...end,...between(end,h,.24));
  }
  oval(...h,14,14,col.skin,ink,3);
  line(col.shade,2,h[0]-4,h[1]+5,h[0]+6,h[1]+4);
 };
 const rear=yaw>Math.PI*.65;
 if(!rear)sleeve(arms[0],0);
 function shoulderLayer(fill,w){
  path(fill,ink,5,nx-w,ny+3,nx-16,ny-14,nx+18,ny-14,nx+w,ny+3,x+40,y+9,x-40,y+9);
 }
 shoulderLayer(col.tee,37);
 if(coat>.02){
  const down=blend(ny+13,y+6,coat);
  path(col.cloth,ink,4,nx-43,ny+7,nx-25,ny-12,nx+24,ny-12,nx+42,ny+7,blend(nx,x,coat)+43,down,blend(nx,x,coat)-43,down);
  line('#92263c',4,nx-26,ny+5,blend(nx,x,coat)-26,down);
  if(yaw>Math.PI*.65&&coat>.45){
   const mid=(down+ny)/2;
   poly(cream,nx-26,mid-9,nx+26,mid-9,nx+9,mid+8,nx-10,mid+8);
   line(ink,2,nx-18,mid-8,nx,mid,nx+18,mid-8);
  }else line(ink,4,nx+10,ny+5,blend(nx,x,coat)+10,down);
 }
 if(rear)sleeve(arms[0],0);
 if(r.drape>0){
  // The free sleeve travels across the shoulders to meet the second wrist.
  const [gx,gy]=r.grip,[lx,ly]=r.arms[0][2];
  const [cx,cy]=between([gx-35,gy+64],[lx,ly],r.thread);
  const width=34*r.drape;
  path(col.cloth,ink,3,cx,cy,gx,gy,gx+8,gy+width,cx+width,cy+width*1.75);
  line(col.trim,4,cx,cy,gx,gy);
  oval(cx,cy,13*r.drape,9*r.drape,ink,col.trim,3);
  if(r.thread>.95)oval(lx,ly,13,12,col.skin,ink,3);
 }
 face(g,r,col);
 if(coat>.32){
  path(col.cloth,ink,4,nx-46,ny-26,nx,ny-9,nx+40,ny-24,nx+29,ny+4,nx,ny+13,nx-39,ny+2);
  line(col.trim,4,nx-38,ny-18,nx,ny-5,nx+32,ny-15);
 }
 sleeve(arms[1],1);
}
