import {shiftAction} from '../../core/shift.mjs';
import {drawShift} from './shift-actions.mjs';
import {drawStoryDressing} from "./story-dressing.mjs";
import {drawBlocking} from './blocking.mjs';
import {actor,item} from './actor.mjs';
import {paintNPCs} from './npc.mjs';
import {paintWeather,shotFrame} from './film.mjs';
import {tools,clamp,smooth,ink,sun,sin,cos,PI,white} from './tools.mjs';
const palettes={
 coast:['#542c89','#f26292','#ffbe74','#553c72','#30254d','#69fff2'],
 rome:['#489ec3','#ffdc99','#ffc388','#e5ac70','#bf724c','#fff1b1'],
 ruins:['#0b192d','#2e7271','#eab479','#414454','#191c32','#b0ed87']
};
function gateway(g,x,y,z,t){
 const {at,oval,star,c}=g;
 at(x,y,z,0,()=>{
 oval(0,0,119,172,'#733ae22a');oval(0,0,100,154,'#2d174a','#fd93ed',8);
 for(let i=1;i<=9;i++){let f=(i/10+t*.6)%1;oval(0,0,93*f,146*f,'#8c4dd130',i%2?'#5bebff':'#ef82ff',2.8*f)}
 for(let i=0;i<18;i++){let a=i*3.84+t*2;star(109*cos(a),166*sin(a),4+i%6,white)}
 })
}
function stage(id,background,c,t,p,info){
 c.save();
 try{
 c.scale(2,2);c.lineJoin='round';c.lineCap='round';
 const g=tools(c),{rect,line,txt,oval,poly,grad,at,star}=g;
 if(shiftAction(p))return drawShift(g,p,info);
 if(p.blocking && drawBlocking(g,id,p,t,info))return;
 const u=info.u,v=smooth(u),a=p.action,d=p.dir==='left'?-1:1;
 const [top,mid,low,road,bottom,accent]=palettes[id];
 const sky=({night:['#0c132f','#593069','#df5696'],gold:['#a74862','#fe9664','#ffe8a0'],sunrise:['#5498cb','#ffd5a4','#fff4b7']})[p.light]||[top,mid,low];
 rect(0,0,960,376,grad(0,321,...sky));
 const sx=id==='rome'?382:600,sy=id==='ruins'?113:165;
 for(let j=0;j<4;j++)oval(sx,sy,93+j*17,93+j*17,'#fff69813');
 oval(sx,sy,85,85,grad(sy-85,sy+85,'#fffbd2',id==='ruins'?'#a3ffcc':'#ffbd5d'));
 if(id==='coast')for(let j=0;j<6;j++)rect(sx-87,sy+j*13,174,2+j,'#fb8794');
 if(id==='ruins'||p.light==='night')for(let j=0;j<42;j++)star(j*291%960,j*137%210,1.7+sin(t+j),white);
 background(g,p,t,u);
 if(id==='ruins'&&p.layout==='shop'){
   rect(20,94,924,267,'#1f2e37');rect(40,163,880,190,'#326466');
   for(let j=0;j<9;j++){rect(42+j*104,165,7,189,ink);line('#538584',8,58+j*104,303,100+j*104,191)}
   rect(17,86,927,69,'#281c34',8,'#eb7659',4);
   txt('M I D N I G H T   D I N E R',438,123,38,'#ffd385',558);
   for(let i=0;i<17;i++)rect(16+i*55,158,55,29,i%2?'#ad4950':'#ffdc98',6)
 }
 rect(0,361,960,181,grad(361,540,road,bottom));
 rect(0,365,960,6,id==='rome'?'#ffe3a6':'#191b36');
 const travel=a==='ride'||a==='brake'||a==='sprint';
 for(let j=0;j<7;j++){
 let x=j*183-((travel?u*722*d:0)+924)%183;
 rect(x,465,99,5,id==='rome'?'#a14e3a55':'#f4bf788f');
 if(id==='rome')line('#67373355',2,x+33,373,x-9,539)
 }
 for(let j=0;j<26;j++)oval(j*281%960,379+j*83%132,4+j%19,1.7,'#30143039');
 if(id==='rome')for(const h of [392,421,499])line('#7e3f3355',3,0,h,960,h);
 if(p.layout==='lane')for(let k=0;k<3;k++){rect(790+k*45,354+k*12,84,69,'#995436',5,ink);line('#f3a661',6,801+k*45,362+k*12,859+k*45,408+k*12)}
 if(p.dressing)drawStoryDressing(g,id,p,t,u);
 if(p.atmosphere&&p.atmosphere!=='off')paintWeather(g,p.atmosphere,t,0);
 const framing=shotFrame(p.shot,p.framing),close=framing==='close',guest=p.guest!=='none'&&p.guest,wide=framing==='wide';
 let z=close?2.94:wide?1.04:framing==='pair'?1.57:1.69;
 let x=guest?314:454,y=close?574:441;
 const walk=['walk','run','sprint','sneak','carry','march','leap','back','limp','crawl','ride','brake'].includes(a);
 if(walk&&!close)x=guest?121+191*u:travel?187+525*(a==='brake'?v:u):245+407*u;
 if(a==='back')x=guest?399-182*u:652-347*u;
 if(p.portal==='out'){x=418+218*v;gateway(g,d===1?646:314,270,1.06,t)}
 if(p.portal==='in'&&u<.42)gateway(g,d===1?316:644,248,smooth(1-u*2.3)*.98+.001,t);
 if(p.chase)x=300+225*smooth(u/.6);
 if(p.response==='ride')x=120+326*u;
 if(p.guest==='cook'&&p.action==='take')x=386-120*smooth(u*1.3);
 if(p.portal==='in')x=431;
 if(d===-1)x=960-x;
 const follow=p.chase?x-d*(228+37*sin(PI*clamp(u/.66))):0;
 if(p.npcEvent&&p.npcEvent!=='off')paintNPCs(g,id,framing===p.framing?p:{...p,framing},t,u,x,d);
 const pass=p.handoff&&guest;
 const boxX=480+d*(-59+126*v);
 if(p.layout==='shop'&&id==='coast'&&p.guest==='cook'){
  rect(575,281,242,94,ink,10);rect(583,291,226,72,'#e05367',4)
 }
 if(guest){
 const crowd=guest==='crowd',kind=crowd?'zombie':guest;
 if(crowd)for(let j=0;j<6;j++)actor(g,{action:'limp',face:'blank'},t+j,u,p.chase?follow-d*(112+j*68):d===1?713+j*71-151*u:247-j*71+151*u,386+j*6,.94+j*.04,-d,kind);
 let gx=guest==='crowd'?708-181*u:a==='give'?616:658;
 if(d===-1)gx=960-gx;
 if(p.chase)gx=follow;
 if(p.response==='ride')gx=d===1?1010-1230*u:-50+1230*u;
 if(pass)gx=480+d*134;
 actor(g,{grip:pass?Math.max(25,Math.min(99,Math.abs(gx-boxX)/1.5-27)):0,action:p.chase?(u>.62?'idle':'run'):p.response||'idle',face:p.reaction||'calm',prop:p.guestProp||'none'},t+.2,u,gx,p.response==='ride'?380:437,p.response==='ride'?1.13:1.5,-d,kind)
 }
 if(p.layout==='shop'&&p.guest==='cook'&&d===1){
   rect(529,342,287,108,'#342747',8,ink);rect(514,332,314,21,'#ffcc82',8,ink);
   txt('SLICE CLUB',671,394,31,sun);rect(547,423,246,5,accent);
 }
 const opts={...p,grip:pass?Math.max(25,Math.min(99,Math.abs(x-boxX)/z-28)):0,action:p.chase&&u>.62?'pant':p.action,prop:pass?'none':p.prop,outfit:!p.outfit||p.outfit==='auto'?id:p.outfit};
 if(p.portal==='in'){x-=d*115*(1-smooth(u*3));z*=.07+.93*smooth(u*3)}
 actor(g,opts,t,u,x,y,z,d);
 if(pass)item(g,p.prop,boxX,349,0,1.48,p.propLabel);
 if(p.extra==='loaf')item(g,'bread',d===1?673:287,426,-.13,2);
 if(p.portal==='out'||p.portal==='in'){const flash=p.portal==='in'?1-u*8:8*u-7;rect(0,0,960,540,'rgba(255,245,254,'+clamp(flash)+')')}
 if(p.atmosphere&&p.atmosphere!=='off')paintWeather(g,p.atmosphere,t,1);
 if(p.label){
 const w=Math.min(433,44+p.label.length*12);
 rect(31,25,w,38,ink,8);rect(40,33,5,22,accent,2);
 txt(p.label,40+w/2,45,17,white,w-31)
 }
 if(p.sign&&u>.15)at(guest?(d===1?686:274):close?795:713,guest?(p.layout==='shop'?59:107):close?236:158,Math.max(.01,smooth((u-.15)*7)),0,()=>{
 const width=Math.min(377,44+String(p.sign).length*15);
 poly(ink,-23,22,-5,48,8,22);rect(-width/2,-28,width,59,ink,14,accent,3);txt(p.sign,0,3,23,accent,width-24)
 });
 }finally{c.restore()}
}
export function pack(id,name,background){
 const layouts={street:'Đường phố',shop:'Cửa hàng',vista:'Toàn cảnh',lane:'Ngõ nhỏ'};
 return {name:'Worlds · '+name,scenes:Object.entries(layouts).map(([layout,title])=>({id:'world_'+id+'_'+layout,name_vi:'V8.4 · '+name+' · '+title,dur:4,
 doc:'World scene. layout street/shop/vista/lane, action, face, prop, guest, outfit, light, framing, dir, portal, label, sign.',
 params:{layout,action:'idle',face:'calm',prop:'none',guest:'none',outfit:'auto'},
 render:(c,t,p,i)=>stage(id,background,c,t,{...p,layout},i)}))}
}
