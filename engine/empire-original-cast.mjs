// Four original compact puppets drawn to match the established Out of Time scale and line weight.
// Keeps existing IDs, body grounding, expressions, pose controls and the 800 x 1500 export box.
const ink='#211b33', eye='#221e32';
const designs = {
 king:{skin:'#f8e1cb',shade:'#dbad91',hair:'#29283a',coat:'#323e58',shadow:'#223047',accent:'#efe5cc',pants:'#33384c',detail:'glasses'},
 'king@alt':{skin:'#f8e1cb',shade:'#dbad91',hair:'#29283a',coat:'#414c65',shadow:'#2a354b',accent:'#f2e7ce',pants:'#33384c',detail:'glasses'},
 chancellor:{skin:'#f3d6ae',shade:'#d1a078',hair:'#d1c19e',coat:'#368277',shadow:'#21554e',accent:'#f0d5a0',pants:'#293b42',detail:'adviser'},
 envoy:{skin:'#ebc09a',shade:'#c69373',hair:'#33263b',coat:'#a64752',shadow:'#722f40',accent:'#ecc08b',pants:'#463044',detail:'messenger'},
 general:{skin:'#d7b18e',shade:'#a87c61',hair:'#252936',coat:'#5275a6',shadow:'#34567e',accent:'#ecc988',pants:'#25384d',detail:'office'}
};
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:null;
const poseArms={
 stand:[[-39,-48],[42,-51]],cool:[[-35,-59],[38,-57]],point_out:[[-38,-53],[79,-85]],
 finger_up:[[-37,-53],[44,-123]],shrug:[[-61,-93],[61,-88]],hold_out:[[-37,-50],[65,-74]],
 hands_hips:[[-31,-68],[33,-68]],cheer:[[-49,-136],[55,-135]],flinch:[[-45,-102],[49,-113]],
 sit_chair:[[-42,-58],[41,-54]],walk:[[-46,-77],[32,-51]],run:[[-56,-60],[35,-95]],salute:[[-44,-55],[44,-130]]
};
const ellipse=(x,y,rx,ry,f,s=ink,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const path=(d,f='none',s=ink,w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export function originalSpec(key,data){
 const roles={king:['king','emperor','crown'],chancellor:['minister','hanRobe','fez'],envoy:['envoy','mongol','ushanka'],general:['general','knight',null]};
 const role=own(roles,key);
 return role&&data?.role===role[0]&&data.outfit===role[1]&&(data.hat??null)===role[2]?key:null;
}
export function originalSVG(key,input={}){
 const c=own(designs,key);if(!c)return null;
 const {skin,shade,hair,coat,shadow,accent,pants,detail}=c;
 const {view='front',dir=1,pose='stand',face='standard'}=input;
 const [left,right]=own(poseArms,pose)||poseArms.stand;
 const seat=pose==='sit_chair'||pose==='sit',moving=pose==='walk'||pose==='run',back=view==='back';
 const side=view==='side',angle=side||view==='34',squish=side?.83:angle?.92:1;
 const facing=angle?7:0, rise=seat?21:moving?-5:0, lean=pose==='run'?8:pose==='flinch'?-7:0;
 const step=moving?11:0;
 const bodyWidth=detail==='office'?28:25;
 const leg=s=>{
  const x=s*(12+step)+(seat?13:0), y=seat?-15:-6;
  return path(`M ${s*12} -49 Q ${seat?s*22+15:x} -31 ${x} ${y}`,'none',ink,12)+
   path(`M ${s*12} -46 Q ${seat?s*22+15:x} -30 ${x} ${y-1}`,'none',pants,8)+
   path(`M ${x-4} ${y-2} q8-7 13 0l3 5q-1 4-7 4h-9q-4-2 0-7z`,pants)+
   path(`M ${x-5} ${y+4}h13`,'none',accent,1.5);
 };
 const arm=(s,[x,y])=>{
  const d=`M ${s*(bodyWidth-5)} -87 Q ${s*35} ${-67+(y+52)*.3} ${x} ${y}`;
  return path(d,'none',ink,13)+path(d,'none',coat,9)+ellipse(x,y,5,6,skin,ink,2.5);
 };
 const contours=path(`M ${-bodyWidth} -87 Q-18 -98 0 -97 Q19 -98 ${bodyWidth} -87L${bodyWidth-3} -46Q3 -40 ${-bodyWidth+3} -46Z`,coat)
  +path(`M0 -94L ${bodyWidth-4} -86L ${bodyWidth-6} -48L1 -44Z`,shadow,'none');
 let cloth='';
 if(back)cloth=path('M0 -90V-49M-16 -77Q0 -70 17 -77','none',accent,2);
 else if(detail==='glasses')cloth=path('M-8 -93L8 -93L5 -50L-7 -50Z',accent)+
   path('M-12 -95L-5 -92L0 -80L-17 -89ZM9 -95L16 -90L0 -80L5 -92Z',accent,ink,2)+
   path('M-20 -61l9-2M11 -63l9 2','none','#8496b1',2.2);
 else if(detail==='adviser')cloth=path('M-18 -91L-9 -96L20 -61L14 -55Z',accent,ink,2)+path('M-19 -55H19','none',accent,3);
 else if(detail==='messenger')cloth=path('M-17 -92L13 -95L22 -81L-17 -79Z',accent,ink,2)+
  path('M-12 -77L18 -54','none','#87c7bd',3)+path('M9 -62h12v12H10Z',shadow,ink,2);
 else cloth=path('M-26 -87q1-8 12-8l4 7-8 7ZM14 -96l13 9-7 7-9-8Z',accent,ink,2)+
  path('M-10 -76H12M-10 -70H12M-10 -64H12','none','#c2d8ee',2.4)+ellipse(1,-53,4,5,accent,ink,2);
 const headBase=ellipse(0,0,41,37,back?hair:skin,ink,4)+ellipse(38,2,6,9,back?hair:skin,ink,2);
 const cut=detail==='adviser'?'M-38 3Q-44 -15 -31 -29 Q-10 -43 18 -31 Q30 -27 35 -11 L21 -21 L9 -19Q-3 -27 -20 -21L-31 -7Z':
  detail==='messenger'?'M-39 -1Q-49 -17 -30 -34 Q1 -48 28 -28 L39 -7 L28 -14 L18 -21Q-4 -11 -25 -13L-31 0Z':
  detail==='office'?'M-39 -5Q-42 -17 -30 -30 Q-1 -42 25 -30L37 -8 L22 -16L-16 -19L-30 -9Z':
  'M-39 -3Q-48 -22 -31 -31L-30 -40L-16 -36L10 -43L26 -34L40 -17L36 -8L26 -17L14 -25L-3 -15L-23 -17L-31 -4Z';
 const lid=/sleep|tired|deadInside/.test(face),shock=/terrified|panic|confus|jawdrop/.test(face),grim=/rage|angry|strain|sus/.test(face);
 const ex=eyeX=>lid?path(`M${eyeX-4} 2h8`,'none',eye,2.5):
  (shock?ellipse(eyeX,1,7,8,'#fff8e9',ink,2):'')+ellipse(eyeX,1,3.4,4.6,eye,'none',0);
 let traits='';
 if(!back){
  traits=ex(-12+facing)+(side?'':ex(12+facing))+
    (grim?path('M-18 -10l10 5M9 -5l10-5','none',ink,2.8):'')+
    (shock?ellipse(6+facing,15,6,7,eye,'none',0):path(`M${-4+facing} 16q8 4 15-1`,'none',eye,2.5));
  if(detail==='glasses')traits+=path('M-24 -5h21l-2 13h-15zM2 -5h21l-3 13H5zM-3 -1h5','none',eye,2.9);
  if(detail==='adviser')traits+=path('M-20 14q18 16 41-1l-7 13q-18 15-27 2z',hair,ink,2);
 }
 const faceArt=`<g transform="translate(0 -118)">${headBase}${path(cut,hair)}${traits}</g>`;
 const g=leg(-1)+leg(1)+`<g transform="translate(0 ${rise}) rotate(${lean} 0 -50)">${arm(-1,left)}${contours}${cloth}${arm(1,right)}${faceArt}</g>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1500" viewBox="0 0 800 1500"><g transform="translate(400 1432) scale(${(dir===-1?-1:1)*8*squish} 8)">${g}</g></svg>`;
}
