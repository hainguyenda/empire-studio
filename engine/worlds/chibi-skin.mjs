import {chibiHead,chibiCoat} from './chibi-art.mjs';
import {ink,white} from './tools.mjs';
import {between} from './character-rig.mjs';

export const palettes={
 courier:{cloth:'#e54130',trim:'#ff9158',skin:white},
 pilot:{cloth:'#058c96',trim:'#79efe1',skin:white}
};
export function paintHead(g,r){
 const eyes=-5+10*Math.sin(r.yaw);
 const f=r.emotion==='sleep'||r.blink?'sleep':r.emotion==='shock'?'panic':'calm';
 g.at(...r.head,r.unit,r.tilt,()=>chibiHead(g,{eyes,f,w:Math.sin(r.time*5),back:r.yaw>2.12}));
}
export function drawBody(g,r,col){
 const {line,oval,at,path}=g,z=r.unit;
 const back=r.yaw>2.12;
 for(const [hip,knee,[x,y]] of r.legs){
  line(ink,9*z,...hip,...knee,x,y,x+8*z,y);
  line('#ffeecc',2*z,x-3*z,y+3*z,x+10*z,y+3*z);
 }
 function arm(i){
  const [a,k,h]=r.arms[i];
  line(ink,8*z,...a,...k,...h);
  const cover=r.sleeves?.[i]??r.coat;
  if(cover>0){
   const end=between(a,k,Math.min(1,cover)*.68);
   line(col.cloth,4*z,...a,...end);
  }
  oval(...h,5*z,5*z,white,ink,2*z);
 }
 if(!back)arm(0);
 at(...r.hip,z,r.angle,()=>{
  g.c.translate(0,38);
  chibiCoat(g,{suit:'office',shirt:white,hero:true,w:Math.sin(r.time*5)});
  if(r.coat>0){
   const y=-78+39*r.coat;
   path(col.cloth,ink,3,-14,-78,14,-78,21,y,-20,y);
   if(!back)line(ink,2,1,-77,1,y);
   else if(r.coat>.65)g.rect(-10,-66,20,12,'#fff3cc',2,ink,1);
   g.rect(-19,-86,39,13,'#f33f48',5,ink,2);
  }
 });
 paintHead(g,r);
 if(back)arm(0);
 if(r.drape>0){
  const [x,y]=r.grip,[lx,ly]=r.arms[0][2];
  const [cx,cy]=between([x-30,y+55],[lx,ly],r.thread),w=35*r.drape;
  path(col.cloth,ink,4,cx,cy,x,y,x+6,y+w,cx+w,cy+1.6*w);
  line(col.trim,4,cx,cy,x,y);
  oval(cx,cy,12*r.drape,9*r.drape,ink,col.trim,2);
  if(r.thread>.96)oval(lx,ly,5*z,5*z,white,ink,2*z);
 }
 arm(1);
}
