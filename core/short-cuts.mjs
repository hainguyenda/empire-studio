import {bake} from './bake.mjs';
import {layout} from './voice.mjs';
import {classifySignificantEvent} from './significant-events.mjs';
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const slug=v=>String(v||'episode').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,50);
const duration=ep=>{const t=bake(ep,{words:layout(ep.beats,{},{short:true}).words});return t.frames/t.fps;};
const autoLabel=['Beginning','Turning point','Final choice'];
const MIN=5, MAX=9, MAX_SECS=57;
const opening = new Set(['setup','time','arrival','decision','warning','context']);
const turning = new Set(['decision','transfer','evacuation','warning','obstacle','reveal','time','outcome']);
const closing = new Set(['outcome','reveal']);
const different=(x,y)=>x!=null&&y!=null&&JSON.stringify(x)!==JSON.stringify(y);
const kindOf=o=>typeof o==='string'?o:o?.type||o?.kind;

function evidence(beat, source) {
 const p=beat.params||{}, c=beat.continuity||{};
 const item=beat.narrativeEvent??p.narrativeEvent??c.narrativeEvent;
 const event=kindOf(item), cir=p.action;
 const frame=source?.survivalFrame;
 const data={...beat,...(frame?{survivalFrame:frame}:{}),narrativeEvent:item};
 const consequential=classifySignificantEvent(data,{legacy:false});
 const types=new Set(consequential?[consequential.kind]:[]);
 const orientation=new Set(['setup','arrival','context','resolution']);
 if(orientation.has(event))types.add(event);
 // A disclosure, actual loss, or payoff can also be recorded as a before/after
 // change. Delegate validation of that evidence to the reusable event rules.
 if(['reveal','obstacle'].includes(event)||item?.phase==='payoff'){
  const verified=classifySignificantEvent({...data,narrativeEvent:{...item,kind:'outcome'}},{legacy:false});
  if(verified)types.add(item?.phase==='payoff'?'outcome':event);
 }
 // Older structured projects can prove an obstacle through a real state loss.
 // A countdown or different camera angle alone still cannot close a Short.
 if(frame && different(frame.before?.stats?.hp,frame.after?.stats?.hp))types.add('obstacle');
 if(frame && different(frame.before?.items,frame.after?.items))types.add('transfer');
 if(cir==='wake'||cir==='arrive'||cir==='enter')types.add('setup');
 return {types,arc:clean(item?.arc??c.arc,48),label:clean(item?.title??item?.label,90)};
}

function shortRange(ep, timeline, marker, i, marked=false){
 const beats=ep.beats||[], a=Number(marker.from)-1,b=Number(marker.to)-1, n=b-a+1;
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=beats.length||n<MIN||n>MAX)return null;
 const source=timeline?.beats||[], first=source[a], last=source[b];
 const secs=first?.id===beats[a].id&&last?.id===beats[b].id&&timeline?.fps>0
  ? Math.max(0,(last.f1-first.f0)/timeline.fps)
  : duration({...ep,meta:{...ep.meta,format:'short'},beats:beats.slice(a,b+1)});
 if(secs>MAX_SECS)return null;
 const title=clean(marker.title,90)||autoLabel[i]||'Short',
  hook=clean(marker.hook,72)||clean(beats[a].text,72), payoff=clean(marker.payoff,72)||clean(beats[b].text,72);
 if(!hook||!payoff)return null;
 return {key:a+':'+b,a,b,title,hook,payoff,marked,secs};
}

