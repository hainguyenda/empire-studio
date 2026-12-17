import {actor} from './actor.mjs';
import {clamp,smooth,PI,sin} from './tools.mjs';

export const npcModes = [
 'off|Tắt (giữ cảnh gốc)','auto|Theo hành động nhân vật','yield|Né đường',
 'startle|Giật mình','shelter|Chạy trú mưa','cheer|Ăn mừng','stare|Quay nhìn','flee|Tản ra'
];

export function npcEvent(mode, action) {
 if (mode !== 'auto') return npcModes.some(x=>x.startsWith(mode+'|')) && mode!=='off' ? mode : null;
 if (['run','sprint','ride','brake','march'].includes(action)) return 'yield';
 if (['fall','trip','hit','warp'].includes(action)) return 'startle';
 if (['cheer','clap','dance','salute'].includes(action)) return 'cheer';
 return 'stare';
}

export function npcPose(event, i, u, heroX, dir, trigger=.29){
 const stagger=i*.032, since=u-trigger-stagger;
 const move=smooth(clamp(since/(event==='flee'?.52:.43))), active=since>=0;
 const seed=[185,725,855,90,574,384][i%6]; // Stable per-frame; seeking/export does not rely on a previous tick.
 const side=event==='yield'?(i%2?dir:-dir):seed<heroX?-1:1;
 const distance={yield:119,startle:22,shelter:310,cheer:0,stare:0,flee:355}[event]||0;
 const action=!active?'idle':event==='yield'?(move<.94?'back':'look'):event==='startle'?(since<.19?'gasp':'look'):
  event==='shelter'||event==='flee'?(move<.99?'run':'idle'):event==='cheer'?(i%2?'clap':'cheer'):'stare';
 return {x:seed+side*distance*move,y:365+(i%3)*10-(event==='yield'?sin(PI*move)*10:0),
  action,face:!active?'calm':event==='cheer'?'happy':event==='stare'?'blank':'panic',
  dir:active&&['shelter','flee'].includes(event)?side:(heroX>=seed?1:-1)};
}

export function paintNPCs(g, world, p, t, u, heroX, dir) {
 const event=npcEvent(p.npcEvent, p.action);
 if(!event || p.framing==='close') return;
 const count = Number.isInteger(+p.npcCount)&&+p.npcCount>=1 ? Math.min(6,+p.npcCount) : 3;
 const trigger = p.npcAt==null||p.npcAt===''||!Number.isFinite(+p.npcAt) ? .29 : Math.min(.74,Math.max(.05,+p.npcAt));
 if(event==='shelter'){
   for(let i=0;i<57;i++){
     const x=(i*179+t*217)%1040-65,y=(i*103+t*324)%415;
     g.line('#d0efff72',1.5,x,y,x-10,y+23);
   }
 }
 for(let i=0;i<count;i++){
   const q=npcPose(event,i,u,heroX,dir,trigger);
   if(q.x < -75 || q.x > 1035) continue;
   actor(g,{action:q.action,face:q.face,outfit:world,variant:i},t+i*.233,u,q.x,q.y,.65+(i%3)*.036,q.dir,'civilian');
 }
}
