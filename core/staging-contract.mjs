// Explicit author intent is checked against capabilities of the chosen choreography, not inferred
// from the narration, a name field alone or a background NPC count.
import {isWorldBlocking} from './world-blocking.mjs';

const capabilities = {
  receive_key:{hero:['receive_object'],visitor:['pass_object']},
  open_locker:{hero:['unlock']},
  wake_bench:{hero:['wake']}, wear_jacket:{hero:['put_on_jacket']}, show_badge:{hero:['hold_object']},
  exit_diner:{hero:['exit']}, show_route:{hero:['hold_object']}, show_deadline:{hero:['hold_object']},
  run_crowd:{hero:['run','hold_object']}, slip_hold:{hero:['slip','hold_object']}, arrive_repair:{hero:['arrive','hold_object']},
  return_letter:{hero:['knock','receive_object'],visitor:['return_object']},
  point_address:{hero:[],visitor:['point_at_address']}, show_alarm:{hero:['point']}, flip_letter:{hero:['turn_object']},
  show_warning:{hero:['hold_object']}, choose_path:{hero:['look']}, call_crowd:{hero:['call_out']},
  show_timer:{hero:['hold_object']}, choose_crowd:{hero:['point']}, clear_street:{hero:['run']},
  show_clear:{}, accept_letter:{hero:['pass_object'],visitor:['receive_object']},
  show_stamp:{hero:['look'],visitor:['salute']}, sit_bench:{hero:['sit']}, flip_clock:{hero:['turn_object']},
  carry_and_follow:{},
  lift_shutter:{hero:['look'],visitor:['lift_shutter']},
  show_at_door:{hero:['look'],visitor:['hold_object']},
  point_at_mark:{hero:['look'],visitor:['point_at_mark']},
  count_people:{visitor:['count_people']},
  assist_up:{visitor:['assist_up'],neighbor:['be_assisted']},
  stamp_open_envelope:{hero:[],visitor:['stamp_open_envelope']},
  pocket_and_leave:{hero:['pocket_and_leave']}, pull_from_window:{hero:['pull_from_window'],visitor:['exit_window']},
  talk_at_counter:{hero:['look'],visitor:['talk']},
  reset_clock:{}, turn_clock_down:{hero:['turn_object']}, find_parked_bike:{hero:['look']},
  companion_waves:{hero:[],visitor:['wave']}, knock_with_companion:{hero:['knock'],visitor:['wait']},

};
const roleLabels={hero:'vai chính',visitor:'vai phụ',neighbor:'người được giúp'};
const actionLabels={
  hold_object:'cầm đồ vật',point_at_mark:'chỉ vào vết mốc',count_people:'đếm người',
  assist_up:'đỡ người lên',be_assisted:'được đỡ lên',stamp_open_envelope:'đóng dấu và mở thư',
};
const clean=v=>typeof v==='string'?v.trim():'';
const fold=v=>clean(v).toLocaleLowerCase('vi').normalize('NFC');
const requiredIdentity = (role,p) => clean(role==='hero'?p.actorName:role==='visitor'?p.visitorName:p.neighborName);
const actionReady=(beat,role,action)=>{
  const p=beat.params||{},k=p.blocking;
  if(['receive_key','open_locker'].includes(k))return p.object==='key'&&!!beat.blockingFrame?.result;
  if(['return_letter','accept_letter'].includes(k)&&role!=='hero'){
    return p.object==='letter'&&(!beat.blockingFrame||Boolean(beat.blockingFrame.result));
  }
  if(['return_letter','accept_letter'].includes(k)&&['receive_object','pass_object'].includes(action)){
    return p.object==='letter'&&(!beat.blockingFrame||Boolean(beat.blockingFrame.result));
  }
  if(k==='show_badge'&&action==='hold_object')return p.object==='badge';
  if(k==='show_at_door'&&action==='hold_object')return p.object==='coffee';
  if(k==='point_at_mark'&&action==='point_at_mark')return p.object==='water_mark';
  if(k==='stamp_open_envelope'&&action==='stamp_open_envelope')return p.object==='letter';
  return true;
};

export function inspectOnScreen(beat){
  const authored=beat.continuity?.onScreen;
  if(authored==null)return [];
  if(!Array.isArray(authored))return [{
    code:'onscreen-schema',msg:'Khai báo vai phải xuất hiện chưa đúng dạng danh sách.',
    advice:'Trong continuity.onScreen, khai báo từng vai với role và tên hoặc hành động nếu cần.'
  }];
  const p=beat.params||{}, def=isWorldBlocking(p.blocking)&&Object.hasOwn(capabilities,p.blocking)?capabilities[p.blocking]:null;
  const findings=[];
  for(const req of authored){
    const {role,name,action}=req??{};
    if(!Object.hasOwn(roleLabels,role)||name!=null&&!clean(name)||action!=null&&!clean(action)){
      findings.push({code:'onscreen-schema',msg:'Một yêu cầu diễn xuất chưa ghi rõ vai, tên hoặc hành động.',
        advice:'Dùng role: hero, visitor hoặc neighbor. Bỏ trường name hoặc action nếu không cần kiểm tra.'});
      continue;
    }
    const human=clean(name)||roleLabels[role], identity=requiredIdentity(role,p);
    // Generic scenes stage the lead (and maybe a stock guest), but do not bind a named guest to a character.
    const hasRole=def?Object.hasOwn(def,role)&&(role!=='visitor'||Boolean(identity)):(!p.blocking&&role==='hero');
    if(!hasRole || name&&fold(name)!==fold(identity)){
      findings.push({code:'onscreen-actor',msg:'Dàn cảnh chưa gán đúng “'+human+'” phải xuất hiện theo kịch bản.',
        advice:'Chọn dàn cảnh thực sự có vai này và gán đúng tên; NPC nền không thay thế cho vai đã chỉ định.'});
      continue;
    }
    if(action&&(!def?.[role]?.includes(action)||!actionReady(beat,role,action))){
      findings.push({code:'onscreen-action',msg:'Dàn cảnh này chưa có động tác “'+(actionLabels[action]||action)+'” cho “'+human+'”.',
        advice:'Chọn dàn cảnh có đúng hành động và đạo cụ, rồi xem lại đoạn chuyển động trong Preview.'});
    }
  }
  return findings;
}
