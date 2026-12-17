import {isWorldBlocking,TRANSFERS} from './world-blocking.mjs';
const ownerOk=o=>o==='hero'||o==='visitor'||o==='ground'||o==='none';
export function initialBlocking(meta){
 const owners={};
 for(const [k,o] of Object.entries(meta?.blockingInitial?.owners||{}))
  if(['letter','badge','route','jacket','clock','stamp'].includes(k)&&ownerOk(o))owners[k]=o;
 return {owners};
}
const cueWord=x=>String(x||'').toLowerCase().replace(/[^a-z0-9%']/g,'');
function contactAt(b){
 const [word,count]=Array.isArray(b.params?.contactCue)?b.params.contactCue:[];
 const term=cueWord(word);let n=0;
 if(term)for(const w of b.words||[])if(cueWord(w.w)===term&&++n===(Number(count)||1))
  return Math.max(.29,Math.min(.73,(w.f0-b.f0)/Math.max(1,b.f1-b.f0)));
 return .57;
}
export function advanceBlocking(prev,b){
 const p=b.params||{};
 if(!isWorldBlocking(p.blocking))return null;
 const before={owners:{...prev.owners}},after={owners:{...prev.owners}},x=TRANSFERS[p.blocking];
 const key=p.object;
 if(key&&!Object.hasOwn(before.owners,key)&&ownerOk(p.owner))before.owners[key]=after.owners[key]=p.owner;
 let result=null;
 if(x&&key==='letter'&&p.visitorName){
  if(!Object.hasOwn(before.owners,key))before.owners[key]=after.owners[key]='hero';
  if(before.owners[key]==='hero'){
    after.owners[key]=x.result;
    result=x.result==='hero'?'returned':'accepted';
  }
 }
 return {before,after,at:contactAt(b),result,visitors:p.visitorName?[p.visitorName]:[],object:key||null};
}
