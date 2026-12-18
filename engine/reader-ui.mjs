import {scriptReading,scriptPlainText,visibleLine} from '../core/script-reader.mjs';
const make=(tag,value,klass)=>{
 const e=document.createElement(tag);if(value)e.textContent=value;if(klass)e.className=klass;return e;
};
export function mountScriptReader(host,{get,edit}){
 const top=make('div',null,'reader-top');
 const status=make('p',null,'hint');status.setAttribute('role','status');
 const heading=make('h2',null,'reader-title');
 const meta=make('p',null,'hint');
 const controls=make('div',null,'row wrap reader-tools');
 const buttons=new Map();
 const body=make('article',null,'reader-body');
 function button(label,act){const b=make('button',label,'ghost');b.type='button';b.onclick=act;controls.append(b);return b;}
 let mode='vi',plain='';
 for(const [id,label] of [['vi','Tiếng Việt'],['en','English'],['both','Song ngữ']]){
  buttons.set(id,button(label,()=>{mode=id;render();}));
 }
 const copy=button('Sao chép bản đang đọc',async()=>{
  try{await navigator.clipboard.writeText(plain);status.textContent='Đã sao chép toàn bộ bản đang đọc.';}
  catch{status.textContent='Không sao chép được. Anh có thể bôi đen lời kể để sao chép.';}
 });
 button('Sửa từng câu',edit);
 top.append(heading,meta,controls,status);
 host.replaceChildren(top,body);
 function render(){
  const doc=scriptReading(get(),mode);
  plain=scriptPlainText(doc,mode);
  heading.textContent=doc.title;
  meta.textContent=doc.total?doc.parts.length+' chương · '+doc.total+' câu'+(mode!=='en'&&doc.missing?' · '+doc.missing+' câu chưa có bản dịch, đang hiện nguyên văn':''):'Chưa có lời kể trong phim này.';
  for(const [id,b] of buttons){b.className=id===mode?'primary':'ghost';b.setAttribute('aria-pressed',String(id===mode));}
  status.textContent='';copy.disabled=!doc.total;
  const frag=document.createDocumentFragment();
  if(doc.overlay.length){
   const overlay=make('aside',null,'reader-overlay');
   for(const item of doc.overlay)overlay.append(make('p',item.label+': '+item.value));
   frag.append(overlay);
  }
  for(const part of doc.parts){
   const section=make('section');section.append(make('h3',part.title));
   const lines=make('div',null,'reader-lines');
   if(mode==='both'){
    for(const line of part.lines){
     const pair=make('div',null,'reader-pair');
     const primary=make('p',(line.speaker?line.speaker+': ':'')+visibleLine(line,mode));
     primary.lang=line.vi?'vi':'en';
     pair.append(primary);
     if(line.vi&&line.en){const en=make('p',line.en,'reader-english hint');en.lang='en';pair.append(en);}
     lines.append(pair);
    }
   }else{
    // Group consecutive narration into readable paragraphs, keeping all sentences in order.
    let buffer=[];
    function flush(){if(buffer.length){const p=make('p',buffer.join(' '));p.lang=mode;lines.append(p);buffer=[];}}
    for(const line of part.lines){
     const actual=visibleLine(line,mode);
     if(line.speaker||(mode==='vi'&&!line.vi)){
      flush();
      const p=make('p');
      if(line.speaker){p.append(make('strong',line.speaker+': '));}
      p.append(actual);if(mode==='en')p.lang='en';
      lines.append(p);
     }else{buffer.push(actual);if(buffer.length===4)flush();}
    }
    flush();
   }
   section.append(lines);frag.append(section);
  }
  body.replaceChildren(frag);
 }
 render();return {refresh:render};
}
