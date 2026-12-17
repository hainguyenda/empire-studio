// All coordinates in 960 x 540 story space. No textures or external assets.
export const {sin,cos,PI,abs}=Math, ink='#201b35',white='#fff9ed',sun='#ffcf55';
export const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
export function tools(c){
 function at(x,y,s,r,draw,d=1){c.save();try{c.translate(x,y);c.scale(d*s,s);c.rotate(r);draw()}finally{c.restore()}}
 function fill(k,o,w=3){if(k){c.fillStyle=k;c.fill()}if(o){c.strokeStyle=o;c.lineWidth=w;c.stroke()}}
 function rect(x,y,w,h,k,r=0,o,b){if(!r&&!o){c.fillStyle=k;c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);fill(k,o,b)}
 function oval(x,y,a,b,k,o,w){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);fill(k,o,w)}
 function path(k,o,w,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);if(k)c.closePath();fill(k,o,w)}
 const poly=(k,...p)=>path(k,null,0,...p),line=(o,w,...p)=>path(null,o,w,...p);
 function txt(s,x,y,size,k=white,width=900){c.font='900 '+size+'px "DejaVu Sans",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(s,x,y,width)}
 function grad(y,h,...cols){const g=c.createLinearGradient(0,y,0,h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
 function star(x,y,r,k){poly(k,x,y-r,x+r*.21,y-r*.2,x+r,y,x+r*.21,y+r*.2,x,y+r,x-r*.21,y+r*.2,x-r,y,x-r*.21,y-r*.2)}
 return {c,at,rect,oval,path,poly,line,txt,grad,star}
}
