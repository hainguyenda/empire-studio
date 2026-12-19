import {readPlan,projectFor,missingParts,durationCheck} from './production.mjs';
export function mountPlan({open,current}){
 const el=document.createElement('details');
 el.id='production-plan';
 el.innerHTML=`<summary>Lịch sản xuất · Long & Shorts</summary>
 <div class="row wrap"><label class="file ghost">Mở lịch JSON<input type="file" accept=".json"></label>
 <select aria-label="Tuần"></select><select aria-label="Video"></select>
 <button class="primary">Mở dự án</button><button>Kiểm tra bản đang dựng</button></div>
 <p role="status"></p><article></article>`;
 document.querySelector('.tabs').after(el);
 const [week,video]=el.querySelectorAll('select'),[start,check]=el.querySelectorAll('button');
 const status=el.querySelector('p'),body=el.querySelector('article');
 let rows=[];
 const selected=()=>rows.find(r=>r.id===video.value);
 function show(){
  const r=selected(); body.replaceChildren(); if(!r)return;
  const line=(s,tag='p')=>{const n=document.createElement(tag);n.textContent=s;body.append(n);return n};
  line(r.title,'strong');
  line([r.date,r.time+' VN',r.duration,r.game,r.project?'Có JSON':'Bản nháp'].join(' · '));
  if(r.sourceTitle&&r.sourceTitle!==r.title)line('Tên trong kịch bản khác lịch · '+r.sourceTitle);
  if(!r.project)line('Bản nháp · Hình nền chỉ để giữ chỗ. Gắn MP4 hoặc dàn cảnh từng câu, thay các dòng [EN …] bằng lời đọc.');
  line(r.condition);line(r.notes);
  if(/^https:\/\/docs\.google\.com\/document\/d\//.test(r.script)){
   const a=line('Xem kịch bản gốc','a');a.href=r.script;a.target='_blank';a.rel='noopener noreferrer';
  }
  r.lines.forEach((l,i)=>line((i+1)+'. '+l.visual));
  status.textContent=rows.length+' video · '+rows.filter(x=>x.project).length+' JSON có sẵn trong tệp. Ngày dự kiến, chưa lên lịch YouTube.';
 }
 week.onchange=()=>{
  video.replaceChildren(...rows.filter(r=>!week.value||r.week===week.value).map(r=>new Option(r.id+' · '+r.title,r.id)));show();
 };
 video.onchange=show;
 function loadCalendar(data){
  rows=readPlan(data);
  week.replaceChildren(new Option('Tất cả',''),...[...new Set(rows.map(r=>r.week))].map(w=>new Option(w,w)));
  week.onchange();
  const ready=rows.find(r=>r.project);
  if(ready){video.value=ready.id;show()}
  el.open=true;
  el.scrollIntoView({block:'nearest'});
  return rows.length;
 }
 el.querySelector('input').onchange=async e=>{
  try{
   const file=e.target.files[0];if(!file)return;
   loadCalendar(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
  }catch(err){status.textContent=err.message}finally{e.target.value=''}
 };
 check.onclick=()=>{
  const {ep,tl}=current(),r=selected();
  if(!r||ep.meta.production?.id!==r.id){status.textContent='Mở dự án đang chọn trước khi kiểm tra.';return}
  const sec=tl.frames/tl.fps;
  status.textContent=['Timeline '+sec.toFixed(1)+'s',durationCheck(r,sec),...missingParts(ep),'Kiểm tra quyền tư liệu, giọng, phụ đề và MP4 trước khi đăng.'].join(' · ');
 };
 start.onclick=async()=>{
  if(!selected())return;
  start.disabled=true;
  try{await open(projectFor(selected()));check.onclick()}catch(e){status.textContent=e.message}finally{start.disabled=false}
 };
 status.textContent='Chọn tệp lịch riêng trên máy. Dự án đã sửa được ưu tiên khi mở lại.';
 return loadCalendar;
}
