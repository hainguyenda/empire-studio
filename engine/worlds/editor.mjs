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
 const options={world:['Thế giới',...Object.entries(worlds).map(([id,title])=>id+'|'+title)],...choices,shot:['Góc máy',...shotModes],atmosphere:['Không khí',...weatherModes],npcEvent:['Phản ứng NPC',...npcModes],npcCount:['Số NPC','3|3 người','1|1 người','2|2 người','4|4 người','5|5 người','6|6 người'],response:['Động tác vai phụ',...choices.action.slice(1)]};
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
 for(const [key,label] of [['label','Nhãn địa điểm'],['sign','Lời trên hình'],['propLabel','Chữ trên giấy']]){
   const input=document.createElement('input');input.maxLength=42;input.value=p[key]||'';
   field(label,input);input.onchange=()=>{p[key]=input.value.trim();update()}
 }
}
