// Preflight uses named facts, the blocking contract and baked state; suggestions aren't findings of fact.
import {WORLD_BLOCKING,WORLD_SETS,TRANSFERS,isWorldBlocking} from './world-blocking.mjs';
import {inspectOnScreen} from './staging-contract.mjs';
import {classifySignificantEvent,longestEventGap,narrativeEventKind,timerResetReason} from './significant-events.mjs';
const norm=v=>typeof v==='string'?v.trim().toLowerCase():'';
const fold=v=>norm(v).normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
const move=new Set(['walk','run','sprint','march','leap','ride','kick','jump','punch']);
const safeList=v=>Array.isArray(v)?v.filter(x=>typeof x==='string').map(norm).filter(Boolean):[];
const worldBeat=b=>b.scene?.startsWith('world_');
export const usesBlocking=(ep,beats)=>ep.meta?.preflight==='v9.5'||beats.some(b=>worldBeat(b)&&(b.params?.blocking||b.continuity?.onScreen!=null));

const objects={
 receive_key:'key',open_locker:'key',wear_jacket:'jacket', show_badge:'badge', show_route:'route', show_deadline:'route', run_crowd:'letter',
 slip_hold:'letter', arrive_repair:'letter', return_letter:'letter', point_address:'route', flip_letter:'route',
 show_warning:'route', show_timer:'clock', choose_crowd:'route', show_clear:'clock', accept_letter:'letter',
 show_stamp:'stamp', flip_clock:'clock', carry_and_follow:'bag', lift_shutter:'shutter', show_at_door:'coffee', point_at_mark:'water_mark', assist_up:'bike', stamp_open_envelope:'letter', pocket_and_leave:'letter', reset_clock:'clock', turn_clock_down:'clock', find_parked_bike:'bike'
};
const visitorBlocks = new Set(['receive_key','return_letter','accept_letter','point_address','show_stamp','lift_shutter','show_at_door','point_at_mark','count_people','assist_up','stamp_open_envelope','pull_from_window','talk_at_counter','companion_waves','knock_with_companion']);
const owns = v=>v==='hero'||v==='visitor';
const isMail = v=>['letter','envelope','dispatch'].includes(norm(v));
const isNote = v=>v==='note'||v==='route';
const worldProps=p=>[norm(p.object),norm(p.prop),norm(p.guestProp),...safeList(p.props)].filter(x=>x&&x!=='none');
function shows(required,shown){
 if(shown.has(required))return true;
 if(isMail(required))return [...shown].some(isMail)||shown.has('note');
 if(isNote(required))return [...shown].some(isNote)||[...shown].some(isMail);
 return false;
}

export function shotSignature(beat){
 const p=beat.params||{};
 return JSON.stringify([
   p.location||WORLD_BLOCKING[p.blocking]?.set||p.locationName||beat.scene,
   p.shot||'auto',p.framing||'auto',p.blocking||p.action||'',
   [...new Set(worldProps(p))].sort()
 ]);
}
const legacyShot=(b,p)=>JSON.stringify([b.scene,p.shot||'auto',p.framing||'auto',p.light||'auto',p.atmosphere||'off',p.layout||'',p.action||'',p.guest||'',p.prop||'']);

export function shotRuns(beats,{blocking=false}={}){
 let count=0, key;
 return beats.map(beat=>{
   const next=blocking&&worldBeat(beat)?shotSignature(beat):legacyShot(beat,beat.params||{});
   if(next!==key||beat.continuity?.keepShot)count=1; else count++;
   key=next;
   return count;
 });
}

