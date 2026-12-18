// Canvas implementation of the small shape vocabulary used by the road art.
// The artwork is rendered procedurally; buffers are recycled between frames.
const pool=[];
let cursor=-1;
export function beginRoadFrame(){cursor=0;}
export function endRoadFrame(){cursor=-1;}
const create=(w,h)=>{
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
};
const color=x=>Array.isArray(x)?'rgba('+x.slice(0,3).join(',')+','+(x.length>3?x[3]/255:1)+')':
 typeof x==='number'?'rgb('+[x,x,x].join(',')+')':x;
const roundWidth=x=>Math.max(1,Math.trunc(x??1));
export const mod=(a,b)=>((a % b)+b)%b;
export function range(a,b,c=1){if(b===undefined){b=a;a=0;}const q=[];for(let k=a;c>0?k<b:k>b;k+=c)q.push(k);return q;}
export function zip(a,b){return a.slice(0,b.length).map((v,i)=>[v,b[i]]);}
export function enumerate(a){return a.map((x,i)=>[i,x]);}
function surface(w,h){
 const k=cursor<0?-1:cursor++;
 let canvas=k<0?create(w,h):(pool[k]??(pool[k]=create(w,h)));
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.clearRect(0,0,w,h);
 return new Piece(canvas,ctx);
}
class Piece{
 constructor(canvas,ctx){this.canvas=canvas;this.ctx=ctx;this.width=canvas.width;this.height=canvas.height;}
 copy(){const out=surface(this.width,this.height);out.ctx.drawImage(this.canvas,0,0);return out;}
 filter({blur}){const out=surface(this.width,this.height);out.ctx.filter='blur('+blur+'px)';out.ctx.drawImage(this.canvas,0,0);out.ctx.filter='none';return out;}
 resize([w,h]){const out=surface(w,h);out.ctx.drawImage(this.canvas,0,0,w,h);return out;}
 rotate(deg,_resampling,{expand}={}){
  const r=-deg*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
  const w=expand?Math.ceil(c*this.width+s*this.height):this.width,h=expand?Math.ceil(s*this.width+c*this.height):this.height;
  const out=surface(w,h);out.ctx.translate(w/2,h/2);out.ctx.rotate(r);out.ctx.drawImage(this.canvas,-this.width/2,-this.height/2);out.ctx.setTransform(1,0,0,1,0,0);return out;
 }
 paste(src,[x,y],mask){
  if(mask&&mask!==src){
   const out=surface(src.width,src.height);out.ctx.drawImage(src.canvas,0,0);out.ctx.globalCompositeOperation='destination-in';out.ctx.drawImage(mask.canvas,0,0);out.ctx.globalCompositeOperation='source-over';
   this.ctx.drawImage(out.canvas,x,y);
  }else this.ctx.drawImage(src.canvas,x,y);
 }
}
export const Image={
 Resampling:{LANCZOS:0,BICUBIC:1},
 new(_mode,[w,h]){return surface(w,h);}
};
export const ImageFilter={GaussianBlur:blur=>({blur})};
export const ImageFont={truetype:(file,size)=>({family:file.includes('Mono')?'DejaVu Sans Mono':'DejaVu Sans',size})};
export function grad(a,b){
 const p=surface(720,1280),c=p.ctx,g=c.createLinearGradient(0,0,0,1280);
 g.addColorStop(0,color(a));g.addColorStop(1,color(b));c.fillStyle=g;c.fillRect(0,0,720,1280);return p;
}
function box(points){
 const [a,b,c,d]=points;return [Math.min(a,c),Math.min(b,d),Math.abs(c-a)+.6,Math.abs(d-b)+.6];
}
class Pen{
 constructor(part){this.c=part.ctx;}
 opts(obj){if(obj.fill!=null){this.c.fillStyle=color(obj.fill);this.c.fill();}if(obj.outline!=null){this.c.strokeStyle=color(obj.outline);this.c.lineWidth=roundWidth(obj.width);this.c.stroke();}}
 path(points,closed){const c=this.c;if(!points.length)return;c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);if(closed)c.closePath();}
 rectangle(points,o={}){this.c.beginPath();this.c.rect(...box(points));this.opts(o);}
 rounded_rectangle(points,o={}){this.c.beginPath();this.c.roundRect(...box(points),Math.max(0,o.radius??0));this.opts(o);}
 polygon(points,o={}){this.path(points,true);this.opts(o);}
 line(points,o={}){this.path(points,false);this.c.lineJoin='round';this.c.lineCap='round';this.opts({outline:o.fill,width:o.width});}
 ellipse(points,o={}){const [x,y,w,h]=box(points);this.c.beginPath();this.c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);this.opts(o);}
 arc(points,start,end,o={}){const [x,y,w,h]=box(points);this.c.beginPath();this.c.ellipse(x+w/2,y+h/2,w/2,h/2,0,start*Math.PI/180,end*Math.PI/180);this.opts({outline:o.fill,width:o.width});}
 text([x,y],str,o={}){
  const c=this.c, {size=14,family='DejaVu Sans'}=o.font??{};
  c.font='bold '+size+'px "'+family+'",monospace';c.textAlign='left';c.textBaseline='top';
  if(o.stroke_width){c.strokeStyle=color(o.stroke_fill);c.lineWidth=o.stroke_width;c.strokeText(str,x,y);}
  c.fillStyle=color(o.fill??'#fff');c.fillText(str,x,y);
 }
}
export const ImageDraw={Draw:p=>new Pen(p)};
