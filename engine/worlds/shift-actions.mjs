import {smooth,clamp} from './tools.mjs';
import {solveRig,ink,cream,blend,between,curve} from './character-rig.mjs';

import {drawBody,palettes} from './chibi-skin.mjs';
const standing=[449,369],upright=[449,281],left=[386,343],right=[512,343];
const hook=[569,217],tray=[628,299];
export function shiftPose(p,u,at=.4,time=0){
 const stage=p.blocking||p.action, wake=stage==='wake_bench',wear=stage==='wear_jacket';
 const before=clamp(u/Math.max(at,.001)),after=clamp((u-at)/Math.max(.001,1-at));
 const beat=(a,b)=>smooth((u-a)/(b-a)),phase=(a,b)=>smooth((after-a)/(b-a));
 const variant=p.variant==='pilot'?'pilot':'courier';
 const pose={time,variant,feet:[[414,445],[485,445]],hip:standing,neck:upright,hands:[left,right],
  tilt:0,look:1,emotion:'alert',blink:(time+1.14)%3.35<.1,yaw:1.48,coat:0};
 if(wake){
  pose.hip=curve(u,[0,[426,386]],[.54,[426,386]],[.72,[443,381]],[.94,standing]);
  pose.neck=curve(u,[0,[356,324]],[.16,[356,328]],[.36,[424,297]],[.5,[424,297]],[.69,[486,304]],[.92,upright]);
  pose.tilt=blend(-.71,.08,beat(.12,.34))+.18*beat(.57,.7)-.26*beat(.7,.92);
  pose.emotion=u<.15?'sleep':u<.39?'shock':'alert';
  pose.yaw=1.1*(1-beat(.15,.31))+1.48*beat(.41,.59);
  pose.hands=[curve(u,[0,[326,376]],[.27,[354,376]],[.54,[375,373]],[.67,[390,342]],[.93,left]),
    curve(u,[0,[431,378]],[.12,[431,378]],[.32,[492,280]],[.48,[497,263]],[.68,[512,349]],[.94,right])];
 }else if(wear){
  pose.yaw=1.48+1.66*(phase(.04,.39)-phase(.64,.94));
  pose.neck=curve(u,[0,upright],[at,[469,281]],[at+(1-at)*.44,[448,281]],[1,upright]);
  pose.hands=[
   curve(after,[0,left],[.24,[379,308]],[.47,[356,237]],[.63,[345,288]],[.88,left]),
   u<at?between(right,hook,smooth(before)):
    curve(after,[0,hook],[.15,[559,222]],[.38,[540,219]],[.57,[557,284]],[.8,[480,304]],[1,right])
  ];
  pose.coat=phase(.32,.68);
  pose.drape=phase(.09,.23)*(1-phase(.48,.65));
  pose.thread=phase(.18,.43);
  pose.sleeves=[phase(.43,.65),phase(.24,.47)];
  pose.tilt=.12*Math.sin(after*2*Math.PI);
 }else{
  const bend=smooth(before)-phase(.05,.54);
  pose.hip=[449+8*bend,369+8*bend];
  pose.neck=[449+95*bend,281+39*bend];
  pose.hands=[[386+77*bend,343-25*bend],u<at?between(right,tray,smooth(before)):curve(after,[0,tray],[.11,[628,290]],[.38,[577,274]],[.6,[568,238]],[.87,[567,258]])];
  pose.coat=1;pose.tilt=.25*bend-.12*phase(.27,.53);
  pose.yaw=1.48-1.48*phase(.59,.88);
  pose.emotion=after>.8?'smile':after>.38?'shock':'alert';
 }
 const rig=solveRig(pose),grip=rig.arms[1][2];
 const jacket=wear&&u>=at?grip:hook;
 const itemHeld=!wake&&!wear&&u>=at;
 return {...rig,grip,jacket,itemHeld,item:itemHeld?grip:tray,loose:wake?1:wear?1-phase(.15,.34):0};
}
function depot(g,t,p){
 const {rect,line,oval,txt,poly,grad}=g;
 const alt=p.location==='repair';
 rect(-10,-10,990,570,grad(0,530,'#15122b','#452039','#191e36'));
 rect(54,40,846,304,grad(40,326,'#111b41',alt?'#943c54':'#196b85','#f79e68'),12,ink,10);
 for(let i=0;i<22;i++){
  const x=62+i*38,y=102+i*137%147;
  rect(x,y,37,330-y,'#14233e');
  for(let j=0;j<3;j++)rect(x+7,y+8+j*15,21,4,j%2?'#f98969aa':'#6ccfe780');
 }
 for(let i=0;i<58;i++){
  const x=66+(i*93+9000-(t*52)%817)%817,y=54+(i*57+t*320)%237;
  line('#c2e9ff77',1,x,y,x-6,y+24);
 }
 for(const x of [74,278,653,875]){
  rect(x,44,13,290,ink);rect(x,44,2,290,'#39637a');
 }
 rect(0,320,960,20,ink);rect(0,321,960,3,'#60e1da');
 rect(0,411,960,135,grad(411,541,'#4d3750','#19142b'));
 for(let i=-6;i<7;i++)line('#26192c',2,480+100*i,411,480+164*i,540);
 for(const y of [423,454,506])line('#241b34',3,0,y,960,y);
 rect(110,80,143,63,ink,10,'#fa706a',3);txt(alt?'GARAGE':'DINER',181,112,28,'#ff9980');
 rect(110,275,329,128,'#6a2b49',17,ink,6);
 for(let j=0;j<7;j++)line('#a8475d',6,129+j*47,294,129+j*47,384);
 rect(106,386,338,26,'#d46262',11,ink,5);rect(124,412,306,17,ink,6);
 rect(538,315,271,22,'#cc744e',5,ink,5);rect(547,318,255,4,'#ffc082');
 rect(559,338,234,87,'#59293d',5,ink,5);rect(568,346,216,40,'#903e44',4,ink,3);
 rect(646,355,62,8,'#e4a865',3);line(ink,6,561,401,786,401);
 line(ink,8,674,92,674,316);line(ink,8,566,201,674,201);
 oval(569,203,8,8,'#ec9d60',ink,3);
 rect(741,151,90,96,'#edd6a4',5,ink,4);rect(742,150,88,23,'#cb3749',4);
 txt('17',787,207,46,ink);
 for(const x of [188,700]){
  line(ink,4,x,0,x,50);poly('#ffd9951c',x-38,79,x+38,79,x+156,418,x-156,418);
  oval(x,77,43,9,'#ffdc8e');
  poly(ink,x-47,75,x-13,41,x+13,41,x+47,75);
 }
}
export function drawShift(g,p,info){
 const {frame,fps,u}=info,t=frame/fps;
 const r=shiftPose(p,u,info.blockingFrame?.at,t),col=palettes[r.variant];
 const {line,rect,at,oval,path,star,txt,c}=g;
 depot(g,t,p);
 if(r.loose>0){
  const [x,y]=r.jacket;
  const width=42*r.loose, length=91*r.loose;
  const moving=x!==hook[0];
  at(x,y,1,moving?.14*Math.sin(8*t):0,()=>{
   for(const d of [-1,1]){
    line(ink,25*r.loose,d*width*.55,12,d*width*1.18,length*.8);
    line(col.cloth,17*r.loose,d*width*.55,12,d*width*1.18,length*.8);
   }
   path(col.cloth,ink,4,0,0,width*.81,9,width,length,-width,length,-width*.81,9);
   line(ink,3,0,5,0,length);line(col.trim,4,-width*.8,8,0,17,width*.8,8);
   if(!moving)line(ink,4,0,0,0,-13);
  });
 }
 drawBody(g,r,col);
 at(...r.item,1,r.itemHeld?.13*Math.sin(t*6):0,()=>{
  if(p.carry==='pass'){
   rect(-10,-2,52,29,'#91f6ea',4,ink,3);rect(0,4,34,5,ink);txt('A2',17,18,10,ink);
  }else{
   line(ink,11,0,0,42,0);line('#ffd361',6,0,0,42,0);
   for(const x of [32,40])line('#ffbd42',5,x,0,x,10);
   oval(0,0,12,12,'#ffd675',ink,3);oval(0,0,6,6,ink);
   line(ink,2,17,-3,17,-14);rect(6,-31,26,19,'#ff9d36',4,ink,2);txt('17',19,-21,13,ink);
   star(7,-8,1+9*smooth((Math.sin(t*5)-.55)*2),cream);
  }
  if(r.itemHeld)oval(-5,3,8,5,col.skin,ink,2);
 });
 if(r.itemHeld){
  const [x,y]=r.grip;
  line(ink,10,x-9,y+4,x+1,y+5);line(col.skin,6,x-9,y+4,x+1,y+5);
 }
 const vignette=c.createRadialGradient(470,265,211,470,265,545);
 vignette.addColorStop(0,'#080b2100');vignette.addColorStop(1,'#03061abe');
 rect(0,0,960,540,vignette);
}
