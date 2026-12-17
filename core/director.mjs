// Preflight is deliberately based on named facts and render state, not guessed story meaning.
const norm=v=>typeof v==='string'?v.trim().toLowerCase():'';
const move=new Set(['walk','run','sprint','march','leap','ride','kick','jump','punch']);
const safeList=v=>Array.isArray(v)?v.filter(x=>typeof x==='string').map(norm).filter(Boolean):[];

export function reviewCut(ep, timeline, {voiced=null,fullAudio=false}={}){
 const results=[], add=(i,code,msg)=>results.push({i,code,msg});
 let prev=null, repeated=0, lastShot='';
 const expected=norm(ep.meta?.story?.protagonist);
 for(const [i,beat] of timeline.beats.entries()){
  const c=beat.continuity||{}, p=beat.params||{};
  const who=norm(c.protagonist);
  if(expected&&who&&who!==expected&&!c.pointOfViewChange)
    add(i,'identity','Vai chính được khai báo là “'+c.protagonist+'”, khác vai chính của tập: “'+ep.meta.story.protagonist+'”.');
  const speaker=norm(beat.speaker)||'narrator';
  const wanted=norm(c.expectedSpeaker);
  if(wanted&&wanted!==speaker)
    add(i,'speaker','Câu này gán cho “'+speaker+'”, nhưng kịch bản yêu cầu “'+c.expectedSpeaker+'”.');
  const required=safeList(c.props), shown=new Set([norm(p.prop),norm(p.guestProp),...safeList(c.visibleProps)]);
  for(const prop of required)if(!shown.has(prop))add(i,'prop','Chưa gắn đạo cụ “'+prop+'” cho cảnh này.');
  const world=beat.scene.startsWith('world_')?beat.scene.split('_')[1]:'';
  const outfit=norm(c.costume)||norm(p.outfit);
  if(prev && world && world===prev.world && !c.costumeChange && outfit && prev.outfit && outfit!=='auto' && prev.outfit!=='auto' && outfit!==prev.outfit)
    add(i,'costume','Trang phục đổi trong cùng thế giới mà chưa đánh dấu đổi đồ.');
  if(prev && world && world===prev.world && !c.timeJump && norm(p.light) && norm(prev.light) &&
    (norm(p.light)==='night')!==(norm(prev.light)==='night') && ![norm(p.light),norm(prev.light)].includes('auto'))
    add(i,'lighting','Ánh sáng nhảy giữa ngày và đêm mà chưa đánh dấu chuyển thời gian.');
  const shot=JSON.stringify([beat.scene,p.shot||'auto',p.framing||'auto',p.light||'auto',p.atmosphere||'off',p.layout||'',p.action||'',p.guest||'',p.prop||'']);
  repeated=shot===lastShot?repeated+1:1;
  if(repeated===3&&!c.keepShot)add(i,'repeat','Ba câu liền dùng cùng bố cục và hành động; cân nhắc đổi góc hoặc đánh dấu cố ý giữ.');
  lastShot=shot;
  if(beat.survivalFrame?.before?.stats?.hp===0&&move.has(norm(p.action))&&!c.ignoreHealth&&beat.survivalFrame.after.stats.hp===0)
    add(i,'health','HP đã bằng 0 nhưng cảnh vẫn cho nhân vật vận động.');
  if(voiced instanceof Set&&!fullAudio&&!c.noVoice&&beat.text?.trim()&&!voiced.has(beat.id))
    add(i,'voice','Câu này chưa có âm đọc khớp với chữ hiện tại.');
  prev={world,outfit,light:p.light};
 }
 return results;
}
