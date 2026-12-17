// Opt-in state. Never changes the classic empire stats or their validation.
export const survivalLabels = { hp:'HP', stamina:'STAMINA', food:'FOOD', water:'WATER', money:'CASH', heat:'WANTED', infection:'INFECTION', reputation:'REPUTATION', time:'TIME' };
const keys = Object.keys(survivalLabels);
const dict = v => v&&typeof v==='object'&&!Array.isArray(v) ? Object.entries(v) : [];
const int = (v, fallback=0) => Number.isFinite(v) ? Math.max(-9999,Math.min(9999,Math.round(v))) : fallback;
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
const itemKey=k=>typeof k==='string'&&/^[a-z][a-z0-9_]{0,23}$/i.test(k)&&!['constructor','prototype'].includes(k);

export function survivalConfig(raw){
 const config=dict(raw?.stats).filter(([k])=>keys.includes(k)).map(([k,opt])=>{
  const max=limit(int(opt?.max,100),1,9999);
  return [k,{max,start:limit(int(opt?.start,max),0,max)}];
 });
 if(!config.length) return null;
 const stats=Object.fromEntries(config), items=Object.fromEntries(dict(raw?.items).filter(([k])=>itemKey(k)).slice(0,30).map(([k,v])=>[k,limit(int(v),0,99)]));
 return {stats,items};
}
export function initialSurvival(config){
 return {stats:Object.fromEntries(Object.entries(config.stats).map(([k,v])=>[k,v.start])),items:{...config.items}};
}
export function applySurvival(config, before, input){
 const stats={...before.stats}, items={...before.items}, warnings=[];
 const delta=d=>{for(const [k,v] of dict(d)){if(Object.hasOwn(config.stats,k))stats[k]=limit(stats[k]+int(v),0,config.stats[k].max);}};
 delta(input?.delta);
 for(const [k,v] of dict(input?.items).slice(0,30)){
  if(!itemKey(k))continue;
  if(!Object.hasOwn(items,k)&&Object.keys(items).length>=30)continue;
  const n=(items[k]||0)+int(v);
  if(n<0){warnings.push('Không đủ '+k);continue;}
  items[k]=limit(n,0,99);
 }
 for(const effect of (Array.isArray(input?.use)?input.use:[]).slice(0,12)){
  const k=effect?.item;
  if(!itemKey(k))continue;
  if(!(items[k]>0)){warnings.push('Không có '+k+' để dùng');continue;}
  items[k]--; delta(effect.delta);
 }
 const at=input?.displayAtStart===true?0:Number.isFinite(input?.at)?limit(input.at,.08,.9):.38;
 return {before,after:{stats,items},at,warnings};
}

// The prop and HUD consult the same state boundary, including non-default cues.
export function clockDisplay(frame,progress,fallback='00:00'){
 const stats=(progress>=(frame?.at??.38)?frame?.after:frame?.before)?.stats;
 const time=stats?.time;
 return Number.isFinite(time)?String(time).padStart(2,'0')+':00':fallback;
}
