// The shelf uses one original visual system. Retired/guest thumbnails are not legacy sprite copies.
import {foldName} from '../core/workspace-cast.mjs';
import {originalSVG,originalSpec} from './empire-original-cast.mjs';
const classic = [
 ['king','Hoàng đế'],['chancellor','Tể tướng'],['envoy','Sứ giả'],['general','Tướng']
];
export const classics=classic.map(([id,name])=>({id:'classic:'+id,name,group:'Empire Studio',portrait:{type:'classic',id}}));
const themes={
 'oot:olaf':['general',{upper:'#875132',shadeCloth:'#4f2d27',hair:'#8d482d',trim:'#caa47d',metal:'#e8bc80',cap:'fur'}],
 'oot:bjorn':['chancellor',{upper:'#3f6e9d',shadeCloth:'#254562',hair:'#623d2b',trim:'#e1bf8d',cap:'fur'}],
 'oot:subutai':['envoy',{upper:'#4e6486',shadeCloth:'#303e58',trim:'#e6b98a',cap:'fur'}],
 'oot:enrico':['chancellor',{upper:'#a95c43',shadeCloth:'#7f3b35',hair:'#4c3331',trim:'#f0c698',cap:'scarf'}],
 'waterloo:you':['general',{upper:'#344f80',shadeCloth:'#273655',skin:'#e1ae89',shade:'#a96c54',trim:'#e9e6ce',cap:'bicorne'}],
 'waterloo:general':['envoy',{upper:'#7f453e',shadeCloth:'#5b3038',trim:'#e5bb88',cap:'cap'}],
 'waterloo:chancellor':['chancellor',{upper:'#816242',shadeCloth:'#5b4435',trim:'#eacb9f',hair:'#b6aa94'}],
 'waterloo:rebel':['general',{upper:'#934749',shadeCloth:'#622f3c',trim:'#f4d2ab',cap:'bicorne'}],
 'waterloo:envoy':['general',{upper:'#447d75',shadeCloth:'#245e5e',trim:'#e1dcbd',cap:'bicorne'}],
 'waterloo:citizen':['chancellor',{upper:'#5e576f',shadeCloth:'#3a364b',trim:'#dbd6d7',cap:'bicorne'}],
 'waterloo:soldier':['general',{upper:'#547eaa',shadeCloth:'#30496b',trim:'#e0e7e2',cap:'cap'}],
 sam:['king',{upper:'#369a9d',shadeCloth:'#245a69',trim:'#edf0e1',hair:'#201e2e',skin:'#e4ad86',shade:'#a76c52',glasses:false,scarf:'#d94f56',bandage:true}],
 june:['envoy',{upper:'#bb7951',shadeCloth:'#764a39',trim:'#fad4a0',hair:'#936347',cap:'scarf'}],
 mick:['general',{upper:'#616f7c',shadeCloth:'#3a4654',trim:'#dddbce',metal:'#8bc2be',cap:'cap'}],
 'the kid':['envoy',{upper:'#da9a50',shadeCloth:'#9b573a',trim:'#fbd993',hair:'#433341',cap:'cap'}],
 cyclist:['envoy',{upper:'#468d82',shadeCloth:'#2b625d',trim:'#e5e8d1',cap:'cap'}],
 neighbor:['chancellor',{upper:'#795e88',shadeCloth:'#463551',trim:'#e4c7e8'}]
};
const baseTone=['#bf8665','#e4b298','#a97761','#ce9879'];
const shadeTone=['#894f42','#af7a62','#744c42','#936759'];
const clothes=[['#55898d','#275661'],['#a96754','#723e39'],['#526c9c','#2f4260'],['#8a7291','#564565']];
const archetypes=['king','chancellor','envoy','general'];
const hash=s=>[...s].reduce((n,c)=>(31*n+c.codePointAt(0))>>>0,17);
const get=(table,key)=>Object.hasOwn(table,key)?table[key]:null;
function svgForFallback(c){
 const h=hash(c.id||c.name), idx=h%4,a=(h>>>4)%4;
 return originalSVG(archetypes[a],{},{
  skin:baseTone[idx],shade:shadeTone[idx],upper:clothes[a][0],shadeCloth:clothes[a][1],cap:a===2?'scarf':a===3?'cap':undefined
 });
}
export function shelfArt(c, ep){
 const p=c.portrait;
 if(p?.type==='classic')return originalSVG(p.id)||svgForFallback(c);
 if(p?.type==='project'){
  const id=originalSpec(p.id,ep?.cast?.[p.id]);
  if(id)return originalSVG(id);
 }
 if(c.id==='oot:you')return originalSVG('king');
 const styled=get(themes,c.id)||(p?.type==='world'&&get(themes,foldName(c.name)));
 if(styled){const [id,palette]=styled;return originalSVG(id,{},palette);}
 return svgForFallback(c);
}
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
