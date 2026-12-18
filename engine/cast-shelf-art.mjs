// Keep each legacy shelf group intact; curate repeated choices without editing project cast.
import {foldName} from '../core/workspace-cast.mjs';
import {originalSpec} from './empire-original-cast.mjs';
const classic = [
 ['king','Hoàng đế'],['chancellor','Tể tướng'],['envoy','Sứ giả'],['general','Tướng']
];
export const classics=classic.map(([id,name])=>({id:'classic:'+id,name,group:'Empire Studio',portrait:{type:'classic',id}}));
export function shelfKey(card,ep){
 const {id,portrait:p}=card;
 if(p?.type==='project'||id.startsWith('project:')){
  const k=id.slice('project:'.length);
  if(originalSpec(k,ep.cast?.[k]))return 'classic:'+k;
 }
 // One Emperor picked in the library. The old OOT renderer is still available in saved episodes.
 if(id==='oot:you')return 'classic:king';
 return id;
}
export function displayCatalog(ep,builtins,used,pins){
 const row=new Map();
 const include=(c,from)=>{
  const id=shelfKey(c,ep), existing=row.get(id);
  const label=classics.find(x=>x.id===id)?.name;
  const aliases=[...new Set([...(existing?.aliases||[]),existing?.name,c.name].filter(Boolean))];
  row.set(id,{...existing,...c,name:label||c.name,aliases,used:from==='used'?c:existing?.used,
   pins:from==='pin'?[...(existing?.pins||[]),c]:existing?.pins||[]});
 };
 // Unnamed extras and alternate legacy takes don't appear as standalone choices.
 const hiddenPreset=new Set(['oot:you','oot:general','oot:chancellor','waterloo:soldier']);
 for(const c of builtins){
  const name=foldName(c.name);
  if(hiddenPreset.has(c.id)||(c.portrait?.type==='world'&&['cyclist','neighbor'].includes(name)))continue;
  include(c,'catalog');
 }
 for(const c of classics)if(!row.has(c.id))include(c,'catalog');
 for(const [id,character] of Object.entries(ep.cast||{})){
  const c={id:'project:'+id,name:String(character.name||id),group:'Tạo hình dự án',portrait:{type:'project',id}};
  if(!row.has(shelfKey(c,ep)))include(c,'catalog');
 }
 for(const c of pins){
  const match=row.get(shelfKey(c,ep));
  include(match?{...c,name:match.name,group:match.group,portrait:match.portrait}:c,'pin');
 }
 for(const c of used.values())include(c,'used');
 return [...row.values()];
}
