import {ROAD_SCENE,roadArtTime} from '../../core/native-road.mjs';
import {renderCinematicRoad} from './road-cinematic.mjs';
import {tools,ink,smooth,clamp} from './tools.mjs';
const paper='#fff1cd', asphalt='#34364d', rim='#b7c7d3';
const tones={coral_coupe:['#dd535a','#fb777a'],cream_cab:['#eab64f','#fad67e'],teal_van:['#47a496','#87caba']};
const faces={coast_hero:['#ecc19b','#342a49','#37a89d'],cab_driver:['#b57b52','#433047','#ce9d56'],market_guest:['#f0c59c','#72463c','#957fc0']};
const shape=(g,c,...pts)=>g.path(c,ink,3,...pts);
const mix=(a,b,p)=>a+(b-a)*p, lift=x=>Math.sin(Math.PI*clamp(x));
const act=(u,from,to)=>smooth((u-from)/(to-from));
function backdrop(g,area,t=0){
 const {rect,oval,poly,line}=g, coast=area==='neon_coast';
 rect(0,0,540,760,g.grad(0,520,coast?'#2e3261':'#335979',coast?'#a0668b':'#7089a4','#ffc485'));
 oval(396,179,58,58,'#ffd289');
 for(let i=0;i<17;i++){
  const x=17+i*35-(t*20%35),h=58+(i*53%125);
  rect(x,373-h,30,h,i%2?'#766587':'#665981',2);
  for(let j=1;j<h/18-1;j+=2)rect(x+8,377-h+j*14,5,5,'#c2a086');
 }
 rect(0,374,540,54,'#7d83a3');rect(0,392,540,35,'#7b7e9a');
 for(let i=0;i<8;i++)line('#c3a5b5',1,10+i*71,398+(i%3)*10,34+i*71,398+(i%3)*10);
 for(const [x,d,y] of [[44,-1,402],[493,1,407]]){
  line('#3f415f',8,x,y,x+d*13,y-111);
  for(let i=-2;i<=2;i++)poly('#49536e',x+d*13,y-112,x+i*22,y-129+8*Math.abs(i),x+i*33,y-112+Math.abs(i)*10,x+i*13,y-116);
 }
}
function road(g,shift=0){
 g.rect(0,416,540,330,g.grad(416,330,'#57536b',asphalt));
 g.rect(0,420,540,76,'#a6a3a5');g.rect(0,492,540,7,'#e0c7ad');
 g.rect(0,678,540,3,'#a38d87');g.rect(0,718,540,22,'#54475b');
 for(let i=-2;i<8;i++)g.rect(i*103+shift%103,629,57,4,'#d3b18f',2);
}
function face(g,x,y,k=1,model='coast_hero',opts={}){
 const [skin,hair,shirt]=faces[model], {oval,path,line,at,rect}=g;
 at(x,y,k,opts.roll??0,()=>{
  shape(g,shirt,-28,61,-23,23,-8,16,19,17,30,34,34,61);
  oval(0,-1,25,30,skin,ink,3);
  path(hair,ink,3,-24,-6,-28,-19,-18,-31,-5,-35,16,-32,27,-19,24,-6,16,-14,6,-20,-13,-13,-18,-6);
  if(opts.sleep)line(ink,2,-13,1,-8,3,-3,1,1,1,8,3,14,1);
  else{
   const dx=opts.look??1;oval(-8+dx,1,3,4,ink);oval(10+dx,1,3,4,ink);
   if(model==='cab_driver'){for(const p of [-8,10])oval(p,1,8,7,null,ink,2);line(ink,2,0,1,2,1);}
  }
  if(opts.panic)oval(2,14,6,5,'#6d4656',ink,1.5);
  else line('#744955',2,-4,14,1,16,8,14);
  if(model==='coast_hero'){rect(-14,23,4,20,'#aee2d2',1);line('#dcebc6',2,2,23,16,23);}
 });
}
function person(g,x,y,k,model,opt={}){
 const {at,line,oval}=g,[skin,,shirt]=faces[model];
 const stride=(opt.walk??0), up=opt.arm??0, turn=opt.dir??1;
 at(x,y,k,0,()=>{
  oval(0,2,38,6,'#2c23384c');
  line(ink,12,-9,-37,-13+stride*.45,-18,-16+stride,0,-8+stride,1);
  line(ink,12,10,-37,12-stride*.42,-16,16-stride,0,24-stride,1);
  line('#edddd0',3,-18+stride,0,-9+stride,0);line('#edddd0',3,16-stride,0,25-stride,0);
  face(g,0,-86,.95,model,{look:opt.look,panic:opt.panic});
  line(ink,9,-19,-61,-27-stride*.2,-46,-30-stride*.2,-31);
  line(shirt,6,-19,-61,-27-stride*.2,-46,-30-stride*.2,-31);
  const [xx,yy]=opt.reach??[20+up*20,-40-up*45];
  line(ink,10,15,-62,14+(xx-14)*.47,-54+(yy+54)*.48,xx,yy);
  line(shirt,7,15,-62,14+(xx-14)*.47,-54+(yy+54)*.48,xx,yy);
  oval(xx,yy,5.3,5.3,skin,ink,2);
  if(opt.empty){
   shape(g,paper,-17,-37,-4,-40,-8,-17,-25,-22,-28,-31);
   shape(g,paper,7,-39,21,-39,27,-25,14,-15,10,-26);
  }
 },turn);
}
function car(g,x,y,k,model,opts={}){
 const [base,lit]=tones[model],van=model==='teal_van',cab=model==='cream_cab';
 const {at,oval,line,rect,poly,c,txt}=g;
 at(x,y,k,0,()=>{
  oval(0,4,108,13,'#28213390');
  for(const px of [-64,64]){
   oval(px,0,20,20,'#24263c',ink,2);oval(px,0,10,10,rim,ink,2);
   at(px,0,1,opts.roll??0,()=>line('#788594',2,-7,0,7,0));
  }
  const top=van?-94:-81;
  shape(g,base,-111,-20,-103,-49,-71,-58,-51,top,37,top,65,-55,99,-43,108,-15,85,-13,76,-25,53,-25,44,-12,-45,-12,-54,-24,-75,-25,-86,-13);
  shape(g,'#223a50',-60,-53,-43,top+8,-9,top+8,-9,-53);
  shape(g,'#263e50',0,-53,0,top+8,32,top+8,52,-53);
  if(opts.front)face(g,17,top+20,.30,opts.front);
  if(opts.rear)face(g,-33,top+19,.30,opts.rear);
  // Glass has a readable sheen while seated limbs stay hidden.
  poly('#90c1c851',-58,-54,-40,top+8,-24,top+8,-43,-54);
  rect(86,-40,16,7,paper,2);rect(-104,-38,15,7,opts.brake?'#ff332d':'#f08774',2);
  if(opts.brake){c.save();c.globalAlpha=.24;oval(-105,-34,22,15,'#ff453f');c.restore()}
  line(ink,2,0,-51,0,-18,-38,-18);
  line('#6d555a',2,-23,-41,-14,-41);
  if(cab){rect(-20,top-19,46,15,paper,3,ink,2);txt('TAXI',3,top-11,9,ink)}
  if(opts.door>0){
   const q=opts.door, tip=-54-47*q;
   shape(g,lit,-5,-61,tip,-53+q*14,tip,-15+q*10,-5,-18);
   line(ink,2,tip+7,-37+q*12,tip+19,-37+q*12);
  }
 },opts.dir??1);
}
function gate(g,angle=0,barX=425,barY=564,span=175){
 const {rect,oval,at,line}=g;
 rect(barX-11,barY-9,26,71,'#5a6581',5,ink,3);rect(barX-16,barY+51,40,11,'#3d435b',3,ink,2);
 oval(barX,barY,11,11,'#788ba9',ink,2);
 at(barX,barY,1,angle,()=>{
  line(ink,20,-span,0,3,0);line('#f0d5aa',15,-span,0,2,0);
  for(let q=-span;q<-15;q+=29)line('#c94c57',10,q,5,q+13,-5);
  oval(-span,0,5,5,'#ffab67');
 });
}
function cabin(g,t,d,opt={}){
 const {rect,oval,path,at,line,poly}=g;
 rect(0,0,540,760,g.grad(0,760,'#2e3d62','#141a32'));
 const wig=opt.lurch??0;
 at(270,388,1,-.035*wig,()=>{
  shape(g,'#45546e',-256,-180,-221,-253,204,-253,255,-158,223,92,-223,92);
  shape(g,'#8a7fa1',-220,-177,-196,-225,181,-225,222,-161,192,21,-183,21);
  oval(85,-177,23,23,'#ffce9b');
  for(let i=0;i<13;i++){const x=-198+i*34-(t*22%34);rect(x,-66-(i*33)%82,22,88,'#696082',2);}
  if(opt.light){
   for(let i=0;i<4;i++){
    g.c.save();g.c.globalAlpha=.16+.14*Math.sin(21*t+i*2)**2;oval(-15+i*16,-84,49+i*12,28+i*11,i%2?'#92d1ff':'#5579fe');g.c.restore();
   }
   rect(-22,-95,28,10,'#dcf4ff',3);rect(13,-95,28,10,'#6191ff',3);
  }
  [(-126),128].forEach(x=>rect(x-47,-6,94,177,'#424055',19,ink,3));
  face(g,-126+wig*20,24+wig*11,1.55,d.lead,{panic:opt.light||wig>.2,look:3,sleep:opt.sleep});
  if(opt.withDriver!==false)face(g,127+wig*21,13+wig*11,1.47,d.npc,{look:-2});
  shape(g,'#25243c',-267,139,-157,88,120,103,267,143,267,350,-267,350);
  if(opt.withDriver!==false){oval(135,113,42,37,null,'#566477',10);line('#545971',7,116,94,153,130);}
  if(opt.withDriver===false){oval(-126,113,43,38,null,'#687087',11);line('#7a7687',6,-154,114,-96,114)}
 });
}
function fareShot(g,d,u,payoff){
 const {rect,txt,line,oval,at}=g;
 rect(0,0,540,760,g.grad(0,760,'#3f4861','#161a2e'));
 rect(57,213,426,144,'#48465c',17,ink,4);rect(79,228,383,91,'#172b36',8,ink,3);
 txt('TAXI METER',270,253,17,'#8db8c3');
 txt('$'+d.fare,270,289,46,'#fbd073');
 if(payoff){
  person(g,266,623,1.47,d.lead,{empty:true,panic:true,arm:.24*lift(u)});
 }else{
  const touch=act(u,.08,.28)*(1-act(u,.49,.68));
  at(165,354-66*touch,1,-.18,()=>{
   rect(0,0,36,156,faces[d.npc][2],11,ink,3);
   oval(18,-3,19,14,faces[d.npc][0],ink,3);
   rect(13,-27,11,31,faces[d.npc][0],5,ink,2);
  });
  person(g,387,615,1.03,d.lead,{empty:u>.7,arm:.21,look:-5});
 }
 line('#59647e',4,58,354,493,354);
}
function mirror(g,d,u,recognition){
 rectBG(g,recognition?'#404e78':'#2b3058');
 const {c,rect,oval,line}=g;
 rect(45,208,450,256,'#131f36',38,ink,5);
 c.save();c.beginPath();c.roundRect(63,226,414,220,29);c.clip();
 rect(63,226,415,210,g.grad(226,210,'#7b779b','#e4ae98'));
 rect(64,341,412,114,'#56566e');line('#c7a982',3,85,395,452,395);
 if(recognition){
  const colors=tones[d.otherVehicle];
  shape(g,colors[0],82,428,82,319,152,248,367,248,468,305,476,438);
  shape(g,'#273d54',122,339,169,269,353,269,440,326,435,342);
  face(g,295,308,.97,d.npc,{panic:true,look:-4});
  g.rect(113,365,338,58,colors[1],5,ink,3);
  g.rect(300,381,30,6,ink,2);
  gate(g,0,454,408,241);
 }else{
  car(g,267,394,1.25,d.otherVehicle,{front:d.npc,door:0,brake:true});
  gate(g,0,390,350,178);
 }
 c.restore();
 line('#a4a4b1',4,103,234,450,234);
 face(g,267,553,.82,d.lead,{panic:true,look:-4,roll:-.1});
}
function rectBG(g,color){g.rect(0,0,540,760,g.grad(0,760,color,'#1a2137'));}
function turn(g,d,u){
 const {at,rect,line,poly,oval}=g;
 rectBG(g,'#514d75');rect(81,138,378,524,'#57586e',20,ink,3);rect(271,438,188,232,'#56596e',21);
 for(let y=143;y<670;y+=66)rect(269,y,5,34,'#e3bb84',2);
 poly('#a9a0a2',72,137,97,137,97,658,72,658);
 const q=act(u,0,.84), th=Math.PI*q, cx=324-95*(1-Math.cos(th)),cy=455-108*Math.sin(th);
 at(cx,cy,1,th,()=>{
  const [base,hi]=tones[d.vehicle];rect(-25,-52,50,104,base,14,ink,4);rect(-17,-30,34,28,'#364e6c',6,ink,2);rect(-17,17,34,17,'#49667c',5);rect(-16,-48,32,8,hi,3);
  oval(-16,-47,4,4,paper);oval(16,-47,4,4,paper);
 });
}
function renderScene(ctx,_seconds,params,info){
 if(!info.nativeSceneFrame?.plan?.road)throw Error(info.nativeSceneFrame?.error||'Thiếu chuỗi cảnh đường phố.');
 const {desc:d,action:a}=info.nativeSceneFrame.plan,u=clamp(info.u), t=u*5;
 const g=tools(ctx);
 ctx.save();
 try{
 if(d.look==='cinematic'){
  if(info.portrait)ctx.scale(1.5,1.5);
  else {ctx.fillStyle='#20233b';ctx.fillRect(0,0,1920,1080);ctx.translate((1920-607.5)/2,0);ctx.scale(.84375,.84375);}
  renderCinematicRoad(ctx,d.layout,roadArtTime(info.nativeSceneFrame.plan,u),d.fare);
  return;
 }
 if(info.portrait)ctx.scale(2,2);
 else{
  ctx.fillStyle='#20233b';ctx.fillRect(0,0,1920,1080);
  const k=1080/760;ctx.translate((1920-540*k)/2,0);ctx.scale(k,k);
 }
 if(a==='wake_at_wheel'){cabin(g,t,d,{sleep:u<.30,withDriver:false,lurch:.22*lift(u)});return;}
 if(a==='see_lights'){cabin(g,t,d,{light:true});return;}
 if(a==='tap_meter_check_pocket'||a==='show_empty_pocket'){fareShot(g,d,u,a==='show_empty_pocket');return;}
 if(a==='spot_driver_in_mirror'||a==='recognize_driver'){mirror(g,d,u,a==='recognize_driver');return;}
 if(a==='turn_back_to_help'){turn(g,d,u);return;}
 backdrop(g,d.area,a==='ride_in_cab'||a==='drive_return_car'?t:0);
 road(g,a==='ride_in_cab'?-60*t:0);
 if(a==='face_barrier'){
  car(g,mix(99,220,act(u,.02,.58)),575,1,d.vehicle,{front:d.lead,roll:9*u,brake:u>.56});gate(g,0,448,546,112);
 }else if(a==='open_car_door'){
  car(g,220,575,1.04,d.vehicle,{front:d.lead,door:act(u,.16,.71)});gate(g,0,448,546,112);
 }else if(a==='step_from_car'){
  const q=act(u,.18,.73);
  car(g,220,575,1.04,d.vehicle,{front:q<.34?d.lead:null,door:1-act(u,.77,1)});
  if(q>.16)person(g,169-47*q,543+30*q,.74+.28*q,d.lead,{arm:.32,walk:13*lift(q)});
  gate(g,0,448,546,112);
 }else if(a==='run_on_sidewalk'){
  car(g,225,594,1,d.vehicle);for(let i=0;i<2;i++)car(g,65-i*139,590,.77,'teal_van');
  gate(g,0,447,560,112);
  person(g,mix(76,490,act(u,.02,.97)),480,1.04,d.lead,{walk:32*Math.sin(43*u)});
 }else if(a==='ride_in_cab'||a==='drive_return_car'){
  car(g,186+115*u,570,1.13,d.vehicle,{front:a==='ride_in_cab'?d.npc:d.lead,rear:a==='ride_in_cab'?d.lead:null,roll:14*u});
 }else if(a==='brake_cab'){
  const q=act(u,.05,.60);
  car(g,mix(153,305,q),580,1.06,d.vehicle,{front:d.npc,rear:d.lead,brake:u>.12,roll:q*7});
  if(u>.15&&u<.78)for(let i=0;i<4;i++)g.oval(71+i*22+q*77,592+i%2*8,17+i*2,9,'#c4b7ac51');
 }else if(a==='lift_barrier_and_free'){
  const raised=act(u,.15,.59),climb=act(u,.55,.97);
  car(g,320,576,1,d.otherVehicle,{front:climb<.25?d.npc:null,door:act(u,.61,.90)});
  const angle=raised*.59, tipX=440-199*Math.cos(angle),tipY=530-199*Math.sin(angle);
  gate(g,angle,440,530,199);
  const hand=act(u,.01,.15),hx=tipX-31,hy=574-27*raised,scale=1.27;
  person(g,hx,hy,scale,d.lead,{reach:[mix(25,(tipX-hx)/scale,hand),mix(-45,(tipY-hy)/scale,hand)]});
  if(climb>.14)person(g,290-23*climb,537+34*climb,.75+.32*climb,d.npc,{arm:.63*(1-climb),walk:19*lift(climb)});
 }else if(a==='give_driver_a_ride'){
  const board=act(u,.16,.57), exit=act(u,.72,1);
  car(g,280+403*exit,584,1.09,d.vehicle,{front:d.lead,rear:board>.65?d.npc:null,door:act(u,0,.14)*(1-act(u,.57,.69)),roll:9*exit});
  if(board<.70)person(g,140+91*board,578-14*board,1.05-.41*board,d.npc,{arm:.35,walk:14*lift(board)});
 }
 }finally{ctx.restore();}
}
export default {name:'Worlds · Road story',scenes:[{id:ROAD_SCENE,name_vi:'Đường phố · hành động và tương tác',dur:5,doc:'Chuỗi JSON cho xe, rào chắn, giá cước và giúp người mắc kẹt. Dùng params.sequence, setup, action, continue.',params:{},render:renderScene}]};
