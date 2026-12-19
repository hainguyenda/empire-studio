const label=(s,n)=>typeof s==='string'&&s.length>=1&&s.length<=n&&/^[a-z0-9 .,'!?-]+$/i.test(s);
export const SHOP_CAMERAS=['curb_detail','key_insert','shop_detail','lock_insert','shop_inside','note_insert','street_sign'];
export function initialNativeShop(raw,lead){
 if(raw==null)return null;
 if(!label(raw.number,4)||!label(raw.note,46)||!label(raw.sign,12))throw Error('Kiểm số cửa tiệm, chữ trên giấy và chữ trên biển hiệu.');
 return {number:raw.number,note:raw.note,sign:raw.sign,lead,key:'pocket',locked:true,shutter:0,lit:false,read:false,open:false};
}
export function shopStep(op,a,to,bad){
 if(!['wake_up','inspect_key','try_lock','unlock_shop','raise_shutter','enter_shop','switch_light','read_note','turn_sign'].includes(op.action))return false;
 const s=to.shop;
 if(!s||op.actor!==s.lead||op.target!=='shop')bad('Cần nhân vật chính và cửa tiệm trong chuỗi.');
 const atDoor=a.position==='walked_away'&&to.location==='market_square'&&to.vehicleStatus==='parked';
 switch(op.action){
 case 'wake_up': if(a.position!=='asleep')bad('Nhân vật phải đang ngủ.');a.position='curb';break;
 case 'inspect_key': if(a.position!=='curb'||s.key!=='pocket')bad('Nhân vật phải tỉnh và còn chìa khóa trong túi.');s.key='hand';break;
 case 'try_lock': if(!atDoor||!s.locked)bad('Phải đang đứng trước cửa khóa.');break;
 case 'unlock_shop': if(!atDoor||!s.locked||s.key!=='hand')bad('Cần chìa khóa đúng và phải đứng trước cửa.');s.locked=false;s.key='lock';break;
 case 'raise_shutter': if(!atDoor||s.locked||s.shutter!==0)bad('Phải mở khóa trước khi kéo cửa.');s.shutter=1;break;
 case 'enter_shop': if(!atDoor||s.shutter!==1)bad('Cửa phải mở trước khi bước vào.');a.position='inside';break;
 case 'switch_light': if(a.position!=='inside'||s.lit)bad('Cần vào tiệm khi đèn chưa bật.');s.lit=true;break;
 case 'read_note': if(a.position!=='inside'||!s.lit)bad('Cần đèn sáng để đọc giấy.');s.read=true;break;
 case 'turn_sign': if(a.position!=='inside'||!s.read||!s.lit)bad('Cần bật đèn và đọc giấy trước khi đổi biển.');s.open=true;break;
 }
 return true;
}
export function sampleShop(op,a,state,u,ease){
 const s=state.shop;
 if(!s)return;
 switch(op.action){
 case 'wake_up': a.wake=ease((u-.15)/.64);break;
 case 'inspect_key': a.inspect=ease((u-.12)/.3);if(u>.35)s.key='hand';break;
 case 'try_lock': a.reachShop=ease(u/.32)*(1-ease((u-.60)/.40));a.jiggle=Math.sin(u*58)*a.reachShop;break;
 case 'unlock_shop': a.reachShop=ease(u/.35)*(1-ease((u-.75)/.25));a.turn=ease((u-.36)/.20);if(u>.54){s.locked=false;s.key='lock';}break;
 case 'raise_shutter': a.reachShop=ease(u/.22)*(1-ease((u-.82)/.18));s.shutter=ease((u-.20)/.60);break;
 case 'enter_shop': a.enterShop=ease((u-.12)/.78);break;
 case 'switch_light': a.switchReach=ease(u/.4)*(1-ease((u-.64)/.36));if(u>.52)s.lit=true;break;
 case 'read_note': a.readReach=ease(u/.42);if(u>.46)s.read=true;break;
 case 'turn_sign': a.signReach=ease(u/.36)*(1-ease((u-.60)/.40));if(u>.50)s.open=true;break;
 }
}
