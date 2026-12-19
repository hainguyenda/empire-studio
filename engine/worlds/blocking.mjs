import {lockerShot} from './locker.mjs';
import {drawLoopBlocking} from './loop-blocking.mjs';
import {clockDisplay} from '../../core/survival.mjs';
import {drawStoryDressing} from "./story-dressing.mjs";
import {actor} from './actor.mjs';
import {drawStoryAction} from './story-actions.mjs';
import {paintBlockingSet,itemCard,repairBell,seat,ALARM_SIGN} from './blocking-sets.mjs';
import {WORLD_BLOCKING,isWorldBlocking} from '../../core/world-blocking.mjs';
import {ink,white,sun,clamp,smooth,sin,cos,PI} from './tools.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const range=(u,a,b)=>smooth(clamp((u-a)/(b-a)));
const hash=s=>[...String(s||'mechanic')].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,11);
const exact=(p,l)=>p[l]||null;
function observeFocus(g,role,x,y,w,h){
 const dst=globalThis.EMPIRE_FOCUS_BOUNDS;if(!Array.isArray(dst))return;
 const m=g.c.getTransform(), X=x-w/2,Y=y-h/2;
 const a=[[X,Y],[X+w,Y],[X,Y+h],[X+w,Y+h]].map(([xx,yy])=>[m.a*xx+m.c*yy+m.e,m.b*xx+m.d*yy+m.f]);
 const left=Math.min(...a.map(v=>v[0])),top=Math.min(...a.map(v=>v[1]));
 dst.push({role,x:left,y:top,w:Math.max(...a.map(v=>v[0]))-left,h:Math.max(...a.map(v=>v[1]))-top});
}
function badgeWorld(p){return {roleLabel:p.roleLabel,actorName:p.actorName};}
function nameBox(g,name,x,y){if(name){g.rect(x-55,y-13,110,26,'#231731',5);g.txt(name,x,y,13,white,102);}}

