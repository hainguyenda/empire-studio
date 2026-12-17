// Opt-in blocking for an on-screen object decision, a rescue, and a named
// speaker at a counter. Standard actor rigs are drawn by the caller.
import {ink,white,sin} from './tools.mjs';
const m=(a,b,q)=>a+(b-a)*q;

export function drawStoryAction(a) {
 const {g,p,t,u,q,hero,visitor,hand,letter,focus}=a;
 const {rect,line,oval,poly,c,grad}=g;
 switch(p.blocking){
 case 'pocket_and_leave':{
   const pocket=q(.19,.54), depart=q(.55,.96);
   const x=m(545,249,depart), y=441, z=1.23, d=depart>.06?-1:1;
   rect(733,233,148,113,'#282739',13,ink,4);rect(758,270,101,11,'#090f21',3);
   g.txt('DROP SLOT',807,301,16,white,130);
   focus('landmark',807,288,149,114);
   const px=m(x+100,x+9,pocket), py=m(337,356,pocket);
   hero(x,y,z,depart>0?'walk':'idle',
     depart>0?{}:{pose:{h:0,tilt:0,arm:hand(x,y,z,d,px,py+11),far:hand(x,y,z,d,x-14,y-72)}},d);
   if(pocket<.98){
     // Clip against the edge of the jacket, so the pocket swallows the
     // dispatch instead of simply teleporting it out of the shot.
     c.save();try{c.beginPath();c.rect(x+11+38*pocket,278,218,117);c.clip();letter(px,py,.64,-.37*pocket);}
     finally{c.restore();}
     focus('contact',px,py,107,86);
   }
   return true;
 }
 case 'pull_from_window':{
   const extension=q(.05,.30), grip=q(.18,.41), pull=q(.41,.78), settle=q(.76,.98);
   // Exterior of an elevated egress window, with an actual recess and sill.
   rect(0,0,960,540,grad(0,540,'#1c2744','#81556c','#3b374f'));
   rect(509,81,451,338,'#634954',5,ink,5);
   for(let i=0;i<10;i++){const y=103+30*i;line('#4e394d',2,514,y,960,y);for(let x=540+(i%2)*31;x<960;x+=95)line('#4e394d',1,x,y,x,y+30);}
   rect(620,171,177,212,'#9c7679',6,ink,4);
   rect(632,183,153,188,'#181b33',4);
   rect(665,202,84,121,'#363554',3);line('#5a4a61',4,707,207,707,319);
   poly('#53435d',318,418,371,460,830,460,830,403,390,403);
   for(let i=0;i<5;i++){const x=314-i*25, y=436+i*16;rect(x,y,126+i*25,15,'#947887',2,ink,2);}
   rect(339,404,486,15,'#bfa298',2,ink,3);
   line('#e1bbb0',4,340,405,817,405);
   rect(615,369,190,16,'#bda0a5',4,ink,3);
   focus('landmark',710,275,183,218);
   const hx=m(398,528,grip)-131*pull, hy=404, hz=1.19;
   const vx=m(697,535,pull)+16*settle, vy=m(402,393,pull)+11*settle;
   const cx=m(644,528,pull)-15*settle, cy=m(303,326,pull);
   const vizHand=[m(652,cx,extension),m(312,cy,extension)];
   // Draw the body inside the recess until its leading shoulder crosses
   // the left jamb; the extending hand is drawn in front of that jamb.
   if(pull<.51){
    c.save();try{
     c.beginPath();c.rect(632,183,153,188);c.clip();
     visitor(vx,vy,'idle',{pose:{h:0,tilt:0,arm:hand(vx,vy,1.10,-1,643,313)},face:'panic'});
    }finally{c.restore();}
    line(ink,11,658,315,...vizHand);line('#eee2de',6,658,315,...vizHand);
    oval(...vizHand,7,7,'#fff9ed',ink,2);
   }else{
    const ends=[m(cx,vx-28,settle),m(cy,vy-72,settle)];
    visitor(vx,vy,'idle',{pose:{h:0,tilt:0,arm:hand(vx,vy,1.10,-1,...ends),far:[-22,-59]},face:settle>.5?'calm':'panic'});
   }
   hero(hx,hy,hz,settle>.5?'idle':pull>.05?'back':'idle',{pose:{h:0,tilt:0,
    arm:hand(hx,hy,hz,1,m(m(hx+36,vizHand[0]-4,grip),hx+31,settle),m(m(hy-62,vizHand[1]+4,grip),hy-64,settle)),
    far:[-36,-69]}});
   if(grip>.88&&settle<.55)oval(cx,cy,8,7,'#fff7e7',ink,2);
   focus('contact',cx,cy,138,103);
   return true;
 }
 case 'talk_at_counter':{
   const p1=q(.08,.20)*(1-q(.26,.40)),p2=q(.47,.61)*(1-q(.74,.92));
   const vx=659,vy=426, px=600-86*p2,py=337-32*p1-16*p2;
   hero(333,442,1.20,'look');
   visitor(vx,vy,'idle',{speaking:u<.96,pose:{h:0,tilt:0,arm:hand(vx,vy,1.10,-1,px,py)}});
   // Foreground countertop occludes Mick's knees; he is behind the counter, not standing in the street.
   rect(504,371,367,25,'#ffc38c',8,ink,4);rect(542,396,280,64,'#4a273b',6,ink,4);
   if(p.object==='letter')letter(601,370,.56,0,{marked:true,stampText:p.stampText||'DELIVERED',envelopeOpen:.36,shownInterior:.27,waxBreak:1});
   focus('landmark',686,408,367,100);
   return true;
 }
 }
 return false;
}