function keywordHint(beat){
 const text=fold([beat.text,beat.text_vi].filter(Boolean).join(' '));
 const checks=[
   [/(?:\bpush(?:es|ed)?\b[^.!?]{0,30}\b(?:dispatch|letter|envelope)\s+back\b|(?:tra|day)\s+(?:lai\s+)?(?:phong bi|thu)\s+lai\b)/,'xem có cần thấy cả người đưa và người nhận chuyền thư không'],
   [/(?:\b(?:photo|picture)\b[^.!?]{0,45}\bbadge\b|\bbadge\b[^.!?]{0,50}\b(?:photo|picture)\b|\bthe\b[^.!?]{0,25}\banh\b)/,'xem có cần cận cảnh ảnh trên thẻ không'],
   [/(?:\bdoorway\b[^.!?]{0,50}\bhold(?:s|ing)?\b[^.!?]{0,25}\b(?:cup|coffee)\b|\bo cua\b[^.!?]{0,50}\bcam\b[^.!?]{0,25}\bca phe\b)/,'kiểm tra người đứng ở cửa và vật họ cầm có trong hình không'],
   [/(?:\bpoint(?:s|ed|ing)?\b[^.!?]{0,50}\b(?:water (?:line|mark)|(?:brown )?line\b[^.!?]{0,24}\bwall)\b|\bchi\b[^.!?]{0,24}\bvet\b[^.!?]{0,42}\btuong\b)/,'kiểm tra có thấy người chỉ tay và vết mốc không'],
   [/(?:\bcount(?:s|ed|ing)?\s+(?:each|the|every)\s+(?:person|people|evacuees)\b[^.!?]{0,32}\b(?:came out|passing|passed by|walking past)\b|\bdem (?:tung|moi) nguoi\b[^.!?]{0,32}\b(?:buoc ra|di ra|di qua cua)\b)/,'kiểm tra động tác đếm và người đi qua có xuất hiện không'],
   [/(?:\bhelp(?:s|ed|ing)?\b[^.!?]{0,36}\b(?:a |the )?(?:neighbou?r|person)\b[^.!?]{0,30}\b(?:stairs|steps)\b|\bdo\b[^.!?]{0,32}\bnguoi\b[^.!?]{0,30}\b(?:bac thang|cau thang)\b)/,'kiểm tra có thấy động tác đỡ người lên bậc không'],
 ];
 const match=checks.find(([test])=>test.test(text));
 return match?'Gợi ý dựa trên từ khóa lời kể, chưa đối chiếu hình: '+match[1]+'.':null;
}

