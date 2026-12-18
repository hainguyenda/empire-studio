import {footageRef} from '../core/footage.mjs';
import {findFootage,rememberFootage} from './footage-runtime.mjs';
const el=(tag,text,klass)=>{const out=document.createElement(tag);if(text)out.textContent=text;if(klass)out.className=klass;return out;};
export function attachFootageEditor(host,api){
 const heading=host.querySelector('summary');
 const body=el('div',null,'footage-controls');host.append(body);
 const explain=el('p','Chọn MP4 trên máy để dùng thay hình cảnh này. Tiếng gốc clip tắt; giọng đọc và phụ đề của cảnh vẫn giữ.','hint');
 const status=el('p',null,'hint');status.setAttribute('role','status');
 const actions=el('div',null,'row wrap');
 const picker=el('input');picker.type='file';picker.accept='video/mp4,.mp4';picker.setAttribute('aria-label','Tệp MP4 của cảnh');picker.hidden=true;
 const select=el('button','Chọn MP4','primary');select.type='button';
 const relink=el('button','Gắn lại tệp gốc','ghost');relink.type='button';
 const clear=el('button','Quay lại hoạt hình','ghost');clear.type='button';
 actions.append(select,relink,clear);
 const trim=el('div',null,'footage-trim');
 const control=(name,type,properties)=>{
  const label=el('label',name),input=el('input');
  Object.assign(input,{type,...properties});label.append(input);trim.append(label);return input;
 };
 const begin=control('Từ giây','number',{min:'0',step:'.05'});
 const end=control('Đến giây','number',{min:'.1',step:'.05'});
 const focusX=control('Canh hình trái ↔ phải','range',{min:'0',max:'100',step:'1'});
 const focusY=control('Canh hình trên ↔ dưới','range',{min:'0',max:'100',step:'1'});
 const confirm=el('button','Áp dụng điểm cắt','primary'),preview=el('button','Xem cảnh này','ghost');
 confirm.type=preview.type='button';trim.append(confirm,preview);
 body.append(explain,actions,picker,trim,status);
 let actual=null,purpose='replace',busy=false,ver=0;
 async function refresh(){
  const turn=++ver,ref=footageRef(api.get());
  actual=null;trim.hidden=true;clear.hidden=!api.get();relink.hidden=!ref;
  heading.textContent=ref?'🎞 Clip MP4 · '+ref.name:'🎞 Dùng clip MP4 cho cảnh này';
  if(!ref){status.textContent=api.get()?'Thông tin MP4 không hợp lệ. Chọn clip mới hoặc dùng lại hoạt hình.':'Chưa dùng clip MP4.';return;}
  try{
   const record=await findFootage(ref.id);
   if(turn!==ver||!host.isConnected)return;
   actual=record;
   if(!record){status.textContent='Thiếu tệp trên trình duyệt này. Bấm “Gắn lại tệp gốc”.';return;}
   trim.hidden=false;
   begin.max=end.max=String(record.duration);
   begin.value=ref.start;end.value=ref.end;focusX.value=ref.focusX*100;focusY.value=ref.focusY*100;
   const sec=api.sceneDuration();
   status.textContent='Đã gắn '+record.name+' · đoạn '+(ref.end-ref.start).toFixed(2)+'s · cảnh '+sec.toFixed(2)+'s.'
    +(ref.end-ref.start<sec-.034?' Cần nới điểm cắt hoặc rút ngắn lời kể trước khi xuất.':'')
    +' MP4 lưu trên trình duyệt này, không nhúng trong JSON.';
  }catch(e){if(turn===ver)status.textContent=e.message;}
 }
 function pick(kind){
  if(busy||!api.canEdit())return;
  purpose=kind;picker.click();
 }
 select.onclick=()=>pick('replace');relink.onclick=()=>pick('relink');
 clear.onclick=()=>{if(!busy&&api.canEdit()){api.apply(null);refresh();}};
 preview.onclick=()=>{if(!busy&&api.canEdit())api.preview();};
 picker.onchange=async()=>{
  const f=picker.files[0];picker.value='';
  if(!f||busy||!api.canEdit())return;
  const ref=footageRef(api.get()), mode=purpose;
  busy=select.disabled=relink.disabled=true;
  status.textContent='Đang kiểm tra rồi lưu MP4 trên trình duyệt…';
  try{
   const record=await rememberFootage(f,mode==='relink'?ref?.id:null);
   if(!api.canEdit())return;
   api.apply(mode==='relink'?ref:{id:record.id,name:record.name,start:0,end:Math.min(record.duration,Math.max(.1,api.sceneDuration()+.04)),focusX:.5,focusY:.5});
   await refresh();
  }catch(e){status.textContent=e.message;}
  finally{busy=select.disabled=relink.disabled=false;}
 };
 confirm.onclick=()=>{
  if(busy||!api.canEdit()||!actual)return;
  const old=footageRef(api.get());
  if(!old)return;
  const ref=footageRef({...old,start:begin.valueAsNumber,end:end.valueAsNumber,focusX:focusX.valueAsNumber/100,focusY:focusY.valueAsNumber/100});
  if(!ref||ref.end>actual.duration+.015){status.textContent='Điểm cắt phải nằm trong tệp và dài ít nhất 0,1 giây.';return;}
  api.apply(ref);refresh();
 };
 refresh();
}
