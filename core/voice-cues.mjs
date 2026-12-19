// Verified SRT timing for a fixed audio recording. It refuses mismatched words/timecodes;
// cue-level timing is known, timing of each word within a cue is still estimated.
const words=text=>String(text??'').trim().split(/\s+/).filter(Boolean);
const lexical=text=>String(text??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").match(/[\p{L}\p{M}\p{N}]+(?:'[\p{L}\p{M}]+)?/gu)||[];
function seconds(h,m,s,ms){
 if(+m>=60||+s>=60||+h>9)return NaN;
 return +h*3600 + +m*60 + +s + +ms/1000;
}
export function parseVoiceCues(source){
 if(typeof source!=='string'||source.length>1000000)throw Error('Tệp SRT trống hoặc quá lớn.');
 const chunks=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/);
 if(!chunks.length||chunks.length>5000)throw Error('Tệp SRT không hợp lệ.');
 let previous=0;
 return chunks.map((chunk,i)=>{
  const lines=chunk.split('\n');if(/^\d+\s*$/.test(lines[0]))lines.shift();
  const hit=lines.shift()?.match(/^\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*$/);
  if(!hit)throw Error('Mốc SRT '+(i+1)+' không đúng định dạng.');
  const start=seconds(...hit.slice(1,5)),end=seconds(...hit.slice(5,9)),tokens=lexical(lines.join(' ').replace(/<\/?(?:i|b|u)>/gi,''));
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<previous-.001||end<=start||!tokens.length)throw Error('Mốc SRT '+(i+1)+' bị chồng, thiếu lời hoặc không hợp lệ.');
  previous=end;return {start,end,tokens};
 });
}
export function timingsFromSrt(source,beats,duration){
 const cues=parseVoiceCues(source),result=[],script=[];
 if(!Number.isFinite(duration)||duration<.1)throw Error('Chưa có tệp giọng đọc để đối chiếu SRT.');
 for(const beat of beats||[]){
  for(const w of words(beat.text)){
   const entry={word:w,start:null,end:null}, ci=result.length;
   result.push(entry);for(const token of lexical(w))script.push({token,ci});
  }
 }
 if(!script.length)throw Error('Phim này chưa có lời đọc để so với SRT.');
 let k=0;
 for(const [i,c] of cues.entries()){
  if(c.end>duration+.12)throw Error('SRT dài hơn file tiếng ở mốc '+(i+1)+'.');
  const total=c.tokens.reduce((n,t)=>n+t.length+2,0);
  const end=Math.min(duration,c.end);let pos=c.start;
  if(end<=pos)throw Error('Mốc SRT nằm ngoài tệp tiếng.');
  for(const token of c.tokens){
   const expected=script[k++];
   if(!expected||expected.token!==token)throw Error('Lời trong SRT không khớp kịch bản ở mốc '+(i+1)+'. Chọn SRT của đúng bản thu.');
   const w=result[expected.ci],next=pos+(end-c.start)*(token.length+2)/total;
   if(w.start===null)w.start=pos;
   w.end=next;pos=next;
  }
 }
 if(k!==script.length)throw Error('SRT chưa đủ lời của toàn tập.');
 let fallback=0;
 for(let i=0;i<result.length;i++){
  const w=result[i];
  if(w.start===null){const next=result.slice(i+1).find(x=>x.start!==null);w.start=w.end=next?.start??fallback;}
  fallback=w.end;
 }
 return {words:result,cues:cues.length};
}