// from/to match author markers (both 1-based and inclusive).
export function manualShortCandidate(ep, timeline, from, to){
 return shortRange(ep,timeline,{from,to,title:'Short '+from+'–'+to},0);
}
const overlap=(a,b)=>Math.max(0,Math.min(a.b,b.b)-Math.max(a.a,b.a)+1)/Math.min(a.b-a.a+1,b.b-b.a+1);
const any=(types,allowed)=>[...types].some(t=>allowed.has(t));
export function shortCandidatesReport(ep,timeline){
 const beats=ep.beats||[], out=[], seen=new Set(), candidates=[];
 // Normalize the source once. Auto search may compare many possible endings;
 // avoid re-baking each range if the preview is currently scoped to one chapter.
 const complete=timeline?.beats?.length===beats.length&&timeline.beats[0]?.id===beats[0]?.id;
 const whole=complete?timeline:beats.length?bake(ep):null, source=whole?.beats||[];
 if(Array.isArray(ep.meta?.shortCuts))ep.meta.shortCuts.slice(0,8).forEach((m,i)=>{
  const cut=m&&shortRange(ep,whole,m,i,true);if(cut&&!seen.has(cut.key)){out.push(cut);seen.add(cut.key);}
 });
 if(out.length>=3)return {cuts:out.slice(0,3),message:''};
 const byId=new Map(source.map(b=>[b.id,b]));
 const cues=beats.map((beat,i)=>{
  const cue=evidence(beat,byId.get(beat.id));
  // A wide first view of a distinct place can establish location, not climax.
  const location=beat.params?.location??beat.continuity?.location??beat.scene;
  const prev=beats[i-1], previous=prev&&(prev.params?.location??prev.continuity?.location??prev.scene);
  if(beat.params?.shot==='wide'&&location!==previous)cue.types.add('setup');
  return cue;
 });
 for(let a=0;a<beats.length;a++){
  const start=cues[a], startAfter=cues[a+1];
  if(!any(start.types,opening)&&!startAfter?.types.has('setup'))continue;
  for(let b=a+MIN-1;b<Math.min(beats.length,a+MAX);b++){
   const end=cues[b], prior=cues[b-1];
   const payoff=any(end.types,closing)?end:any(prior.types,closing)&&end.types.has('resolution')?prior:null;
   if(!payoff||start.arc&&payoff.arc&&start.arc!==payoff.arc)continue;
   const turns=cues.slice(a+1,payoff===end?b:b-1).filter(c=>any(c.types,turning)&&(!payoff.arc||!c.arc||payoff.arc===c.arc));
   if(!turns.length)continue;
   const cut=shortRange(ep,whole,{from:a+1,to:b+1,
    title:payoff.label||start.label||'Gợi ý câu '+(a+1)+'–'+(b+1)},candidates.length);
   if(!cut||seen.has(cut.key))continue;
   const score=4+Math.min(3,turns.length)+3*Number(!!start.arc&&start.arc===payoff.arc)
    +2*Number(start.types.has('setup'))+Number(payoff===end)+Number(turns.some(c=>c.types.has('decision')||c.types.has('obstacle')))
    -Math.abs((b-a+1)-6)*.3;
   candidates.push({...cut,score});
  }
 }
 candidates.sort((x,y)=>y.score-x.score||x.a-y.a||x.b-y.b);
 for(const cut of candidates){
  if(out.length>=3)break;
  if(out.some(prev=>overlap(prev,cut)>.2))continue;
  out.push(cut);
 }
 const allCuts=[...out.filter(c=>c.marked),...out.filter(c=>!c.marked).sort((x,y)=>x.a-y.a||x.b-y.b)];
 return {cuts:allCuts,message:out.length>=3?'':beats.length<MIN?'Cần ít nhất 5 câu để tách Short.':
  'Chưa đủ đoạn khác nhau có mở đầu, biến cố và kết quả rõ trong 5–9 câu. Anh có thể chọn câu đầu và câu cuối thủ công.'};
}
export function shortCandidates(ep,timeline){
 return shortCandidatesReport(ep,timeline).cuts;
}

export function makeShortProject(ep, candidate, titles={}, timeline){
 const {a,b}=candidate;
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=ep.beats.length||b-a+1<MIN||b-a+1>MAX)throw Error('Short cần 5–9 câu');
 const slice=ep.beats.slice(a,b+1), copy=JSON.parse(JSON.stringify(ep));
 const title=clean(titles.title,90)||candidate.title,hook=clean(titles.hook,72),payoff=clean(titles.payoff,72);
 if(!hook||!payoff)throw Error('Nhập câu mở và câu chốt.');
 const sourceKey=slug(ep.meta.episode_id||ep.meta.title), suffix='_'+(a+1)+'_'+(b+1);
 copy.meta={...copy.meta,episode_id:'short_'+sourceKey+suffix,short_id:'cut_'+sourceKey+suffix,
  title,title_vi:'',format:'short',hook_text:hook,end_text:payoff,end_sub:'',chapter_card:'none',cut_source:{episode_id:ep.meta.episode_id,start:a+1,end:b+1}};
 delete copy.meta.shortCuts;
 copy.chapters=[{...copy.chapters.find(ch=>ch.id===slice[0].chapter),id:'ch01',index:1,title}];
 copy.beats=copy.beats.slice(a,b+1).map(beat=>{
  delete beat._voiceText;delete beat.take5;
  return {...beat,chapter:'ch01'};
 });
 // A chapter-only preview may index its timeline differently than the Long.
 // Seed the Short from the matching source line, never from the chapter-local index.
 const ids=new Set(slice.map(beat=>beat.id));
 const beforeCut=timeline?.beats?.some(beat=>beat.id===slice[0].id)?timeline:bake(ep);
 const sourceBeat=beforeCut.beats.find(beat=>beat.id===slice[0].id);
 const owners=beforeCut.beats.find(beat=>ids.has(beat.id)&&beat.blockingFrame)?.blockingFrame.before.owners;
 if(sourceBeat?.nativeSceneFrame?.plan?.route&&slice[0].params?.continue){
  const history=[];
  for(let i=a-1;i>=0;i--){
   const prior=ep.beats[i];
   if(prior.scene!=='world_interaction'||prior.footage!=null)break;
   const p=structuredClone(prior.params);
   const prefix=p.routeHistory; delete p.routeHistory;
   history.unshift(p);
   if(prefix){history.unshift(...prefix);break}
   if(!p.continue)break;
  }
  if(history.length)copy.beats[0].params.routeHistory=history;
  if(!copy.beats[0].params.routeHistory||copy.beats[0].params.routeHistory.length>256)throw Error('Không đủ lịch sử tuyến để cắt Short.');
 }
 if(owners)copy.meta.blockingInitial={...copy.meta.blockingInitial,owners:{...owners}};
 if(copy.meta.survival && sourceBeat?.survivalFrame){
  const before=sourceBeat.survivalFrame.before;
  for(const [key,v] of Object.entries(before.stats))if(copy.meta.survival.stats?.[key])copy.meta.survival.stats[key].start=v;
  copy.meta.survival.items={...before.items};
 }
 if(sourceBeat?.before)copy.initial_stats={...sourceBeat.before};
 const estimated=duration(copy);
 if(estimated>60)throw Error('Ước tính quá 60 giây. Chọn đoạn ngắn hơn.');
 return {project:copy,originalIds:slice.map(x=>x.id),estimated};
}
