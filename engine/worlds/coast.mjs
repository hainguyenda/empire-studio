import {pack} from './stage.mjs';
import {ink,white,sun,sin,PI} from './tools.mjs';
function coast(g,p,t,u){
 const {rect,oval,line,at,poly,path,txt,grad,star}=g;
 const purple='#543260',blue='#22335c',peach='#ffb084',hot='#ff447a',aqua='#50fbdf';
 const night=p.light==='night', drift=p.action==='ride'?u*140:18*u;
 for(let j=0;j<6;j++)rect(76+j*186-drift,105+sin(j*4)*64,92+j*11,4,'#ffd7c353',3);
 for(let i=0;i<29;i++){
  const x=18+i*37-drift*.4,h=28+(i*71%95),y=303-h;
  rect(x,y,33,h,'#75427894');rect(x+7,y-10,15,12,'#75427894');
  for(let j=0;j<h/12;j++)rect(x+4,y+4+11*j,12,3,j%3?'#57286174':'#ffe3a1aa')
 }
 rect(-20,294,1000,77,grad(294,370,'#0c6d99','#37c7c4'));
 for(let i=0;i<45;i++)rect((i*121+12*t)%1100-58,299+i*7%65,15+(i*13%74),2,'#c8fffa8c');
 for(let i=0;i<11;i++)oval(626+sin(i+t)*9,295+i*5,79-5*i,1.3,'#ffd7a2');
 function palm(x,y,s){
 at(x,y,s,0,()=>{
 path('#36233d','#322343',2,-16,0,0,-127,28,-247,35,-247,16,-119,12,0);
 for(let i=0;i<8;i++)line('#925068',3,5+i*2,-112-i*16,15+i*2,-110-i*16);
 at(30,-244,1,.022*sin(t),()=>{
 for(let k=0;k<8;k++)at(0,0,1,-1.38+k%4*.68+.08*sin(k),()=>{
 const col=k%2?'#164051':'#132e4c';
 poly(col,0,1,28,-29,66,-36,94,-25,121,13,95,-3,86,-20,88,-5,70,-10,62,-25,63,-10,45,-6,36,-19,37,-4,12,4);
 line('#198177',2,5,-5,43,-24,75,-26,101,-15)
 },k<4?1:-1)
 })
 })
 }
 function hotel(x,y,s,shop){
 at(x,y,s,0,()=>{
 rect(0,-276,232,281,night?'#61478b':'#fa9a9d');rect(210,-276,106,280,purple);
 rect(74,-313,95,46,peach);rect(91,-323,60,14,purple);
 for(let j=0;j<3;j++){
 let yy=-268+j*56;
 for(let i=0;i<6;i++){rect(12+i*33,yy+5,26,30,blue);rect(14+i*33,yy+7,19,27,(i+j)%3?'#4b558d':sun)}
 rect(-6,yy+38,228,12,peach,5);rect(-5,yy+39,225,3,aqua);
 for(let i=0;i<3;i++)rect(228+i*30,yy+5,16,29,blue)
 }
 rect(0,-99,316,101,blue);
 for(let i=0;i<7;i++){rect(i*43+7,-73,39,70,'#454d7d');line('#7171a6',4,i*43+11,-33,i*43+37,-68)}
 rect(-12,-119,340,58,ink,10,hot,4);txt(shop?'PIZZA':'LAGUNA',shop?105:157,-90,38,shop?sun:aqua,shop?155:297);
 for(let i=0;i<12;i++)rect(-9+i*28,-58,28,14,i%2?white:hot,3);
 if(shop){rect(2,-30,310,30,purple);rect(0,-33,315,5,aqua)}
 else{rect(193,-300,59,165,purple,23,'#fc85ad',5);for(let i=0;i<5;i++)txt('HOTEL'[i],222,-275+i*29,25,white)}
 })
 }
 palm(813,338,.73);palm(229,331,.68);
 if(p.layout!=='vista')hotel((p.layout==='shop'?28:-44)-drift,357,p.layout==='shop'?1.12:.94,p.layout==='shop');
 if(p.layout==='lane'||p.layout==='street')hotel(820-drift,357,.92,false);
 rect(-20,341,1000,21,'#ffcb9d');line(blue,4,0,345,960,345);
 for(let i=0;i<14;i++)rect(i*79-drift%79,344,7,16,purple);
 if(p.layout==='vista')palm(10,368,1.26);
 palm(769-drift,368,1.1);
 if(p.layout==='lane')palm(170,353,1.2);
 for(let i=0;i<4;i++)star(550+i*63,295+sin(i*t)*15,5+sin(i+t)*2,white)
}
export default pack('coast','Neon Coast 1986',coast)
