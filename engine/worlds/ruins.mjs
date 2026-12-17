import {pack} from './stage.mjs';
import {ink,white,sun,sin,cos,PI} from './tools.mjs';
function ruins(g,p,t,u){
 const {rect,oval,line,at,poly,path,txt,grad}=g;
 for(let i=0;i<19;i++){
 let x=i*60-41,h=121+i*71%154;
 rect(x,h,65,300-h+60,'#254355');rect(x+11,h-26,25,30,'#254355');
 for(let j=0;j<8;j++)rect(x+6,h+4+j*21,18,6,j%3?'#162e42':'#e8b875aa')
 }
 function tower(x,y,s){
 at(x,y,s,0,()=>{
 poly('#24283d',0,0,0,-284,38,-297,68,-265,100,-310,132,-298,136,-276,192,-317,192,0);
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
 let xx=8+i*46,yy=-256+j*51;
 rect(xx,yy,36,37,'#141b2c');if((j+3*i)%5===2)poly('#eb8c50',xx+5,yy+5,xx+32,yy+5,xx+31,yy+31,xx+14,yy+31);
 if((j+2*i)%4===0)line('#586166',6,xx,yy+7,xx+32,yy+30)
 }
 line('#4c5359',5,4,-283,37,-297,70,-260,107,-301);
 rect(0,-68,195,68,'#111b2e');line('#76886b',5,0,-68,194,-68);
 for(let i=0;i<2;i++)line('#182036',4,55+i*14,-287,55+i*17,-334+i*21);
 for(let i=0;i<6;i++)poly('#426354',i*36,-72,i*36+8,-42+13*sin(i),i*36+16,-72)
 })
 }
 tower(760-u*22,364,.99);tower(-18,364,p.layout==='vista' ? .6:1.23);
 if(p.layout==='lane')tower(180,361,.86);
 for(let j=0;j<2;j++){
 let x=220+j*520;
 line(ink,9,x,364,x-24,105);line(ink,7,x-64,128,x+18,128)
 }
 for(let j=0;j<3;j++){g.c.beginPath();g.c.moveTo(193,123+j*11);g.c.quadraticCurveTo(470,240+j*25,718,125+j*4);g.c.lineWidth=2;g.c.strokeStyle=ink;g.c.stroke()}
 at(130,229,1,-.14,()=>{
 rect(-95,-38,190,76,'#172535',6,'#80a489',4);txt(p.layout==='shop'?'DINER':'EXIT  13',0,0,33,'#cef890');
 line('#ed6639',7,-73,19,64,-15)
 })
 for(let i=0;i<7;i++){
 let x=i*161+43;
 poly('#243435',x-102,369,x-36,324,x,343,x+34,308,x+100,368);
 poly('#466052',x-34,324,x,339,x-65,342)
 }
 for(let i=0;i<5;i++)at(664+72*i,366,1,0,()=>{rect(-40,-39,80,39,'#504342');for(let k=0;k<3;k++)poly('#f1b54e',-38+26*k,-29,-26+26*k,-29,-16+26*k,-11,-28+26*k,-11)});
 for(let i=0;i<13;i++){
 let f=(t*.38+i*.34)%1,x=280+sin(i*9)*34+32*f;
 oval(x,341-f*159,11+f*27,13+f*29,'#1d213333')
 }
 for(let j=0;j<7;j++){let x=241+j*10;poly('#fc7046',x,348,x+13+5*sin(t*11),307+sin(t*8+j)*20,x+19,348);oval(x+11,345,7,11,sun)}
}
export default pack('ruins','Afterlight',ruins)
