// The palace auction. Reuse the cast and face rig from our earlier episodes.
import { person, cast, smooth, popEase, hash } from './mongol_common.mjs';
const sets = {
  harbor:'Bến Sừng Vàng', balcony:'Ban công hoàng cung', cell:'Phòng giam Niketas',
  bakery:'Lò bánh của Anna', court:'Phiên xét xử', night:'Bến tàu ban đêm',
  vault:'Kho bạc hoàng gia', pier:'Bục đấu giá', office:'Trở lại bàn làm việc',
  deed:'Cận cảnh văn tự', copies:'Đối chiếu hai bản', payroll:'Bàn kiểm tiền',
  oven:'Bánh và biên lai', key:'Chìa khóa bàn giao', council:'Phòng hội đồng'
};
const names = {king:'YOU',envoy:'ENRICO',olaf:'OLAF',bjorn:'BJORN',general:'THEODOROS',chancellor:'NIKETAS',anna:'ANNA',clerk:'CLERK',boss:'MANAGER',buyer:'BUYER',citizen:'CITIZEN'};
const ink='#30202a', cream='#fff0c9', gold='#ffc452', red='#ad2636', blue='#174b68';
function render(c, t, p, set) {
  const u=t/5, a=smooth(.02,.32,u), b=smooth(.46,.68,u), night=set==='night'||set==='cell';
  const box=(x,y,w,h,col,r=0,l=0)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
    if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke();}
  };
  const oval=(x,y,w,h,col,l=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
    if(l){c.strokeStyle=ink;c.lineWidth=l;c.stroke();}
  };
  const path=(d,col,l=0,stroke=ink)=>{
    const q=new Path2D(d);if(col){c.fillStyle=col;c.fill(q);}
    if(l){c.strokeStyle=stroke;c.lineWidth=l;c.stroke(q);}
  };
  const group=(x,y,s,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();};
  const text=(v,x,y,size,w,col=ink)=>{
    c.fillStyle=col;c.font='900 '+size+'px "DejaVu Sans", Arial, sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y,w);
  };
  const wood=(top)=>{
    box(0,top,1920,1080-top,'#8d4932');
    for(let j=0;j<12;j++){
      box(0,top+j*81,1920,76,j%2?'#ae6040':'#c27749',3,3);
      for(let i=0;i<14;i++) oval(hash(i+21*j)*1920,top+10+hash(i+7*j)*50,8+hash(i)*75,3,'#71392e66');
    }
  };
  function bread(x,y,s){
    group(x,y,s,-.12,()=>{
      oval(0,12,117,47,'#9e4626',7);oval(0,-3,115,46,'#ef9b37',6);
      for(let i=-1;i<=1;i++) path('M'+(i*47-8)+' -39 q-23 40 26 56 q-22 -24 -26 -56',cream);
    });
  }
  function coins(x,y,n,s=1){
    group(x,y,s,0,()=>{for(let i=0;i<n;i++){
      box(-45,-i*15,90,18,'#da781c',6,4);oval(0,-i*15,45,11,gold,4);
      oval(-7,-i*15-2,26,5,'#fff099');
    }});
  }
  function key(x,y,s){
    group(x,y,s,-.34+.09*Math.sin(t*2),()=>{
      path('M-66 -14 H115 V46 H86 V20 H65 V40 H42 V14 H-66Z',gold,7);
      oval(-91,0,56,56,gold,8);oval(-91,0,25,25,ink);box(-28,-10,130,6,cream);
    });
  }
  function mug(x,y,s){
    group(x,y,s,0,()=>{oval(59,0,39,34,cream,7);oval(59,0,23,18,ink);
      box(-60,-48,125,115,cream,20,7);oval(2,-46,62,15,'#66392b',6);text('KPI',0,10,33,90,red);});
  }
  function paper(x,y,w,h,title,line,stamp,rot){
    group(x,y,1,rot,()=>{
      box(-w/2+14,-h/2+20,w,h,'#26172155',12);
      box(-w/2,-h/2,w,h,cream,13,7);
      box(-w/2+20,-h/2+20,w-40,h-40,'#fffae5',4,2);
      text(title,0,-h*.29,Math.min(54,h*.15),w*.86,blue);
      box(-w*.39,-h*.17,w*.78,5,'#dba456');
      text(line,0,-h*.022,Math.min(80,h*.19),w*.89);
      for(let i=0;i<3;i++)box(-w*.39,h*(.15+.064*i),w*(.64-.12*i),6,'#c8ab7c',3);
      if(stamp && b>0)group(0,h*.25,popEase(b),-.09,()=>{
        box(-w*.4,-h*.107,w*.8,h*.214,'#fff1dcee',8);
        c.lineWidth=7;c.strokeStyle=red;c.stroke();
        text(stamp,0,0,Math.min(58,h*.145),w*.74,red);
      });
      oval(w*.4,h*.37,26,26,red,4);oval(w*.4,h*.37,15,15,'#e95548');
    });
  }
  function ship(x,y,s){
    group(x,y+6*Math.sin(t*2+x),s,.025*Math.sin(x+t),()=>{
      path('M-207 -70 Q-168 38 100 10 Q193 -9 225 -88 L150 -46 H-145Z','#82462f',8);
      path('M-160 -30 Q0 20 185 -51',null,8,gold);
      for(let j=-3;j<4;j++)oval(j*39,-24,9,9,ink);
      box(-6,-305,13,260,ink);
      path('M-7 -290 Q-160 -220 -178 -79 Q-6 -134 164 -86Z','#fff3ce',7);
      path('M-34 -253 L-3 -285 L28 -251 V-108 H-34Z',blue);
      path('M0 -302 q49 -30 108 0 l-22 43 Q35 -273 0 -250Z',blue,4);
    });
  }
  function palace(x,y,s){
    group(x,y,s,0,()=>{
      for(const i of [-1,1,0])group(i*161,i?0:-54,i?.75:1,0,()=>{
        box(-98,-158,196,224,'#ffdfa0',4,7);
        path('M-100 -156 Q-106 -260 0 -269 Q106 -260 100 -156Z','#37969a',7);
        path('M-100 -156 H100 M0 -269 V-155 M-51 -155 Q-53 -233 0 -269 M53 -155 Q51 -231 0 -269',null,6);
        for(let k=-1;k<=1;k++)box(58*k-18,-122,36,133,blue,17,6);
        box(-109,16,218,41,'#cf793b',5,7);
        box(-4,-320,8,53,ink);path('M0 -321 l74 13 -74 27Z',red,5);
      });
      box(-259,18,518,60,cream,9,8);
      for(let i=-4;i<5;i++)box(i*58-14,26,28,49,ink,12);
    });
  }
  function cargo(x,y,s){
    group(x,y,s,0,()=>{
      if(p.prop==='silk'){
        for(let i=0;i<4;i++)group(-65+(i%2)*130,-Math.floor(i/2)*95,1,.12,()=>{
          box(-62,-80,126,110,i%2?'#833896':red,25,6);
          box(-15,-80,30,106,gold,5);oval(0,-71,61,23,cream,6);oval(0,-71,30,10,ink);
        });
      }else{
        path('M-90 15 Q-142 -38 -44 -161 L-65 -220 L-15 -205 L25 -225 L69 -213 L39 -161 Q147 -36 88 15 Q52 39 -90 15Z','#ffe8bf',8);
        box(-49,-176,95,20,'#bf733d',8,6);text('FLOUR',0,-44,33,147);
      }
    });
  }
  function city(){
    const g=c.createLinearGradient(0,0,0,650);
    g.addColorStop(0,night?'#15214a':set==='pier'?'#df7261':'#459ec3');
    g.addColorStop(1,night?'#7b7199':'#ffe4a7');box(0,0,1920,1080,g);
    oval(1510,234,109,109,night?'#fff5cc':'#ffefac');
    for(let i=0;i<32;i++){
      if(night) oval(hash(i)*1920,hash(i+99)*400,3,3,cream);
      else oval(hash(i)*2020+u*40-70,hash(i+19)*370,hash(i+3)*120,11,'#fff6da66');
    }
    for(let i=0;i<27;i++){
      const x=i*79-25,h=70+hash(i)*159;
      box(x,540-h,83,h+12,night?'#443e63':'#c98967',2,3);
      if(i%4===1)oval(x+42,540-h,43,43,night?blue:'#428f8b',4);
      box(x+32,567-h,17,36,night?gold:ink,9);
    }
    box(0,536,1920,544,night?'#19466c':'#187d93');
    for(let i=0;i<95;i++)box(hash(i)*1920+19*Math.sin(i+t),545+hash(i+287)*280,hash(i+76)*152,5,'#fff9cf66',4);
    for(let i=0;i<(p.fleet??4);i++)ship(160+i*498+(p.sail?u*430:22*u),599+(i%2)*62,.66+.34*(i%2));
  }
  function actor(id,x,y,s,d,f,focus){
    if(!id)return;
    const style={anna:{role:'citizen',tunicCol:'#17857c',glasses:true},bjorn:{role:'viking',tunicCol:'#39639a',beard:'#693b27'},buyer:{role:'citizen',tunicCol:'#724581'},clerk:cast('notary'),boss:{role:'citizen',tunicCol:blue,glasses:true}};
    const base=style[id]||cast(id);
    if(id==='anna')oval(x,y-s*95,s*32,s*38,'#5a3025',6);
    person(c,base,{x,y,s,dir:d,face:f,weapon:['envoy','clerk'].includes(id)?'scroll':'none',pose:p.walk===id?'run':focus?'hop':'idle',phase:focus?t*.54:t*.27});
    if(id==='anna')group(x,y-s*102,s,0,()=>{
      path('M-28 -6 Q-30 -41 3 -36 Q33 -32 27 -6 Q17 -9 12 -22 Q-7 -10 -28 -6Z','#733a24',2);
      path('M-27 -24 Q-16 -48 14 -39 L29 -24 Q-1 -35 -27 -20Z','#f0c34b',2);
    });
    if(id==='chancellor' && set==='cell')for(let i of [-2,-1,1,2])box(x+151*i-10,0,23,827,'#433749',7,5);
    if(s>2 && names[id]){
      box(x-155,y-30,310,61,focus?gold:ink,28,5);
      text(names[id],x,y+2,34,280,focus?ink:cream);
    }
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  if(['deed','copies','payroll','key','oven'].includes(set)){
    wood(0);
    group(960,493,.94+.075*u,0,()=>{
      if(set==='copies'){
        paper(-422,-30,787,636,p.title,p.line,'',-.065);
        paper(445+(1-a)*900,24,780,640,p.other||p.title,p.second||p.line,p.stamp,.055);
      }else{
        paper(set==='deed'?0:-262,-10+80*(1-a),set==='deed'?1190:1020,695,p.title,p.line,p.stamp,-.04);
        if(set==='payroll')for(let i=0;i<3;i++)coins(415+150*i,212,Math.floor((7+6*i)*a),1.6);
        if(set==='key')key(585,0,2.25);
        if(set==='oven')for(let i=0;i<(p.loaves??3);i++)bread(578,150-i*129-50*a,1.98);
        if(set==='deed') {coins(-772,310,6,1.5);mug(764,-135,1.55);}
      }
    });
  }else if(set==='office'){
    box(0,0,1920,1080,'#7b94a6');
    for(let i=0;i<7;i++){box(i*296,30,269,560,'#1d3356',4,9);for(let j=0;j<8;j++)box(i*296+15+j*32,400-hash(i+j)*210,18,172,'#516688');}
    box(0,430,1920,530,'#97a9b1',8,9);
    for(let j=0;j<3;j++)box(80+j*655,40,455,33,'#fffce5',14);
    wood(732);box(491,683,170,119,ink,10);box(103,164,966,574,ink,38);box(137,200,898,493,'#e1faf3',18);
    text(p.title,583,309,50,790,blue);text(p.line,583,449,68,800);if(b)text(p.stamp,583,578,54,775,red);
    mug(1147,758,1.32);
    actor(p.left==='king'?{role:'citizen',tunicCol:'#ecedf5'}:'boss',1570,829,4,-1,p.face,false);
    if(p.return)box(0,0,1920,1080,'rgba(255,255,255,'+(1-a)+')');
  }else{
    city();
    if(['balcony','court','council','cell','vault','bakery'].includes(set)){
      const wall=set==='cell'?'#53435a':set==='bakery'?'#c27349':set==='vault'?'#6c4552':'#c49473';
      for(let i=0;i<8;i++)for(let j=0;j<11;j++){
        let x=j*207-(i%2)*100;
        if(x>420 && x<1290 && i>1 && !['cell','vault'].includes(set))continue;
        box(x,i*105,207,105,wall,8,4);
      }
      for(const x of [121,1799,615,1305]){
        box(x-58,0,116,832,cream,7,7);box(x+26,0,27,819,'#d5aa79');
        for(let y of [135,730])box(x-95,y,190,73,'#cf893e',12,8);
      }
      if(set==='council'){box(662,0,600,742,'#512d31',10,5);palace(960,645,.8);}
      if(set==='court'||set==='council')for(const x of [245,1430])path('M'+x+' 0h245v495l-123 89 -122 -89Z',set==='court'?red:blue,9,gold);
      if(set==='bakery'){box(735,0,434,322,'#a75b39',3,6);oval(959,564,301,216,'#84332c',20);oval(959,564,250,179,ink);for(let i=0;i<8;i++)oval(795+i*47,590,34,86+23*Math.sin(i+t*6),i%2?gold:'#eb5821');}
    }
    wood(760);
    if(['court','pier'].includes(set))for(let i=0;i<8;i++)actor(i%2?'citizen':'buyer',88+251*i,765,1.33,i<4?1:-1,'curious',false);
    let xl=p.right?373:485,xr=1547;
    if(p.walk===p.left)xl-=320*(1-a);
    if(p.right&&p.walk===p.right)xr+=320*(1-a);
    const z=p.close?5.12:3.88;
    actor(p.left,xl,818,z,1,p.face,p.focus===p.left);
    actor(p.right,xr,818,z,-1,p.reaction,p.focus===p.right);
    const center=p.right?960:1230;
    if(p.prop==='palace')palace(center,711,.98+.1*a);
    if(p.prop==='flour'||p.prop==='silk')cargo(center-191+u*377,748,1.32);
    if(p.prop==='bread'||(set==='bakery'&&!p.prop))for(let i=0;i<(p.loaves??3);i++)bread(center+(i%2)*128-55,805-73*i,1.2);
    if(p.prop==='key')key(center+450*(smooth(.2,.8,u)-.5),670,1.65);
    if(p.prop==='coffee')mug(center,731,1.2);
    if(p.prop==='payment')group(center+350*(u-.5),723-77*Math.sin(Math.PI*u),1.6,0,()=>coins(0,0,6));
    if(p.prop==='coins'||set==='vault')for(let i=0;i<4;i++)coins(center-173+i*118,809,4+i*3,1.33);
    if(p.prop==='paper')paper(center,640,524,348,p.other||'LOT 1',p.second||'',p.stamp,.03);
    if(p.title){
      const y=150-300*(1-smooth(0,.13,u));
      group(center,y,1,.015*Math.sin(t),()=>{
        box(-385,-105,770,211,cream,22,8);box(-367,-88,734,65,blue,12);
        text(p.title,0,-54,38,687,cream);text(p.line,0,42,63,695);
        if(p.stamp&&b>0&&p.prop!=='paper')group(0,151,popEase(b),-.065,()=>{
          box(-300,-58,600,115,red,14,7);text(p.stamp,0,0,54,555,cream);
        });
      });
    }
    if(p.return)box(0,0,1920,1080,'rgba(255,255,255,'+smooth(.74,1,u)+')');
  }
  c.restore();
}
export default {name:'Venice 1204',scenes:Object.entries(sets).map(([set,name_vi])=>({
  id:'venice_'+set,name_vi,dur:5,
  doc:'1204 '+set+'. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition.',
  params:{title:'VENICE',line:'APRIL 1204',stamp:'',left:'king',right:'',face:'curious',reaction:'deadInside',prop:''},
  render:(ctx,t,p)=>render(ctx,t,p,set)
}))};
