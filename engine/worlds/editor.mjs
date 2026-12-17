import {SIGNIFICANT_EVENT_KINDS} from '../../core/significant-events.mjs';
import {WORLD_BLOCKING,WORLD_SETS,WORLD_OBJECTS} from '../../core/world-blocking.mjs';
import {shotModes,weatherModes} from './film.mjs';
import {choices,worlds} from './choices.mjs';
import {npcModes} from './npc.mjs';
import {survivalConfig,survivalLabels} from '../../core/survival.mjs';
export function editor(panel,b,update,mode){
 const fields=document.createElement('div');
 fields.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;padding:8px 0';
 panel.append(fields);
 const [,world,layout]=b.scene.split('_'),p=b.params||={};
 function field(label,el){
   const l=document.createElement('label');
   l.append(label,el);fields.append(l);
   el.style.cssText='width:100%;display:block;margin-top:3px;min-width:0';
 }
 const options={world:['Thế giới',...Object.entries(worlds).map(([id,title])=>id+'|'+title)],...choices,blocking:['Hành động thật','|Theo cảnh gốc',...Object.entries(WORLD_BLOCKING).map(([k,v])=>k+'|'+v.label)],location:['Địa điểm trong cảnh','|Theo hành động',...Object.entries(WORLD_SETS).map(([k,v])=>k+'|'+v)],object:['Đồ vật trong hành động','|Không khai báo',...Object.entries(WORLD_OBJECTS).map(([k,v])=>k+'|'+v)],owner:['Ai giữ đồ lúc đầu','|Theo cảnh trước','hero|Vai chính','visitor|Vai phụ','ground|Trên mặt đất','none|Chưa cầm'],short_layout:['Bố cục dọc','|Theo dự án','adaptive|Ưu tiên chủ thể','fit|Giữ cả hình','legacy|Kiểu cũ'],short_focus:['Cận chi tiết dọc','|Theo hành động','contact|Tay và vật','framed|Chủ thể và mốc cảnh'],shot:['Góc máy',...shotModes],atmosphere:['Không khí',...weatherModes],npcEvent:['Phản ứng NPC',...npcModes],npcCount:['Số NPC','3|3 người','1|1 người','2|2 người','4|4 người','5|5 người','6|6 người'],response:['Động tác vai phụ',...choices.action.slice(1)]};
 for(const [key,[name,...values]] of Object.entries(options)){
   const el=document.createElement('select');field(name,el);
   for(const value of values){const [code,text]=value.split('|');el.append(new Option(text,code))}
   const current=key==='world'?world:key==='layout'?layout:p[key];
   if(current!=null && [...el.options].some(o=>o.value===String(current)))el.value=String(current);
   el.onchange=()=>{
     if(key==='world'||key==='layout'){
       const [,w,l]=b.scene.split('_');
       b.scene='world_'+(key==='world'?el.value:w)+'_'+(key==='layout'?el.value:l);
       delete p.texts;
     }else{
       p[key]=el.value;
       if(key==='action'||key==='guest'||key==='prop'||key==='response'){delete p.chase;delete p.handoff}
     }
     update()
   }
 }
 const config=survivalConfig(mode);
 if(config){
   for(const key of Object.keys(config.stats)){
     const el=document.createElement('input');el.type='number';el.min=-9999;el.max=9999;el.step=1;
     el.value=b.survival?.delta?.[key]??0;field('Đổi '+survivalLabels[key],el);
     el.onchange=()=>{const s=b.survival||={};const d=s.delta||={};const n=el.valueAsNumber;
       if(Number.isFinite(n)&&n!==0)d[key]=Math.max(-9999,Math.min(9999,Math.round(n)));else delete d[key];
       el.value=d[key]??0;update()};
   }
 }
 const notes=document.createElement('details'),sum=document.createElement('summary');
 sum.textContent='Chữ và vai trong cảnh';notes.append(sum);panel.append(notes);
 const event=(b.narrativeEvent&&typeof b.narrativeEvent==='object')?{...b.narrativeEvent}:{kind:typeof b.narrativeEvent==='string'?b.narrativeEvent:''};
 const story=document.createElement('details'),storySum=document.createElement('summary');
 storySum.textContent='Biến cố thật và nhịp kể';story.append(storySum);notes.append(story);
 const vn={time:'Đổi thời gian',decision:'Quyết định',transfer:'Đổi người giữ đồ',evacuation:'Di tản',warning:'Cảnh báo',outcome:'Kết quả'};
 const kind=document.createElement('select'), kindLabel=document.createElement('label');
 kind.append(new Option('Không đánh dấu',''),...SIGNIFICANT_EVENT_KINDS.map(v=>new Option(vn[v],v)));
 if(event.kind&&!SIGNIFICANT_EVENT_KINDS.includes(event.kind))kind.append(new Option(event.kind,event.kind));
 kind.value=event.kind||'';kindLabel.append('Loại biến cố ',kind);story.append(kindLabel);
 const saveEvent=()=>{if(event.kind)b.narrativeEvent={...event};else delete b.narrativeEvent;update()};
 kind.onchange=()=>{event.kind=kind.value;saveEvent()};
 for(const [key,title] of [['before','Trước'],['after','Sau'],['reason','Lý do đồng hồ đặt lại']]){
  const input=document.createElement('input'), label=document.createElement('label');input.maxLength=140;
  input.value=event[key]??'';input.style.cssText='width:100%;display:block;margin:2px 0 6px';
  label.append(title,input);story.append(label);
  input.onchange=()=>{if(input.value.trim())event[key]=input.value.trim();else delete event[key];saveEvent()};
 }
 const onScreen=document.createElement('details'),onScreenSummary=document.createElement('summary');
 onScreenSummary.textContent='Vai phải có mặt và diễn';onScreen.append(onScreenSummary);notes.append(onScreen);
 const actorRole={hero:'Vai chính',visitor:'Vai phụ',neighbor:'Người được giúp'};
 const actorAction={hold_object:'Cầm đồ',point_at_mark:'Chỉ mốc',count_people:'Đếm người',assist_up:'Đỡ người lên',
  be_assisted:'Được đỡ lên',stamp_open_envelope:'Đóng dấu, mở thư',lift_shutter:'Kéo cửa cuốn'};
 const authored=Array.isArray(b.continuity?.onScreen)?b.continuity.onScreen:[];
 for(const [role,caption] of Object.entries(actorRole)){
  const now=authored.find(x=>x?.role===role),label=document.createElement('label'),name=document.createElement('input'),sel=document.createElement('select');
  name.value=now?.name||'';name.maxLength=56;name.placeholder='Tên (không bắt buộc)';
  sel.append(new Option('Không đặt yêu cầu',''),new Option('Chỉ cần xuất hiện','visible'),
    ...Object.entries(actorAction).map(([k,v])=>new Option(v,k)));
  if(now?.action&&!Object.hasOwn(actorAction,now.action))sel.append(new Option(now.action,now.action));
  sel.value=now?.action||(now?'visible':'');
  const use=()=>{
   const rows=Array.isArray(b.continuity?.onScreen)?b.continuity.onScreen.filter(x=>x?.role!==role):[];
   if(sel.value)rows.push({role,...(name.value.trim()?{name:name.value.trim()}:{}),...(sel.value!=='visible'?{action:sel.value}:{})});
   if(rows.length)(b.continuity||={}).onScreen=rows;else if(b.continuity)delete b.continuity.onScreen;
   update();
  };
  sel.onchange=use; name.onchange=()=>{if(name.value.trim()&&!sel.value)sel.value='visible';use()};
  label.style.cssText='display:grid;gap:3px;margin:6px 0';label.append(caption,sel,name);onScreen.append(label);
 }
 const cue=document.createElement('input');
 cue.maxLength=44;cue.placeholder='Ví dụ: takes hoặc back#2';
 cue.value=Array.isArray(p.contactCue)?p.contactCue[0]+(p.contactCue[1]>1?'#'+p.contactCue[1]:''):'';
 const cueLabel=document.createElement('label');cueLabel.append('Từ chạm/trao',cue);notes.append(cueLabel);
 cue.style.cssText='width:100%;display:block;margin:2px 0 6px';
 cue.onchange=()=>{const m=cue.value.trim().match(/^([a-z0-9%']+)(?:#([1-9]\d*))?$/i);if(m)p.contactCue=[m[1],Number(m[2]||1)];else delete p.contactCue;update()};

 for(const [key,label] of [['label','Nhãn địa điểm'],['sign','Lời trên hình'],['propLabel','Chữ trên giấy'],['locationName','Tên nơi'],['actorName','Tên vai chính'],['visitorName','Tên vai phụ'],['neighborName','Tên người được giúp'],['noteHeading','Tiêu đề giấy'],['noteLine','Dòng chữ chính'],['noteLine2','Dòng chữ thứ hai'],['noteSignature','Chữ ký']]){
   const input=document.createElement('input');input.maxLength=66;input.value=p[key]||'';
   const row=document.createElement('label');row.append(label,input);notes.append(row);input.style.cssText='width:100%;display:block;margin:2px 0 6px';input.onchange=()=>{p[key]=input.value.trim();update()}
 }
}
