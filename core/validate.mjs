import {nativeBeatErrors,isNative} from './native-actions.mjs';
import {footageRef} from './footage.mjs';
import { PACKS } from '../engine/scenes/packs/catalog.mjs';
import {longestEventGap} from './significant-events.mjs';
import {shotRuns,usesBlocking} from './director.mjs';
const PACK_LIST = PACKS.flatMap(pk => pk.scenes);
// Gates on a baked timeline before rendering. Pure. keys: { outfits, hair, hats, gear, faces } sets of known asset keys (optional).
export const SCENES = ['office_isekai', 'throne_hall', 'empire_map', 'stats_dashboard', 'king_meme_closeup', 'council_office_split', 'army_march', 'battle_clash', 'battle_topdown', 'village_market', 'war_camp', 'diplomacy_envoy', 'crisis_decree', 'time_transition', 'map_dialogue', 'newspaper_spin', 'siege_wall', 'sea_fleet', 'senate_chaos', 'org_chart', 'gag_cutaway', 'royal_group_chat', 'treasury_vault', 'spy_alley', 'dungeon_exile', 'tech_blueprint', 'disaster_crisis', 'victory_triumph',
  'royal_zoom_call', 'empire_stock_ticker', 'cavalry_charge', 'night_raid_camp', 'duel_champion', 'secret_eavesdrop', 'winter_freeze_camp', 'vs_comparison_card', 'tier_list_ranking', 'pie_chart_budget', 'wanted_poster_wall', 'map_timelapse_grow', 'flashback_ripple', 'record_scratch_freeze', 'cartoon_dust_fight', 'trapdoor_drop', 'angel_devil_shoulder', 'countdown_bomb_fuse', 'breaking_news_scroll', 'ghost_ancestor_scold', 'year_end_report_card', 'to_be_continued_outro', 'post_credit_bloopers', 'subscribe_imperial_decree'];
