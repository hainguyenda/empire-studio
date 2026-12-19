import {sin,cos,abs,PI,smooth,clamp,ink,white,sun} from './tools.mjs';
export function item(g,id,x,y,r=0,s=1,propLabel){
 const {rect,oval,at,poly,path,line,txt}=g;
 at(x,y,s,r,()=>{
 switch(id){
 case 'pizza':case 'parcel':{
 const pizza=id==='pizza';
 rect(-53,-21,106,21,pizza?'#d6433c':'#b47942',3,ink,3);
 path('#fff1ca',ink,3,-53,-20,-42,-33,41,-33,53,-20);
 if(pizza){for(let i=-42;i<47;i+=14)rect(i,-17,7,5,white);txt('PIZZA',0,-7,9,white);oval(0,-26,22,4,'#ed6743')}
 else rect(-7,-31,14,30,'#ffe694');break}
 case 'slice':path(sun,ink,3,-25,-28,26,-32,7,2);line('#b06437',7,-24,-30,25,-34);oval(1,-20,6,5,'#bb303b');break;
 case 'coin':oval(0,-16,16,16,sun,ink,3);oval(0,-16,12,12,null,'#c17c30',2);txt('$',0,-15,17,ink);break;
 case 'note':rect(-23,-60,46,60,'#fffbdd',3,ink);txt(propLabel?'':'TO',0,-50,8,ink);txt(propLabel||'ROME',0,-34,propLabel?7:13,ink,40);for(let i=0;i<3;i++)line('#b09b85',2,-15,-23+i*6,13,-23+i*6);break;
 case 'bottle':rect(-6,-52,12,22,'#66ccd4',2,ink);rect(-11,-40,22,40,'#30aaba',7,ink);rect(-11,-26,22,14,white);break;
 case 'bread':rect(-34,-20,68,20,'#ed9a46',10,ink);for(let i=-21;i<22;i+=14)line('#ffe38c',4,i,-16,i+6,-9);break
 }
 });
}
// One skeleton and silhouette for all outfits. Feet at y=0, wrist is also the prop pivot.
export function actor(g,p,t,u,x,y,z,d=1,role='hero'){
 const {at,rect,oval,path,poly,line,txt,star}=g;
 const a=p.action||'idle',is=names=>names.split(' ').includes(a),v=smooth((u-.14)/.66),pulse=sin(PI*v),w=sin(t*5),hop=abs(sin(t*7)),hero=role==='hero',dead=role==='zombie',guard=role==='guard';
 const suit=hero||role==='civilian'?p.outfit:guard?'rome':dead?'ruins':'office',shirt={coast:'#19b7c2',rome:'#fff2c8',ruins:'#597350',office:white}[suit]||white;
 const f=({laugh:'happy',cry:'sad',sleep:'sleep',gasp:'panic',stare:'blank'})[a]||p.face||'calm';
 const moving=is('run sprint walk march carry limp sneak crawl back leap'),fast=is('run sprint leap'),ph=t*(fast?12:a==='sneak'?4:7)*(a==='back'?-1:1);
 let h=0,tilt=0,head=0,dx=0,eyes=0,arm=[20,-52],far=[-25,-52],prop=p.prop,rot=0,scale=1;
 const stride=moving?sin(ph)*(fast?29:a==='march'?25:a==='sneak'?11:18):0;
 if(moving){h=-abs(cos(ph))*(fast?6:3);tilt=fast?.19:.05;arm=[19-stride,-46-abs(stride)];far=[-19+stride,-46-abs(stride)]}
 else h=1.4*w;
 switch(a){
 case 'sprint':tilt=.34;break;
 case 'limp':tilt=.14*sin(ph);h+=6*sin(ph);break;
 case 'sneak':h+=10;tilt=.2;arm=[41,-75];break;
 case 'jump':case 'leap':case 'hop': h-=(a==='hop'?30:a==='jump'?76:104)*4*v*(1-v);tilt+=pulse*.18;arm=[44,-107];far=[-44,-110];break;
 case 'land':h=-135*(1-smooth(u*4))+14*sin(PI*clamp((u-.23)*4));tilt=.15*(1-v);break;
 case 'fall':case 'trip':case 'rise':case 'sleep':case 'wake':{
 const q=a==='rise'||a==='wake'?1-v:a==='sleep'?1:v;tilt=(a==='trip'?1:-1)*1.51*q;h=-36*q*q;arm=[44,-94];far=[-41,-88];break}
 case 'sit':case 'kneel':h=24;arm=[30,-49];break;
 case 'crawl':h=20;tilt=.97;arm=[52,-35];far=[32,-40];break;
 case 'duck':case 'hide':h=(a==='hide'?1:pulse)*29;tilt=.22;arm=[40,-105];break;
 case 'stretch':arm=[35,-124];far=[-35,-124];head=-.12;break;
 case 'shiver':dx=3*sin(t*39);arm=[-16,-68];far=[17,-70];break;
 case 'pant':tilt=.2+.06*sin(t*7);arm=[25,-33];break;
 case 'wave':arm=[44+13*sin(t*12),-116];break;
 case 'point':arm=[68,-81];break;
 case 'salute':arm=[34,-123];break;
 case 'cheer':h-=hop*13;arm=[49,-115];far=[-49,-115];break;
 case 'clap':arm=[26*hop,-71];far=[-26*hop,-71];break;
 case 'dance':tilt=.17*w;h-=8*hop;arm=[54,-79+28*w];far=[-54,-79-28*w];break;
 case 'bow':tilt=.65*pulse;arm=[-6,-52];break;
 case 'shrug':arm=[48,-87-9*pulse];far=[-48,-87-9*pulse];head=-.09;break;
 case 'look':eyes=sin(t*2.4)*9;head=eyes*.014;break;
 case 'stare':eyes=-5;break;
 case 'cry':head=.12;arm=[24,-105];break;
 case 'laugh':head=-.14;h+=3*sin(t*17);arm=[1,-55];break;
 case 'gasp':h-=17*pulse;head=-.16;arm=[39,-107];far=[-39,-107];break;
 case 'facepalm':head=.18*v;arm=[27-20*v,-43-86*v];break;
 case 'nod':head=.15*sin(t*8);break;
 case 'no':eyes=7*sin(t*11);break;
 case 'pick':h=22*(1-v);tilt=.48*(1-v);arm=[28+27*v,-(h+4+(28+27*v)*sin(tilt))/cos(tilt)*(1-v)-v*78];break;
 case 'give':case 'take':arm=[62+22*(a==='give'?v:1-v),-58];break;
 case 'lift':arm=[56,-60-80*v];break;
 case 'drop':arm=[60,-74];break;
 case 'throw':arm=[-35+114*v,-78-56*pulse];break;
 case 'catch':arm=[69-18*v,-72-11*pulse];break;
 case 'inspect':arm=[71,-74-12*v];head=.14;break;
 case 'eat':case 'drink':arm=[52-30*pulse,-57-21*pulse];rot=-pulse*(a==='drink'?1.8:.37);break;
 case 'push':case 'pull':tilt=(a==='push'?1:-1)*.16;arm=[51+14*w,-83];far=[arm[0],-56];break;
 case 'knock':arm=[50+13*sin(t*13),-95];break;
 case 'carry':arm=[56,-66];break;
 case 'balance':tilt=.15*w;arm=[54,-76];far=[-54,-76];break;
 case 'punch':arm=[36+40*hop,-80];far=[18,-86];break;
 case 'block':arm=[38,-110];far=[20,-91];break;
 case 'dodge':tilt=-.48*pulse;break;
 case 'hit':tilt=-.54*pulse;head=-.19*pulse;break;
 case 'kick':tilt=-.19*pulse;arm=[49,-89];break;
 case 'ride':case 'brake':h=-13+sin(21*t);tilt=a==='brake'?-.14:.1;arm=[55,-70];break;
 case 'warp':scale=1-.95*v;tilt=PI*2*v;h=-160*v+82*scale*(cos(tilt)-1);dx=-82*scale*sin(tilt);arm=[51,-97];far=[-51,-97];break;
 }
 if(is('wave cheer shrug point')&&prop==='pizza')far=[-52,-88-18*sin(t*6)];
 if(dead&&(!prop||prop==='none')&&is('idle limp run')){arm=[54,-77+6*w];far=[37,-89];tilt=.12}
 if(prop&&prop!=='none'&&!is('ride brake give take pick lift drop throw catch inspect eat drink warp'))arm=[70,-54];
 if(prop==='pizza'&&a==='land')arm=[69,-57];
 if(prop==='pizza'&&a==='warp')arm=[70,-56];
 if(prop==='pizza'&&a==='lift')arm=[96,-56-78*v];
 if(p.grip)arm=[p.grip,-58];
 if(p.pose){const q=p.pose;
  if(Number.isFinite(q.h))h=q.h;
  if(Number.isFinite(q.tilt))tilt=q.tilt;
  if(Array.isArray(q.arm)&&q.arm.length===2)arm=q.arm;
  if(Array.isArray(q.far)&&q.far.length===2)far=q.far;
 }
 const seated=is('ride brake sit'),skin=dead?'#b0d68c':p.skin||white;
 at(x+dx,y,z,0,()=>{
 if(!is('ride brake warp'))oval(0,0,41,6,'#22152743');
 at(0,h,scale,tilt,()=>{
 for(let k of [-1,1]){
 let fx=k*(12+stride),fy=-5-Math.max(0,k*cos(ph))*(moving?fast?24:10:0)-Math.max(0,h);
 if(seated){fx=k*6+24;fy=-32}
 if(is('sleep fall trip rise wake'))fy=-7;
 if(moving&&!is('crawl leap'))fy+=(-h-fx*sin(tilt));
 if(a==='kneel'&&k===-1){fx=-29;fy=-28}
 if(a==='kick'&&k===1){fx=15+58*pulse;fy-=52*pulse}
 const knee=a==='kneel'&&k===-1?0:seated?32:fx*.5+10+(moving?7*k*cos(ph):0);
 line(ink,9,8*k,-38,knee,a==='kneel'&&k===-1?-27:(fy-38)/2,fx,fy,fx+8,fy);
 line(suit==='rome'?'#ab5a39':'#ffeecc',2,fx-3,fy+3,fx+10,fy+3)
 }
 const limb=([xx,yy],side)=>{line(ink,8,side*14,-78,(xx+side*14)/2+side*7,(yy-78)/2+7,xx,yy);oval(xx,yy,5,5,skin,ink,2)};
 limb(far,-1);
 if(suit==='rome')path('#bc3830',ink,3,-12,-83,-30,-37,-44-5*w,-24,-7,-28,3,-69);
 if(suit==='ruins')rect(-35,-81,29,45,'#976240',7,ink);
 path(shirt,ink,4,-14,-84,14,-84,22,-39,-21,-39);
 if(suit==='coast'){poly(white,-9,-79,10,-79,7,-42,-6,-42);line('#077a97',3,-18,-48,-8,-48)}
 if(suit==='rome'){line('#bd6734',7,-15,-80,17,-46);line('#6b3a2e',6,-18,-49,19,-49);oval(2,-49,5,5,sun)}
 if(suit==='ruins'){line('#2f373b',6,-10,-78,13,-46);rect(-16,-63,14,12,'#e8b068',2,ink,1.5)}
 if(hero){poly('#ea3d49',-12,-80,-42,-78,-57,-86+7*w,-48,-73,-59,-66+7*w,-18,-70);rect(-19,-86,39,13,'#f33f48',5,ink,2)}
 at(0,-119,1,head,()=>{
 oval(0,0,42,40,skin,ink,4);
 if(hero){
 path('#30233c',ink,3,-41,4,-45,-19,-40,-31,-52,-38,-30,-39,-32,-49,-11,-43,5,-51,27,-42,42,-27,39,-14,23,-25,4,-17,9,-26,-17,-16,-28,-20,-33,1);
 line('#735273',3,-30,-31,-9,-36,3,-34);
 at(-25,16,.9,-.28,()=>{rect(-9,-4,19,8,'#f1b882',2,'#a96745',1);rect(-3,-4,6,8,'#ffe0aa')})
 }else if(guard){
 rect(-23,-69,45,34,'#c72f3d',10,ink);rect(-43,-39,86,27,'#dea64f',12,ink);line(ink,5,-43,-14,44,-14)
 }else if(role==='civilian'){
 const hair=['#2d2546','#5c342b','#92683e'][p.variant%3]||'#2d2546';
 path(hair,ink,3,-41,-3,-40,-27,-29,-38,-4,-42,23,-40,39,-25,41,-5,26,-16,10,-20,-14,-16,-30,-4);
 }else if(dead){line('#608557',3,-22,-29,-15,-19,-24,-14);oval(26,19,4,4,'#84ab64')}
 else{for(let k=-1;k<=1;k++)oval(k*25,-40,21,18,white,ink,3);rect(-34,-38,68,22,white,5,ink)}
 const shut=f==='sleep'||(t%3.1<.087&&f!=='panic');
 for(let k of [-1,1]){
 const ex=5+eyes+16*k;
 if(shut||f==='wink'&&k===1||f==='blank'||f==='happy')line(ink,3,ex-6,1,ex,-(f==='happy'?3:0),ex+6,1);
 else{if(f==='panic'||dead)oval(ex,1,12,13,dead?'#fff090':white,ink,2);oval(ex+1,1,3.5,5,ink)}
 if(f==='mad'||f==='sad')line(ink,4,ex-8,-10+k*(f==='mad'?4:-4),ex+8,-10-k*(f==='mad'?4:-4))
 }
 if(f==='panic'||a==='laugh'){oval(8,21,10,10,ink);oval(9,26,6,3,'#ff7585')}
 else if(p.speaking){oval(8,21,8,2+5*abs(sin(t*17)),ink);}
 else if(dead){rect(-7,15,30,11,ink,3);rect(0,15,6,5,white)}
 else line(ink,3.3,-1,18,9,f==='happy'?25:f==='sad'?13:18,18,18);
 if(a==='cry')line('#60bdee',5,-11,7,-11,24);
 if(f==='panic')oval(-30,-8+4*w,3,7,'#6cd7f4')
 });
 limb(arm,1);
 if(prop&&prop!=='none'&&!is('ride brake')){
 let [px,py]=arm;
 
 if(a==='drop'){py+=74*v*v;rot=.1*sin(PI*v)}
 if(a==='throw'){px+=440*clamp((v-.5)*2);py-=99*sin(clamp((v-.5)*2)*PI)}
 if(a==='catch'){px+=350*(1-v);py-=80*sin(v*PI)}
 at(px,py,1,rot,()=>item(g,prop,0,0,0,prop==='pizza' ? .84 : 1,p.propLabel),d)
 }
 },1)
 if(is('ride brake')){
 for(let k of [-47,54]){oval(k,-18,20,20,ink);oval(k,-18,11,11,white);at(k,-18,1,t*12,()=>line(ink,3,-9,0,9,0))}
 rect(-70,-51,76,28,'#f55745',11,ink);rect(-55,-64,62,12,ink,6);line(ink,14,-16,-26,33,-26,54,-84,45,-84);line('#ef5141',8,-16,-26,34,-26,55,-84);
 oval(58,-85,11,10,sun,ink);line(ink,5,45,-84,47,-106);oval(47,-106,9,6,'#ccefff',ink);
 if(prop&&prop!=='none')at(-51,-66,1,0,()=>item(g,prop,0,0,0,.63,p.propLabel),d)
 }
 },d)
}