export function drawBlocking(g,world,p,t,info){
 if(!isWorldBlocking(p.blocking))return false;
 const u=clamp(info.u||0),k=p.blocking, loc=p.location||WORLD_BLOCKING[k].set;
 const {rect,line,txt,oval,at,poly}=g;
 const focus=(role,x,y,w,h)=>observeFocus(g,role,x,y,w,h);
 const event=info.events?.find(x=>x.event==='blocking_contact'&&!x.missing);
 const contact=Math.min(.71,Math.max(.29,info.blockingFrame?.at??(event?event.t/4:.57)));
 const hcue=(a,b)=>range(u,a,b);
 const opts={outfit:p.outfit&&p.outfit!=='auto'?p.outfit:world,prop:'none',face:'calm'};
 const hero=(x=380,y=444,z=1.23,a='idle',add={},dir=1)=>{
  actor(g,{...opts,action:a,...add},t,u,x,y,z,dir,'hero');focus('hero_face',x,y-119*z,100*z,96*z);
 };
 const visitor=(x=628,y=440,a='idle',add={},dir=-1)=>{
  const name=p.visitorName||'Mechanic';actor(g,{action:a,outfit:'office',face:'calm',variant:hash(name)%3,...add},t+.3,u,x,y,1.10,dir,'civilian');
  focus('npc_face',x,y-131,110,96);if(p.showRole)nameBox(g,name,x,y+12);
 };
 const hand=(x,y,z,d,px,py)=>[(px-x)/(z*d),(py-y)/z];
 const H=(x,y,z,px,py,face='calm',d=1)=>hero(x,y,z,'idle',{pose:{h:0,tilt:0,arm:hand(x,y,z,d,px,py)},face},d);
 const V=(x,y,px,py,face='calm')=>visitor(x,y,'idle',{pose:{h:0,tilt:0,arm:hand(x,y,1.10,-1,px,py)},face});
 const prop=(kind,x,y,z=1,a=0,more={})=>{
   itemCard(g,kind,{...p,...badgeWorld(p),...more},x,y,z,a);focus('prop',x,y,kind==='letter'?124*z:195*z,kind==='letter'?75*z:145*z);
 };
 const letter=(...v)=>prop('letter',...v);
 const note=(x,y,z=1,angle=0,more={})=>prop('route',x,y,z,angle,more);
 if(k==='receive_key'||k==='open_locker'){
  lockerShot(g,p,u,info,{H,V,focus});return true;
 }
 const lift=k==='lift_shutter'?27*hcue(.21,.53)-9*hcue(.63,.88):null;
 const backdrop={...p,...(lift==null?{}:{shutterLift:lift}),doorwayExterior:['show_at_door','count_people'].includes(k),
   doorOpen:k==='return_letter'?.56*hcue(.25,.44):['point_address','show_at_door','count_people'].includes(k)?.57:0};
 paintBlockingSet(g,loc,backdrop,t,u);
 if(p.short_focus==='framed'&&loc==='alarm')focus('landmark',ALARM_SIGN.x,ALARM_SIGN.y,ALARM_SIGN.w,ALARM_SIGN.h);
 if(p.dressing)drawStoryDressing(g,world,p,t,u);
 if(drawStoryAction({g,p,t,u,q:hcue,hero,visitor,hand,letter,focus}))return true;
 if(drawLoopBlocking(g,p,t,u,info,{hero,hand,focus}))return true;

 if(k==='wake_bench'||k==='sit_bench'||k==='wear_jacket'){
  seat(g);
  focus('landmark',422,344,285,126);
  rect(91,100,144,101,'#fff5d5',8,ink,4);rect(91,100,144,24,'#ab3d57',7,ink,3);
  txt('CALENDAR',163,112,12,white);txt(String(p.year||'1986'),163,151,43,ink,136);
  focus('landmark',163,148,144,101);
 }
 if(k==='wake_bench'){
  const rise=hcue(.13,.69);
  hero(377+29*rise,396,1.27,'sit',{pose:{tilt:-.79*(1-rise),h:12*rise,arm:[28,-46],far:[-26,-43]},face:rise>.76?'panic':'sleep'});
  if(p.object==='jacket')prop('jacket',522,376,.54);
  if(p.object==='badge'){
   prop('badge',522,374,.38,.12);
   // A native close insert, while the calendar and Sam remain visible.
   const peek=hcue(.38,.58);
   if(peek>0){const bx=717,by=239;rect(601,145,232,186,'#241a35',9,ink,4);prop('badge',bx,by,1.02,0);}
  }
 }else if(k==='wear_jacket'){
  const lift=hcue(.17,.52),on=hcue(.64,.84),x=mix(499,398,lift),y=mix(370,292,lift);
  const suit=on>.55?opts.outfit:'office';
  hero(379,433,1.28,'idle',{outfit:suit,pose:{h:0,tilt:.21*(1-lift),arm:hand(379,433,1.28,1,x-22,y+9),far:[-20,-54]}});
  if(on<.65)prop('jacket',x,y,.65-.13*on,-.22*(1-lift));
 }else if(k==='show_badge'){
  const y=mix(358,272,hcue(.12,.54)),x=570;
  H(380,463,1.63,x-76,y+59,'panic');if(p.object==='badge')prop('badge',x,y,1.36,.10*(1-u));focus('hero_hand',x-76,y+59,53,50);
 }else if(k==='exit_diner'){
  const q=hcue(.07,.88), x=mix(381,874,q),y=mix(448,355,q);
  rect(822,123,79,225,'#f4a580',4,ink,4);rect(829,132,65,211,'#82436f',4);
  if(q>.62){rect(828,132,54,211,'#4e3259');line('#d975ab',6,874,136,874,346);}
  if(q<.93)hero(x,y,mix(1.25,.88,q),'walk');
 }else if(['show_route','show_deadline','show_warning'].includes(k)){
  const close=k!=='show_route', sz=close?2.02:1.48, x=585,y=mix(346,246,hcue(.09,.54));
  H(339,462,1.56,x-79,y+70,k==='show_deadline'?'panic':'calm');
  if(k==='show_route')letter(425,369,.69);
  note(x,y,sz,0,{noteHeading:p.noteHeading||'DISPATCH',noteLine:p.noteLine||'DUE IN 30 MIN'});
  focus('hero_hand',x-79,y+70,45,44);
 }else if(k==='run_crowd'||k==='clear_street'||k==='call_crowd'){
  const x=mix(180,695,hcue(.02,.95)), clearing=k==='clear_street';
  for(let i=0;i<4;i++){
   if(clearing&&p.dressing==='street_flood'&&u>.79)continue;
   const q=hcue(.24+i*.11,.65+i*.09),start=418+i*83,dx=k==='call_crowd'?0:(clearing?540:130)*(i%2?-1:1)*q;
   const px=start+dx,y=381+i%2*18;
   if(px>-65&&px<1020)actor(g,{outfit:world,variant:i,action:k==='call_crowd'?(i===1&&u>contact?'look':'idle'):q>0?(clearing?'run':'back'):'idle',face:i===1&&u>contact?'panic':'calm'},t+i*.25,u,px,y,.77,i%2?-1:1,'civilian');
  }
  if(k==='call_crowd'){hero(258,435,1.25,u>.15?'wave':'idle', {face:'panic'});if(u>contact)line('#ffe8ae',3,355,239,396,228);}
  else { const hx=x+55,hy=427-62; hero(x,427,1.19,'run',{pose:{h:0,tilt:0,arm:hand(x,427,1.19,1,hx,hy)},face:clearing?'panic':'calm'});if(!clearing)letter(hx+34,hy-8,.51);}
 }else if(k==='slip_hold'){
  const q=hcue(.20,.63),x=mix(416,624,q),y=mix(439,458,q),px=x+68,py=y-107;
  hero(x,y,1.32,q>.75?'kneel':'run',{face:'panic',pose:{h:8*q,tilt:.29*q,arm:[57,-96],far:[-41,-41]}});
  letter(px,py,.65, .27*q);line('#b8e8ff90',3,722,412,815,407);
 }else if(k==='arrive_repair'){
  const x=mix(256,456,hcue(0,.78));hero(x,438,1.19,'limp');letter(x+79,366,.57);
 }else if(k==='return_letter'||k==='accept_letter'){
  const back=k==='return_letter', state=info.blockingFrame;
  const canTransfer=(state?state.result==='returned'||state.result==='accepted':p.object==='letter')&&!!p.visitorName;
  const approach=hcue(back?.40:.22,contact),returnAt=Math.min(.82,contact+.09),ret=back?hcue(returnAt,.94):0;
  const handshakeX=506, handshakeY=328, fromX=422, toX=593;
  let envelopeX, envelopeY;
  if(u<=contact){envelopeX=mix(fromX,handshakeX,approach);envelopeY=mix(351,handshakeY,approach);}
  else if(back){envelopeX=mix(handshakeX,fromX,ret);envelopeY=mix(handshakeY,351,ret);}
  else {const take=hcue(contact,.91);envelopeX=mix(handshakeX,toX,take);envelopeY=mix(handshakeY,354,take);}
  if(back&&u<.38){
   const tap=hcue(.04,.20)*(1-hcue(.20,.35));
   const fx=408,fy=438,z=1.24;
   hero(fx,fy,z,'idle',{pose:{h:0,tilt:0,arm:hand(fx,fy,z,1,442+68*tap,363-115*tap),far:hand(fx,fy,z,1,380,378)}});
   if(canTransfer)letter(411,372,.58);
  }else if(canTransfer){
   const atContact=u>=contact-.035&&u<=contact+.055, toVisitor=!back&&u>contact;
   const heroX=toVisitor&&!atContact?405:envelopeX-36,heroY=toVisitor&&!atContact?373:envelopeY+8;
   const visX=(!toVisitor&&!atContact)?mix(595,envelopeX+36,hcue(.40,contact)):envelopeX+36;
   H(345,442,1.30,heroX,heroY,'calm');
   if(u>(back?.31:.05))V(651,442,visX,toVisitor||atContact?envelopeY+4:mix(373,envelopeY+4,approach));
   letter(envelopeX,envelopeY,.67,back?-.12*ret:0);
   focus('contact',envelopeX,envelopeY,139,94);
   if(!back&&u>Math.max(.80,contact+.15))prop('stamp',689,353,.51);
  }else{
   hero(351,442,1.28,'idle');
   if(p.visitorName)visitor(650,442,'idle');
  }
 }else if(k==='point_address'){
  H(354,438,1.38,476,365,'calm');V(671,438,543,295);note(545,311,1.38,0,{noteHeading:'RETURN ADDRESS',noteLine:p.noteLine||p.originName||'HARBOR DINER'});
  focus('contact',543,295,95,60);
 }else if(k==='show_alarm'||k==='show_clear'){
  repairBell(g,t,true);focus('landmark',682,92,112,92);
  if(k==='show_alarm')hero(231,440,.91,'point');
  if(k==='show_clear')prop('clock',467,333,.85,0,{clockText:clockDisplay(info.survivalFrame,u,p.clockText||'00:00')});
 }else if(k==='flip_letter'){
  H(331,446,1.45,440,331,'calm');letter(473,343,.95);
  const q=hcue(.18,.65),ang=mix(-1.42,.08,q);
  note(608,284,1.66,ang,{noteHeading:q>.5?'WARNING':'ROUTE NOTE',noteLine:q>.5?(p.noteLine||'CLEAR THE BLOCK'):(p.outerLabel||'RETURN ADDRESS')});
 }else if(k==='choose_path'||k==='choose_crowd'||k==='show_timer'){
  rect(734,233,148,113,'#282739',13,ink,4);rect(758,270,101,11,'#090f21',3);
  txt('DROP SLOT',808,300,16,white,130);focus('landmark',808,287,145,115);
  if(k!=='show_timer')for(let i=0;i<3;i++)actor(g,{outfit:world,variant:i},t+i*.5,u,148+51*i,421,.65,1,'civilian');
  if(k==='show_timer'){H(421,438,1.24,537,322,'panic');prop('clock',604,317,.96,0,{clockText:clockDisplay(info.survivalFrame,u,p.clockText||'00:00')});}
  else{
   const q=hcue(.22,.72),x=k==='choose_crowd'?mix(500,362,q):482;
   hero(x,441,1.34,k==='choose_crowd'&&q>.55?'point':'look',{},q>.6?-1:1);
   if(k==='choose_crowd')note(556,341,.65,.18,{noteHeading:'WARNING'});
  }
 }else if(k==='carry_and_follow'){
  const lift=hcue(.16,.52), follow=hcue(.51,.97), leader=hcue(.29,.95);
  actor(g,{outfit:'office',variant:1,action:leader>0?'walk':'idle'},t,u,590+315*leader,437,1.075,1,'civilian');
  const x=450+286*follow,y=437,z=1.13;
  const hx=mix(491,x+55,lift),hy=mix(410,365,lift);
  if(follow>0)actor(g,{outfit:'office',variant:2,action:'walk',pose:{arm:hand(x,y,z,1,hx,hy)}},t,u,x,y,z,1,'civilian');
  else actor(g,{outfit:'office',variant:2,action:'idle',pose:{tilt:.29*lift*(1-hcue(.52,.67)),arm:hand(x,y,z,1,hx,hy)}},t,u,x,y,z,1,'civilian');
  prop('bag',hx,hy+16,.9);
  focus('npc_face',x,y-122,110,90);focus('landmark',590+315*leader,326,96,90);
 }else if(k==='lift_shutter'&&p.insideShutter){
  const x0=511,x1=816,y0=397-lift;
  hero(301,439,1.17,'look');
  // Interior is seen only through the moving gap. Mick's fingers hook
  // the inner edge and remain there when the mechanism stops.
  if(lift>1){rect(x0,y0,x1-x0,lift,'#1a1627');line('#c8abba',2,x0,y0+lift-2,x1,y0+lift-2);}
  const reach=hcue(.08,.23), px=640,py=mix(397,y0+5,reach), vx=665;
  if(lift>3)oval(vx,y0+Math.min(15,lift*.58),20,Math.min(9,lift*.42),'#ead4cd');
  if(lift>13){oval(vx-7,y0+13,3,3,ink);oval(vx+5,y0+13,3,3,ink);}
  if(reach>.03){
   line(ink,9,px,py+11,px-1,py);
   oval(px-1,py-1,8,6,'#fff3e3',ink,2);
   for(let j=0;j<3;j++)line(ink,1,px-6+j*4,py-4,px-6+j*4,py-1);
  }
  rect(593,y0-8,137,9,'#9eabb6',3,ink,2);
  if(u>.56){line('#ffca7a',2,529,y0-14,535,y0-30,544,y0-19);line('#ffca7a',2,785,y0-14,789,y0-31,798,y0-21);}
  focus('contact',px,py,120,90);focus('landmark',665,258,312,279);
 }else if(k==='lift_shutter'){
  const grip=hcue(.09,.22),x=449,y=436,z=1.15,px=mix(487,594,grip),py=mix(375,397-lift,grip);
  actor(g,{outfit:'office',variant:hash(p.visitorName)%3,action:'idle',face:u>.55?'panic':'calm',
   pose:{tilt:lift?-.10:0,arm:hand(x,y,z,1,px,py)}},t,u,x,y,z,1,'civilian');
  hero(238,433,1,'look');
  focus('npc_face',x,y-119*z,110,93);focus('prop',658,397-lift,148,41);
 }else if(k==='show_at_door'){
  const turn=hcue(.08,.47), show=hcue(.36,.64), hx=mix(348,327,turn);
  const vx=686,vy=412,px=mix(650,620,show),py=mix(351,325,show);
  hero(hx,447,1.24,'look',{},turn>.3?1:-1);
  V(vx,vy,px+15,py+8);prop('coffee',px,py,.92,0,{steam:t});
  focus('contact',px,py-6,108,107);focus('landmark',681,278,151,272);
 }else if(k==='point_at_mark'){
  const q=hcue(.15,.60), vx=646,vy=431,px=mix(684,741,q),py=mix(364,261,q);
  hero(302,438,1.12,'look');visitor(vx,vy,'idle',{pose:{h:0,tilt:0,arm:hand(vx,vy,1.10,1,px,py)}},1);
  if(!p.dressing){line('#1b101d',9,638,263,864,263);line('#bc7a50',4,638,261,864,261);}
  focus('contact',px,py,119,90);focus('landmark',754,261,239,76);
 }else if(k==='count_people'){
  const vx=586,vy=432;
  for(let i=0;i<3;i++){
   const start=.08+i*.23, step=hcue(start,start+.64);
   if(u<start)continue;
   const x=mix(685,990,step), y=mix(400,454,step);
   actor(g,{outfit:'office',variant:i,action:'walk'},t+.6*i,u,x,y,mix(.80,1.08,step),1,'civilian');
  }
  const pulse=(a,b,c)=>hcue(a,b)*(1-hcue(b,c));
  const tally=pulse(.09,.17,.29)+pulse(.31,.40,.52)+pulse(.54,.63,.76);
  const count=.17>u?0:.40>u?1:.63>u?2:3;
  const px=622+33*tally,py=339-24*tally;
  visitor(vx,vy,'idle',{pose:{h:0,tilt:0,arm:hand(vx,vy,1.10,1,px,py)}},1);
  if(count>0)for(let j=0;j<count;j++)line('#fff1bc',2,540+j*13,250,545+j*13,232);
  focus('contact',px,py,99,87);focus('landmark',698,281,163,262);
 }else if(k==='assist_up'){
  const leave=hcue(.04,.33),reaching=hcue(.29,.53),rise=hcue(.51,.96),release=hcue(.85,.96);
  const ax=mix(392,629,leave)+113*rise,ay=mix(441,418,leave)-104*rise;
  const bx=555+131*rise,by=448-91*rise,px=mix(ax-38,bx+27,reaching),py=mix(ay-76,by-74,reaching);
  prop('bike',299,435,1.12);
  actor(g,{outfit:'office',variant:hash(p.neighborName||'Neighbor')%3,action:rise>0?'walk':'idle',
    pose:{arm:hand(bx,by,1.02,1,mix(px,bx+41,release),mix(py,by-68,release))}},t+.3,u,bx,by,1.02,1,'civilian');
  actor(g,{outfit:'office',variant:hash(p.visitorName)%3,action:leave>0?'walk':'idle',
    pose:{arm:hand(ax,ay,1.10,1,mix(mix(ax-31,px,reaching),ax+36,release),mix(mix(ay-64,py,reaching),ay-71,release))}},t,u,ax,ay,1.10,1,'civilian');
  focus('npc_face',ax,ay-130,103,87);focus('contact',px,py,147,106);
  focus('landmark',649,373,267,205);
 }else if(k==='stamp_open_envelope'){
  const press=hcue(.04,.20)*(1-hcue(.21,.35)), grab=hcue(.31,.49);
  const split=hcue(.47,.63), open=hcue(.56,.77), inspect=hcue(.74,.94);
  const ex=mix(556,532,inspect),ey=mix(357,319,inspect), zoom=mix(.94,1.22,inspect);
  const x=mix(670,638,inspect),y=434,z=1.10,d=-1, regrip=hcue(.69,.83);
  const tx=mix(mix(mix(604,ex+12,press),ex-10*zoom,grab),ex-50*zoom,regrip);
  const ty=mix(mix(302+36*press,ey+zoom*(5-53*open),grab),ey+9*zoom,regrip);
  const support=[ex+53*zoom,ey+11*zoom];
  visitor(x,y,'idle',{face:inspect>.52?'panic':'calm',pose:{h:0,tilt:0,
    arm:hand(x,y,z,d,tx,ty),far:hand(x,y,z,d,...support)}});
  hero(296,436,1.10,u>.70?'look':'idle');
  prop('letter',ex,ey,zoom,0,{envelopeOpen:open,waxBreak:split,shownInterior:inspect,
    marked:u>.19,stampText:p.stampText||'DELIVERED',hasInsert:p.envelopeContents==='present'});
  if(u<.36)prop('stamp_handle',tx,ty,.76);
  focus('contact',ex,ey-23*open,158*zoom,115*zoom);
 }else if(k==='show_stamp'){
  visitor(637,442,'salute');hero(321,437,1.12,'look');prop('stamp',485,303,1.43,hcue(.19,.4)*.13);
 }else if(k==='sit_bench'){
  hero(385,399,1.18,'sit',{pose:{tilt:-.12*(1-hcue(.07,.64)),h:12,arm:[50,-65]},face:'happy'});
  prop('badge',481,377,.46,.14);
 }else if(k==='flip_clock'){
  const q=hcue(.48,.87);H(342,434,1.37,mix(490,559,q),315-37*sin(PI*q),'calm');
  prop('clock',550,316,1.22,-.48*sin(PI*q),{clockText:clockDisplay(info.survivalFrame,u,p.clockText||'00:00'),faceDown:q>.66});
 }
 return true;
}
