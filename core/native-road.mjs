// Road story sequences use independent state and a shared cast/prop vocabulary.
export const ROAD_SCENE='world_road_story';
export const ROAD_CARS=Object.freeze(['coral_coupe','cream_cab','teal_van']);
export const ROAD_PEOPLE=Object.freeze(['coast_hero','cab_driver','market_guest']);
export const ROAD_AREAS=Object.freeze(['neon_coast','harbor']);
const SETUPS={
 closed_road:{lead:'driver',npc:'absent',car:'stopped',gate:'closed',lights:false,fare:false,pocket:false},
 cab_stop:{lead:'passenger',npc:'driver',car:'moving',gate:'none',lights:false,fare:false,pocket:false},
 roadside_help:{lead:'driver',npc:'trapped',car:'moving',gate:'closed',lights:false,fare:false,pocket:false},
};
const clone=x=>({...x});
const id=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,23}$/.test(s);
const ORDERS={
 closed_road:['wake_at_wheel','face_barrier','open_car_door','step_from_car','run_on_sidewalk'],
 cab_stop:['ride_in_cab','see_lights','brake_cab','tap_meter_check_pocket','show_empty_pocket'],
 roadside_help:['drive_return_car','spot_driver_in_mirror','recognize_driver','turn_back_to_help','lift_barrier_and_free','give_driver_a_ride'],
};
const steps={
 wake_at_wheel:s=>{},
 face_barrier:s=>{s.car='blocked'},
 open_car_door:s=>{s.door=true},
 step_from_car:s=>{s.lead='outside';s.door=false},
 run_on_sidewalk:s=>{s.lead='past_gate'},
 ride_in_cab:s=>{},
 see_lights:s=>{s.lights=true},
 brake_cab:s=>{s.car='stopped'},
 tap_meter_check_pocket:s=>{s.fare=true},
 show_empty_pocket:s=>{s.pocket=true},
 drive_return_car:s=>{},
 spot_driver_in_mirror:s=>{s.seen=true},
 recognize_driver:s=>{s.recognized=true},
 turn_back_to_help:s=>{s.car='beside_taxi';s.lead='outside'},
 lift_barrier_and_free:s=>{s.gate='open';s.npc='outside'},
 give_driver_a_ride:s=>{s.car='departed';s.lead='driver';s.npc='passenger'},
};
export function compileRoad(p,prior){
 const fail=m=>{throw Error(m)};
 if(!id(p?.sequence))fail('Thiếu mã chuỗi cảnh đường phố.');
 if(p.continue!=null&&typeof p.continue!=='boolean')fail('continue phải là true hoặc false.');
 let desc,initial,cursor;
 if(p.continue){
  if(prior?.sequence!==p.sequence)fail('Thiếu cảnh đường phố liền trước cùng chuỗi.');
  if(Object.hasOwn(p,'setup'))fail('Không khai báo lại xe hoặc vai giữa chuỗi.');
  ({desc,cursor}=prior);initial=clone(prior.final);
 }else{
  const d=p.setup;
  if(!d||!Object.hasOwn(SETUPS,d.layout)||!ROAD_AREAS.includes(d.area))fail('Chọn bố cục và địa điểm đường phố có trong app.');
  if(!ROAD_CARS.includes(d.vehicle)||!ROAD_CARS.includes(d.otherVehicle)||!ROAD_PEOPLE.includes(d.lead)||!ROAD_PEOPLE.includes(d.npc)||d.lead===d.npc)fail('Kiểm hai vai và mẫu xe trong kho.');
  if(d.layout==='cab_stop'&&(!Number.isInteger(d.fare)||d.fare<1||d.fare>99))fail('Giá cước taxi phải từ 1 đến 99.');
  if(d.look!=null&&!['graphic','cinematic'].includes(d.look))fail('Phong cách cảnh đường phố không có trong app.');
  if(d.look==='cinematic'&&(d.area!=='neon_coast'||d.lead!=='coast_hero'||d.npc!=='cab_driver'||
   d.vehicle!==(d.layout==='cab_stop'?'cream_cab':'coral_coupe')||d.otherVehicle!==(d.layout==='cab_stop'?'coral_coupe':'cream_cab')))
   fail('Hình bản mẫu dùng đúng vai và xe gốc; chọn graphic nếu thay vai hoặc xe.');
  desc={...d};initial=clone(SETUPS[d.layout]);cursor=0;
 }
 const order=ORDERS[desc.layout];
 if(order[cursor]!==p.action||!Object.hasOwn(steps,p.action))fail('Sai thứ tự cảnh. Cần '+(order[cursor]??'kết thúc chuỗi')+'.');
 const final=clone(initial);steps[p.action](final);
 return {road:true,sequence:p.sequence,action:p.action,desc,initial,final,cursor:cursor+1};
}
export const roadActions=layout=>[...(ORDERS[layout]??[])];

const ART_BOUNDS = {
 closed_road:[0,2.7333333333,5.7,7.5666666667,11.1,15.74],
 cab_stop:[0,2.8,5.6,8.37,12.23,15.72],
 roadside_help:[0,3.4,7.47,11.1,15.76,20.1,22.28],
};
export function roadArtTime(plan,u){
 const bounds=ART_BOUNDS[plan.desc.layout],i=plan.cursor-1;
 return bounds[i]+(bounds[i+1]-bounds[i])*Math.max(0,Math.min(.999999,u));
}

// Timing is scoped to an unbroken sequence of cinematic shots.
function roadReferenceBounds(ep){
 if(ep.meta?.format!=='short'||!ep.beats?.length||
 !ep.beats.every(b=>b.scene===ROAD_SCENE&&b.footage==null))return null;
 const first=ep.beats[0].params, bounds=ART_BOUNDS[first?.setup?.layout];
 if(first?.setup?.look!=='cinematic'||!bounds||bounds.length!==ep.beats.length+1)return null;
 let plan=null;
 for(const [i,b] of ep.beats.entries()){
  try{plan=compileRoad(b.params,plan);}catch{return null;}
  if(plan.sequence!==first.sequence||plan.cursor!==i+1)return null;
 }
 return bounds;
}

export function roadReferenceSpans(ep){
 const bounds=roadReferenceBounds(ep);
 return bounds&&bounds.slice(1).map((end,i)=>end-bounds[i]);
}

// Silent previews use the reference cut points. For per-line voice the mixer
// uses the same minimum shot spans without stretching or changing a recording.
export function roadReferenceWords(ep){
 const bounds=roadReferenceBounds(ep);
 if(!bounds)return null;
 const fps=ep.meta.fps||30, words=[];
 for(const [i,b] of ep.beats.entries()){
  const tokens=String(b.text??'').trim().split(/\s+/).filter(Boolean),a=bounds[i],z=bounds[i+1];
  if(!tokens.length)return null;
  const start=a+(i===0?.18:2/fps),end=z-(i===ep.beats.length-1?.4:.12);
  if(end<=start)return null;
  const width=tokens.reduce((s,w)=>s+w.length+2,0);let pos=start;
  for(const word of tokens){const stop=pos+(end-start)*(word.length+2)/width;words.push({word,start:pos,end:stop});pos=stop;}
 }
 return words;
}
