import {nightShift} from './night-shift.mjs';
import {smooth,ink,sun,white} from './tools.mjs';

// Revolve each point around the hinge, then project into the 960x540 stage.
export function doorPoint(x,y,angle,depth=1){
 const scale=780/(780-x*Math.sin(angle)*depth);
 return [620-x*Math.cos(angle)*scale,275+(y-275)*scale];
}
export function lockerShot(g,p,u,info,{H,V,focus}){
 if(p.style!=="classic"&&(p.outfit==null||p.outfit==="auto")&&p.perspective!==false)return nightShift(g,p,u,info,focus);
 const {rect,oval,txt,line,grad,at,poly,path,star}=g;
 const receive=p.blocking==='receive_key',state=info.blockingFrame;
 const cue=state?.at??.57;
 const approach=smooth(u/Math.max(.001,cue)),release=smooth((u-cue)/Math.max(.001,1-cue)*1.8);
 const angle=receive?0:release*1.72;
 const push=p.shot==='wide'?1:1.2+.23*approach-.25*release;
 at(480,270,push,0,()=>{
  g.c.translate(-480,-281);
  rect(0,0,960,540,grad(0,540,'#122039','#334766','#df9174'));
  for(let x=0;x<960;x+=48)line('#101f3744',1,x,0,x,435);
  rect(0,420,960,120,'#172139');
  for(let x=0;x<980;x+=80)line('#35425c',1,x,420,x*1.6-290,540);
  for(let y=430;y<545;y+=27)line('#35425c',1,0,y,960,y);
  const glow=g.c.createRadialGradient(480,74,0,480,74,360);
  glow.addColorStop(0,'#ffdb9e88');glow.addColorStop(1,'#ffdb9e00');
  rect(0,0,960,490,glow);rect(302,74,356,6,'#fff2bf',3);
  for(let i=-3;i<=3;i++){
   if(!receive&&i===1)continue;
   const x=412+i*142;
   rect(x-4,126,148,302,'#1c3048',6,ink,4);
   rect(x,130,138,291,'#416078',4,ink,3);
   for(let j=0;j<4;j++)rect(x+41,158+j*7,54,4,'#1b3149',2);
   txt(String(16+i),x+69,209,23,'#92aabb');
   rect(x+15,269,14,42,ink,4);
  }
  if(!receive){
   rect(478,114,152,320,'#172635',5,ink,4);
   rect(485,122,135,303,grad(122,303,'#1a1a2c','#93503c','#ffbf59'));
   rect(488,321,129,8,'#fcb35a');
   at(553,294,1,-.09,()=>{
    rect(-39,-22,78,44,'#fff3ca',3,ink,2);
    line('#bd8658',2,-38,-21,0,6,38,-21);oval(0,4,8,8,'#c63937');
   });
   const pt=(x,y)=>doorPoint(x,y,angle,p.perspective===false?0:1);
   path('#26817f',ink,4,...pt(136,120),...pt(0,120),...pt(0,425),...pt(136,425));
   const w=Math.cos(angle);
   if(w>.12){
    for(let i=0;i<4;i++)line('#0f434d',4,...pt(97,151+7*i),...pt(39,151+7*i));
    rect(pt(94,191)[0],pt(94,191)[1],52*w,34,'#fdd278',4);
    txt('17',...pt(68,208),25,ink,45*w);
   }
   oval(...pt(111,288),12,13,ink);
   oval(...pt(111,288),8,9,'#deb16b');
   const [x,y]=pt(111,288),reach=smooth(approach*1.45);
   const grip=1-smooth(release*3);
   const hx=420+(x-444)*reach*grip,hy=325+(y-325)*reach*grip;
   H(350,422,1.52,hx,hy,release>.55?'panic':'calm');
   key(420+(x-444)*reach,325+(y-325)*reach,Math.PI*2*smooth((approach-.7)/.3));
   focus('landmark',552,277,175,320);
  }else{
   const hx=406+74*approach-55*release,hy=343-62*approach+33*release;
   const vx=553-49*approach+56*release,vy=322-41*approach+65*release;
   V(622,420,vx,vy);
   H(342,420,1.56,hx,hy);
   key(u<cue?vx-24:hx,u<cue?vy:hy,0);
  }
  function key(x,y,rot){
   at(x,y,1,0,()=>{
    line(ink,10,0,0,24,0);line(sun,5,0,0,24,0);
    for(const dx of [16,22])line(sun,4,dx,0,dx,7*Math.cos(rot));
    oval(0,0,9,9,sun,ink,2);oval(0,0,3,3,ink);
    line(ink,1,0,8,0,16);rect(-13,16,26,18,'#ffb646',4,ink,2);txt('17',0,25,13,ink);
    const flash=1-Math.min(1,Math.abs(u-cue)*16);
    if(flash)star(8,-10,12*flash,white);
   });
   focus('prop',x+10,y+10,62,64);
  }
 });
}
