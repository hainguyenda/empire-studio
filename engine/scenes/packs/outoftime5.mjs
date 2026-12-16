// One model per returning lead. Scale, pose and expression belong to the shot.
export const cast5 = {
 you:['Hoàng đế','king','#c0262d'], olaf:['Olaf','viking','#92400e','#ea580c'],
 bjorn:['Bjorn','viking','#306db5','#5e352a'],general:['Theodoros','general','#b91c1c'],
 subutai:['Subutai','subutai','#1e3a8a'],chancellor:['Niketas','citizen','#6b366e'],
 enrico:['Enrico','citizen','#db791a']
};
export function lead(c,id,x,y,scale,dir=1,face='calm',pose='idle',phase=0,rotation=0){
 const [,role,tunicCol,beard]=cast5[id];
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
 globalThis.EMPIRE_NP.drawChar(c,{role,dir,tunicCol,beard,pose,face,phase,cape:id==='you',glasses:id==='chancellor',shadow:!rotation});
 if(id==='enrico'||id==='chancellor'){
  c.fillStyle=id==='enrico'?'#b02036':'#d1c6ce';c.strokeStyle='#271e29';c.lineWidth=2;
  c.beginPath();c.roundRect(-27,-139,54,22,9);c.fill();c.stroke();
  c.fillStyle='#ffca51';c.fillRect(-26,-125,52,5);
  if(id==='chancellor'){c.beginPath();c.moveTo(-14,-86);c.lineTo(0,-64);c.lineTo(13,-86);c.fillStyle='#eee';c.fill()}
 }
 c.restore()
}
const shots={
 watch:['Trên thành','you general'],request:['Đơn nghỉ phép','you olaf'],hotel:['Không hoàn tiền','olaf'],
 alarm:['Tin khẩn','general'],reply:['Kỳ nghỉ','you'],signal:['Subutai quan sát','subutai'],
 toast:['Lời hứa','bjorn olaf'],quip:['Lời đáp của Olaf','olaf bjorn'],fear:['Bjorn thú nhận','bjorn'],
 call:['Theodoros hô lệnh','general'],market:['Kỵ binh giữa phố','bjorn'],cry:['Olaf gọi Bjorn','olaf'],
 rescue:['Quay lại cứu bạn','olaf bjorn'],choice:['Con thuyền cuối','you general'],stand:['Hoàng đế ở lại','you'],
 rally:['Cờ đỏ trên quảng trường','you olaf bjorn'],overtime:['Tính tăng ca','olaf bjorn']
};
export const roster5=Object.fromEntries(Object.entries(shots).map(([k,[,ids]])=>['v5_'+k,ids.split(' ')]));
const colors=['#a66652','#b7735c','#c08765'];
function paint(c,id,t,p,info){
 const u=info.u,pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),q=ease((u-.1)/.65),sin=Math.sin;
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()};
 const person=(key,x,y,z,d=1,f='calm',pose='idle',rot=0)=>lead(c,key,x,y,z,d,f,pose,t*1.7,rot);
 const ink='#291c35',gold='#ffcf59',red='#bd2139',paper='#fff0c7';
 const night=['market','cry','rescue','choice','stand','rally','overtime'].includes(id);
 const water=id==='choice'||id==='stand',close=['alarm','call','cry','hotel','reply','fear'].includes(id);
 const g=c.createLinearGradient(0,0,0,780);g.addColorStop(0,night?'#191c41':'#644572');g.addColorStop(1,night?'#cc5a39':'#ffb960');rect(-80,-80,2090,1250,g);
 dot(1503,283,128,night?paper:gold);
 for(let i=0;i<16;i++){
  let x=i*152-130-60*u,y=374+93*sin(i*42);
  if(i%4===0){dot(x+65,y,69,'#356278');rect(x+60,y-116,10,55,ink);rect(x+40,y-104,50,8,ink)}
  rect(x,y,141,390,night?'#482d44':'#955264');for(let j=0;j<3;j++)rect(x+18+j*44,y+38,14,47,night?gold:ink);
  if(night&&i%3===1)for(let j=0;j<7;j++){const s=(j/7+.35*t)%1;dot(x+s*110,y-s*360,27+56*s,'#2f20394d')}
 }
 if(water){
  rect(0,566,1920,564,'#185172');
  for(let i=0;i<70;i++)rect((i*73+103*t)%2120-100,590+(i*41)%472,72,6,i%4?'#4f8195':gold);
  c.save();c.translate(535-310*u,714+6*sin(t*4));c.fillStyle='#804531';c.fill(new Path2D('M-327 -68L301 -68L226 46H-218Z'));rect(-9,-461,18,400,ink);c.fillStyle=paper;c.fill(new Path2D('M10 -440L189 -138H10Z'));c.restore()
 }
 if(id==='signal'){
  rect(0,502,1920,720,'#a66a46');
  for(let i=0;i<66;i++){let x=(i%22)*98-182*u,y=493+Math.floor(i/22)*63;dot(x,y,16,ink);rect(x-20,y+10,42,43,ink)}
 }
 const street=night&&!water;
 const floor=street?660:819;
 const x0=water?790:-80;
 rect(x0,floor,2050,520,ink);
 for(let j=0;j<4;j++)for(let i=0;i<11;i++)rect(x0+i*214-99*(j%2)+5,floor+7+j*91,207,84,colors[(i+j)%3]);
 function banner(x,y,z){
  c.save();c.translate(x,y);c.scale(z,z);rect(-7,-610,15,616,ink);
  for(let i=0;i<47;i++){let dy=18*sin(i*.17-t*4);rect(i*8,-598+dy,9,211,red);if(i>=9&&i<33)rect(i*8,-500+dy,9,20,gold);if(i>=19&&i<=22)rect(i*8,-563+dy,9,153,gold)}c.restore()
 }
 if(!water&&!street&&id!=='signal'){for(let i=0;i<9;i++)rect(i*241-54,710,121,117,'#d09875');banner(85,710,.83)}
 if(close)rect(0,0,1920,1080,'#250e274d');
 const face=(key,f,pose='idle')=>{let z=6.5+.48*q;person(key,942,492+102*z,z,1,f,pose)};
 const slip=(x,y,z)=>{c.save();c.translate(x,y);c.rotate(-.09+.04*sin(t*3));c.scale(z,z);rect(-243,-146,486,292,ink);rect(-234,-137,468,274,paper);c.textAlign='center';c.fillStyle=ink;c.font='bold 42px sans-serif';c.fillText('LEAVE REQUEST',0,-48);rect(-168,-12,336,8,'#ca9864');c.fillStyle=red;c.fillText('OLAF',0,79);c.restore()};
 function rider(x,y,z,i){
  const phase=t*2.1+i*.21, rig=globalThis.EMPIRE_NP;
  if(x<-350||x>2270)return;
  rig.drawChar(c,{x,y:y-z*(56+9*Math.abs(sin(phase*2*pi))),scale:z*.95,dir:-1,role:'mongol',pose:'ride',phase,face:'angry',shadow:false});
  rig.drawHorse(c,{x,y,scale:z,dir:-1,cloth:'#194483',phase,gait:'gallop'});
  for(let j=0;j<4;j++)dot(x+z*(61+j*29),y-12-j*9,10+7*j,'#efbc8044')
 }
 switch(id){
 case 'watch':person('you',514,803,3.95,1,'terrified','flail');person('general',1460-178*q,805,3.9,-1,'panic','pointup');break;
 case 'request':person('you',382,817,3.75,1,'deadInside');person('olaf',1656-310*q,820,4.08,-1,'calm','throw');slip(1110-260*q,583,1.05);break;
 case 'hotel':face('olaf','deadInside');slip(1472,681,1.09);break;
 case 'reply':face('you','panic','flail');break;
 case 'alarm':face('general','terrified','pointup');break;
 case 'signal':banner(319,801,1.14);person('subutai',1324-110*q,839,4.08,-1,'calm',u>.52?'pointup':'idle');break;
 case 'toast':person('bjorn',480+114*q,819,3.61,1,'terrified','idle',.026*sin(t*29));person('olaf',1433,819,4.09,-1,'curious');break;
 case 'quip':person('olaf',606,935,5.28,1,'deadInside','pointup');person('bjorn',1466,856,3.77,-1,'dizzy');break;
 case 'fear':face('bjorn','terrified','flail');break;
 case 'call':face('general','rage','pointup');break;
 case 'market':{
   for(let i=0;i<6;i++)rider(1368+i*510-2670*u,637,1.72,i);
   let a=ease((u-.44)/.34);person('bjorn',981-322*a,874-156*sin(pi*a),3.25,1,a?'dizzy':'panic',a?'flail':'run',-1.55*a);
   rider(2260-2610*u,931,3.03,7);if(a>0&&a<1)for(let i=0;i<12;i++)dot(885+239*a*sin(i*2.4),634+213*a*Math.cos(i*2.4),15*(1-a),gold);break}
 case 'cry':face('olaf',u<.19?'curious':'terrified','flail');break;
 case 'rescue':{
   let b=ease((u-.41)/.47);
   for(let i=0;i<3;i++)rider(1355+605*i-2232*u,632,1.6,i);
   person('olaf',136+691*ease(u/.47)+94*b,858,3.35,1,'angry',u<.45?'run':'hug');
   person('bjorn',1302-116*b,853-78*sin(pi*b),2.86,-1,b>.6?'curious':'dizzy','flail',-1.47*(1-b));break}
 case 'choice':person('general',1050,818,3.22,1,'panic','pointup');person('you',1554,826,3.68,-1,'deadInside');break;
 case 'stand':person('you',1070+364*q,874,4.55,u<.32?-1:1,'angry',u<.35?'idle':'march');break;
 case 'rally':
  for(let i=0;i<12;i++)globalThis.EMPIRE_NP.drawChar(c,{role:'byzantine',x:85+i*157,y:684,scale:1.93,dir:1,pose:i<17*u?'cheer':'idle',face:'angry',phase:t+i});
  person('olaf',387,897,3.68,1,'rage','cheer');person('bjorn',1575,903,3.06,-1,'delight','cheer');person('you',887,897,3.51,1,'angry','pointup');banner(1031,855-129*q,1.07);break;
 case 'overtime':person('olaf',541,876,4.45,1,'smug','pointup');person('bjorn',1392,851,3.49,-1,'dizzy','idle');slip(1014,618+578*(1-q),.85);break
 }
}
export default {name:'OutOfTime V5',scenes:Object.entries(shots).map(([id,[name_vi,ids]])=>({id:'v5_'+id,name_vi,doc:name_vi+' · '+ids,params:{},dur:4,render:(c,t,p,i)=>paint(c,id,t,p,i)}))};
