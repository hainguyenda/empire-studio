// Deterministic, locally synthesized ambience. No speech or external samples.
export function routeSound(tl,sr=48000){
 const out=new Float32Array(Math.ceil(tl.frames*sr/tl.fps));
 let seed=37,low=0,phase=0;
 const at=f=>Math.round(f*sr/tl.fps);
 for(const beat of tl.beats){
  const p=beat.nativeSceneFrame?.plan;
  if(!p?.route){
   if(beat.params?.rig==='night'){
    const hit=beat.blockingFrame?.contactFrame;
    for(let i=at(beat.f0);i<at(beat.f1);i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     out[i]=(seed/2147483648-1)*.012;
     const dt=(i-at(hit))/sr;
     if(dt>=0&&dt<.4)out[i]+=.14*Math.exp(-18*dt)*Math.sin((beat.params.action==='pick'?7200:790)*dt);
    }
   }
   continue;
  }
  const length=beat.f1-beat.f0;
  for(const step of p.steps){
   const start=at(beat.f0+length*step.start/p.total),end=at(beat.f0+length*step.end/p.total);
   const k=step.op.action;
   for(let i=start;i<end;i++){
    const u=(i-start)/(end-start);
    const v=k==='drive_off'?u:k==='cruise'?1:k==='arrive_at'?1-u:0;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const rain=seed/2147483648-1;
    low+=.08*(rain-low);phase+=2*Math.PI*(46+53*v)/sr;
    let y=rain*.013+low*(.065+.12*v)+(.026+.018*v)*(Math.sin(phase)+.35*Math.sin(phase*2));
    if(k==='enter_vehicle'||k==='exit_vehicle'){
     const t=(u-(k==='enter_vehicle'?.97:.82))*(end-start)/sr;
     if(t>0&&t<.28)y+=.3*Math.exp(-24*t)*(Math.sin(490*t)+.35*rain);
    }
    if(k==='start_beacon'&&u>.83){
     const dt=(u-.83)*(end-start)/sr;
     y+=.12*Math.sin(dt*4900)*Math.exp(-5*dt);
    }
    if(k==='arrive_at')y+=.025*Math.sin(7*phase)*Math.sin(Math.PI*u)**6;
    if(step.station){
     const h=step.station,control=step.op.control;
     y=rain*.009+low*.08;
     if(h.siren)y+=.045*Math.sin(phase*10+Math.sin(phase*.02)*35);
     if(control==='channel')y+=Math.sin(Math.PI*u)**2*(.06*rain+.025*Math.sin(phase*14));
     if(control==='boat'||control==='bridge')y+=.052*Math.sin(phase*(control==='boat'?2:1))*Math.sin(Math.PI*u);
     if(['channel','bridge','power','siren','beam'].includes(control)&&u>.33)y+=.12*Math.exp(-90*(u-.33))*Math.sin(phase*19);
    }
    out[i]=y*Math.min(1,i/(.05*sr),(out.length-i)/(.15*sr));
   }
  }
 }
 return out;
}
