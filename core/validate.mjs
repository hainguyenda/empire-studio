// Gates on a baked timeline before rendering. Pure. keys: { outfits, hair, hats, gear, faces } sets of known asset keys (optional).
export const SCENES = ['office_isekai', 'throne_hall', 'empire_map', 'stats_dashboard', 'king_meme_closeup', 'council_office_split', 'army_march', 'battle_clash', 'battle_topdown', 'village_market', 'war_camp', 'diplomacy_envoy', 'crisis_decree', 'time_transition', 'map_dialogue', 'newspaper_spin', 'siege_wall', 'sea_fleet', 'senate_chaos', 'org_chart', 'gag_cutaway', 'royal_group_chat', 'treasury_vault', 'spy_alley', 'dungeon_exile', 'tech_blueprint', 'disaster_crisis', 'victory_triumph'];

export function validate(ep, tl, keys = null) {
  const B = tl.beats, R = [], fps = tl.fps, gate = (id, ok, warn, msg) => R.push({ id, s: ok ? 'PASS' : warn ? 'WARN' : 'FAIL', msg });
  const bad = B.filter(b => !SCENES.includes(b.scene)); gate('Cảnh hợp lệ', !bad.length, false, bad.map(b => `${b.id}: ${b.scene}`).join(', ') || `${B.length} câu đều có cảnh`);
  let run = 1, worst = 1, at = ''; B.forEach((b, i) => { run = i && b.scene === B[i - 1].scene ? run + 1 : 1; if (run > worst) { worst = run; at = b.id; } });
  gate('Không lặp cảnh', worst <= 3, worst === 4, `dài nhất ${worst} câu liền (${at})`);
  const miss = B.flatMap(b => b.events.filter(e => e.missing).map(e => `${b.id}: "${e.at[0]}"`)); gate('Từ neo có trong câu', !miss.length, false, miss.join(', ') || 'đủ');
  const k = B.find(b => (b.characters || []).some(c => (c.who || '').startsWith('king'))); gate('Vua xuất hiện trong 5 giây đầu', k && k.f0 / fps <= 5, false, k ? `ở giây ${(k.f0 / fps).toFixed(1)}` : 'không thấy vua');
  if (keys) { const m = [];
    for (const [w, c] of Object.entries(ep.cast || {})) { for (const o of [c.outfit, c.outfit_alt].filter(Boolean)) if (!keys.outfits.has(o)) m.push(`${w}.outfit=${o}`);
      if (c.hair && !keys.hair.has(c.hair)) m.push(`${w}.hair=${c.hair}`); if (c.hat && !keys.hats.has(c.hat)) m.push(`${w}.hat=${c.hat}`); if (c.gear && !keys.gear.has(c.gear)) m.push(`${w}.gear=${c.gear}`); }
    for (const b of B) for (const c of b.characters || []) { if (c.face && c.face !== 'standard' && !keys.faces.has(c.face)) m.push(`${b.id} face=${c.face}`); const who = (c.who || '').replace('@alt', ''); if (!ep.cast[who]) m.push(`${b.id} who=${c.who}`); }
    gate('Nhân vật / trang phục có thật', !m.length, false, [...new Set(m)].slice(0, 8).join(', ') || 'đủ'); }
  const hot = B.filter(b => b.stats_delta || b.office_metaphor || ['king_meme_closeup', 'empire_map', 'stats_dashboard'].includes(b.scene) || b.events.some(e => e.event === 'stamp')).map(b => b.f0 / fps);
  let gap = 0; [0, ...hot, tl.frames / fps].forEach((t, i, a) => { if (i) gap = Math.max(gap, t - a[i - 1]); });
  gate('Có biến cố ít nhất mỗi 25 giây', gap <= 25, gap <= 32, `đoạn yên ắng dài nhất ${gap.toFixed(1)} giây`);
  const len = B.filter(b => (b.f1 - b.f0) / fps > 10 || (b.f1 - b.f0) / fps < 1.2); gate('Độ dài mỗi câu 1,2–10 giây', !len.length, len.length <= 3, len.map(b => `${b.id}: ${((b.f1 - b.f0) / fps).toFixed(1)}s`).join(', ') || 'đều ổn');
  const neg = B.filter(b => Object.values(b.after).some(v => v < 0)); gate('Chỉ số không âm', !neg.length, false, neg.map(b => b.id).join(', ') || 'ổn');
  const met = B.filter(b => b.office_metaphor).length, chs = new Set(B.map(b => b.chapter)).size; gate('Đủ phép so sánh công sở', met >= 2 * chs, met >= chs, `${met} phép so sánh / ${chs} chương`);
  return R;
}
