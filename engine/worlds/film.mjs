import {clamp,smooth,sin} from './tools.mjs';

export const shotModes=['auto|Giữ góc gốc','wide|Toàn cảnh','medium|Trung cảnh','close|Cận phản ứng','follow|Bám nhân vật','comedy|Zoom hài'];
export const weatherModes=['off|Tắt','rain|Mưa','fog|Sương','dust|Bụi sáng'];

export function shotFrame(shot, original){
 if(shot==='wide'||shot==='follow')return 'wide';
 if(shot==='medium')return 'full';
 if(shot==='close')return 'close';
 return original;
}

export function shotCamera(p,u){
 const s=smooth(clamp(u)), dir=p.dir==='left'?-1:1;
 switch(p.shot){
 case 'wide': return {z:1,x:0,y:0};
 case 'medium': return {z:1+.04*s,x:0,y:0};
 case 'close': return {z:1.015+.035*s,x:0,y:0};
 case 'follow': return {z:1.16,x:dir*(105-210*s),y:27};
 case 'comedy': {
  const kick=smooth(clamp((u-.42)*12))*(1-.85*smooth(clamp((u-.63)*3)));
  return {z:1+.26*kick,x:0,y:73*kick};
 }
 default:return null;
 }
}

export function paintWeather(g,weather,t,depth){
 if(!weather||weather==='off')return;
 const {rect,line,oval,grad,c}=g;
 c.save();
 try{
 if(weather==='rain'){
   const count=depth===0?36:26;
   for(let i=0;i<count;i++){
     const x=(i*173+t*(depth?222:111))%1040-60,y=(i*97+t*(depth?304:192))%580-30;
     line(depth?'#ecfeff92':'#ccefff66',depth?1.8:1,x,y,x-13,y+27);
   }
 }else if(weather==='fog'&&depth===0){
   rect(0,155,960,270,grad(155,425,'#cae9ef00','#cae9ef58','#cae9ef00'));
   for(let i=0;i<7;i++)oval((i*187+t*22)%1420-220,265+i*13,225,20,'#d7f1f116');
 }else if(weather==='dust'){
   for(let i=0;i<18;i++){
     const x=(i*157+t*(depth?31:15))%1020-26,y=150+i*67%275+11*sin(t+i);
     oval(x,y,1+i%3,1+i%2,depth?'#ffe6a78c':'#ffe6a737');
   }
 }
 }finally{c.restore();}
}
