import {PEOPLE} from '../../core/native-actions.mjs';
import {actor} from './actor.mjs';
import {ink} from './tools.mjs';
const kGold='#fdd981', deep='#202d3b', muted='#5a7481', light='#ffefd5';
export function drawKey(g,x,y,k=1,angle=0,tag=''){
 g.at(x,y,k,angle,()=>{
  g.oval(-19,0,12,12,kGold,ink,2);g.oval(-19,0,4,4,'#57465b',ink,1.5);
  g.path(kGold,ink,2,-8,-5,23,-5,29,0,23,8,18,8,18,4,10,4,10,8,4,8,4,4,-8,4);
  if(tag){g.line(ink,2,-17,8,-5,18);g.rect(-9,15,37,20,light,4,ink,2);g.txt(tag,9,25,13,ink)}
 });
}
function plaque(g,x,y,w,title,open,lit){
 g.rect(x-4,y-4,w+8,34,deep,4);
 g.rect(x,y,w,26,lit?(open?'#8cddab':'#edb27b'):'#665b56',3);
 g.txt(title,x+w/2,y+13,w>150?16:12,lit?deep:'#a99c88',w-8);
}
export function shopExterior(g,s){
 const sh=s.shop;if(!sh||s.location!=='market_square')return;
 const {rect,line,path,txt,c}=g;
 rect(84,176,256,211,'#72546b',3,ink,3);
 rect(88,179,248,32,'#483b60',4,ink,2);
 for(let i=0;i<7;i++)rect(102+i*35,215,21,12,i%2?'#dca38c':'#f2d0a1',2);
 rect(159,226,142,156,deep,3,ink,3);
 if(sh.shutter<1){
  const h=151-sh.shutter*136;
  c.save();c.beginPath();c.rect(162,229,136,h);c.clip();
  rect(162,229,136,152,'#8597a1');
  for(let j=0;j<14;j++)line('#5f7687',2,162,231+j*12,298,231+j*12);
  c.restore();
  line('#3a4a58',4,162,229+h,298,229+h);
  if(h>19)line('#304052',4,246,224+h,266,224+h);
 }
 rect(94,234,56,147,sh.lit?'#e8b372':'#334559',2,ink,3);
 path(sh.lit?'#ffd98f':'#51647a',null,0,100,239,120,239,100,287);
 line('#634d61',3,122,234,122,381);
 const a=s.actors[sh.lead];
 plaque(g,99,278,46,sh.open?sh.sign:'CLOSED',sh.open,sh.lit);
 txt(sh.number,230,196,21,light);
 if(sh.shutter<.08){
  const q=a?.jiggle??0, ox=256+q*2;
  if(sh.locked)g.oval(ox,361,10,14,null,'#293b4d',3);
  else g.line('#293b4d',3,ox-6,365,ox-10,349,ox+3,346,ox+9,351);
  g.rect(ox-9,359,18,14,sh.locked?kGold:'#a46455',2,ink,2);
  if(!sh.locked)drawKey(g,ox+5,368,.55,-.3);
 }
}
export function drawInterior(g,s,view,t,u){
 const sh=s.shop,a=s.actors[sh.lead],on=sh.lit;
 const {c,rect,oval,line,path,txt,grad}=g;
 if(view==='note_insert'){
  rect(0,0,960,540,grad(0,540,'#543b49','#231c32'));
  for(let y=40;y<540;y+=68)line('#644556',2,0,y,960,y);
  g.at(480,270,1,-.036,()=>{
   const unfold=a.readReach??(sh.read?1:0), open=.18+.82*unfold;
   c.scale(1,open);
   rect(-245,-82,490,206,'#281c2bad',13);
   rect(-254,-117,500,206,'#efe3c1',5,ink,3);
   if(unfold<.55){
    path('#dac79c','#9c805d',2,-248,-110,0,14,243,-110);
   }else{
    for(let i=0;i<6;i++)line('#dbc9a9',1,-218,-80+i*24,214,-80+i*24);
    txt('FOR THE NEXT KEEPER',-4,-60,24,'#675345');
    txt(sh.read?sh.note:'…',-4,4,39,'#362b48',443);
    line('#987551',2,-160,46,151,46);
   }
  });
  return;
 }
 rect(0,0,960,540,grad(0,540,on?'#866477':'#203043',on?'#3b2f49':'#192434'));
 rect(50,58,860,363,on?'#d0a6a0':'#45556b',4,ink,4);
 for(let x=70;x<920;x+=88)line(on?'#bf9593':'#3f4f66',2,x,75,x,415);
 path(on?'#7e5368':'#343545',ink,3,50,415,910,415,960,540,0,540);
 for(let x=70;x<960;x+=112)line(on?'#68465b':'#262d3a',2,480+(x-480)*.8,415,x,540);
 rect(665,116,179,292,on?'#5c4b6d':'#243346',4,ink,4);
 rect(681,132,146,208,on?'#ebc081':'#4d606d',3,ink,3);
 path(on?'#ffe2a4':'#768491',null,0,687,137,743,137,688,226);
 line('#614964',4,751,134,751,340);line('#614964',4,685,239,824,239);
 const turn=a.signReach?Math.abs(Math.cos(Math.PI*u)):1;
 g.at(755,221,1,0,()=>{c.scale(Math.max(.08,turn),1);plaque(g,-52,-13,100,sh.open?sh.sign:'CLOSED',sh.open,on)});

 rect(97,160,265,118,on?'#79556d':'#303d50',5,ink,3);
 for(let y=202;y<=251;y+=49){
  line(on?'#efb090':'#53657b',5,110,y,344,y);
  for(let i=0;i<5;i++)rect(116+i*42,y-23,16+(i%2)*8,22,on?['#d37677','#efc47d','#5c9ca9'][i%3]:'#4c5f71',2,ink,1);
 }
 line('#342739',5,492,59,492,112);
 path(on?kGold:'#354559',ink,3,451,149,473,114,511,114,532,149);
 if(on){
  c.save();c.globalAlpha=.28;path('#ffdc88',null,0,453,149,531,149,703,478,275,478);c.restore();
  oval(492,150,29,6,'#fff0b4');
 }
 rect(375,247,20,24,on?'#f0ccbc':'#8296a3',3,ink,2);
 line(ink,2,382,on?254:262,389,on?254:262);
 rect(458,331,144,75,on?'#99687b':'#3c4e60',4,ink,3);
 rect(447,322,165,13,on?'#e5a685':'#5b6877',4,ink,2);
 rect(511,319,44,9,on?light:'#8b8b7b',2,ink,1);
 const reach=a.switchReach||a.readReach||a.signReach||0;
 const ax=448+250*(a.signReach||0), ay=435-62*(a.signReach||0);
 actor(g,{...PEOPLE[a.model],action:'idle',face:on?'happy':'calm',pose:reach?{h:0,tilt:.11*reach,arm:[24+(a.switchReach?-85:a.signReach?22:55)*reach,-57-(a.switchReach?85:a.signReach?62:12)*reach]}:undefined},t,u,ax,ay,1.2,1,'civilian');
 if(!on){c.save();c.globalAlpha=.19;rect(0,0,960,540,'#172435');c.restore();}
}
export function drawShopInsert(g,s,view,u){
 const sh=s.shop,a=s.actors[sh.lead];
 if(view==='key_insert'){
  g.rect(0,0,960,540,g.grad(0,540,'#406d85','#243149'));
  g.oval(475,284,186,127,'#5a8ca3');
  g.rect(0,390,470,151,'#1f657a',65,ink,4);
  g.oval(463,306,144,88,PEOPLE[a.model].skin,ink,4);
  const x=474, y=316-56*(a.inspect??(sh.key==='hand'?1:0));
  drawKey(g,x,y,4.3,-.38+(a.inspect??1)*.2+(a.inspect==null?.55*u:0),sh.number);return true;
 }
 if(view==='lock_insert'){
  g.rect(0,0,960,540,g.grad(0,540,'#93a5af','#46596b'));
  for(let y=7;y<540;y+=48)g.line('#718591',4,0,y,960,y);
  const dx=(a.jiggle??0)*4;
  if(sh.locked)g.oval(477+dx,228,71,91,null,'#273848',17);
  else g.line('#293848',17,430,228,409,200,399,173,412,147,444,125,472,129,490,149);
  g.rect(414+dx,212,125,127,sh.locked?'#ca9863':'#b18968',14,ink,6);
  g.oval(480+dx,270,10,14,deep);
  if(a.turn!==undefined||sh.key==='lock'){
   const angle=-.26+(a.turn??1)*.62;
   drawKey(g,568+66*(1-(a.reachShop??1)),277,3.5,angle,sh.number);
  } else if(a.reachShop)g.oval(570,269,59*a.reachShop,37,PEOPLE[a.model].skin,ink,3);
  return true;
 }
 return false;
}
