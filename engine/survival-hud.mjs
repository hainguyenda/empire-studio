import {survivalLabels} from '../core/survival.mjs';

export function showSurvival(ctx,S){
 const {beat,tl,u}=S, x=beat.survivalFrame, mode=tl.meta?.survival;
 if(!x || !mode || mode.hud===false || beat.survival?.hud===false) return;
 const after=u>=x.at, state=after?x.after:x.before;
 const stats=Object.entries(state.stats).slice(0,9);
 const bag=Object.entries(state.items).filter(([,c])=>c>0).slice(0,4);
 const W=300, H=57, pad=14, boxW=Math.min(3,stats.length)*W+2*pad;
 const xx=(1920-boxW)/2, yy=32;
 ctx.save();
 try{
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='rgba(14,16,30,.88)';ctx.fillRect(xx,yy,boxW,H*Math.ceil(stats.length/3)+24+(bag.length?33:0));
 ctx.textBaseline='middle';ctx.font='bold 25px DejaVu Sans, sans-serif';
 stats.forEach(([k,v],i)=>{
   const max=Math.max(1,Number(mode.stats?.[k]?.max)||100), diff=v-x.before.stats[k];
   const left=xx+pad+(i%3)*W, top=yy+pad+Math.floor(i/3)*H;
   const tone=diff<0?'#ff8e90':diff>0?'#8fe3b4':k==='hp'?'#ffc27e':'#98e2ff';
   ctx.fillStyle='#eef4ff';ctx.fillText(survivalLabels[k]+' '+v,left,top+12);
   if(diff && u-x.at<.29){ctx.fillStyle=tone;ctx.fillText((diff>0?'+':'')+diff,left+205,top+12);}
   ctx.fillStyle='#35445e';ctx.fillRect(left,top+29,265,7);
   ctx.fillStyle=tone;ctx.fillRect(left,top+29,265*Math.min(1,v/max),7);
 });
 if(bag.length){
  ctx.fillStyle='#f6d894'; ctx.font='bold 20px DejaVu Sans, sans-serif';
  ctx.fillText(bag.map(([k,v])=>k.replaceAll('_',' ').toUpperCase()+' ×'+v).join('    '),xx+pad,yy+H*Math.ceil(stats.length/3)+30,boxW-2*pad);
 }
 }finally{ctx.restore();}
}