function cueValid(cue,beat){
 const parts=(fold(beat.text).match(/[\p{L}\p{N}']+/gu)||[]);
 const key=fold(cue?.[0]), occurrence=cue?.[1]??1;
 return Array.isArray(cue)&&key&&Number.isInteger(occurrence)&&occurrence>0&&parts.filter(x=>x===key).length>=occurrence;
}

const categoryFor={voice:'audio',identity:'continuity',speaker:'audio',costume:'continuity',lighting:'continuity',owner:'continuity',
  'time-reset':'story','event-evidence':'story','event-gap':'story',health:'story'};
export function reviewCut(ep,timeline,{voiced=null,fullAudio=false,suggestUnstructured=true}={}){
 const B=timeline.beats, results=[], blocking=usesBlocking(ep,B), modern=blocking||B.some(narrativeEventKind);
 const add=(i,code,msg,advice=null,level='warning')=>results.push({
   i,beatId:B[i]?.id,code,msg,category:categoryFor[code]||'visual',level,...(advice?{advice}:{})
 });
 const runs=shotRuns(B,{blocking});
 let prev=null,letterOwner=null;
 const expected=norm(ep.meta?.story?.protagonist);
 for(const [i,beat] of B.entries()){
  const c=beat.continuity||{}, p=beat.params||{}, k=p.blocking, valid=isWorldBlocking(k), w=worldBeat(beat);
  const who=norm(c.protagonist);
  if(expected&&who&&who!==expected&&!c.pointOfViewChange)
    add(i,'identity','Vai chính được khai báo là “'+c.protagonist+'”, khác vai chính của tập: “'+ep.meta.story.protagonist+'”.');
  const speaker=norm(beat.speaker)||'narrator';
  const wanted=norm(c.expectedSpeaker);
  if(wanted&&wanted!==speaker)
    add(i,'speaker','Câu này gán cho “'+speaker+'”, nhưng kịch bản yêu cầu “'+c.expectedSpeaker+'”.');

  const required=new Set(safeList(c.props));
  const shown=new Set([norm(p.prop),norm(p.guestProp),...safeList(c.visibleProps)]);
  if(blocking&&w){
   if(k&&!valid)add(i,'action','Không có động tác dàn cảnh “'+k+'” trong trình dựng.','Chọn một hành động được hỗ trợ hoặc dàn cảnh thủ công.','error');
   if(valid&&p.location&&!Object.hasOwn(WORLD_SETS,p.location))
    add(i,'location','Trình dựng không biết bộ cảnh “'+p.location+'”.','Chọn một địa điểm có sẵn.','error');
   if(valid&&objects[k]&&norm(p.object)!==objects[k]){
     add(i,'blocking-prop','Hành động “'+WORLD_BLOCKING[k].label+'” cần đạo cụ “'+objects[k]+'” được khai báo.',
       'Đặt params.object thành “'+objects[k]+'”, rồi xem tay và đạo cụ trong Preview.','error');
   }
   if(valid&&visitorBlocks.has(k)&&!norm(p.visitorName)){
     add(i,'actor','Chưa gán người thứ hai cho “'+WORLD_BLOCKING[k].label+'”.',
       'Điền tên vai phụ trong params.visitorName và kiểm tra họ xuất hiện đúng lúc.','error');
   }
   if(valid&&!norm(p.actorName)&&!who&&!expected){
     add(i,'actor','Cảnh chưa chỉ rõ ai thực hiện hành động chính.','Khai báo vai chính của tập hoặc điền params.actorName.','error');
   }
   if(valid&&p.contactCue!=null&&!cueValid(p.contactCue,beat)){
     add(i,'contact-cue','Mốc chạm không tìm thấy từ và lần xuất hiện đã chọn trong lời nói.',
       'Chọn lại từ có thật trong lời đọc, rồi xem tay và đồ vật đúng lúc chạm.','warning');
   }
   if(valid){
     // Legacy actor props aren't drawn on a blocking shot. "visibleProps" there is a request,
     // not proof: verify the opted-in object's dedicated renderer instead.
     shown.clear();
     if(norm(p.object)===objects[k]||k==='wake_bench'&&['jacket','badge'].includes(p.object)||k==='sit_bench'&&p.object==='badge')shown.add(norm(p.object));
     // These sequences put both the route card and the physical letter on screen.
     if(p.object==='route'&&(k==='show_route'||k==='flip_letter')) shown.add('letter');
     if(k==='talk_at_counter'&&p.object==='letter')shown.add('letter');
     if(['accept_letter','stamp_open_envelope'].includes(k)&&p.object==='letter')shown.add('stamp');
     for(const part of safeList(c.visibleProps))required.add(part);
   }
   const declared=inspectOnScreen(beat);
   for(const item of declared)add(i,item.code,item.msg,item.advice,'warning');
   if(!k&&!c.onScreen?.length&&suggestUnstructured){
     const hint=keywordHint(beat);
     if(hint)add(i,'visual-suggestion',hint,null,'suggestion');
   }
   const transfer=valid&&Object.hasOwn(TRANSFERS,k)?TRANSFERS[k]:null;
   const tracksLetter=norm(p.object)==='letter'||transfer;
   const frame=beat.blockingFrame, before=frame?.before?.owners?.letter, after=frame?.after?.owners?.letter;
   if(valid&&p.owner&&!owns(p.owner)){
     add(i,'owner','Chủ đạo cụ “'+p.owner+'” không phải vai chính hoặc vai phụ.','Dùng hero hoặc visitor.','error');
   }
   if(tracksLetter&&owns(p.owner)&&((owns(before)&&p.owner!==before)||
      (!owns(before)&&owns(letterOwner)&&p.owner!==letterOwner)||transfer&&p.owner!==transfer.initial)&&!norm(c.ownerChangeReason)){
     add(i,'owner','Chủ phong bì được khai báo không khớp với tay đang giữ trước hành động.',
        'So lại cảnh trước; nếu đổi chủ cần thể hiện trao vật hoặc ghi rõ lý do chuyển ngoài khung.','error');
   }
   if(tracksLetter&&owns(after)&&transfer&&after!==transfer.result){
     add(i,'owner','Sau khi chuyền thư, người giữ phong bì không khớp hành động đã chọn.',
       'Xem lại đoạn chạm tay và chủ phong bì sau khi trao.','error');
   }
   if(tracksLetter&&owns(before)&&frame?.after?.owners&&!owns(after)){
     add(i,'owner','Phong bì biến mất khỏi trạng thái ngay trong cảnh.',
       'Giữ phong bì trong tay người nhận hoặc ghi rõ một chuyển động đặt xuống.','error');
   }
   if(owns(after))letterOwner=after;
   else if(tracksLetter)letterOwner=transfer?.result||(owns(p.owner)?p.owner:letterOwner);
  }
  for(const prop of required)if(!(blocking&&w?shows(prop,shown):shown.has(prop))){
    add(i,'prop','Chưa gắn đạo cụ “'+prop+'” cho cảnh này.','Chọn đạo cụ mà trình dựng vẽ được rồi kiểm tra trong Preview.');
  }

  const world=w?beat.scene.split('_')[1]:'';
  const outfit=norm(c.costume)||norm(p.outfit);
  if(prev && world && world===prev.world && !c.costumeChange && outfit && prev.outfit && outfit!=='auto' && prev.outfit!=='auto' && outfit!==prev.outfit)
    add(i,'costume','Trang phục đổi trong cùng thế giới mà chưa đánh dấu đổi đồ.');
  if(prev && world && world===prev.world && !c.timeJump && norm(p.light) && norm(prev.light) &&
    (norm(p.light)==='night')!==(norm(prev.light)==='night') && ![norm(p.light),norm(prev.light)].includes('auto'))
    add(i,'lighting','Ánh sáng nhảy giữa ngày và đêm mà chưa đánh dấu chuyển thời gian.');
  if(runs[i]===(blocking&&w?4:3)&&!c.keepShot)
    add(i,'repeat',(blocking&&w?'Bốn':'Ba')+' câu liền dùng cùng bố cục và hành động; cân nhắc đổi góc hoặc đánh dấu cố ý giữ.');
  const sv=beat.survivalFrame;
  if(sv?.before?.stats?.hp===0&&move.has(norm(p.action))&&!c.ignoreHealth&&sv.after.stats.hp===0)
    add(i,'health','HP đã bằng 0 nhưng cảnh vẫn cho nhân vật vận động.');
  if(modern&&w){
   if(sv?.after?.stats?.time>sv?.before?.stats?.time&&!timerResetReason(beat))
    add(i,'time-reset','Đồng hồ tăng từ '+sv.before.stats.time+' lên '+sv.after.stats.time+' nhưng chưa có lý do.',
       'Nếu câu chuyện thực sự làm đồng hồ trở lại, thêm narrativeEvent.reason. Nếu không, sửa số thời gian.','error');
   if(narrativeEventKind(beat)&&!classifySignificantEvent(beat,{legacy:false})&&!(sv?.after?.stats?.time>sv?.before?.stats?.time&&!timerResetReason(beat)))
    add(i,'event-evidence','Biến cố khai báo thiếu thay đổi cụ thể hoặc không khớp hành động dựng.',
      'Ghi trước/sau hoặc bằng chứng thật trong narrativeEvent; không dùng đẩy góc hay biểu cảm làm biến cố.');
  }
  if(voiced instanceof Set&&!fullAudio&&!c.noVoice&&beat.text?.trim()&&!voiced.has(beat.id))
    add(i,'voice','Câu này chưa có âm đọc khớp với chữ hiện tại.');
  prev={world,outfit,light:p.light};
 }
 if(modern&&B.length){
  const gap=longestEventGap(timeline);
  if(gap.status!=='PASS')add(gap.i,'event-gap','Có '+gap.seconds.toFixed(1)+' giây không thấy thay đổi có hậu quả trong câu chuyện.',
    'Kiểm tra từ câu này và thêm một thay đổi thật, không chỉ đổi góc máy.',gap.status==='FAIL'?'error':'warning');
 }
 return results;
}
