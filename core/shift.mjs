import {cueWord} from './cue.mjs';
export const shiftAction=p=>p?.rig==='night'&&['wake_bench','wear_jacket','pick'].includes(p.blocking||p.action);
export function shiftFrame(prev,b){
 const p=b.params,action=p.blocking||p.action;
 const item=action==='pick'?(p.carry==='pass'?'pass':'key'):'jacket';
 const before={owners:{...prev.owners}},after={owners:{...prev.owners}};
 const [term,n=1]=Array.isArray(p.contactCue)?p.contactCue:[];
 let count=0;
 const hit=term&&b.words?.find(w=>cueWord(w.w)===cueWord(term)&&++count===Number(n));
 const start=b.f0||0,len=Math.max(1,b.f1-start||1);
 const contactFrame=hit?.f0??start+Math.floor(len*.4);
 if(action!=='wake_bench')after.owners[item]='hero';
 return {before,after,object:item,...(action==='pick'&&item==='key'?{result:'picked'}:{}),contactFrame,at:(contactFrame-start)/len,missingCue:!!term&&!hit,visitors:[]};
}
