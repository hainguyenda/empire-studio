import {smooth} from './tools.mjs';

const ink='#101527',gold='#ffbd42',skin='#f19b66',rim='#77efea';
const mix=(a,b,u)=>a+(b-a)*u;
// Two equal length links with the elbow always below the shoulder-to-wrist line.
export function elbow(x,y,X,Y,d,length=86){
 const dx=X-x,dy=Y-y,r=Math.max(.01,Math.hypot(dx,dy));
 const h=Math.sqrt(Math.max(0,length*length-r*r/4))*d/r;
 return [(x+X)/2-dy*h,(y+Y)/2+dx*h];
}
export function nightShift(g,p,u,info,focus){
 const {at,rect,oval,grad,poly,path,txt,line,star,c}=g;
 const t=info.frame/info.fps,receive=p.blocking==='receive_key',cue=info.blockingFrame?.at??.57;
 const before=u/Math.max(.001,cue),after=(u-cue)/Math.max(.001,1-cue);
 const reach=smooth(before),pull=smooth(after*2.2),open=receive?0:smooth(after*2.6);
 const twist=receive?0:smooth((before-.45)/.48);
 const light='#fff0bf';
 function glow(x,y,r,color){
  const fill=c.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00');
  rect(x-r,y-r,r*2,r*2,fill);
 }
 function courier(x,y,d,hx,hy,guard=false){
  const accent=guard?'#5da7ba':'#f45132',coat=guard?'#225073':'#bf3329';
  const breath=Math.sin(t*4)*2,shock=guard?0:open;
  const lean=guard?0:receive?reach*8-pull*12:reach*9-shock*24;
  const sx=x+lean+d*32,sy=y+breath;
  at(x+lean,y+breath,1,0,()=>{
   path(coat,ink,6,-74,252,-65,34,-48,-7,7,-30,44,1,58,38,72,252);
   poly('#101d37',-54,0,18,26,34,249,-66,249);
   line('#496181',4,-38,60,-42,193);
   line(ink,22,-38,4,40,161);line('#805840',13,-38,4,40,161);
   rect(-18,62,21,14,gold,3,ink,3);
   rect(-24,-67,48,64,skin,8,ink,4);
   at(0,-83+shock*8,1,.12-.21*shock+.07*Math.sin(t*3),()=>{
    oval(-10,-20,75,80,ink);
    path(grad(-80,48,'#ffdb98',skin,'#d45f46'),ink,5,-52,-59,37,-73,65,-47,64,-7,76,4,64,9,59,36,38,54,4,54,-48,18);
    oval(-37,2,15,19,skin,ink,4);line('#bc5645',4,-41,4,-36,-4,-31,1);
    const shut=Math.abs(Math.sin(t*1.65+(guard?1:0)))<.064;
    for(const ex of [13,52]){
     const ey=-9-shock*3;
     if(shut)line(ink,4,ex-9,ey,ex+9,ey);
     else{
      oval(ex,ey,11,12+shock*5,'#fffbdf',ink,2);
      oval(ex+5,ey+4-6*shock,5,8,ink);oval(ex+6,ey+1-6*shock,2,2,light);
     }
     line(ink,5,ex-11,ey-20-6*shock,ex+8,ey-16-9*shock);
    }
    if(shock>.4)oval(40,30,7,9,ink);
    else line(ink,3,27,27,47,guard?23:29);
    if(guard){
     path('#1a334c',ink,5,-73,-48,-86,-88,-20,-117,66,-83,67,-49);
     path(ink,ink,3,-64,-51,68,-56,100,-38,44,-34);
     line(gold,5,-57,-57,64,-62);star(22,-82,14,gold);
     poly('#613e36',14,17,37,10,61,16,67,26,39,21,14,26);
    }else{
     path('#1d1b36',ink,5,-50,-4,-78,-29,-93,-68,-65,-58,-69,-102,-40,-87,4,-125,1,-104,52,-119,82,-74,63,-37,43,-59,7,-33,13,-58,-26,-28,-27,1);
     line('#63517a',6,-50,-74,-15,-94,-19,-82,25,-99);
     line(rim,4,-78,-29,-93,-68,-65,-58,-69,-102);
     rect(-12,15,25,9,'#fff2ba',3);line('#c98a57',3,-1,16,-1,23);
    }
   });
   path(accent,ink,4,-52,-41,14,-18,54,-27,44,-1,5,15,-49,-8);
   line(guard?'#8dd5de':'#ff9256',4,-46,-33,10,-11,43,-20);
   if(!guard){
    const wave=8*Math.sin(t*6);
    path(accent,ink,4,-49,-37,-110,-54+wave,-153,-24+wave,-126,-25+wave,-144,-3+wave,-83,-22,-43,-10);
   }
  },d);
  const [ex,ey]=elbow(sx,sy,hx,hy,d);
  for(const [col,w] of [[ink,49],[coat,40],[accent,24]])line(col,w,sx,sy,ex,ey,hx,hy);
  const a=Math.atan2(hy-ey,hx-ex);
  at(hx,hy,1,a,()=>{
   rect(-39,-22,25,44,ink,5);rect(-30,-21,6,42,guard?rim:gold,2);
   rect(-16,-16,32,32,'#49364a',9,ink,4);
   rect(3,-12,15,23,skin,5,ink,3);
   rect(-8,-20,22,12,'#ffbc84',6,ink,3);
  });
  focus(guard?'npc_face':'hero_face',x+lean,y-95,156,188);
 }
 const contact=receive?480:523;
 const close=receive?before>.58&&after<.24:before>.24&&after<.14;
 const reveal=!receive&&after>.66;
 const reaction=receive&&after>.48;
 const cam=p.shot==='wide'?[480,275,1]:close?[contact,285,receive?2.55+.22*reach:3.1+.28*twist]:
  reveal?[626,277,2.3+.9*after]:reaction?[355,241,1.69+.32*pull]:
  [480,269,1.05+.1*reach+.08*open];
 at(480,270,cam[2],0,()=>{
  c.translate(-cam[0],-cam[1]);
  rect(-80,-80,1120,720,grad(0,530,'#0c1330','#337089','#f18159'));
  for(let i=0;i<18;i++){
   const x=i*61-40,y=92+(i*793)%176;
   rect(x,y,58,420,'#162840');
   for(let j=1;j<6;j++)if((i+j)%3)rect(x+6,y+j*26,36,5,j%2?'#54dfdd66':'#ffa2768a');
  }
  for(let i=0;i<72;i++){
   const x=(i*317+1200-t*87)%1070,y=(i*107+t*450)%562;
   line('#c1ffff50',1,x,y,x-5,y+26);
  }
  for(let x=20;x<970;x+=226){rect(x,0,15,520,ink);rect(x,0,2,520,'#5487a3')}
  rect(0,0,960,65,ink);rect(0,381,960,180,'#101b32');
  rect(0,381,960,5,rim);
  if(receive){
   rect(317,27,326,77,'#10192c',9,'#58dbd0',3);
   txt('NIGHT   •   DEPOT',480,65,28,rim);
   glow(480,74,302,'#44f9ee41');
  }else{
   for(let i=0;i<3;i++){
    const x=465+i*267;
    rect(x-6,18,270,529,ink,12);
    rect(x,27,256,494,grad(25,530,'#32858b','#143a52'),8);
    for(let j=0;j<5;j++)rect(x+68,82+j*10,120,5,ink,2);
    txt(String(17+i),x+128,188,43,light);
   }
   rect(475,36,241,476,grad(42,410,'#28162e','#d36339','#ffd064'));
   rect(481,346,229,13,'#7c3931');rect(481,346,229,3,light);
   at(604,291,1,-.065,()=>{
    rect(-83,-48,166,96,'#ffdea2',5,ink,4);
    path('#fff0bf','#cd7741',3,-80,-46,80,-46,0,11);
    oval(0,7,19,18,'#c12b36','#87172d',3);oval(0,7,13,13,'#a11d2a','#f9684d',2);
    txt('17',0,7,13,'#ffaf75');
   });
   const theta=1.96*open,w=Math.cos(theta);
   const pt=(x,y)=>[716-x*w,275+(y-275)*(1+x*Math.sin(theta)/980)];
   path(grad(35,500,'#3cb6aa','#18616e','#152d45'),ink,6,...pt(244,35),...pt(0,35),...pt(0,511),...pt(244,511));
   line('#78e3ce',3,...pt(238,46),...pt(238,503));
   if(w>.11){
    for(let i=0;i<5;i++)line(ink,6,...pt(180,82+10*i),...pt(65,82+10*i));
    at(...pt(122,186),1,0,()=>{rect(-52,-31,104,62,gold,7,ink,4);txt('17',0,1,42,ink)},w);
   }
   const [x,y]=pt(159,285);
   for(const [r,col] of [[32,ink],[27,'#c17943'],[23,'#f4cc7e'],[16,'#553c44']])oval(x,y,r,r,col);
   rect(x-3,y-10,6,20,ink,2);
   glow(584,300,235,'#ffac522f');
  }
  function key(x,y,turn){
   const a=turn*2*Math.PI;
   at(x,y,1,0,()=>{
    rect(0,-5,36,10,gold,2,ink,2);
    for(const dx of [24,32])line('#ffdb74',4,dx,1,dx,11*Math.cos(a));
    oval(0,0,14,14,gold,ink,3);oval(0,0,8,8,ink);
    line('#ffe8b0',3,-9,-6,-5,-10,3,-11);
    at(0,9,1,.28*Math.sin(12*t)*(.25+1-pull),()=>{
     line(ink,3,0,0,0,13);rect(-19,12,38,27,'#ff9d36',5,ink,3);txt('17',0,26,18,ink);
    });
    star(4,-10,15*(1-smooth(Math.abs(u-cue)*16))+.01,light);
   });
   focus('prop',x+15,y+15,95,90);
  }
  if(receive){
   const x=mix(500,460,reach)-54*pull,y=mix(314,280,reach)-34*pull;
   courier(678,290,-1,x+52+145*pull,y+115*pull,true);
   courier(275,290,1,mix(351,442,reach)-54*pull,mix(388,280,reach)-34*pull);
   key(x,y,0);
  }else{
   const insert=smooth(before*2.4),x=425+96*insert+193*(1-Math.cos(1.96*open)),y=340-55*insert;
   const release=smooth(open*3.2);
   courier(316,292,1,mix(x-18,387,release),mix(y+8*Math.sin(twist*6.28),379,release));
   key(x,y,twist);
   glow(590,300,265,'#ffa13e'+Math.round(open*68).toString(16).padStart(2,'0'));
   for(let i=0;i<22&&open>.1;i++)oval(484+i*37%220,371-(i*59+t*24)%254,1.1,1.1,'#ffeeb8aa');
  }
  if(receive){rect(0,433,960,125,'#15162a');rect(0,433,960,9,'#af5962');rect(0,433,960,2,'#ffb774')}
 });
 const vignette=c.createRadialGradient(480,270,210,480,270,576);
 vignette.addColorStop(0,'#07091b00');vignette.addColorStop(1,'#07091bab');
 rect(0,0,960,540,vignette);
}