// scenes #29-#130 that are only simple templates: not offered in the scene picker or the AI prompt, but still drawn when a script uses them
SCENES.push(...PACK_LIST.map(sc => sc.id).filter(id => !SCENES.includes(id)));
for (let i = SCENES.length - 1; i >= 0; i--) if (SCENES.indexOf(SCENES[i]) !== i) SCENES.splice(i, 1);   // the base list named a few ids twice: list each scene once
export const HIDDEN_SCENES = ['imperial_email_inbox', 'kingdom_calendar', 'recruiting_interview', 'performance_review', 'royal_powerpoint', 'hr_complaint_box', 'salary_payday_queue', 'all_hands_balcony', 'ambush_forest', 'bridge_chokepoint', 'war_elephants_chariots', 'archer_rain_hill', 'retreat_stampede', 'war_room_sandtable', 'post_battle_field', 'silk_road_caravan', 'mint_coin_factory', 'blacksmith_forge', 'farm_harvest', 'gold_silver_mine', 'construction_wonder', 'tax_collector_door', 'bank_lender_desk', 'smuggler_cove', 'inflation_wheelbarrow', 'royal_banquet_poison', 'royal_wedding_alliance', 'coronation_ceremony', 'succession_heirs_fight', 'assassination_bedroom', 'royal_court_trial', 'burning_evidence', 'regent_puppet_strings', 'abdication_packing_box', 'treaty_signing_desk', 'map_trade_routes', 'map_frontline_sweep', 'map_wave_spread', 'map_city_popup', 'border_checkpoint', 'spy_disguise_reveal', 'courier_race', 'vassal_tribute_parade', 'peace_partition_cake', 'temple_oracle', 'grand_library', 'inventor_workshop', 'colosseum_arena', 'printing_propaganda', 'royal_academy', 'religious_schism', 'astronomer_comet', 'bathhouse_gossip', 'statue_unveil', 'angry_mob_gates', 'refugee_exodus', 'bread_line_ration', 'tavern_brawl', 'bandit_highway', 'fire_city_bucket', 'plague_quarantine', 'slave_revolt_chains', 'black_market_alley', 'ocean_storm_voyage', 'new_land_flag_plant', 'desert_oasis_citadel', 'oriental_palace_court', 'steppe_nomad_yurts', 'viking_longship_raid', 'jungle_pyramid_temple', 'medieval_castle_moat', 'mountain_pass_snow', 'river_delta_canal', 'timeline_scroll', 'pros_cons_scale', 'domino_chain_effect', 'iceberg_chart', 'checklist_clipboard'].filter(id => !SCENES.includes(id));   // redrawn in a scene pack -> no longer hidden
export const ALL_SCENES = [...SCENES, ...HIDDEN_SCENES];
export const HUB_NAMES = {royal_zoom_call: "Họp Zoom 4 Đế Chế", empire_stock_ticker: "Bảng Chứng Khoán $ROME", cavalry_charge: "Kỵ Binh Xung Phong", night_raid_camp: "Tập Kích Trại Đêm", duel_champion: "Solo Tướng Đấu Tướng", secret_eavesdrop: "Nghe Lén Sau Cột Đá", winter_freeze_camp: "Bão Tuyết Đóng Băng", vs_comparison_card: "Thẻ So Sánh VS", tier_list_ranking: "Bảng Xếp Hạng Tier List", pie_chart_budget: "Biểu Đồ Tròn Ngân Sách", wanted_poster_wall: "Lệnh Truy Nã Dán Tường", map_timelapse_grow: "Bản Đồ Phình To & Suy Tàn", flashback_ripple: "Hồi Tưởng Gợn Sóng", record_scratch_freeze: "Đứng Hình Record Scratch", cartoon_dust_fight: "Quả Cầu Bụi Ẩu Đả", trapdoor_drop: "Sập Hố Bí Mật Dưới Ngai", angel_devil_shoulder: "Thiên Thần & Ác Quỷ Vai Vua", countdown_bomb_fuse: "Ngòi Nổ Đếm Ngược", breaking_news_scroll: "Bản Tin Breaking News", ghost_ancestor_scold: "Hồn Ma Tiên Đế Mắng Vua", year_end_report_card: "Phiếu Điểm Tổng Kết Năm", to_be_continued_outro: "Kết Tập To Be Continued", post_credit_bloopers: "Hậu Trường Bloopers (Take 47)", subscribe_imperial_decree: "Chiếu Chỉ Subscribe Outro", imperial_email_inbox: "Hòm Thư Chiếu Chỉ", kingdom_calendar: "Lịch Tuần Hoàng Đế", recruiting_interview: "Phỏng Vấn Tuyển Tướng", performance_review: "Đánh Giá KPI Cuối Quý", royal_powerpoint: "Slide Thuyết Trình", hr_complaint_box: "Hòm Góp Ý Dân Đen", salary_payday_queue: "Xếp Hàng Lĩnh Lương", all_hands_balcony: "Phát Biểu Ban Công", ambush_forest: "Phục Kích Rừng Rậm", bridge_chokepoint: "Tử Thủ Cầu Đá", war_elephants_chariots: "Voi Chiến & Chiến Xa", archer_rain_hill: "Mưa Tên Rợp Trời", retreat_stampede: "Vỡ Trận Tháo Chạy", war_room_sandtable: "Sa Bàn Chiến Thuật", post_battle_field: "Chiến Trường Sau Trận", silk_road_caravan: "Đoàn Lạc Đà Tơ Lụa", mint_coin_factory: "Xưởng Đúc Tiền Vàng", blacksmith_forge: "Lò Rèn Vũ Khí", farm_harvest: "Nông Trại & Thủy Lợi", gold_silver_mine: "Hầm Mỏ Vàng Bạc", construction_wonder: "Xây Kỳ Quan Cầu Nước", tax_collector_door: "Quan Thu Thuế Gõ Cửa", bank_lender_desk: "Bàn Vay Nợ Đế Chế", smuggler_cove: "Vịnh Buôn Lậu Đêm", inflation_wheelbarrow: "Xe Cút Kít Lạm Phát", royal_banquet_poison: "Tiệc Rượu Độc", royal_wedding_alliance: "Đám Cưới Liên Minh", coronation_ceremony: "Lễ Đăng Quang", succession_heirs_fight: "Hoàng Tử Tranh Ngôi", assassination_bedroom: "Ám Sát Nửa Đêm", royal_court_trial: "Phiên Tòa Hoàng Gia", burning_evidence: "Đốt Sổ Sách Phi Tang", regent_puppet_strings: "Vua Bù Nhìn Dây Rối", abdication_packing_box: "Thoái Vị Ôm Thùng Đồ", treaty_signing_desk: "Ký Hòa Ước Sáp Đỏ", map_trade_routes: "Bản Đồ Tuyến Thương Mại", map_frontline_sweep: "Bản Đồ Chiến Tuyến", map_wave_spread: "Bản Đồ Sóng Phản Loạn", map_city_popup: "Bản Đồ Thành Phố 2.5D", border_checkpoint: "Trạm Thu Thuế Biên Giới", spy_disguise_reveal: "Lột Râu Giả Lộ Nội Gián", courier_race: "Đua Tốc Độ Đưa Thư", vassal_tribute_parade: "Đoàn Chư Hầu Nộp Cống", peace_partition_cake: "Cắt Bánh Bản Đồ Gaul", temple_oracle: "Điện Thờ Nhà Tiên Tri", grand_library: "Thư Viện Cổ Đại", inventor_workshop: "Xưởng Nhà Phát Minh", colosseum_arena: "Đấu Trường Colosseum", printing_propaganda: "Máy In Tuyên Truyền", royal_academy: "Trường Thi Khoa Cử", religious_schism: "Chia Rẽ Giáo Hội", astronomer_comet: "Đài Thiên Văn Sao Chổi", bathhouse_gossip: "Nhà Tắm Hơi Buôn Tin", statue_unveil: "Khánh Thành Tượng Vua", angry_mob_gates: "Đám Đông Đốt Đuốc", refugee_exodus: "Đoàn Người Di Cư", bread_line_ration: "Xếp Hàng Phát Bánh Mì", tavern_brawl: "Ẩu Đả Quán Rượu", bandit_highway: "Cướp Đường Cao Tốc", fire_city_bucket: "Cháy Thành Chuyền Xô", plague_quarantine: "Cách Ly Dịch Bệnh", slave_revolt_chains: "Khởi Nghĩa Đứt Xiềng", black_market_alley: "Chợ Đen Trong Ngõ Tối", ocean_storm_voyage: "Thuyền Vượt Bão Biển", new_land_flag_plant: "Cắm Cờ Vùng Đất Mới", desert_oasis_citadel: "Thành Ốc Đảo Sa Mạc", oriental_palace_court: "Điện Chầu Á Đông", steppe_nomad_yurts: "Thảo Nguyên Lều Yurt", viking_longship_raid: "Thuyền Rồng Viking", jungle_pyramid_temple: "Kim Tự Tháp Rừng Rậm", medieval_castle_moat: "Lâu Đài Cầu Treo", mountain_pass_snow: "Vượt Đèo Tuyết Alps", river_delta_canal: "Kênh Đào Châu Thổ", timeline_scroll: "Thanh Thời Gian Ngang", pros_cons_scale: "Cán Cân Lợi & Hại", domino_chain_effect: "Hiệu Ứng Domino Sụp Đổ", iceberg_chart: "Biểu Đồ Tảng Băng Trôi", checklist_clipboard: "Bảng Checklist Mục Tiêu", ...Object.fromEntries(PACK_LIST.map(sc => [sc.id, sc.name_vi || sc.id]))};

