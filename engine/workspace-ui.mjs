import {collectScenes, onScene, pinnedCast, toggleCast, foldName} from '../core/workspace-cast.mjs';
import {displayCatalog,shelfArt} from './cast-shelf-art.mjs';
import {cast5,roster5} from './scenes/packs/outoftime5.mjs';
import {roles75} from './scenes/packs/waterloo.mjs';

const element=(tag,text,klass)=>{
 const e=document.createElement(tag);
 if(text)e.textContent=text;
 if(klass)e.className=klass;
 return e;
};
const cardSet=(group,entries,type)=>Object.entries(entries).map(([id,[name]])=>({
 id:type+':'+id,name,group,portrait:{type,id}
}));
const oot=cardSet('OutOfTime cổ điển',cast5,'oot');
const waterloo=cardSet('Waterloo',roles75,'waterloo');
const legacyIds=new Map(oot.map(x=>[x.portrait.id,x]));
const waterActors = new Map(waterloo.map(x=>[roles75[x.portrait.id][1],x]));
function fixed(beat){
 if(roster5[beat.scene])return roster5[beat.scene].map(id=>legacyIds.get(id)).filter(Boolean);
 if(/^w75_/.test(beat.scene)){
  return [beat.params?.who,beat.params?.other].map(id=>waterActors.get(id)).filter(Boolean);
 }
 return [];
}
function portrait(who,ep){
 const img=element('img');img.alt='';img.className='work-shelf-avatar';
 img.width=800;img.height=1500;img.loading='lazy';img.decoding='async';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(shelfArt(who,ep));
 return img;
}
const presetUrl='samples/OutOfTime-V9.6-Long.json';
export function mountCast(host, api){
 const tabs=element('div',null,'row wrap work-cast-tabs');
 const mine=element('button','Dàn nhân vật của phim','primary'),all=element('button','Toàn bộ kho','ghost');
 mine.type=all.type='button';tabs.append(mine,all);
 const label=element('label','Tìm nhân vật hoặc nhóm');
 const query=element('input');query.type='search';query.placeholder='Ví dụ: Sam, Mick, Waterloo…';label.append(query);
 const desc=element('p',null,'hint');
 const result=element('p',null,'hint');result.setAttribute('role','status');
 const shelf=element('div',null,'work-cast-grid');
 host.replaceChildren(tabs,desc,label,result,shelf);
 let view='mine', knownLibrary=[], activeProject=null,cachedUsed=null;
 const test=async()=>{
  try{
   const response=await fetch(presetUrl);
   if(!response.ok) return;
   const fixture=await response.json();
   knownLibrary=[...collectScenes(fixture,fixed).values()];
   if(host.getClientRects().length)render();
  }catch{/* public built-ins remain available without the example */}
 };
 function change(v){view=v;query.value='';render();query.focus()}
 mine.onclick=()=>change('mine');all.onclick=()=>change('all');query.oninput=()=>render();
 function render(focusId){
  const ep=api.get();
  if(!ep)return;
  if(activeProject!==ep){activeProject=ep;cachedUsed=null;view='mine';query.value='';}
  const used=cachedUsed??=collectScenes(ep,fixed);
  const pin=pinnedCast(ep);
  const needle=foldName(query.value);
  const cards=displayCatalog(ep,[...oot,...waterloo,...knownLibrary],used,pin)
   .filter(c=>(view==='all'||c.used||c.pins.length)&&foldName([c.name,c.group,c.role,...c.aliases,...c.pins.map(p=>p.name)].join(' ')).includes(needle));
  mine.className=view==='mine'?'primary':'ghost';all.className=view==='all'?'primary':'ghost';
  mine.setAttribute('aria-pressed',view==='mine');all.setAttribute('aria-pressed',view==='all');
  desc.textContent='Lưu vào dàn phim để giữ nhân vật cho phim này. Muốn xem nhân vật đang diễn, bấm “Tới cảnh”.';
  result.classList.remove('work-cast-confirmation');
  result.textContent=cards.length?cards.length+' nhân vật'+(cards.length>60?' · hiện 60 thẻ đầu, dùng ô tìm để lọc':''):(needle?'Không có nhân vật khớp.':'Phim chưa có dàn nhân vật. Mở “Toàn bộ kho” để chọn.');
  const fragment=document.createDocumentFragment();
  for(const who of cards.slice(0,60)){
   const card=element('article',null,'work-cast-card');
   const pic=element('div',null,'work-portrait');pic.append(portrait(who,ep));
   const info=who.used, selected=who.pins.length>0;
   const buttons=element('div',null,'work-cast-actions');
   if(info){
    const jump=element('button','Tới cảnh '+(info.first+1),'ghost');
    jump.type='button';jump.onclick=()=>api.jump(info.first);
    buttons.append(jump);
   }else{
    const pick=element('button',selected?'Bỏ khỏi dàn':'Lưu vào dàn phim',selected?'ghost':'primary');
    pick.type='button';pick.dataset.castAction=who.id;
    pick.setAttribute('aria-label',(selected?'Bỏ khỏi dàn: ':'Lưu vào dàn phim: ')+who.name);
    pick.onclick=()=>{
     if(api.get()!==ep||!api.canEdit())return;
     if(selected){
      const remove=new Set(who.pins.map(c=>c.id));
      ep.meta.workspace_cast=pinnedCast(ep).filter(c=>!remove.has(c.id));
      if(!ep.meta.workspace_cast.length)delete ep.meta.workspace_cast;
     }
     const added=selected?false:toggleCast(ep,who);api.save();
     if(added){view='mine';query.value='';}
     render(who.id);
     result.classList.add('work-cast-confirmation');
     result.textContent=added?'Đã lưu '+who.name+' vào dàn của phim này. Chưa đặt vào cảnh.':'Đã bỏ '+who.name+' khỏi dàn nhân vật.';
     result.scrollIntoView({block:'nearest'});
    };
    buttons.append(pick);
   }
   card.append(pic,element('h3',who.name),element('div',who.group,'hint'),
    element('p',info?'Ghi trong '+info.count+' cảnh':selected?'Đã chọn · chưa vào cảnh':who.role||'Chưa có trong phim','hint'),buttons);
   fragment.append(card);
  }
  shelf.replaceChildren(fragment);
  if(focusId)([...shelf.querySelectorAll('[data-cast-action]')].find(e=>e.dataset.castAction===focusId)||query).focus();
 }
 render();test();
 return {refresh:()=>{cachedUsed=null;render();},namesFor:(ep,beat)=>onScene(ep,beat,fixed).map(x=>x.name)};
}
