import {harbor} from './harbor.mjs';
import {panel,flood,rescuePose} from './market-rescue.mjs';
import {smooth} from './tools.mjs';
import {routeFrame,boulevard} from './rain-route.mjs';
import {drawKey,shopExterior,drawInterior,drawShopInsert} from './interaction-shop.mjs';
import {SCENE_ID,PEOPLE,VEHICLES,VEHICLE_X,sampleNative} from '../../core/native-actions.mjs';
import {nightStreet,boardingState,taxiPose,outside,seated} from './taxi-rig.mjs';
import {actor} from './actor.mjs';
import {tools,ink} from './tools.mjs';

const path=(g,k,...p)=>g.path(k,ink,3,...p);
function street(g,market){
 const {c,rect,poly,oval,line,grad}=g;
 const grass=market?'#71978a':'#7fa394';
 rect(0,0,960,540,grad(0,430,'#539abf','#f2cb9a'));
 oval(786,116,54,54,'#fff0b2');
 for(let i=0;i<11;i++){const h=75+(i*41%125);rect(i*90,302-h,78,h,'#7296a1')}
 rect(0,295,960,85,grass);
 for(let i=0;i<4;i++){
  const x=26+i*241;
  rect(x,203,166,143,i%2?'#ebc597':'#f0d4b7',3,'#394757',3);
  rect(x-7,208,180,10,market?'#407582':'#59577a',3);
  for(let j=0;j<3;j++){const xx=x+18+j*46;
   rect(xx,229,28,38,'#7399ac',2,'#394757',2);line('#d9ebea',2,xx+4,233,xx+4,260);
   if(market){poly(j%2?'#f9d67c':'#c75956',xx-9,276,xx+36,276,xx+30,296,xx-15,296);}
  }
  rect(x+63,295,38,51,'#3b5262',3);
 }
 if(market){
  for(const x of [264,455,752,931]){
   rect(x-4,294,8,58,'#77594b',2);
   oval(x,285,28,22,'#749e78','#446d5f',2);oval(x-16,290,17,13,'#8db281');
  }
  rect(542,216,96,24,'#f7dc9d',3,'#394757',2);
  g.txt('MARKET',590,228,13,'#394757');
 }
 rect(0,345,960,48,market?'#cda990':'#cdb7a3');rect(0,390,960,5,'#f6ddc5');
 rect(0,395,960,145,grad(395,540,'#525c6c','#363c52'));
 for(let i=0;i<9;i++)rect(i*120-8,510,65,5,'#b8abb0',2);
 c.globalAlpha=.15;rect(0,395,960,5,'#000');c.globalAlpha=1;
}
const ground=448;
function vehicle(g,x,model,door,ride){
 const v=VEHICLES[model],{at,oval,rect,line,poly}=g,rise=v.rise;
 at(x,ground,1,0,()=>{
  oval(0,9,151,13,'#22223870');
  for(const p of [-89,89]){
   oval(p,0,23,23,'#23293a',ink,2);oval(p,0,11,11,'#cbd4df',ink,2);
   at(p,0,1,(ride?.distance??(x-VEHICLE_X.parked))/22,()=>line('#60758a',2,-8,0,8,0));
  }
  if(ride){g.c.translate(0,ride.bounce);g.c.rotate(ride.pitch)}
  path(g,v.color,-147,-22,-142,-57,-111,-72,-82,-108-rise,60,-108-rise,105,-70,138,-57,146,-18,111,-17,102,-28,80,-30,66,-16,-69,-16,-78,-27,-100,-29,-113,-16);
  path(g,'#273d53',-102,-68,-75,-101-rise,-12,-101-rise,-12,-68);
  path(g,'#273d53',-4,-68,-4,-101-rise,55,-101-rise,90,-68);
  poly('#4e7587',-93,-73,-72,-97-rise,-61,-97-rise,-83,-73);
  poly('#4e7587',5,-73,24,-97-rise,40,-97-rise,22,-73);
  if(v.roof==='taxi'){rect(-28,-129,51,20,'#fff0a9',4,ink,2);g.txt('TAXI',-2,-119,11,ink)}
  rect(122,-50,19,10,'#fff2ac',3);rect(-141,-51,11,10,ride?.brake?'#ffed8c':'#ed6868',2);line('#e5e7ed',2,-123,-39,-101,-39);
  if(door>0)rect(-104,-88,88,64,'#212b37',3,ink,2);
 });
}
function face(g,x,y,model){
 const p=PEOPLE[model],{oval,path,line}=g;
 oval(x,y,10,10,p.skin,ink,1.8);
 path(['#2d2546','#5c342b','#92683e'][p.variant],ink,1,x-10,y,x-10,y-7,x-3,y-11,x+9,y-8,x+9,y-3,x-1,y-4,x-4,y);
 line(ink,1.7,x+2,y,x+3,y);
}
function render(ctx,t,p,info){
 const frame=info.nativeSceneFrame;
 if(!frame?.plan)throw Error(frame?.error||'Thiếu trạng thái cảnh tương tác.');
 const {plan}=frame, s=sampleNative(plan,info.u);
 const ride=plan.route&&!s.shop?routeFrame(plan,info.u,s):null;
 const x=ride?ride.x:s.vehicleX;
 const night=p.rig==='night'&&!s.shop&&plan.steps.every(step=>['run_to','enter_vehicle','drive_off'].includes(step.op.action));
 const boarding=(ride||night)&&boardingState(plan,info.u,s);
 const boardingShot=boarding&&!boarding.exit;
 const variant=(plan.variant??p.variant)==='pilot'?'pilot':'courier';
 const door=boarding?boarding.door:s.door;
 const time=info.frame/info.fps;
 const rise=VEHICLES[plan.vehicle].rise;
 const g=tools(ctx);let rescue;
 ctx.save();
 try{
 ctx.scale(2,2);
 if(s.harbor)return harbor(g,s.harbor,time,p.shot);
 const sh=s.shop,lead=sh&&s.actors[sh.lead];
 if(sh&&drawShopInsert(g,s,plan.camera,info.u))return;
 if(sh&&['shop_inside','note_insert'].includes(plan.camera)){drawInterior(g,s,plan.camera,t,info.u);return;}
 if(plan.camera==='curb_detail'){ctx.translate(480,300);ctx.scale(1.9,1.9);ctx.translate(-258,-360);}
 if(plan.camera==='shop_detail'||plan.camera==='street_sign'){ctx.translate(480,290);ctx.scale(1.92,1.92);ctx.translate(-254,-307);}
 if(plan.camera==='door_detail'&&!ride?.tracking){
  ctx.translate(480,270);ctx.scale(1.68,1.68);ctx.translate(-538,-344);
 }
 if(ride?.follow){
  const insert=p.shot==='insert',close=p.shot==='close';
  const scale=insert?3.65:close?2.35:boardingShot?1.43:plan.crowd?1.68:1.82;
  ctx.translate(480,270);ctx.scale(scale,scale);ctx.translate(insert?-373:close?-425:boardingShot?-410:-510,insert?-388:close?-372:boardingShot?-330:-357);
  boulevard(g,ride,time,s.location==='market_square');
  if(s.blackout||s.failure){
   ctx.save();ctx.globalAlpha=.72*(s.failure??1);g.rect(0,0,960,540,'#070b21');ctx.restore();
  }
  if(s.location==='market_square'){
   const travel=.72*(plan.final.miles-ride.distance);
   const people=plan.crowd??[{model:'mina',action:'look',x:302}];
   for(const [i,n] of people.entries()){
    const walk=n.action==='walk',phase=time+i*.74;
    const dx=walk?53*Math.sin(phase*.62):0;
    const direction=walk?Math.sign(Math.cos(phase*.62))||1:n.x>440?-1:1;
    const action=ride.speed>.25&&!walk?'look':n.action;
    const z=walk?.41:i===0?.58:.49;
    const flee=s.safe?1:smooth(((s.exitProgress||0)-i*.12)/.61);
    if(flee===1)continue;
    const px=(n.x+travel+dx)*(1-flee)+536*flee,py=(walk?367:i===0?403:384)*(1-flee)+343*flee;
    actor(g,{...PEOPLE[n.model],action:flee?'run':action},phase,info.u,px,py,z*(1-.64*flee),flee?(n.x>536?-1:1):direction,'civilian');
   }
  }
 }else if(ride&&(!boarding||ride.tracking)){
  if(ride.tracking){
   const scale=plan.camera==='door_detail'?2.84:1.48;
   ctx.translate(480,270);ctx.scale(scale,scale);ctx.translate(-480,-380);
  }
  boulevard(g,ride,time,s.location==='market_square');
  if(!ride.tracking&&s.location==='market_square'){
   actor(g,{...PEOPLE.mina,action:'look',outfit:'coast'},time,info.u,282,403,.58,1,'civilian');
  }
 }else if(boarding){
  ctx.translate(480,270);ctx.scale(1.43,1.43);ctx.translate(-410,-330);
  nightStreet(g,time);
  g.poly('#ffeda044',x+135,388,x+352,419,x+342,446,x+135,398);
 }else street(g,s.location==='market_square');
 if(sh){
  shopExterior(g,s);
  if(s.location==='city_block'){
   g.rect(176,371,102,9,'#694d57',3,ink,2);g.line(ink,4,192,379,189,389);g.line(ink,4,261,379,258,389);
  }
 }
 vehicle(g,x,plan.vehicle,door,ride);
 if(ride){ctx.translate(x,ground+ride.bounce);ctx.rotate(ride.pitch);ctx.translate(-x,-ground)}
 // Faces are seen through distinct windows; the exterior body hides seated limbs.
 for(const a of Object.values(s.actors)){
  if(a.position==='driver')face(g,x+37,ground-88-rise*.6,a.model);
  else if((ride||boarding)&&(a.position==='passenger'||boarding?.board>=.97)){
   ctx.save();ctx.beginPath();ctx.rect(x-81,ground-101-rise,67,33+rise);ctx.clip();
   seated(g,x-52,ground-88-rise*.6,variant);
   ctx.restore();
  }
  else if(!boarding&&(a.position==='passenger'||a.board>=.82))face(g,x-52,ground-88-rise*.6,a.model);
 }
 const hinge=x-17, handle=x-91, frontY=ground-46;
 if(!door){
  g.line('#332e3d',2,x-106,ground-66,x-106,ground-28,hinge,ground-28,hinge,ground-66);
  g.line(ink,3,handle-5,frontY,handle+5,frontY);
 }
 for(const a of Object.values(s.actors)){
  if(a.position==='driver'||a.position==='passenger'||a.position==='inside')continue;
  if(boarding||ride){
   const transfer=boarding||{board:0,reach:0,door:0,handle:[x-91,402]};
   if(transfer.board>=.97)continue;
   let pose=taxiPose(x,a,transfer,time,variant,rise);
   if((s.hasKey&&s.location==='market_square')||s.blackout||s.failure)pose=rescue=rescuePose(pose,s);
   ctx.save();
   if(transfer.board>0){
    ctx.beginPath();ctx.rect(0,0,x-101,540);ctx.rect(x-101,ground-100-rise,85,100+rise-68*Math.min(1,transfer.board/.8));ctx.clip();
   }
   outside(g,pose);ctx.restore();continue;
  }
  if(a.board>=.82)continue;
  const q=a.board??0, r=a.reach??0;
  const away=a.position==='walked_away'?1:a.walkProgress??0;
  const entry=a.enterShop??0,isLead=a===lead,asleep=a.position==='asleep',waking=a.wake??0;
  const aX=asleep?214+16*waking:a.position==='curb'?230+(x-118-230)*(a.approach??0):x-118+65*q-220*away+16*entry;
  const aY=asleep?369+83*waking:ground+5-q*36-57*away-23*entry,dir=a.walking||away>0&&!a.reachShop&&!entry?-1:1;
  // Wrist meets the rear door handle before the body ducks into the opening.
  const shopReach=a.reachShop??0;
  const style={...PEOPLE[a.model],action:asleep?'sleep':a.running?'run':a.walking||entry?'walk':'idle',
   face:asleep&&waking<.24?'sleep':'calm',
   pose:asleep?{h:-25*(1-waking),tilt:-1.46*(1-waking),arm:[30,-49]}:shopReach?{h:0,tilt:.15*shopReach,arm:[21+38*shopReach,-57-29*shopReach]}:(q||r)?{h:12*q,tilt:.36*q,arm:[22+22*r,-51-8*r]}:undefined};
  if(entry>0)ctx.globalAlpha=Math.max(.15,1-.78*entry);
  if(q>0){
   ctx.save();ctx.beginPath();ctx.rect(0,0,x-101,540);ctx.rect(x-101,ground-100,85,100);ctx.clip();
   actor(g,style,t,info.u,aX,aY,.69,dir,'civilian');ctx.restore();
  }else actor(g,style,t,info.u,aX,aY,.69*(1-.20*entry),dir,'civilian');
  ctx.globalAlpha=1;
  if(isLead&&sh.key==='hand'&&shopReach>0)drawKey(g,aX+39,aY-50,.48,0);
 }
 if(door>0){
  const tip=boarding?boarding.handle[0]-17:x-106-34*door;
  path(g,VEHICLES[plan.vehicle].door,hinge,ground-70,tip,ground-65+33*door,tip,ground-27+27*door,hinge,ground-28);
  g.line(ink,3,tip+12,ground-46+29*door,tip+22,ground-46+29*door);
 }
  if(rescue||s.hasKey&&s.location==='market_square'){
   ctx.save();ctx.translate(.72*(plan.final.miles-ride.distance),0);panel(g,s,rescue);ctx.restore();
   flood(g,s,time);
  }
  if(boarding?.reach>.995)g.oval(...boarding.handle,4,4,'#fff9ed',ink,1);
 }finally{ctx.restore()}
}
export default {name:'Dựng bằng JSON',scenes:[{id:SCENE_ID,name_vi:'Tương tác · Lên xe',dur:8,doc:'Đổi nhân vật và phương tiện; chạy tới xe, lên ghế khách, tài xế lái đi. Dùng params.location, actors, vehicle, actions.',params:{},render}]};
