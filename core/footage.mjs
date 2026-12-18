// Local MP4 metadata. JSON contains a digest and edit decisions, never media bytes or a path.
const finite=(v,fallback)=>typeof v==='number'&&Number.isFinite(v)?v:fallback;
export const clampVideo=(value,a,b)=>Math.max(a,Math.min(b,value));
export const MAX_CLIP_BYTES=250*1024*1024;
export function footageRef(input){
 if(!input||typeof input.id!=='string'||!/^[0-9a-f]{64}$/.test(input.id))return null;
 const start=finite(input.start,-1),end=finite(input.end,-1);
 if(start<0||end-start<.1||end>36000)return null;
 return {id:input.id,name:typeof input.name==='string'?input.name.trim().slice(0,120)||'Clip MP4':'Clip MP4',
  start,end,focusX:clampVideo(finite(input.focusX,.5),0,1),focusY:clampVideo(finite(input.focusY,.5),0,1)};
}
export function needsFootage(beats=[],start=-Infinity,end=Infinity){return beats.filter(b=>b.footage!=null&&b.f1>start&&b.f0<end);}
export function footageProblems(beats,mediaById,fps){
 const result=[];
 for(const [i,beat] of beats.entries()){
  if(beat.footage==null)continue;
  const ref=footageRef(beat.footage), file=ref&&mediaById.get(ref.id);
  const scene='Cảnh '+(beat.number??i+1), needed=(beat.f1-beat.f0)/fps;
  if(!ref)result.push(scene+': thông tin clip MP4 không hợp lệ.');
  else if(!file)result.push(scene+': gắn lại tệp “'+ref.name+'”.');
  else if(ref.end>file.duration+.015)result.push(scene+': điểm cuối vượt thời lượng tệp.');
  else if(ref.end-ref.start<needed-1/fps)result.push(scene+': đoạn MP4 chỉ '+(ref.end-ref.start).toFixed(2)+'s, cảnh cần '+needed.toFixed(2)+'s.');
 }
 return result;
}
export function footageTime(ref,beat,f,fps){
 return clampVideo(ref.start+Math.max(0,(f-beat.f0)/fps),ref.start,Math.max(ref.start,ref.end-.004));
}
export function coverRect(srcW,srcH,dstW,dstH,x=.5,y=.5){
 const scale=Math.max(dstW/srcW,dstH/srcH);
 const w=dstW/scale,h=dstH/scale;
 return {x:(srcW-w)*clampVideo(x,0,1),y:(srcH-h)*clampVideo(y,0,1),w,h};
}
export async function contentId(file,chunk=4*1024*1024){
 if(!file||!Number.isFinite(file.size)||file.size<1||file.size>MAX_CLIP_BYTES)throw Error('Chọn MP4 dung lượng tối đa 250 MB.');
 const n=Math.ceil(file.size/chunk), prefix=new TextEncoder().encode('Empire MP4 v1:'+file.size+':'+chunk+':');
 const sig=new Uint8Array(prefix.length+32*n);sig.set(prefix);
 for(let i=0;i<n;i++){
  const part=await file.slice(i*chunk,Math.min(file.size,(i+1)*chunk)).arrayBuffer();
  sig.set(new Uint8Array(await crypto.subtle.digest('SHA-256',part)),prefix.length+i*32);
 }
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',sig))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
