export const foldName = text => String(text ?? '').trim().toLowerCase().normalize('NFD').replace(/\p{M}+/gu,'').replace(/đ/g,'d');
const keyFor = (name, group) => 'named:'+group+':'+foldName(name);
const names = [['actorName','Vai chính'],['visitorName','Vai phụ'],['neighborName','Người trong cảnh']];
const safeName = x => typeof x === 'string' ? x.trim().slice(0,100) : '';
const worldId = beat => /^world_(coast|rome|ruins)_/.exec(beat.scene)?.[1];
const groups = {coast:'Neon Coast',rome:'La Mã',ruins:'Hậu tận thế'};
function named(beat) {
 const world = worldId(beat);
 if (!world) return [];
 return names.flatMap(([field,role])=>{
  const name=safeName(beat.params?.[field]);
  const group=groups[world];
  if(!name)return [];
  return [{id:keyFor(name,group),name,group,role,portrait:{type:'world',world,field,outfit:beat.params?.outfit}}];
 });
}
export function onScene(ep,beat,fixedByScene=()=>[]) {
 if(!beat)return [];
 const entries=Object.entries(ep.cast||{});
 const used=new Set((beat.characters||[]).map(c=>String(c.who||'').replace(/@alt$/, '')));
 return [
  ...named(beat),
  ...entries.filter(([id])=>used.has(id)).map(([id,c])=>({id:'project:'+id,name:safeName(c.name)||id,group:'Tạo hình dự án',role:'Có trong cảnh',portrait:{type:'project',id}})),
  ...fixedByScene(beat)
 ].filter((c,i,a)=>a.findIndex(v=>v.id===c.id)===i);
}
export function collectScenes(ep,fixedByScene) {
 const seen=new Map();
 ep.beats.forEach((beat,i)=>{
  for(const who of onScene(ep,beat,fixedByScene)){
   if(!seen.has(who.id))seen.set(who.id,{...who,first:i,count:0});
   seen.get(who.id).count++;
  }
 });
 return seen;
}
export function pinnedCast(ep){
 if(!Array.isArray(ep.meta.workspace_cast))return [];
 const used = new Set();
 return ep.meta.workspace_cast.flatMap(x=>{
  if(!x||typeof x.id!=='string'||x.id.length>180||used.has(x.id)||!safeName(x.name))return [];
  used.add(x.id);
  return [{id:x.id,name:safeName(x.name),group:safeName(x.group)||'Đã chọn'}];
 }).slice(0,200);
}
export function toggleCast(ep,who){
 const old=pinnedCast(ep);
 const item = {id:who.id,name:who.name,group:who.group};
 ep.meta.workspace_cast = old.some(x=>x.id===item.id)
  ?old.filter(x=>x.id!==item.id):old.length<200?[...old,item]:old;
 if(!ep.meta.workspace_cast.length)delete ep.meta.workspace_cast;
 return pinnedCast(ep).some(x=>x.id===item.id);
}
