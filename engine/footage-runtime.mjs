// Only loaded by a film that uses footage or when explicitly opening the local MP4 chooser.
import {contentId,footageRef,footageTime,coverRect,footageProblems,needsFootage} from '../core/footage.mjs';
let dbPromise;
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const request=indexedDB.open('empire_local_footage',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('mp4',{keyPath:'id'});
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(new Error('Không mở được kho clip cục bộ.'));
  request.onblocked=()=>reject(new Error('Đóng tab Empire Studio cũ rồi mở lại để dùng kho clip.'));
 }).catch(error=>{dbPromise=null;throw error;});
 return dbPromise;
}
export async function findFootage(id){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const req=db.transaction('mp4').objectStore('mp4').get(id);
  req.onsuccess=()=>resolve(req.result??null);
  req.onerror=()=>reject(Error('Không đọc được tệp trong kho clip.'));
 });
}
function waitVideo(video,event,action,timeout=8500){
 return new Promise((resolve,reject)=>{
  const cleanup=()=>{clearTimeout(timer);video.removeEventListener(event,ok);video.removeEventListener('error',fail)};
  const ok=()=>{cleanup();resolve()};
  const fail=()=>{cleanup();reject(Error('Trình duyệt không đọc được khung hình MP4. Hãy thử tệp H.264 khác.'))};
  const timer=setTimeout(fail,timeout);
  video.addEventListener(event,ok,{once:true});video.addEventListener('error',fail,{once:true});
  try{action()}catch(e){cleanup();reject(e)}
 });
}
function newVideo(){
 const v=document.createElement('video');
 v.preload='auto';v.muted=true;v.playsInline=true;
 return v;
}
function dispose(v,url){v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url);}
export async function rememberFootage(file,expected=null){
 if(!file||!(/\.mp4$/i.test(file.name)))throw Error('Chọn tệp có đuôi .mp4.');
 const id=await contentId(file);
 if(expected&&id!==expected)throw Error('Đây không phải tệp gốc, dù có thể trùng tên. Chọn đúng nội dung MP4 ban đầu.');
 const old=await findFootage(id);
 if(old)return old;
 const video=newVideo(),url=URL.createObjectURL(file);let record;
 try{
  await waitVideo(video,'loadeddata',()=>{video.src=url;video.load()});
  const {duration,videoWidth:width,videoHeight:height}=video;
  if(!Number.isFinite(duration)||duration<.1||duration>36000||width<2||height<2||width*height>4096*2160||Math.max(width,height)>4096)throw Error('Tệp MP4 có kích thước/thời lượng không phù hợp. Dùng clip H.264 tối đa 4K.');
  record={id,name:file.name.slice(0,120),duration,width,height,blob:file};
 }finally{dispose(video,url);}
 const db=await database();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('mp4','readwrite');tx.objectStore('mp4').put(record);
  tx.oncomplete=()=>resolve(record);
  tx.onerror=tx.onabort=()=>reject(Error('Không lưu được MP4 trên trình duyệt. Hãy kiểm tra dung lượng hoặc chọn clip ngắn hơn.'));
 });
}

export function createFootageController(onUpdate){
 let current=null,inflight=null,wanted=null,version=0,error=null;
 function clear(){
  version++;wanted=null;error=null;
  if(current){dispose(current.video,current.url);current=null;}
  inflight=null;
 }
 async function load(id){
  if(current?.id===id)return current;
  const stamp=version;
  const data=await findFootage(id);
  if(stamp!==version)return null;
  if(!data)throw Error('Tệp MP4 không có trên trình duyệt này. Hãy gắn lại đúng tệp.');
  const video=newVideo(),url=URL.createObjectURL(data.blob);
  try{await waitVideo(video,'loadeddata',()=>{video.src=url;video.load()});}
  catch(e){dispose(video,url);throw e;}
  if(stamp!==version){dispose(video,url);return null;}
  if(current)dispose(current.video,current.url);
  return current={id,video,url,duration:data.duration};
 }
 async function position(ref,t){
  const entry=await load(ref.id);
  if(!entry)return null;
  const v=entry.video;
  const at=Math.max(0,Math.min(t,entry.duration-.004));
  if(Math.abs(v.currentTime-at)>.0005||v.readyState<2||v.seeking)
   await waitVideo(v,'seeked',()=>{v.currentTime=at});
  return v;
 }
 function queue(ref,t){
  if(error?.id===ref.id)return;
  if(inflight?.id===ref.id && Math.abs(inflight.t-t)<.027)return;
  wanted={id:ref.id,ref,t};
  drain();
 }
 function drain(){
  if(inflight||!wanted)return;
  const req=wanted,stamp=version;
  wanted=null;inflight=req;
  position(req.ref,req.t).then(v=>{
   if(v&&version===stamp)onUpdate?.();
  }).catch(e=>{
   if(version===stamp){error={id:req.id,msg:e.message};onUpdate?.();}
  }).finally(()=>{
   if(version!==stamp)return;
   inflight=null;
   if(current&&wanted?.id===current.id&&!current.video.seeking&&Math.abs(wanted.t-current.video.currentTime)<.027)wanted=null;
   drain();
  });
 }
 return {
  clear,
  async preflight(beats,start,end,fps){
   const candidates=needsFootage(beats,start,end).map(b=>({...b,number:beats.indexOf(b)+1}));
   const rows=new Map();
   for(const b of candidates){
    const ref=footageRef(b.footage);
    if(ref&&!rows.has(ref.id))rows.set(ref.id,await findFootage(ref.id));
   }
   const errors=footageProblems(candidates,rows,fps);
   if(errors.length)throw Error(errors.slice(0,3).join(' '));
  },
  async exact(beat,f,fps){
   const ref=footageRef(beat.footage);
   if(!ref)throw Error('Thông tin clip MP4 không hợp lệ.');
   const video=await position(ref,footageTime(ref,beat,f,fps));
   if(!video)throw Error('Đã ngắt tải clip MP4.');
  },
  paint(ctx,beat,f,fps,w,h,strict=false){
   const ref=footageRef(beat.footage),t=ref&&footageTime(ref,beat,f,fps);
   ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#0c1320';ctx.fillRect(0,0,w,h);
   const v=ref&&current?.id===ref.id?current.video:null;
   if(ref&&!strict&&(!v||v.seeking||Math.abs(v.currentTime-t)>.035))queue(ref,t);
   if(v&&v.readyState>=2&&!v.seeking&&(strict||Math.abs(v.currentTime-t)<.16)){
    const c=coverRect(v.videoWidth,v.videoHeight,w,h,ref.focusX,ref.focusY);
    ctx.drawImage(v,c.x,c.y,c.w,c.h,0,0,w,h);return true;
   }
   if(strict)throw Error('Thiếu khung hình MP4 đã chuẩn bị.');
   ctx.fillStyle='#eee';ctx.textAlign='center';ctx.font='bold 36px system-ui';
   ctx.fillText(!ref?'Thông tin MP4 không hợp lệ':error?.id===ref.id?'Cần gắn lại MP4: '+ref.name:'Đang tải khung hình MP4…',w/2,h*.48,w-80);
   return false;
  },
 };
}
