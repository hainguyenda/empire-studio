// Short opt-in scenes for a repeat shift, without introducing state or a new world.
import {clockDisplay} from '../../core/survival.mjs';
import {actor} from './actor.mjs';
import {itemCard} from './blocking-sets.mjs';
import {ink,white,clamp,smooth,sin,cos,PI} from './tools.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const cue=(u,a,b)=>smooth(clamp((u-a)/(b-a)));
const names=new Set(['reset_clock','turn_clock_down','find_parked_bike','companion_waves','knock_with_companion']);

// Small warm jacket over the pale trousers, with a bright brim and teal pack.
// The outfit/scale is intentionally stable across a wave, stairs and door scenes.
export function drawCompanion(g,t,u,x,y,z=.91,dir=1,action='idle',pose){
 actor(g,{outfit:'office',variant:1,face:'calm',action,...(pose?{pose}:{})},t,u,x,y,z,dir,'civilian');
 const {at,rect,line,poly}=g;
 const dy=pose?.h??1.4*sin(t*5);
 at(x,y+dy*z,z,0,()=>{
   poly('#e09e50',-13,-81,13,-81,19,-43,-19,-43);
   line('#f9ca72',3,0,-79,0,-44);
   poly('#1d9895',-18,-80,-27,-72,-25,-49,-19,-43,-17,-66);
   rect(-34,-153,66,13,'#e8a04e',4,ink,2);
   line('#ffe19a',3,-6,-143,39,-143);
 },dir);
}

export function drawLoopBlocking(g,p,t,u,info,{hero,hand,focus}){
 const k=p.blocking;
 if(!names.has(k))return false;
 const {rect,line,poly,oval,at}=g;
 if(k==='reset_clock'){
   const clock=clockDisplay(info.survivalFrame,u,p.clockText||'00:00');
   const flicker=clock==='00:00'&&u>.15&&u<.38&&Math.floor(t*7)%2===1;
   rect(286,329,479,24,'#d38b6f',5,ink,4);
   if(flicker){
     // Pulse the readout brightness, not the shape or face of the clock.
     itemCard(g,'clock',{clockText:clock},525,266,2.18);
     rect(374,218,301,96,'#25283389',10);
   }else itemCard(g,'clock',{clockText:clock},525,266,2.18);
   focus('prop',525,266,375,176);
 }else if(k==='turn_clock_down'){
   const q=cue(u,.07,.42),z=1.32,x=565+39*q,y=304+31*q-42*sin(q*PI);
   const ratio=cos(PI*q), faceDown=q>=.5;
   const hx=x-77,hy=y+mix(16,-7,q);
   hero(401,448,z,'idle',{pose:{h:0,tilt:0,arm:hand(401,448,z,1,hx,hy)}});
   rect(519,362,224,15,'#ffc18e',4,ink,3);
   at(x,y,1.30,0,()=>{
     g.c.scale(1,Math.max(.10,Math.abs(ratio)));
     itemCard(g,'clock',{clockText:clockDisplay(info.survivalFrame,u,p.clockText||'00:00'),faceDown},0,0);
   });
   focus('prop',x,y,221,105);focus('hero_hand',hx,hy,55,52);
 }else if(k==='find_parked_bike'){
   // Dry stone surface and the recovered orange-framed bicycle, never a blue water layer.
   poly('#887775',600,364,956,354,960,540,591,540);
   for(let i=0;i<7;i++)line('#b19a87',2,603+i*56,369,586+i*62,540);
   line('#a9917e',3,600,432,960,420);line('#9f8579',2,594,488,960,478);
   for(let x=623;x<=928;x+=83){line(ink,8,x,324,x,422);line('#c5a5a5',3,x-2,328,x-2,411);}
   line(ink,8,610,341,959,325);line('#e8b9a8',3,612,338,959,323);
   const bx=749,by=450;
   itemCard(g,'bike',p,bx,by,1.72);
   const glance=cue(u,.08,.69);
   hero(340+73*glance,441,1.36,glance<.83?'walk':'look',{},1);
   focus('prop',bx,by-55,220,128);
 }else if(k==='companion_waves'){
   const uphill=p.dressing==='high_steps', walking=uphill?cue(u,.49,.92):0;
   const x=uphill?520+157*walking:535, y=uphill?436-52*walking:438;
   const rise=cue(u,.11,.31)*(1-cue(u,.60,.79));
   const waving=[mix(20,44+15*sin(t*14),rise),mix(-52,-125,rise)];
   drawCompanion(g,t,u,x,y,.98,uphill?1:-1,walking?'walk':'idle',{h:0,tilt:0,arm:waving});
   const answer=uphill?0:cue(u,.71,.89);
   hero(uphill?310+50*walking:316,445,1.30,uphill?'limp':answer>.65?'wave':'look');
   focus('npc_face',x,y-120,97,94);focus('companion_hand',x+(uphill?1:-1)*waving[0],y+waving[1],38,38);
 }else if(k==='knock_with_companion'){
   const tenement=p.dressing==='tenement', edge=tenement?817:800, top=tenement?251:213, floor=tenement?398:437;
   if(!tenement){
     rect(edge-13,top-13,108,floor-top+21,'#6d4d62',6,ink,4);
     rect(edge,top,76,floor-top,'#3d2e48',3,ink,4);
     rect(edge+10,top+18,55,63,'#536778',2,ink,2);
     oval(edge+51,floor-44,5,5,'#ffdb98',ink,2);
   }
   const peak=(a,b,c)=>cue(u,a,b)*(1-cue(u,b,c));
   const reached=cue(u,.18,.39), tap=peak(.41,.46,.51)+peak(.57,.63,.68);
   const fx=edge-60+36*reached+24*tap,fy=tenement?328:325;
   const release=cue(u,.69,.92), hx=mix(fx,730,release),hy=mix(fy,368,release);
   const x=681,y=446,z=1.37;
   drawCompanion(g,t,u,525,442,.98,1,'idle',{h:0,tilt:0,arm:[20,-53]});
   hero(x,y,z,'idle',{pose:{h:0,tilt:0,arm:hand(x,y,z,1,hx,hy)}});
   if(tap>.68){
     line(white,2,edge+3,fy-9,edge+13,fy-17);
     line(white,2,edge+5,fy+1,edge+18,fy-1);
   }
   focus('contact',edge,fy,101,88);focus('knuckle',hx,hy,22,20);focus('npc_face',525,322,98,96);
 }
 return true;
}