export function validate(ep, tl, keys = null) {
  const B = tl.beats, R = [], fps = tl.fps, gate = (id, ok, warn, msg) => R.push({ id, s: ok ? 'PASS' : warn ? 'WARN' : 'FAIL', msg });
  const missingShift=B.filter(b=>b.params?.rig==='night'&&b.blockingFrame?.missingCue);
  if(missingShift.length)gate('Mốc cầm đạo cụ',false,false,missingShift.map(b=>b.id).join(', '));
  const keys17=B.filter(b=>['receive_key','open_locker'].includes(b.params?.blocking));
  if(keys17.length){
    const bad=keys17.filter(b=>!b.blockingFrame?.result||b.blockingFrame.missingCue);
    gate('Chìa khóa và mốc chạm',!bad.length,false,bad.map(b=>b.id).join(', ')||'Đủ đạo cụ và đúng chủ');
  }
  const hasClips=B.some(b=>b.footage!=null);
  const bad = B.filter(b => !ALL_SCENES.includes(b.scene)); gate('Cảnh hợp lệ', !bad.length, false, bad.map(b => `${b.id}: ${b.scene}`).join(', ') || `${B.length} câu đều có cảnh`);
  let run = 1, worst = 1, at = '';
  const signatures=usesBlocking(ep,B)&&!hasClips?shotRuns(B,{blocking:true}):null;
  const visualKey=b=>{const ref=footageRef(b.footage);const plan=b.nativeSceneFrame?.plan;
    if(!ref&&plan?.steps?.[0]?.station){
      // The station has its own cameras. Ignore arbitrary shot labels and
      // control values so repeated angles still trigger the existing gate.
      const shot=b.params.shot;
      return 'station:'+(['wide','bridge','boat','insert','close'].includes(shot)?shot:'medium');
    }
    return ref?ref.id+':'+ref.start+':'+ref.end:plan?b.scene+':'+(plan.road?plan.action:[plan.location,plan.camera,plan.steps.map(s=>s.op.action).join(',')].join(':')):b.scene;};
  B.forEach((b,i)=>{
    run=signatures?signatures[i]:i&&visualKey(b)===visualKey(B[i-1])?run+1:1;
    if(run>worst){worst=run;at=b.id;}
  });
  gate('Không lặp cảnh', worst <= 3, worst === 4, `dài nhất ${worst} câu liền${at?' ('+at+')':''}`);
  const miss = B.flatMap(b => b.events.filter(e => e.missing).map(e => `${b.id}: "${e.at[0]}"`)); gate('Từ neo có trong câu', !miss.length, false, miss.join(', ') || 'đủ');
  const short = ep.meta && ep.meta.format === 'short';   // a Short: the scenes draw the king themselves, no office-metaphor quota
  const worlds=B.length>0&&B.every(b=>b.scene.startsWith('world_'));
  if(worlds){
    const transitions=B.filter(b=>b.params?.portal==='in'||b.params?.portal==='out');
    const wrong=transitions.filter((b,i)=>b.params.portal!==(i%2?'in':'out'));
    gate('Cổng đi và đến theo cặp',!wrong.length&&transitions.length%2===0,true,transitions.length+' cảnh có cổng');
    const lines=B.filter(b=>!b.text_vi);
    gate('Đủ lời song ngữ',!lines.length,true,lines.length+' câu thiếu tiếng Việt');
  }
  const k = B.find(b => (b.characters || []).some(c => (c.who || '').startsWith('king'))); if (!short&&!worlds&&!hasClips) gate('Vua xuất hiện trong 5 giây đầu', k && k.f0 / fps <= 5, false, k ? `ở giây ${(k.f0 / fps).toFixed(1)}` : 'không thấy vua');
  if(B.some(isNative)){
    const issues=B.flatMap(b=>nativeBeatErrors(b));
    gate('Tương tác bằng JSON',!issues.length,false,issues.join('; ')||'Nhân vật, xe, ghế và thứ tự hợp lệ.');
  }
  if(hasClips){
    const invalid=B.filter(b=>b.footage!=null&&!footageRef(b.footage));
    gate('Thông tin cắt MP4',!invalid.length,false,invalid.length?'Kiểm điểm vào/ra '+invalid.length+' cảnh.':'Điểm cắt hợp lệ. App kiểm tệp và thời lượng khi xuất.');
  }
  if (short) { const secs = tl.frames / fps; gate('Short dưới 60 giây', secs <= 60, false, `dài ${secs.toFixed(0)} giây`); gate('Short 5–9 câu', B.length >= 5 && B.length <= 9, B.length >= 3 && B.length <= 12, `${B.length} câu`); }
  if (keys) { const m = [];
    for (const [w, c] of Object.entries(ep.cast || {})) { for (const o of [c.outfit, c.outfit_alt].filter(Boolean)) if (!keys.outfits.has(o)) m.push(`${w}.outfit=${o}`);
      if (c.hair && !keys.hair.has(c.hair)) m.push(`${w}.hair=${c.hair}`); if (c.hat && !keys.hats.has(c.hat)) m.push(`${w}.hat=${c.hat}`); if (c.gear && !keys.gear.has(c.gear)) m.push(`${w}.gear=${c.gear}`); }
    for (const b of B) for (const c of b.characters || []) { if (c.face && c.face !== 'standard' && !keys.faces.has(c.face)) m.push(`${b.id} face=${c.face}`); const who = (c.who || '').replace('@alt', ''); if (!ep.cast[who]) m.push(`${b.id} who=${c.who}`); }
    gate('Nhân vật / trang phục có thật', !m.length, false, [...new Set(m)].slice(0, 8).join(', ') || 'đủ'); }
  const gap=longestEventGap(tl);
  gate('Có biến cố ít nhất mỗi 25 giây', gap.status==='PASS', gap.status==='WARN', `đoạn yên ắng dài nhất ${gap.seconds.toFixed(1)} giây`);
  const len = B.filter(b => (b.f1 - b.f0) / fps > 10 || (b.f1 - b.f0) / fps < 1.2); gate('Độ dài mỗi câu 1,2–10 giây', !len.length, len.length <= 3, len.map(b => `${b.id}: ${((b.f1 - b.f0) / fps).toFixed(1)}s`).join(', ') || 'đều ổn');
  if(ep.meta?.survival){
    const issues=B.flatMap(b=>b.survivalFrame?.warnings.map(x=>b.id+': '+x)||[]);
    gate('Túi đồ sinh tồn',!issues.length,true,issues.join(', ')||'Hợp lệ');
  }
  const neg = B.filter(b => Object.values(b.after).some(v => v < 0)); gate('Chỉ số không âm', !neg.length, false, neg.map(b => b.id).join(', ') || 'ổn');
  const met = B.filter(b => b.office_metaphor).length, chs = new Set(B.map(b => b.chapter)).size; if (!short&&!worlds&&!hasClips) gate('Đủ phép so sánh công sở', met >= 2 * chs, met >= chs, `${met} phép so sánh / ${chs} chương`);
  return R;
}
