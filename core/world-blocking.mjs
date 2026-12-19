// Shared opt-in contract for script prompts, editor, validation and lazily loaded world renderer.
export const WORLD_SETS={diner:'Quán ăn',repair:'Tiệm sửa đồ',street:'Phố',lane:'Ngõ',alarm:'Cuối phố'};
const entries=[
 ['wake_bench','Tỉnh dậy trên ghế','diner'],['wear_jacket','Mặc áo từ ghế','diner'],['show_badge','Cầm thẻ có ảnh','diner'],
 ['exit_diner','Đi ra cửa','diner'],['show_route','Xem phiếu lộ trình','street'],['show_deadline','Xem giờ giao','street'],
 ['run_crowd','Chạy qua người đi đường','street'],['slip_hold','Trượt nhưng giữ đồ','lane'],['arrive_repair','Tới tiệm sửa','repair'],
 ['return_letter','Gõ cửa và nhận trả thư','repair'],['point_address','Chỉ địa chỉ gửi','repair'],['show_alarm','Đèn báo chớp','alarm'],
 ['flip_letter','Lật phiếu bên ngoài','lane'],['show_warning','Xem lời cảnh báo','lane'],['choose_path','Nhìn hai lựa chọn','street'],
 ['call_crowd','Gọi một người quay lại','street'],['show_timer','Xem đồng hồ','street'],['choose_crowd','Chọn dẫn người đi','street'],
 ['clear_street','Dẫn người cuối cùng ra','street'],['show_clear','Phố trống, báo động','alarm'],['accept_letter','Trao thư, đóng dấu','diner'],
 ['carry_and_follow','Nhặt túi rồi đi theo','street'],['lift_shutter','Kéo cửa cuốn bị kẹt','repair'],['show_stamp','Cho thấy dấu hoàn tất','diner'],['stamp_open_envelope','Đóng dấu, bóc niêm phong rồi mở thư','diner'],
 ['show_at_door','Cầm vật đứng ở cửa','diner'],['point_at_mark','Chỉ vạch đánh dấu trên tường','repair'],
 ['count_people','Đếm từng người đi qua cửa','diner'],['assist_up','Bỏ vật lại và đỡ người lên bậc','street'],
 ['pocket_and_leave','Cất đồ vào túi áo rồi quay đi','street'],['pull_from_window','Nắm tay kéo người qua cửa sổ','repair'],['talk_at_counter','Vai phụ nói ở quầy','diner'],['sit_bench','Ngồi lại ghế','diner'],['flip_clock','Lật úp đồng hồ','diner']
];
entries.push(['receive_key','Nhận chìa khóa','repair'],['open_locker','Mở tủ bằng chìa','repair'],['reset_clock','Hiện đồng hồ về 0 rồi bắt đầu lại','diner'],
 ['turn_clock_down','Lật úp đồng hồ bằng tay','diner'],
 ['find_parked_bike','Phát hiện xe dựng bên lan can','street'],
 ['companion_waves','Người đồng hành vẫy tay','street'],
 ['knock_with_companion','Gõ cửa khi người đồng hành đứng cạnh','street']);
export const WORLD_BLOCKING=Object.fromEntries(entries.map(([id,label,set])=>[id,{label,set}]));
export const TRANSFERS={return_letter:{initial:'hero',result:'hero',contact:'hero',in:'visitor'},accept_letter:{initial:'hero',result:'visitor',contact:'visitor'}};
export const WORLD_OBJECTS={key:'Chìa khóa',badge:'Thẻ tên',letter:'Phong bì',route:'Phiếu',clock:'Đồng hồ',jacket:'Áo khoác',stamp:'Dấu',bag:'Túi xách',shutter:'Cửa cuốn',coffee:'Ly cà phê',water_mark:'Vạch mực nước',bike:'Xe đạp'};
export const isWorldBlocking=value=>typeof value==='string'&&Object.hasOwn(WORLD_BLOCKING,value);
export const worldBlockingSummary=()=> 'Dùng receive_key với visitorName và open_locker sau khi nhận. Cả hai cần object key và contactCue [từ, lần]. Dùng params.blocking cho hành động thật: '+Object.entries(WORLD_BLOCKING).map(([k,v])=>k+'='+v.label).join('; ')+'. params.location: '+Object.keys(WORLD_SETS).join(', ')+'. params.object: '+Object.keys(WORLD_OBJECTS).join(', ')+'. params.actorName, visitorName, locationName, noteHeading, noteLine, noteSignature, year, owner (hero/visitor), neighborName, stampText, envelopeContents (empty/present), contactCue [word,occurrence]. Nếu không có hành động phù hợp, giữ cảnh cũ và ghi chú để người dựng kiểm tra; không thay lời để khớp cảnh ngẫu nhiên.';
