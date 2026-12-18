import {Image,ImageDraw,ImageFont,ImageFilter,range,zip,enumerate,mod,grad,beginRoadFrame,endRoadFrame} from './road-canvas-ops.mjs';
// Procedural vector artwork. No image/video bytes or links to reference footage.
let AMBER,BRIGHT,DARK,DUSK,F,GOLD,H,INK,INTR,LITE,MONO,MeterFont,Msmall,NIGHT,OCHRE,PALE,RED,REDL,ROAD,SKIN,SKY,SPR,TAX,TEAL,W,random_cols;
[W,H]=[720,1280];
INK="#17192c";
NIGHT="#22273d";
BRIGHT="#fff2cc";
PALE="#ffd49c";
SKIN="#ecad7e";
DUSK="#b76664";
TEAL="#329c9b";
LITE="#7bd2b0";
DARK="#205667";
RED="#db5477";
REDL="#f88b91";
function cm(x){
 return Math.max(0,Math.min(1,x));
}
function ease(x){
 x=cm(x);
 return ((x*x)*(3-(2*x)));
}
function mix(a,b,t){
 return (Array.from(zip(a,b),([x,y])=>Math.trunc((x+((y-x)*t)))));
}
function it(a,b,k){
 return (a+((b-a)*k));
}
function poly(d,p,c,edge=null,w=3){
 d.polygon(p,{fill:c});
 if(edge){
  d.line([...p,...[p[0]]],{fill:edge,width:Math.max(1,Math.trunc(w)),joint:"curve"});
 }
}
function line(d,p,c,w=3){
 d.line(p,{fill:c,width:Math.max(1,Math.trunc(w)),joint:"curve"});
}
function ell(d,box,c,e=null,w=1){
 d.ellipse(box,{fill:c,outline:e,width:Math.max(1,Math.trunc(w))});
}
function dot(d,x,y,r,c){
 d.ellipse([(x-r),(y-r),(x+r),(y+r)],{fill:c});
}
function rect(d,j,c){
 d.rectangle(j,{fill:c});
}
function prism(d,x,y,w,h,j,c){
 poly(d,[[x,y],[(x+w),y],[((x+w)+j),(y-j)],[(x+j),(y-j)]],c,INK,2);
 poly(d,[[(x+w),y],[((x+w)+j),(y-j)],[((x+w)+j),((y+h)-j)],[(x+w),(y+h)]],"#2b2948",INK,2);
 poly(d,[[x,y],[(x+w),y],[(x+w),(y+h)],[x,(y+h)]],c,INK,2);
}
function P(x,y){
 return [x,y];
}
function palms(d,x,y,size,col="#335867",lean=0){
 let c,x2,y2;
 function p(xx,yy){
  return [(x+(xx*size)),(y+(yy*size))];
 }
 poly(d,[p((-4),0),p(1,(-98)),p((lean+9),(-186)),p((lean+14),(-186)),p(7,(-89)),p(5,0)],col);
 c=[(lean+11),(-184)];
 for([x2,y2] of [[(-79),(-183)],[(-56),(-210)],[(-15),(-232)],[41,(-231)],[82,(-202)],[94,(-168)],[65,(-145)],[(-45),(-150)]]){
  poly(d,[p(...c),p(((c[0]+x2)*0.57),(y2-22)),p(x2,y2),p(((x2+c[0])*0.49),(y2+3))],col);
 }
}
function horizon(d,y=384,shift=0){
 let ht,i,j,k,w,xx;
 d.ellipse([(489+(shift*0.1)),(y-286),(667+(shift*0.1)),(y-108)],{fill:"#ffd29a"});
 for(j of range(4)){
  rect(d,[(480+(shift*0.1)),((y-168)+(j*12)),(670+(shift*0.1)),((y-163)+(j*12))],"#d17e83");
 }
 for(i of range(31)){
  xx=(((i*34)-132)+mod(shift,66));
  ht=(40+mod((i*39),117));
  w=(16+mod((i*27),19));
  rect(d,[xx,(y-ht),(xx+w),(y+10)],["#655279","#724e71","#5a4c75"][mod(i,3)]);
  for(k of range(1,5)){
   if((mod(i,4)!==0)){
    rect(d,[(xx+4),((y-ht)+(k*11)),(xx+7),(((y-ht)+(k*11))+4)],"#b97684");
   }
  }
 }
 for(i of range(5)){
  palms(d,((45+(145*i))+(shift*0.18)),(y+32),(0.38+(mod(i,2)*0.21)),"#464568",((-23)+(i*9)));
 }
}
function specs(d,x,y,scale=1,blink=0,look=0,tilt=0,lower=0){
 let a,b,c,dp,e,eye,h,j,xx,yy;
 function p(a,b){
  return [(x+(a*scale)),(y+((b+(a*tilt))*scale))];
 }
 function q(arr,c,e=null,w=3){
  poly(d,Array.from(arr,(r)=>p(...r)),c,e,(w*scale));
 }
 function l(arr,c,w=3){
  line(d,Array.from(arr,(r)=>p(...r)),c,(w*scale));
 }
 q([[(-55),62],[(-36),36],[36,35],[55,68],[102,85],[142,143],[144,169],[(-151),169],[(-123),121],[(-116),89]],TEAL,INK,4);
 q([[(-151),169],[(-122),105],[(-91),88],[(-77),119],[(-96),169]],DARK);
 q([[30,69],[72,79],[103,121],[128,169],[45,169],[9,130]],"#248485");
 q([[(-37),60],[(-34),20],[34,18],[45,62],[24,85],[(-2),102],[(-25),87]],DUSK,INK,3);
 q([[(-32),49],[(-21),35],[37,35],[41,55],[8,78],[(-14),81]],SKIN);
 q([[(-44),58],[(-17),97],[(-38),112],[(-65),76]],LITE,INK,2);
 q([[44,55],[10,94],[40,113],[70,70]],LITE,INK,2);
 l([[(-10),103],[3,139],[5,169]],DARK,3);
 for([a,b] of [[(-103),121],[(-72),136],[69,133],[100,112],[(-85),154],[75,154]]){
  l([[(a-6),(b+7)],[a,b],[(a+9),(b-1)]],"#63b7a0",1.5);
 }
 q([[(-65),(-65)],[(-54),(-101)],[(-20),(-114)],[30,(-113)],[65,(-91)],[75,(-57)],[73,(-11)],[60,26],[36,57],[9,64],[(-22),58],[(-45),40],[(-64),3],[(-71),(-30)]],SKIN,INK,4);
 q([[41,(-107)],[64,(-89)],[72,(-55)],[68,(-12)],[60,26],[34,56],[13,62],[(-7),57],[31,35],[47,13],[53,(-29)]],DUSK);
 q([[(-51),(-45)],[(-42),(-75)],[(-15),(-88)],[(-27),(-69)],[(-36),(-36)],[(-43),(-16)],[(-49),16],[(-64),(-12)]],"#ffd39a");
 q([[(-68),(-18)],[(-79),(-23)],[(-87),(-12)],[(-82),8],[(-69),19],[(-63),10]],SKIN,INK,2);
 l([[(-81),(-11)],[(-75),(-15)],[(-70),(-6)],[(-76),(-2)]],DUSK,2.1);
 q([[(-70),(-26)],[(-82),(-43)],[(-80),(-76)],[(-91),(-92)],[(-62),(-103)],[(-51),(-124)],[(-3),(-131)],[21,(-122)],[49,(-124)],[73,(-105)],[84,(-87)],[82,(-64)],[71,(-35)],[63,(-35)],[67,(-66)],[53,(-77)],[25,(-83)],[(-1),(-74)],[(-34),(-78)],[(-51),(-60)],[(-55),(-21)]],"#312637",INK,4.5);
 q([[(-82),(-94)],[(-50),(-103)],[(-48),(-117)],[(-8),(-123)],[17,(-117)],[45,(-119)],[69,(-105)],[38,(-103)],[11,(-105)],[(-7),(-98)],[(-42),(-96)],[(-62),(-78)]],"#5a3e50");
 l([[(-51),(-109)],[(-25),(-118)],[3,(-118)]],"#a06762",2.4);
 l([[31,(-113)],[51,(-111)],[65,(-100)]],"#87535e",2.4);
 l([[(-61),(-67)],[(-54),(-52)],[(-58),(-39)]],"#352a3a",2.8);
 for(eye of [(-27),39]){
  xx=eye;
  yy=(-29);
  l([[(xx-14),(yy-11)],[(xx-4),(yy-16)],[(xx+12),(yy-12)]],"#442e40",4);
  h=(3+(6*(1-blink)));
  if((blink<0.96)){
   q([[(xx-14),yy],[(xx-6),(yy-h)],[(xx+9),(yy-(h*0.72))],[(xx+15),(yy-1)],[(xx+6),(yy+(h*0.5))],[(xx-6),(yy+(h*0.47))]],"#fff1cd",INK,2);
   j=(xx+look);
   [a,b]=p((j-4),(yy-(h*0.68)));
   [c,e]=p((j+5),(yy+(h*0.44)));
   ell(d,[Math.min(a,c),Math.min(b,e),Math.max(a,c),Math.max(b,e)],"#41556b",INK,(1.4*scale));
   dp=p((j+1),(yy-(h*0.36)));
   dot(d,...dp,Math.max(1,(scale*1.2)),"#fff4dd");
  }else{
   l([[(xx-13),yy],[(xx-1),(yy+2)],[(xx+14),(yy-1)]],INK,2.4);
  }
 }
 l([[12,(-30)],[6,(-4)],[13,2],[22,(-1)]],"#ad6570",3);
 l([[(-9),25],[5,20],[22,23],[29,(21+lower)]],"#6e4750",2.2);
 l([[0,28],[16,29]],"#c98279",2);
 l([[(-35),9],[(-32),15],[(-39),21]],"#d48576",2);
 if((scale>0.7)){
  l([[(-35),42],[(-31),47]],"#ad6570",2);
  l([[(-28),46],[(-23),49]],"#ad6570",1.6);
 }
}
function shot1(t){
 let a,b,blink,d,i,im,off,scale,x,y;
 im=INTR.copy();
 d=ImageDraw.Draw(im);
 poly(d,[[28,63],[664,46],[690,683],[43,702]],"#8b687f");
 horizon(d,445,(t*150));
 for(i of range(10)){
  off=(mod(((i*148)-(t*275)),1600)-420);
  poly(d,[[off,368],[(off+32),368],[(off+276),590],[(off+241),590]],random_cols[mod(i,5)]);
 }
 poly(d,[[0,0],[720,0],[720,133],[610,137],[546,100],[93,116],[0,190]],NIGHT,INK,5);
 poly(d,[[0,124],[60,104],[162,673],[102,852],[0,815]],"#283c56",INK,5);
 poly(d,[[619,105],[720,157],[720,842],[618,748],[644,378]],"#33445b",INK,5);
 poly(d,[[3,649],[694,611],[720,1055],[0,1144]],"#382f4d",INK,5);
 poly(d,[[45,746],[103,656],[633,625],[655,831],[648,973],[55,970]],"#4a425b",INK,5);
 poly(d,[[207,307],[444,286],[482,332],[491,644],[202,669],[178,385]],"#322e49",INK,7);
 poly(d,[[206,327],[450,302],[472,350],[482,482],[224,492]],"#494258",INK,3);
 a=ease((t/1.02));
 b=ease(((t-0.18)/0.59));
 blink=(1-b);
 if((1.58<t&&t<1.81)){
  blink=Math.max(blink,Math.pow(Math.sin((((t-1.58)/0.23)*Math.PI)),0.6));
 }
 scale=(2.4+(0.31*ease((t/2.74))));
 specs(d,(392+(5*Math.sin((t*2)))),(454-(49*a)),scale,blink,(4*ease(((t-1.3)/0.8))),(0.08-(0.09*b)));
 ell(d,[214,620,609,1020],null,"#281f37",28);
 ell(d,[218,622,605,1006],null,"#566076",5);
 line(d,[[322,855],[402,807],[490,852]],"#22283b",18);
 ell(d,[370,780,439,844],"#465167",INK,4);
 for([x,y] of [[254,770],[565,765]]){
  ell(d,[(x-25),(y-47),(x+25),(y+20)],SKIN,INK,4);
  line(d,[[(x-11),(y-41)],[(x-15),(y-14)],[(x-5),(y+7)]],DUSK,3);
 }
 poly(d,[[0,938],[165,883],[447,922],[720,884],[720,1280],[0,1280]],"#262a42",INK,6);
 line(d,[[0,943],[163,892],[457,933],[720,896]],"#715774",4);
 return im;
}
random_cols=["#ab6c80","#b87682","#d48d85","#7f5b78","#a0697b"];
function rear(d,x,y,s,c){
 let x0;
 function p(a,b){
  return [(x+(a*s)),(y+(b*s))];
 }
 function q(a,col,e=INK,w=3){
  poly(d,Array.from(a,(k)=>p(...k)),col,e,(s*w));
 }
 q([[(-85),8],[83,8],[94,32],[86,58],[(-85),58],[(-94),30]],"#22243b");
 q([[(-90),5],[(-65),(-23)],[59,(-23)],[92,2],[87,45],[78,53],[(-77),53],[(-90),41]],c);
 q([[(-66),(-18)],[(-41),(-54)],[45,(-54)],[65,(-16)]],"#43647b");
 q([[(-42),(-49)],[42,(-49)],[53,(-22)],[(-54),(-22)]],"#5c8d9a",null);
 q([[(-20),(-44)],[(-9),(-44)],[(-3),(-23)],[(-15),(-23)]],"#93adab",null);
 q([[(-85),9],[85,9],[84,40],[(-86),40]],mix([155,86,117],[60,48,70],0.27));
 for(x0 of [(-70),51]){
  q([[x0,16],[(x0+21),16],[(x0+21),26],[x0,26]],"#ffc091",INK,1.5);
 }
 q([[(-17),21],[17,21],[17,32],[(-17),32]],"#e4bc9b",INK,1);
 line(d,[p((-81),35),p(81,35)],"#8b7490",(1.8*s));
}
function road(t){
 let c,d,h,haze,hh,hx,hy,i,im,j,k,s,sg,w,x,xx,y,yy;
 im=SKY.copy();
 d=ImageDraw.Draw(im);
 k=ease(((t-2.74)/2.8));
 hx=366;
 hy=389;
 horizon(d,hy,4);
 poly(d,[[0,455],[720,428],[720,828],[0,771]],"#438994");
 for(i of range(55)){
  y=(437+mod((i*31),421));
  x=mod((i*73),739);
  line(d,[[x,y],[((x+15)+mod(i,19)),(y+1)]],"#6aa2a2",1.4);
 }
 poly(d,[[(hx-51),hy],[(hx+46),hy],[742,1060],[720,1280],[0,1280],[(-33),1050]],"#545467",INK,5);
 poly(d,[[(hx-42),hy],[(hx+38),hy],[676,1089],[713,1280],[15,1280],[48,1067]],"#34354f");
 for(i of range(6)){
  y=((hy+36)+((i*i)*21));
  x=(361+(1.8*i));
  w=(2+(i*2));
  poly(d,[[(x-w),y],[(x+w),y],[(x+(w*1.3)),((y+20)+(i*6))],[(x-(w*1.3)),((y+20)+(i*6))]],"#d69e88");
 }
 for(xx of [(-30),745]){
  line(d,[[(hx+((xx-360)*0.14)),hy],[xx,1190]],"#a2a4a1",7);
 }
 for(i of range(5)){
  y=(445+((i*i)*34));
  for(sg of [(-1),1]){
   x=(360+(sg*(72+((i*i)*23))));
   line(d,[[x,y],[x,((y-19)-(i*15))]],DARK,(3+i));
   if(([2,3].includes(i))){
    palms(d,x,(y-10),(0.2+(i*0.15)),"#3b556b",(8*sg));
   }
  }
 }
 for([xx,yy,s,c] of [[324,543,0.47,"#8a95a4"],[408,558,0.43,"#cc978d"],[290,644,0.68,"#7d93a6"],[448,661,0.71,"#ceab8b"],[411,787,0.91,"#8594a6"]]){
  rear(d,xx,yy,s,c);
 }
 line(d,[[290,477],[290,515]],REDL,7);
 line(d,[[448,468],[448,506]],REDL,7);
 for(j of range(12)){
  line(d,[[(288+(j*13.4)),(474-(j*0.7))],[(289+((j+1)*13.4)),(474-((j+1)*0.7))]],((mod(j,2)===0)?RED:PALE),10);
 }
 for(x of [290,448]){
  dot(d,x,468,5,(mod(Math.trunc((t*8)),2)?"#ffee9d":"#fa7080"));
 }
 x=(266+(34*k));
 y=it(1125,930,k);
 rear(d,x,y,it(1.84,1.55,k),RED);
 haze=(Math.max(0,(0.62-Math.abs((t-5.0))))/0.62);
 if(haze){
  for(h of range(3)){
   hh=(haze*(19+(h*13)));
   ell(d,[((x-144)-hh),((y+43)-(hh*0.31)),((x-124)+hh),((y+47)+(hh*0.2))],null,"#856b85",1);
  }
 }
 return im;
}
function curb_back(t,shift=0){
 let d,i,im,j,x;
 im=SKY.copy();
 d=ImageDraw.Draw(im);
 horizon(d,499,(t*90));
 rect(d,[0,501,720,761],"#55798a");
 for(i of range(8)){
  x=(mod(((i*132)+(shift*2)),914)-84);
  for(j of range(5)){
   line(d,[[(x+(j*15)),(524+(42*j))],[((x+(j*15))+22),(524+(42*j))]],"#72949a",2);
  }
 }
 line(d,[[0,630],[720,586]],"#a3b1a5",8);
 for(i of range(12)){
  x=(mod(((i*82)+shift),900)-65);
  line(d,[[x,(712-(x*0.06))],[x,(629-(x*0.06))]],DARK,5);
 }
 poly(d,[[0,738],[720,669],[720,1280],[0,1280]],"#4b5066",INK,5);
 poly(d,[[0,977],[720,873],[720,1280],[0,1280]],"#6c6874");
 line(d,[[0,977],[720,873]],"#ca9b88",8);
 for(i of range(15)){
  x=(mod(((i*102)+(shift*1.27)),1576)-385);
  line(d,[[x,(978-(x*0.145))],[(x+214),1280]],"#514e65",3);
 }
 return im;
}
function sidecar(d,t,openk=0,carshift=0){
 let x,xx,y;
 function p(a,b){
  return [(a+carshift),b];
 }
 function q(a,c,e=INK,w=4){
  poly(d,Array.from(a,(k)=>p(...k)),c,e,w);
 }
 for(xx of [79,566]){
  ell(d,[((xx-53)+carshift),756,((xx+58)+carshift),923],"#252a42",INK,5);
  ell(d,[((xx-35)+carshift),781,((xx+40)+carshift),898],"#54637c",INK,4);
  ell(d,[((xx-13)+carshift),811,((xx+18)+carshift),866],"#a492a6",INK,2);
 }
 q([[(-48),729],[49,687],[152,650],[225,523],[459,504],[541,628],[717,651],[779,713],[778,789],[608,829],[523,842],[115,869],[(-70),865]],RED);
 q([[158,646],[229,529],[450,511],[530,633]],"#465a75");
 q([[189,631],[241,547],[329,534],[331,626]],"#63919d");
 q([[343,534],[445,526],[501,619],[347,625]],"#46667f");
 q([[220,572],[243,548],[269,544],[246,626],[222,628]],"#8cb3b5",null);
 q([[(-38),741],[266,693],[767,683],[741,780],[590,801],[122,851],[(-39),854]],"#ad3f67");
 q([[176,644],[552,615],[563,648],[186,686]],REDL,null);
 for([x,y] of [[666,685],[650,690]]){
  line(d,[p(x,y),p((x+61),(y-10))],PALE,4);
 }
 if((openk<0.08)){
  q([[217,643],[467,623],[506,660],[490,809],[239,841]],REDL,INK,5);
  line(d,[p(431,657),p(465,654)],"#fff0cf",5);
 }else{
  q([[217,643],[468,625],[504,653],[493,811],[239,841]],"#342d45",INK,5);
  q([[263,682],[439,653],[461,801],[251,821]],"#67445c",INK,3);
  x=it(234,93,openk);
  y=it(638,725,openk);
  q([[474,628],[x,y],[(x+13),(y+172)],[479,812]],RED,INK,6);
  q([[474,632],[(x+11),(y+10)],[(x+15),(y+42)],[476,675]],REDL,null);
  line(d,[p((x+28),(y+54)),p((x+72),(y+36))],"#f3c2a7",5);
 }
}
function limb(d,j,c,w){
 line(d,j,INK,(w+9));
 line(d,j,c,w);
}
function fullperson(d,x,y,s,t,motion=1,pose="run"){
 let ank,arm,e,h,hx,hy,i,knee,lean,leg,off,phase,shade,toe,x0,z;
 phase=((t-10.97)*14);
 h=Math.sin(phase);
 leg=(48*motion);
 off=((Math.abs(h)*11)*motion);
 if((pose==="step")){
  h=ease(((t-7.6)/1.22));
  off=0;
 }
 function p(a,b){
  return [(x+(a*s)),(y+((b-off)*s))];
 }
 function q(a,c,e=INK,w=4){
  poly(d,Array.from(a,(v)=>p(...v)),c,e,(w*s));
 }
 function l(a,c,w=3){
  line(d,Array.from(a,(v)=>p(...v)),c,(w*s));
 }
 for(i of [(-1),1]){
  if((pose==="step")){
   e=((i===1)?h:ease(((t-8.24)/1.0)));
   toe=(it((-44),29,e)+((i===1)?23:(-9)));
   ank=it(70,135,e);
  }else{
   toe=((i*h)*leg);
   ank=(132-((Math.max(0,(i*h))*44)*motion));
  }
  knee=((toe*0.71)+((i===1)?12:(-8)));
  shade=((i===1)?"#485d7b":"#29394f");
  limb(d,[p(((-8)+(i*17)),4),p(knee,67),p(toe,ank)],shade,(27*s));
  l([[knee,69],[(toe+3),(ank-10)]],"#617b8b",((i===1)?2.2:1.1));
  q([[(toe-17),(ank-6)],[(toe+13),(ank-8)],[(toe+29),(ank+6)],[(toe+25),(ank+15)],[(toe-22),(ank+15)]],"#e4c7a2",INK,3);
  l([[(toe-20),(ank+12)],[(toe+24),(ank+12)]],"#a6888d",2.3);
 }
 lean=((pose==="run")?(21*motion):7);
 q([[(-39),(-82)],[((-18)+lean),(-121)],[(29+lean),(-127)],[(57+lean),(-100)],[57,(-28)],[30,17],[(-39),14],[(-47),(-33)]],TEAL);
 q([[(-40),(-82)],[(-11),(-71)],[7,9],[(-37),13],[(-46),(-29)]],DARK,null);
 q([[(2+lean),(-109)],[(15+lean),(-88)],[(27+lean),(-110)],[(46+lean),(-108)],[35,(-72)],[12,(-82)],[(-4),(-73)]],LITE,INK,3);
 for([x0,z] of [[(-20),(-50)],[(-12),(-16)],[35,(-50)],[30,(-16)],[12,(-36)]]){
  l([[(x0-5),(z+6)],[x0,z],[(x0+9),(z-3)]],"#79bcad",1.8);
 }
 for(i of [(-1),1]){
  arm=((pose==="run")?((((-i)*h)*37)*motion):((i*8)+(13*ease(((t-8.1)/1.0)))));
  limb(d,[p(((i*32)+lean),(-103)),p((arm-7),(-61)),p((arm+19),((pose==="step")?(-49):((-74)+(Math.abs(arm)*0.19))))],((i===1)?"#66bda5":"#297d82"),(17*s));
  [hx,hy]=p((arm+19),((pose==="step")?(-49):((-74)+(Math.abs(arm)*0.19))));
  dot(d,hx,hy,(10*s),INK);
  dot(d,hx,hy,(7.5*s),SKIN);
 }
 q([[(10+lean),(-115)],[(12+lean),(-143)],[(34+lean),(-153)],[(42+lean),(-119)]],DUSK);
 q([[((-9)+lean),(-162)],[((-1)+lean),(-191)],[(28+lean),(-205)],[(54+lean),(-190)],[(60+lean),(-178)],[(57+lean),(-161)],[(67+lean),(-152)],[(56+lean),(-145)],[(54+lean),(-127)],[(35+lean),(-115)],[(15+lean),(-119)],[((-1)+lean),(-138)]],SKIN);
 q([[((-14)+lean),(-157)],[((-20)+lean),(-183)],[((-9)+lean),(-200)],[(8+lean),(-203)],[(23+lean),(-214)],[(53+lean),(-209)],[(65+lean),(-195)],[(56+lean),(-177)],[(42+lean),(-187)],[(24+lean),(-182)],[(17+lean),(-161)],[(5+lean),(-149)]],"#37283c");
 l([[((-7)+lean),(-196)],[(16+lean),(-202)],[(43+lean),(-201)],[(59+lean),(-194)]],"#895263",2.9);
 l([[(40+lean),(-167)],[(48+lean),(-172)],[(55+lean),(-168)]],"#513343",2.7);
 l([[(44+lean),(-159)],[(55+lean),(-159)]],BRIGHT,3.3);
 l([[(50+lean),(-160)],[(50+lean),(-155)]],INK,2.1);
 l([[(40+lean),(-136)],[(52+lean),(-138)]],"#955661",2.2);
}
function close_door(t){
 let d,dl,dm,hx,hy,im,layer,mask,o,q,z;
 im=curb_back(t,(-18));
 d=ImageDraw.Draw(im);
 o=ease(((t-5.79)/0.65));
 z=ease(((t-6.72)/0.74));
 sidecar(d,t,o,20);
 mask=Image.new("L",[W,H]);
 dm=ImageDraw.Draw(mask);
 dm.polygon([[108,402],[714,372],[714,824],[269,837],[253,710],[170,688]],{fill:255});
 layer=im.copy();
 dl=ImageDraw.Draw(layer);
 specs(dl,(368+(28*z)),(590-(139*z)),(1.2+(0.23*z)),0,2,0.12);
 q=[[(397+(44*z)),(656-(61*z))],[(444+(91*z)),(692-(12*z))],[(411+(140*z)),(741-(18*z))]];
 limb(dl,q,TEAL,30);
 [hx,hy]=q.at(-1);
 dot(dl,hx,hy,15,INK);
 dot(dl,hx,hy,11,SKIN);
 im.paste(layer,[0,0],mask);
 return im;
}
function exitcar(t){
 let carshift,d,i,im,x,y;
 im=curb_back(t,43);
 d=ImageDraw.Draw(im);
 carshift=(-105);
 sidecar(d,t,(1-(0.1*ease(((t-9.3)/1.0)))),carshift);
 x=(292+(ease(((t-7.58)/2.6))*260));
 y=(761+(ease(((t-8.1)/1.82))*139));
 ell(d,[(x-64),(y+97),(x+62),(y+125)],"#4b4b60");
 fullperson(d,x,y,1.17,t,0.5,"step");
 if((t>9.55)){
  for(i of range(4)){
   line(d,[[((x-160)-(i*30)),((y+27)-(i*9))],[((x-98)-(i*35)),((y+23)-(i*9))]],"#8a8293",2);
  }
 }
 return im;
}
function run(t){
 let c,d,gateX,i,im,s,shift,x,y,yy;
 s=ease(((t-11.1)/4.6));
 shift=((-(t-11.1))*188);
 im=curb_back(t,shift);
 d=ImageDraw.Draw(im);
 for([i,c] of enumerate(["#9da0ae","#7d899a","#bb8f8a","#c96981"])){
  x=(mod(((i*237)+shift),1310)-305);
  y=(727+(mod(i,2)*19));
  rear(d,x,y,1.41,c);
 }
 gateX=(1018+((t-11.1)*(-205)));
 if(((-125)<gateX&&gateX<872)){
  line(d,[[gateX,595],[gateX,844]],"#363e57",15);
  for(i of range(10)){
   yy=(644-(i*10));
   line(d,[[(gateX-(i*13)),yy],[(gateX-((i+1)*13)),(yy-10)]],((mod(i,2)===0)?RED:BRIGHT),12);
  }
  dot(d,gateX,607,8,PALE);
 }
 for(i of range(8)){
  x=(mod(((i*123)+(shift*1.5)),984)-120);
  y=(970+(mod(i,4)*45));
  line(d,[[x,y],[((x+54)+(mod(i,4)*16)),y]],"#a6858d",3);
 }
 x=((351+(99*s))+(16*Math.sin((t*2.1))));
 y=(857+(7*Math.sin((t*3.2))));
 ell(d,[(x-103),(y+162),(x+114),(y+187)],"#4b475e");
 fullperson(d,x,y,1.58,t,1.0,"run");
 return im;
}
function draw(t){
 let im;
 if((t<2.7333)){
  im=shot1(t);
 }else{
  if((t<5.7)){
   im=road(t);
  }else{
   if((t<7.56666)){
    im=close_door(t);
   }else{
    if((t<11.1)){
     im=exitcar(t);
    }else{
     im=run(t);
    }
   }
  }
 }
 return im;
}
AMBER="#efb44e";
GOLD="#ffe0a0";
OCHRE="#b77344";
F="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
MONO="/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf";
TAX=ImageFont.truetype(F,36);
MeterFont=ImageFont.truetype(MONO,48);
Msmall=ImageFont.truetype(MONO,16);
function dr(d,x,y,s=0.8,turn=0,blink=0){
 let a,b,c,e,eye,j,k;
 function p(a,b){
  return [(x+(s*a)),(y+(s*b))];
 }
 function q(ps,c,e=INK,w=3){
  poly(d,Array.from(ps,(z)=>p(...z)),c,e,(w*s));
 }
 function l(ps,c,w=3){
  line(d,Array.from(ps,(z)=>p(...z)),c,(s*w));
 }
 q([[(-102),103],[(-78),63],[(-39),47],[37,47],[75,64],[105,112],[107,154],[(-106),154]],"#ba8b54");
 q([[(-104),120],[(-62),81],[(-56),148],[(-99),154]],OCHRE,null);
 q([[(-40),48],[(-22),74],[0,64],[15,83],[42,49]],"#efd38f");
 q([[(-36),39],[(-30),17],[29,15],[35,40],[15,63],[(-8),71],[(-28),59]],"#af6959");
 q([[(-60),(-43)],[(-48),(-85)],[(-8),(-105)],[34,(-97)],[56,(-75)],[64,(-38)],[59,11],[41,40],[9,55],[(-21),49],[(-48),28],[(-60),1]],"#c98a60",INK,4);
 q([[46,(-70)],[56,(-52)],[57,(-11)],[47,30],[20,49],[(-4),47],[28,24],[38,(-3)]],"#a3675b",null);
 q([[(-62),(-43)],[(-62),(-74)],[(-44),(-101)],[(-17),(-111)],[23,(-110)],[50,(-95)],[65,(-75)],[61,(-49)],[43,(-61)],[19,(-68)],[(-20),(-61)],[(-42),(-57)]],"#342b3f",INK,4);
 l([[(-45),(-92)],[(-16),(-104)],[16,(-100)],[42,(-89)]],"#796071",3);
 q([[(-52),10],[(-36),20],[(-16),18],[3,13],[24,20],[43,13],[54,4],[49,26],[31,47],[9,55],[(-20),48],[(-40),32]],"#423346",INK,2);
 q([[(-15),21],[(-5),16],[11,17],[24,23],[12,30],[(-3),28]],"#9a5e58",null);
 for(eye of [(-23),28]){
  [a,b]=p((eye-18),(-39));
  [c,e]=p((eye+17),(-10));
  ell(d,[a,b,c,e],"#8b9996",INK,(4*s));
  l([[(eye-14),(-32)],[(eye-3),(-36)]],"#dae1c1",2.3);
  if((blink<0.6)){
   [j,k]=p((eye+turn),(-23));
   dot(d,j,k,(3.7*s),INK);
  }
 }
 l([[(-10),(-27)],[12,(-28)]],INK,4);
 l([[0,(-22)],[(-4),(-4)],[6,2]],"#935c56",3);
}
function taxi_side(d,x,y,s,lite=false,t=0){
 let a,b,c,e,i,j,xx;
 function p(a,b){
  return [(x+(a*s)),(y+(b*s))];
 }
 function q(ps,c,e=INK,w=3){
  poly(d,Array.from(ps,(z)=>p(...z)),c,e,(w*s));
 }
 for(xx of [(-117),126]){
  [a,b]=p((xx-31),19);
  [c,e]=p((xx+31),84);
  ell(d,[a,b,c,e],"#23253a",INK,(3*s));
  [a,b]=p((xx-19),31);
  [c,e]=p((xx+19),73);
  ell(d,[a,b,c,e],"#6b7184",INK,(2*s));
 }
 q([[(-192),24],[(-189),(-21)],[(-123),(-46)],[(-79),(-109)],[44,(-118)],[111,(-105)],[140,(-55)],[190,(-44)],[202,(-12)],[197,39],[170,54],[(-151),57],[(-169),40]],AMBER,INK,4);
 q([[(-111),(-48)],[(-66),(-100)],[39,(-107)],[91,(-95)],[114,(-55)]],"#548191",INK,3);
 q([[(-103),(-50)],[(-63),(-94)],[(-23),(-95)],[(-31),(-51)]],"#769ba2",null);
 q([[(-19),(-99)],[34,(-104)],[84,(-92)],[106,(-59)],[(-24),(-52)]],"#4c627e",INK,2);
 q([[(-190),(-10)],[191,(-25)],[200,4],[187,39],[(-157),50],[(-186),30]],"#d68e48");
 q([[(-182),(-21)],[(-104),(-37)],[128,(-44)],[190,(-39)],[198,(-17)],[(-183),0]],GOLD,null);
 for(j of range(24)){
  a=((-146)+(j*13));
  b=((-3)-((a+144)*0.045));
  for(i of [(-1),1]){
   if((mod((j+Math.floor((i)/(1))),2)===0)){
    q([[a,(b+(6*i))],[(a+7),(b+(6*i))],[(a+7),((b+(6*i))+6)],[a,((b+(6*i))+6)]],NIGHT,null);
   }
  }
 }
 q([[(-35),(-104)],[(-26),(-133)],[31,(-137)],[41,(-108)]],"#ffe5a7");
 [a,b]=p((-24),(-132));
 d.text([a,b],"TAXI",{font:ImageFont.truetype(F,Math.max(10,Math.round((17*s)))),fill:INK});
 if(lite){
  line(d,[p((-190),(-9)),p((-176),(-9))],"#ffaa9d",(9*s));
  line(d,[p(190,(-24)),p(201,(-19))],BRIGHT,(6*s));
 }
}
function shot_intro(t){
 let a,d,i,im,j,layer,m,mask,ox,sc,x,y;
 im=curb_back(t,((-t)*112));
 d=ImageDraw.Draw(im);
 for(i of range(8)){
  ox=(mod(((i*180)-(t*275)),1350)-290);
  poly(d,[[ox,725],[(ox+31),724],[(ox+276),949],[(ox+197),938]],["#426273","#4a6172","#726679"][mod(i,3)]);
 }
 j=ease((t/2.8));
 taxi_side(d,(342+(16*j)),751,(2.04+(0.21*j)),true,t);
 mask=Image.new("L",[W,H]);
 m=ImageDraw.Draw(mask);
 sc=(2.04+(0.21*j));
 x=(342+(16*j));
 y=751;
 function p(a,b){
  return [(x+(a*sc)),(y+(b*sc))];
 }
 m.polygon([p((-104),(-51)),p((-61),(-97)),p((-21),(-100)),p((-27),(-50)),p((-100),(-49))],{fill:255});
 m.polygon([p((-15),(-101)),p(38,(-106)),p(88,(-93)),p(110,(-56)),p((-24),(-54))],{fill:255});
 layer=im.copy();
 a=ImageDraw.Draw(layer);
 specs(a,(x-(63*sc)),(y-(63*sc)),0.57,((t<0.2)?0.2:0),4,0.1);
 dr(a,(x+(40*sc)),(y-(67*sc)),0.63,3);
 im.paste(layer,[0,0],mask);
 return im;
}
function chase_car(d,x,y,s,t){
 let cc,h,j,v,xx;
 rear(d,x,y,s,"#41405d");
 function p(a,b){
  return [(x+(a*s)),(y+(b*s))];
 }
 poly(d,[p((-96),17),p(95,17),p(84,41),p((-83),41)],"#313751",INK,(3*s));
 for(j of [(-1),1]){
  dot(d,...p((j*65),24),(8*s),"#f9d8a8");
 }
 v=mod(Math.trunc((t/0.151)),2);
 for([xx,cc,h] of [[(-16),(v?"#fc819a":"#773d66"),"#ffd3b1"],[16,((!v)?"#98e5fa":"#4a5e95"),"#c8f8fd"]]){
  line(d,[p((xx-15),(-58)),p((xx+14),(-58))],cc,(11*s));
  if((((xx<0)&&v)||((xx>0)&&(!v)))){
   dot(d,...p(xx,(-58)),(4*s),h);
  }
 }
}
function shot_chase(t){
 let d,f,i,im,k,xx,y,yy;
 im=SKY.copy();
 d=ImageDraw.Draw(im);
 horizon(d,405,(t*45));
 poly(d,[[332,399],[403,404],[770,1152],[(-22),1179]],"#30354e");
 for(i of range(16)){
  f=Math.pow(mod(((i*0.081)+((t-2.74)*0.23)),1.1),1.5);
  y=(406+(653*f));
  xx=(372-(22*f));
  poly(d,[[((xx-1)-(7*f)),y],[((xx+2)+(8*f)),y],[(xx+(15*f)),((y+10)+(44*f))],[(xx-(12*f)),((y+10)+(44*f))]],"#e2a882");
 }
 k=ease(((t-2.8)/2.8));
 chase_car(d,(367-(35*k)),(517+(224*k)),(0.6+(1.14*k)),t);
 poly(d,[[0,0],[720,0],[720,134],[649,148],[644,127],[98,130],[0,209]],"#292841",INK,6);
 poly(d,[[0,174],[58,133],[145,812],[51,930],[0,928]],"#352d4b",INK,6);
 poly(d,[[644,133],[720,171],[720,930],[644,907],[590,807]],"#3f304d",INK,6);
 poly(d,[[0,912],[150,815],[587,804],[720,911],[720,1280],[0,1280]],NIGHT,INK,7);
 line(d,[[17,924],[163,832],[582,818],[706,888]],"#a0919f",4);
 for(yy of [258,379,501,622,746]){
  line(d,[[80,(yy+12)],[649,(yy-9)]],"#9d6274",1.6);
 }
 line(d,[[65,156],[121,139],[331,134]],(mod(Math.trunc((t/0.151)),2)?"#b96282":"#679dbd"),5);
 return im;
}
function side_brake(t){
 let d,i,im,j,q,r,x,x0,xx,y,yy,z;
 im=curb_back(t,((-125)+(ease(((t-5.65)/0.76))*205)));
 d=ImageDraw.Draw(im);
 z=ease(((t-5.66)/0.8));
 for(i of range(6)){
  q=(160+(i*101));
  if((z<0.9)){
   line(d,[[(q-(z*98)),(803+(i*12))],[((q+82)-(z*163)),(799+(i*12))]],PALE,1);
  }
 }
 x=(254+(205*z));
 y=(742-(7*Math.sin((z*Math.PI))));
 taxi_side(d,x,y,2.18,true,t);
 if((0.37<z&&z<0.98)){
  for(i of range(5)){
   x0=((x-226)-(i*12));
   yy=((y+102)+(i*6));
   r=(11+(i*4));
   ell(d,[(x0-r),(yy-(r*0.42)),(x0+r),(yy+(r*0.42))],null,["#897b91","#786f89"][mod(i,2)],2);
  }
 }
 for(j of range(4)){
  xx=((x-240)-(j*22));
  line(d,[[xx,(y+160)],[(xx-210),(y+208)]],"#433d59",3);
 }
 if((t>6.7)){
  chase_car(d,(110+(32*ease(((t-6.7)/1.3)))),650,0.68,t);
  taxi_side(d,x,y,2.18,true,t);
 }
 return im;
}
function display(d,x,y,scale=1,t=0,wide=true){
 let h,j,w;
 w=(173*scale);
 h=(89*scale);
 poly(d,[[(x-(12*scale)),(y+(15*scale))],[((x+w)+(5*scale)),(y+(4*scale))],[((x+w)+(19*scale)),((y+h)+(20*scale))],[x,((y+h)+(25*scale))]],"#20253b",INK,5);
 rect(d,[x,y,(x+w),(y+h)],"#212c44");
 rect(d,[(x+(8*scale)),(y+(7*scale)),((x+w)-(7*scale)),((y+h)-(8*scale))],"#36283f");
 d.text([(x+(15*scale)),(y+(7*scale))],"FARE",{font:ImageFont.truetype(MONO,Math.max(11,Math.round((15*scale)))),fill:"#e2ad90"});
 d.text([(x+(15*scale)),(y+(27*scale))],fareText,{font:ImageFont.truetype(MONO,Math.round((42*scale))),fill:"#ffd18c",stroke_width:1,stroke_fill:"#b87376"});
 for(j of range(3)){
  dot(d,((x+w)-(18*scale)),(y+((15+(j*8))*scale)),(2*scale),((j!==2)?"#ff916e":"#69ae9d"));
 }
}
function inside(t,punch=false){
 let d,e,im,k,kk,side,x,y;
 im=INTR.copy();
 d=ImageDraw.Draw(im);
 poly(d,[[0,131],[718,155],[719,606],[0,615]],"#706681",INK,5);
 horizon(d,424,(t*69));
 poly(d,[[0,0],[721,0],[721,166],[629,182],[495,122],[150,134],[0,257]],"#2b3049",INK,6);
 poly(d,[[0,191],[107,154],[127,629],[0,858]],"#3a3b56",INK,6);
 poly(d,[[618,149],[720,184],[719,865],[606,654]],"#3b3b56",INK,6);
 side=(mod(Math.trunc((t*7)),2)?"#b36b82":"#628db6");
 line(d,[[75,196],[168,161],[360,138],[560,155],[659,175]],side,5);
 poly(d,[[0,518],[296,469],[720,551],[720,818],[0,883]],"#485069",INK,6);
 if((!punch)){
  dr(d,168,487,1.68,2,0.05);
  specs(d,528,523,(1.54-(0.12*ease(((t-9.9)/0.6)))),0.02,0,(0.1+(ease(((t-9.48)/0.85))*0.14)));
  poly(d,[[445,692],[548,657],[600,715],[616,875],[446,898],[419,794]],DARK,INK,4);
  k=Math.sin((cm(((t-8.52)/0.95))*Math.PI));
  limb(d,[[233,579],[(263+(33*k)),(638-(25*k))],[(290+(38*k)),(632-(20*k))]],"#b58a54",27);
  [x,y]=[(290+(38*k)),(632-(20*k))];
  poly(d,[[(x-12),(y-8)],[(x+23),(y-13)],[(x+34),(y-5)],[(x+29),(y+5)],[(x-12),(y+10)]],SKIN,INK,3);
  display(d,274,603,1.02,t);
  e=ease(((t-9.48)/1.2));
  limb(d,[[576,626],[(619-(28*e)),(705-(21*e))],[(631-(83*e)),(778+(37*e))]],"#36999b",36);
  ell(d,[(531-(7*e)),(813-(11*e)),(562-(5*e)),834],SKIN,INK,2);
  line(d,[[524,802],[562,784],[579,794]],"#9eb3a8",4);
  ell(d,[535,805,553,819],"#222a3a");
 }else{
  k=ease(((t-12.32)/2.0));
  dr(d,91,451,1.13,(-2));
  specs(d,(508-(2*k)),(484+(25*k)),(2.01+(0.2*k)),0.03,(1-(3*k)),0.16);
  ell(d,[496,(538+(18*k)),549,(555+(30*k))],"#573344",INK,3);
  line(d,[[502,(540+(18*k))],[541,(543+(19*k))]],"#e7bc9f",2);
  poly(d,[[366,737],[603,684],[701,736],[715,1280],[306,1280]],"#203c59",INK,5);
  line(d,[[491,921],[564,886],[610,918]],"#78a5a7",6);
  display(d,83,716,1.36,t);
  kk=ease(((t-13.73)/0.42));
  poly(d,[[503,918],[563,892],[596,908],[(546+(19*kk)),(940+(35*kk))],[514,951]],((kk>0.12)?"#e4bc9b":"#527386"),INK,4);
  line(d,[[509,929],[(552+(17*kk)),(943+(31*kk))],[(568+(13*kk)),(931+(28*kk))]],"#f4d9ad",3);
 }
 poly(d,[[0,989],[114,960],[240,973],[312,1039],[279,1280],[0,1280]],NIGHT,INK,5);
 return im;
}
function render(t){
 if((t<2.8)){
  return shot_intro(t);
 }
 if((t<5.6)){
  return shot_chase(t);
 }
 if((t<8.37)){
  return side_brake(t);
 }
 if((t<12.23)){
  return inside(t);
 }
 return inside(t,true);
}
function clear(t){
 let d,hx,hy,i,im,j,k,q,sg,w,x,y;
 im=SKY.copy();
 d=ImageDraw.Draw(im);
 horizon(d,475,((-t)*16));
 poly(d,[[0,494],[720,467],[720,905],[0,915]],"#4c8c98");
 for(i of range(43)){
  x=(mod(((i*109)+Math.trunc((t*53))),740)-10);
  y=(497+mod((i*29),405));
  line(d,[[x,y],[((x+14)+mod(i,26)),y]],"#74a3a4",1.4);
 }
 hx=366;
 hy=452;
 poly(d,[[(hx-47),hy],[(hx+36),hy],[770,1260],[(-51),1265]],"#687182",INK,4);
 poly(d,[[(hx-39),hy],[(hx+29),hy],[715,1280],[14,1280]],"#383b53");
 for(i of range(7)){
  q=Math.pow(mod(((i*0.151)+((t+0.2)*0.23)),1.05),1.65);
  y=(hy+(826*q));
  x=(360+(16*q));
  w=(3+(15*q));
  poly(d,[[(x-w),y],[(x+w),y],[(x+(w*1.55)),((y+28)+(79*q))],[(x-(w*1.55)),((y+28)+(79*q))]],"#e4b492");
 }
 for(sg of [(-1),1]){
  line(d,[[(hx+(sg*40)),hy],[(362+(sg*395)),1217]],"#9cb4b0",5);
  for(j of range(5)){
   q=Math.pow(mod(((j*0.21)+(t*0.2)),1.0),1.52);
   y=(hy+(810*q));
   x=(hx+(sg*(40+(365*q))));
   if(mod(j,2)){
    palms(d,x,y,(0.25+(0.86*q)),"#395966",((-11)*sg));
   }else{
    line(d,[[x,y],[x,((y-15)-(83*q))]],"#546274",(3+(4*q)));
   }
  }
 }
 k=ease((t/3.4));
 rear(d,(319+(11*k)),(1037-(145*k)),(1.74-(0.25*k)),RED);
 return im;
}
function stranded_mirror(t){
 let a,b,d,d1,dd,driver,frame,i,im,j,layer,m,m1,mask,s,sx,sy,x,x1,x2,y,y1,y2,z;
 im=shot1(2.15).filter(ImageFilter.GaussianBlur(6));
 d=ImageDraw.Draw(im);
 frame=Image.new("L",[W,H]);
 m=ImageDraw.Draw(frame);
 m.rounded_rectangle([61,322,665,764],{radius:45,fill:255});
 layer=curb_back(t,100);
 d1=ImageDraw.Draw(layer);
 z=ease(((t-3.44)/2.2));
 taxi_side(d1,(346+(22*z)),(558+(28*z)),(1.22+(0.26*z)),true,t);
 mask=Image.new("L",[W,H]);
 m1=ImageDraw.Draw(mask);
 sx=(346+(22*z));
 sy=(558+(28*z));
 s=(1.22+(0.26*z));
 function p(a,b){
  return [(sx+(a*s)),(sy+(b*s))];
 }
 m1.polygon([p((-15),(-101)),p(38,(-106)),p(88,(-93)),p(110,(-56)),p((-24),(-54))],{fill:255});
 driver=layer.copy();
 dd=ImageDraw.Draw(driver);
 dr(dd,(sx+(40*s)),(sy-(60*s)),(0.59+(0.18*z)),(-3),0);
 layer.paste(driver,[0,0],mask);
 x1=101;
 y1=685;
 x2=643;
 y2=484;
 for(j of range(12)){
  a=(j/12);
  b=((j+1)/12);
  line(d1,[[it(x1,x2,a),it(y1,y2,a)],[it(x1,x2,b),it(y1,y2,b)]],((mod(j,2)===0)?RED:BRIGHT),27);
 }
 line(d1,[[x1,(y1+14)],[x2,(y2+14)]],"#633e5a",4);
 for(i of range(3)){
  x=(502+(i*42));
  y=(481-(i*4));
  dot(d1,x,y,5,(mod(i,2)?"#e6817c":"#f4d3a1"));
 }
 d.rounded_rectangle([46,310,681,780],{radius:57,fill:"#21243b",outline:"#595570",width:12});
 im.paste(layer,[0,0],frame);
 d=ImageDraw.Draw(im);
 poly(d,[[61,362],[102,324],[235,324],[76,411]],"#8896ab");
 line(d,[[87,752],[630,752]],"#65627b",2.5);
 return im;
}
function decide(t){
 let a,angle,blink,cx,cy,d,i,im,k,x,y;
 im=shot1(1.21).copy();
 d=ImageDraw.Draw(im);
 k=ease(((t-7.73)/1.6));
 im=INTR.copy();
 d=ImageDraw.Draw(im);
 horizon(d,456,(t*44));
 poly(d,[[0,80],[747,68],[737,182],[650,210],[501,150],[85,193],[0,289]],NIGHT,INK,7);
 poly(d,[[6,189],[65,182],[210,607],[128,815],[0,809]],"#37445e",INK,6);
 poly(d,[[626,174],[728,246],[753,891],[627,752],[615,493]],"#41445e",INK,6);
 poly(d,[[0,677],[719,662],[720,1280],[0,1280]],"#36344f",INK,6);
 poly(d,[[219,289],[530,275],[554,340],[536,708],[203,757],[196,370]],"#433852",INK,7);
 blink=0;
 if((8.62<t&&t<8.8)){
  blink=Math.pow(Math.sin((((t-8.62)/0.18)*Math.PI)),0.6);
 }
 specs(d,(404+(12*Math.sin((k*Math.PI)))),(491-(23*k)),(2.61+(0.23*k)),blink,it((-7),5,k),(0.04-(0.02*k)));
 d.rounded_rectangle([437,229,665,314],{radius:18,fill:"#222638",outline:"#77748b",width:5});
 poly(d,[[454,286],[485,252],[580,248],[621,269],[633,293],[457,296]],AMBER,INK,2);
 line(d,[[451,304],[654,245]],"#ffd19b",4);
 ell(d,[241,683,675,1128],null,"#242137",30);
 ell(d,[246,687,670,1118],null,"#66647c",5);
 [cx,cy]=[457,905];
 for(i of range(3)){
  a=((((i*Math.PI)*2)/3)+(k*0.68));
  line(d,[[cx,cy],[(cx+(153*Math.sin(a))),(cy-(151*Math.cos(a)))]],INK,18);
 }
 ell(d,[418,878,496,940],"#526078",INK,4);
 for(angle of [((-1.02)+(0.64*k)),(1.1+(0.63*k))]){
  x=(cx+(196*Math.sin(angle)));
  y=(cy-(206*Math.cos(angle)));
  ell(d,[(x-21),(y-29),(x+22),(y+37)],SKIN,INK,4);
 }
 poly(d,[[0,979],[183,946],[424,984],[719,944],[720,1280],[0,1280]],"#272942",INK,6);
 return im;
}
function CarTop(color=RED){
 let box,d,im,x;
 im=Image.new("RGBA",[182,284]);
 d=ImageDraw.Draw(im);
 for(box of [[19,41,44,96],[140,41,164,96],[18,190,44,252],[140,190,164,252]]){
  d.rounded_rectangle(box,{radius:10,fill:INK,outline:"#614357",width:3});
 }
 d.rounded_rectangle([29,14,153,271],{radius:26,fill:color,outline:INK,width:6});
 poly(d,[[42,25],[142,23],[145,87],[38,88]],REDL);
 poly(d,[[44,70],[139,70],[133,117],[47,117]],"#5e829a",INK,4);
 poly(d,[[48,119],[132,119],[143,183],[42,183]],color,INK,3);
 poly(d,[[44,189],[139,184],[143,216],[42,218]],"#4d6382",INK,4);
 line(d,[[55,95],[65,76],[96,76]],"#99b4ba",4);
 for(x of [48,129]){
  dot(d,x,30,9,BRIGHT);
  dot(d,x,248,8,"#ff937c");
 }
 return im;
}
function place(im,x,y,k,deg){
 let u;
 u=SPR.resize([Math.trunc((SPR.width*k)),Math.trunc((SPR.height*k))],Image.Resampling.LANCZOS).rotate(deg,Image.Resampling.BICUBIC,{expand:true});
 im.paste(u,[Math.trunc((x-(u.width/2))),Math.trunc((y-(u.height/2)))],u);
}
function uturn(t){
 let d,i,im,k,theta,x,y;
 im=ROAD.copy();
 d=ImageDraw.Draw(im);
 rect(d,[0,0,99,1280],"#407c88");
 rect(d,[623,0,720,1280],"#457583");
 rect(d,[100,0,126,1280],"#aaa397");
 rect(d,[596,0,622,1280],"#aaa397");
 for(i of range(21)){
  y=((i*66)-7);
  line(d,[[104,y],[126,y]],"#716f82",1.8);
  line(d,[[596,y],[618,y]],"#747687",1.8);
 }
 for(i of range(9)){
  y=(i*155);
  d.rounded_rectangle([345,y,359,(y+62)],{radius:3,fill:"#e0a38e"});
 }
 for(i of range(4)){
  y=((i*334)+56);
  palms(d,55,y,0.34,"#34566c",14);
  palms(d,675,(y+70),0.35,"#34566c",(-14));
 }
 for(i of range(4)){
  d.arc([(216+(i*12)),(348+(i*16)),(521-(i*12)),(717-(i*8))],181,344,{fill:"#50586f",width:2});
 }
 k=ease(((t-11.59)/3.56));
 theta=(k*Math.PI);
 x=(350+(154*Math.cos(theta)));
 y=(714-(248*Math.sin(theta)));
 ell(d,[(x-67),(y-84),(x+68),(y+84)],"#292c47");
 place(im,x,y,0.805,((theta*180)/Math.PI));
 if((t<11.65)){
  line(d,[[505,849],[506,938]],"#60657c",3);
 }
 return im;
}
function cab_escape(d,x,y,s,r,t){
 let ankle,e,i,j,k,toe;
 function p(a,b){
  return [(x+(a*s)),(y+(b*s))];
 }
 j=ease((r*1.7));
 k=ease(((r*1.8)-0.56));
 for([i,e] of [[(-1),k],[1,j]]){
  toe=(it((-55),32,e)+(i*12));
  ankle=it(56,135,e);
  limb(d,[p((i*16),4),p((toe*0.61),61),p(toe,ankle)],((i===1)?"#504458":"#393749"),(26*s));
  poly(d,[p((toe-16),(ankle-3)),p((toe+14),(ankle-7)),p((toe+26),(ankle+9)),p((toe-19),(ankle+9))],"#ad8368",INK,(3*s));
 }
 dr(d,(x+(6*s)),(y-(88*s)),(s*0.81),4);
 for(i of [(-1),1]){
  limb(d,[p((i*58),(-39)),p((i*69),(-4)),p((i*59),19)],"#bc8b57",(19*s));
 }
}
// Stage the driver behind the taxi window, through the opening, then on the
// street. The aperture follows the same continuous move as the character.
function driverThroughDoor(d,t){
 const open=ease((t-16.86)/0.95);
 const lean=ease((t-16.9)/1.02);
 const step=ease((t-17.8)/1.19);
 if(open>0){
  // The dark interior is uncovered by the moving door, not faded in.
  const edge=it(0,1,open);
  poly(d,[[375,594],[375+147*edge,594+38*edge],[375+192*edge,806-13*edge],[375,806]],"#363148",null);
 }
 // Draw only what is visible through the glass/door until the driver's body
 // clears the sill; the opening grows continuously, not at a frame cutoff.
 const reveal=ease((t-17.3)/1.09);
 const headroom=ease((t-17.18)/.66);
 const opening=[[375,it(554,501,headroom)],[it(527,680,headroom),it(632,501,headroom)],
  [it(568,719,headroom),it(634,1280,reveal)],[it(365,360,reveal),it(636,1280,reveal)]];
 d.c.save();
 d.path(opening,true);
 d.c.clip();
 cab_escape(d,it(443,583,lean),it(717,866,step),it(.73,1.12,lean),step,t);
 d.c.restore();
 if(open>0){
  d.c.save();
  d.c.globalAlpha=open;
  poly(d,[[370,672],[it(480,305,open),it(677,770,open)],[it(491,323,open),it(810,908,open)],[379,815]],AMBER,INK,5);
  line(d,[[381,679],[it(471,306,open),it(690,784,open)]],GOLD,6);
  d.c.restore();
 }
}
function lift(t){
 let a,b,d,dz,im,j,k,shoulder,x1,x2,xx,y1,y2,yb;
 im=curb_back(t,120);
 d=ImageDraw.Draw(im);
 taxi_side(d,378,728,1.74,true,t);
 k=ease(((t-16.35)/1.48));
 driverThroughDoor(d,t);
 if((t<17.8)){
  fullperson(d,301,(884-(45*k)),1.07,t,0.48,"step");
 }else{
  fullperson(d,304,851,1.07,t,0.05,"step");
 }
 [x1,y1]=[107,837];
 x2=it(668,548,k);
 y2=it(655,479,k);
 if((t<18.16)){
  for([xx,dz] of [[287,8],[339,(-3)]]){
   yb=it(y1,y2,((xx-x1)/(x2-x1)));
   shoulder=it(764,728,k);
   limb(d,[[(307+dz),shoulder],[(xx-17),(((shoulder+yb)/2)+8)],[xx,(yb+6)]],"#398f96",13);
  }
 }
 for(j of range(12)){
  a=(j/12);
  b=((j+1)/12);
  line(d,[[it(x1,x2,a),it(y1,y2,a)],[it(x1,x2,b),it(y1,y2,b)]],((mod(j,2)===0)?RED:BRIGHT),24);
 }
 line(d,[[x1,(y1+10)],[x2,(y2+10)]],"#543f62",4);
 return im;
}
function ending(t){
 let c,d,im,j,layer,m,p,sc,taxi_side_base,x,y,y1;
 im=curb_back(t,45);
 d=ImageDraw.Draw(im);
 x=337;
 y=738;
 sc=2.14;
 taxi_side_base=sidecar;
 sidecar(d,t,0,23);
 layer=im.copy();
 p=ImageDraw.Draw(layer);
 specs(p,302,612,1.02,0,4,0.11);
 dr(p,441,606,0.9,(-1));
 m=Image.new("L",[W,H]);
 y1=ImageDraw.Draw(m);
 y1.polygon([[232,630],[262,552],[453,532],[502,617]],{fill:255});
 im.paste(layer,[0,0],m);
 d=ImageDraw.Draw(im);
 line(d,[[236,630],[507,617]],"#91a7a7",3);
 for([j,c] of enumerate(["#7c647c","#b08f85","#dfb394"])){
  x=(629+(j*18));
  y=(728-(j*2));
  line(d,[[x,y],[718,((y-15)-(j*12))]],c,3);
 }
 return im;
}
function shot(t){
 if((t<3.4)){
  return clear(t);
 }
 if((t<7.47)){
  return stranded_mirror(t);
 }
 if((t<11.1)){
  return decide(t);
 }
 if((t<15.76)){
  return uturn(t);
 }
 if((t<20.1)){
  return lift(t);
 }
 return ending(t);
}

let fareText="$12.00";
export function renderCinematicRoad(ctx,layout,time,fare=12){
 fareText="$"+fare+".00";
 if(!SPR){SKY=grad([40,34,74],[228,116,113]);ROAD=grad([55,49,82],[31,36,56]);INTR=grad([31,31,62],[49,51,73]);SPR=CarTop();}
 beginRoadFrame();
 try{const frame=layout==="closed_road"?draw(time):layout==="cab_stop"?render(time):shot(time);
 ctx.drawImage(frame.canvas,0,0);
 }finally{endRoadFrame();}
}
