// V7.5. All motion is evaluated from the beat clock, including scrubbing and offline export.
import {drawChar,drawHorse,drawEagleFlag,drawSmoke,drawFlame,drawWagon,rabbit} from './napoleon_pack.mjs';
const shots = {
 storm:'Mưa trên chiến trường', retreat:'Cận vệ rút lui', helmet:'Murat đội xô', blast:'Mất dấu Murat', roll:'Xô lăn trong bùn',
 clock:'Đồng hồ quay ngược', memory:'Ngày về từ Nga', wake:'Lều ngủ', date:'Lịch chủ nhật', chat:'Nhóm chat hoàng gia',
 tent:'Họp tham mưu', door:'Lông vũ mắc cửa', clean:'Quảng cáo Murat', map:'Bản đồ Waterloo', sheet:'Bảng tính Daru',
 exile:'Đảo Saint Helena', ney:'Thống chế Ney', mail:'Thư chưa đọc', review:'KPI kỵ binh', thunder:'Lều rung chuyển',
 ranks:'Đội hình trước trận', bird:'Chim qua đồng', impact:'Đất bùn tung lên', rush:'Bộ binh tiến lên', farm:'Trang trại Hougoumont',
 garden:'Vườn cây', gate:'Phá cửa sân', close:'Đóng cổng', drum:'Cậu bé đánh trống', list:'Danh sách mất tích', bread:'Ký ức ổ bánh mì',
 hill:'Ney nhìn xuống đồi', gallop:'Đại cảnh kỵ binh', hooves:'Vó ngựa', collision:'Va chạm trong khói', flag:'Lá cờ được nhặt lên',
 empty:'Ngựa về không người', report:'Báo cáo bay mất', stare:'Cả ba cùng nhìn Murat', fall:'Ney ngã ngựa', save:'Kéo Ney lên ngựa', ride:'Hai người một ngựa',
 horizon:'Quân Phổ xuất hiện', glass:'Ống nhòm', arrival:'Tướng Phổ đến', lane:'Phố Plancenoit', bell:'Chuông và tháp đổ', duel:'Giằng co trong làng',
 guard:'Cận vệ tiến lên', snow:'Đội bếp ném tuyết', last:'Cận vệ bị đẩy lùi', rout:'Dòng người tháo chạy', dusk:'Hoàng hôn', wagon:'Đoàn xe thương binh',
 count:'Điểm danh dưới mưa', wait:'Đợi Murat', herd:'Ngựa trở về', spare:'Chiếc xô dự phòng', pony:'Con ngựa thứ 38', salute:'Ghi nhận công lao',
 table:'Đàm phán ba bên', terms:'Điều kiện đình chiến', ninety:'Trang 99', hundred:'Trang 100', villa:'Biệt thự bên biển', marks:'Tổng kết cuối năm',
 bun:'Khách không mời', basket:'Giỏ cà rốt', swarm:'Đàn thỏ quay lại', grade:'Điểm F trừ', office:'Trở về văn phòng', book:'Hồ sơ Caesar', march:'Lịch tháng Ba'
};
const ink='#231e2c',gold='#ffd368',paper='#fff1c9',blue='#244c93',red='#bc303b';
const cast={
 you:['napoleon','#203f82'],general:['marshal',red],chancellor:['citizen','#e8cf9f'],soldier:['french',blue],
 ney:['davout','#a43820'],well:['napoleon','#196366'],bl:['davout','#343044'],brit:['french','#c72936'],
 pr:['french','#292338'],guard:['russian',blue],kid:['french','#629ac9'],clerk:['citizen','#eaf4f9'],boss:['citizen','#385073'],cook:['citizen','#fff']
};
const {sin,cos,PI}=Math,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),rand=i=>((i*9973+17)%101)/101;
function frame(c,id,t,p,{u}){
 const is=s=>s.split(' ').includes(id), q=ease((u-.12)/.68), late=p.late||is('dusk last guard retreat rout roll wait count blast herd spare pony salute wagon helmet storm'), snow=!p.today&&is('memory bread snow'),sea=is('exile villa bun basket swarm grade');
 const at=(x,y,z,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);fn();c.restore()};
 const box=(x,y,w,h,k,r=0)=>{c.fillStyle=k;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}};
 const oval=(x,y,w,h,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()};
 const poly=(k,...xy)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fill()};
 const line=(x,y,a,b,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
 const txt=(s,x,y,n,k=ink,w=1300)=>{c.fillStyle=k;c.font='900 '+n+'px "DejaVu Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)};
 const card=(x,y,w,h,k=paper)=>{box(x-6,y-6,w+12,h+12,ink,24);box(x,y,w,h,k,19)};
 const tag=(s,x,y,w=510,k=ink)=>{box(x-w/2,y-41,w,82,k,16);txt(s,x,y,44,'white',w-32)};
 function bucket(x,y,z,a=0){at(x,y,z,a,()=>{oval(0,-10,40,44,ink);oval(0,-10,35,39,'#99a8af');poly(ink,-49,-30,49,-30,36,44,-36,44);poly('#b7cbd1',-44,-26,44,-26,32,39,-32,39);box(-49,-32,98,10,'#526776',4);box(-18,-21,10,52,'#effbff');box(-37,23,74,6,'#698394')})}
 // Limit the 1812 costume props to battle shots. Never inherit them in a portrait or a rescue.
 const battlefield=!p.portrait&&is('storm retreat garden gate ranks bird impact rush gallop hooves collision flag empty fall save ride horizon glass arrival lane duel guard last rout');
 function man(k,x,y,z=3,d=1,pose='idle',face='calm',a=0,ph=0,clash=null){
  const combatant=battlefield&&['soldier','guard','pr','brit','ney','bl'].includes(k);
  const mounted=pose==='ride';
  const weapon=clash?'saber':!combatant||((mounted||k==='ney')&&is('fall save ride'))?'none':mounted||k==='ney'?'saber':'musket';
  const weaponRot=clash?clash.angle*d:weapon==='saber'?d*(-.67+.13*sin(8*t+ph)):d*(-1.11+.11*sin(t*7+ph));
  const [role,tunicCol]=cast[k]||cast.soldier,phase=t*(pose==='run'?1.7:1)+ph;
  at(x,y,z,a,()=>{
   drawChar(c,{role,tunicCol,weapon,weaponRot,dir:d,phase,pose,face:({sad:'deadInside',dizzy:'ko'})[face]||face,glasses:k==='chancellor',cape:k==='you',shadow:!a&&pose!=='ride'});
   const h=-101-(['run','cheer'].includes(pose)?16*Math.abs(sin(phase*2*PI)):pose==='march'?7*Math.abs(sin(phase*2*PI)):pose==='idle'?2*sin(phase*2*PI):0);
   if(k==='guard'){box(-26,h-61,52,44,'#1a1b26',10);box(-25,h-25,50,4,gold);oval(19,h-57,5,14,red)}
   if(k==='bl'){for(let d of [-1,1])poly('#aaa8a7',0,h+6,22*d,h+9,28*d,h+20,4*d,h+13)}
   if(k==='ney'){oval(18,h-36,6,16,'#fd702c');box(-19,h-25,38,4,gold)}
   if(k==='well'){line(-27,h-26,26,h-26,gold,4);oval(-18,h-35,5,13,'#fff')}
   if(k==='pr'||k==='brit'){box(-23,h-33,46,5,k==='pr'?'#aaa':'#fff');box(-4,h-49,8,16,k==='pr'?'#ddd':'#ed453d')}
   if(k==='general'){bucket(15*d,h+38,.21);if(is('helmet blast'))bucket(0,h-54,.74,PI+.08)}
   if(k==='cook'){box(-23,-147,46,25,'white');for(let i=-1;i<2;i++)oval(i*15,-147,13,13,'white')}
   if(k==='clerk')poly(red,-5,-76,6,-76,7,-55,0,-48,-6,-55);
  })
 }
 function horse(x,y,z,d,k,ph=0,fast=true,pair=0){
  const phase=t*(fast?1.72:.67)+ph, Y=y-z*(58+Math.abs(sin(phase*PI*2))*(fast?10:2));
  if(pair>0)man('ney',x-d*z*(45+45*(1-pair)),Y+z*(1-pair)*60,z*.91,d,pair<.8?'cheer':'ride','panic',-d*.48*(1-pair));
  if(k)man(k,x+d*z*(pair?14:-5),Y,z*.95,d,'ride',(battlefield&&k==='soldier')?'angry':p.face||'angry',0,phase-t);
  drawHorse(c,{x,y,dir:d,scale:z,phase,gait:fast?'gallop':'walk',col:['#9e5633','#d69b63','#e5dfcf','#64362d'][Math.floor(ph*10)%4],cloth:k==='bl'?'#30303a':blue})
 }
 function troops(k,d,n,y,z,spread=1940,offset=0,step=140,mode='march'){
  for(let i=0;i<n;i++){const x=((i*spread/n+spread+d*t*step+rand(i)*25)%spread)+offset;man(k,x,y+rand(i)*18,z,d,mode,'angry',0,i*.32)}
 }
 function burst(x,y,s,v){
  if(v<0)return;
  if(v<.16)oval(x,y,260*s*v*6,240*s*v*6,'#fff2be');
  for(let i=0;i<9;i++){const f=rand(i),h=cl(v*(1+f));drawSmoke(c,x+s*(f-.5)*580*h,y-300*s*h*(.36+f),s*(24+h*150),(.66-.55*h),'77,68,67')}
  if(v<.7)for(let i=0;i<23;i++)oval(x+s*(rand(i)-.5)*v*1350,y-s*(v*1650*(.31+rand(i+8))-v*v*1700),s*8,s*9,'#503627')
 }
 // Stagger the airborne blocks and retain a heap after the dust clears.
 function masonry(){
  for(let row=0;row<5;row++)for(let j=0;j<9;j++){
   const i=9*row+j, r=rand(i),v=cl((u-.025-.085*r-.014*row)/.255);
   const x=960+(j-4)*82+row%2*36;
   const y=408+53*row;
   const end=712+54*rand(i+4)-76*(1-Math.abs(j-4)/4);
   at(x+(r-.5)*825*v,y+(end-y)*v*v-102*sin(PI*v)*r,1,(r-.5)*5*v,()=>{
    box(-42,-27,84,54,'#513432',4);box(-39,-24,78,48,['#aa5543','#ba6c4b','#8d473a'][i%3],4);box(-38,-24,76,6,'#daa37f')
   })
  }
  const dust=cl((u-.15)*3.8);
  if(dust>0)for(let i=0;i<11;i++)drawSmoke(c,960+(rand(i)-.5)*(660+dust*730),711-dust*228*rand(i+4),20+109*dust,.53*sin(PI*dust),'213,185,152')
 }
 function foreground(yard){
  const v=cl((u-(yard ? .02 : .20))/(yard ? .94 : .78));
  const approach=ease(v/.34),jump=ease((v-.38)/.12)-ease((v-.50)/.17);
  const recoil=ease((v-.69)/.31),contact=1-Math.min(1,Math.min(Math.abs(v-.36),Math.abs(v-.677))/.054);
  const x=yard?890:960,y=866,z=2.37;
  for(const d of [1,-1]){
   const distance=480-313*approach+74*jump+recoil*(d===1?-13:210);
   const tilt=d*(.065*approach-.18*jump-(d<0?.44:0)*recoil);
   const angle=-1.02+.77*approach-.51*jump+.21*recoil;
   man(d===1?'soldier':yard?'brit':'pr',x-d*distance,y,z,d,v<.26?'run':'idle',d<0&&recoil>.55?'panic':'rage',tilt,d*.12,{angle})
  }
  if(contact>0)at(x,y-181,contact,.24,()=>{
    for(let i=0;i<10;i++){const a=i*PI/5;line(29*cos(a),29*sin(a),(86+i%2*42)*cos(a),(86+i%2*42)*sin(a),gold,9)}
    oval(0,0,34,34,'#fff9ce')
  })
 }
 function building(x,y,s,church=false){
  at(x,y,s,0,()=>{box(-191,-268,382,268,'#cfac86');box(-181,-249,362,245,'#e6cba6');poly('#583b39',-222,-252,-131,-371,132,-371,221,-252);
   for(let i of [-130,-69,69,130]){box(i-18,-206,36,68,ink);box(i-18,-176,36,5,'#926d5a')}
   box(-38,-118,76,118,'#613f31');if(church){box(-67,-470,134,218,'#bda78b');box(-44,-440,88,100,ink,40);at(0,-408,1,.45*sin(t*6),()=>{poly(gold,-12,0,12,0,29,52,-29,52);oval(0,55,6,8,gold)});poly('#3a3545',-84,-467,0,-646,84,-467)}})
 }
 if(p.portrait){man(p.portrait,118,286,1.55,1,'idle',p.face);return}
 const fx=is('impact blast collision thunder bell last'), shake=fx?Math.exp(-Math.abs(u-.46)*12)*19:0;
 c.save();c.translate(960+shake*sin(60*t),540+shake*cos(55*t));c.scale(1.045+.05*u,1.045+.05*u);c.translate(-960,-540);
 let sky=c.createLinearGradient(0,0,0,610);sky.addColorStop(0,sea?'#48aad6':late?'#392d4c':'#445469');sky.addColorStop(1,sea?'#feecd0':late?'#fc9854':'#d6c6ae');box(0,0,1920,1080,sky);
 oval(1380,365,107,107,late?'#ffde92':'#ffefd4');
 for(let i=0;i<12;i++)oval(rand(i)*2180+t*13,96+rand(i+7)*207,155+rand(i)*258,29+rand(i)*43,sea?'#fff4':late?'#30253952':'#2c3a502e');
 for(let i=0;i<4;i++)oval(i*581,629,590,167+i%2*46,snow?'#c0dbe8':late?'#5b4846':'#637062');
 box(0,570,1920,520,sea?'#268cac':snow?'#eef7ff':late?'#62463e':'#86745c');
 if(sea)box(0,709,1920,400,'#f0cf92');
 for(let i=0;i<42;i++)oval(rand(i)*1950,585+rand(i*3+5)*490,21+rand(3*i)*115,2+rand(i)*6,sea||snow?'#ffffff6b':i%4?'#21152228':'#c5bfaf77');
 if(is('wake tent door clean sheet review thunder report stare list count date clock')){
  box(0,0,1920,660,'#764b3d');poly('#b98358',0,0,960,85,740,660,0,660);poly('#ab7049',1920,0,960,85,1250,660,1920,660);poly('#413238',711,658,962,91,1267,658);box(95,89,1710,34,'#442b28');
  for(let x of [165,1760]){box(x,0,34,740,'#53332a');box(x-23,235,80,117,ink,14);box(x-11,245,56,84,'#ffdc79',12);oval(x+17,290,107,118,'#ffbf3523')}
 }
 const who=p.who||'you',other=p.other||'chancellor',face=p.face||'angry';
 const solo=(k=who)=>man(k,960,881,k==="general"?3.82:4.17,p.dir||1,p.pose||'idle',face);
 function pair(){man(who,662,863,3.74,1,p.pose||'pointup',face);man(other,1289,840,3.24,-1,'idle',p.react||'calm')}
 function document(title,rows){
  at(963,512,.94+.06*q,.025*(1-q),()=>{card(-578,-342,1156,684);box(-578,-342,1156,121,ink,14);txt(title,0,-278,62,gold,1100);
   rows.forEach((s,i)=>{if(u>i*.07){const y=-145+i*(455/Math.max(1,rows.length-1));txt(s,0,y,Math.min(61,325/rows.length),i===rows.length-1?red:ink,1080)}})})
 }
 const show=(a,b)=>document(a,p.lines||b);
 switch(id){
 case 'clock': case 'date': case 'march':
  document(id==='clock'?'REWIND':id==='date'?'SUNDAY • JUNE 1815':'MARCH • 44 BC',[]);
  if(id==='clock'){oval(960,565,210,210,ink);oval(960,565,197,197,'white');for(let i=0;i<12;i++)oval(960+174*sin(i*PI/6),565-174*cos(i*PI/6),9,9,ink);for(let r of [1,4])line(960,565,960+150*sin(-q*r*PI*2),565-150*cos(-q*r*PI*2),ink,14)}
  else {txt(id==='date'?'18':'15',960,510,243,red);txt(id==='date'?'WATERLOO':'BOARD MEETING',960,714,72)}break;
 case 'chat':show('EUROPE WITHOUT YOU',['Britain joined','Prussia joined','Austria joined','Russia joined','Napoleon • ACCESS DENIED']);break;
 case 'sheet':show('DARU   /   STAFFING',['AVAILABLE TODAY     72,000','OTHER TEAMS     OFF SITE','NEXT ARRIVAL     NEXT WEEK','STATUS     CRITICAL']);break;
 case 'mail':show('TO   /   GROUCHY',['Where are you?','Sent ✓','Still unread']);break;
 case 'review':show('NEW PERFORMANCE REVIEW',['Flags captured    ✕','Medals earned    ✕','People home safe    ✓','Horses count too!']);break;
 case 'list':show('ROLL CALL   /   HOUGOUMONT',['MARTIN      RETURNED','LEGRAND      RETURNED','LOUIS      MISSING']);break;
 case 'map':
  card(225,104,1470,797,'#ebd4a3');for(let i=0;i<9;i++)line(235,130+90*i,1681,130+90*i,'#bfa16f66',3);
  line(871,885,1002,119,'#967044',19);line(377,720,1511,324,'#967044',10);txt('WATERLOO    •    1815',710,188,56);
  for(const [x,y,k,l] of [[905,326,red,'WELLINGTON   68,000'],[798,748,blue,'FRANCE   72,000'],[1513-171*q,533,'#343445','PRUSSIA']]){
   for(let i=-4;i<=4;i++)box(x+i*39-14,y,31,29,k,4);tag(l,x,y+81,l==='PRUSSIA'?325:583,k)
  }break;
 case 'wake': man('you',947,794,3.32,1,'idle',u<.28?'calm':'panic',-.92*(1-q));card(441,708,1020,169,'#a83e3c');break;
 case 'tent':case 'thunder':case 'dusk':case 'salute':case 'wait':case 'count':case 'ney':case 'hill':case 'helmet':
  if(id==='helmet')solo('general');else if(p.other)pair();else solo();
  if(id==='count') {card(1092,551,321,261);for(let j=0;j<4;j++)txt(j===3?'MURAT   ?':j===2?(p.found?'✓  LOUIS':'LOUIS   ?'):'✓  UNIT '+(j+1),1251,597+56*j,32)}
  if(id==='thunder')burst(1440,664,1.6,(u-.4)*2);break;
 case 'door':man('general',969,885,3.7+.2*q,1,'march','panic');box(528,106,860,111,'#492d22');line(1065,203,1160,270,gold,9);break;
 case 'clean':for(let i=0;i<30;i++)oval(rand(i)*1920,1100-((rand(i+3)*1300+t*141)%1340),42,42,'#fff8');man('general',579,841,3.6,1,'cheer','smug');card(903,284,579,493,'#b8eaf2');txt('MURAT',1192,389,99);txt('CLEAN',1192,497,105,blue);bucket(1193,646,2,q*.3);break;
 case 'stare':man('you',370,830,3.23,1);man('chancellor',690,850,3,1);man('general',1067,873,3.74,-1,'idle','panic');horse(1527,848,2.25,-1,null,.1,false);break;
 case 'report':pair();at(889+1200*q,558-225*sin(PI*q),1,q*5,()=>{card(-213,-126,426,252);txt('WINNING!',0,-35,64,red);txt('20 MIN AGO',0,59,39)});break;
 case 'exile':oval(960,720,427,130,'#604c49');man('you',945,658,2.3,1,'idle','sad');tag('ST HELENA   •   OFFLINE',960,268,700);break;
 case 'memory':case 'bread':case 'snow':
  if(id==='memory'){troops('soldier',1,17,648,1);horse(605+592*u,879,2.83,1,'general',0,false);bucket(962+586*u,587,1.35)}
  else if(id==='bread'){pair();oval(828+122*q,636,117,54,'#e8a447');for(let i=-1;i<2;i++)line(803+i*62+122*q,608,844+i*62+122*q,663,paper,9)}
  else{man('cook',514,821,3,1,'cheer');man('general',1312,852,3.62,-1,'idle','panic',.38*ease((u-.57)*5));oval(519+794*cl(u/.6),539-203*sin(PI*cl(u/.6)),45,45,'white')}break;
 case 'farm':case 'garden':case 'gate':case 'close':case 'drum':{
  const near=!is('farm garden'),a=id==='gate'?q:id==='close'?1-q:id==='drum'?0:.07;
  at(960,688,near?1.65:.92,0,()=>{
   building(-419,0,.96);building(390,0,1.07);box(-975,-173,1950,186,'#974a36');
   for(let i=-8;i<=8;i++)for(let j=0;j<4;j++)box(i*114+(j%2)*53-61,-167+44*j,109,39,'#af6046');
   box(-162,-251,324,272,'#f1d9b9');box(-141,-227,282,242,'#372e32');
   for(let d of [-1,1]){let w=140-119*a,x=d===1?140-w:-140;box(x,-224,w,238,'#603a2a');for(let j=1;j<6;j++)box(x+j*w/6,-220,3,231,'#361e1a');line(x,-200,x+w,0,'#282631',12)}
  });
  if(id==='drum'){man('brit',1255,886,3,-1,'idle','sad');man('kid',811,863,1.99,1,'idle','panic');at(927+80*q,724+128*q,1,q*.68,()=>{box(-71,-53,142,106,red);for(let y of [-51,43])box(-78,y,157,11,gold);txt('X X',0,0,42,'white')})}
  else if(id==='close'){for(let d of [-1,1])man('brit',960+d*(470-318*q),825,2.14,-d,'run','angry',d*.23)}
  else if(id==='gate')for(let i=0;i<6;i++)man('soldier',318+i*95+(552-i*68)*q,905-185*q+i*7,1.73-.6*q,1,'run','rage',0,i*.24);
  else if(id==='garden'){for(let i=0;i<7;i++){box(i*312,305,43,479,'#483a2b');oval(i*312,307,160,167,'#3c5138')}troops('soldier',1,8,871,1.87,1950,0,246,'run');burst(1120,803,1.21,u-.23)}break}
 case 'bird':case 'ranks':case 'impact':case 'rush':case 'storm':case 'retreat':case 'guard':case 'rout':case 'last':case 'flag':case 'collision':{
  const back=is('retreat rout'),g=is('retreat guard last');
  troops('brit',-1,23,556,.74,1940,0,18);
  for(let j=0;j<2;j++)troops(g?'guard':'soldier',back?-1:1,15-j*3,664+j*112,1.17+.37*j,2080,-86+j*20,back?292:id==='ranks'?0:73,back||is('rush storm')?'run':'march');
  
  if(id==='ranks'&&p.enemy)man('well',977,885,3.5,-1,'idle','calm');
  if(id==='bird'){for(let d of [-1,1])line(205+1480*u,296,205+1480*u+d*57,285+40*sin(t*8),ink,11)}
  if(is('impact collision storm last rout'))for(let i=0;i<3;i++)burst(426+i*529,734+41*i,1.3,u*1.9-.45*i);
  if(id==='storm'&&p.opening)man('you',915,865,3.47,1,'idle','panic');
  if(is('last collision'))for(let i=0;i<4;i++){const a=ease((u-.18-i*.12)*6);man(g?'guard':'soldier',473+326*i-80*a,879,2.19,1,a?'idle':'run',a?'dizzy':'rage',-1.45*a,i)}
  if(is('flag retreat guard')){
   const x=id==='flag'?951:id==='retreat'?1653-1075*u:472+210*u;
   at(x,858,2.35,id==='flag'?1.37*sin(q*PI):-.12,()=>{
    line(0,0,0,-245,ink,7);oval(0,-244,8,10,gold);
    for(let k=0;k<30;k++)box(k*5,-231+6*sin(k*.2+t*4),5.5,85,[blue,'#fff',red][Math.floor(k/10)])
   });
  }
  if(is('rush guard retreat'))man(p.who||'guard',785+313*u,909,3.2,back?-1:1,back?'run':'march',back?'panic':'angry');
  break}
 case 'hooves':case 'gallop':case 'empty':case 'herd':case 'horizon':case 'glass':case 'arrival':{
  const pr=is('horizon glass arrival'),d=pr||is('herd empty')?-1:1;
  if(pr)for(let i=0;i<3;i++)troops('pr',-1,25,536+i*54,.65+i*.13,1920,0,60);
  for(let j=0;j<(id==='hooves'?1:3);j++)for(let i=0;i<(id==='hooves'?3:8-j);i++){
   const x=((i*(id==='hooves'?924:334+j*84)+d*t*419+3020+93*j)%2900)-490;
   horse(x,id==='hooves'?845:607+107*j,id==='hooves'?5.76:.79+j*.42,d,pr?'pr':is('empty herd')?null:'soldier',i*.56+j);
   if(id==='hooves'||j===2)for(let z=0;z<6;z++){const f=(t*2+z*.16)%1;oval(x-d*(103+f*280),840-109*sin(f*PI),12*(1-f),7,'#52382c')}
  }
  if(id==='glass'){for(let x of [665,1255]){c.beginPath();c.arc(x,532,321,0,PI*2);c.strokeStyle=ink;c.lineWidth=65;c.stroke()}box(0,0,1920,185,ink);box(0,875,1920,205,ink)}
  if(id==='arrival'&&p.who==='pr')man('pr',500,828,2.72,1);
  if(is('arrival herd gallop'))horse(960+d*(u-.5)*604,922,3,d,(p.who==='pr'?'bl':p.who)||(pr?'bl':id==='herd'?'general':'ney'),.3,!is('arrival herd'));break}
 case 'save':case 'ride':case 'fall':{
  troops('soldier',1,15,642,1.15,2020,-50,223,'run');const a=ease((u-.19)*2.08);
  if(id==='fall'){
   horse(818+1165*u,809,2.61,1,null);man('ney',914+197*q,676+227*a,2.47,1,'cheer','panic',-1.47*a);
   at(1877-1743*u,814,1,-t*4,()=>{oval(0,0,130,130,ink);oval(0,0,112,112,'#955836');for(let i=0;i<6;i++)line(0,0,110*sin(i*PI/3),110*cos(i*PI/3),ink,14)});break
  }
  const x=id==='save'?947+317*a:680+638*u;
  if(id==='save'&&a<1){man('ney',x-278+150*a,886-163*a,2.59,1,'cheer','panic',-.94*(1-a));line(x-269+143*a,721-176*a,x,548,ink,23)}
  horse(x,898,2.77,1,'general',.45,id==='ride',id==='ride'||a===1?1:0);break}
 case 'lane':case 'duel':case 'bell':{
  if(p.yard){building(925,593,1.18);for(let d of [-1,1])troops(d===1?'soldier':'brit',d,5,724,1.43,804,d===1?-64:1170,181,'run');foreground(true);break}
  for(let i=0;i<5;i++){drawSmoke(c,i*476,237-55*sin(i+t),201,.65,'67,59,66');drawFlame(c,144+i*396,522,2.3,t,i)}
  building(338,668,1.05);building(1574,645,1.1);
  const f=id==='bell'?ease((u-.37)*2):0;
  at(967,673,1,-f*.91,()=>building(0,0,.9,true));
  if(id==='bell')burst(927,655,1.69,u-.34);
  else{
   if(id==='duel')masonry();
   for(let d of [-1,1])troops(d===1?'soldier':'pr',d,5,727,1.49,796,d===1?-61:1185,155,'run');
   if(id==='lane'){at(966,591,1.6,0,()=>{line(0,0,0,-238,ink,7);box(0,-231,132,79,u<.5?blue:'#262232');if(u<.5){box(44,-231,44,79,'white');box(88,-231,44,79,red)}else txt('✚',66,-190,56,'white')})}
   if(id==='duel')foreground(false);
   else {
    const advance=p.label ? q : 1-q;
    for(const d of [1,-1]){
     const x=820+advance*285-d*(154+34*cos(4*PI*u));
     man(d>0?'soldier':'pr',x,874,2.28,d,'march','angry',.03*d,d*.21,{angle:-.59+.31*sin(4*PI*u)});
    }
   }
  }
  break}
 case 'blast':case 'roll':
  if(id==='blast'){if(u<.58)solo('general');burst(968,873,2.51,(u-.24)*1.76);if(u>.58)bucket(962+535*(u-.58),734-275*sin((u-.58)*7),1.18,u*20)}
  else{drawSmoke(c,1372,547,425,.83,'79,73,75');man('you',557,867,3.77,1,'idle','panic');bucket(1534-664*(1-(1-u)**3),799-120*Math.abs(sin(10*u))*(1-u),1.73,-10*(1-u)**3+1.3)}break;
 case 'wagon':drawWagon(c,{x:1607-u*1130,y:799,dir:-1,scale:2,phase:t,cover:paper,cargo:'none'});man('soldier',1572-u*1130,863,1.95,-1,'march','sad');break;
 case 'spare':solo('general');bucket(1161,742-q*258,1.89,.22*sin(t));break;
 case 'pony':man('general',708,845,3.8,1,'cheer','delight');horse(1720-506*q,875,1.3,-1,null,.34,false);break;
 case 'table':case 'terms':
  man('well',531,755,3.1,1,'idle',who==='well'?face:'calm');man('bl',965,743,3.2,1,'idle',who==='bl'?face:'angry');man('you',1434,798,3.41,-1,'idle',who==='you'?face:'calm');
  box(316,661,1313,155,'#593825');box(317,661,1312,24,'#ab6842');for(let x of [372,1506])box(x,804,54,142,'#482e20');
  for(let i=0;i<(id==='terms'?16:2);i++)box(1007+i%3*7,646-i*8,282,7,paper);if(p.signed)tag('SIGNED',943,729,344,'#217459');break;
 case 'ninety':case 'hundred':{
  const win=id==='hundred';document(win?'100    /    SEVERANCE':'99',win?['Seaside villa','Lifetime pension','Unlimited leave','NO MONDAY MEETINGS']:[]);
  box(397,185,1116*(1-q),654,'#d9c497');break}
 case 'marks':document('ANNUAL REVIEW',['Logistics    A+','People    A+','Waterloo    F','Severance    S+','Rabbits    ?']);break;
 case 'villa':case 'bun':case 'swarm':case 'basket':case 'grade':
  building(336,754,1.17);man('you',845,838,3.17,1,id==='swarm'?'run':'idle',id==='villa'?'smug':'panic');
  if(id==='villa'){man('chancellor',1328,788,2.36,-1);line(81,425,669,432,ink,7);for(let i=0;i<5;i++)box(124+i*112,423,69,104,i%2?'#faf8e0':blue)}
  if(id==='basket'){man('general',1356,851,3.04,-1,'cheer','delight');for(let i=0;i<4;i++){poly('#f58c21',1166+i*51,645,1123+i*51,513,1173+i*51,513);box(1141+i*51,482,11,36,'#30894f')}box(1092,593,293,132,'#9f572d',32)}
  if(is('swarm grade'))for(let i=0;i<47;i++)rabbit(c,(rand(i)*2130+2420-u*910)%2140,732+i*5,1.37+i*.029,-1,t*2+i*.4,true,i%3?'#fffaf1':'#ab7852');
  if(id==='bun')for(let i=0;i<(p.two?2:1);i++)rabbit(c,1576+i*260-u*471,847,3.12,-1,t*1.48+i*.41,false,'white');
  if(id==='grade')at(948,432,.78+.38*q,-.12,()=>{card(-514,-142,1028,284,red);txt('RABBITS    F−',0,0,138,'white')});break;
 case 'office':case 'book':
  box(0,0,1920,1080,'#24334b');box(101,108,614,425,'#456480');oval(462,218,73,73,gold);box(0,763,1920,340,'#5c4038');man('clerk',761,858,3.6,1,'idle',face);man('boss',1347,834,3.74,-1,'pointup','smug');
  box(311,639,363,235,'#171c28',14);oval(494,735,32,32,'#a4bdd3');
  if(id==='book')at(977,1011-464*q,1,-.13,()=>{card(-371,-259,742,518,'#6c2028');txt('JULIUS CAESAR',0,-47,72,gold);txt('44 BC',0,87,88,paper)});break;
 }
 if(is('storm wait count roll retreat blast thunder')||snow)for(let i=0;i<119;i++){const x=(rand(i)*2115+2000-t*89)%2080,y=(rand(i*7)*1180+t*(snow?63:674))%1100;if(snow)oval(x,y,4,4,'#fff');else line(x,y,x-6,y+39,'#fff6',3)}
 c.restore();
 if(p.label)tag(p.label,960,id==='clock'?871:151,Math.min(1500,Math.max(445,p.label.length*30+68)));
}
export const roles75={you:['Napoleon','you'],general:['Murat','general'],chancellor:['Daru','chancellor'],rebel:['Ney','ney'],envoy:['Wellington','well'],citizen:['Blücher','bl'],soldier:['Sĩ quan / vai phụ','soldier']};
export function portrait75(c,k,face){frame(c,'tent',0,{portrait:roles75[k][1],face},{u:0})}
export default {name:'Waterloo V7.5',scenes:Object.entries(shots).map(([id,title])=>({
 id:'w75_'+id,name_vi:'Waterloo · '+title,params:{},dur:3.5,doc:title+' • who, other, face, pose, label, lines, late',render:(c,t,p,i)=>frame(c,id,t,p,i)
}))};
