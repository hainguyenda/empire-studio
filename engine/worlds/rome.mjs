import {pack} from './stage.mjs';
import {ink,white,sun,sin,cos,PI} from './tools.mjs';
function rome(g,p,t,u){
 const {rect,oval,line,at,poly,path,txt,grad}=g;
 for(let i=0;i<10;i++){
 const x=i*119-44,h=155+i*47%125;
 oval(x,311,201,130-i%3*18,'#b47262');
 rect(x,h+70,96,120,'#db9772');poly('#964c45',x-7,h+70,x+48,h+40,x+103,h+70);
 oval(x,192+(i*13%71),15,71,'#496451')
 }
 function column(x,y,s){
 at(x,y,s,0,()=>{
 rect(-27,-260,54,246,'#d99661');rect(-25,-260,36,252,'#ffe5aa');
 for(let j=0;j<5;j++)rect(-21+j*10,-232,4,195,'#ae643952',2);
 for(const d of [0,-237]){rect(-39,d-24,78,24,'#c57b55');rect(-36,d-22,58,17,'#ffe4ae');rect(-44,d-23,88,8,'#ffeec3')}
 })
 }
 function arena(x,y,s){
 at(x,y,s,0,()=>{
 for(let row=0;row<3;row++){
 for(let i=-6;i<=6;i++){
 let z=1-i*i*.012,xx=i*55-i**3*.19,yy=-row*71-14-i*i*.8;
 rect(xx-31,yy-76,62,95,'#bc6446');
 rect(xx-30,yy-76,60,73,'#ffcb8d');
 rect(xx-19*z,yy-54,38*z,65,'#693947',19*z);
 rect(xx-16*z,yy-48,33*z,60,'#452e3b',16*z);
 rect(xx-28*z,yy-64,7,60,'#fff1bf');
 rect(xx-31,yy-76,62,10,'#db8759');rect(xx-31,yy-77,62,5,'#ffe7ad');
 if(row===2){rect(xx-31,yy-100,62,26,'#eb9f65');rect(xx-8,yy-95,16,13,'#8c4942');rect(xx-31,yy-106,62,8,'#ffdea7');
 if(i%3===0){line(ink,2,xx,yy-105,xx,yy-145);poly('#b52b31',xx,yy-145,xx+36,yy-142+4*sin(t*5),xx+31,yy-129,xx,yy-127)}}
 }}
 })
 }
 arena(p.layout==='vista'?477:630-u*28,363,p.layout==='vista'?1:.85);
 for(let i=0;i<5;i++){let x=50+i*118;rect(x,287,111,74,'#f3b87b');poly('#b4553b',x-12,287,x+55,256,x+122,287);rect(x+30,302,29,58,'#793e35',12)}
 if(p.layout!=='vista'){
 for(let i=0;i<3;i++)column(18+152*i-u*18,365,1.24);
 rect(-28,17,421,55,'#b76d43');rect(-28,18,421,31,'#ffd494');
 for(let i=0;i<12;i++)rect(i*35,53,20,11,'#f4b779');
 path('#ab222a','#6a2830',3,57,64,128,64,128,193,92,221,57,193);
 txt('SPQR',92,130,18,sun,67);oval(92,162,15,15,null,sun,3);
 if(p.layout==='shop')for(let j=0;j<10;j++)rect(j*37,220,37,41,j%2?'#b72f32':'#ffe6a8',7);
 if(p.layout==='lane')column(838,364,1.56)
 }
 for(let i=0;i<8;i++){
 let x=630+(i*103+t*9)%318, y=39+sin(i*5)*15-i*2;
 line('#853e35',2,x-7,y,x,y+3*sin(t*6+i),x+7,y)
 }
 for(let i=0;i<6;i++){oval(845+i*22,362,46,26,'#506140');oval(849+i*22,354,36,14,'#7d853a')}
}
export default pack('rome','Rome',rome)
