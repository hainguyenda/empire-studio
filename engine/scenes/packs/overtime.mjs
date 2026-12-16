// 1204 episode. Each entry draws its own action with the Empire character rig.
const titles={
"east": "Bạn phái một nghìn bốn trăm cựu binh về phía đông. Họ tìm thấy đúng một con dê đang run.",
 "copy": "Có kẻ làm giả báo cáo. Sáu nhân chứng. Tất cả đều tên Bjorn.",
 "climb": "Thang đập vào tường. Olaf liếc xem giờ.",
 "breach": "Cận vệ chặn được đợt đầu. Đợt thứ hai tràn qua ngay trên đầu họ.",
 "bar": "Olaf đóng sầm cổng. Một kẻ kịp lách qua ngay sau lưng bạn.",
 "steam": "Trong hơi nước, hai Bjorn nữa đang cài thẻ.",
 "whisper": "Một tên ghé sát lại. Nghe kỹ nhé. Hắn đang hướng dẫn nhân viên mới.",
 "march": "Lính gác cảng đi ngang qua bạn, thẳng về phía cung điện.",
 "dispatch": "Bạn phái một kỵ sĩ về phía đông gọi cựu binh trở về.",
 "delay": "Sớm nhất cũng phải bình minh họ mới về. Bến cảng chỉ còn vài phút.",
 "bribe": "Trong bóng tối, một người Venice trả tiền cho kẻ đã mở cổng thành.",
 "choiceboat": "Tàu của bạn có thể đi ngay. Hoặc quay lại cứu chiếc phà.",
 "crossing": "Tàu ngự chắn ngang khoảng trống. Tên dội xuống mặt boong.",
 "cover": "Một lính gác ngã xuống. Người khác thế chỗ trước khi cậu bé kịp ngẩng đầu.",
 "adrift": "Tàu ngự trôi ra trước, trống trơn. Cột buồm gãy đôi.",
 "plank": "Quân Thập tự đã tràn lên bến khi đứa trẻ cuối cùng còn đang qua cầu ván.",
 "dryarch": "Cầu dẫn nước đã cạn. Lửa chỉ còn cách tiệm bánh của Anna hai con phố.",
 "span": "Cây cầu rung lên. Vẫn còn một gia đình ở bên kia.",
 "volley": "Cung thủ của bạn đồng loạt bắn. Ba lính Thập tự rơi xuống sông.",
 "carry": "Người cuối cùng qua cầu đang cõng chính người lính vừa cứu mình.",
 "clock": "Olaf nghe tiếng chuông tan ca. Lần này anh ở lại.",
 "charge": "Quân Thập tự xông tới. Hàng đầu bên bạn chìm dưới cả một bức tường trắng.",
 "break": "Một chiếc khiên vỡ đôi. Rồi cả hàng quân oằn xuống.",
 "bjornfall": "Một kỵ sĩ vượt qua Bjorn. Người thứ hai hất anh ngã sóng soài.",
 "returning": "Tiếng vó ngựa sau lưng. Một nghìn bốn trăm cựu binh. Và một con dê rất quen.",
 "relief": "Cờ đỏ ào lên. Quân Thập tự tan vỡ từng hàng một.",
 "ultimatum": "Đề nghị cuối cùng. Đổi các cổng thành lấy một chỗ trên tàu ta. Chỉ mình ngươi.",
 "contract": "Bạn tìm trang chín mươi chín. Hợp đồng của Anna chỉ dài đúng một trang.",
  "toss": "Olaf vừa quẳng một lính Thập tự khỏi tường thành.",
  "bell": "Và tiếng chuông ấy báo anh hết ca.",
  "leave": "Rất vui được làm việc cùng sếp. Hẹn thứ Hai nhé.",
  "rush": "Olaf! Chúng vẫn đang tràn lên kìa!",
  "reverse": "Thế thì ngài nên duyệt đơn tăng ca của tôi chứ.",
  "deny": "Đúng là bạn đã từ chối. Công bằng mà nói, bạn tưởng anh ấy đùa.",
  "wide": "Tháng Tư năm 1204. Constantinople chỉ còn tính bằng giờ.",
  "fall": "Tháp thứ nhất thất thủ. Rồi đến tháp thứ hai.",
  "trap": "Bệ hạ! Con tàu cuối cùng sắp rời bến!",
  "choice": "Có chỗ cho bạn. Còn họ thì không.",
  "crown": "Bạn tháo vương miện.",
  "deal": "Olaf. Cái này mua được bao nhiêu giờ tăng ca?",
  "grin": "Chừng đó à? Tôi làm luôn Chủ nhật.",
  "push": "Lần đầu tiên hôm nay, quân địch bị đẩy lùi.",
  "quiet": "Rồi bạn nghe tiếng chuông thứ hai.",
  "gate": "Có người đang mở cổng!",
  "inside": "Từ bên trong.",
  "runner": "Bjorn đuổi theo kẻ trùm mũ. Hắn đánh rơi một vật.",
  "token": "Một thẻ đồng. Vết lõm nhỏ bên rìa trông rất quen.",
  "bite": "Của tôi đấy. Hôm qua tôi cắn thử xem có phải vàng không.",
  "twin": "Bjorn thò tay vào áo. Giờ trước mắt bạn có hai tấm thẻ giống hệt nhau.",
  "line": "Bên kia thành phố, sáu Bjorn nữa đang đến nhận ca đêm.",
  "seal": "Ai cũng cầm lệnh điều chuyển có chữ ký của cựu tể tướng.",
  "ink": "Ngài biết một người thất nghiệp viết được bao nhiêu thư không?",
  "pigeon": "Một con bồ câu lách qua song sắt, chân buộc thêm một tờ lệnh.",
  "roof": "Bạn lần theo nó qua những mái nhà đến nhà tắm công cộng.",
  "laundry": "Bên trong, một người lạ mặc quân phục của Bjorn rồi đi ngang mặt anh.",
  "mirror": "Trông tôi cao hơn hẳn trong trí nhớ đấy nhỉ?",
  "ropes": "Một hồi chuông báo hết ca. Hai hồi lệnh cho mọi lính gác về cung.",
  "empty": "Bờ cảng chẳng còn ai canh. Bù lại, bên cung điện điểm danh đủ cả.",
  "tray": "Sáu người ăn sáng ghi chung một tài khoản. Ai đó nợ tôi năm suất.",
  "flour": "Cô chỉ xuống sàn. Sáu hàng dấu chân trắng dẫn ra ngoài.",
  "stairs": "Dấu chân dẫn xuống cầu thang bên dưới những nhà kho cũ.",
  "shadow": "Mũ trùm tuột xuống. Đó là thư lại từng mang cà phê cho bạn.",
  "cup": "Ta đã giao thứ duy nhất giúp mình sống sót cho hắn đấy.",
  "lookout": "Bệ hạ, mọi cánh buồm ngoài chân trời đang quay về phía ta!",
  "fleet": "Venice mang theo đủ tàu để dựng thành phố thứ hai trên mặt nước.",
  "captain": "Cựu tể tướng của ngài hứa giao một bến cảng trống. Tôi thích đúng giờ lắm.",
  "pierboy": "Một phu cảng vẫn còn đây. Bjorn chưa nhận được lệnh rời đi.",
  "card": "Nói cho đúng thì họ gửi cho sáu tôi còn lại.",
  "ferry": "Anna bế một cậu bé lên trên đám đông để cha nó nhìn thấy.",
  "dad": "Lần đầu tiên trong ngày, vị tướng của bạn thôi ra lệnh.",
  "boatorder": "Ưu tiên chiếc phà. Những ai còn lại cứ khiếu nại thẳng với ta.",
  "row": "Cả kế toán cũng cầm mái chèo. Họ lập tức đếm thành tiếng.",
  "wheel": "Enrico nhìn tàu dẫn đầu quay ngang. Phía sau ông chẳng còn khoảng trống.",
  "jam": "Xin chúc mừng. Bến cảng tấp nập này giờ đã có phòng điều phối giao thông.",
  "fog": "Khói phủ kín bến. Rồi một giọng nhỏ cất lên từ bên trong.",
  "shore": "Chúng tôi đây! Ai giúp tôi đưa bọn trẻ lên bờ với!",
  "hug": "Theodoros đón lấy con trai. Cả hai đều không chịu buông tay.",
  "plunge": "Thưa quý vị, phòng khiếu nại ở ngay kia. Coi chừng hụt chân!",
  "splash": "Hóa ra phòng khiếu nại nằm dưới mặt nước chừng hai mét.",
  "embers": "Bạn vừa định ăn mừng thì tro rơi xuống tay áo.",
  "inferno": "Tro bay tới từ phía sau lưng bạn. Thành phố đang cháy.",
  "dry": "Xô cuối cùng đến nơi thì rỗng không. Một bé gái đưa bạn chiếc quai vừa rơi ra.",
  "well": "Tôi biết có nước ở đâu! Đi nào, ngài từng theo dấu bột đến tận nơi rồi đấy!",
  "bucket": "Sợi dây thả xuống bể ngầm. Một xô đầy nước đung đưa đi lên.",
  "relay": "Thợ bánh, thủy thủ và nghị sĩ đứng chung một hàng. Cuối cùng cũng có hợp tác liên phòng ban.",
  "smother": "Vị nghị sĩ đầu tiên chịu làm việc sau bao năm lập tức được cả đám đông vỗ tay.",
  "pass": "Đây. Một giấy thông hành cho tất cả. Ghi hết là người phụ thuộc của ta.",
  "stream": "Cổng mở toang. Người đầu tiên vào đang cõng bà của một người khác.",
  "dogs": "Người thứ hai là một con chó. Chúc mừng, về pháp lý bạn phải nuôi cả nó.",
  "lane": "Bên kia khu phố, lính Thập tự tràn qua lỗ thủng vào phố chợ.",
  "cart": "Bjorn lao xuống dốc trên xe bánh mì và nhận ra hơi muộn rằng xe không có phanh.",
  "crash": "Ai có hỏi thì cứ bảo tôi định đỗ xe đúng chỗ ấy nhé.",
  "door": "Bạn về đến cung. Chính lính của bạn đóng sầm cửa trước mặt bạn.",
  "locks": "Trong ngục, viên thư lại xoay chìa khóa. Niketas mỉm cười bước ra ngoài.",
  "letter": "Hoàng đế bỏ nhiệm sở. Tôi có lệnh sơ tán của ngài ngay đây.",
  "throne": "Niketas ngồi lên ngai của bạn. Chỉ có một trục trặc nhỏ trong buổi lễ.",
  "cushion": "Vương miện đã biến mất. Một nhà thầu phụ rất hạnh phúc đang đội nó.",
  "poster": "Đến tối, mặt bạn dán đầy tường, kèm khoản tiền thưởng cho ai bắt được bạn.",
  "bag": "Sếp này, ngài thấy sao nếu chính chúng ta đi lĩnh khoản thưởng ấy?",
  "sack": "Bạn chưa kịp trả lời thì Olaf đã nhét bạn vào bao. Đánh giá cuối kỳ sẽ ghi nhận việc này.",
  "barrow": "Bjorn đẩy bao qua trạm gác. Lần đầu tiên chẳng ai kiểm tra thẻ anh.",
  "hood": "Một cựu hoàng đã qua sử dụng. Tôi nộp đơn thanh toán chi phí ở đâu?",
  "scale": "Thủ quỹ cân cái bao. Có vẻ bạn còn rẻ hơn chiếc xe.",
  "chest": "Qua lỗ thủng trên bao, bạn thấy một hòm hàng đề tên Venice.",
  "dogsave": "Một sinh vật nhỏ xíu, hoàn toàn thất nghiệp, tha đi trang giấy cuối cùng còn nguyên.",
  "paw": "Người phụ thuộc mới nhất của bạn vừa giành khoản thưởng hiệu suất đầu tiên.",
  "tear": "Ghép hai mép giấy rách lại. Cả hai văn bản từng nằm trên cùng một tờ giấy.",
  "receipt": "Hắn giả đơn từ chức của ta ngay nửa dưới hóa đơn do chính hắn viết.",
  "alarm": "Viên thư lại giật dây báo động. Mọi cánh cửa hành lang bật mở tung.",
  "hall": "Lính cung điện ùa vào và thấy sáu Bjorn giống hệt nhau đã đứng sẵn.",
  "count": "Thật ra là bảy. Mọi người cứ quên đếm bản gốc.",
  "brawl": "Đám giả mạo chạy tán loạn. Một tên đâm vào Olaf. Hai tên nữa vấp cùng cái bao.",
  "swing": "Bạn lăn ra, trượt qua nền gạch và kéo viên thư lại ngã theo.",
  "steps": "Trên đầu bạn, Niketas đã cầm diễn văn đi được nửa đường ra ban công.",
  "speech": "Hỡi dân chúng, hoàng đế đã bỏ mặc mọi người để cứu bản thân và tài sản!",
  "crowd": "Lạ nhỉ. Cả chiều tôi chuyền xô cho ngài trong đám khói mà.",
  "hands": "Một tay giơ lên. Rồi thêm một tay. Rồi cả con phố tình nguyện ra làm chứng.",
  "horizon": "Rạng đông, bạn mới nhìn rõ toàn thành phố. Bạn vẫn chỉ kiểm soát một nửa.",
  "dust": "Hai hàng quân va vào nhau trong mây bụi. Đến cờ cũng biến mất.",
  "save": "Bjorn ngã xuống. Theodoros quay lại kéo anh dậy.",
  "retreat": "Tiếng tù và vọng khắp bãi đất. Cả hai bên dừng lại lấy hơi.",
  "flag": "Cờ trắng hiện ra trong khói. Enrico đang đứng bên dưới.",
  "chair": "Trước khi trả lời, có một người nữa cần được ngồi vào cuộc họp này.",
  "bread": "Lò nhà tôi vẫn nóng. Thủy thủ của ông bao lâu rồi chưa được ăn bánh mới?",
  "plates": "Enrico nhìn xuống bữa tối. Bữa tối đã bắt đầu có cá tính riêng.",
  "rats": "Cá tính ấy tha mất cái bánh quy cuối cùng trên đĩa rồi chạy biến.",
  "offer": "Cho chúng tôi một ngày đưa dân ra ngoài. Chúng tôi sẽ lo ăn cho cả hai bên.",
  "tentvote": "Enrico mang đề nghị tới các chỉ huy khác. Lần này bạn phải chờ đợi.",
  "hourglass": "Cát chảy hết. Một cậu bé mang từ doanh trại về đúng hai chữ.",
  "accord": "Đến bình minh. Sau đó tôi không thể hứa thêm một phút nào.",
  "boats": "Suốt đêm, từng chuyến thuyền nhỏ chật kín chở các gia đình qua mặt nước.",
  "loaves": "Trên bến, Anna chia ổ bánh cho hai người hôm qua vừa đánh nhau.",
  "refund": "Sếp lấy lại đi. Cái này cứ tuột xuống che mắt tôi mãi.",
  "sunrise": "Lịch sử ghi lại một thành phố thất thủ. Trong câu chuyện của bạn, thêm hàng nghìn người đã thoát.",
  "decline": "Xin lỗi, tôi bận rồi. Tôi biết chính xác một cuối tuần có giá bao nhiêu."
};
export default {name:'Constantinople • 1204',scenes:Object.entries(titles).map(([id,title])=>({
  id:'ot_'+id,name_vi:title.split(/[.!?]/)[0],doc:title,dur:4,params:{},
  render:(ctx,time,params,info)=>draw(ctx,id,info?.u??time/4,time)
}))};
function draw(c,h,u,t){
 const N=globalThis.EMPIRE_NP,ink='#291d30',red='#ce2539',amber='#ffc649',cream='#fff4cc';
 const sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,cl=x=>min(1,max(0,x)),sm=(x,a=0,b=1)=>{let k=cl((x-a)/(b-a));return k*k*(3-2*k)},hash=i=>Math.abs(sin(i*744)*827)%1;
 function group(x,y,z,a,f){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);f();c.restore()}
 function paint(k,l){if(k){c.fillStyle=k;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke()}}
 function box(x,y,w,z,k,l=0,r=0){c.beginPath();c.roundRect(x,y,w,z,r);paint(k,l)}
 function dot(x,y,r,k,l=0){c.beginPath();c.arc(x,y,r,0,6.284);paint(k,l)}
 function shape(d,k,l=6){let p=new Path2D(d);c.fillStyle=k;c.fill(p);if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke(p)}}
 function label(s,x,y,n,k){c.font='900 '+n+'px DejaVu Sans';c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(s,x,y)}
 function guy(role,x,y,z,d,face,pose='idle',a=0){group(x,y,z,a,()=>N.drawChar(c,{role,dir:d,face,pose,phase:t*1.55+x*.0002,cape:role==='king',shield:role==='byzantine'||role==='crusader',shadow:Math.abs(a)<.1,weapon:'none'}))}
 function burst(x,y,f){if(f<0||f>1)return;group(x,y,1,0,()=>{c.globalAlpha=1-f;for(let i=0;i<14;i++)group(0,0,1,i*.449,()=>box(35+f*(120+110*hash(i)),-7,76*(1-f),14,i%2?cream:amber,2,6))})}
 function ship(x,y,z,home=false){group(x,y+sin(t*3+x)*5,z,.025*sin(t*2+x),()=>{
 box(-6,-303,12,300,ink);shape('M-201 -76Q-87 14 217 -80L131 0H-141Z','#834236',9);
 shape('M-111 -263Q-174 -196 -119 -77L119 -77 Q56 -185 133 -263Z',cream);
 if(home){shape('M-111 -263Q-174 -196 -119 -77L119 -77 Q56 -185 133 -263Z',red);dot(-13,-164,44,amber,6);flag(0,-290,red)}else{box(-20,-247,32,154,red);box(-77,-211,140,35,red);}
 for(let j=-3;j<4;j++)dot(j*34,-24,9,amber,4)
 })}
 function flag(x,y,k){group(x,y,1,0,()=>{box(-5,-207,11,211,ink);shape('M0 -205q62 -25 122 '+(8*sin(t*5))+'v78q-52 -18 -122 3Z',k);box(45,-192,13,54,k===red?amber:red);box(27,-175,49,12,k===red?amber:red)})}
 function bricks(x,y,w,H){box(x,y,w,H,'#83616a',6);c.save();c.beginPath();c.rect(x,y,w,H);c.clip();for(let j=0;j<H/65;j++)for(let i=-1;i<w/157;i++)box(x+i*157+(j%2)*79,y+j*65,155,64,['#cb8970','#d69875','#b67862','#d09a81'][(i+7*j+8)%4],4,6);c.restore();box(x-6,y-8,w+12,32,'#f3c094',6,5)}
 function tower(x,y,k){bricks(x-130,y,260,970-y);for(let i=-1;i<=1;i++)box(x+89*i-32,y-55,64,65,'#ffc398',6,4);flag(x,y-47,k);box(x-25,y+97,50,127,ink,0,26)}
 function sky(){
 let g=c.createLinearGradient(0,0,0,760);g.addColorStop(0,'#3e315b');g.addColorStop(.43,'#d45b54');g.addColorStop(1,'#ffce72');box(-500,-450,3000,2000,g);
 dot(1450,409,216,'#ffe4a0');
 for(let i=0;i<30;i++){let x=i*78-149,y=450+hash(i)*165;dot(x,y,59,'#70445a');box(x-58,y,118,250,'#70445a');box(x-3,y-89,7,50,'#70445a')}
 for(let i=0;i<7;i++)for(let j=0;j<15;j++){let q=(j/15+t*.16)%1;c.globalAlpha=.30*(1-q);dot(i*338-70+q*212+45*sin(i+t+q*4),570-q*650,52+q*130,'#372338')}c.globalAlpha=1;
 box(-400,620,2800,600,'#375069');for(let i=0;i<85;i++)box(hash(i)*2350-100+23*sin(i+t*2),622+hash(i+77)*440,50+hash(652+i)*136,6,i%4?'#628197':'#ffc47a');
 }
 function fire(){for(let i=0;i<58;i++){let y=(hash(i+33)*1200-t*(130+hash(i)*190))%1200;dot((hash(i)*2100+t*72)%2100,(y+1200)%1200,2+hash(i)*5,i%3?'#ffb349':'#ffefd3')}}
 function crown(x,y,z,a){group(x,y,z,a,()=>{shape('M-117 37L-143 -93L-51 -35L0 -126L56 -39L143 -93L118 37Z',amber,12);box(-118,13,236,36,'#e99527',8,6);dot(0,-9,24,red,8);for(let j of [-1,1])dot(j*140,-94,14,cream,5)})}
 function bell(x,y,z){group(x,y,z,.4*sin(u*17)*Math.exp(-u*1.8),()=>{box(-15,-400,30,412,ink);dot(39*sin(u*19),171,35,'#c47224',10);shape('M-140 165Q-86 121 -84 21Q-77 -105 0 -99Q77 -105 84 21Q86 121 140 165Z','#dc802e',10);shape('M-112 117Q-73 52 -72 -10Q-49 -99 17 -92L-28 117Z',amber,0);box(-149,129,298,40,amber,10,11);dot(-37,-43,14,cream)})}
 function family(){for(let i=0;i<8;i++)guy('citizen',150+226*i,839-(i%2)*7,2.35+hash(i)*.96,1,'terrified','run');guy('citizen',1033,856,1.54,-1,'panic','flail')}
 if(["toss", "bell", "leave", "rush", "reverse", "deny", "wide", "fall", "trap", "choice", "crown", "deal", "grin", "push", "quiet", "gate", "inside"].includes(h)){
 c.save();c.lineJoin='round';sky();
 if(h==='wide'||h==='fall'){
 for(let i=0;i<8;i++)ship(150+i*276-80*u,724+(i%2)*92,.77);
 bricks(-50,673,2050,520);for(let i=0;i<3;i++){let x=240+i*521;group(x,710,.65,0,()=>{let y=-295+i*41; tower(0,y,h==='fall'&&u>.19+i*.41?cream:red);if(h==='fall'){let r=sm(u,i*.41,i*.41+.26);guy('crusader',99,y+337-353*r,1.62,-1,'angry','run');burst(0,y-106,(u-.19-i*.41)*6)}})}
 if(h==='wide'){box(370,125,1180,127,'#241c31ed',0,12);label('CONSTANTINOPLE  •  APRIL 1204',960,190,56,cream)}
 }else if(h==='gate'||h==='inside'){
 bricks(-20,0,1960,1100);
 group(960,910,h==='inside'?1.48:1,0,()=>{
 shape('M-468 100V-411 A468 468 0 0 1 468 -411V100Z','#23162a',29);
 const gap=h==='inside'?245+u*70:245*sm(u,.14,.91);
 for(let j=-1;j<=1;j++)guy('crusader',j*215,-20,3.22,-1,'smug','march');
 c.save();c.clip(new Path2D('M-462 120V-411 A462 462 0 0 1 462 -411V120Z'));
 for(let d of [-1,1])group(gap*d,0,1,0,()=>{c.scale(d,1);for(let j=0;j<6;j++)box(84*j,-906,84,1050,'#974a32',8);for(let j=0;j<3;j++){box(0,-636+247*j,500,55,'#463440',7);for(let i=0;i<6;i++)dot(41+i*86,-608+j*247,9,amber)}dot(78,-323,48,amber,10);dot(78,-323,31,ink)});
 c.restore();
 });
 if(h==='gate')guy('general',308,868,5,1,'panic','flail');
 else {group(1423,1108,1,-.1,()=>{shape('M-300 0L-233 -406Q0 -958 240 -410L334 0Z','#211933',16);dot(0,-383,152,'#100f20');for(let d of [-1,1])box(63*d-20,-433,44,25,cream,0,12);dot(0,-173,36,amber,8)})}
 }else if(h==='trap'||h==='choice'){
 ship(1371+201*u,751,1.65,true);bricks(-90,831,1038,410);
 if(h==='trap'){guy('king',180,837,3.75,1,'terrified');guy('general',744,837,4.3,1,'panic','pointup')}
 else{guy('king',600,834,4.4,1,'deadInside');if(u>.42){sky();bricks(-90,845,2100,310);family();}}
 }else if(h==='deny'){
 box(-20,-20,2000,1200,'#693326');for(let i=0;i<9;i++)box(-20,i*134,2000,134,'#91492e',8);
 group(960,495,1.05+.09*u,-.08,()=>{box(-505,-350,1010,710,cream,11,15);label('OVERTIME REQUEST',0,-239,70,ink);label('OLAF    /    WEEKEND SHIFT',0,-108,42,ink);for(let i=0;i<4;i++)box(-375,-35+i*69,710-54*i,10,'#caba9f');if(u>.17)group(0,72,1+.8*Math.exp(-35*(u-.17)),.19,()=>{box(-371,-94,742,188,'#b61c35',9,12);label('DENIED',0,0,135,cream)});label('SIGNED BY YOU',142,284,42,ink)});if(u>.17)burst(1000,535,(u-.17)*6);
 }else{
 for(let i=0;i<4;i++)ship(70+i*520,725,.83);
 let shake=h==='toss'?max(0,1-Math.abs(u-.27)*10):0;c.translate(12*shake*sin(u*240),16*shake*cos(u*199));
 bricks(-50,833,h==='toss'?1325:2050,420);
 if(h==='toss'){
 let q=cl((u-.25)/.68);guy('king',258,817,3.2,1,'terrified','flail');guy('viking',635+177*sm(u,0,.27),829,4,1,'rage',u<.25?'run':'throw');
 guy('crusader',1194-132*sm(u,0,.25)+q*956,826-2210*q+2760*q*q,3.41,-1,q?'panic':'angry',q?'flail':'run',q*6);burst(984,559,(u-.25)*5);
 }else if(h==='bell'||h==='quiet'){
 bell(964,355,2.05);guy('viking',300,927,4.68,1,h==='quiet'?'terrified':'delight','pointup');if(h==='bell')guy('king',1660,917,4.68,-1,'panic','flail');else guy('general',1660,917,4.68,-1,'panic','flail');if(h==='quiet')box(0,0,1920,1080,'#1a1b452f')
 }else if(h==='leave'){
 guy('king',1260,838,4.1,-1,'panic','flail');guy('viking',877-880*u,834,4.33,-1,'delight','march');guy('crusader',1724,1234-417*sm(u,.42,.9),3,-1,'smug','run')
 }else if(h==='rush'){
 for(let i=0;i<7;i++)guy('crusader',1260+i*233-u*470,810-(i%2)*58,3.08,-1,'angry','run');guy('king',363,999,5.84,1,'panic','flail')
 }else if(h==='reverse'||h==='grin'){
 let z=8+1.6*sm(u,.16,.57);guy('viking',926,477+z*101,z,1,u>.39?(h==='grin'?'delight':'angry'):'deadInside',u>.45?'pointup':'idle');
 if(h==='grin')crown(340,688,1.22,.22)
 }else if(h==='crown'||h==='deal'){
 let q=h==='crown'?sm(u,.14,.83):1;
 const x=h==='crown'?925:517;
 const H=globalThis.EMPIRE_KING_HAT,B=globalThis.EMPIRE_DRAW_BICORNE;
 globalThis.EMPIRE_KING_HAT='bicorne';globalThis.EMPIRE_DRAW_BICORNE=()=>{};
 try{guy('king',x,918,4.88,1,'deadInside',q>.45?'pointup':'idle')}finally{globalThis.EMPIRE_KING_HAT=H;globalThis.EMPIRE_DRAW_BICORNE=B;}
 crown(x+q*264,279-116*sin(q*3.14)+281*q*q,1,.17*q);
 if(h==='deal')guy('viking',1492,911,4.82,-1,'curious','idle')
 }else if(h==='push'){
 for(let i=0;i<4;i++){let k=.12+.195*i,q=cl((u-k)/.29),x=700+i*286;
 guy('crusader',x+q*408,815-1295*q+1808*q*q,2.76,-1,q?'panic':'angry',q?'flail':'fight',q*4);burst(x-79,610,(u-k)*6)}
 for(let j=0;j<4;j++)guy('byzantine',108+u*1280-j*205,845,2.55,1,'angry','run');
 guy('viking',361+u*1400,844,3.3,1,'rage','fight')
 }
 }
 fire();if(h==='inside')box(0,0,1920,1080,'rgba(10,7,21,'+sm(u,.74,.92)+')');c.restore()
return;
 }
 // Drawing vocabulary shared by the new shots. The rig uses feet as origin.
 const a=sm(u,.08,.78),b=sm(u,.37,.72),f=sm(u,.1,.45),osc=sin(6.283*u),sea='#217e96',teal='#187674',navy='#263451',wine='#70243c',wood='#995436',paper='#fff2c5';
 const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
 function oval(x,y,w,H,k,l=0){c.beginPath();c.ellipse(x,y,w,H,0,0,6.284);paint(k,l)}
 function line(x,y,X,Y,k=ink,r=9){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=k;c.lineWidth=r;c.stroke()}
 function grad(k,l){let gr=c.createLinearGradient(0,0,0,1000);gr.addColorStop(0,k);gr.addColorStop(1,l);box(-50,-50,2020,1180,gr)}
 function glow(x,y,k,r){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'#00000000');box(x-r,y-r,r*2,r*2,g)}
 function star(x,y,s){group(x,y,s,0,()=>shape('M0 -55L10 -9L45 0L9 9L0 55L-9 9L-45 0L-9 -9Z',cream,0))}
 function woodwork(y=0,k=wood){box(-50,y,2100,1180,k);each(11,i=>{line(0,y+112*i,1920,y+112*i,ink,6);each(13,j=>{let x=hash(i*36+j)*1950;oval(x,y+12+hash(i+3*j)*90,65*hash(j)+7,4,'#3c1e2144')})})}
 function water(y,k=sea){box(-50,y,2030,1150,k);each(66,i=>box(1980*hash(i)-31+30*sin(4*u+i),y+hash(i+8)*(1070-y),40+hash(i+2)*126,6,i%6?'#b7f2ef66':'#ffde92aa',0,3))}
 function dome(x,y,s,k=teal){group(x,y,s,0,()=>{box(-112,-214,224,216,'#e6a170',7);shape('M-125 -196 Q-115 -299 0 -322 Q115 -299 125 -196Z',k);line(0,-323,0,-379);line(-22,-361,22,-361);for(let j=-1;j<=1;j++)box(65*j-23,-154,46,131,navy,5,24);box(-131,-206,262,21,amber,5)})}
 function skyline(y=625,offset=0){each(17,i=>{let x=i*157-220+offset-80*u,H=90+hash(i+6)*212;box(x,y-H,151,H,'#ad6c59',5);shape('M'+x+' '+(y-H)+'l75 -56 75 56Z','#9e3b3b');each(3,j=>box(x+23+j*43,y-H+27,19,41,navy,0,9));if(i%4===2)dome(x+5,y,1.18+hash(i)*.5)})}
 function daylight(){grad('#468fb9','#ffedbb');dot(394,228,132,'#ffedac');each(15,i=>oval(hash(i)*1980+u*96,20+hash(i+77)*353,135,18,'#ffffe882'))}
 function dusk(){grad('#251e48','#c3706e');dot(1560,198,99,cream);each(61,i=>dot(hash(i)*1970,hash(i+27)*570,1+i%3,cream))}
 function paving(y=812,k='#be886f'){box(0,y,1920,450,k);each(17,i=>line(960+(i-8)*132,y,960+(i-8)*258,1120,'#28172566',6));each(5,i=>line(0,y+i*39+i*i*10,1920,y+i*39+i*i*10,'#28172566',5))}
 function arch(x,y,s,k,inside){group(x,y,s,0,()=>{for(const [w,col] of [[197,k],[150,inside]]){box(-w,-420,w*2,427,col,6);dot(0,-413,w,col,6);box(-w+4,-424,w*2-8,418,col)}for(let j of [-1,1])box(171*j-42,-414,85,44,amber,6)})}
 function hall(k=wine,n=3){grad(k,'#d89268');each(n,i=>arch(1920*(i+.5)/n,820,Math.min(1.46,4/n),paper,navy));paving()}
 function rays(k,l){grad(k,l);group(960,499,1,.3*u,()=>each(16,i=>group(0,0,1,i*.3927,()=>shape('M0 0 L1600 -143 L1600 125Z','#ffffff21',0))))}
 function rope(x,y,X,Y){line(x,y,X,Y,ink,24);line(x,y,X,Y,'#db9a56',14)}
 function actor(id,x,y,s=3,d=1,face='curious',pose='idle',rot=0){
  const [role,col,beard]=({K:['king'],O:['viking'],B:['viking','#306db5','#5e352a'],G:['general'],E:['citizen','#db791a'],N:['citizen','#f3dcaa'],A:['citizen',teal],L:['citizen','#83519c'],C:['citizen','#478abd'],R:['byzantine'],X:['crusader'],V:['venetian'],U:['citizen','#805f79'],D:['citizen','#e68129']})[id];
  group(x,y,s,rot,()=>{
   if(id==='A')oval(0,-98,32,39,'#6b3729',2);
   N.drawChar(c,{role,tunicCol:col,beard,dir:d,face,pose,phase:t*1.45+x*.0006,cape:id==='K',shield:id==='X'||id==='R',weapon:'none',shadow:rot===0});
   if(id==='A'||id==='N'||id==='E'||id==='L'){
    const strip=({A:'#f6c654',E:'#bd3232',N:'#774056',L:'#734684'})[id];
    group(0,-102-(pose==='run'?Math.abs(sin((t*1.45+x*.0006)*6.283))*16:0),1,0,()=>{
     if(id==='A')shape('M-30 -5Q-31 -42 6 -35Q28 -31 29 -6Q14 -11 12 -20L-30 -5Z','#703522',2);
     if(id==='N'||id==='L')for(let j of [-1,1]){oval(j*10,-1,8,9,'#89e4ea33',1.6);line(-3,-1,3,-1,ink,1.5)}
     if(id==='N')shape('M-16 18L0 39L16 18Q0 27 -16 18Z','#bbb5ae',1.8);
     if(id==='E')shape('M-25 -18 Q-23 -44 28 -43L24 -15Z',strip,2);
     box(-26,-26,52,8,strip,1.7,3)
    })
   }
  })
 }
 function loaf(x,y,z=1){group(x,y,z,-.15,()=>{oval(0,4,107,47,'#ae5128',7);oval(0,-4,106,44,'#f3a341',6);for(let i=-1;i<=1;i++)shape('M'+(i*44)+' -41q-21 33 17 56q-10 -31 -17 -56',cream,0)})}
 function badge(x,y,s,r=0){group(x,y,s,r,()=>{dot(0,0,98,'#b56927',9);dot(0,-6,86,amber,5);dot(0,-75,8,ink);label('BJORN',0,-4,35,ink);shape('M52 84L41 59L73 65L67 47L87 49',ink,2)})}
 function scroll(x,y,s,r=0,top='',foot=''){group(x,y,s,r,()=>{box(-212,-151,424,302,paper,9,7);for(let j of [-1,1])box(-234,j*144-18,468,36,'#eab677',8,15);label(top,0,-74,Math.min(37,600/(top.length||1)),ink);each(3,i=>box(-166,i*30-30,305-i*39,8,'#b59068',0,4));label(foot,-43,84,25,wine);dot(144,74,32,red,5);star(144,74,.42)})}
 function bowl(x,y,s,k=wood){group(x,y,s,0,()=>{shape('M-86 -109L-70 9H70L86 -109Z',k);oval(0,-108,86,20,k===wood?ink:sea,6);box(-80,-38,160,16,'#937f6f',5);line(-84,-91,0,-168);line(84,-91,0,-168)})}
 function sack(x,y,s,r=0){group(x,y,s,r,()=>{shape('M-119 0Q-196 -57 -39 -228L-71 -279L7 -264L63 -278L34 -228Q195 -54 119 0Q-6 26 -119 0Z','#d49c5c',9);box(-47,-239,93,18,wine,5,6);oval(0,-124,47,26,ink);for(let i of [-1,1])dot(15*i,-124,10,cream);line(-76,-28,64,-28,wood,5)})}
 function wheel(x,y,s){group(x,y,s,t*4,()=>{dot(0,0,62,wood,8);dot(0,0,48,'#462431',4);each(4,i=>group(0,0,1,.7854*i,()=>box(-50,-6,100,12,'#efb365',3)));dot(0,0,16,amber,6)})}
 function wagon(x,y,s){group(x,y,s,0,()=>{shape('M-209 -174H204L162 -71H-167Z',wood,9);line(-198,-137,190,-137,amber,8);for(let d of [-1,1])wheel(d*109,-60,1)})}
 function bird(x,y,s){group(x,y,s,-.1,()=>{shape('M-81 3L-145 -25L-133 26L-64 17Z','#70859f');oval(0,0,85,40,'#c2d6e1',6);dot(60,-31,37,'#779db4',6);dot(76,-34,7,ink);shape('M92 -36L127 -25L89 -14Z',amber,4);group(7,-4,1,.92*sin(t*17),()=>shape('M32 -10Q-5 -115 -130 -107Q-88 3 0 16Z','#e6ece6'));scroll(-22,58,.19,.1)})}
 function dog(x,y,s,d=1,grab=false){group(x,y-9*Math.abs(sin(t*10)),s,0,()=>{c.scale(d,1);line(-65,-61,-100,-109+20*sin(13*t),wood,19);for(let j of [-1,1])line(40*j,-41,43*j+13*sin(12*t+j),-5,ink,20);oval(0,-61,79,37,'#d48b47',7);dot(61,-102,56,'#f4b864',7);oval(21,-109,22,41,wood,6);dot(86,-113,8,ink);oval(106,-87,33,19,cream,6);dot(128,-98,11,ink);box(25,-58,64,14,red,4,5);if(grab) scroll(152,-52,.32,.42,'PAYMENT')})}
 function torch(x,y,s){group(x,y,s,0,()=>{for(let i=0;i<4;i++){let H=136+61*sin(t*7+i);shape('M-69 0Q-93 -55 '+(12*sin(t*4))+' '+(-H)+'Q91 -79 66 0Z',i%2?'#fc7221':'#ce3936',0);c.scale(.76,.74)}dot(0,-38,80,amber)})}
 function hood(x,y,s){group(x,y,s,0,()=>{shape('M-144 0L-94 -220Q0 -479 106 -212L150 0Z','#392b4d',9);oval(0,-188,82,84,ink);for(let d of [-1,1])oval(29*d,-193,12,8,cream);dot(0,-92,19,amber,6)})}
 function cloud(x,y,s){each(14,i=>dot(x+s*hash(i)*465,y+s*hash(i+31)*190,s*(80+hash(i)*110),'#f5cc98',4))}
 function beam(x,y,w,r){group(x,y,1,r,()=>box(-w/2,-13,w,26,wood,6,10))}
 function hatch(x,y,s){group(x,y,s,0,()=>{box(-162,-370,324,375,wood,9);for(let j=-2;j<=2;j++)box(64*j-26,-361,52,355,'#bd6b40',5);for(let j of [-287,-71])box(-160,j,320,36,navy,6);dot(95,-162,27,amber,6)})}
 function waves(){dusk();water(548,'#1d4865');each(7,i=>ship(190+i*279-104*u,583+66*(i%2),.66))}
 function tile(k=navy){grad(k,'#795364');each(16,i=>{line(120*i,0,120*i,1080,'#100e2338',4);line(0,120*i,1920,120*i,'#100e2338',4)});glow(941,533,'#ffdf9444',704)}
 function street(){daylight();skyline(720);paving(713);for(let j of [-1,1])group(960+j*809,0,1,0,()=>{box(-230,-44,461,818,j<0?'#c78766':'#dcaf76',7);hatch(0,766,1.2);each(7,i=>box(-256+72*i,253,75,132,i%2?red:cream,5,24))})}
 function crowd(n,y,pose){each(n,i=>actor(i%2?'C':'U',70+i*1810/(n-1),y+17*(i%2),1.4+hash(i)*.7,1,'curious',pose))}
 function chain(x,y,n){each(n,i=>oval(x+61*i,y+9*sin(i*.6+t),39,i%2?9:21,'#758aa0',9))}
 function zoom(x,y,z){c.translate(x,y);c.scale(z,z);c.translate(-x,-y)}
 c.save();c.lineJoin='round';c.lineCap='round';
 function hills(){grad('#593757','#f8c067');dot(1438,284,163,cream);shape('M-12 641L417 380L1114 564L1558 419L1945 522V1120H-12Z','#b17253');paving(667,'#cd925d')}
 function mount(x,y,z,d){
  const phase=t*1.8+x*.0002;
  N.drawChar(c,{x:x-6*d*z,y:y-(56+9*Math.abs(sin(phase*6.283)))*z,scale:z*.95,dir:d,role:d===1?'byzantine':'crusader',pose:'ride',phase,face:'angry',shield:true,shadow:false});
  N.drawHorse(c,{x,y,scale:z,dir:d,cloth:d===1?red:cream,col:d===1?'#995436':'#675369',phase,gait:'gallop'})
 }
 function goat(x,y,z){group(x,y,z,.04*osc,()=>{if(h==="returning")c.scale(-1,1);
  for(let j of [-1,1]){line(62*j,-66,64*j,0,ink,16);line(-91+25*j,-141,-87+42*j,-187,ink,13)}
  oval(0,-83,94,55,cream,7);oval(-91,-119,53,58,cream,6);oval(-104,-91,41,21,'#db9267',5);
  for(let j of [-1,1])dot(-101+19*j,-138,8,ink);shape('M-111 -70L-87 -32L-72 -76Z',cream)
 })}
 function dial(x,y,z){group(x,y,z,0,()=>{dot(0,0,169,amber,9);dot(0,0,146,paper,7);each(12,i=>dot(124*cos(i*.5236),124*sin(i*.5236),7,ink));line(0,0,-61,27);line(0,0,101*sin(6.28*u),-101*cos(6.28*u),red,14)})}
 function topBoat(x,y,z,r,k){group(x,y,z,r,()=>{shape('M0 -192Q153 -51 64 148H-64Q-153 -51 0 -192Z',wood,10);box(-113,-46,226,99,k,9,19);each(5,i=>line(-37+19*i,161,-63+31*i,197+31*sin(i+t*5),cream,6))})}
 function dart(x,y,r){group(x,y,1,r,()=>{line(-123,0,0,0,ink,10);shape('M-19 -17L30 0L-19 17Z',cream,5);box(-124,-6,28,12,red)})}
 function spray(x,q){each(12,i=>dot(x+(i-6)*33*q,827-(177+141*hash(i))*sin(q*3.14),14-11*q,cream))}
 function crest(x,y,z){group(x,y,z,0,()=>{shape('M-102 -95Q0 -146 102 -95Q111 56 0 134Q-111 56 -102 -95Z',cream,9);box(-17,-88,34,173,red);box(-74,-48,148,29,red)})}
 switch(h){
 case 'east':
  hills();each(13,i=>mount(80+i*103+117*u,605+62*(i%2),1.15,1));
  mount(530+193*f,873,2.98,1);goat(1460+7*sin(69*u),851,1.25);break;
 case 'copy':
  woodwork();each(6,i=>{let x=392+i%3*556,y=285+387*Math.floor(i/3);
   group(x,y+1080*(1-sm(u,.046*i,.32+.046*i)),1,(i%3-1)*.05,()=>{
    scroll(0,0,1.1,0,'50,000','BJORN'); if(u>.55+.05*i)badge(170,76,.54,-.4)
   })});break;
 case 'climb':
  sky();tower(1420,372,red);bricks(0,587,958,556);
  group(1524,1150,1,-.76*sm(u,.02,.33),()=>{
   for(let x of [-75,75])box(x,-841,23,878,wood,6);
   each(10,i=>box(-75,-812+i*83,167,18,'#eaac63',4));
  });
  actor('X',1441-361*b,1104-385*b,2.4,-1,'angry','run');burst(962,566,(u-.32)*6);
  actor('O',585,575,3.31,1,'deadInside','pointup');dial(755,371,.52);break;
 case 'breach':
  dusk();bricks(0,0,1920,954);arch(1120,849,1.44,paper,navy);paving(822);
  each(5,i=>{let x=1183+i*190-740*sm(u,.28,.96);actor('X',x,725,2,-1,'angry','run')});
  each(3,i=>{let r=sm(u,.23+.18*i,.49+.18*i),x=861+302*i-124*f;
   actor('X',x+182*r,868-123*sin(r*3.14),2.54,-1,r?'dizzy':'angry',r?'flail':'fight',1.56*r);
   burst(x-81,684,(u-.23-.18*i)*5)});
  each(4,i=>actor('R',284+852*u-i*223,867+14*i,2.74,1,'rage','fight'));break;
 case 'bar':
  daylight();skyline(806);paving(800);for(let side of [-1,1])group(960+side*716*(1-b),0,1,0,()=>{
   c.scale(side,1);box(0,-20,1012,867,wood,14);each(6,i=>box(i*168,0,151,838,'#bd7452',6));each(3,i=>box(0,128+241*i,1033,51,navy,6))
  });
  hood(1371-1610*f,792,1.29);actor('O',1184+511*(1-b),855,3.89,-1,'rage','push');
  actor('K',570,979,3.3,-1,'terrified','flail');burst(966,459,(u-.7)*6);break;
 case 'steam':
  hall(teal);water(819);each(2,i=>{let x=524+820*i;actor('B',x,861,3.96,i?-1:1,'smug','cheer');badge(x+83,1221-534*sm(u,i*.25,.38+i*.25),.64)});
  each(19,i=>dot((i*422+620*u)%2280-130,841-412*hash(i)-257*u,136,'#e2ffff4d'));break;
 case 'whisper':
  grad(navy,teal);actor('B',433+251*f,1110,6.08,1,'smug','pointup');actor('B',1269,1098,5.98,-1,'curious');
  each(3,i=>{const q=(u*2+i/3)%1;line(822+204*q,618+i*31,881+204*q,603+45*i,cream,7)});break;
 case 'march':
  waves();dome(1583,587,1.27);woodwork(753);actor('K',744,749,3.15,1,'panic','flail');
  each(13,i=>actor('R',-1630+i*271+1607*u,918+39*(i%2),2.48,1,'deadInside','march'));break;
 case 'dispatch':
  dusk();skyline(717);paving(719);actor('K',297,851,3.64,1,'angry','pointup');
  mount(644+1619*u*u,842,3.02,1);scroll(737+1619*u*u,547,.46,-.13,'RETURN');fire();break;
 case 'delay':
  waves();each(5,i=>ship(1200+194*i-359*u,733+44*(i%2),1.05));dial(437,481,1.88);break;
 case 'bribe':
  grad('#171729',teal);each(4,i=>arch(233+i*481,756,1.19,'#574761','#17182c'));water(760);paving(797);
  actor('E',493,819,3.89,1,'smug','throw');hood(1437,808,1.65);
  group(720+520*a,575-201*sin(a*3.14),.72,osc*.25,()=>{sack(0,0,1);dot(0,-113,68,amber,7);label('$',0,-112,94,ink)});
  torch(97,807,1.49);break;
 case 'choiceboat':
  water(0);each(3,i=>topBoat(248+i*495,143+107*i+196*u,1.12,2.45,cream));
  topBoat(403+494*u,817-86*u,.87,1.43,red);topBoat(1559-317*a,647-218*b,1.35,1.52-2.57*a,amber);break;
 case 'crossing':
  waves();ship(393,728,1.21,true);group(274+900*a,795+9*osc,1,0,()=>{
   each(4,i=>actor('R',-364+i*207,4,1.88,1,'angry','push'));
   shape('M-601 -70Q-41 16 579 -81L403 135H-447Z',wood,11);flag(-440,-172,red);
   each(9,i=>{let q=sm(u,i*.077,i*.077+.29);if(q>0){let x=-408+i*101;dart(x+989*(1-q),-43-633*(1-q),2.57);burst(x,-45,(u-i*.077-.29)*9)}})
  });break;
 case 'cover':
  dusk();water(427);woodwork(851);actor('A',368,823,3,1,'panic','hug');actor('D',519,837,1.88,1,u<.81?'terrified':'curious');
  actor('R',166+790*sm(u,.31,.72),766,3.32,1,'angry',u<.68?'run':'push');
  actor('R',977+134*b,864,3.4,1,b?'dizzy':'angry',b?'flail':'push',-1.51*b);
  dart(2081-986*f,264+317*f,2.83);burst(1075,572,(u-.4)*6);dart(2170-1071*sm(u,.6,.9),400+215*sm(u,.6,.9),2.94);break;
 case 'adrift':
  dusk();water(598);each(28,i=>dot(2181*hash(i)-196+119*u,140+449*hash(i+7),181,'#54415b'));
  group(774+310*u,786,1,.06*osc,()=>{
   shape('M-650 -84Q-40 7 701 -105L540 95H-536Z',wood,12);box(-20,-241,40,233,ink);
   group(0,-235,1,1.94*sm(u,.3,.81),()=>{box(-18,-381,36,385,wood,6);flag(0,-263,red)});
   burst(0,-235,(u-.32)*6);each(4,i=>torch(-444+i*107,-46,.8+hash(i)))
  });fire();break;
 case 'plank':
  daylight();water(445);bricks(0,746,1080,390);beam(1428,739,879,-.06);
  actor('D',1826-1022*u,711+57*u,1.64,-1,'terrified','run');
  each(4,i=>actor('X',-85+i*227+439*u,894,2.53,1,'angry','run'));
  actor('O',1329-254*f,909,3.45,-1,'rage','fight');burst(954,713,(u-.57)*6);break;
 case 'dryarch':
  grad(wine,'#ffc072');skyline(756);each(8,i=>{arch(134+i*262,885,.67,paper,'#824451');torch(82+i*107,833,1.62)});
  box(0,375,1921,85,wood,7);box(0,357,1921,32,paper,6);each(3,i=>dot(1653,468+411*sm(u,.19*i,.21+.19*i),9,sea));fire();break;
 case 'span':
  dusk();skyline(586);water(609);group(0,9*sin(53*u),1,0,()=>{each(4,i=>arch(244+i*486,901,1.25,wood,navy));bricks(0,579,1920,98);
   each(3,i=>actor(['C','D','U'][i],1153+i*141-677*u,579,i===1?1.19:1.74,-1,'panic','run'));
   each(6,i=>actor('X',1625+i*159-366*u,586,1.76,-1,'angry','run'))
  });each(14,i=>dot(1920*hash(i),656+355*((u+hash(i))%1),7+12*hash(i+1),wood));break;
 case 'volley':
  daylight();water(549);bricks(0,639,563,493);beam(1261,701,1450,0);
  each(3,i=>{let start=.1+.16*i,q=sm(u,start,start+.22),r=sm(u,start+.22,start+.48),x=1053+301*i;
   N.drawChar(c,{role:'byzantine',x:123+148*i,y:628,scale:1.86,dir:1,phase:t,pose:'push',weapon:'bow',draw:q?0:1,face:'angry'});
   actor('X',x+134*r,687+664*r*r,2.25,-1,r?'panic':'angry',r?'flail':'run',1.95*r);
   if(q>0&&q<1)dart(218+i*148+(x-218-i*148)*q,501+48*q-142*sin(q*3.14),.49*(q*2-1));
   burst(x,547,(u-start-.22)*7);if(r>.54)spray(x+97,(r-.54)*2.17)
  });break;
 case 'carry':
  dusk();water(440);skyline(510);bricks(0,854,1920,374);group(1461-987*u,850-14*Math.abs(sin(t*6)),1,0,()=>{
   actor('R',256,-103,2.62,-1,'dizzy','flail',-.49);actor('C',0,0,3.12,-1,'angry','push')
  });fire();break;
 case 'clock':
  daylight();skyline(689);paving(710);bell(389,349,1.46);each(4,i=>actor('R',1528+143*i,753,1.99,-1,'terrified'));
  actor('O',865+210*f,886,4.4,1,u<.43?'deadInside':'rage',u<.43?'idle':'fight');crown(865+210*f,324,.94,.25);break;
 case 'charge':
  hills();each(8,i=>actor('R',196+128*i,731,1.91,1,'panic','push'));
  each(9,i=>{let x=1634+253*i-1874*u;actor('X',x,870+38*(i%2),3,-1,'rage','run');crest(x-124,684+38*(i%2)+11*sin(i+t*8),.9)});
  fire();break;
 case 'break':
  grad('#3c2645','#ffbb73');paving(706);each(5,i=>{let q=sm(u,.17+i*.115,.42+i*.115);
   actor('R',896-157*i-367*q,738+i*43,2.62,1,q?'dizzy':'angry',q?'flail':'push',-1.47*q);
   actor('X',1292+i*184-643*a,737+i*45,2.82,-1,'rage','fight')});
  for(let j of [-1,1])group(922+318*j*b,614-228*sin(b*3.14)+599*b*b,1,j*b*3,()=>{
   c.scale(j,1);shape('M0 -155L121 -119V-4Q98 106 0 161L23 44L-4 -19L38 -72Z',red,10)
  });burst(921,545,(u-.31)*4);break;
 case 'bjornfall':
  hills();mount(1331-1955*u,628,2.15,-1);let fall=sm(u,.49,.78);
  actor('B',933-297*fall,853-172*sin(fall*3.14),3.57,1,fall?'dizzy':'rage',fall?'flail':'fight',-1.51*fall);
  mount(2238-2264*u,944,3.27,-1);burst(951,624,(u-.48)*6);break;
 case 'returning':
  hills();each(14,i=>mount(-987+162*i+990*u,561+54*(i%2),1.28,1));flag(433+851*u,497,red);
  each(4,i=>mount(-293-442*i+2030*u,849,2.84,1));goat(659+1001*u,933-38*Math.abs(sin(29*u)),.81);break;
 case 'relief':
  daylight();skyline(557);paving(566);each(6,i=>{let q=sm(u,.09+.113*i,.32+.113*i),x=531+207*i;
   actor('X',x+228*q,829-146*sin(q*3.14),2.69,-1,q?'dizzy':'angry',q?'flail':'fight',1.56*q);
   burst(x-56,641,(u-.09-.113*i)*7)});
  each(7,i=>{let x=156+1661*u-264*i;mount(x,758+143*(i%2),i%2?2.36:1.94,1);if(i%3===0)flag(x-88,472,red)});break;
 case 'ultimatum':
  dusk();water(576);ship(1009,587,1.13);woodwork(875);actor('K',315,864,3.87,1,'deadInside');
  actor('E',1578,874,3.97,-1,'smug','pointup');scroll(1221-368*f,711,1.02,.06,'PASSAGE','ONE SEAT');break;
 case 'contract':
  woodwork();scroll(925,455,2.54,.02,'UNTIL SUNRISE','BREAD FOR PASSAGE');loaf(318,755,1.38);
  group(1221,485,.6+.46*(1-b),-.1,()=>{box(-244,-75,488,131,teal,9,15);label('1 / 1',0,0,86,cream)});break;

 case 'runner':
 street();zoom(950,600,1.13);actor('B',-50+1270*u,837,3,1,'angry','run');hood(691+1234*u,810,1.45);badge(712+886*min(.65,u),537+246*sm(u,.29,.6),.53,t*3);break;
 case 'token':
 tile();each(33,i=>dot(1920*hash(i),1011*hash(i+3),9+hash(13+i)*23,'#422934'));badge(940,430,2.1+.95*f,.35-.53*a);star(1111,619,.6+.35*osc);break;
 case 'bite':
 rays('#26799a',navy);actor('B',744,1368,9,1,'smug','pointup');badge(1336-340*f+210*b,619-65*f,1.3,osc*.19);burst(1001,539,(u-.39)*7);break;
 case 'twin':
 grad('#853345','#390d2f');shape('M0 0 H1120L801 1080H0Z',teal,13);actor('K',392,859,4,1,'terrified','flail');actor('B',1530,842,4,-1,'curious','throw');badge(788,505,1.45,-.24);badge(1204,1102-596*f,1.46,.21);burst(1168,503,(u-.43)*5);break;
 case 'line':
 dusk();bricks(0,275,1950,567);arch(1513,837,1.3,paper,navy);paving();each(6,i=>{let x=-120+i*228+356*u;actor('B',x,805,2.35,1,'smug','march');badge(x+74,691,.4)});actor('L',1700,843,3.3,-1,'dizzy','flail');break;
 case 'seal':
 woodwork();for(let j=0;j<6;j++)scroll(388+j*208,485-93*sin(j*.59)+400*(1-sm(u,.06*j,.33+.06*j)),1.39,(j-2.5)*.24,'TRANSFER','NIKETAS');break;
 case 'ink':
 grad('#2c2039','#7a5852');for(let j=0;j<9;j++)box(213*j,-30,38,805,ink);actor('N',873,874,4.6,1,'smug','fight');woodwork(701);each(14,i=>{scroll(320,748-39*i,.93,-.03);if(i<13*a)scroll(1470,749-39*i,.9,.04)});scroll(898,718,1,-.06,'TO THE PORT');group(1004+sin(21*t)*40,673,1,-.46,()=>shape('M0 0 Q32 -331 277 -316 Q256 -86 0 0Z',cream));break;
 case 'pigeon':
 daylight();skyline(811);for(let i of [0,1510])bricks(i,-30,421,1199);for(let j=0;j<5;j++)box(399+280*j,-40,43,1212,'#44384a',8);bird(399+1135*a,604-182*a,1+1.74*a);break;
 case 'roof':
 daylight();skyline(729,-360*u);each(7,i=>{let x=i*546-896*u,y=810-158*hash(i+5);box(x-207,y,420,590,'#d89062',8);shape('M'+(x-260)+' '+y+'l251 -143 276 143Z','#963c38');});dome(1799-351*u,806,1.65);bird(183+1040*u,247+91*osc,1.13);break;
 case 'laundry':
 grad('#85d4c9','#3b7886');each(4,i=>arch(196+i*508,752,1.27,cream,'#509fa6'));paving(731);rope(-10,187,1920,126);each(6,i=>{box(57+i*338,179-i*9,190,227,i%2?cream:'#e6ebf1',6,12)});actor('B',350,831,3.5,1,'panic','pointup');actor('B',1830-1186*u,859,3.2,-1,'smug','march');break;
 case 'mirror':
 grad('#3b4871','#a58888');oval(1280,469,380,438,amber,15);oval(1280,469,342,401,'#9fcfd6',11);actor('B',1287,795,4.32,-1,'smug','cheer');actor('B',535,921,3.5,1,'dizzy','pointup');line(1172,366,1353,201,'#ffffff70',39);line(1228,387,1413,217,'#ffffff70',12);zoom(960,480,1+.1*a);break;
 case 'ropes':
 dusk();skyline(913);for(let d of [-1,1]){let x=960+d*456;box(x-335,-40,670,182,wood,8);bell(x,327,1.36);box(x-240,691,480,100,ink,4,18);label(d<0?'1  •  CLOCK OUT':'2  •  PALACE',x,742,49,d<0?cream:amber);if(d>0&&u<.45)box(960,-80,1000,1210,'#1a1624d9')}break;
 case 'empty':
 dusk();skyline(506);water(501);group(790,743,1.6,-.09,()=>{box(-991,-63,1127,160,wood,6);each(9,i=>box(i*125-987,-82,120,196,'#ae623b',5));for(let x of [-414,21])box(x,-206,54,339,wood,7)});actor('G',220,824,3.89,1,'deadInside','pointup');each(3,i=>bird(1331+125*i,306+70*i,.44));break;
 case 'tray':
 woodwork();oval(915,485,777,376,ink,8);oval(915,454,745,332,'#aaa4a6',8);each(6,i=>{let x=477+(i%3)*438,y=346+224*Math.floor(i/3);oval(x,y,176,83,cream,7);if(i>u*7-1)loaf(x,y,1.14);else badge(x,y,.65,.21)});break;
 case 'flour':
 tile('#a3563e');each(113,i=>dot(384+1109*hash(i),1029*hash(i+101),2+16*hash(i+55),'#fff8db5e'));each(6,j=>each(7,i=>{if(i<1+u*7)group(418+j*216+26*(i%2)+38*sin(j),947-143*i,1,-.15+.29*(i%2),()=>{oval(0,0,29,39,cream);oval(0,63,23,18,cream)})}));break;
 case 'stairs':
 grad('#17142c','#674344');each(14,i=>{let y=170+51*i;box(i*141-40,y,146,1000,'#87645c',6);box(i*141-43,y,155,27,'#d4a07b',5)});actor('B',112+1181*u,196+428*u,2.08,1,'curious','run');actor('K',-179+1109*u,89+405*u,2.18,1,'panic','run');for(let x of [889,1694]){glow(x,276,'#ffac57dc',297);box(x-16,255,32,133,wood,9);torch(x,258,.6)}break;
 case 'shadow':
 grad('#141426','#326573');water(786,'#174052');arch(940,884,1.9,'#594552','#122633');actor('L',939,961,5.39,1,'terrified','flail');group(940+507*a,986+459*a,2.1,-a,()=>hood(0,0,1.36));glow(1305,768,'#f7a1416a',533);break;
 case 'cup':
 rays('#865442','#341e31');actor('K',470,1217,7,1,'panic','flail');group(1311,467,1.02+.25*f,osc*.09,()=>{oval(212,10,104,103,cream,10);oval(216,7,57,57,wine);box(-222,-111,441,321,cream,10,53);oval(0,-113,221,63,'#48242a',10);label('TRUST',0,53,68,wine);line(-147,105,132,1,red,18)});break;
 case 'lookout':
 waves();tower(449,686,red);actor('G',451,681,3.4,1,'panic','pointup');each(4,i=>ship(1033+i*255-185*u,621+i*61,.92));break;
 case 'fleet':
 dusk();water(298,'#23476a');each(29,i=>{let r=Math.floor(i/8),z=.4+r*.178;ship((i%8)*312-101+210*u-43*r,384+r*169,z)});break;
 case 'captain':
 dusk();water(588);woodwork(821);box(380,-10,64,861,wood,8);rope(414,10,85,815);shape('M428 0 H1065Q822 279 1067 479H433Z',cream);box(682,24,80,425,red);box(551,128,338,75,red);actor('E',1410,978,5.68,-1,'smug','pointup');break;
 case 'pierboy':
 waves();for(let j of [-1,1])group(960,489,1,0,()=>shape('M'+(j*143)+' 0L'+(j*912)+' 684H0V0Z',wood,3));each(9,i=>line(842-i*74,531+i*62,1081+i*74,531+i*62,ink,6));actor('B',961,724,2.64,1,'curious','pointup');break;
 case 'card':
 rays('#2e5478','#63adbe');each(6,i=>scroll(265+(i%3)*401,-221+564*sm(u,i*.08,.36+i*.08)+Math.floor(i/3)*339,.83,.03*i,'BJORN','TRANSFER'));actor('B',1572,917,4.8,-1,'deadInside','pointup');break;
 case 'ferry':
 dusk();water(639);group(947+77*u,705,1,.034*osc,()=>{box(-740,-784,38,808,wood,6);flag(-725,-471,red);crowdOnBoat();actor('A',54,-39,3,1,'panic','cheer');actor('D',229,-151-224*f,1.59,1,'terrified','flail');shape('M-998 -152 Q-572 -57 951 -139L771 160 H-774Z',red,13);line(-841,-21,838,-21,amber,18)});break;
 case 'dad':
 grad('#182a52','#b85a59');water(719);ship(415,699,1.36,true);zoom(1355,435,1+.29*a);actor('G',1322,1189,7.43,-1,'terrified','idle');oval(1230,468+211*b,14,23,'#7cdcff',3);break;
 case 'boatorder':
 dusk();water(443);flag(113,671,red);woodwork(844);actor('K',568,877,4.81,1,'angry','pointup');actor('R',1551-328*f,824,3.27,-1,'curious','march');ship(1093+300*u,558,.68,true);break;
 case 'row':
 grad('#f29358','#efc071');water(510);group(142+232*u,708,.96,.038*osc,()=>{each(6,i=>actor('L',122+i*224,-32,1.96,1,'panic','push'));shape('M-91 -110H1461L1318 90H80Z',red,9);each(6,i=>beam(111+i*224,31,411,1.22+.42*sin(10*u)))});break;
 case 'wheel':
 waves();actor('E',407,982,5.6,1,'panic','flail');group(1268,553,1,1.95*a,()=>{dot(0,0,298,wood,14);dot(0,0,234,'#366881',14);each(8,i=>group(0,0,1,.7854*i,()=>box(-21,-391,42,402,'#c88845',8,16)));dot(0,0,75,amber,12)});break;
 case 'jam':
 water(0);for(let d of [-1,1])group(960,200,1,0,()=>{c.scale(d,1);shape('M181 -244 L170 70L521 340L659 925H1050V-244Z','#af8c61',9)});each(15,i=>group(960+(i%3-1)*(102+Math.floor(i/3)*55),122+Math.floor(i/3)*188+240*(1-a),1,i===1?1.36:0,()=>{oval(0,0,48,89,wood,6);box(-61,-27,122,64,cream,5);label('+',0,1,71,red)}));break;
 case 'fog':
 waves();ship(956,790,1.73,true);each(33,i=>{c.globalAlpha=.73;dot(hash(i)*2444-210+488*a,577+340*sin(i),201+hash(i+9)*162,'#92848b')});c.globalAlpha=1;break;
 case 'shore':
 dusk();water(532);bricks(1180,745,786,480);shape('M0 585H907L758 809H0Z',red);beam(993,663,647,.22);actor('A',385,590,3,1,'panic','pointup');each(3,i=>actor('D',551+442*u+i*212,566+96*u+45*i,1.54,1,'curious','run'));break;
 case 'hug':
 grad('#693e6b','#ffb563');dot(923,526,359,'#ffdf7b');water(742);woodwork(812);actor('G',1323-304*f,829,4,-1,'delight','hug');actor('D',108+776*f,822-201*b,1.92,1,'delight','hug');burst(952,538,(u-.55)*3);break;
 case 'plunge':
 dusk();water(592);woodwork(831);box(1192,595,733,580,'#23597b');actor('O',630+158*f,829,3.7,1,'smug','throw');actor('X',1052+647*a,829-1523*a+1930*a*a,3,-1,'panic','flail',a*4.2);burst(904,625,(u-.19)*6);break;
 case 'splash':
 grad('#167993','#102743');each(34,i=>{let x=hash(i)*2020;oval(x,(1280+hash(i+1)*1024-u*821)%1160,11+i%20,15+i%20,'#9fe1f433',3)});actor('X',966+62*osc,282+738*u,3.17,-1,'dizzy','flail',.41+u*.6);each(8,i=>group(200+hash(i)*1570-348*u,130+hash(i+86)*734,.49,0,()=>{shape('M58 0L140 -47V47Z',amber);oval(0,0,87,42,'#f78c53',6);dot(-51,-6,11,ink)}));break;
 case 'embers':
 grad('#4b2735','#cc6343');group(560,896,1,-.36,()=>{box(-652,-178,1194,351,red,13,83);oval(536,0,152,184,amber,11);oval(674,0,192,128,cream,10)});each(38,i=>{let k=hash(i);box(1920*k,Math.min(365+k*270,1180*u-798*hash(i+91)),21,15,i%3?'#45303e':'#ffbd68',0,6)});break;
 case 'inferno':
 grad('#381937','#ff8d36');skyline(713);each(14,i=>torch(161*i-94,673+46*sin(i),1+2*a*hash(i)));paving(670,navy);actor('K',930,817,2.31,1,'terrified','flail');fire();break;
 case 'dry':
 grad('#7a2330','#ffae62');paving();actor('K',424,844,4.18,1,'dizzy','hug');actor('D',1409,853,2.45,-1,'curious','throw');group(772,624,1.32,2.1*a,()=>bowl(0,0,1.6));group(1245-144*f,690,1,-.17,()=>{line(-66,0,0,-97);line(66,0,0,-97)});break;
 case 'well':
 dusk();bricks(0,388,1970,963);actor('A',452,876,4.5,1,'panic','pointup');oval(1350,762,370,95,ink,13);oval(1350,723,379,88,'#c48161',9);oval(1350,720,304,56,navy,7);for(let i=0;i<6;i++)oval(892+i*64,831-i*21,18,13,cream);break;
 case 'bucket':
 grad('#1e1b38','#246680');for(let x of [148,1684]){bricks(x-173,-9,375,1110)}water(794);glow(933,324,'#d4eaff88',602);group(948+84*osc,860-413*Math.abs(2*u-1),2.4,.13*osc,()=>{rope(0,-160,0,-544);bowl(0,0,1,u>.5?'#ab6a37':wood)});each(13,i=>dot(805+hash(i)*330,845-303*b+127*hash(i+19),8,'#85f9ff'));break;
 case 'relay':
 grad('#9a4940','#ffa248');skyline(746);paving(754);each(7,i=>actor(['A','C','G','N','D','K','B'][i],152+i*267,836,i===4?1.55:2.51,1,'panic','push'));each(4,i=>bowl((553*i+719*u)%2200-130,664+26*sin(t*9+i),.82,'#b67642'));break;
 case 'smother':
 street();each(4,i=>torch(1216+i*115,795,1.65*(1-b)+.014));actor('N',717,844,3.65,1,'dizzy','throw');group(894,483,1.23,1.81*f,()=>bowl(0,0,1));if(u<.77)each(30,i=>dot(998+452*a*hash(i),498+278*hash(i+14)*a,14*f,'#66dcf7'));if(b>.65)each(5,i=>actor('C',1016+i*172,841,1.61,-1,'delight','cheer'));break;
 case 'pass':
 woodwork();scroll(769,465,2.22,-.13,'FAMILY PASS','EVERYONE');actor('K',1566,996,4.95,-1,'smug','fight');if(b>0)group(768,479,b,-.16,()=>{box(-315,-71,630,142,teal,9,21);label('APPROVED',0,0,78,cream)});break;
 case 'stream':
 daylight();bricks(-1,86,1935,841);arch(937,857,1.48,paper,navy);paving();for(let d of [-1,1])hatch(940+(145+331*f)*d,813,1.08);if(u>.25){actor('C',942+380*b,817,1.58+1.45*b,1,'panic','run');actor('U',892+380*b,660-103*b,1.28+1.08*b,1,'terrified','hug',-.34)}break;
 case 'dogs':
 rays('#ffe37c','#e07839');oval(985,793,456,62,'#5f303577');dog(541+299*f,776,3.58,1);if(b>0)group(1510,303,b,.15,()=>{dot(0,0,165,teal,12);label('+1',0,0,138,cream)});break;
 case 'lane':
 street();each(10,i=>actor('X',1644-956*u+237*i,722+112*(i%2),2.28+.43*(i%2),-1,'angry','run'));each(3,i=>actor('C',511-717*u+i*183,873,2.1,-1,'panic','run'));break;
 case 'cart':
 daylight();skyline(694);group(970,618,1,.218,()=>{box(-1320,0,2700,981,'#a8614d');line(-1150,0,1107,0);let x=-698+1440*u*u;actor('B',x,-101,2.76,1,'panic','flail');wagon(x,0,1.27);each(4,i=>loaf(x+113*i-157,-239-58*hash(i)-29*osc,.72))});break;
 case 'crash':
 street();wagon(951,784,1.4);actor('B',1066,530,2.91,1,'deadInside','pointup');for(let d of [-1,1])actor('X',960+d*(344+233*f),763,2.78,-d,'dizzy','flail',d*(.4+f));each(7,i=>loaf(106+i*287,24+775*sm(u,.03*i,.4+.07*i),.72));burst(947,533,u*3);break;
 case 'door':
 hall(navy);for(let d of [-1,1]){actor('R',934+d*371,761,3.3,-d,'angry','push');group(960+919*d*(1-f),0,1,0,()=>{c.scale(d,1);box(0,-50,991,936,'#89353b',13);each(7,i=>box(i*138,16,130,741,'#a75239',6));dot(145,469,77,amber,9);dot(145,469,45,wine,6)})}actor('K',847,1013,4.59,1,'terrified','flail');burst(960,305,(u-.43)*6);break;
 case 'locks':
 tile();arch(978,851,1.5,'#7e839b',ink);actor('N',941+379*b,825,2.55+1.46*b,1,'smug','march');each(7,i=>box(689+94*i-685*f,123,25,721,'#65717b',6));actor('L',363,856,3.45,1,'smug','throw');group(570,559,1,f*.85,()=>{dot(-77,0,49,amber,8);dot(-77,0,23,ink);box(-33,-16,166,32,amber,6);box(94,3,34,52,amber,6)});break;
 case 'letter':
 hall('#74365a',2);actor('N',540,865,4.42,1,'smug','pointup');scroll(1357,917-446*f,1.75,-.08,'EVACUATE','THE EMPEROR');break;
 case 'throne':
 hall('#89413b');group(960,812,1,0,()=>{box(-263,-674,526,683,amber,12,90);box(-219,-621,438,597,red,7,48);for(let d of [-1,1])box(232*d-57,-235,114,253,amber,8,19)});actor('N',532+436*f,826-56*f,3.69,1,b?'panic':'smug',u<.44?'march':'idle');actor('R',1570,817,2.76,-1,'curious','pointup');break;
 case 'cushion':
 rays('#54264b','#ea995a');oval(518,563,338,155,wine,11);label('?',510,354,202,amber);actor('O',1384,911,4.38,-1,'delight','idle');crown(1383,357+53*f,.94,.22);break;
 case 'bag':
 dusk();skyline(717);paving(720);actor('O',555,875,4.1,1,'smug','pointup');actor('K',1509,842,3.36,-1,'terrified','idle');oval(1004,756,184,61,wood,9);box(822,514,365,251,'#d19c5b',9,41);oval(1003,509,185,58,ink,8);break;
 case 'sack':
 tile(wine);actor('O',520,851,4.12,1,'delight','throw');actor('K',1264,764+504*f,3.17,-1,'panic','flail');sack(1264,841,1.68,a*.06);break;
 case 'barrow':
 dusk();bricks(0,261,1977,562);arch(1300,828,1.33,cream,navy);paving();actor('R',1602,828,3.25,-1,'deadInside','idle');group(199+896*u,838,1,0,()=>{actor('B',-324,0,2.91,1,'smug','push');sack(0,-144,1.11,.08*osc);wagon(0,0,1.2)});break;
 case 'hood':
 hall(teal,2);actor('L',1550,837,3.2,-1,'curious','pointup');actor('B',346,844,3.51,1,'smug','throw');sack(729+213*a,813-191*sin(Math.PI*a),1.29,.23*a);woodwork(811);break;
 case 'scale':
 grad('#53323b','#cb8548');box(912,174,94,734,wood,11);group(954,315,1,.21*a,()=>{beam(0,0,1403,0);for(let j of [-1,1]){rope(605*j,0,605*j-180,391);rope(605*j,0,605*j+180,391);oval(605*j,393,246,49,amber,8)}sack(-604,391,.96);wagon(613,390,.85)});dot(960,315,58,amber,8);break;
 case 'chest':
 woodwork(0,'#5c3434');box(515,303,937,459,'#b76b3c',14,40);for(let d of [-1,1])box(947+d*339,301,81,465,amber,8);box(518,434,921,49,ink);label('VENICE',976,603,98,cream);c.beginPath();c.rect(0,0,1920,1080);c.ellipse(778+327*a,518,683,352,-.1,0,6.284);c.fillStyle='#201425';c.fill('evenodd');break;
 case 'dogsave':
 tile(wine);each(8,i=>torch(1287+i*84,819,1.78+hash(i)));paving();dog(1321-940*a,806,2.1,-1,true);fire();break;
 case 'paw':
 rays('#246773','#4ec3bd');dog(853,836,3.9);group(1035,40+608*f,1,osc*.085,()=>{dot(0,0,88,amber,9);star(0,0,1.36)});burst(1035,637,(u-.43)*4);break;
 case 'tear':
 tile(teal);for(let d of [-1,1])group(960+d*(378+295*(1-a)),460,1,0,()=>{box(-374,-288,748,576,paper,8);label(d===1?'PAYMENT':'EVACUATE',0,-142,73,ink);each(4,i=>box(-284,-36+i*51,560-i*46,12,wood));label(d===1?'NIKETAS':'IMPERIAL ORDER',0,215,49,red)});if(u>.63){dot(960,491,93,red,9);star(960,491,1.4);burst(960,499,(u-.68)*4)}break;
 case 'receipt':
 grad('#38436c','#ea8670');actor('K',499,957,5.13,1,'deadInside','pointup');group(1361,475,1,.2-.4*a,()=>{scroll(0,-161,1.04,0,'RESIGNATION');scroll(0,151,1.04,0,'INVOICE','NIKETAS')});break;
 case 'alarm':
 grad(navy,wine);each(5,i=>{hatch(i*411+122,686,.94);if(i<5*f)actor('R',127+i*418,690,2.14,1,'angry','run')});rope(790,0,790,446+164*f);dot(790,446+164*f,49,amber,8);actor('L',1004,944,4,-1,'panic','pointup');burst(802,213,(u-.28)*3);break;
 case 'hall':
 hall('#783654',4);each(6,i=>actor('B',477+208*i,725,2.29,i<3?-1:1,'panic','idle'));for(let d of [-1,1])actor('R',960+(931-323*f)*d,927,3.28,-d,'dizzy','run');break;
 case 'count':
 rays(navy,'#3383a6');each(6,i=>{let x=142+i*212;actor('B',x,579,2,1,'deadInside');label(i+1,x,234,70,cream)});actor('B',2150-590*f,892,4.17,-1,'delight','pointup');label('7',1584,131,117,amber);break;
 case 'brawl':
 hall('#89574b',4);actor('O',451,843,3,1,'angry','push');actor('B',1253-595*f+258*b,822-295*sin(b*3.14),2.81,-1,'dizzy','flail',b*1.6);sack(1280,841,.69,1.28);each(2,i=>{let q=sm(u,.39+i*.17,.69+i*.23);actor('B',1725+i*211-503*u-118*q,823-83*q,2.61,-1,'panic','flail',-q*1.48)});burst(573,652,(u-.4)*7);break;
 case 'swing':
 tile();paving(710);sack(189,802,.89,.73);actor('K',299+1102*f,779,2.75,1,'panic','flail',1.4*f);actor('L',1487+155*b,819-109*b,3,-1,'panic','flail',1.55*b);burst(1426,721,(u-.45)*6);break;
 case 'steps':
 grad(wine,'#ea915d');each(11,i=>{box(i*182,838-i*58,187,993,'#ebb979',6);box(i*182,838-i*58,187,26,red)});actor('N',294+1064*u,780-335*u,2.44,1,'smug','run');scroll(403+1069*u,603-339*u,.43,-.24);break;
 case 'speech':
 daylight();for(let i of [0,1521])bricks(i,0,443,861);actor('N',960,872,5.09,1,'rage','pointup');scroll(703,614,1,.06,'MY SPEECH');bricks(0,729,1933,401);flag(303,676,red);break;
 case 'crowd':
 daylight();skyline(620);paving(620);crowd(10,763,'idle');actor('A',861,940,4.87,1,'angry','pointup');bowl(1133,847,1.71);break;
 case 'hands':
 grad('#4c8db0','#ffd577');skyline(568);paving(603);each(4,j=>each(10,i=>{let k=10*j+i;actor(['D','C','U','A'][k%4],56+i*210+47*(j%2),579+j*112,1.39+.37*j,1,k<48*u?'delight':'curious',k<48*u?'cheer':'idle')}));break;
 case 'horizon':
 daylight();skyline(846);water(848);each(4,i=>{torch(1220+i*184,684,1.29);each(8,j=>{let q=(j/8+.32*u)%1;dot(1203+i*184+201*q,650-632*q,63+q*89,'#41304788')})});flag(281,603,red);flag(1242,651,cream);break;
 case 'dust':
 daylight();paving(613,'#c68251');each(7,i=>{actor('R',100+112*i+509*f,690,1.83,1,'rage','fight');actor('X',1832-i*115-508*f,691,1.9,-1,'angry','fight')});flag(474+348*f,489,red);flag(1481-337*f,476,cream);cloud(845-695*a,457-132*a,3*a+.1);break;
 case 'save':
 grad('#5a3e58','#ffb765');paving(748,'#c58457');cloud(-240,427,1.14);cloud(1508,308,1.68);actor('G',314+503*f,823,3.83,1,'angry','hug');actor('B',1405-305*b,822,3.6,-1,b>.5?'curious':'dizzy','flail',1.51*(1-b));break;
 case 'retreat':
 dusk();paving(664);for(let d of [-1,1])each(5,i=>actor(d>0?'X':'R',960+(749-260*f+i*143)*d,770,2.3,-d,'terrified',u<.39?'run':'idle'));group(936,350,1.55,.25*osc,()=>{shape('M-130 -95 Q0 35 175 -80 Q95 161 -130 -40Z',amber,9);box(-166,-114,45,98,cream,5,9)});break;
 case 'flag':
 grad('#434260','#df8b64');paving();actor('E',1583-648*a,838,3.51,-1,'terrified','march');group(1452-648*a,789,1,.07*osc,()=>{box(-11,-698,22,742,ink);shape('M0 -684Q-163 -726 -407 -648L-418 -417Q-242 -483 0 -456Z','#fff9db',8)});cloud(1589+666*a,474,1.31);break;
 case 'chair':
 hall('#347476',2);actor('K',280,826,3.56,1,'smug','pointup');actor('E',1661,830,3.54,-1,'curious','idle');group(742,1420-594*f,1,0,()=>{box(-123,-339,245,220,wood,9,32);box(-146,-183,290,53,amber,9);for(let d of [-1,1])box(105*d,-137,33,136,wood,7)});actor('A',1040,1420-601*b,3.21,-1,'curious','idle');break;
 case 'bread':
 grad('#854331','#f8a542');arch(483,790,1.32,paper,ink);each(5,i=>torch(282+i*93,758,.93));actor('A',1308,968,5,-1,'smug','throw');woodwork(774);loaf(1253-477*a,781-161*sin(a*3.14),1.98);break;
 case 'plates':
 woodwork();oval(947,498,688,375,navy,13);oval(947,463,661,351,paper,9);oval(947,463,541,265,'#dfa47b',7);dot(929+49*osc,509,101,'#d89237',7);each(6,i=>dot(889+(i%3)*40,474+51*Math.floor(i/3),9,wood));for(let d of [-1,1])dot(911+49*d,368-25*b,22,ink);break;
 case 'rats':
 grad('#b96d50',cream);actor('E',591,908,4.91,1,'terrified','flail');woodwork(712);oval(836,726,329,67,cream,9);group(892+1071*a,709-26*Math.abs(sin(t*13)),1,0,()=>{line(-291,-52,0,-43,'#6d4246',14);oval(0,-72,142,83,'#827682',9);dot(85,-150,49,'#bf929b',8);dot(94,-89,16,ink);dot(179,-60,69,'#db923f',7)});break;
 case 'offer':
 daylight();water(650);actor('K',315,849,4.1,1,'angry','pointup');actor('E',1618,848,3.93,-1,'curious','idle');ship(1007-111*u,679,.94,true);woodwork(822);each(5,i=>loaf(643+i*147,785+27*sin(i),.92));break;
 case 'tentvote':
 grad('#7f3440','#e2a561');each(9,i=>line(959,-15,234*i,798,'#764045',14));paving();actor('E',943,718,3.12,1,'panic','flail');each(6,i=>actor('X',183+i*292,852,2.31,i<3?1:-1,'curious',u>i*.13?'cheer':'idle'));break;
 case 'hourglass':
 grad(navy,'#824353');group(611,454,1,0,()=>{shape('M-229 -322H229L22 0L229 322H-229L-22 0Z','#95cad6',12);let q=1-a;shape('M0 0L'+(-179*q)+' '+(-271*q)+'h'+358*q+'Z',amber,0);shape('M-216 310L0 '+(309-227*a)+'L216 310Z',amber,0);if(q)line(0,0,0,251,amber,9);for(let d of [-1,1])box(-281,d*324-22,562,45,wood,9,15)});actor('D',2065-719*a,841,3.26,-1,'panic','run');scroll(1937-724*a,598,.46,.27);break;
 case 'accord':
 dusk();skyline(774);paving(748);actor('E',736,988,5.41,1,'deadInside','pointup');flag(1427,638,cream);break;
 case 'boats':
 dusk();water(348,'#173753');each(5,i=>{let x=((i*466+694*u)%2430)-247;group(x,484+326*(i%2)+12*sin(t+i),.84,-.04*osc,()=>{each(4,j=>actor(j%2?'U':'C',-133+j*88,-7,1.07,1,'curious','idle'));shape('M-244 -31Q0 6 231 -43L167 58H-157Z',wood,8);dot(159,-78,17,amber);glow(159,-89,'#ffa931a1',76)})});break;
 case 'loaves':
 dusk();water(531);woodwork(806);actor('R',422,806,3.65,1,'curious','hug');actor('A',968,826,3.79,-1,'delight','cheer');actor('X',1491,806,3.6,-1,'curious','hug');for(let d of [-1,1]){group(959+d*(24+307*a),563,1,0,()=>{c.scale(d,1);c.beginPath();c.rect(0,-174,232,348);c.clip();loaf(0,0,1.8)})}break;
 case 'refund':
 daylight();skyline(705);paving(800);actor('O',520,837,3.95,1,'dizzy','throw');actor('K',1485,838,3.7,-1,'delight','hug');crown(522+767*a,455-244*sin(a*3.14)+110*a,1,.38*osc);break;
 case 'sunrise':
 grad('#b15366','#ffe8ac');dot(984,589-248*a,249,cream);skyline(750);water(749);each(6,i=>ship(159+i*302+u*71,805+i%2*61,.46,true));fire();break;
 case 'decline':
 grad('#192843','#327482');box(163,74,1585,819,ink,8,35);box(207,119,1499,725,'#f2f6ff',6,12);label('WEEKEND CHECK-IN',963,264,79,navy);label('Sunday   •   08:00',964,427,61,navy);for(let d of [-1,1]){box(762+d*319,582,410,133,d<0?teal:red,6,23);label(d<0?'ACCEPT':b>.88?'DECLINED':'DECLINE',968+d*319,653,53,cream)}group(673+649*a,737-80*a,1,0,()=>shape('M0 0L16 122L51 84L113 79Z',cream));burst(1304,637,(u-.73)*5);break;
 case 'poster':
 dusk();skyline(808);paving();each(3,i=>group(345+i*611,460+115*(i%2)-660*(1-sm(u,.03+i*.14,.23+i*.14)),.93,.12*(1-i),()=>{
 box(-307,-385,614,739,paper,12,9);label('WANTED',0,-288,87,wine);oval(0,-24,203,197,'#ddad75',9);actor('K',0,153,2.18,1,'terrified','idle');label('500 GOLD',0,254,66,ink);dot(0,-359,14,navy)}));actor('R',-317+2521*u,960,3.2,1,'angry','run');break;
 default: throw Error('Unknown 1204 shot: '+h);
 }
 c.restore();
 function crowdOnBoat(){each(8,i=>actor(i%2?'C':'U',-731+i*185,-39,1.64+hash(i),1,'terrified','idle'))}
}
