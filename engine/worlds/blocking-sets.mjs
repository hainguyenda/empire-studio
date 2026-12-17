import {ink,white,sun,clamp,sin} from './tools.mjs';

export function seat(g,x=278,y=392){
 const {rect,line}=g;
 rect(x-125,y-114,280,112,'#a73a52',12,ink,5);
 for(let i=0;i<6;i++)line('#c75a69',3,x-105+i*46,y-98,x-105+i*46,y-14);
 rect(x-126,y-19,279,37,'#cf5659',8,ink,5);
 rect(x-100,y+17,233,38,'#382139',5,ink,4);
}
function sign(g,text,x,y,w=206){
 g.rect(x-w/2,y-19,w,38,'#271c35',6,'#ed886d',3);g.txt(text,x,y,18,sun,w-14);
}
export function paintBlockingSet(g,set,p,t,u){
 const {rect,line,txt,oval,grad,poly}=g;
 const place=p.locationName||({diner:'HARBOR DINER',repair:'REPAIR SHOP',alarm:'PUMP STATION'})[set]||'NEON COAST';
 switch(set){
 case 'diner': {
   rect(0,0,960,540,grad(0,540,'#53364b','#9d5370','#f2ac81'));rect(0,358,960,182,'#835969');
   for(let j=0;j<8;j++)line('#ad798b',2,j*145,364,230+j*116,540);
   rect(48,87,337,210,'#272047',12,ink,5);rect(64,102,304,180,grad(102,282,'#383476','#d56e82'));
   for(let j=0;j<7;j++)rect(70+j*50,161+j%3*20,28,105-j%3*20,'#292248');
   for(let j=0;j<4;j++)line('#fba784',4,70+j*90,109,70+j*90,275);
   sign(g,place,622,72,300);
   rect(502,336,365,28,'#ffc38c',9,ink,4);rect(549,363,250,69,'#4a273b',7,ink,4);
   rect(814,111,95,238,'#633448',4,ink,5);rect(825,124,73,118,'#ca7992',4);
   oval(890,263,5,6,sun);
   break;
 }
 case 'repair':{
   rect(0,0,960,540,grad(0,540,'#172c42','#654052','#322b38'));
   rect(300,77,595,312,'#494354',8,ink,6);
   rect(510,127,306,270,'#202536',8,ink,5);
   const open=clamp(p.doorOpen||0),w=306*(1-open);
   if(typeof p.shutterLift==='number'){
     const h=270-p.shutterLift;rect(510,127,306,h,'#566174',4,ink,5);
     for(let yy=143;yy<127+h-4;yy+=19)line('#30394d',2,513,yy,813,yy);
     rect(594,119+h,138,14,'#a4abb5',4,ink,3);
   }else if(w>3){rect(510,127,w,270,'#566174',4,ink,5);for(let k=0;k<13;k++)line('#30394d',2,513,142+k*19,510+w-3,142+k*19);}
   rect(0,397,960,145,'#504052');line('#a68a93',5,0,398,960,398);
   sign(g,place,642,81,291);oval(858,153,12,11,'#35202b');
   break;
 }
 default:{
   rect(0,0,960,360,grad(0,360,'#392f68','#bf6185','#e7a67f'));
   if(set==='alarm'){rect(85,75,805,292,'#34314e');rect(203,211,147,158,'#262942');sign(g,place,488,155,315);}
   else{
    for(let n=0;n<8;n++){const h=106+(n*37)%112,xx=120*n;rect(xx,361-h,95,h,n%2?'#58435b':'#65506e');for(let j=0;j<4;j++)rect(xx+9+j*19,373-h,9,36,n%2?'#bc747b':'#ffd597')}
    rect(0,236,258,133,'#66354f');rect(10,271,235,63,'#be5a6c',8);sign(g,p.originName||'HARBOR DINER',132,235,224);
   }
   rect(0,362,960,178,grad(362,540,'#806474','#423a56'));line('#f0b49a',6,0,365,960,365);
   for(let i=0;i<7;i++)rect(25+i*151,473,78,4,'#eeb47373');
   if(set==='lane'){rect(734,384,91,14,'#586981',5);oval(786,415,68,13,'#8dc7ef61');line('#bbdcf263',3,740,416,822,419);}
 }
 }
}
export function repairBell(g,t,active) {
 const on=active&&Math.floor(t*1.3)%2===0;
 if(on)g.oval(682,92,68,56,'#ff40393b');
 g.oval(682,92,18,16,on?'#ff684d':'#4e2734',ink,4);
 g.rect(656,107,53,11,'#3b2839',4);
 return on;
}
export function itemCard(g,kind,p,x,y,scale=1,angle=0){
 const {rect,line,txt,oval,at,poly}=g;
 at(x,y,scale,angle,()=>{
  if(kind==='letter'){rect(-60,-33,120,66,'#fff0c4',7,ink,4);line('#aa825e',3,-57,-29,0,5,57,-29);oval(0,5,12,12,'#be4b5d',ink,2);return;}
  if(kind==='bag'){rect(-31,-5,62,51,'#ba7844',7,ink,4);line(ink,5,-16,-6,-13,-21,12,-21,16,-6);line('#e9b86b',3,-23,12,23,12);return;}
  if(kind==='jacket'){
    poly('#1e9ea6',-61,-28,-25,-39,24,-39,62,-28,76,15,48,27,38,3,38,41,-38,41,-38,3,-48,27,-76,15);
    line(ink,4,-32,-31,0,-7,31,-32);line('#adeccc',3,0,-7,0,41);return;
  }
  if(kind==='clock'){
   rect(-85,-40,170,79,'#402238',12,ink,5);
   if(p.faceDown){rect(-64,-22,128,46,'#593347',8);line('#8d5d70',3,-50,8,48,8);}
   else{rect(-70,-26,140,52,'#1f293b',6);txt(p.clockText||'00:00',0,0,31,'#f9f096',125);}
   return;
  }
  if(kind==='stamp'){
   rect(-61,-57,122,113,'#fbdfab',7,ink,4);rect(-47,-16,94,37,null,5,'#a6354d',5);txt(p.stampText||'DONE',0,3,20,'#a6354d',87);return;
  }
  rect(-97,-69,194,138,kind==='badge'?'#f9d080':'#fff0cf',10,ink,4);
  if(kind==='badge'){
    rect(-82,-38,67,77,'#fff6de',8);
    oval(-49,-5,23,24,'#fffaef',ink,2);
    poly('#30233c',-73,-6,-73,-22,-63,-30,-49,-34,-32,-25,-24,-15,-28,-7,-40,-14,-55,-15,-67,-6);
    oval(-56,-3,3,4,ink);oval(-39,-3,3,4,ink);line(ink,2,-55,12,-45,14,-38,11);
    txt(p.roleLabel||'NIGHT COURIER',37,-22,17,ink,97);
    txt(p.actorName||'SAM P.',36,8,16,'#793d48',93);line('#87585d',3,-4,31,74,31);
  }else{
    txt(p.noteHeading||'ROUTE NOTE',0,-43,18,ink,176);
    line('#ae7a68',2,-81,-28,81,-28);
    txt(p.noteLine||'',0,-5,16,'#9e334f',171);
    if(p.noteLine2)txt(p.noteLine2,0,17,15,ink,172);
    txt(p.noteSignature||'',22,47,14,'#813948',142);
  }
 });
}
