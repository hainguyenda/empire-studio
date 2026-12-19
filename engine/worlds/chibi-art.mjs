// Original V11.1 actor paths, shared by the old action renderer and joint rigs.
// Coordinates are local to the head centre or the standing character origin.
import {ink,white,sun,sin,abs} from './tools.mjs';
export function chibiCoat(g,{suit,shirt,hero,w}){
 const {rect,path,poly,line,oval}=g;
 if(suit==='rome')path('#bc3830',ink,3,-12,-83,-30,-37,-44-5*w,-24,-7,-28,3,-69);
 if(suit==='ruins')rect(-35,-81,29,45,'#976240',7,ink);
 path(shirt,ink,4,-14,-84,14,-84,22,-39,-21,-39);
 if(suit==='coast'){poly(white,-9,-79,10,-79,7,-42,-6,-42);line('#077a97',3,-18,-48,-8,-48)}
 if(suit==='rome'){line('#bd6734',7,-15,-80,17,-46);line('#6b3a2e',6,-18,-49,19,-49);oval(2,-49,5,5,sun)}
 if(suit==='ruins'){line('#2f373b',6,-10,-78,13,-46);rect(-16,-63,14,12,'#e8b068',2,ink,1.5)}
 if(hero){poly('#ea3d49',-12,-80,-42,-78,-57,-86+7*w,-48,-73,-59,-66+7*w,-18,-70);rect(-19,-86,39,13,'#f33f48',5,ink,2)}
}
export function chibiHead(g,{skin=white,hero=true,guard=false,role='hero',dead=false,p={},eyes=0,f='calm',t=1,a='idle',w=0,back=false}={}){
 const {at,rect,path,line,oval}=g;
 oval(0,0,42,40,skin,ink,4);
 if(hero){
 path('#30233c',ink,3,-41,4,-45,-19,-40,-31,-52,-38,-30,-39,-32,-49,-11,-43,5,-51,27,-42,42,-27,39,-14,23,-25,4,-17,9,-26,-17,-16,-28,-20,-33,1);
 line('#735273',3,-30,-31,-9,-36,3,-34);
 if(back){oval(0,0,41,39,'#30233c');line('#735273',3,-29,4,-17,16,10,21);return}
 at(-25,16,.9,-.28,()=>{rect(-9,-4,19,8,'#f1b882',2,'#a96745',1);rect(-3,-4,6,8,'#ffe0aa')})
 }else if(guard){
 rect(-23,-69,45,34,'#c72f3d',10,ink);rect(-43,-39,86,27,'#dea64f',12,ink);line(ink,5,-43,-14,44,-14)
 }else if(role==='civilian'){
 const hair=['#2d2546','#5c342b','#92683e'][p.variant%3]||'#2d2546';
 path(hair,ink,3,-41,-3,-40,-27,-29,-38,-4,-42,23,-40,39,-25,41,-5,26,-16,10,-20,-14,-16,-30,-4);
 }else if(dead){line('#608557',3,-22,-29,-15,-19,-24,-14);oval(26,19,4,4,'#84ab64')}
 else{for(let k=-1;k<=1;k++)oval(k*25,-40,21,18,white,ink,3);rect(-34,-38,68,22,white,5,ink)}
 const shut=f==='sleep'||(t%3.1<.087&&f!=='panic');
 for(let k of [-1,1]){
 const ex=5+eyes+16*k;
 if(shut||f==='wink'&&k===1||f==='blank'||f==='happy')line(ink,3,ex-6,1,ex,-(f==='happy'?3:0),ex+6,1);
 else{if(f==='panic'||dead)oval(ex,1,12,13,dead?'#fff090':white,ink,2);oval(ex+1,1,3.5,5,ink)}
 if(f==='mad'||f==='sad')line(ink,4,ex-8,-10+k*(f==='mad'?4:-4),ex+8,-10-k*(f==='mad'?4:-4))
 }
 if(f==='panic'||a==='laugh'){oval(8,21,10,10,ink);oval(9,26,6,3,'#ff7585')}
 else if(p.speaking){oval(8,21,8,2+5*abs(sin(t*17)),ink);}
 else if(dead){rect(-7,15,30,11,ink,3);rect(0,15,6,5,white)}
 else line(ink,3.3,-1,18,9,f==='happy'?25:f==='sad'?13:18,18,18);
 if(a==='cry')line('#60bdee',5,-11,7,-11,24);
 if(f==='panic')oval(-30,-8+4*w,3,7,'#6cd7f4')
}
