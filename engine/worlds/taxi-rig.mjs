import {solveRig,between,ink} from './character-rig.mjs';
import {chibiCoat} from './chibi-art.mjs';
import {drawBody,paintHead,palettes} from './chibi-skin.mjs';
import {smooth,clamp} from './tools.mjs';
export function nightStreet(g,t){
 const {rect,grad,poly,line,txt,oval}=g;
 rect(0,0,960,540,grad(0,402,'#101432','#28446b','#f07860'));
 for(let i=0;i<26;i++){
  const x=37*i,y=55+i*127%187;
  rect(x,y,35,360-y,'#13243b');
  for(let j=0;j<4;j++)rect(x+5,y+13*j+6,21,4,j%2?'#62c4da88':'#ffaa6566');
 }
 rect(0,350,960,190,grad(350,540,'#334060','#191931','#121327'));
 for(let x=34;x<960;x+=183){
  rect(x,198,180,160,'#18192e',2,ink,4);
  rect(x+8,222,164,115,grad(217,346,'#123454','#167683'),3);
  for(let i=1;i<5;i++)rect(x+i*35,221,4,120,ink);
  rect(x,211,181,5,'#65e6d1',2);
  rect(x+19,184,132,32,ink,5,'#fd8056',1);
  txt(x===400?'NIGHT   DEPOT':'24   /   7',x+84,200,13,'#ff9678');
  poly('#28a1b627',x+12,362,x+167,362,x+99,510,x-90,510);
 }
 rect(0,369,960,5,'#728baa');
 for(let x=90;x<960;x+=355){
  rect(x,123,7,254,ink);rect(x,117,74,9,ink);
  rect(x+32,125,40,4,'#fff2c0');
  poly('#ffde9328',x+31,129,x+73,129,x+163,448,x-61,448);
  oval(x+40,437,101,8,'#ffce7124');
 }
 for(let j=0;j<110;j++){
  const x=(j*241+960-(t*47)%960)%960,y=(j*119+t*391)%490;
  line('#bae8ff55',.85,x,y,x-3,y+17);
 }
 for(let j=0;j<32;j++)line('#7ed5ee66',1,j*67%960,384+j*23%136,j*67%960+20,384+j*23%136);
}
export function boardingState(plan,u,s){
 const exit=plan.route&&plan.steps.find(st=>st.op.action==='exit_vehicle');
 const enter=exit||plan.steps.find(st=>st.op.action==='enter_vehicle');
 if(!enter)return;
 const local=clamp((u*plan.total-enter.start)/(enter.end-enter.start)),pct=exit?1-local:local;
 const door=smooth((pct-.18)/.22)*(1-smooth((pct-.79)/.19));
 const board=smooth((pct-.43)/.34);
 const reach=smooth(pct/.18)*(1-smooth((pct-.4)/.12));
 return {door,board,reach,pct,exit:!!exit,handle:[s.vehicleX-91-32*door,402+29*door]};
}
// A stance remains at the centre of its step. Only the swing foot moves.
export function stride(distance,side){
 const period=316/6,offset=(1-side)*period/2;
 const phase=(distance+offset+period)%period;
 const base=distance-phase+period*.25;
 const lift=clamp((phase-period/2)/(period/2));
 return [base+period*smooth(lift),-11*Math.sin(Math.PI*lift)];
}
export function taxiPose(x,a,b,time,variant,rise=0){
 const q=b.board,r=b.reach,progress=a.position==='curb'?(a.approach??0):1;
 const away=a.position==='walked_away'?1:(a.walkProgress||0);
 const distance=(x-124-124)*progress-away*316/6;
 const run=away? .55*smooth(away*12)*(1-smooth((away-.88)/.12)):smooth(progress*12)*(1-smooth((progress-.88)/.12));
 const sit=smooth((q-.38)/.59);
 const unit=68/41,z=(.79-.416*sit)/unit,phase=distance*Math.PI*12/316;
 const root=124+distance+q*72,ground=454-q*48;
 const feet=[0,1].map(i=>{
  const [anchor,h]=stride(distance,i);
  return [(anchor-distance)/z,h/z];
 });
 const arm=24*Math.sin(phase)*run;
 const grip=[(b.handle[0]-root)/z,(b.handle[1]-ground)/z];
 const lean=(away?-.19:.19)*run+.20*r+.32*q;
 const pelvis=between([0,(-23+4*run+11*b.door+9*Math.sin(q*Math.PI))/z],
  [(x-52-root)/z,(360-rise*.6-ground)/z+81*unit],sit);
 const neck=[pelvis[0]+lean*(1-sit)*60,pelvis[1]-65];
 const hands=[[-34-arm,neck[1]+49+arm*.43],between([40+arm,neck[1]+49-arm*.43],grip,r)];
 const rig=solveRig({unit,time,hip:pelvis,neck,feet,hands,coat:1,variant,yaw:1.48-.08*sit-1.48*smooth(away*6),tilt:(away?-.19:.19)*run+q*.18*(1-sit),emotion:'alert',blink:time%3.2<.1});
 return {root,ground,z,rig,grip:rig.arms[1][2].map((v,i)=>v*z+(i?ground:root))};
}
export function outside(g,pose){
 const {root,ground,z,rig}=pose;
 g.at(root,ground,z,0,()=>drawBody(g,rig,palettes[rig.variant]));
}
export function seated(g,x,y,variant){
 g.at(x,y+.374*119,.374,0,()=>chibiCoat(g,{suit:'office',shirt:palettes[variant]?.cloth||'#e54130',hero:true,w:0}));
 paintHead(g,{head:[x,y],unit:.374,time:0,yaw:1.4,tilt:0,variant});
}
