import {footageRef} from './footage.mjs';
export function readPlan(data){
 const seen=new Set();
 if(data?.version!==1||!Array.isArray(data.items)||!data.items.length)throw Error('Cần tệp lịch Empire phiên bản 1.');
 for(const r of data.items){
  if(!/^G\d{2,3}-(Long|S[123])$/.test(r?.id)||seen.has(r.id)||!r.title||!Array.isArray(r.lines)||!r.lines.length||
     !r.lines.every(l=>typeof l.visual==='string'&&typeof l.text==='string')||
     (r.project&&!r.project.beats?.length))throw Error('Dòng lịch thiếu dữ liệu hoặc trùng mã '+r?.id);
  seen.add(r.id);
 }
 return data.items;
}
export function projectFor(r){
 const long=r.id.endsWith('-Long'), id='plan_'+r.id;
 const ep=r.project?structuredClone(r.project):{
  meta:{episode_id:id,format:long?'long':'short',title:r.title,language:'en',fps:30,chapter_card:'none'},
  chapters:long?r.lines.map((l,i)=>({id:'ch'+(i+1),title:l.title})):[{id:'ch1',title:r.title}],
  beats:r.lines.map((l,i)=>({chapter:long?'ch'+(i+1):'ch1',scene:'world_coast_shop',
   params:{planSlate:true},text:l.text||'[EN '+r.id+' '+(i+1)+']',productionNote:l.visual}))
 };
 ep.meta.production={id:r.id,date:r.date,time:r.time,duration:r.duration};
 if(!long&&!ep.meta.short_id)ep.meta.short_id=id;
 return ep;
}
export function missingParts(ep){
 const gaps=[];
 for(const [i,b] of ep.beats.entries()){
  if(/^\[EN G\d+-S\d /.test(b.text))gaps.push('Câu '+(i+1)+' thiếu lời EN');
  if(b.params?.planSlate&&b.scene==='world_coast_shop'&&!footageRef(b.footage)&&!b.params.blocking)
   gaps.push('Câu '+(i+1)+' cần MP4 hoặc cảnh đã dàn');
 }
 return gaps;
}
export function durationCheck(r,seconds){
 const m=/^(\d+)[–-](\d+)\s*(phút|s)$/.exec(r.duration);
 if(!m)return 'Chưa có khoảng thời lượng';
 const k=m[3]==='s'?1:60;
 return seconds<m[1]*k?'Thiếu '+Math.ceil(m[1]*k-seconds)+' giây':seconds>m[2]*k?'Dài hơn '+Math.ceil(seconds-m[2]*k)+' giây':'Đúng khoảng thời lượng';
}
