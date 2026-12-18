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
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
const copy=s=>({...s,actors:Object.fromEntries(Object.entries(s.actors).map(([k,v])=>[k,{...v}]))});
export function compileNative(p,previous=null){
 const fail=msg=>{throw Error(msg)};
 const sequence=p?.sequence??null, carry=p?.continue??false, camera=p?.camera??'wide';
 if(sequence!==null&&!id(sequence))fail('Mã chuỗi cảnh không hợp lệ.');
 if(typeof carry!=='boolean')fail('continue phải là true hoặc false.');
 if(!['wide','door_detail'].includes(camera))fail('Góc quay phải là wide hoặc door_detail.');
 const durations=p?.actions;
 if(!Array.isArray(durations)||durations.length<1||durations.length>12)fail('Cần từ 1 đến 12 hành động.');
 let initial,location,vehicle,vehicleId;
 if(carry){
  if(!sequence||previous?.sequence!==sequence)fail('Không có cảnh liền trước hợp lệ cùng chuỗi '+(sequence||'(thiếu mã)')+'.');
  if(['actors','vehicle','location'].some(k=>Object.hasOwn(p,k)))fail('Cảnh nối tiếp phải kế thừa người, xe, bối cảnh; không khai báo lại.');
  ({location,vehicle,vehicleId}=previous);initial=copy(previous.final);
 }else{
  if(!LOCATIONS.includes(p?.location))fail('Bối cảnh không có trong kho.');
  const defs=p.actors;
  if(!defs||typeof defs!=='object'||Array.isArray(defs)||Object.keys(defs).length!==2)fail('Cần 2 nhân vật: một tài xế và một người lên xe.');
  if(!has(VEHICLES,p.vehicle?.model)||!id(p.vehicle?.id))fail('Phương tiện không có trong kho hoặc thiếu mã xe.');
  const actors=Object.create(null);
  for(const [k,v] of Object.entries(defs)){
   if(!id(k)||Object.hasOwn(Object.prototype,k)||!has(PEOPLE,v?.model)||!['curb','driver'].includes(v?.start))fail('Nhân vật hoặc vị trí chưa hợp lệ: '+k);
   actors[k]={model:v.model,position:v.start};
  }
  if(Object.values(actors).filter(v=>v.position==='driver').length!==1)fail('Cần đúng một tài xế.');
  initial={actors,vehicleX:564,seat:null};location=p.location;vehicle=p.vehicle.model;vehicleId=p.vehicle.id;
 }
 let state=initial,total=0;
 const steps=Array.from(durations,(op,i)=>{
  const bad=msg=>fail('Bước '+(i+1)+': '+msg);
  if(!op||!Object.hasOwn(initial.actors,op.actor)||op.target!==vehicleId)bad('Sai mã nhân vật hoặc mã phương tiện.');
  const w=op.weight??1;
  if(!Number.isFinite(w)||w<.5||w>5)bad('Trọng số thời gian phải từ 0,5 đến 5.');
  const from=state,to=copy(from), a=to.actors[op.actor];
  if(op.action==='run_to'){
   if(a.position!=='curb'||to.vehicleX!==564)bad('Chỉ chạy tới xe đang đỗ từ lề đường.');
   a.position='door';
  }else if(op.action==='enter_vehicle'){
   if(a.position!=='door'||op.seat!=='passenger'||to.seat)bad('Phải đứng cạnh cửa và ghế khách còn trống.');
   a.position='passenger';to.seat=op.actor;
  }else if(op.action==='drive_off'){
   if(a.position!=='driver'||!to.seat||to.vehicleX!==564)bad('Cần tài xế và khách đã vào xe trước khi đi.');
   to.vehicleX=1170;
  }else if(op.action!=='hold')bad('Chưa hỗ trợ hành động '+String(op.action).slice(0,48)+'.');
  state=to; const start=total; total+=w; return {op,start,end:total,from,to};
 });
 return {steps,total,initial,final:state,location,vehicle,vehicleId,sequence,camera};
}
export function sampleNative(plan,fraction){
 if(fraction<=0)return {...copy(plan.initial),door:0};
 if(fraction>=1)return {...copy(plan.final),door:0};
 const t=clamp(fraction)*plan.total;
 const s=plan.steps.find(a=>t<a.end)||plan.steps.at(-1);
 const u=clamp((t-s.start)/(s.end-s.start));
 const q=ease(u), a=s.op.actor;
 const state=copy(s.from);
 const actor=state.actors[a];
 let door=0;
 if(s.op.action==='run_to'){actor.running=u<1;actor.approach=q}
 if(s.op.action==='enter_vehicle'){
  door=ease(u/.24)*(1-ease((u-.74)/.26));
  actor.board=ease((u-.32)/.40);
  actor.reach=ease(u/.16)*(1-ease((u-.27)/.25));
  actor.position='door';
 }
 if(s.op.action==='drive_off')state.vehicleX+=q*(s.to.vehicleX-s.from.vehicleX);
 return {...state,door};
}
const isNative=b=>b.scene===SCENE_ID&&b.footage==null;
// Always compile in episode order, including shots earlier than a selected export chapter.
// Non-native/MP4 and invalid shots break a chain instead of borrowing an unrelated state.
export function compileNativeBeats(beats){
 const frames=new Map();let previous=null;
 for(const b of beats){
  if(!isNative(b)){previous=null;continue;}
  try{
   const plan=compileNative(b.params,previous);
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
