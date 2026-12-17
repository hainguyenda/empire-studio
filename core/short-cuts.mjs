import {bake} from './bake.mjs';
import {layout} from './voice.mjs';
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const slug=v=>String(v||'episode').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,50);
const duration=ep=>{const t=bake(ep,{words:layout(ep.beats,{},{short:true}).words});return t.frames/t.fps;};
const autoLabel=['Beginning','Turning point','Final choice'];

export function shortCandidates(ep,timeline){
 const beats=ep.beats||[], out=[], seen=new Set(), source=timeline?.beats||[];
 const timeFor=(a,b)=>source[a]&&source[b]?Math.max(0,(source[b].f1-source[a].f0)/timeline.fps):0;
 function push(c,i,marked){
  const a=+c.from-1,b=+c.to-1;
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=beats.length||b-a<4||b-a>8)return;
  const k=a+':'+b;if(seen.has(k)||timeFor(a,b)>57)return;
  seen.add(k);
  const title=clean(c.title,90)||autoLabel[i]||'Short', hook=clean(c.hook,72)||clean(beats[a].text,72),
   payoff=clean(c.payoff,72)||clean(beats[b].text,72);
  out.push({key:k,a,b,title,hook,payoff,marked,secs:timeFor(a,b)});
 }
 if(Array.isArray(ep.meta?.shortCuts))ep.meta.shortCuts.slice(0,8).forEach((c,i)=>c&&push(c,i,true));
 if(out.length>=3)return out.slice(0,3);
 if(beats.length<5)return out;
 const count=Math.min(7,Math.max(5,Math.floor(beats.length/3)));
 const anchors=[0,Math.round((beats.length-count)/2),beats.length-count];
 anchors.forEach((a,i)=>{if(out.length<3){const natural=Math.min(beats.length-1,a+count-1);for(let b=natural;b>=a+4;b--){const n=out.length;push({from:a+1,to:b+1},i,false);if(out.length!==n)break;}}});
 return out;
}
export function makeShortProject(ep, candidate, titles={}, timeline){
 const {a,b}=candidate;
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=ep.beats.length||b-a<4||b-a>8)throw Error('Short cần 5–9 câu');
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
 const sourceBeat=timeline?.beats?.[a];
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
