import {harborStep,sampleHarbor} from './harbor.mjs';
import {ROAD_SCENE,compileRoad} from './native-road.mjs';
import {initialNativeShop,SHOP_CAMERAS,shopStep,sampleShop} from './native-shop.mjs';
// Pure fixed-order scene state. No clock, media, or DOM dependency: seek and export agree.
export const SCENE_ID='world_interaction';
export const PEOPLE=Object.freeze({
 mina:Object.freeze({outfit:'coast',variant:0,skin:'#f5c79e'}),
 noah:Object.freeze({outfit:'ruins',variant:1,skin:'#aa704e'}),
 linh:Object.freeze({outfit:'office',variant:2,skin:'#e8ae84'}),
});
export const VEHICLES=Object.freeze({
 taxi:Object.freeze({color:'#f7b638',door:'#ffd46b',roof:'taxi',rise:0}),
 van:Object.freeze({color:'#56b49c',door:'#85d9bf',roof:'van',rise:16}),
});
export const LOCATIONS=Object.freeze(['city_block','market_square']);
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const id=k=>typeof k==='string'&&/^[a-z][a-z0-9_]{0,23}$/.test(k);
export const VEHICLE_X=Object.freeze({parked:564,offLeft:-180,offRight:1170});
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
const copy=s=>({...s,...(s.shop?{shop:{...s.shop}}:{}),actors:Object.fromEntries(Object.entries(s.actors).map(([k,v])=>[k,{...v}]))});
export function compileNative(p,previous=null){
 const fail=msg=>{throw Error(msg)};
 const sequence=p?.sequence??null, carry=p?.continue??false, camera=p?.camera??'wide';
 if(sequence!==null&&!id(sequence))fail('Mã chuỗi cảnh không hợp lệ.');
 if(typeof carry!=='boolean')fail('continue phải là true hoặc false.');
 if(!['wide','door_detail',...SHOP_CAMERAS].includes(camera))fail('Góc quay không có trong kho.');
 const durations=p?.actions;
 if(!Array.isArray(durations)||durations.length<1||durations.length>12)fail('Cần từ 1 đến 12 hành động.');
 let initial,location,vehicle,vehicleId;
 if(carry){
  if(!sequence||previous?.sequence!==sequence)fail('Không có cảnh liền trước hợp lệ cùng chuỗi '+(sequence||'(thiếu mã)')+'.');
  if(['actors','vehicle','location','shop'].some(k=>Object.hasOwn(p,k)))fail('Cảnh nối tiếp phải kế thừa người, xe và bối cảnh. Dùng arrive_at để đổi địa điểm.');
  ({location,vehicle,vehicleId}=previous);initial=copy(previous.final);
 }else{
  if(!LOCATIONS.includes(p?.location))fail('Bối cảnh không có trong kho.');
  const defs=p.actors;
  if(!defs||typeof defs!=='object'||Array.isArray(defs)||Object.keys(defs).length!==2)fail('Cần 2 nhân vật: một tài xế và một người lên xe.');
  if(!has(VEHICLES,p.vehicle?.model)||!id(p.vehicle?.id))fail('Phương tiện không có trong kho hoặc thiếu mã xe.');
  const actors=Object.create(null);
  for(const [k,v] of Object.entries(defs)){
   if(!id(k)||Object.hasOwn(Object.prototype,k)||!has(PEOPLE,v?.model)||!['curb','driver',...(p.shop?['asleep']:[])].includes(v?.start))fail('Nhân vật hoặc vị trí chưa hợp lệ: '+k);
   actors[k]={model:v.model,position:v.start};
  }
  if(Object.values(actors).filter(v=>v.position==='driver').length!==1)fail('Cần đúng một tài xế.');
  location=p.location;vehicle=p.vehicle.model;vehicleId=p.vehicle.id;
  const lead=Object.keys(actors).find(k=>actors[k].position!=='driver');
  const shop=initialNativeShop(p.shop,lead);
  initial={actors,vehicleX:VEHICLE_X.parked,vehicleStatus:'parked',seat:null,location,...(shop?{shop}:{})};
 }
 const route=!initial.shop&&(carry?previous.route===true:p.rig==='night'&&!!(p.route||sequence));
 const follow=route&&(carry?previous.follow:p.follow===true);
 const crowd=carry?previous.crowd:route?p.crowd:undefined;
 if(crowd!==undefined&&(!Array.isArray(crowd)||crowd.length>6||crowd.some(n=>
   !has(PEOPLE,n?.model)||!Number.isFinite(n.x)||n.x<0||n.x>960||!['look','point','wave','walk'].includes(n.action))))fail('Sai nhóm người ở chợ.');
 if(carry&&p.crowd!==undefined)fail('Kế thừa nhóm người từ cảnh đầu.');
 if(route&&initial.miles==null)initial.miles=0;
 if(route&&!carry&&p.key17===true)initial.hasKey=true;
 // An arrival is a cut from an already departed car (off the right edge)
 // to the same occupied car entering the next location from the left edge.
 const arrivalIndex=route&&durations[0]?.action==='cruise'?1:0;
 if(durations[arrivalIndex]?.action==='arrive_at'){
  const target=durations[arrivalIndex]?.location;
  if(!carry||initial.vehicleStatus!=='in_transit'||!initial.seat)fail('Cảnh xe đến nơi cần nối ngay sau khi xe đã rời và khách còn ngồi trong xe.');
  if(!LOCATIONS.includes(target)||target===initial.location)fail('Điểm đến phải là bối cảnh khác có trong kho.');
  if(camera!=='wide')fail('Dùng góc toàn cảnh cho lúc xe tới điểm mới.');
  if(!arrivalIndex){location=target;initial={...initial,location,vehicleX:VEHICLE_X.offLeft,vehicleStatus:'arriving'};}
 }
 if(SHOP_CAMERAS.includes(camera)){
  if(!initial.shop)fail('Góc này cần chuỗi cửa tiệm.');
  const lead=initial.actors[initial.shop.lead];
  if(['shop_inside','note_insert','street_sign'].includes(camera)&&lead.position!=='inside')fail('Chỉ quay cửa tiệm sau khi nhân vật đã bước vào.');
  if(['shop_detail','lock_insert','street_sign'].includes(camera)&&initial.location!=='market_square')fail('Góc cửa tiệm chỉ dùng tại chợ.');
  if(['curb_detail','key_insert'].includes(camera)&&!['curb','asleep'].includes(lead.position))fail('Góc vỉa hè hoặc chìa khóa cần nhân vật ở ngoài xe.');
 }
 let state=initial,total=0;
 const steps=Array.from(durations,(op,i)=>{
  const bad=msg=>fail('Bước '+(i+1)+': '+msg);
  if(!op||!Object.hasOwn(initial.actors,op.actor)||(op.target!==vehicleId&&op.target!=='shop'))bad('Sai mã nhân vật hoặc mã phương tiện.');
  const w=op.weight??1;
  if(!Number.isFinite(w)||w<.5||w>5)bad('Trọng số thời gian phải từ 0,5 đến 5.');
  if(op.action==='arrive_at'&&i===1&&arrivalIndex===1){
   location=op.location;state={...state,location,vehicleStatus:'arriving',vehicleX:VEHICLE_X.offLeft};
  }
  const from=state,to=copy(from), a=to.actors[op.actor];
  let station;
  const handled=shopStep(op,a,to,bad);
  if(!handled&&op.target!==vehicleId)bad('Hành động xe cần đúng mã xe.');
  if(from.harbor&&op.action!=='dispatch')bad('Không thể đổi cảnh khi trạm đang hoạt động.');
  if(op.action==='dispatch'){
   if(!route||!from.safe||a.position!=='walked_away'||durations.length!==1)bad('Điều phối cần nối sau khi sơ tán xong.');
   station=harborStep(op,from,to,bad);
  }else if(handled){}else if(op.action==='run_to'){
   if(a.position!=='curb'||to.vehicleStatus!=='parked')bad('Chỉ chạy tới xe đang đỗ từ lề đường.');
   a.position='door';
  }else if(op.action==='enter_vehicle'){
   if(a.position!=='door'||op.seat!=='passenger'||to.seat||to.vehicleStatus!=='parked')bad('Phải đứng cạnh cửa và ghế khách còn trống.');
   a.position='passenger';to.seat=op.actor;
  }else if(op.action==='drive_off'){
   if(a.position!=='driver'||!to.seat||to.vehicleStatus!=='parked')bad('Cần tài xế và khách đã vào xe trước khi đi.');
   to.vehicleX=VEHICLE_X.offRight;to.vehicleStatus='in_transit';
  }else if(op.action==='cruise'){
   if(!route||i!==0||(durations.length>1&&durations[1].action!=='arrive_at')||!carry||!to.seat||a.position!=='driver'||from.vehicleStatus!=='in_transit')bad('Cảnh chạy đêm cần nối sau khi xe rời bến và còn khách.');
   if(!Number.isFinite(op.distance)||op.distance<100||op.distance>6000)bad('Quãng đường phải từ 100 đến 6000.');
   to.miles=(from.miles||0)+op.distance;
  }else if(op.action==='arrive_at'){
   if(i!==arrivalIndex||a.position!=='driver'||from.vehicleStatus!=='arriving'||!to.seat)bad('Xe chỉ được đến điểm mới ở đầu cảnh nối, có tài xế và khách.');
   to.vehicleX=VEHICLE_X.parked;to.vehicleStatus='parked';
  }else if(op.action==='exit_vehicle'){
   if(a.position!=='passenger'||to.seat!==op.actor||to.vehicleStatus!=='parked')bad('Xe phải dừng hẳn và đúng khách đang ngồi mới xuống được.');
   a.position='door';to.seat=null;
  }else if(op.action==='walk_away'){
   if(a.position!=='door'||to.vehicleStatus!=='parked')bad('Khách phải đứng cạnh cửa trước khi đi tiếp.');
   if(camera!=='wide')bad('Dùng góc toàn cảnh để nhìn thấy khách đi tiếp.');
   a.position='walked_away';
  }else if(['blackout','start_beacon','evacuate'].includes(op.action)){
   if(!follow||!crowd?.length||a.position!=='walked_away'||to.location!=='market_square'||to.vehicleStatus!=='parked')bad('Phải đến nhóm người ở chợ trước.');
   if(op.action==='blackout'){
    if(to.blackout)bad('Chợ đã mất điện.');
    to.blackout=true;
   }else if(op.action==='start_beacon'){
    if(!to.blackout||to.lit||!from.hasKey)bad('Cần chìa khóa và chợ mất điện.');
    to.lit=true;to.hasKey=false;
   }else{
    if(!to.lit||to.safe)bad('Cần đèn dẫn đường trước khi sơ tán.');
    to.safe=true;
   }
  }else if(op.action!=='hold')bad('Chưa hỗ trợ hành động '+String(op.action).slice(0,48)+'.');
  if(route&&['arrive_at','drive_off'].includes(op.action))to.miles=(from.miles||0)+to.vehicleX-from.vehicleX;
  state=to; const start=total; total+=w; return {op,start,end:total,from,to,...(station?{station}:{})};
 });


 if(route&&carry&&!previous.route)fail('Bật route ngay từ đầu tuyến.');
 return {steps,total,initial,final:state,location,vehicle,vehicleId,sequence,camera,route,follow,crowd,variant:carry?previous.variant:p.variant};
}
export function sampleNative(plan,fraction){
 if(fraction<=0)return {...copy(plan.initial),door:0,...(plan.steps[0].station?{harbor:plan.steps[0].station}:{})};
 if(fraction>=1)return {...copy(plan.final),door:0};
 const t=clamp(fraction)*plan.total;
 const s=plan.steps.find(a=>t<a.end)||plan.steps.at(-1);
 const u=clamp((t-s.start)/(s.end-s.start));
 const q=ease(u), a=s.op.actor;
 const state=copy(s.from);
 const actor=state.actors[a];
 if(s.station)state.harbor=sampleHarbor(s,u,ease);
 let door=0;
 if(s.op.action==='blackout')state.failure=q;
 if(s.op.action==='start_beacon'){state.insert=ease(u/.56);state.turn=u}
 if(s.op.action==='evacuate')state.exitProgress=u;
 if(s.op.action==='cruise')state.miles=s.from.miles+u*s.op.distance;
 if(s.op.action==='run_to'){actor.running=u<1;actor.approach=q}
 if(s.op.action==='enter_vehicle'){
  door=ease(u/.24)*(1-ease((u-.74)/.26));
  actor.board=ease((u-.32)/.40);
  actor.reach=ease(u/.16)*(1-ease((u-.27)/.25));
  actor.position='door';
 }
 if(s.op.action==='exit_vehicle'){
  door=ease(u/.24)*(1-ease((u-.78)/.22));
  actor.board=1-ease((u-.29)/.43);
  actor.reach=.66*ease((u-.66)/.12)*(1-ease((u-.86)/.14));
  actor.position='door';
 }
 if(s.op.action==='walk_away'){actor.walkProgress=q;actor.walking=true;}
 if(s.op.action==='drive_off'||s.op.action==='arrive_at'){
  const move=s.op.action==='arrive_at'?1-(1-u)**2:plan.route?u*u:q;
  state.vehicleX+=move*(s.to.vehicleX-s.from.vehicleX);
  if(plan.route)state.miles=(s.from.miles||0)+state.vehicleX-s.from.vehicleX;
 }
 sampleShop(s.op,actor,state,u,ease);
 return {...state,door};
}
export const isNative=b=>[SCENE_ID,ROAD_SCENE].includes(b.scene)&&b.footage==null;
// Always compile in episode order, including shots earlier than a selected export chapter.
// Non-native/MP4 and invalid shots break a chain instead of borrowing an unrelated state.
export function compileNativeBeats(beats){
 const frames=new Map();let previous=null;
 for(const b of beats){
  if(!isNative(b)){previous=null;continue;}
  try{
   let prev=!!previous?.road===(b.scene===ROAD_SCENE)?previous:null;
   // A standalone Short can start mid-route. Recompile validated commands
   // only; never trust a serialized final state or add frames to the cut.
   const history=b.params?.routeHistory;
   if(history!==undefined){
    if(b!==beats[0]||b.scene!==SCENE_ID||!b.params.continue||!Array.isArray(history)||!history.length||history.length>256)throw Error('Lịch sử tuyến không hợp lệ.');
    for(const [i,p] of history.entries()){
     if(p?.routeHistory||!!p?.continue!==(i>0))throw Error('Đứt chuỗi tuyến.');
     prev=compileNative(p,prev);
     if(!prev.route)throw Error('Chỉ nối tuyến xe đêm.');
    }
   }
   const plan=b.scene===ROAD_SCENE?compileRoad(b.params,prev):compileNative(b.params,prev);
   frames.set(b,{plan});previous=plan;
  }catch(e){
   frames.set(b,{error:e.message});previous=null;
  }
 }
 return frames;
}
export function nativeBeatErrors(beat,frame=beat.nativeSceneFrame){
 if(!isNative(beat))return [];
 const message=frame?.error??(!frame?compileNativeBeats([beat]).get(beat)?.error:null);
 return message?[(beat.id||'Cảnh')+': '+message]:[];
}
