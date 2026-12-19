import {ink,white,smooth} from './tools.mjs';
import {actor} from './actor.mjs';
import {solveRig,between} from './character-rig.mjs';
import {drawBody,palettes} from './chibi-skin.mjs';
const mint='#64ffda',amber='#ffc675';
function pier(g,h,t){
 const {rect,oval,line,poly,grad,txt,at,c}=g;
 rect(0,0,960,540,grad(0,370,'#0e1538','#464e82','#ff9765'));
 c.save();c.globalAlpha=h.dawn;rect(0,0,960,370,grad(0,380,'#518fc4','#ffb673','#ffe9a8'));oval(687,365-h.dawn*206,63,63,'#fff2be');c.restore();
 for(let i=0;i<24;i++){
  const x=i*41,y=190+(i*109%118);rect(x,y,38,355-y,'#233356');
  for(let k=0;k<5;k++)rect(x+6,y+k*12+6,19,5,(i+k)%3?'#478399':'#ffbc80');
 }
 rect(0,345,960,200,grad(345,540,'#275779','#0b1633'));
 for(let i=0;i<114;i++){
  const x=i*71%993-15+10*Math.sin(i+2*t),y=351+i*13%186;
  line((i%5)?'#5086aa':'#ffbf8477',2,x,y,x+8+i%22,y);
 }
 for(const x of [347,613]){
  const d=x<480?1:-1;
  rect(x-14,289,28,94,ink);rect(x-11,293,22,84,'#47516c');
  at(x,280,1,-h.bridge*1.24,()=>{
   rect(0,-10,134,21,ink);rect(0,-11,134,5,amber);
   for(let i=0;i<130;i+=26)line('#864954',4,i,-11,i+13,-31,i+26,-11);
  },d);
  oval(x,267,6,6,h.bridge>.94?mint:'#ff4057');
 }
 for(const x of [0,613]){rect(x,270,347,22,ink);rect(x,269,347,5,amber)}
 rect(32,114,78,240,'#202642');rect(40,144,62,161,'#a94d57');
 rect(25,89,92,60,ink);rect(35,98,72,42,h.power?amber:'#565075');
 poly(ink,12,90,71,45,128,90);
 if(h.beam)at(78,116,1,.32+.19*Math.sin(t*1.6)*h.beam,()=>poly('#ffe6a344',0,-8,900,-85,900,85,0,8));
 if(h.siren)oval(71,49,10+5*Math.sin(9*t),10,'#ff5050');
 if(h.van>-100&&h.van<1060)at(h.van,261,1,0,()=>{
  for(const x of [-36,36]){
   oval(x,0,10,10,ink);at(x,0,1,h.van/10,()=>line(white,2,-6,0,6,0));
  }
  g.path('#c84945',ink,3,-54,-5,-54,-48,20,-48,45,-29,55,-24,55,-5);
  rect(-51,-21,102,6,white);rect(-26,-39,4,16,white);rect(-32,-33,16,4,white);
  poly('#1c3a55',9,-26,9,-43,19,-43,38,-26);
  oval(17,-34,5,6,amber);rect(-4,-54,15,6,Math.sin(t*15)>0?'#ed4640':white,2);
  poly('#ffe6a437',52,-22,132,-31,132,6,52,-14);
 });
 if(h.tide>0){
  for(let j=0;j<9;j++){
   const x=(j*129+t*125)%1120-80;
   const y=395-48*h.tide+Math.sin(t*4+j)*9;
   poly('#497f9e',x-67,416,x,y,x+72,416);
   line('#b0eaff',4,x-23,y+19,x,y,x+16,y+12);
  }
 }
 for(const x of [0,855]){rect(x,376,106,27,ink);rect(x+12,403,12,58,ink);rect(x+83,403,12,58,ink)}
 const y=415+(3+11*h.tide)*Math.sin(3*t);
 at(h.boat,y,1,.025*Math.sin(3*t),()=>{
  rect(-37,-77,72,50,white,6,ink,4);rect(-29,-68,56,24,'#306683');
  rect(-46,-83,92,9,'#ec6842',3,ink,2);line(ink,4,-22,-82,-22,-111);
  oval(-22,-112,5,5,h.siren?'#ff4539':amber);
  oval(17,-54,9,10,'#b9795a',ink,2);line(ink,4,7,-62,23,-62);oval(20,-55,1.5,2,ink);
  g.path('#dc5946',ink,4,-81,-33,85,-33,65,0,-60,0);
  line(white,4,-67,-23,71,-23);txt('17',0,-11,16,white);
  oval(0,3,83,4,'#aff6ff91');
 });
 for(let i=0;i<3;i++){
  const home=h.home||h.unloading;
  const x=home?22+i*29:876+i*29;
  const u=h.home?0:smooth(h.rescue*3-i);
  const dest=h.boat-38+32*i;
  const step=u>0&&u<1;
  actor(g,{action:step?'leap':u===1?'sit':i===2&&!home?'idle':'wave',variant:i,outfit:['office','rome','coast'][i]},t+i,step?u:0,x+(dest-x)*u,377+(y-385)*u,.31,home?1:-1,'civilian');
 }
 c.save();c.globalAlpha=h.fog*.68;rect(0,0,960,540,grad(0,500,'#8284b8','#a2cada','#a3b7dc'));c.restore();
 for(let i=0;i<80*(1-h.dawn);i++){
  const x=(i*111+960-(t*65)%960)%960,y=(i*67+400*t)%525;
  line('#d2fbff66',1,x,y,x-3,y+15);
 }
}
export function controlPose(h,time){
 const hands=[[282,396],between([390,398],[450,359],h.press||0)];
 return solveRig({time,unit:2.2,hip:[326,437],neck:[326,349],hands,feet:[[292,512],[360,512]],tilt:.06*Math.sin(time*2),yaw:1.48,coat:1,emotion:'alert',blink:time%3<.09});
}
export function harbor(g,h,t,shot){
 const {rect,txt,line,oval,c}=g;
 if(shot==='bridge'||shot==='boat'){
  c.translate(480,270);c.scale(1.81,1.81);
  c.translate(shot==='boat'?-Math.max(266,Math.min(694,h.boat)):-480,shot==='boat'?-367:-310);
  pier(g,h,t);return;
 }
 if(shot==='wide'){pier(g,h,t);return}
 if(shot==='close'){c.translate(480,270);c.scale(1.7,1.7);c.translate(-436,-286)}
 if(shot==='insert'){c.translate(480,270);c.scale(1.85,1.85);c.translate(-694,-315)}
 rect(0,0,960,540,'#131a35');
 g.at(49,18,.89,0,()=>pier(g,h,t));
 rect(0,332,960,210,'#262745');rect(0,322,960,16,ink);
 for(const x of [46,382,742,903])rect(x,0,13,343,ink);
 rect(424,206,376,193,'#404866',12,ink,6);
 rect(439,222,343,94,'#0b232f',6,ink,4);
 txt('CH '+String(Math.round(h.channel)).padStart(2,'0'),504,254,28,h.power?mint:'#688299');
 for(let i=0;i<48;i++){
  const x=572+i*4,y=h.power?Math.sin(i*.76+t*8)*Math.cos(i*.16-t*3)*23:0;
  line(mint,2,x,260-y,x,260+y);
 }
 txt(h.rescue>.95?'3 ABOARD':h.bridge>.96?'CLEAR':h.beam?'LIGHT ON':'STANDBY',610,299,17,amber);
 rect(434,343,32,32,ink,4);oval(450,359,12,12,h.press>.95?mint:'#f36355');
 for(let i=0;i<4;i++){line(ink,5,505+i*60,333,505+i*60,382);rect(492+i*60,331+37*[h.power,h.beam,h.bridge,h.siren][i],26,12,amber,3,ink,2)}
 rect(430,399,17,125,ink);rect(765,399,17,125,ink);
 drawBody(g,controlPose(h,t),palettes.courier);
}
