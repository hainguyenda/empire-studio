// Chapter boundaries are cuts. Each console command advances one physical state.
const limits={van:[-180,1160],tide:[0,1],channel:[0,99],bridge:[0,1],beam:[0,1],fog:[0,1],boat:[100,850],rescue:[0,1],dawn:[0,1],siren:[0,1],power:[0,1]};
export function harborStep(op,from,to,bad){
 const k=op.control;
 if(!Object.hasOwn(limits,k)||!Number.isFinite(op.value)||op.value<limits[k][0]||op.value>limits[k][1])bad('Thông số cảng không hợp lệ.');
 const v=op.value;
 const h=from.harbor||{van:-180,tide:0,channel:0,bridge:0,beam:0,fog:.15,boat:120,rescue:0,dawn:0,siren:0,power:0};
 if(k==='van'&&Math.min(h.van,v)<674&&Math.max(h.van,v)>286&&h.bridge>0)bad('Không lái qua khi cầu mở.');
 if(k==='bridge'&&v>0&&h.van>286&&h.van<674)bad('Còn xe trên cầu.');
 if(k==='boat'&&Math.min(h.boat,v)<520&&Math.max(h.boat,v)>440&&h.bridge<.95)bad('Cầu chưa nâng đủ cao.');
 if(k==='bridge'&&v<h.bridge&&h.boat>440&&h.boat<520)bad('Còn tàu dưới cầu.');
 if(k==='rescue'&&h.home)bad('Đã đưa khách về.');
 if(k==='rescue'&&v>h.rescue&&h.boat<740)bad('Tàu chưa cập bến cứu hộ.');
 if(k==='rescue'&&v<h.rescue&&h.boat>205)bad('Chưa về bến an toàn.');
 if((k==='beam'||k==='siren')&&v>0&&!h.power)bad('Trạm chưa có điện.');
 if(k==='power'&&!v&&(h.beam||h.siren))bad('Tắt đèn và còi trước khi ngắt điện.');
 if(k==='dawn'&&v<h.dawn)bad('Không thể quay ngược thời gian.');
 if(h[k]===v)bad('Lệnh không làm thay đổi trạng thái trạm.');
 to.harbor={...h,[k]:v};
 if(k==='rescue'&&v===0)to.harbor.home=true;
 return h;
}
export function sampleHarbor(step,q,ease){
 const k=step.op.control,start=step.station,end=step.to.harbor;
 const button=['channel','bridge','beam','siren','power'].includes(k);
 const u=button?ease((q-.33)/.54):ease(q);
 return {...start,unloading:k==='rescue'&&end.home,[k]:start[k]+(end[k]-start[k])*u,press:button?ease(q/.33)*(1-ease((q-.64)/.36)):0};
}
