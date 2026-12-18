const text = v => typeof v === 'string' ? v.trim() : '';
function titleOf(o, mode, fallback) {
 const en = text(o?.title), vi = text(o?.title_vi);
 if (mode==='both' && vi && en && vi!==en) return vi+' · '+en;
 return (mode==='en' ? en||vi : vi||en)||fallback;
}
export function scriptReading(ep, mode='vi') {
 const beats=Array.isArray(ep?.beats)?ep.beats:[];
 const chapters=Array.isArray(ep?.chapters)?ep.chapters:[];
 const meta=ep?.meta||{};
 const parts=[], map=new Map();
 let missing=0;
 for(const [i,b] of beats.entries()) {
  const id=b.chapter??null;
  if(!map.has(id)){
   const c=chapters.find(x=>x.id===id);
   const n=parts.length+1;
   const label='Chương '+n;
   const name=titleOf(c,mode,'');
   const part={title:name?label+' · '+name:label,lines:[]};
   parts.push(part);map.set(id,part);
  }
  const vi=text(b.text_vi),en=text(b.text);
  const speaker=b.speaker && b.speaker!=='narrator'
   ? (Object.hasOwn(meta.speaker_names||{},b.speaker)?text(meta.speaker_names[b.speaker]):'')||text(b.speaker):'';
  if(!vi)missing++;
  map.get(id).lines.push({no:i+1,vi,en,speaker});
 }
 const overlay=meta.format==='short'?[
  {label:'Chữ mở đầu trên màn hình',value:text(meta.hook_text)},
  {label:'Chữ cuối trên màn hình',value:[text(meta.end_text),text(meta.end_sub)].filter(Boolean).join(' · ')}
 ].filter(x=>x.value):[];
 return {title:titleOf(meta,mode,'Kịch bản chưa có tên'),parts,missing,total:beats.length,overlay};
}
export const visibleLine=(line,mode)=>mode==='en'?line.en:line.vi||('Chưa dịch · '+line.en);
export function scriptPlainText(doc,mode) {
 const sections=doc.parts.map(p=>p.title+'\n\n'+p.lines.map(l=>{
  const prefix=l.speaker?l.speaker+': ':'';
  return prefix+visibleLine(l,mode)+(mode==='both'&&l.vi&&l.en?'\n'+prefix+l.en:'');
 }).join('\n\n'));
 const labels=doc.overlay.map(x=>x.label+': '+x.value).join('\n');
 return [doc.title,labels,...sections].filter(Boolean).join('\n\n');
}
