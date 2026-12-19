import {smooth,clamp,ink} from './tools.mjs';
const wrap=(x,n)=>((x%n)+n)%n;
// All body parts and occupants ride on one sprung frame. The road and wheels
// use distance, never wall time, so a seek restores the same wheel angle.
export function routeFrame(plan,u,s){
 const t=plan.total*u;
 const step=plan.steps.find(k=>t<k.end)||plan.steps.at(-1);
 const q=clamp((t-step.start)/(step.end-step.start)),action=step.op.action;
 const tracking=action==='cruise',brake=action==='arrive_at',launch=action==='drive_off';
 const speed=tracking?1:brake?1-q:launch?smooth(q/.55):0;
 const x=plan.follow?564:tracking?480:s.vehicleX;
 const distance=s.miles||0;
 const pitch=launch?-.032*Math.sin(Math.PI*q)**2:brake?.044*Math.sin(Math.PI*q)**2:0;
 const bounce=0+speed*(1.1*Math.sin(distance/29)+.54*Math.sin(distance/8));
 return {x,speed,tracking,distance,pitch,bounce,brake:brake&&q>.42,follow:plan.follow,seat:[x-52,360]};
}
export function boulevard(g,r,time,market){
 const {rect,oval,line,poly,txt,grad}=g,D=r.follow||r.tracking?r.distance:0;
 rect(0,0,960,540,grad(0,350,'#090e2d','#304372','#da6973'));
 oval(720,153,62,62,'#ffc49444');oval(720,153,38,38,'#ffdeaf');
 for(let j=0;j<2;j++){
  const w=j?89:48;
  for(let i=0;i<Math.ceil(960/w)+1;i++){
   const x=i*w-wrap(D*(j?.34:.09),w),n=i+Math.floor(D*(j?.34:.09)/w);
   const y=75+j*86+wrap(n*97+j*41,126);
   rect(x,y,w-2,360-y,j?'#192440':'#393960');
   rect(x+5,y-8,w*.4,8,'#243252');
   for(let m=0;m<6;m++)if(y+19*m<331){
    rect(x+9,y+8+19*m,w*.32,5,(m+n)%3?'#7f95c555':'#ffad77aa');
    if(j)rect(x+49,y+8+19*m,21,5,(m+n)%2?'#ef7384aa':'#46b4ce88');
   }
  }
 }
 rect(0,348,960,192,grad(348,540,'#335073','#151f3d','#090f24'));
 for(let i=0;i<6;i++){
  const x=i*206-wrap(.72*D,206),n=i+Math.floor(.72*D/206);
  const cyan=n%2===0,k=cyan?'#6feade':'#ff9373';
  if(n%3!==1){
   rect(x,260,194,101,ink,3);
   rect(x+8,285,178,68,grad(285,353,cyan?'#116a84':'#a34568','#212644'));
   for(let a=1;a<6;a++)rect(x+31*a,285,5,70,ink);
   rect(x,276,194,4,k);rect(x+24,236,146,33,ink,4,k,2);
   txt(market&&n===(r.follow?12:2)?'MARKET  17':['NIGHT OWL','PIER  9','PALACE','LUNA'][n%4],x+97,252,16,k);
  }
  rect(x,203,5,172,ink);line(ink,6,x,209,x+42,195,x+71,195);
  line('#ffedc8',4,x+42,198,x+70,198);
  poly('#ffe6ae1c',x+43,199,x+70,199,x+143,420,x-36,420);
  for(let a=0;a<14;a++){
   const y=383+a*10,w=15+wrap(97*a+n*9,61);
   line(k+'42',2+(a%3),x+50-w/2,y,x+50+w/2,y);
  }
 }
 line('#8cb6c5',3,0,374,960,374);
 for(let i=0;i<9;i++)rect(i*130-wrap(D,130),496,65,4,'#9ab3c499',2);
 for(let i=0;i<120;i++){
  const x=wrap(i*179-time*55-D*.77,960),y=wrap(i*103+time*364,503);
  line('#cff4ff60',1,x,y,x-4-r.speed*7,y+18);
 }
 const x=r.x;
 poly('#fff5b733',x+131,393,x+432,420,x+405,467,x+130,405);
 oval(x+126,469,72,4,'#fff4c044');
 oval(x-133,470,48,5,r.brake?'#ff464daa':'#f5475444');
 if(r.brake)oval(x-135,398,29,19,'#ff393977');
 if(r.speed)for(const p of [-89,89])for(let j=0;j<18;j++){
  const a=wrap(r.distance/34+j*.43,1);
  line('#bbeaff88',1.5,x+p-67*a*r.speed,469-13*Math.sin(a*Math.PI)*r.speed,x+p-67*a*r.speed-5,470-12*Math.sin(a*Math.PI)*r.speed);
 }
}
