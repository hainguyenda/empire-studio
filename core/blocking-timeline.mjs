import {shiftAction,shiftFrame} from './shift.mjs';
import {isWorldBlocking,TRANSFERS} from './world-blocking.mjs';
const ownerOk=o=>o==='hero'||o==='visitor'||o==='ground'||o==='none';
export function initialBlocking(meta){
 const owners={};
 for(const [k,o] of Object.entries(meta?.blockingInitial?.owners||{}))
  if(['key','letter','badge','route','jacket','clock','stamp'].includes(k)&&ownerOk(o))owners[k]=o;
 return {owners};
}
import {cueWord} from './cue.mjs';
function contactAt(b){
 const [word,count]=Array.isArray(b.params?.contactCue)?b.params.contactCue:[];
 const term=cueWord(word);let n=0;
 if(term)for(const w of b.words||[])if(cueWord(w.w)===term&&++n===(Number(count)||1))
  return Math.max(.29,Math.min(.73,(w.f0-b.f0)/Math.max(1,b.f1-b.f0)));
 return .57;
}
export function advanceBlocking(prev,b){
 if(shiftAction(b.params))return shiftFrame(prev,b);
 const p=b.params||{};
 if(!isWorldBlocking(p.blocking))return null;
 const before={owners:{...prev.owners}},after={owners:{...prev.owners}},x=TRANSFERS[p.blocking];
 const key=p.object;
 if(key&&!Object.hasOwn(before.owners,key)&&ownerOk(p.owner))before.owners[key]=after.owners[key]=p.owner;
 let result=null;
 if(['receive_key','open_locker'].includes(p.blocking)){
  const receive=p.blocking==='receive_key';
  const expected=receive?'visitor':'hero';
  if(receive&&before.owners.key==null)before.owners.key=after.owners.key='visitor';
  const valid=key==='key'&&before.owners.key===expected&&(!receive||!!p.visitorName);
  if(valid){after.owners.key='hero';result=receive?'received':'unlocked'}
  const [word,n=1]=Array.isArray(p.contactCue)?p.contactCue:[];
  let count=0;
  const hit=word&&b.words?.find(w=>cueWord(w.w)===cueWord(word)&&++count===Number(n));
  const length=Math.max(1,b.f1-b.f0||1);
  const contactFrame=hit?.f0??Math.round((b.f0||0)+length*.57);
  return {before,after,at:(contactFrame-(b.f0||0))/length,contactFrame,missingCue:!!word&&!hit,
   result,object:key,visitors:receive?[p.visitorName]:[]};
 }
 if(x&&key==='letter'&&p.visitorName){
  if(!Object.hasOwn(before.owners,key))before.owners[key]=after.owners[key]='hero';
  if(before.owners[key]==='hero'){
    after.owners[key]=x.result;
    result=x.result==='hero'?'returned':'accepted';
  }
 }
 return {before,after,at:contactAt(b),result,visitors:p.visitorName?[p.visitorName]:[],object:key||null};
}
