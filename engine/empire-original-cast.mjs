// Empire Studio originals. Authored for this project; no third-party images, paths, textures, or faces.
// Four classic IDs stay stable for scripts, poses, dialogue and exported JSON.
const ink='#111622', deep='#0c1120';
const sets={
 king:{skin:'#e7b296',shade:'#b97c63',hair:'#141722',upper:'#293345',shadeCloth:'#1a2433',trim:'#e8dcbe',metal:'#e0bd73',leg:'#222736',shoe:'#141824',type:'director'},
 'king@alt':{skin:'#e7b296',shade:'#b97c63',hair:'#141722',upper:'#344051',shadeCloth:'#202b3b',trim:'#efe5d1',metal:'#79bcca',leg:'#273146',shoe:'#181d28',type:'director'},
 chancellor:{skin:'#aa745b',shade:'#794637',hair:'#cbc0a7',upper:'#1d655f',shadeCloth:'#13433f',trim:'#e0c4a0',metal:'#efa88f',leg:'#23383b',shoe:'#151f2b',type:'advisor'},
 envoy:{skin:'#b97b58',shade:'#8b503a',hair:'#221b27',upper:'#943e43',shadeCloth:'#5a2534',trim:'#f1bd85',metal:'#88c5c3',leg:'#432633',shoe:'#221925',type:'courier'},
 general:{skin:'#936953',shade:'#6b483b',hair:'#242834',upper:'#38476b',shadeCloth:'#243148',trim:'#b9cbe7',metal:'#f0ad66',leg:'#263850',shoe:'#1a243a',type:'captain'}
};
const outline=(d,f,s=ink,w=6)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const oval=(x,y,rx,ry,f,s=ink,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(d,s,w=4)=>outline(d,'none',s,w);
const armPos={
 stand:[[-48,60,-44,114],[45,56,43,108]],
 cool:[[-47,65,-26,96],[49,60,35,99]], tired:[[-48,64,-53,119],[45,60,47,122]],
 hands_hips:[[-69,51,-43,72],[63,51,38,73]],
 hip:[[-69,51,-43,72],[63,51,38,73]],
 hold_out:[[-52,47,-56,78],[74,53,113,45]],
 point_out:[[-57,61,-44,100],[83,34,128,14]],
 finger_up:[[-45,60,-40,99],[65,62,75,3]],
 salute:[[-49,63,-43,110],[66,40,51,-16]],
 cheer:[[-66,13,-77,-43],[65,15,79,-49]],
 shrug:[[-69,53,-92,13],[68,56,91,18]],
 grip:[[-65,55,-17,62],[65,50,28,63]],
 walk:[[-53,48,-61,86],[51,70,26,109]],
 run:[[-58,48,-68,13],[55,71,16,60]],
 flinch:[[-66,29,-53,-13],[58,26,81,1]],
 sit_chair:[[-48,51,-33,85],[50,51,33,81]],
 sit:[[-48,51,-33,85],[50,51,33,81]]
};
const get=(o,k,fallback)=>Object.hasOwn(o,k)?o[k]:fallback;
const kindOf=key=>get(sets,key,null);
export function originalSpec(key,data){
 // Recognize exact built-in IDs in the classic template even when opened from an older saved JSON.
 // Explicit repurposed roles outside the four classic roles keep their own wardrobe.
 const roles={king:['king','emperor','crown'],chancellor:['minister','hanRobe','fez'],envoy:['envoy','mongol','ushanka'],general:['general','knight',null]};
 const role=get(roles,key,null);
 return role&&data?.role===role[0]&&data.outfit===role[1]&&(data.hat??null)===role[2]?key:null;
}
export function originalSVG(key, input={}, palette=null){
 const base=kindOf(key);if(!base)return null;
 const v=palette?{...base,...palette}:base;
 const {skin,shade,hair,upper,shadeCloth,trim,metal,leg,shoe,type,cap,glasses,scarf,bandage}=v;
 const face=input.face||'standard',view=input.view||'front',pose=input.pose||'stand',back=view==='back',side=view==='side',angle=side||view==='34';
 const seated=pose==='sit_chair'||pose==='sit';
 const raised=/^(flinch|salute|finger_up|cheer|point_out)$/.test(pose);
 const [left,right]=get(armPos,pose,armPos.stand);
 const dx=angle?13:0, squish=side?.82:angle?.93:1;
 const sy=seated?23:0;
 const up=pose==='run'?-9:0;
 const faceX=angle?10:0;
 const poseLean=pose==='run'?9:pose==='flinch'?-7:0;
 const angry=/rage|angry|strain|sus|sideeye/.test(face),happy=/proud|standard|happy|cool|cheer/.test(face),sleep=/sleep|tired|deadInside/.test(face),shock=/terrified|confus|jawdrop|panic/.test(face);
 const forehead=type==='advisor'?'M84 152 Q78 102 108 89 Q126 76 161 85 Q187 93 192 129 L186 144 L171 117 L147 108 L116 123 L97 150Z':
  type==='courier'?'M84 161 Q67 122 91 98 Q109 77 138 81 Q178 79 191 100 Q204 119 192 151 L181 159 L173 121 L154 112 Q129 126 105 129 L96 164Z':
  type==='captain'?'M86 149 L85 123 Q94 91 131 87 Q167 85 189 112 L197 145 L184 151 L174 126 L116 122 L98 151Z':
  'M86 149 Q78 127 86 106 L101 81 L119 87 L151 72 L178 87 Q194 100 191 127 L182 146 L171 112 L160 99 Q136 119 107 115 L103 146Z';
 const width=type==='captain'?63:type==='courier'?47:type==='advisor'?50:54;
 const wrap=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
 function legPart(sign){
  const foot=140+sign*(pose==='run'?64:36), knee=140+sign*(seated?61:pose==='run'?55:29);
  return line('M '+(140+sign*25)+' '+(302+sy)+' L '+knee+' '+(seated?356:385)+' L '+foot+' 464',ink,52)+
   line('M '+(140+sign*25)+' '+(302+sy)+' L '+knee+' '+(seated?356:385)+' L '+foot+' 457',leg,42)+
   line('M '+(knee+4)+' '+(seated?362:389)+' L '+(foot+4)+' 445',type==='courier'?'#8c4748':'#667388',3)+
   outline('M '+(foot-23)+' 449q18-7 35 1l20 15q4 13-14 15h-37q-11-3-8-17z',shoe,ink,5)+
   line('M '+(foot-21)+' 475h46','#798092',4);
 }
 function arm(side,posePoints){
  const [ex,ey,hx,hy]=posePoints;
  const X=140,Y=219;
  const d='M '+(X+side*(width-8))+' '+Y+' Q '+(X+ex)+' '+(Y+ey)+' '+(X+hx)+' '+(Y+hy);
  const sleeve=line(d,ink,type==='captain'?40:34)+line(d,upper,type==='captain'?30:25);
  const hand=oval(X+hx,Y+hy,13,15,skin,ink,5);
  return sleeve+hand+(raised&&side===1&&pose==='point_out'?line('M '+(X+hx)+' '+(Y+hy)+' l21-10',skin,6):'');
 }
 const bottom=type==='advisor'?352:type==='courier'?324:318;
 const outer=outline('M '+(140-width)+' 213 Q111 198 128 201H158 Q171 201 '+(140+width)+' 217L '+(140+width-3)+' '+bottom+' Q141 '+(bottom+16)+' '+(140-width+4)+' '+bottom+' Z',upper);
 const panel=outline('M141 215L '+(140+width-8)+' 218l2 '+(bottom-222)+'Q165 '+(bottom+8)+' 139 '+(bottom-1)+'Z',shadeCloth,'none');
 let bodyDetail='';
 if(back){bodyDetail=line('M 139 221 L 139 '+(bottom-9),'#8593ae',4)+line('M100 239Q140 253 182 240',trim,5);}
 else if(type==='director'){
  bodyDetail=outline('M125 198L142 199L158 199L151 295l-29 2Z','#e7dfd4',ink,4)
   +outline('M116 208L131 197L145 251L109 224Z',trim,ink,4)
   +outline('M154 198L169 209L170 230L145 252Z',trim,ink,4)
   +line('M108 260L125 255M160 254L173 257M102 288L124 281M159 281L184 292','#778ca3',4);
 }else if(type==='advisor'){
  bodyDetail=outline('M113 209L127 201L177 280L170 297L123 249Z',trim,ink,4)
   +line('M102 298L173 299M101 309L177 310',trim,4)+oval(154,278,8,11,metal);
 }else if(type==='courier'){
  bodyDetail=outline('M113 203Q150 198 170 206L174 238L128 237L106 221Z',trim)
   +outline('M166 226L184 225L193 291L175 286Z','#c48164')
   +line('M115 252L170 282',metal,5)+outline('M146 277L183 285L186 310L152 305Z','#412836',ink,4);
 }else{
  bodyDetail=outline('M92 216L108 207L119 220L113 243L94 244Z',metal)
   +outline('M172 214L190 207L209 221L207 245L180 244Z',metal)
   +line('M116 245L171 245M118 257L170 257M120 269L167 269',trim,4)+outline('M112 282L179 281L178 299L113 298Z','#252b3f')
   +outline('M135 282L150 282L157 293L146 306L133 297Z',metal,ink,3);
 }
 const headShape=outline('M 89 119 Q95 93 130 87 Q165 82 185 108 Q201 131 188 162 Q185 182 161 198 Q141 209 116 198 Q89 187 86 159 Q83 138 89 119 Z',back?hair:skin);
 const ears=oval(89,150,11,15,back?hair:shade)+oval(189,149,10,15,back?hair:skin);
 let faceDetails='';
 if(!back){
  const eyeb=y=>sleep?line('M0 '+y+'q6 3 13 0',ink,3):oval(6,y,shock?6:4,shock?7:5,deep,'none',0);
  faceDetails=wrap(112+faceX,0,eyeb(151))+(!side?wrap(151+faceX,0,eyeb(151)):'')
   +line(angry?'M111 140L125 145M154 144L170 138':'M110 142q7-5 16 0M151 142q8-5 17 0',hair,5)
   +line('M141 151l-5 17 8 2',shade,4)
   +(shock?oval(145,183,9,8,'#4f2c31'):line(happy?'M131 181q12 9 25-1':'M132 183q12-4 22-1','#4f2c31',4))
   +(type==='director'&&glasses!==false?outline('M103 144h29l-3 20h-21Zm40 0h30l-3 20h-24Z','none',ink,5)+line('M133 151h11M100 149h6M173 149h12',ink,4):'')
   +(type==='advisor'?outline('M112 173Q121 188 140 188Q158 187 170 176L164 194Q141 219 118 196Z','#b5a995',ink,4)+line('M132 182q11 2 18-1',shade,3):'');
 }
 const neck=outline('M128 185h26l1 24q-8 8-25 3Z',back?hair:shade);
 if(!back&&bandage)faceDetails+=outline('M96 162l16-3 3 8-16 4Z','#ddae85',shade,2);
 if(scarf&&!back)bodyDetail+=outline('M122 211q17 0 34-6l9 11-12 4 11 19-17-8-9-13-17 3Z',scarf,ink,3);
 const headGear=cap==='bicorne'?outline('M87 111L72 77Q111 101 134 61Q146 80 159 84L205 66L194 104Q135 102 87 111Z',shadeCloth,ink,5)+line('M84 95Q133 105 194 90',metal,5):
  cap==='cap'?outline('M91 109Q98 77 140 78Q177 79 188 105L205 107Q178 120 91 109Z',upper,ink,5)+line('M98 104Q150 109 195 106',metal,4):
  cap==='scarf'?outline('M88 117Q92 77 139 76Q168 78 188 104L180 112L98 115Z',trim,ink,4):
  cap==='fur'?outline('M89 112Q89 79 113 77H161Q186 79 192 110L181 113Q140 99 89 112Z',shadeCloth,ink,6)+line('M93 103Q143 95 187 106',trim,7):'';
 const head='<g transform="translate('+faceX+' 0)">'+ears+headShape+outline(forehead,hair)+faceDetails+headGear+'</g>';
 const torso=legPart(-1)+legPart(1)+wrap(0,sy,arm(-1,left)+neck+outer+panel+bodyDetail+arm(1,right));
 const body='<g transform="translate(0 480) scale(1 .79) translate(0 -480)">'+torso+'</g>'
  +'<g transform="translate(140 '+(254+sy*.79)+') scale(1.27 1.24) translate(-140 -196)">'+head+'</g>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1500" viewBox="0 0 800 1500"><g transform="translate(400 0) scale('+(input.dir===-1?-1:1)+' 1)"><g transform="scale('+squish+' 1) translate(-420 '+up+') scale(3)"><g transform="translate('+dx+' 0) rotate('+poseLean+' 140 365)">'+body+'</g></g></g></svg>';
}
