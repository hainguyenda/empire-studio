// Optional vector set pieces. Draw after the location base, before character
// blocking so scenery never masks hands, faces, or props. No assets or state.
export const STORY_DRESSINGS = Object.freeze([
  'quay_low','quay_rising','quay_high','quay_rail','quay_rail_high',
  'street_flood','flood_bike','high_steps','back_steps','water_mark',
  'laundromat','tenement','delivery_slot','newspaper_stand',
]);

export function drawStoryDressing(g, kind, p, t, u) {
  const style = p?.dressing;
  if (!style || !STORY_DRESSINGS.includes(style)) return;
  const {rect,line,oval,poly,txt,at} = g;
  const q = Math.max(0, Math.min(1, Number(u) || 0)), tm = Number(t) || 0;
  const ink='#161d32', paint='#756a87', rail='#d8bac6', brick='#443044', pale='#ffe4ba', lime='#ccf3c7';
  const wave = x => Math.sin(x);
  const strokeWater = (x,y,w,h,deep=false) => {
    poly(deep?'#175b7d':'#204e70',x,y,x+w,y-6,x+w,y+h,x,y+h);
    for(let i=0;i<8;i++) {
      const yy=y+6+i*h/8, xx=x+19+((i*127+tm*(deep?16:7))%(w*.61));
      line(i%2?'#b7fafa':'#71deda',i%3===0?2.1:1,xx,yy,xx+w*.13,yy-1+wave(tm+i));
    }
  };
  const bike = (x,y,s,r) => at(x,y,s,r,()=>{
    oval(-29,-12,18,18,ink,pale,2.5);oval(33,-12,18,18,ink,pale,2.5);
    for (const cx of [-29,33]) line(paint,1,cx-13,-12,cx+13,-12,cx,-26,cx,-1);
    line('#f5a24f',4,-29,-12,-11,-31,9,-12,-29,-12);
    line('#ffb66f',3,-11,-31,23,-32,9,-12,23,-32,33,-12);
    line(pale,2,-17,-35,-5,-35,-11,-32);
    line(pale,2,23,-32,22,-39,30,-40);
  });
  if(style.startsWith('quay_')){
    // Walkway, three stone steps, ferry, and water at distinct heights.
    poly('#625978',595,332,919,321,960,378,565,390);
    for(let i=0;i<3;i++){
      const y=374+i*13;
      poly(i%2?'#8a718c':'#a790ab',588-i*10,y,960,y-8,960,y+5,580-i*10,y+10);
      line(ink,2,588-i*10,y+10,960,y+5);
    }
    const high=style.endsWith('high'), rising=style==='quay_rising';
    const waterY=high?375:rising?409-15*q:426;
    if(!style.includes('rail')){
      strokeWater(551,waterY,409,540-waterY,high);
      const fx=752+(style==='quay_low'?87*q:13*wave(tm*.5));
      at(fx,waterY+2+wave(tm*.7)*1.5,.87,0,()=>{
        poly('#fae1b6',-74,0,74,0,59,18,-61,18);
        rect(-57,-11,109,15,'#fff1d7',2,ink,2);
        rect(-38,-37,68,24,'#819eba',3,ink,2);rect(-24,-33,14,9,'#403861',1);rect(-2,-33,14,9,'#403861',1);
        rect(39,-21,10,12,'#e66771',1);line('#e66771',3,-63,5,62,5);
      });
    } else {
      for(let x=636;x<958;x+=72)line(ink,7,x,333,x,407-(x-636)*.036);
      line(ink,7,620,348,958,333);line(rail,2,620,346,958,330);
      bike(745,392,.92,0);
      strokeWater(551,waterY,409,540-waterY,high);
    }
    return;
  }
  if(style==='street_flood'||style==='flood_bike'){
    strokeWater(413,420-12*q,547,120+12*q,true);
    if(style==='flood_bike')bike(645+234*q,461-10*wave(tm*2),1.0,.4+.35*wave(tm*1.5));
    return;
  }
  if(style==='high_steps'||style==='back_steps'){
    const x=style==='back_steps'?666:596, y=style==='back_steps'?445:448;
    poly('#443855',x-18,y,x+233,y,x+233,y-163,x+133,y-163);
    for(let i=0;i<9;i++){
      const x0=x+i*17,y0=y-i*16;
      rect(x0,y0-14,222-i*17,14,i%2?'#a28894':'#b4979e');
      line(ink,2,x0,y0,x+222,y0);
      if(i%2===0)line(ink,4,x0+11,y0-8,x0+11,y0-55);
    }
    line(ink,9,x+5,y-45,x+159,y-192);line(rail,2,x+5,y-48,x+159,y-195);
    if(style==='back_steps') {
      rect(x+149,y-253,68,64,brick,4,ink,3);
      for(let row=0;row<2;row++) for(let col=0;col<2;col++) rect(x+157+col*26,y-245+row*25,21,21,'#4f6881',1);
    }
    return;
  }
  if(style==='water_mark'){
    rect(632,184,238,192,brick,4,ink,3);
    for(let j=0;j<8;j++){
      line('#39263b',2,635,208+j*22,866,208+j*22);
      for(let x=657+(j%2)*37;x<855;x+=67)line('#39263b',1,x,186+j*22,x,208+j*22);
    }
    line('#160e20',7,636,263,688,265,754,262,814,266,868,263);
    line('#bd7650',3,636,262,688,264,754,261,814,265,868,262);
    rect(777,218,84,24,'#352542',3,pale,1);txt('HIGH WATER',819,230,10,pale,81);
    return;
  }
  if(style==='delivery_slot'){
    rect(651,164,171,218,brick,4,ink,4);
    rect(669,201,135,120,'#527075',3,ink,3);
    rect(680,230,113,32,'#af9594',3,pale,2);
    rect(692,238,92,12,ink,2);
    txt('DELIVERY SLOT',737,285,13,pale,118);
    return;
  }
  if(style==='laundromat'||style==='tenement'){
    const laundry=style==='laundromat';
    rect(642,169,253,225,brick,4,ink,4);
    rect(658,192,222,39,laundry?'#3e565f':'#5c4158',3,rail,2);
    if(laundry)txt('LAUNDROMAT',769,212,19,lime,204);
    for(let i=0;i<2;i++){
      const x=666+i*69;
      rect(x,250,56,82,ink,2,'#a884a4',1);
      if(laundry) {
        rect(x+5,263,46,46,'#697f93',3,ink,2);
        oval(x+28,287,15,15,'#292b45','#ded9e7',2);
      }else{rect(x+4,254,48,74,'#755f75',2);line(ink,3,x+28,253,x+28,328);}
    }
    rect(807,239,65,155,'#715162',3,ink,3);rect(816,252,46,67,'#32263c',2);
    oval(820,344,4,4,pale);
    return;
  }
  if(style==='newspaper_stand'){
    rect(657,254,114,135,'#496976',3,ink,4);
    rect(669,270,90,33,'#dfd2b6',2,ink,2);txt('NEWS',714,287,21,ink,79);
    for(let i=0;i<3;i++)rect(664+i*33,317,24,37,'#ece4c9',1,ink,2);
  }
}
