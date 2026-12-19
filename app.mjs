import {roadReferenceSpans,roadReferenceWords} from './core/native-road.mjs';
import {mountPlan} from './core/production-ui.mjs';
import {missingParts} from './core/production.mjs';
import {needsFootage,footageRef} from './core/footage.mjs';
import { onScene } from './core/workspace-cast.mjs';
import { WORLD_BLOCKING, WORLD_SETS, WORLD_OBJECTS } from './core/world-blocking.mjs';
import { choices as worldChoices } from './engine/worlds/choices.mjs';
import {makeShortProject,shortCandidates,shortCandidatesReport,manualShortCandidate} from './core/short-cuts.mjs';
import {reviewCut} from './core/director.mjs';
import { prepareScenes } from './engine/scenes/packs/lazy.mjs';
import { audition } from './core/audition.mjs';
// Empire Studio: one page like Kai 3D Studio. Script cards (left) | preview, voice, export (right).
import { buildSrt } from './core/srt.mjs';
import { finalMix } from './core/mix.mjs';
import { bake } from './core/bake.mjs';
import { align } from './core/align.mjs';
import { validate, SCENES, HUB_NAMES } from './core/validate.mjs';
import {compileNativeBeats,nativeBeatErrors} from './core/native-actions.mjs';
import { writeEpisode, repair, mergePasted, normalizeEpisode, buildChatPrompt, buildSurvivalChatPrompt, deleteChapter, moveChapter, nextChapterId, NEW_CHAPTER } from './core/gemini.mjs';
import { TONES, voiceSig } from './core/prosody.mjs';
import { SPEAKERS, speakerVoice } from './core/speakers.mjs';
import { EDGE_VOICES, edgeVoice, kokoroVoice, decode, layout, mixTrack, putVoice, delVoice, clearVoices, loadVoices, SR, TONE_SPEED, VOICE_FX, fxOf } from './core/voice.mjs';
import { VOICES as KOKORO_VOICES, toWav } from './core/tts.mjs';
import { exportVideo } from './core/exporter.mjs';
import { createPlayer, sceneTexts, eraOf } from './engine/player.mjs';

const $ = id => document.getElementById(id), LS = localStorage, BASE_TITLE0 = document.title;
const SCENE_VI = { office_isekai: 'Văn phòng (mở đầu)', throne_hall: 'Điện chầu', empire_map: 'Bản đồ', stats_dashboard: 'Bảng chỉ số', king_meme_closeup: 'Cận mặt vua', council_office_split: 'So sánh công sở', army_march: 'Hành quân', battle_clash: 'Giáp chiến', battle_topdown: 'Trận từ trên cao', village_market: 'Phố chợ', war_camp: 'Doanh trại đêm', diplomacy_envoy: 'Ngoại giao / tối hậu thư', crisis_decree: 'Chọn quyết sách A/B/C', time_transition: 'Chuyển cảnh thời gian',
  map_dialogue: 'Bản đồ đối thoại', newspaper_spin: 'Báo xoay vù', siege_wall: 'Công thành', sea_fleet: 'Thủy chiến', senate_chaos: 'Nghị viện hỗn loạn', org_chart: 'Sơ đồ phe phái', gag_cutaway: 'Cắt cảnh hài',
  royal_group_chat: 'Nhóm chat hoàng đế', treasury_vault: 'Hầm kho bạc', spy_alley: 'Hẻm mật mưu', dungeon_exile: 'Ngục tối / lưu đày', tech_blueprint: 'Bản vẽ cải cách', disaster_crisis: 'Thiên tai / dịch bệnh', victory_triumph: 'Diễu hành khải hoàn' };
const escapedHtml = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sceneName = s => SCENE_VI[s] || HUB_NAMES[s] || s;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let fullInput=null;
let EP = null, BUFS = {}, FULL = null, TL = null, TRACK = null, trackDirty = true, assets, keys, sample, busy = false;
const player = createPlayer($('screen'),{onMediaFrame:()=>{if(!playing&&player.timeline===TL)draw(+$('seek').value||0);}});
const S = Object.assign({ engine: 'edge', edgeVoice: 'en-US-ChristopherNeural', kokoroVoice: 'am_onyx', speed: 1.15, expressive: true, dialogEdge: true }, JSON.parse(LS.getItem('empire_voice_cfg') || '{}'));
if (!(S.cfgV >= 2)) { if (+S.speed === 1) S.speed = 1.15; S.cfgV = 2; }   // 2026-12: narrator default speed 1.15x
const saveCfg = () => LS.setItem('empire_voice_cfg', JSON.stringify(S));

// ---------------- timeline ----------------
// voices whose text / tone / voice still match the line (a stale one is never used for timing, subtitles or the mix)
// after a paste or a text edit: lines whose voice no longer matches are read again by themselves (Edge / Kokoro)
function autoVoice() { if (!EP || busy || S.engine === 'file') return; if (EP.beats.some(b => !(BUFS[b.id] && BUFS[b.id]._text === sigOf(b)))) setTimeout(() => !busy && $('gen-all').onclick(), 300); }
function okBufs() { const o = {}; for (const b of EP.beats) { const v = BUFS[b.id]; if (v && v._text === sigOf(b)) o[b.id] = v; } return o; }
const lineLayout = bufs => layout(EP.beats, bufs, {v2:V2(), short:SHORT(), minSpans:roadReferenceSpans(EP)});
function timeline() {
  if (!TL) { const bufs=okBufs(); const words = FULL?.words || (!Object.keys(bufs).length && roadReferenceWords(EP)) || lineLayout(bufs).words; TL = bake(EP, { words }); }
  return TL;
}
function changed({ voice = false } = {}) { if(scriptReader.open)readerController?.refresh(); TL = null; if (voice) { trackDirty = true; TRACK=RAW=null; MIXKEY=''; } refresh(); }
let RAW = null, MIXKEY = '', MUSIC = null;
// sound v2 (per-line sfx, tone pacing, character voice colour, chapter music): on for Napoleonic episodes or meta.sound "v2"; meta.sound "classic" turns it off
// YouTube Short (meta.format "short"): 9:16 layout (engine/short.mjs), 0.15 s between lines, narrator x1.1, no chapter card, end card
const SHORT = () => !!EP && EP.meta.format === 'short';
// saved voices are keyed by line id; a Short keeps its own keys so its lines never mix with the long episode's
const slug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
const shortId = ep => ep.meta.short_id || `${ep.meta.episode_id || 'short'}~${slug(ep.meta.title)}`;
const voicePrefix=()=>SHORT()?'short:'+shortId(EP)+':':'long:'+encodeURIComponent(projKey(EP))+':';
const vk=id=>voicePrefix()+(on6()?'v64-'+S.local6+':':'')+id;
async function restore5(){
 const ep=EP,prefix=voicePrefix(),saved=await loadVoices(prefix);let n=0;
 for(const b of ep.beats){
  if(ep!==EP)return n;
  const v=b.take5?saved[prefix+'take:'+b.take5]:saved[vk(b.id)]||(!SHORT()?saved[b.id]:null);
  if(v&&v.text===sigOf(b))try{
    const buf=await decode(v.bytes);if(ep!==EP)return n;
    buf._text=b._voiceText=v.text;BUFS[b.id]=buf;n++;continue
  }catch{}
  if(b.take5){delete b.take5;$('note5').textContent='Thiếu bản thu trên máy này. Kiểm tra lại câu '+b.id}
 }
 return n
}
const V2 = () => !!EP && EP.meta.sound !== 'classic' && (EP.meta.sound === 'v2' || eraOf({ meta: EP.meta, cast: EP.cast }) === 'napoleonic');
// assets/sfx/<name>.mp3 and assets/music/<name>.mp3, decoded once; a missing file is skipped silently
const AUD = {};
function audioAsset(dir, name) { const k = dir + '/' + name; if (!(k in AUD)) AUD[k] = fetch(`assets/${dir}/${encodeURIComponent(name)}.mp3`).then(r => (r.ok ? r.arrayBuffer() : null))
  .then(b => (b ? new OfflineAudioContext(1, 1, SR).decodeAudioData(b) : null)).catch(() => null); return AUD[k]; }
// voice -> final mix (compression, SFX on the picture hits, ducked music, -14 LUFS), cached until something changes
async function finish(raw) {
  const tl = timeline(), fps = tl.fps, music = S.musicOn && MUSIC ? MUSIC : null;
  const v2 = V2(), key = [v2, S.sfx !== false, !!music, S.musicDb, tl.frames, tl.beats.map(b => b.f0 + b.chapter + (b.params && b.params.sfx || '') + b.events.map(e => e.f + e.event).join()).join('|'), (EP.chapters || []).map(c => c.music || '').join()].join('#');
  if (TRACK && TRACK._raw === raw && MIXKEY === key) return TRACK;
  const events = tl.beats.flatMap(b => b.events.filter(e => !e.missing && e.f != null).map(e => ({ t: e.f / fps, type: e.event })));
  const cuts = tl.beats.filter((b, i) => i && b.chapter !== tl.beats[i - 1].chapter).map(b => b.f0 / fps);
  const speech = tl.beats.filter(b => b.words && b.words.length).map(b => [b.words[0].f0 / fps, b.words[b.words.length - 1].f1 / fps]);
  let beds = [], musics = [];
  if (v2) {   // per-line sfx from the line's first frame (its black screen) to the next line; chapter music over each chapter
    beds = await Promise.all(tl.beats.map(async (b, i) => (b.params && b.params.sfx ? { buf: await audioAsset('sfx', b.params.sfx), t: b.f0 / fps, end: (tl.beats[i + 1] ? tl.beats[i + 1].f0 : tl.frames) / fps } : null)));
    beds = beds.filter(Boolean);
    musics = (await Promise.all((EP.chapters || []).filter(c => c.music).map(async c => { const bs = tl.beats.filter(b => b.chapter === c.id); if (!bs.length) return null;
      const last = tl.beats.indexOf(bs[bs.length - 1]); return { buf: await audioAsset('music', c.music), t: bs[0].f0 / fps, end: (tl.beats[last + 1] ? tl.beats[last + 1].f0 : tl.frames) / fps }; }))).filter(Boolean);
  }
  TRACK = null;
  TRACK = await finalMix(raw, { events, cuts, speech, music, sfx: S.sfx !== false, musicDb: -(S.musicDb || 12), v2, beds, musics }); TRACK._raw = raw; MIXKEY = key;
  return TRACK;
}
async function track(){
 const mix=await voiceTrack(),tl=timeline();
 if(S.sfx===false||tl.meta?.routeAudio!==true||!tl.beats.some(b=>b.nativeSceneFrame?.plan?.route))return mix;
 const {routeSound}=await import('./core/route-audio.mjs');
 const sound=routeSound(tl,SR);
 const out=new AudioBuffer({length:Math.max(sound.length,mix?.length||0),sampleRate:SR,numberOfChannels:mix?.numberOfChannels||1});
 for(let c=0;c<out.numberOfChannels;c++){
  const data=out.getChannelData(c);
  if(mix)data.set(mix.getChannelData(c));
  for(let i=0;i<sound.length;i++)data[i]=Math.max(-1,Math.min(1,data[i]+sound[i]*(mix?.35:1)));
 }
 return out;
}
async function voiceTrack() {
  if (FULL) return finish(FULL.buffer);
  if (!Object.keys(BUFS).length) return null;
  if (trackDirty || !RAW) { const VB = okBufs(); RAW = await mixTrack(EP.beats, VB, lineLayout(VB), { v2: V2(), fx: EP.meta.voice_fx || {} }); trackDirty = false; }
  return finish(RAW);
}
let refreshT = 0;
function refresh() { clearTimeout(refreshT); refreshT = setTimeout(async () => { renderGates(); audit5(); updVoiceInfo(); await loadPlayer(); draw(+$('seek').value || 0); updYT(); if(typeof updateProductionStatus==='function')updateProductionStatus(); }, 60); }

// ---------------- episode ----------------
function setEpisode(ep, { keepVoices = false } = {}) {
  EP = ep;
 for(const k of ids65){
  const id=waterloo75()?(Object.keys(slots75).find(x=>slots75[x]===k)||k):k;
  $('role65-'+k).parentElement.firstChild.textContent=speaker75(id)+' ';
 }
 $('waterStatus').textContent=waterloo75()?projName(ep)+' · '+ep.beats.length+' câu':'Mở riêng từng dự án. Nếu đã chỉnh sửa, app sẽ mở lại bản đã lưu.';
 try { LS.setItem('empire_ep', JSON.stringify(EP)); } catch (e) {}
  if (!keepVoices || (fullInput && fullInput.ep!==ep)) { if(!keepVoices)FULL=null;fullInput=null; }
  syncFullAudioNote();
  for (const id of Object.keys(BUFS)) if (!EP.beats.some(b => b.id === id && b._voiceText === BUFS[id]._text)) delete BUFS[id];
  TL = null; trackDirty = true; TRACK=RAW=null; MIXKEY=''; renderCards(); renderSpeakerVoices(); refresh(); if ($('tab-long')) updateTabs();
 const sel=$('chapter5'),old=sel.dataset.project===projKey(ep)?sel.value:'';
 sel.dataset.project=projKey(ep);sel.replaceChildren(new Option('Cả tập',''));
 if(!SHORT())for(const c of ep.chapters)if(ep.beats.some(b=>b.chapter===c.id))sel.add(new Option(c.title_vi||c.title||c.id,c.id,false,c.id===old));
 if(castLibrary.open)castController?.refresh();
 if(scriptReader.open)readerController?.refresh();
 audit5();updateSurvivalToggle();if(preflight?.open)renderCutReview();if(shortWorkshop?.open)renderShortWorkshop();updateProductionStatus();
}
const persist = () => { try { LS.setItem('empire_ep', JSON.stringify(EP)); } catch (e) {} };
// projects: the episode being edited lives in empire_ep; the others (e.g. a Short next to the long episode) in empire_projects
const projKey = ep => (ep.meta.format === 'short' ? 'short:' + shortId(ep) : 'long:' + (ep.meta.episode_id || ep.meta.title || 'untitled'));
const projName = ep => (ep.meta.format === 'short' ? '📱 Short · ' : '🎬 ') + (ep.meta.title || ep.meta.episode_id || 'Không tên');
const loadProjects = () => { try { return JSON.parse(LS.getItem('empire_projects') || '{}'); } catch (e) { return {}; } };
function saveProjects(P) { try { LS.setItem('empire_projects', JSON.stringify(P)); return true; } catch (e) { vmsg('⚠ Bộ nhớ đầy. Lưu JSON trước khi chuyển dự án.');return false; } }
function renderProjects() {   // only the projects of the open tab (long videos / Shorts)
  const P = loadProjects(), cur = projKey(EP), kind = cur.split(':')[0] + ':'; delete P[cur];
  $('proj').replaceChildren(new Option(projName(EP),cur,true,true),...Object.entries(P).filter(([k]) => k.startsWith(kind)).map(([k,e])=>new Option(projName(e),k)));
  updateTabs();
}
// tabs: "Video dài" and "Short" each open their own last project; the Short tab has its own JSON box
function updateTabs() {
  const sh = SHORT(); $('tab-long').classList.toggle('on', !sh); $('tab-short').classList.toggle('on', sh); $('short-box').hidden = !sh;
  $('tab-hint').textContent = sh ? 'Khung dọc 1080×1920 · dưới 60 giây · phụ đề to · hook + thẻ cuối' : 'Khung ngang 1920×1080 · nhiều chương';
  $('exp-title').textContent = sh ? '4. Xuất Short (9:16)' : '4. Xuất video MP4';
  try { LS.setItem(sh ? 'empire_last_short' : 'empire_last_long', projKey(EP)); } catch (e) {}
}
async function openTab(kind) {
  if(job){vmsg('Đang xuất video. Dừng xuất hoặc đợi xong rồi đổi dự án.');return;}
  if ((kind === 'short') === SHORT()) return;
  const P = loadProjects(), last = LS.getItem(kind === 'short' ? 'empire_last_short' : 'empire_last_long'), pre = kind + ':';
  const key = last && P[last] && last.startsWith(pre) ? last : Object.keys(P).find(k => k.startsWith(pre));
  if (key) return switchProject(P[key]);
  // no project of that kind yet: start from the sample (Short demo / long sample episode)
  const ep = kind === 'short' ? await fetch('samples/short_rabbits_demo.json').then(r => r.json()) : sample;
  await switchProject(ep);
  if (kind === 'short') $('short-log').textContent = 'Đang mở Short mẫu "Napoleon vs the Rabbits". Dán JSON Short của bạn ở ô trên rồi bấm "Áp dụng Short".';
}
$('tab-long').onclick = () => openTab('long');
$('tab-short').onclick = () => openTab('short');
$('short-apply').onclick = () => { try {
    const r = mergePasted(JSON.stringify(readScript($('short-in').value)), EP, assets, '', '');
    if (r.kind !== 'new') throw new Error('JSON Short cần có "meta" và "beats" (cả Short trong một khối).');
    const ep = r.ep; ep.meta.format = 'short'; ep.meta.episode_id = ep.meta.episode_id || 'short_' + Date.now().toString(36);
    if (!ep.chapters || !ep.chapters.length) ep.chapters = [{ id: 'ch01', title: ep.meta.title || 'Short' }];
    if (projKey(ep) === projKey(EP)) { setEpisode(normalizeEpisode(ep, assets), { keepVoices: true }); renderProjects(); autoVoice(); }
    else switchProject(ep).then(autoVoice);
    const tl = bake(normalizeEpisode(ep, assets)), secs = tl.frames / tl.fps;
    $('short-log').textContent = `✓ Đã nạp Short "${ep.meta.title || ep.meta.episode_id}": ${ep.beats.length} câu, ước tính ${fmt(secs)}${secs > 60 ? ' ⚠ hơi dài, nên dưới 60 giây' : ''}. Bấm "Tạo toàn bộ giọng đọc" ở ô 3 rồi "Xuất Short (9:16)" ở ô 4.`; $('short-in').value = '';
  } catch (e) { $('short-log').textContent = 'JSON lỗi: ' + e.message; } };
$('short-prompt').onclick = async () => {
  const topic = $('short-topic').value.trim() || 'a funny little-known moment from the episode';
  await navigator.clipboard.writeText(`Write a YouTube Short (under 60 seconds) for my channel "You wake up as an emperor": second-person comedy history in English, office-life jokes.
Topic: ${topic}
Return ONLY one JSON block:
{"meta": {"format": "short", "episode_id": "short_<slug>", "title": "<title>", "hook_text": "<3-8 word question shown big for 2.5 s>", "end_text": "FULL STORY ON THE CHANNEL", "end_sub": "<one line about the long video>"},
 "chapters": [{"id": "ch01", "title": "<title>", "music": "comedy|tense|march|epic|sad"}],
 "beats": [{"chapter": "ch01", "scene": "<scene id from the Empire Studio packet, PHẦN E>", "text": "English narration, 8-18 words", "text_vi": "Vietnamese translation", "tone"?: "excited|deadpan|sarcastic|dramatic|panic|whisper|proud", "speaker"?: "...", "params": {"caption"?: "BIG MEME LINE", "focus_x"?: 0.5, "sfx"?: "warcry|charge", ...scene params}}]}
Rules: 5-9 beats; beat 1 is the hook (the strangest fact first), the last beat is the punchline; numbers in words; punchline at the end of each line.`);
  $('short-log').textContent = '✓ Đã copy lệnh. Dán vào Claude hoặc Gemini chat (kèm packet nếu cần danh sách cảnh), copy khối JSON trả lời rồi dán vào ô trên → "Áp dụng Short".'; };
async function switchProject(ep) {   // keep the current episode in the list, open another one with its own saved voices
  if(job){$('proj').value=projKey(EP);vmsg('Đang xuất video. Dừng xuất hoặc đợi xong rồi đổi dự án.');return false;}
  stop(); const P = loadProjects(); P[projKey(EP)] = JSON.parse(JSON.stringify(EP)); delete P[projKey(ep)]; if(!saveProjects(P))return false;
  EP = normalizeEpisode(ep, assets); BUFS = {}; FULL = null;
  const n=await restore5();
  setEpisode(EP, { keepVoices: true }); renderProjects(); vmsg(`Đã mở dự án ${projName(EP)}${n ? ` · nạp lại giọng ${n}/${EP.beats.length} câu` : ''}.`); return true;
}
$('proj').onchange = e => { const P = loadProjects(), ep = P[e.target.value]; if (ep) switchProject(ep); };

const COLLAPSED = new Set(JSON.parse(LS.getItem('empire_collapsed') || '[]'));
const saveCollapsed = () => LS.setItem('empire_collapsed', JSON.stringify([...COLLAPSED]));
// Only the active picker needs a full list. Keep the current label in every other row.
function bindScenes(select,b){
  function expand(){
    if(select.options.length>1)return;
    const frag=document.createDocumentFragment();
    for(const id of SCENES)frag.append(new Option(sceneName(id),id,false,id===b.scene));
    if(!SCENES.includes(b.scene))frag.append(new Option(sceneName(b.scene),b.scene,false,true));
    select.replaceChildren(frag);
    select.value=b.scene;
  }
  select.onfocus=select.onpointerdown=select.onkeydown=expand;
  select.onblur=()=>select.replaceChildren(new Option(sceneName(select.value),select.value,true,true));
}
let highlighted=null;
function renderCards() {
  highlighted=null;
  $('ep-title').textContent = EP.meta.title + (EP.meta.title_vi ? ' — ' + EP.meta.title_vi : '');
  const box = $('cards'), keepScroll = box.scrollTop; box.innerHTML = ''; let body = null;
  for (const c of EP.chapters) {
    const beats = EP.beats.map((b, i) => [b, i]).filter(([b]) => b.chapter === c.id), ci = EP.chapters.indexOf(c);
    const head = document.createElement('div'); head.className = 'chap' + (beats.length ? '' : ' empty'); head.dataset.ch = c.id;
    head.innerHTML = `<span class="tw">${COLLAPSED.has(c.id) ? '▸' : '▾'}</span><span class="ct">Chương ${c.index || ''}: ${escapedHtml(c.title || c.id)}${c.title_vi ? ' · ' + escapedHtml(c.title_vi) : ''}</span><span class="cm" data-ch="${c.id}">${beats.length ? beats.length + ' câu' : 'chưa có câu'}</span><span class="cid">${c.id}</span>`
      + `<button class="mv" data-d="-1" title="Đưa chương này lên trước" ${ci === 0 ? 'disabled' : ''}>▲</button><button class="mv" data-d="1" title="Đưa chương này xuống sau" ${ci === EP.chapters.length - 1 ? 'disabled' : ''}>▼</button><button class="del" title="Xoá chương này">🗑</button>`;
    head.querySelector('.del').onclick = e => { e.stopPropagation(); removeChapter(c); };
    head.querySelectorAll('.mv').forEach(btn => btn.onclick = e => { e.stopPropagation();
      // a whole-episode voice file is in the old order: it cannot follow a moved chapter
      if (FULL && !confirm('Bạn đang dùng "File của bạn" (một file đọc cả bài theo thứ tự cũ). Đổi chỗ chương thì file này không còn khớp và sẽ bị bỏ; sau đó bấm "Tạo toàn bộ giọng đọc" để đọc từng câu theo thứ tự mới. Tiếp tục?')) return;
      if (FULL) FULL = null;
      setEpisode(moveChapter(EP, c.id, +btn.dataset.d, assets), { keepVoices: true });
      setTimeout(async () => { await loadPlayer(); const f = timeline().beats.find(x => x.chapter === c.id); if (f) draw(f.f0 + 6); }, 150);   // jump the preview to the moved chapter
      vmsg(`✓ Đã đổi chỗ ${chapName(EP.chapters.find(x => x.id === c.id))}. Video xem trước và video xuất ra đi theo thứ tự mới.`); });
    head.onclick = () => { COLLAPSED.has(c.id) ? COLLAPSED.delete(c.id) : COLLAPSED.add(c.id); saveCollapsed(); head.nextSibling.hidden = COLLAPSED.has(c.id); head.querySelector('.tw').textContent = COLLAPSED.has(c.id) ? '▸' : '▾'; };
    body = document.createElement('div'); body.className = 'chap-body'; body.hidden = COLLAPSED.has(c.id);
    box.append(head, body);
    if (!beats.length) body.innerHTML = `<p class="hint chap-empty">Chương này AI đã lên dàn ý nhưng chưa có câu. Dán JSON của chương này vào ô "Dán JSON" và chọn "Điền ${chapName(c)}".</p>`;
    for (const [b, i] of beats) {
      const el = document.createElement('div'); el.className = 'card' + (b.speaker && b.speaker !== 'narrator' ? ' dlg' : ''); el.dataset.i = i;
      el.innerHTML = `<div class="top"><button class="go">#${String(i + 1).padStart(2, '0')} ▶ xem</button>
        <select><option value="${esc(b.scene)}" selected>${esc(sceneName(b.scene))}</option></select>
        <select class="spk" title="Ai nói câu này">${Object.entries(SPEAKERS).map(([k, s]) => `<option value="${k}" ${k === (b.speaker || 'narrator') ? 'selected' : ''}>🗣 ${speaker75(k)}</option>`).join('')}</select>
        <select class="tone" title="Giọng điệu câu này (Edge · nhấn nhá)">${Object.entries(TONES).map(([k, t]) => `<option value="${k}" ${k === (b.tone || 'auto') ? 'selected' : ''}>🎭 ${t.vi}</option>`).join('')}</select>
        <span class="vstat"></span><span class="acts"><button class="edtx" title="Sửa chữ hiện trong cảnh">✏️ Chữ</button><button class="listen" title="Nghe câu này">🔊</button><button class="regen" title="Đọc lại câu này">↻</button></span></div>
        <textarea></textarea><div class="vi"></div><div class="txed" hidden></div>`;
      el.querySelector('textarea').value = b.text;
      el.querySelector('.vi').textContent = b.text_vi || '';
      el.querySelector('.go').onclick = () => seekBeat(i);
      el.querySelector('.spk').onchange = e => { b.speaker = e.target.value === 'narrator' ? undefined : e.target.value; el.classList.toggle('dlg', !!b.speaker); delete b.take5; delete BUFS[b.id]; delVoice(vk(b.id)); FULL = null; persist(); changed({ voice: true }); updVoiceInfo(); };
      el.querySelector('.tone').onchange = e => { b.tone = e.target.value === 'auto' ? undefined : e.target.value; if(b.take5){persist();changed({voice:true});return} delete BUFS[b.id]; delVoice(vk(b.id)); FULL = null; persist(); changed({ voice: true }); updVoiceInfo(); };
      bindScenes(el.querySelector('select'),b);
      el.querySelector('select').onchange = e => { b.scene = e.target.value; if (b.params) delete b.params.texts; el.querySelector('.edtx').classList.remove('on'); el.querySelector('.txed').hidden = true; repair(EP, assets); persist(); changed(); };
      el.querySelector('textarea').onchange = e => { b.text = e.target.value.trim(); repair(EP, assets); delete b.take5; delete BUFS[b.id]; delVoice(vk(b.id)); FULL = null; persist(); changed({ voice: true }); autoVoice(); };
      el.querySelector('.edtx').onclick = () => { const box = el.querySelector('.txed'); box.hidden = !box.hidden; if (!box.hidden) textEditor(b, box, i); };
      if ((b.params?.texts && Object.keys(b.params.texts).length)) el.querySelector('.edtx').classList.add('on');
      el.querySelector('.listen').onclick = () => listen(b);
      el.querySelector('.regen').onclick = () => genBeat(b, true).then(() => listen(b)).catch(e => vmsg('Lỗi: ' + e.message));
      function worldControls(){
        el.querySelector('.world84')?.remove();
        if(!b.scene.startsWith('world_'))return;
        const panel=document.createElement('details');
        panel.className='world84 hint';
        panel.innerHTML='<summary style="cursor:pointer;color:#70e5d9">🌍 Thế giới · Góc máy · Hành động thật</summary>';
        panel.ontoggle=async()=>{
          if(!panel.open||panel.dataset.ready)return;
          panel.dataset.ready='1';
          try{
            const {editor}=await import('./engine/worlds/editor.mjs');
            if(!panel.isConnected)return;
            editor(panel,b,async()=>{
              stop();
              const menu=el.querySelector('.top select');
              menu.replaceChildren(new Option(sceneName(b.scene),b.scene,true,true));
              el.querySelector('.txed').hidden=true;
              el.querySelector('.edtx').classList.toggle('on',!!b.params.texts);
              persist();changed();
              const tl=timeline();
              await loadPlayer();
              if(player.timeline===tl&&el.isConnected)draw(tl.beats[i].f0+Math.floor((tl.beats[i].f1-tl.beats[i].f0)*.55))
            },EP.meta.survival)
          }catch(e){delete panel.dataset.ready;vmsg('Không mở được bảng thế giới · '+e.message)}
        };
        el.append(panel)
      }
      worldControls();el.querySelector('.top select').addEventListener('change',worldControls);
      const footage=document.createElement('details');footage.className='footage-box hint';
      const label=document.createElement('summary');
      const ref=footageRef(b.footage);label.textContent=ref?'🎞 Clip MP4 · '+ref.name:'🎞 Dùng clip MP4 cho cảnh này';
      footage.append(label);el.append(footage);
      footage.ontoggle=async()=>{
        if(!footage.open||footage.dataset.ready)return;footage.dataset.ready='1';
        try{
          const {attachFootageEditor}=await import('./engine/footage-editor.mjs');
          if(!footage.isConnected)return;
          attachFootageEditor(footage,{
            get:()=>b.footage,canEdit:()=>!job&&!busy&&footage.isConnected&&EP?.beats.includes(b),
            sceneDuration:()=>{const tl=timeline(),beat=tl.beats[i];return beat?(beat.f1-beat.f0)/tl.fps:0;},
            apply:ref=>{stop();if(ref)b.footage=ref;else delete b.footage;persist();changed();},
            preview:async()=>{await loadPlayer();if(EP?.beats.includes(b))seekBeat(i);}
          });
        }catch(e){delete footage.dataset.ready;vmsg('Không mở được kho MP4 · '+e.message);}
      };
      controls5(el,b);body.appendChild(el);
    }
  }
  box.scrollTop = keepScroll; updVoiceInfo(); fillJsonTarget();
}
// "✏️ Chữ": every text the scene draws, with a box to replace it (saved in beat.params.texts, same as the JSON way)
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
async function textEditor(b, box, i) {
  const id=b.scene;
  try{await prepareScenes([b])}catch(e){box.textContent='Không tải được cảnh. Hãy thử lại.';return}
  if(b.scene!==id||!box.isConnected)return;
  const tb = (timeline().beats || []).find(x => x.id === b.id) || b, map = (b.params && b.params.texts) || {};
  const found = sceneTexts(b.scene, tb, timeline()), list = [...found, ...Object.keys(map).filter(k => !found.includes(k))];
  if (!list.length) { box.innerHTML = `<p class="hint">Cảnh này không có chữ cố định để sửa.</p>`; return; }
  box.innerHTML = `<p class="hint">Gõ chữ mới vào ô bên phải (để trống = giữ chữ gốc). Giữ độ dài gần bằng chữ gốc để không tràn khung. Chữ đổi chỉ áp dụng cho câu này.</p>` +
    list.map((t, k) => `<label class="txrow"><span title="${esc(t)}">${esc(t)}${found.includes(t) ? '' : ' <i>(không còn trong cảnh)</i>'}</span><input data-k="${k}" value="${esc(map[t] ?? '')}" placeholder="${esc(t)}"></label>`).join('') +
    `<div class="row wrap"><button class="ghost txreset">Trả lại chữ gốc hết</button></div>`;
  const save = () => { const m = {}; box.querySelectorAll('input[data-k]').forEach(inp => { const v = inp.value.trim(); if (v) m[list[+inp.dataset.k]] = v; });
    b.params = b.params || {}; if (Object.keys(m).length) b.params.texts = m; else delete b.params.texts;
    box.parentElement.querySelector('.edtx').classList.toggle('on', !!b.params.texts); persist(); changed(); setTimeout(async () => { stop(); await loadPlayer(); const x = timeline().beats[i]; if (x) draw(Math.round(x.f0 + (x.f1 - x.f0) * 0.7)); }, 150); };
  box.querySelectorAll('input[data-k]').forEach(inp => inp.onchange = save);
  box.querySelector('.txreset').onclick = () => { box.querySelectorAll('input[data-k]').forEach(inp => inp.value = ''); save(); };
}
const chapName = c => `Chương ${c.index || ''}: ${c.title || c.id}`;
function removeChapter(c) {
  if (EP.chapters.length <= 1) return alert('Đây là chương duy nhất, không xoá được. Muốn làm tập khác: dán JSON cả tập mới (chọn "Tự động theo JSON").');
  const gone = EP.beats.filter(b => b.chapter === c.id);
  if (!confirm(`Xoá ${chapName(c)}?\n\n${gone.length} câu và giọng đọc của chúng sẽ bị xoá. Các chương sau sẽ được đánh số lại.${FULL ? '\n\nFile giọng cả bài bạn đã nạp sẽ không còn khớp nên cũng bị bỏ.' : ''}`)) return;
  for (const b of gone) { delete BUFS[b.id]; delVoice(vk(b.id)); }
  if (FULL) FULL = null;
  COLLAPSED.delete(c.id); saveCollapsed();
  setEpisode(deleteChapter(EP, c.id, assets), { keepVoices: true });
  $('json-target').value = ''; jsonTargetHint(); $('json-log').textContent = `✓ Đã xoá ${chapName(c)} (${c.id}). Chương mới sẽ là Chương ${EP.chapters.length + 1}.`;
}
// "Dán JSON" box: which chapter the pasted lines go into
function fillJsonTarget() {
  const sel = $('json-target'), keep = sel.value, nid = nextChapterId(EP.chapters);
  sel.innerHTML = `<option value="">Tự động theo JSON (cả tập → thay tập; 1 chương → theo mã "chapter")</option>`
    + EP.chapters.map(c => EP.beats.some(b => b.chapter === c.id) ? `<option value="${c.id}">Thay ${chapName(c)} (${c.id})</option>` : `<option value="${c.id}">Điền ${chapName(c)} (${c.id}) · chưa có câu</option>`).join('')
    + `<option value="${NEW_CHAPTER}">+ Thêm Chương ${EP.chapters.length + 1} ở cuối (${nid})</option>`;
  sel.value = [...sel.options].some(o => o.value === keep) ? keep : ''; jsonTargetHint();
}
function jsonTargetHint() {
  const t = $('json-target').value; $('json-title-wrap').hidden = t !== NEW_CHAPTER;
  $('json-target-hint').textContent = !t ? 'App đọc mã "chapter" trong JSON để biết đưa vào đâu.'
    : t === NEW_CHAPTER ? 'Mọi câu trong JSON sẽ thành một chương mới ở cuối tập.'
    : `Mọi câu trong JSON sẽ THAY TOÀN BỘ câu đang có của ${chapName(EP.chapters.find(c => c.id === t))}. Giọng đọc của chương này sẽ phải tạo lại.`;
}
$('json-target').onchange = jsonTargetHint;
$('fold-all').onclick = () => { EP.chapters.forEach(c => COLLAPSED.add(c.id)); saveCollapsed(); renderCards(); };
$('open-all').onclick = () => { COLLAPSED.clear(); saveCollapsed(); renderCards(); };
function updVoiceInfo() {
  if (!EP) return;
  const OK = okBufs(); document.querySelectorAll('.card').forEach(el => { const b = EP.beats[+el.dataset.i], buf = OK[b.id];
    el.querySelector('.vstat').innerHTML = FULL ? '<span class="ok">✓ file cả bài</span>' : buf ? `<span class="ok">✓ ${buf.duration.toFixed(1)}s</span>` : '<span class="no">• chưa có giọng</span>'; });
  const tl = TL; document.querySelectorAll('.chap .cm').forEach(el => { const bs = EP.beats.filter(b => b.chapter === el.dataset.ch), v = FULL ? bs.length : bs.filter(b => OK[b.id]).length;
    let dur = ''; if (tl) { const tb = tl.beats.filter(b => b.chapter === el.dataset.ch); if (tb.length) dur = ' · ' + fmt((tb[tb.length - 1].f1 - tb[0].f0) / tl.fps); }
    el.innerHTML = bs.length ? `${bs.length} câu${dur} · <span class="${v === bs.length ? 'ok' : 'no'}">giọng ${v}/${bs.length}</span>` : 'chưa có câu'; });
  const miss = FULL ? 0 : EP.beats.filter(b => !OK[b.id]).length;
  const long = SHORT() && tl && tl.frames / tl.fps > 60, warn = [miss ? `Còn ${miss}/${EP.beats.length} câu chưa có giọng: video sẽ im lặng ở những câu đó. Bấm "Tạo toàn bộ giọng đọc" ở ô 3.` : '', long ? `⚠ Short dài ${fmt(tl.frames / tl.fps)}, quá 60 giây: YouTube có thể không xếp vào Shorts. Bớt câu hoặc rút gọn lời.` : ''].filter(Boolean);
  $('exp-warn').hidden = !warn.length; $('exp-warn').textContent = warn.join('\n');
  $('exp-go').textContent = SHORT() ? '🎬 Xuất Short (9:16)' : '🎬 Xuất MP4'; const pt = document.querySelector('#screen')?.closest('.panel')?.querySelector('h2'); if (pt) pt.textContent = SHORT() ? '2. Xem trước (Short 9:16)' : '2. Xem trước (16:9)';
  document.body.classList.toggle('short', SHORT());
}
function renderGates() {
  const R = validate(EP, timeline(), keys), f = R.filter(r => r.s === 'FAIL').length, w = R.filter(r => r.s === 'WARN').length;
  $('gates-sum').innerHTML = `Kiểm tra kịch bản: ${f ? `<span class="FAIL">${f} lỗi</span>` : '<span class="PASS">không lỗi</span>'}${w ? `, <span class="WARN">${w} lưu ý</span>` : ''} · ${EP.beats.length} câu · dài ${fmt(TL.frames / TL.fps)}`;
  $('gates').innerHTML = R.map(r => `<div><b class="${r.s}">${r.s === 'PASS' ? 'Đạt' : r.s === 'WARN' ? 'Lưu ý' : 'Lỗi'}</b><span>${r.id}: ${r.msg}</span></div>`).join('');
}

// ---------------- script tools ----------------
$('mode-ai').onclick = () => { $('box-ai').hidden = !$('box-ai').hidden; $('box-json').hidden = true; };
$('mode-json').onclick = () => { $('box-json').hidden = !$('box-json').hidden; $('box-ai').hidden = true; };
$('json-cancel').onclick = () => $('box-json').hidden = true;
$('json-apply').onclick = () => { try { const target = $('json-target').value;
    if (target && target !== NEW_CHAPTER && EP.beats.some(b => b.chapter === target) && !confirm(`Thay toàn bộ câu của ${chapName(EP.chapters.find(c => c.id === target))} bằng JSON vừa dán?`)) return;
    const parsed = readScript($('json-in').value), scriptText = JSON.stringify(parsed);
    if (!target && (parsed.meta || parsed.cast)) { const r0 = mergePasted(scriptText, EP, assets, '', $('json-title').value);   // Short <-> long: never overwrite the other project
      if (r0.kind === 'new' && projKey(r0.ep) !== projKey(EP)) { switchProject(r0.ep).then(autoVoice); $('json-log').textContent = `✓ Đã mở ${projName(r0.ep)} thành dự án riêng (${r0.ep.beats.length} câu). Tập trước vẫn còn trong ô "Dự án".`; $('json-in').value = ''; $('json-title').value = ''; return; } }
    const r = mergePasted(scriptText, EP, assets, target, $('json-title').value); setEpisode(r.ep, { keepVoices: r.kind === 'chapter' }); autoVoice(); if (r.kind === 'chapter') { EP.chapters.forEach(c => c.id !== r.chapter && COLLAPSED.add(c.id)); COLLAPSED.delete(r.chapter); saveCollapsed(); renderCards(); }
    $('json-log').textContent = r.kind === 'new' ? `✓ Đã nạp tập mới: ${r.ep.beats.length} câu.` : `✓ Đã ${r.replaced ? 'thay' : 'thêm'} ${chapName(r.ep.chapters.find(c => c.id === r.chapter))} (${r.chapter}): ${r.ep.beats.filter(b => b.chapter === r.chapter).length} câu. Tổng ${r.ep.beats.length} câu.`; $('json-in').value = ''; $('json-title').value = ''; }
  catch (e) { $('json-log').textContent = 'JSON lỗi: ' + e.message; } };
$('copy-prompt').onclick = async () => { await navigator.clipboard.writeText(buildChatPrompt($('ai-topic').value.trim(), +$('ai-chapters').value || 5, assets, sample));
  $('ai-log').textContent = '✓ Đã copy. Mở Claude hoặc Gemini chat → dán (Ctrl+V) → gửi. Khi nó trả lời, copy khối JSON → bấm "Dán JSON" ở trên → dán → Áp dụng. Muốn chương tiếp theo: nhắn "tiếp".'; };
$('copy-prompt-survival').onclick=async()=>{
 try{await navigator.clipboard.writeText(buildSurvivalChatPrompt($('ai-topic').value.trim(),+$('ai-chapters').value||6));$('ai-log').textContent='✓ Đã copy lệnh Xuyên không sinh tồn. Dán vào một chat AI, nhận JSON rồi dùng Dán JSON trong Studio. App không gọi API ở bước này.';}
 catch(e){$('ai-log').textContent='Chưa copy được lệnh: '+e.message;}
};
$('ai-key').value = LS.getItem('empire_gkey') || ''; $('ai-key').onchange = e => LS.setItem('empire_gkey', e.target.value.trim());
$('ai-go').onclick = async () => {
  const key = $('ai-key').value.trim(), topic = $('ai-topic').value.trim(), log = m => $('ai-log').textContent = m;
  if (!key) return log('Hãy dán Gemini API key (hoặc dùng Cách 1, không cần key).'); if (!topic) return log('Hãy gõ đề tài.');
  $('ai-go').disabled = true;
  try { const ep = await writeEpisode({ key, model: $('ai-model').value, topic, chapters: +$('ai-chapters').value || 5, assets, sample, log });
    setEpisode(normalizeEpisode(ep, assets)); log(`✓ Xong: ${EP.beats.length} câu. Tiếp theo: bấm "Tạo toàn bộ giọng đọc" ở ô 3.`); }
  catch (e) { log('Lỗi: ' + e.message); } finally { $('ai-go').disabled = false; } };
// Only accept complete scripts. A preview can add a filename and/or a line-number gutter.
function readScript(input) {
  const clean = input.replace(/[\u200B\uFEFF]/g, '').trim();
  const fence = [...clean.matchAll(/\x60{3}(?:json)?\s*([\s\S]*?)\x60{3}/gi)];
  if (fence.length > 1) throw Error('Mỗi lần dán một khối JSON. Để nhập nhiều chương, chọn Mở JSON.');
  const body = (fence[0]?.[1] ?? clean).trim();
  let data;
  try { data = JSON.parse(body); }
  catch {
    const lines = body.split(/\r?\n/);
    const numbered = lines.map((line,i) => line.replace(/^\s*(\d+)\s*(?:[|│:]\s*)?/, (all,n) => +n === i+1 ? '' : all)).join('\n');
    let next = 1;
    const gutter = lines.filter(line => {
      if (line.trim() === String(next)) { next++; return false; }
      return true;
    }).join('\n');
    const candidates = [body, numbered, gutter];
    for (const s of candidates) {
      const start = s.search(/[[{]/), end = Math.max(s.lastIndexOf('}'),s.lastIndexOf(']'));
      if (start < 0 || end <= start) continue;
      try { data = JSON.parse(s.slice(start,end+1)); break; } catch {}
    }
    if (!data) throw Error('Đoạn dán bị thiếu hoặc lẫn chữ. Chọn Mở JSON để đọc thẳng file gốc. Không cần bôi đen nội dung.');
  }
  const beats = Array.isArray(data) ? data : data?.beats;
  if (!Array.isArray(beats) || !beats.length || beats.some(b => typeof b?.text !== 'string' || !b.text.trim()))
    throw Error('Thiếu danh sách beats hoặc lời thoại. Hãy chọn file JSON đầy đủ.');
  return data;
}
function prepareFiles(parts, current, assets) {
  const roots = parts.filter(x => x.meta || x.cast);
  if (roots.length > 1) throw Error('Chỉ chọn một tập mỗi lần. Mở riêng file Short.');
  const root = roots[0];
  if (parts.length > 1 && root?.meta?.format === 'short') throw Error('Mở riêng file Short.');
  if (!root && (!current || current.meta.format === 'short')) throw Error('Chọn thêm chương 1 của video dài.');
  let ep = root ? normalizeEpisode(root, assets) : current;
  const seen = new Set(root ? ep.beats.map(b => b.chapter) : []);
  const rest = parts.filter(x=>x!==root).map(x=>{
    const rows = x.beats || x, id = x.chapter || rows[0].chapter;
    if (!id || rows.some(b => b.chapter && b.chapter !== id)) throw Error('Mã chương thiếu hoặc không thống nhất.');
    if (seen.has(id)) throw Error('Chương trùng: '+id+'. Chỉ chọn một bản mỗi chương.');
    if (!root && !ep.chapters.some(c => c.id === id)) throw Error('Chưa tìm thấy '+id+' trong tập đang mở. Chọn thêm chương 1 hoặc dùng Dán JSON để thêm chương mới.');
    seen.add(id); return {x,id};
  });
  rest.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}));
  for (const {x} of rest) ep = mergePasted(JSON.stringify(x),ep,assets).ep;
  return {ep,root};
}
let loadCalendar;
const picker = $('open-file');
picker.multiple = true;
picker.parentElement.firstChild.textContent = 'Mở JSON';
picker.parentElement.title = 'Chọn một file hoặc nhiều chương cùng lúc. Mở Short riêng.';
const fileNote = document.createElement('div');
fileNote.className = 'hint';
fileNote.setAttribute('role','status');
fileNote.textContent = 'Mở JSON · Chọn cùng lúc các chương video dài, kể cả chương 1. Mở Short riêng.';
picker.closest('.ptitle').after(fileNote);
picker.onchange = async e => {
  const files = [...e.target.files]; picker.value = '';
  if (!files.length) return;
  if (busy) return alert('Hãy đợi tạo giọng xong rồi mở JSON.');
  picker.disabled = true;
  try {
    const parts = await Promise.all(files.map(async file => {
      try {
        const input=await file.text();
        let data;
        try { data=JSON.parse(input.replace(/^\uFEFF/,'')); } catch { /* readScript also handles fenced JSON */ }
        if(Array.isArray(data?.items)&&!data.beats){
          if(files.length!==1)throw Error('Mở riêng tệp lịch, không chọn chung với kịch bản.');
          if(!loadCalendar)throw Error('Đang tải ứng dụng, vui lòng thử lại.');
          const count=loadCalendar(data);
          fileNote.textContent='Đã nạp lịch '+count+' video. Chọn video ở trên rồi bấm Mở dự án.';
          return null;
        }
        return readScript(input);
      }
      catch (err) { throw Error(file.name+' — '+err.message); }
    }));
    if(parts[0]===null)return;
    const {ep,root} = prepareFiles(parts,EP,assets);
    const same = projKey(ep) === projKey(EP);
    const old = same ? EP : loadProjects()[projKey(ep)];
    if ((old && root || !root) && !confirm(root ? 'Thay kịch bản đã lưu của '+projName(ep)+' bằng các file đã chọn?' : 'Cập nhật các chương đã chọn vào '+projName(EP)+'? Các chương khác được giữ nguyên.')) return;
    if (same) { setEpisode(ep,{keepVoices:!root}); renderProjects(); }
    else await switchProject(ep);
    $('box-json').hidden = true;
    $('json-log').textContent = '';
    fileNote.textContent = '✓ Đã mở '+(SHORT()?'Short':'video dài')+' · '+new Set(ep.beats.map(b=>b.chapter)).size+' chương · '+ep.beats.length+' câu.';
    if (SHORT()) $('short-log').textContent = fileNote.textContent;
  } catch (err) { fileNote.textContent = err.message; alert(err.message); }
  finally { picker.disabled = false; }
};
$('save-file').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(EP, null, 1)], { type: 'application/json' })); a.download = (EP.meta.episode_id || 'episode') + '.json'; a.click(); };
$('reset-sample').onclick = async () => { if (!confirm('Thay kịch bản hiện tại bằng tập mẫu?')) return; BUFS = {}; FULL = null;  setEpisode(normalizeEpisode(sample, assets)); };
const guideShown = v => { $('guide').hidden = !v; LS.setItem('empire_guide', v ? '1' : '0'); };
$('guide-btn').onclick = () => guideShown($('guide').hidden); $('guide-close').onclick = () => guideShown(false);
if (LS.getItem('empire_guide') !== '1') $('guide').hidden = true;

// ---------------- voice ----------------
const vmsg = m => $('voice-msg').textContent = m;
function setEngine(e) { S.engine = e; saveCfg(); document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.eng === e));
  $('eng-ai').hidden = e === 'file'; $('eng-file').hidden = e !== 'file'; $('expressive-wrap').hidden = e === 'file'; $('dlg-edge-wrap').hidden = e !== 'kokoro';
  const list = e === 'kokoro' ? KOKORO_VOICES : EDGE_VOICES; $('voice').innerHTML = list.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('voice').value = e === 'kokoro' ? S.kokoroVoice : S.edgeVoice; status6();renderSpeakerVoices();
  $('eng-note').textContent = e === 'kokoro' ? 'Kokoro chạy ngay trên máy bạn: lần đầu tải ~90 MB, sau đó dùng mãi miễn phí. Chậm hơn Edge.' : e === 'edge' ? 'Giọng Microsoft Edge miễn phí, tạo rất nhanh, không cần tải gì.' : ''; }
document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {S.local6='';setEngine(b.dataset.eng);changed({voice:true})});
$('voice').onchange = e => { if (S.engine === 'kokoro') S.kokoroVoice = e.target.value; else S.edgeVoice = e.target.value; saveCfg(); };
$('expressive').checked = S.expressive !== false; $('expressive').onchange = e => { S.expressive = e.target.checked; saveCfg(); dropStaleVoices(); };
$('dlg-edge').checked = S.dialogEdge !== false; $('dlg-edge').onchange = e => { S.dialogEdge = e.target.checked;status6(); saveCfg(); renderSpeakerVoices(); dropStaleVoices(); };
// voices made with the other delivery mode (or before 'nhấn nhá' existed) are dropped so they get made again
function dropStaleVoices() { if (S.engine === 'file' || !EP) return; let n = 0;
  for (const b of EP.beats) if (BUFS[b.id] && BUFS[b.id]._text !== sigOf(b)) { delete BUFS[b.id]; delVoice(vk(b.id)); n++; }
  if (n) { FULL = null; changed({ voice: true }); updVoiceInfo(); vmsg(`Đã bỏ ${n} câu có giọng kiểu cũ. Bấm "Tạo toàn bộ giọng đọc" để đọc lại.`); } }
$('speed').value = S.speed; $('speed-v').textContent = (+S.speed).toFixed(2);
$('sfx').checked = S.sfx !== false; $('sfx').onchange = e => { S.sfx = e.target.checked; saveCfg(); };
$('music-on').checked = !!S.musicOn; $('music-on').onchange = e => { S.musicOn = e.target.checked; saveCfg(); if (S.musicOn && !MUSIC) vmsg('Chọn file nhạc nền trước.'); };
$('music-db').value = S.musicDb || 12; $('music-v').textContent = S.musicDb || 12; $('music-db').oninput = e => { S.musicDb = +e.target.value; $('music-v').textContent = S.musicDb; saveCfg(); };
async function setMusic(bytes, name) {
  try { MUSIC = await new OfflineAudioContext(1, 1, SR).decodeAudioData(bytes.slice(0)); $('music-name').textContent = `(${name}, ${fmt(MUSIC.duration)})`; return true; }
  catch (e) { MUSIC = null; $('music-name').textContent = '(không đọc được file nhạc)'; return false; }
}
$('music-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; const bytes = await f.arrayBuffer();
  if (await setMusic(bytes, f.name)) { S.musicOn = true; $('music-on').checked = true; saveCfg(); putVoice('__music__', { bytes, name: f.name }); vmsg(`✓ Đã nạp nhạc nền: ${f.name}`); } };
loadVoices('__music__').then(v => { const m = v.__music__; if (m) setMusic(m.bytes, m.name); });
$('speed').oninput = e => { S.speed = +e.target.value; $('speed-v').textContent = S.speed.toFixed(2); saveCfg(); };

// panel 3: one voice per speaker (stored in the episode: meta.voices)
function renderSpeakerVoices() {
  const box = $('spk-voices'); if (!box || !EP) return; const eng = S.engine === 'kokoro' && !dialogEdge() ? 'kokoro' : 'edge', list = eng === 'kokoro' ? KOKORO_VOICES : EDGE_VOICES;
  box.hidden = S.engine === 'file';
  const used = new Set(EP.beats.map(b => b.speaker).filter(Boolean));
  box.innerHTML = `<summary>🗣 Giọng từng nhân vật (${used.size ? [...used].map(k => SPEAKERS[k] ? speaker75(k) : k).join(', ') : 'chưa có câu thoại'})</summary>` +
    Object.entries(SPEAKERS).filter(([k]) => k !== 'narrator').map(([k, s]) => `<label class="spkrow"><span>${speaker75(k)}${used.has(k) ? ' ●' : ''}</span><select data-spk="${k}" ${locked65(EP,{speaker:k})?"disabled":""}>${list.map(([v, n]) => `<option value="${v}" ${v === (locked65(EP,{speaker:k})||speakerVoice(EP, { speaker: k }, eng)) ? 'selected' : ''}>${n}</option>`).join('')}</select>` +
      `<select data-fx="${k}" title="Hiệu ứng giọng">${VOICE_FX.map(([v, n]) => `<option value="${v}" ${v === fxOf(k, { v2: V2(), fx: EP.meta.voice_fx || {} }) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('');
  box.querySelectorAll('select[data-fx]').forEach(sel => sel.onchange = () => { const k = sel.dataset.fx; EP.meta.voice_fx = { ...(EP.meta.voice_fx || {}), [k]: sel.value };   // effect only: no need to re-read the lines
    FULL = null; persist(); changed({ voice: true }); vmsg(`Hiệu ứng giọng ${SPEAKERS[k].vi}: ${VOICE_FX.find(x => x[0] === sel.value)[1]}.`); });
  box.querySelectorAll('select[data-spk]').forEach(sel => sel.onchange = () => { const k = sel.dataset.spk; EP.meta.voices = EP.meta.voices || {}; EP.meta.voices[k] = { ...(EP.meta.voices[k] || {}), [eng]: sel.value };
    for (const b of EP.beats) if (!b.take5 && b.speaker === k) { delete BUFS[b.id]; delVoice(vk(b.id)); } FULL = null; persist(); changed({ voice: true }); updVoiceInfo(); vmsg(`Đã đổi giọng ${SPEAKERS[k].vi}. Bấm "Tạo toàn bộ giọng đọc" để đọc lại các câu của nhân vật này.`); });
}
const expressiveOn = () => S.engine !== 'file' && S.expressive !== false;
const dialogEdge = () => S.engine === 'kokoro' && S.dialogEdge !== false;
// cache key: text + tone + delivery mode (+ 'k' when Kokoro reads it), so switching engine or mode re-reads the line
const voiceOf = b => locked65(EP,b)||(engineOf(b) === 'kokoro' ? speakerVoice(EP, b, 'kokoro') || S.kokoroVoice : speakerVoice(EP, b, 'edge') || S.edgeVoice);
const role6=b=>on6()&&b.speaker&&b.speaker!=='narrator';
const sigOf = b => b.take5 ? "take:"+b.take5 : (role6(b)?S.local6+'|'+(S.level6??85)+'|ref65|':'')+ (b.rate?"rate:"+b.rate+"|":"")+voiceSig(b, expressiveOn()) + `|t:${b.tone || 'auto'}|v:${voiceOf(b)}|s:${S.speed}` + (engineOf(b) === 'kokoro' ? '|k' + (V2() && !b.speaker ? '|v3' + (b.tone || '') : '') : '') + (SHORT() && (!b.speaker || b.speaker === 'narrator') ? '|short' : '');
// which engine reads this line: Kokoro narrator + Edge characters when "dialogEdge" is on
const engineOf = b => S.engine === 'kokoro' && !(dialogEdge() && speakerVoice(EP, b, 'edge')) ? 'kokoro' : 'edge';
async function synth(b) {
  if(role6(b)){
   try{return await sound6(b,S.local6,S.expressive===false?0:S.level6??85,voiceOf(b),S.speed*(b.rate||1))}
   catch(e){msg6('Local · '+e.message+' · Kiểm tra Start.cmd và kết nối lại.');throw e}
  }
  const opt = { tone: b.tone || 'auto', expressive: S.expressive !== false };
  if (engineOf(b) === 'kokoro') { const narr = !b.speaker || b.speaker === 'narrator', pace = V2() && narr && !EP.meta.studio5 && (!b.tone||b.tone in TONE_SPEED);   // v2: the narrator's speed follows the tone, sentence pauses
    return kokoroVoice(b.text, voiceOf(b), S.speed * (b.rate||1) * (pace ? TONE_SPEED[b.tone] || 1 : 1) * (narr && SHORT() ? 1.1 : 1), vmsg, { ...opt, paced: pace }); }
  return edgeVoice(b.text, speakerVoice(EP, b, 'edge') || S.edgeVoice, S.speed * (b.rate||1) * (SHORT() && (!b.speaker || b.speaker === 'narrator') ? 1.1 : 1), opt);
}
async function genBeat(b, force = false) {
  if(b.take5&&force)throw Error('Chọn Trở lại TTS trước khi tạo lại bản thu.');
  if(b.take5&&!BUFS[b.id])delete b.take5;
  if (BUFS[b.id] && BUFS[b.id]._text === sigOf(b) && !force) return BUFS[b.id];
  const sig = sigOf(b), bytes = await synth(b), buf = await decode(bytes);if(!EP.beats.includes(b)||sig!==sigOf(b))throw Error('Câu đã thay đổi'); buf._text = sig; b._voiceText = sig;
  BUFS[b.id] = buf; FULL = null; await putVoice(vk(b.id), { bytes, text: sig, voice: engineOf(b) === 'kokoro' ? S.kokoroVoice : S.edgeVoice });
  changed({ voice: true }); return buf;
}
let lctx = null;
async function listen(b) { try { const buf = await genBeat(b); lctx && lctx.close(); lctx = new AudioContext(); const s = lctx.createBufferSource(); s.buffer = buf; const g=lctx.createGain();g.gain.value=b.gain??1;s.connect(g);g.connect(lctx.destination); s.start(); }
  catch (e) { vmsg('Lỗi: ' + e.message); } }
audition($('audition'), voice => {
  if (busy) return vmsg('Chờ tác vụ hiện tại hoàn tất trước khi đổi giọng.');
  S.local6='';Object.assign(S, { kokoroVoice:voice, speed:1.05, expressive:true, dialogEdge:false });
  $('expressive').checked = true;
  $('dlg-edge').checked = false;
  $('speed').value = '1.05'; $('speed-v').textContent = '1.05';
  setEngine('kokoro');
  dropStaleVoices();
  changed({voice:true}); updVoiceInfo();
  vmsg('Đã chọn ' + KOKORO_VOICES.find(([id]) => id === voice)[1] + '. Bấm Tạo toàn bộ giọng đọc để cập nhật.');
});
let genStop = false;
$('gen-all').onclick = async () => {
  if (busy||testing6) return;
  if(on6()&&EP.beats.some(b=>role6(b)&&BUFS[b.id]?._text!==sigOf(b))){
   try{if(await probe6()!==S.local6)throw Error('Chọn lại Dùng cho hội thoại')}catch(e){msg6(e.message);vmsg(e.message);return}
  }
  if(busy)return;busy = true; genStop = false; askNotify(); $('gen-all').disabled = true; $('gen-stop').hidden = false; const t0 = performance.now();
  const todo = EP.beats.filter(b => !(BUFS[b.id] && BUFS[b.id]._text === sigOf(b))); let done = 0, fails = 0;
  try {
    if (!todo.length) vmsg('Tất cả câu đã có giọng. Muốn đọc lại một câu: bấm ↻ trên thẻ câu đó, hoặc "Xoá hết giọng" rồi tạo lại.');
    // 3 at a time with Edge (fast server), 1 at a time with Kokoro (runs on this computer)
    const par = S.engine === 'kokoro' ? 1 : 3, queue = [...todo];
    await Promise.all([...Array(par)].map(async () => { while (queue.length && !genStop) { const b = queue.shift();
      for (let k = 0; k < 3; k++) { try { await genBeat(b); break; } catch (e) { if(role6(b)){genStop=true;fails++;break}if (k === 2) { fails++; vmsg('Lỗi câu ' + b.id + ': ' + e.message); } else await new Promise(r => setTimeout(r, 1200)); } }
      done++; $('gen-bar').style.width = (100 * done / todo.length) + '%'; const eta = (performance.now() - t0) / 1000 / done * (todo.length - done);
      vmsg(`Đang đọc ${done}/${todo.length} câu… còn khoảng ${fmt(eta)} (có thể chuyển tab)`); document.title = `${Math.round(100 * done / todo.length)}% giọng đọc · Empire Studio`; } }));
    document.title = todo.length && !genStop ? '✓ Giọng xong · Empire Studio' : BASE_TITLE0; if (todo.length && !genStop) notify('Empire Studio: giọng đọc đã xong', `${todo.length} câu`);
    if (todo.length) vmsg(genStop ? (fails?'Lỗi local. Xem ô V6.4, kết nối lại rồi bấm tạo tiếp.':'Đã dừng.') : fails ? `Xong, nhưng ${fails} câu bị lỗi: bấm "Tạo toàn bộ" lần nữa để thử lại.` : `✓ Xong ${todo.length} câu. Bấm ▶ ở ô 2 để xem có tiếng.`);
  } finally { busy = false; $('gen-all').disabled = false; $('gen-stop').hidden = true; }
};
$('gen-stop').onclick = () => genStop = true;
$('clear-voice').onclick = async () => { if (!confirm('Xoá giọng của tất cả các câu?')) return; BUFS = {}; FULL = null; for (const b of EP.beats){if(b.take5)await delVoice(voicePrefix()+'take:'+b.take5);delete b.take5;await delVoice(vk(b.id));if(!SHORT())await delVoice(b.id)}persist(); vmsg('Đã xoá giọng.'); changed({ voice: true }); };
$('dl-voice').onclick = async () => { const t = await voiceTrack(); if (!t) return vmsg('Chưa có giọng nào.'); const a = document.createElement('a'); a.href = URL.createObjectURL(toWav(t.getChannelData(0), t.sampleRate)); a.download = (EP.meta.episode_id || 'empire') + '_voice.wav'; a.click(); };
$('copy-text').onclick = async () => { await navigator.clipboard.writeText(EP.beats.map(b => b.text).join('\n\n')); vmsg('✓ Đã copy lời đọc. Mỗi câu một đoạn.'); };
function syncFullAudioNote(){
 const f=fullInput?.ep===EP?fullInput:null;
 $('voice-remove-srt').hidden=!f?.sub;
 $('voice-cue-note').textContent=f?.sub?'SRT đã chọn: '+f.sub.name
   :'Có SRT đúng lời và đúng bản thu thì app dùng mốc đó thay vì đoán theo khoảng lặng.';
}
const activeAudio=()=>{
 if(fullInput?.ep!==EP)fullInput={ep:EP,buffer:null,sub:null,run:0};
 return fullInput;
};
async function resolveFullAudio(state){
 const seq=++state.run;
 const current=()=>fullInput===state&&state.ep===EP&&state.run===seq;
 if(!current()||!state.buffer)return;
 FULL=null;changed({voice:true});
 try{
  let result;
  if(state.sub){
   const {timingsFromSrt}=await import('./core/voice-cues.mjs');
   if(!current())return;
   result=timingsFromSrt(state.sub.text,EP.beats,state.buffer.duration);
  }else result=align(state.buffer.getChannelData(0),state.buffer.sampleRate,EP.beats);
  if(!current())return;
  FULL={buffer:state.buffer,words:result.words};
  vmsg(state.sub?'✓ Dùng '+result.cues+' mốc SRT cho file '+fmt(state.buffer.duration)+'.'
    :'✓ Đã tự căn file '+fmt(state.buffer.duration)+'. Có SRT đúng bản thu thì gắn để dùng mốc có sẵn.');
  changed({voice:true});
 }catch(error){if(current())vmsg('Chưa khớp giọng · '+error.message)}
}
$('voice-file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||job||!EP)return;
 const state=activeAudio(),seq=++state.run;FULL=null;state.buffer=null;
 changed({voice:true});vmsg('Đang mở file giọng…');
 let ac;
 try{
  ac=new AudioContext();
  const buf=await ac.decodeAudioData(await f.arrayBuffer());
  if(fullInput!==state||state.ep!==EP||state.run!==seq)return;
  state.buffer=buf;await resolveFullAudio(state);
 }catch(error){if(fullInput===state&&state.ep===EP&&state.run===seq)vmsg('Lỗi mở file giọng · '+error.message)}
 finally{if(ac)ac.close().catch(()=>{});}
};
$('voice-srt-file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||job||!EP)return;
 if(f.size>1000000){vmsg('Tệp SRT quá lớn.');return;}
 const state=activeAudio(),ep=EP;
 try{
  const text=await f.text();if(fullInput!==state||EP!==ep)return;
  state.sub={name:f.name,text};syncFullAudioNote();
  if(state.buffer)await resolveFullAudio(state);
  else vmsg('Đã chọn SRT. Bây giờ chọn file giọng của đúng bản thu.');
 }catch(error){vmsg('Không đọc được tệp SRT · '+error.message)}
};
$('voice-remove-srt').onclick=async()=>{
 if(job||fullInput?.ep!==EP)return;
 fullInput.sub=null;syncFullAudioNote();if(fullInput.buffer)await resolveFullAudio(fullInput);
};

// ---------------- preview ----------------
async function loadPlayer() { const tl = timeline(); if (player.timeline !== tl) { $('loading').textContent = 'Đang vẽ nhân vật…'; try{await player.load(tl, (d, n) => $('loading').textContent = `Đang vẽ nhân vật ${d}/${n}…`)}catch(e){$('loading').textContent='Không tải được cảnh. Kiểm tra mạng rồi bấm Phát để thử lại.';throw e}
if(tl!==player.timeline)return; $('loading').textContent = ''; $('seek').max = tl.frames - 1; } }
function draw(f) { if (!player.timeline) return; f = Math.min(f, player.timeline.frames - 1); player.render(f); $('seek').value = f;
  const tl = player.timeline, bi = player.beatAt(f), b = tl.beats[bi]; const time = `${fmt(f / tl.fps)} / ${fmt(tl.frames / tl.fps)}`;
  if($('time').textContent!==time)$('time').textContent=time;
  if(highlighted===b)return;
  $('beat-label').textContent = `Câu ${bi + 1}/${tl.beats.length} · ${footageRef(b.footage)?.name||sceneName(b.scene)} · ${b.text_vi || b.text}`;
  renderSceneOverview(b,bi);
  highlighted=b;
  const prev = document.querySelector('.card.on'), cur = document.querySelector(`.card[data-i="${bi}"]`);
  if (prev !== cur) { prev && prev.classList.remove('on'); if (cur) { cur.classList.add('on'); if (playing) { const box = $('cards'), r = cur.offsetTop - box.offsetTop; if (cur.offsetParent && (r < box.scrollTop || r > box.scrollTop + box.clientHeight - 80)) box.scrollTo({ top: r - 40, behavior: 'smooth' }); } } }
  document.querySelectorAll('.chap').forEach(h => h.classList.toggle('on', h.dataset.ch === b.chapter)); }
function seekBeat(i) { stop(); const b = timeline().beats[i]; draw(b.f0 + 6); }
$('seek').oninput = e => { const was = playing; stop(); draw(+e.target.value); if (was) play(); };
$('subs').onchange = e => { player.subtitles = e.target.checked; draw(+$('seek').value); };
let playing = false, raf = 0, actx = null, src = null;
$('play').onclick = () => playing ? stop() : play();
async function play() {
  await loadPlayer(); const tl = player.timeline; let from = +$('seek').value; if (from >= tl.frames - 2) from = 0;
  playing = true; $('play').textContent = '⏸ Dừng'; const t = await track(); actx = new AudioContext(); const T0 = actx.currentTime + 0.05;
  if (t) { src = actx.createBufferSource(); src.buffer = t; src.connect(actx.destination); src.start(T0, from / tl.fps); }
  let prev=-1,count=0,stamp=performance.now();const loop = () => { if (!playing) return; const f = Math.floor(from + Math.max(0, actx.currentTime - T0) * tl.fps); if (f >= tl.frames) return stop(); if(f!==prev){prev=f;draw(f);count++}const now=performance.now();if(now-stamp>=1000){$('fps5').textContent=Math.round(count*1000/(now-stamp))+' / '+tl.fps+' FPS';count=0;stamp=now} raf = requestAnimationFrame(loop); }; loop();
}
function stop() { playing = false; $('play').textContent = '▶ Phát'; cancelAnimationFrame(raf); try { src && src.stop(); } catch (e) {} src = null; actx && actx.close(); actx = null; }

// ---------------- export ----------------
const BASE_TITLE = document.title;
const setTitle = t => document.title = t ? `${t} · Empire Studio` : BASE_TITLE;
function notify(title, body) { try { if (window.Notification && Notification.permission === 'granted' && document.hidden) new Notification(title, { body, icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext y=%22.9em%22 font-size=%2290%22%3E👑%3C/text%3E%3C/svg%3E' }); } catch (e) {} }
const askNotify = () => { try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} };
let job = null;
$('exp-go').onclick = async () => {
  const gaps=missingParts(EP);
  if(gaps.length){$('exp-msg').textContent=gaps.join(' · ');return}
  if(job||busy)return;
  if(S.engine==='file'&&fullInput?.ep===EP&&(fullInput.sub||fullInput.buffer)&&!FULL){
    $('exp-msg').textContent='Chưa xuất: file tiếng và mốc SRT chưa khớp. Sửa trong mục Giọng đọc trước.';
    return;
  }
  let preparingCancelled=false, output, exportedFormat;
  job={stop:()=>{preparingCancelled=true;}};
  const sourceId=EP.meta.episode_id||'empire', chapter=$('chapter5').value;
  const fps=+$('hz5').value, bitrate=+$('bitrate').value, subtitles=$('exp-subs').checked, autoDownload=$('exp-auto').checked;
  const controls=['proj','tab-long','tab-short','short-apply','json-apply','ai-go','reset-sample'].map(id=>[$(id),$(id)?.disabled]).filter(([el])=>el);
  for(const [el] of controls)el.disabled=true;
  askNotify(); stop();
  const previous=$('exp-link');if(previous.href.startsWith('blob:')){URL.revokeObjectURL(previous.href);previous.removeAttribute('href')}
  $('exp-go').disabled = true; $('exp-stop').hidden = false; $('exp-link').hidden = true; const t0 = performance.now();
  try {
    const tl=structuredClone(timeline()),range=exportRange(tl,chapter,fps);
    const interactionIssues=tl.beats.filter(b=>b.f1>range.start&&b.f0<range.end).flatMap(b=>nativeBeatErrors(b));
    if(interactionIssues.length)throw Error(interactionIssues.join('; '));
    const mix=await track(),t=chapter&&mix?sliceTrack(mix,range.start,range.end,tl.fps):mix;
    if(preparingCancelled){$('exp-msg').textContent='Đã huỷ.';setTitle('');return;}
    const canvas=document.createElement('canvas');output=createPlayer(canvas,{subtitles});
    await output.load(tl);
    const exact=needsFootage(tl.beats,range.start,range.end).length>0;
    if(exact){await output.preflightMedia(range.start,range.end);await output.renderExact(range.start);}
    else output.render(range.start);
    if(preparingCancelled){$('exp-msg').textContent='Đã huỷ.';setTitle('');return;}
    job = exportVideo({canvas,requireExact:exact,render:i=>exact?output.renderExact(range.at(i)):output.render(range.at(i)),frames:range.frames,fps, track: t, bitrate,
      onFormat:value=>{exportedFormat=value;},
      onProgress: p => { $('exp-bar').style.width = (100 * p).toFixed(1) + '%'; const el = (performance.now() - t0) / 1000; $('exp-msg').textContent = `Đang xuất ${Math.round(100 * p)}% · còn khoảng ${fmt(p > .02 ? el / p * (1 - p) : 0)} · có thể chuyển tab, đừng đóng tab này`; setTitle(`${Math.round(100 * p)}% đang xuất`); } });
    const blob = await job.done;
    if (blob) { const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', a = $('exp-link'); URL.revokeObjectURL(a.href);a.href = URL.createObjectURL(blob); a.download = `${sourceId}${chapter?'-'+chapter:''}.${ext}`;
      a.textContent = `⬇ Tải video (${ext.toUpperCase()}, ${(blob.size / 1e6).toFixed(0)} MB)`; a.hidden = false; $('exp-msg').textContent = `✓ Xuất xong trong ${fmt((performance.now() - t0) / 1000)}.${autoDownload ? ' Video đã được tự tải về (xem thư mục Downloads).' : ''}`;
      if(exportedFormat?.audio==='opus')$('exp-msg').textContent+=' Âm thanh Opus: mở file kiểm tiếng trên Windows trước khi dùng.';
      if (autoDownload) a.click(); setTitle('✓ Video xong'); notify('Empire Studio: video đã xong', `${a.download} · ${(blob.size / 1e6).toFixed(0)} MB`); }
    else { $('exp-msg').textContent = 'Đã huỷ.'; setTitle(''); }
  } catch (e) { $('exp-msg').textContent = 'Lỗi xuất video: ' + e.message; setTitle('⚠ Lỗi xuất'); notify('Empire Studio: lỗi xuất video', e.message); }
  finally { output?.dispose(); job = null; for(const [el,disabled] of controls)el.disabled=disabled; $('exp-go').disabled = false; $('exp-stop').hidden = true; player.subtitles = $('subs').checked; draw(+$('seek').value); }
};
$('exp-stop').onclick = () => job && job.stop();
function dlSrt(lang) {
  const tl = timeline(), txt = buildSrt(tl, lang), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'application/x-subrip;charset=utf-8' }));
  a.download = `${EP.meta.episode_id || 'empire'}.${lang}.srt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  $('exp-msg').textContent = `✓ Đã tải phụ đề ${lang === 'en' ? 'tiếng Anh' : 'tiếng Việt'}. Thời gian theo giọng đọc; câu nào chưa tạo giọng thì dùng thời gian ước tính, nên tạo đủ giọng rồi mới tải.`;
}
$('srt-en').onclick = () => dlSrt('en');
$('srt-vi').onclick = () => dlSrt('vi');
function updYT() {
  const tl = timeline(), ch = EP.chapters.map(c => { const b = tl.beats.find(x => x.chapter === c.id); return b ? `${fmt(b.f0 / tl.fps)} ${c.title}` : null; }).filter(Boolean);
  if (ch.length) ch[0] = ch[0].replace(/^\d+:\d+/, '0:00');
  const credit = 'Characters: vector puppets by Nur Mohammad Duari (CC BY 4.0).' + (S.engine === 'kokoro' ? '\nVoice: Kokoro-82M (Apache 2.0).' : '');
  $('yt').value = `${EP.meta.title}\n\n${EP.beats.slice(0, 2).map(b => b.text).join(' ')}\n\n${ch.length > 1 ? 'Chapters:\n' + ch.join('\n') + '\n\n' : ''}${credit}\n\n#history #empire #animation`;
}
$('yt-copy').onclick = () => navigator.clipboard.writeText($('yt').value);

document.addEventListener('visibilitychange', () => { if (!document.hidden && /✓|⚠/.test(document.title)) setTimeout(() => document.title = BASE_TITLE0, 4000); });

import {roles75,portrait75} from './engine/scenes/packs/waterloo.mjs';
const waterloo75=()=>EP?.meta?.waterloo===true;
function speaker75(k){return (waterloo75()&&roles75[k]?.[0])||SPEAKERS[k].vi}
import {cast5,lead,roster5} from './engine/scenes/packs/outoftime5.mjs';
KOKORO_VOICES.push(['am_eric','Eric – nam (Mỹ)']);
// V5: a pilot opens as a separate project. Voice overrides are kept on this device.
const top5 = document.createElement('section');
top5.className='panel';
top5.innerHTML=`<div class="row wrap"><strong style="color:#ffd06c">OutOfTime · V5</strong><button id="pilot5" class="primary" disabled>Mở mẫu V5 · 1 phút</button><button id="edge5">Edge · Phân vai</button><button id="kok5">Kokoro · Phân vai</button><span id="note5" class="hint" role="status">Mở mẫu, chọn giọng và bấm Tạo toàn bộ giọng đọc.</span></div>
<details id="cast5"><summary style="cursor:pointer;margin-top:8px">Nhân vật · Kiểm tra cảnh và giọng</summary>
<div class="row wrap"><label>Biểu cảm <select id="faces5"><option value="calm">Bình tĩnh</option><option value="rage">Giận dữ</option><option value="terrified">Sợ hãi</option><option value="delight">Vui</option></select></label>
<button id="keep5">Lưu giọng cho series</button><button id="recall5">Áp dụng bộ đã lưu</button></div>
<div id="portraits5" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0"></div><div class="hint" id="audit5"></div></details>`;
document.querySelector('.tabs').after(top5);
const panel75=document.createElement('section');
panel75.className='panel';
panel75.innerHTML='<div class="row wrap"><strong style="color:#ffd06c">Waterloo · V7.5</strong><button data-w="Long" disabled>6 chương · 16:9</button><button data-w="Short1" disabled>Short 1 · Chiếc xô</button><button data-w="Short2" disabled>Short 2 · Trang 100</button></div><div class="hint" id="waterStatus" role="status"></div>';
top5.before(panel75);
function worldsDemo(version, label, file, hint, sampleRevision){
 const btn=document.createElement('button');
 btn.textContent=label; btn.disabled=true; panel75.before(btn);
 btn.onclick=async()=>{
  if(busy||job||testing6||liveMic)return alert('Đợi tác vụ hiện tại hoàn tất.');
  btn.disabled=true;
  try{
    const r=await fetch(file);
    if(!r.ok)throw Error('HTTP '+r.status);
    const ep=normalizeEpisode(await r.json(),assets);
    // An updated built-in sample opens next to, never over, an older saved edit.
    if(sampleRevision)ep.meta.episode_id=(ep.meta.episode_id||'empire_sample')+'_'+sampleRevision;
    const key=projKey(ep);
    if(busy||job||testing6||liveMic)throw Error('Đang bận');
    if(projKey(EP)!==key)await switchProject(loadProjects()[key]||ep);
    stop();$('seek').value=0; await loadPlayer();draw(0); vmsg(hint);
  }catch(e){vmsg('Không mở được mẫu '+version+' · '+e.message)}
  finally{btn.disabled=false}
 };
 return btn;
}
const demo84=worldsDemo('V8.4','🌍 V8.4 · Giao pizza qua 3 thế giới','samples/Worlds-V8.4.json','Mở 🌍 dưới mỗi câu để đổi thế giới và hành động. Mẫu chưa tạo giọng.');
const demo85=worldsDemo('V8.5','👥 V8.5 · NPC phản ứng qua 3 thế giới','samples/NPC-V8.5.json','Bấm 🌍 dưới từng câu → Phản ứng NPC. Chọn Tắt để so cùng cảnh. Mẫu chưa tạo giọng.');
const demo86=worldsDemo('V8.6','❤️ V8.6 · Giữ chỉ số qua cảnh','samples/Survival-V8.6.json','Mở 🌍 để sửa mức thay đổi. Mẫu: mất 30 HP, sang La Mã vẫn 70, dùng thuốc lên 95.');
const demo87=worldsDemo('V8.7','🎥 V8.7 · Một cảnh, nhiều góc máy','samples/Camera-V8.7.json','Mở 🌍 để đổi góc máy và không khí của từng câu. Ba câu đầu dùng cùng một bối cảnh.');
const demo88=worldsDemo('V8.8','✅ V8.8 · Kịch bản mẫu có lỗi','samples/Director-V8.8.json','Mẫu cố ý gán nhầm vai/giọng và làm thiếu đạo cụ. Bấm Soát trước khi xuất để xem.');
const preflight=document.createElement('details');
preflight.className='panel';
preflight.innerHTML='<summary style="cursor:pointer">Soát trước khi xuất</summary><p class="hint">Tìm lỗi có dữ liệu để đối chiếu: vai, người nói, đạo cụ, cảnh lặp và giọng chưa tạo. Không tự sửa kịch bản.</p><button type="button" id="cut-review" disabled>Kiểm tra tập hiện tại</button><p role="status" id="cut-status"></p><div id="cut-issues"></div>';
panel75.before(preflight);
const visualCount=issues=>issues.filter(x=>['visual','continuity'].includes(x.category)&&x.level!=='suggestion').length;
function renderCutReview(){
 const out=$('cut-issues');out.replaceChildren();
 if(!EP?.beats?.length){$('cut-status').textContent='Chưa có kịch bản để kiểm tra.';return;}
 const ready=new Set(Object.keys(okBufs()));
 const issues=reviewCut(EP,timeline(),{voiced:ready,fullAudio:!!FULL});
 const missing=issues.filter(x=>x.code==='voice').length, visual=visualCount(issues), hints=issues.filter(x=>x.code==='visual-suggestion').length;
 $('cut-status').textContent=visual+' vấn đề theo dữ liệu dàn cảnh · '+hints+' gợi ý xem hình từ lời kể · '+(issues.length-visual-missing-hints)+' lưu ý khác · '+missing+' câu chưa có giọng.';
 for(const item of issues.slice(0,100)){
   const line=document.createElement('p'),btn=document.createElement('button'),note=document.createElement('span');
   btn.type='button';btn.textContent='Câu '+(item.i+1)+' →';note.textContent=' '+item.msg+(item.advice?' Cách sửa: '+item.advice:'');
   btn.onclick=()=>{
    const b=EP.beats[item.i];if(!b)return;
    if(COLLAPSED.delete(b.chapter)){saveCollapsed();renderCards();}
    seekBeat(item.i);document.querySelector('.card[data-i="'+item.i+'"]')?.scrollIntoView({block:'center'});
   };
   line.append(btn,note);out.append(line);
 }
 if(issues.length>100){const line=document.createElement('p');line.textContent='Hiện 100 điểm đầu. Sửa xong rồi soát lại.';out.append(line);}
}
$('cut-review').onclick=renderCutReview;
preflight.ontoggle=()=>{if(preflight.open&&EP)renderCutReview();};
const demo89=worldsDemo('V8.9','✂ V8.9 · Tập dài mẫu để tách Short','samples/Shorts-V8.9.json','Mở Tách Short từ tập dài để chọn một trong ba đoạn đã đánh dấu, sửa hook và câu chốt.');
const shortWorkshop=document.createElement('details');
shortWorkshop.className='panel';
shortWorkshop.innerHTML='<summary style="cursor:pointer">Tách Short từ tập dài</summary><p class="hint">Tạo dự án dọc riêng. Câu thoại gốc được giữ; hook và câu chốt dưới đây là chữ trên hình, không tự viết lời đọc mới.</p><div id="cut-options"></div><p id="short-maker-status" role="status"></p>';
panel75.before(shortWorkshop);
let makingShort=false;
function renderShortWorkshop(manual=null){
 const host=$('cut-options');host.replaceChildren();
 if(!EP?.beats?.length||SHORT()){$('short-maker-status').textContent='Mở tập dài để tách đoạn.';return;}
 const source=EP,t=timeline(),report=shortCandidatesReport(source,t),cuts=[...report.cuts];
 if(manual&&!cuts.some(c=>c.key===manual.key))cuts.push(manual);
 $('short-maker-status').textContent=report.message||'Kiểm tra hook và câu chốt của từng Short trước khi mở.';
 const picker=document.createElement('div');picker.className='row wrap';
 const rangeInputs=['Câu đầu','Câu cuối'].map((label,i)=>{
  const l=document.createElement('label'),a=document.createElement('input');a.type='number';a.min=1;a.max=source.beats.length;a.step=1;
  a.value=manual?[manual.a+1,manual.b+1][i]:i===0?1:Math.min(6,source.beats.length);
  l.append(label,a);picker.append(l);return a;
 });
 const add=document.createElement('button');add.textContent='Xem đoạn đã chọn';picker.append(add);host.append(picker);
 add.onclick=()=>{const manualCut=manualShortCandidate(source,t,...rangeInputs.map(x=>x.valueAsNumber));
  if(!manualCut){$('short-maker-status').textContent='Chọn từ 5 đến 9 câu và dưới 60 giây.';return;}
  renderShortWorkshop(manualCut);
 };
 for(const cut of cuts){
   const panel=document.createElement('details');const sum=document.createElement('summary');
   sum.textContent=cut.title+' · câu '+(cut.a+1)+'–'+(cut.b+1)+(cut.marked?' · đã đánh dấu':' · gợi ý cần xem lại');
   panel.append(sum);
   const fields={};
   for(const [key,label,value,max] of [['title','Tên Short',cut.title,90],['hook','Câu mở',cut.hook,72],['payoff','Câu chốt',cut.payoff,72]]){
     const wrap=document.createElement('label'),input=document.createElement('input');input.value=value;input.maxLength=max;
     wrap.append(label,input);panel.append(wrap);fields[key]=input;
   }
   const btn=document.createElement('button');btn.type='button';btn.textContent='Mở Short 9:16';panel.append(btn);
   btn.onclick=async()=>{
    if(busy||job||testing6||liveMic||makingShort||EP!==source)return;
    makingShort=true;btn.disabled=true;
    try{
     const titles=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
     const result=makeShortProject(source,cut,titles,t), key=projKey(result.project), existing=loadProjects()[key];
     if(existing){await switchProject(existing);vmsg('Đã mở bản Short đã lưu; không ghi đè chỉnh sửa cũ.');return;}
     const prefix=voicePrefix(),prevFull=!!FULL;
     const originals=result.originalIds.map(id=>{
       const beat=source.beats.find(x=>x.id===id);if(!beat)return null;
       return {id,text:beat.text,sig:sigOf(beat),key:beat.take5?prefix+'take:'+beat.take5:vk(id),take:!!beat.take5};
     });
     const prevSaved=await loadVoices(prefix);
     if(EP!==source)return;
     const prevVoiceKeys=originals.map(o=>o&&{...o,record:prevSaved[o.key]||(!o.take?prevSaved[o.id]:null)});
     await switchProject(result.project); const target=EP;let reused=0;
     for(const [i,beat] of target.beats.entries()){
       if(EP!==target)break;
       const src=prevVoiceKeys[i];
       if(!src?.record||src.record.text!==src.sig||src.text!==beat.text)continue;
       try{
        const buf=await decode(src.record.bytes);if(EP!==target)break;
        if(src.take){
          // A per-line take is copied as a take, rather than being relabeled as new synthesis.
          const take=src.sig.startsWith('take:')?src.sig.slice(5):''; if(!take)continue;
          const sig='take:'+take;
          if(!await putVoice(voicePrefix()+sig,{bytes:src.record.bytes,text:sig,voice:src.record.voice}))continue;
          if(EP!==target)break;beat.take5=take;buf._text=beat._voiceText=sig;BUFS[beat.id]=buf;reused++;continue;
        }
        const sig=sigOf(beat);
        if(sig!==src.sig)continue; // Short narrator speed/voice mode differs: don't stamp stale audio as valid.
        if(!await putVoice(vk(beat.id),{bytes:src.record.bytes,text:sig,voice:src.record.voice}))continue;
        if(EP!==target)break;
        buf._text=beat._voiceText=sig;BUFS[beat.id]=buf;reused++;
       }catch{}
     }
     if(EP!==target)return;
     persist();changed({voice:true});
     const tl=timeline(), sec=tl.frames/tl.fps;
     const msg='Đã mở Short riêng · '+fmt(sec)+' · dùng lại '+reused+'/'+target.beats.length+' câu giọng.'
      +(sec>60?' ⚠ Sau khi ráp giọng, bản hiện tại vượt 60 giây.':'')
      +(prevFull?' File thu cả tập không được tách tự động.':'');
     vmsg(msg);$('short-log').textContent=msg;
    }catch(e){$('short-maker-status').textContent='Không mở được Short: '+e.message;}
    finally{makingShort=false;btn.disabled=false;}
   };
   host.append(panel);
 }
}
shortWorkshop.ontoggle=()=>{if(shortWorkshop.open)renderShortWorkshop();};
const demo90=worldsDemo('V9.0','🎬 V9.0 · Tập mẫu tái sinh 1986','samples/OutOfTime-V9-Pilot.json','Tập mẫu thử quy trình, chưa có giọng. Mở Quy trình OutOfTime để kiểm tra từng bước.');
const workflow=document.createElement('details');
workflow.className='panel';
workflow.innerHTML='<summary style="cursor:pointer">Quy trình OutOfTime</summary><p class="hint">Tỉnh dậy trong một thân phận → đặt mục tiêu → trả giá cho lựa chọn → chốt tập.</p><div id="production-steps" class="row wrap"></div><p id="production-state" role="status"></p>';
panel75.before(workflow);
function openProductionPart(tab){
 if(!EP?.beats?.length)return;
 if(tab==='story'){openReader();return;}
 if(tab==='voice'){$('gen-all').scrollIntoView({block:'center'});return;}
 if(tab==='review'){showStudioPanel(preflight);renderCutReview();preflight.scrollIntoView({block:'start'});return;}
 if(tab==='short'){showStudioPanel(shortWorkshop);renderShortWorkshop();shortWorkshop.scrollIntoView({block:'start'});return;}
 if(tab==='export'){$('exp-go').scrollIntoView({block:'center'});}
}
for(const [key,label] of [['story','1. Xem kịch bản'],['voice','2. Nghe thử giọng'],['review','3. Soát tập'],['short','4. Tách Short'],['export','5. Tới nút xuất']]){
 const btn=document.createElement('button');btn.type='button';btn.textContent=label;
 btn.onclick=()=>openProductionPart(key);$('production-steps').append(btn);
}
function updateProductionStatus(){
 if(!workflow.open||!EP?.beats?.length)return;
 const t=timeline(), voiced=FULL?EP.beats.length:Object.keys(okBufs()).length;
 const issues=visualCount(reviewCut(EP,t));
 $('production-state').textContent=(SHORT()?'Short 9:16':'Tập dài 16:9')+' · '+EP.beats.length+' câu · '+fmt(t.frames/t.fps)
   +' · giọng '+voiced+'/'+EP.beats.length+' · '+issues+' cảnh báo dựng'+(SHORT()?'':' · '+shortCandidates(EP,t).length+' đoạn Short');
}
workflow.ontoggle=updateProductionStatus;
const m1Demo=worldsDemo('V11.2','M1 · Ca đêm','samples/M1-Night-Shift.json','Sam tỉnh dậy, mặc áo và nhặt chìa khóa.');
const demo17=worldsDemo('V11','Chìa khóa · Tủ 17','samples/key17.json','Mốc chạm theo từ nhận và mở.');
const demo92=worldsDemo('V9.2','Tập mẫu tái sinh · Hành động thật','samples/OutOfTime-V9-Visual.json','Mẫu hành động thật: ghế, áo, thẻ, cửa, phong bì và đồng hồ. Mở 🌍 trên từng câu để đối chiếu.','preview96r2');
const demo96=worldsDemo('V9.6','Tái Sinh 1986 · Bản dài 7 phút','samples/OutOfTime-V9.6-Long.json','Mẫu 96 câu: kiểm tra cảnh trước, sau đó tạo giọng Kokoro hoặc tách Short.','preview96r3');
const survivalToggle=document.createElement('button');
survivalToggle.disabled=true;
panel75.before(survivalToggle);
function updateSurvivalToggle(){
 survivalToggle.textContent=EP?.meta?.survival?'Tắt hiển thị chỉ số sinh tồn':'Bật hiển thị chỉ số sinh tồn';
 if(EP?.meta?.survival?.hud===false)survivalToggle.textContent='Bật hiển thị chỉ số sinh tồn';
}
survivalToggle.onclick=()=>{
 if(busy||job||testing6||liveMic||!EP)return;
 const settings=EP.meta.survival;
 if(!settings)EP.meta.survival={stats:{hp:{start:100,max:100},stamina:{start:80,max:100},water:{start:50,max:100}}};
 else settings.hud=settings.hud===false;
 persist();renderCards();changed();updateSurvivalToggle();
};
const buttons75=panel75.querySelectorAll('button');
for(const btn of buttons75)btn.onclick=async()=>{
 if(busy||job||testing6||liveMic)return alert('Đợi tác vụ hiện tại hoàn tất.');
 buttons75.forEach(b=>b.disabled=true);
 try{
  const response=await fetch('samples/Waterloo-V7.5-'+btn.dataset.w+'.json',{cache:'no-store'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const {ep}=prepareFiles([readScript(await response.text())],EP,assets);
  if(busy||job||testing6||liveMic)throw Error('Đang bận');
  const key=projKey(ep);
  if(projKey(EP)!==key)await switchProject(loadProjects()[key]||ep);
  stop();$('seek').value=0;await loadPlayer();draw(0);
 }catch(err){$('waterStatus').textContent='Không mở được Waterloo · '+err.message}
 finally{buttons75.forEach(b=>b.disabled=false)}
};
import {speak} from './core/tts.mjs';
const endpoint6='http://127.0.0.1:7864',refs6=new Map();
const local6=document.createElement('details');
local6.className='panel';
local6.innerHTML=`<summary style="cursor:pointer;color:#ffd06c;font-weight:700">V6.5 · Giọng trên máy · Thử nghiệm tiếng Anh</summary>
<div class="row wrap" style="margin:10px 0"><button id="setup65" class="primary">Cài tự động Windows · 6.4.2</button><button id="get6">Bộ cài cũ (ZIP)</button><button id="check6">Kết nối máy này</button><button id="use6" class="primary">Dùng cho hội thoại</button><button id="off6">Tắt local</button></div>
<div class="hint">Nếu bản cũ dừng ở bước 4, đóng cửa sổ cũ. Mở file .cmd vừa tải, chờ READY rồi chọn Dùng cho hội thoại. Lần đầu tải nhiều GB. Những lần sau mở Empire Studio Voice trên Desktop.</div>
<div class="row wrap" style="margin:10px 0"><select id="line6" aria-label="Câu thử"><option>Olaf · Gọi Bjorn</option><option>Tướng · Hô lệnh</option><option>Bjorn · Hoảng loạn</option><option>Vua · Giận dữ</option></select><label>Cường độ <input id="level6" type="range" min="0" max="100" step="5"><span id="value6"></span></label><button id="normal6">Nghe A · Bình thường</button><button id="hot6">Nghe B · Cao trào</button></div>
<div id="state6" class="hint" role="status"></div><div id="msg6" role="status" class="hint"></div>`;
// Keep daily tools visible. Move the same DOM nodes; their listeners, sample IDs and saved data remain unchanged.
const studioToolbar=document.createElement('div');
studioToolbar.className='studio-toolbar';
studioToolbar.setAttribute('role','group');
studioToolbar.setAttribute('aria-label','Công cụ dựng video');
const extras=document.createElement('details');
extras.className='panel studio-drawer';
extras.innerHTML='<summary>Mẫu cũ và cài đặt</summary><div class="studio-extra-buttons"></div>';
const extrasButtons=extras.querySelector('.studio-extra-buttons');
extrasButtons.append(m1Demo,demo17,demo92,demo84,demo85,demo86,demo87,demo88,demo89,demo90,survivalToggle,$('reset-sample'));
local6.querySelector('summary').textContent='Giọng đọc trên máy';
extras.append(local6,panel75,top5);
const castLibrary=document.createElement('details');
castLibrary.id='cast-library';castLibrary.className='panel studio-drawer';castLibrary.hidden=true;
castLibrary.innerHTML='<summary>Kho nhân vật</summary><div id="work-cast-content"></div>';
let castController=null, castLoading=null;
const scriptReader=document.createElement('details');
scriptReader.id='script-reader';scriptReader.className='panel studio-drawer';scriptReader.hidden=true;
scriptReader.innerHTML='<summary>Đọc trọn kịch bản</summary><div id="script-reader-content"></div>';
let readerController=null,readerLoading=null;
const studioPanels=[workflow,preflight,shortWorkshop,extras,castLibrary,scriptReader];
function syncFilmmakingView(){
 const inStudio=!castLibrary.open&&!scriptReader.open;
 $('filmmaking-workspace').hidden=!inStudio;
 $('filmmaking-home').setAttribute('aria-pressed',String(inStudio));
}
function showStudioPanel(target, open=true){
 for(const panel of studioPanels){
  const visible=panel===target&&open;
  panel.hidden=!visible;
  panel.open=visible;
  panel._toolbarButton?.setAttribute('aria-expanded',String(visible));
 }
 syncFilmmakingView();
}
demo96.classList.add('primary');
const demoFootage=document.createElement('button');
demoFootage.type='button';demoFootage.textContent='Thử mẫu MP4';
demoFootage.onclick=async()=>{
 if(!EP||busy||job)return;
 demoFootage.disabled=true;
 try{
  const {rememberFootage}=await import('./engine/footage-runtime.mjs');
  const response=await fetch('samples/footage-v10-demo.mp4');
  if(!response.ok)throw Error('Chưa tải được clip mẫu.');
  const rec=await rememberFootage(new File([await response.blob()],'Mẫu V10 – xe dừng ở cổng.mp4',{type:'video/mp4'}));
  if(busy||job)return;
  const source=structuredClone(sample);
  source.meta={...source.meta,episode_id:'v10_mp4_demo',title:'V10 · MP4 test only',title_vi:'Mẫu thử MP4 · không dùng đăng',format:'long',chapter_card:'none'};
  source.chapters=[{id:'demo',title:'Motion test',title_vi:'Kiểm thử chuyển động'}];
  source.beats=[{id:'v10demo',chapter:'demo',scene:'office_isekai',text:'A shuttle approaches the gate. The barrier comes down. The shuttle stops.',text_vi:'Xe tiến tới cổng. Thanh chắn hạ xuống. Xe dừng lại.',characters:[],anchors:[],footage:{id:rec.id,name:rec.name,start:.4,end:Math.min(rec.duration,9),focusX:.62,focusY:.5}}];
  const key=projKey(source);
  if(projKey(EP)!==key)await switchProject(loadProjects()[key]||source);
  await loadPlayer();draw(0);
  vmsg('Đã mở mẫu MP4 riêng. Bấm Phát hoặc mở “Dùng clip MP4” để thử cắt đoạn. Mẫu chưa có giọng.');
 }catch(e){vmsg('Không mở được mẫu MP4 · '+e.message);}
 finally{demoFootage.disabled=false;}
};
async function openNativeExample(file,button){
  if(!EP||busy||job)return;
  button.disabled=true;
  try{
   const response=await fetch('samples/'+file+'.json');
   if(!response.ok)throw Error('Chưa tải được JSON mẫu.');
   const ep=await response.json();
   const native=compileNativeBeats(ep.beats);
   const issues=ep.beats.flatMap(b=>nativeBeatErrors(b,native.get(b)));if(issues.length)throw Error(issues.join('; '));
   if(busy||job)return;
   if(projKey(EP)!==projKey(ep)&&!await switchProject(loadProjects()[projKey(ep)]||ep))return;
   await loadPlayer();draw(0);
   vmsg('Mẫu dựng từ JSON, không dùng clip quay sẵn. Bấm Phát để xem.');
  }catch(e){vmsg('Không mở được mẫu · '+e.message);}
  finally{button.disabled=false;}
 }
for(const [file,label] of [['native-taxi','Thử JSON · Taxi'],['native-van','Thử JSON · Xe van'],['native-continuity','Thử JSON · Cắt cảnh'],['native-arrival','Thử JSON · Xuống xe'],['key-17-native','Xem phim thử · Chìa khóa số 17']]){
 const button=document.createElement('button');button.type='button';button.textContent=label;
 button.onclick=()=>openNativeExample(file,button);studioToolbar.append(button);
}
const roadExamples=document.createElement('select');
roadExamples.setAttribute('aria-label','Thử cảnh GTA');
roadExamples.append(new Option('Thử cảnh GTA',''),new Option('S1 · Xe gặp rào chắn','g01-s1-native'),new Option('S2 · Taxi, giá cước','g01-s2-native'),new Option('S3 · Quay lại giúp bác tài','g01-s3-native'));
roadExamples.onchange=async()=>{const file=roadExamples.value;if(file)await openNativeExample(file,roadExamples);roadExamples.value='';};
studioToolbar.append(roadExamples);
studioToolbar.prepend(demo96,demoFootage);
for(const [label,panel,id] of [
 ['Quy trình',workflow,'studio-workflow'],['Soát lỗi',preflight,'studio-preflight'],
 ['Tách Short',shortWorkshop,'studio-shorts'],['Mẫu & cài đặt',extras,'studio-extras']
]){
 const btn=document.createElement('button');
 panel.id=id;panel.classList.add('studio-drawer');panel.hidden=true;
 btn.type='button';btn.textContent=label;btn.setAttribute('aria-controls',id);
 btn.setAttribute('aria-expanded','false');studioToolbar.append(btn);panel._toolbarButton=btn;
 btn.onclick=()=>showStudioPanel(panel,!panel.open);
 panel.addEventListener('toggle',()=>{
  btn.setAttribute('aria-expanded',String(panel.open));
  if(!panel.open)panel.hidden=true;
 });
}
document.querySelector('.tabs').after(studioToolbar,...studioPanels);
const readerButton=$('open-script-reader');
scriptReader._toolbarButton=readerButton;
function openReader(){
 showStudioPanel(scriptReader);
 if(readerController)readerController.refresh();
 else if(!readerLoading){
  $('script-reader-content').textContent='Đang mở kịch bản…';
  readerLoading=import('./engine/reader-ui.mjs').then(({mountScriptReader})=>{
   readerController=mountScriptReader($('script-reader-content'),{get:()=>EP,edit:()=>{
    showStudioPanel(null,false);
    $('ep-title').setAttribute('tabindex','-1');
    goTo($('ep-title'),'start');
   }});
  }).catch(()=>{$('script-reader-content').textContent='Chưa mở được kịch bản. Đóng và mở lại để thử.';})
   .finally(()=>{readerLoading=null;});
 }
 scriptReader.querySelector('summary').focus({preventScroll:true});
}
readerButton.onclick=()=>scriptReader.open?showStudioPanel(null,false):openReader();
scriptReader.addEventListener('toggle',()=>{
 readerButton.setAttribute('aria-expanded',String(scriptReader.open));
 if(!scriptReader.open)scriptReader.hidden=true;
 syncFilmmakingView();
});
const castButton=$('open-cast-library');
castLibrary._toolbarButton=castButton;
function goTo(element, block='start'){
 element.scrollIntoView({block});
 element.focus({preventScroll:true});
}
function revealScene(i,{edit=false}={}){
 const b=EP?.beats?.[i];
 if(!b)return;
 if(COLLAPSED.has(b.chapter)){
  COLLAPSED.delete(b.chapter);saveCollapsed();renderCards();
 }
 const card=$('cards').querySelector('.card[data-i="'+i+'"]');
 if(!card)return;
 if(edit){
  const panel=b.footage!=null?card.querySelector('.footage-box'):card.querySelector('.world84');
  if(panel){panel.open=true;goTo(panel.querySelector('summary'),'nearest');}
  else goTo(card.querySelector('.top select'),'nearest');
 }else{seekBeat(i);showStudioPanel(null,false);goTo(card.querySelector('.go'),'center');}
}
const labelOf=(v,entries)=>entries?.find(x=>x.startsWith(v+'|'))?.split('|')[1];
function renderSceneOverview(b,i){
 const p=b.params||{}, block=Object.hasOwn(WORLD_BLOCKING,p.blocking)?WORLD_BLOCKING[p.blocking]:null;
 const names=castController?.namesFor(EP,b)||onScene(EP,b).map(x=>x.name);
 $('work-who').textContent=names.join(', ')||'Theo cảnh gốc';
 $('work-where').textContent=footageRef(b.footage)?.name||p.locationName||WORLD_SETS[p.location||block?.set]||sceneName(b.scene);
 $('work-action').textContent=block?.label||labelOf(p.action,worldChoices.action)||'Theo cảnh gốc';
 $('work-prop').textContent=WORLD_OBJECTS[p.object]||labelOf(p.prop,worldChoices.prop)||'Theo cảnh gốc';
 $('work-scene-summary').hidden=false;
 $('work-scene-edit').onclick=()=>revealScene(i,{edit:true});
}
castButton.onclick=()=>{
 if(castLibrary.open){showStudioPanel(null,false);return;}
 showStudioPanel(castLibrary);
 if(castController)castController.refresh();
 else if(!castLoading){
  $('work-cast-content').textContent='Đang mở kho nhân vật…';
  castLoading=import('./engine/workspace-ui.mjs').then(({mountCast})=>{
   castController=mountCast($('work-cast-content'),{get:()=>EP,save:persist,canEdit:()=>!job&&!busy,jump:revealScene});
  }).catch(()=>{
   $('work-cast-content').textContent='Không mở được kho. Đóng và mở lại để thử.';
  }).finally(()=>{castLoading=null;});
 }
 castLibrary.querySelector('summary').focus({preventScroll:true});
};
castLibrary.addEventListener('toggle',()=>{
 castButton.setAttribute('aria-expanded',String(castLibrary.open));
 if(!castLibrary.open)castLibrary.hidden=true;
 syncFilmmakingView();
});
$('filmmaking-home').onclick=()=>showStudioPanel(null,false);
const msg6=x=>$('msg6').textContent=x;
const on6=()=>S.engine==='kokoro'&&!dialogEdge()&&S.local6;
$('setup65').onclick=()=>{const a=document.createElement('a');a.href='data:application/octet-stream;base64,QGVjaG8gb2ZmDQpzZXRsb2NhbCBFbmFibGVFeHRlbnNpb25zIERpc2FibGVEZWxheWVkRXhwYW5zaW9uDQp0aXRsZSBFbXBpcmUgU3R1ZGlvIC0gQ2FpIGRhdCB2YSBraG9pIGRvbmcgVjYuNC4yDQpzZXQgIkJBU0U9JUxPQ0FMQVBQREFUQSVcRW1waXJlU3R1ZGlvXFZvaWNlNjQxIg0Kc2V0ICJTRUxGPSV+ZjAiDQpzZXQgIlBTPSVTeXN0ZW1Sb290JVxTeXN0ZW0zMlxXaW5kb3dzUG93ZXJTaGVsbFx2MS4wXHBvd2Vyc2hlbGwuZXhlIg0Kc2V0ICJVVl9QWVRIT05fSU5TVEFMTF9ESVI9JUJBU0UlXHB5dGhvbiINCnNldCAiVVZfQ0FDSEVfRElSPSVCQVNFJVxjYWNoZSINCnNldCAiVVZfSFRUUF9USU1FT1VUPTMwMCINCnNldCAiVVZfSFRUUF9SRVRSSUVTPTUiDQpzZXQgIlVWX05PX0NPTkZJRz0xIg0Kc2V0ICJQWVRIT05IT01FPSINCnNldCAiUFlUSE9OUEFUSD0iDQpzZXQgIlBZVEhPTlVURjg9MSINCnNldCAiSEZfSE9NRT0lQkFTRSVcbW9kZWxzIg0Kc2V0ICJIRl9IVUJfRElTQUJMRV9YRVQ9MSINCnNldCAiSEZfSFVCX0RPV05MT0FEX1RJTUVPVVQ9MzAwIg0Kc2V0ICJIRl9IVUJfRElTQUJMRV9TWU1MSU5LU19XQVJOSU5HPTEiDQpzZXQgIkhGX0hVQl9ESVNBQkxFX1RFTEVNRVRSWT0xIg0Kc2V0ICJBUFA9aHR0cHM6Ly9lbXBpcmUtc3R1ZGlvLW9wYWwudmVyY2VsLmFwcC8iDQplY2hvIEVNUElSRSBTVFVESU8gNi40LjIgLSBHaW9uZyBub2kgdHJlbiBtYXkNCmVjaG8gTGFuIGRhdSBjYW4gSW50ZXJuZXQgdmEgbmhpZXUgR0IgdHJvbmcuIFZ1aSBsb25nIGdpdSBjdWEgc28gbmF5IG1vLg0KaWYgbm90IGV4aXN0ICIlQkFTRSUiIG1rZGlyICIlQkFTRSUiDQpjZCAvZCAiJUJBU0UlIiB8fCBnb3RvIGZhaWwNCiIlUFMlIiAtTm9Qcm9maWxlIC1Db21tYW5kICJpZigtbm90IFtFbnZpcm9ubWVudF06OklzNjRCaXRPcGVyYXRpbmdTeXN0ZW0pe2V4aXQgMX07ICRFcnJvckFjdGlvblByZWZlcmVuY2U9J1N0b3AnOyAkZj1bSU8uRmlsZV06OlJlYWRBbGxUZXh0KCRlbnY6U0VMRik7ICRwPSRmLlNwbGl0KFtzdHJpbmdbXV1AKCgnOjpQWScrJ1RIT042NDE6OicpKSxbU3RyaW5nU3BsaXRPcHRpb25zXTo6Tm9uZSk7IGlmKCRwLkNvdW50IC1uZSAyKXt0aHJvdyAnRmlsZSBraG9uZyBkYXkgZHUnfTsgW0lPLkZpbGVdOjpXcml0ZUFsbFRleHQoKEpvaW4tUGF0aCAkZW52OkJBU0UgJ3ZvaWNlLnB5JyksJHBbMV0uVHJpbVN0YXJ0KCksW1RleHQuVVRGOEVuY29kaW5nXTo6bmV3KCRmYWxzZSkpOyAkZGVzdD1Kb2luLVBhdGggJGVudjpCQVNFICdFbXBpcmUuY21kJzsgaWYoJGRlc3QgLW5lICRlbnY6U0VMRil7Q29weS1JdGVtIC1MaXRlcmFsUGF0aCAkZW52OlNFTEYgLURlc3RpbmF0aW9uICRkZXN0IC1Gb3JjZX0iDQppZiBlcnJvcmxldmVsIDEgZ290byBmYWlsDQoiJVBTJSIgLU5vUHJvZmlsZSAtQ29tbWFuZCAidHJ5eyR3PU5ldy1PYmplY3QgLUNvbU9iamVjdCBXU2NyaXB0LlNoZWxsOyAkbD0kdy5DcmVhdGVTaG9ydGN1dCgoSm9pbi1QYXRoICR3LlNwZWNpYWxGb2xkZXJzLkl0ZW0oJ0Rlc2t0b3AnKSAnRW1waXJlIFN0dWRpbyBWb2ljZS5sbmsnKSk7ICRsLlRhcmdldFBhdGg9Sm9pbi1QYXRoICRlbnY6QkFTRSAnRW1waXJlLmNtZCc7ICRsLldvcmtpbmdEaXJlY3Rvcnk9JGVudjpCQVNFOyAkbC5TYXZlKCl9Y2F0Y2h7V3JpdGUtSG9zdCAnS2hvbmcgdGFvIGR1b2MgbG9pIHRhdC4gSGF5IG1vIGxhaSBmaWxlIGRhIHRhaS4nfSINCmVjaG8gWzEvNV0gQ2h1YW4gYmkgYm8gY2FpLi4uDQppZiBleGlzdCAicnVudGltZVxTY3JpcHRzXHB5dGhvbi5leGUiIGdvdG8gbGF1bmNoDQoiJVBTJSIgLU5vUHJvZmlsZSAtQ29tbWFuZCAiJEVycm9yQWN0aW9uUHJlZmVyZW5jZT0nU3RvcCc7JFByb2dyZXNzUHJlZmVyZW5jZT0nU2lsZW50bHlDb250aW51ZSc7W05ldC5TZXJ2aWNlUG9pbnRNYW5hZ2VyXTo6U2VjdXJpdHlQcm90b2NvbD1bTmV0LlNlY3VyaXR5UHJvdG9jb2xUeXBlXTo6VGxzMTI7ICRoYXNoPSdjZGEzNDljOWVhNTM2NDRkOGQ5Y2VhZTMwZGI3MTYxNmI3MzNlYjUzMzAzNzVhYjQyNTk3NjVhZWY0OTRiNzRlJzsgaWYoIShUZXN0LVBhdGggJ3Rvb2wuemlwJykgLW9yIChHZXQtRmlsZUhhc2ggJ3Rvb2wuemlwJykuSGFzaCAtbmUgJGhhc2gpeyR1PShJbnZva2UtUmVzdE1ldGhvZCAnaHR0cHM6Ly9weXBpLm9yZy9weXBpL3V2LzAuOC4yMi9qc29uJykudXJscyB8IFdoZXJlLU9iamVjdCBmaWxlbmFtZSAtZXEgJ3V2LTAuOC4yMi1weTMtbm9uZS13aW5fYW1kNjQud2hsJzsgaWYoJHUuZGlnZXN0cy5zaGEyNTYgLW5lICRoYXNoKXt0aHJvdyAnU2FpIG1hIGtpZW0gdHJhIHV2J307SW52b2tlLVdlYlJlcXVlc3QgLVVzZUJhc2ljUGFyc2luZyAkdS51cmwgLU91dEZpbGUgJ3Rvb2wuemlwJ307IGlmKChHZXQtRmlsZUhhc2ggJ3Rvb2wuemlwJykuSGFzaCAtbmUgJGhhc2gpe3Rocm93ICdUYWkgY2h1YSBkYXkgZHUnfTsgQWRkLVR5cGUgLUFzc2VtYmx5TmFtZSBTeXN0ZW0uSU8uQ29tcHJlc3Npb24uRmlsZVN5c3RlbTsgJHo9W0lPLkNvbXByZXNzaW9uLlppcEZpbGVdOjpPcGVuUmVhZCgoSm9pbi1QYXRoICRlbnY6QkFTRSAndG9vbC56aXAnKSk7dHJ5eyRlbnRyeT0kei5FbnRyaWVzIHwgV2hlcmUtT2JqZWN0IE5hbWUgLWVxICd1di5leGUnIHwgU2VsZWN0LU9iamVjdCAtRmlyc3QgMTtbSU8uQ29tcHJlc3Npb24uWmlwRmlsZUV4dGVuc2lvbnNdOjpFeHRyYWN0VG9GaWxlKCRlbnRyeSwoSm9pbi1QYXRoICRlbnY6QkFTRSAndXYuZXhlJyksJHRydWUpfWZpbmFsbHl7JHouRGlzcG9zZSgpfSINCmlmIGVycm9ybGV2ZWwgMSBnb3RvIGZhaWwNCmVjaG8gWzIvNV0gRGFuZyB0YWkgdmEgY2FpIFB5dGhvbiAzLjExIHJpZW5nIGNobyBFbXBpcmUuLi4NCiIlQkFTRSVcdXYuZXhlIiB2ZW52IC0tbWFuYWdlZC1weXRob24gLS1weXRob24gMy4xMSAiJUJBU0UlXHJ1bnRpbWUiDQppZiBlcnJvcmxldmVsIDEgZ290byBmYWlsDQo6bGF1bmNoDQppZiBleGlzdCAiJVN5c3RlbVJvb3QlXFN5c3RlbTMyXG1zdmNwMTQwLmRsbCIgaWYgZXhpc3QgIiVTeXN0ZW1Sb290JVxTeXN0ZW0zMlx2Y3J1bnRpbWUxNDBfMS5kbGwiIGdvdG8gdm9pY2UNCmVjaG8gQ2FuIE1pY3Jvc29mdCBWaXN1YWwgQysrIFJ1bnRpbWUuIFdpbmRvd3MgY28gdGhlIGhvaSB4YWMgbmhhbiBjYWkgZGF0Lg0KIiVQUyUiIC1Ob1Byb2ZpbGUgLUNvbW1hbmQgIiRFcnJvckFjdGlvblByZWZlcmVuY2U9J1N0b3AnOyRQcm9ncmVzc1ByZWZlcmVuY2U9J1NpbGVudGx5Q29udGludWUnO1tOZXQuU2VydmljZVBvaW50TWFuYWdlcl06OlNlY3VyaXR5UHJvdG9jb2w9W05ldC5TZWN1cml0eVByb3RvY29sVHlwZV06OlRsczEyOyAkZmlsZT1Kb2luLVBhdGggJGVudjpCQVNFICdWQ19yZWRpc3QueDY0LmV4ZSc7SW52b2tlLVdlYlJlcXVlc3QgLVVzZUJhc2ljUGFyc2luZyAnaHR0cHM6Ly9ha2EubXMvdnMvMTcvcmVsZWFzZS92Y19yZWRpc3QueDY0LmV4ZScgLU91dEZpbGUgJGZpbGU7ICRzaWc9R2V0LUF1dGhlbnRpY29kZVNpZ25hdHVyZSAtRmlsZVBhdGggJGZpbGU7IGlmKCRzaWcuU3RhdHVzIC1uZSAnVmFsaWQnIC1vciAkc2lnLlNpZ25lckNlcnRpZmljYXRlLlN1YmplY3QgLW5vdG1hdGNoICdDTj1NaWNyb3NvZnQgQ29ycG9yYXRpb24sJyl7dGhyb3cgJ0tob25nIHhhYyBtaW5oIGR1b2MgTWljcm9zb2Z0J307ICRwPVN0YXJ0LVByb2Nlc3MgLUZpbGVQYXRoICRmaWxlIC1Bcmd1bWVudExpc3QgJy9pbnN0YWxsJywnL3Bhc3NpdmUnLCcvbm9yZXN0YXJ0JyAtUGFzc1RocnUgLVdhaXQ7IGlmKCRwLkV4aXRDb2RlIC1ub3RpbiAwLDE2MzgsMzAxMCl7dGhyb3cgJ0tob25nIGNhaSBkdW9jIE1pY3Jvc29mdCBSdW50aW1lJ30iDQppZiBlcnJvcmxldmVsIDEgZ290byBmYWlsDQo6dm9pY2UNCiIlQkFTRSVccnVudGltZVxTY3JpcHRzXHB5dGhvbi5leGUiIC11ICIlQkFTRSVcdm9pY2UucHkiDQppZiBlcnJvcmxldmVsIDEgZ290byBmYWlsDQpleGl0IC9iIDANCjpmYWlsDQplY2hvLg0KZWNobyBDaHVhIGtob2kgZG9uZyBkdW9jLiBYZW0gZG9uZyBsb2kgcGhpYSB0cmVuIGhvYWMgZmlsZSBpbnN0YWxsLmxvZy4NCmVjaG8gTmV1IHZhbiBsb2ksIGNodXAgYW5oIGN1YSBzbyBuYXkgZ3VpIGxhaSBkZSBkdW9jIGhvIHRyby4NCmVjaG8gVGh1IG11YzogIiVCQVNFJSINCnBhdXNlDQpleGl0IC9iIDENCjo6UFlUSE9ONjQxOjoNCiIiIkVtcGlyZSBTdHVkaW8gNi40IHwgV2luZG93cyBQeXRob24gMy4xMSB8IGxvb3BiYWNrIG9ubHkiIiINCmltcG9ydCBvcywgc3lzLCBpbywganNvbiwgd2F2ZSwgdGVtcGZpbGUsIHRyYWNlYmFjaywgc3VicHJvY2VzcywgcGF0aGxpYiwgdGhyZWFkaW5nDQpmcm9tIGh0dHAuc2VydmVyIGltcG9ydCBCYXNlSFRUUFJlcXVlc3RIYW5kbGVyLCBUaHJlYWRpbmdIVFRQU2VydmVyDQpmcm9tIGZ1bmN0b29scyBpbXBvcnQgbHJ1X2NhY2hlDQpST09UPXBhdGhsaWIuUGF0aChfX2ZpbGVfXykucmVzb2x2ZSgpLnBhcmVudA0KT1JJR0lOPSdodHRwczovL2VtcGlyZS1zdHVkaW8tb3BhbC52ZXJjZWwuYXBwJw0KUE9SVD03ODY0DQpDT1NZPUZhbHNlDQpNT0RFTD0nY29zeScgaWYgQ09TWSBlbHNlICdjaGF0Jw0KbG9jaz10aHJlYWRpbmcuTG9jaygpDQpkZXZpY2U9J2NwdScNCg0KQGxydV9jYWNoZShtYXhzaXplPTEpDQpkZWYgbW9kZWwoZGV2KToNCiAgICBpZiBDT1NZOg0KICAgICAgICBzeXMucGF0aC5pbnNlcnQoMCxvcy5nZXRjd2QoKSkNCiAgICAgICAgc3lzLnBhdGguaW5zZXJ0KDAsb3MucGF0aC5hYnNwYXRoKCd0aGlyZF9wYXJ0eS9NYXRjaGEtVFRTJykpDQogICAgICAgIGZyb20gY29zeXZvaWNlLmNsaS5jb3N5dm9pY2UgaW1wb3J0IEF1dG9Nb2RlbA0KICAgICAgICByZXR1cm4gQXV0b01vZGVsKG1vZGVsX2Rpcj0ncHJldHJhaW5lZF9tb2RlbHMvRnVuLUNvc3lWb2ljZTMtMC41QicsZnAxNj1kZXY9PSdjdWRhJykNCiAgICBmcm9tIGNoYXR0ZXJib3gudHRzIGltcG9ydCBDaGF0dGVyYm94VFRTDQogICAgcmV0dXJuIENoYXR0ZXJib3hUVFMuZnJvbV9wcmV0cmFpbmVkKGRldmljZT1kZXYpDQoNCmRlZiBpbmZlcihkYXRhLHBhdGgpOg0KICAgIGltcG9ydCB0b3JjaCxzb3VuZGZpbGUNCiAgICBnbG9iYWwgZGV2aWNlDQogICAgZGVmIHJ1bigpOg0KICAgICAgICB3aXRoIHRvcmNoLmluZmVyZW5jZV9tb2RlKCk6DQogICAgICAgICAgICBtPW1vZGVsKGRldmljZSkNCiAgICAgICAgICAgIGlmIENPU1k6DQogICAgICAgICAgICAgICAgc3R5bGU9J1lvdSBhcmUgYSBoZWxwZnVsIGFzc2lzdGFudC4gJytkYXRhWydzdHlsZSddKyc8fGVuZG9mcHJvbXB0fD4nDQogICAgICAgICAgICAgICAgcGFydHM9W3BbJ3R0c19zcGVlY2gnXS5jcHUoKSBmb3IgcCBpbiBtLmluZmVyZW5jZV9pbnN0cnVjdDIoZGF0YVsndGV4dCddLHN0eWxlLHBhdGgsc3RyZWFtPUZhbHNlKV0NCiAgICAgICAgICAgICAgICByZXR1cm4gdG9yY2guY2F0KHBhcnRzLGRpbT0tMSksbS5zYW1wbGVfcmF0ZQ0KICAgICAgICAgICAgcG93ZXI9ZmxvYXQoZGF0YVsncG93ZXInXSkNCiAgICAgICAgICAgIHJldHVybiBtLmdlbmVyYXRlKGRhdGFbJ3RleHQnXSxhdWRpb19wcm9tcHRfcGF0aD1wYXRoLGV4YWdnZXJhdGlvbj1wb3dlcixjZmdfd2VpZ2h0PS4zIGlmIHBvd2VyPi42IGVsc2UgLjUpLmNwdSgpLG0uc3INCiAgICB0cnk6DQogICAgICAgIHksc3I9cnVuKCkNCiAgICBleGNlcHQgdG9yY2guY3VkYS5PdXRPZk1lbW9yeUVycm9yOg0KICAgICAgICBpZiBDT1NZIG9yIGRldmljZT09J2NwdSc6cmFpc2UNCiAgICAgICAgZGV2aWNlPSdjcHUnDQogICAgICAgIG1vZGVsLmNhY2hlX2NsZWFyKCkNCiAgICAgICAgcHJpbnQoJ0dQVSBmdWxsLiBTd2l0Y2hpbmcgdG8gQ1BVLicpDQogICAgICAgIHk9Tm9uZQ0KICAgIGlmIHkgaXMgTm9uZToNCiAgICAgICAgaW1wb3J0IGdjDQogICAgICAgIGdjLmNvbGxlY3QoKQ0KICAgICAgICB0b3JjaC5jdWRhLmVtcHR5X2NhY2hlKCkNCiAgICAgICAgeSxzcj1ydW4oKQ0KICAgIGJ1Zj1pby5CeXRlc0lPKCkNCiAgICBzb3VuZGZpbGUud3JpdGUoYnVmLHkuZmxhdHRlbigpLmZsb2F0KCkubnVtcHkoKSxzcixmb3JtYXQ9J1dBVicsc3VidHlwZT0nUENNXzE2JykNCiAgICByZXR1cm4gYnVmLmdldHZhbHVlKCkNCg0KY2xhc3MgSGFuZGxlcihCYXNlSFRUUFJlcXVlc3RIYW5kbGVyKToNCiAgICBkZWYgYWxsb3dlZChzZWxmKToNCiAgICAgICAgcmV0dXJuIHNlbGYuaGVhZGVycy5nZXQoJ09yaWdpbicpPT1PUklHSU4gYW5kIHNlbGYuaGVhZGVycy5nZXQoJ0hvc3QnKT09JzEyNy4wLjAuMTo3ODY0Jw0KICAgIGRlZiBzZW5kKHNlbGYsc3RhdHVzLGRhdGE9YicnLG1pbWU9J3RleHQvcGxhaW4nKToNCiAgICAgICAgc2VsZi5zZW5kX3Jlc3BvbnNlKHN0YXR1cykNCiAgICAgICAgaWYgc2VsZi5hbGxvd2VkKCk6DQogICAgICAgICAgICBzZWxmLnNlbmRfaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nLE9SSUdJTikNCiAgICAgICAgICAgIHNlbGYuc2VuZF9oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LVByaXZhdGUtTmV0d29yaycsJ3RydWUnKQ0KICAgICAgICAgICAgc2VsZi5zZW5kX2hlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctSGVhZGVycycsJ2NvbnRlbnQtdHlwZScpDQogICAgICAgICAgICBzZWxmLnNlbmRfaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1NZXRob2RzJywnUE9TVCwgR0VULCBPUFRJT05TJykNCiAgICAgICAgc2VsZi5zZW5kX2hlYWRlcignQ29udGVudC1UeXBlJyxtaW1lKQ0KICAgICAgICBzZWxmLnNlbmRfaGVhZGVyKCdDb250ZW50LUxlbmd0aCcsc3RyKGxlbihkYXRhKSkpDQogICAgICAgIHNlbGYuZW5kX2hlYWRlcnMoKQ0KICAgICAgICBzZWxmLndmaWxlLndyaXRlKGRhdGEpDQogICAgZGVmIGRvX09QVElPTlMoc2VsZik6c2VsZi5zZW5kKDIwNCBpZiBzZWxmLmFsbG93ZWQoKSBlbHNlIDQwMykNCiAgICBkZWYgZG9fR0VUKHNlbGYpOg0KICAgICAgICBpZiBub3Qgc2VsZi5hbGxvd2VkKCkgb3Igc2VsZi5wYXRoIT0nL3N0YXR1cyc6cmV0dXJuIHNlbGYuc2VuZCg0MDMpDQogICAgICAgIHNlbGYuc2VuZCgyMDAsanNvbi5kdW1wcyhkaWN0KGVuZ2luZT1NT0RFTCxkZXZpY2U9ZGV2aWNlLHZlcnNpb249NjQpKS5lbmNvZGUoKSwnYXBwbGljYXRpb24vanNvbicpDQogICAgZGVmIGRvX1BPU1Qoc2VsZik6DQogICAgICAgIGlmIG5vdCBzZWxmLmFsbG93ZWQoKSBvciBzZWxmLnBhdGghPScvc3BlZWNoJzpyZXR1cm4gc2VsZi5zZW5kKDQwMykNCiAgICAgICAgbj1pbnQoc2VsZi5oZWFkZXJzLmdldCgnQ29udGVudC1MZW5ndGgnLCcwJykpDQogICAgICAgIGlmIG5vdCAwPG48MjAwMDAwMCBvciBzZWxmLmhlYWRlcnMuZ2V0X2NvbnRlbnRfdHlwZSgpIT0nYXBwbGljYXRpb24vb2N0ZXQtc3RyZWFtJzpyZXR1cm4gc2VsZi5zZW5kKDQwMCkNCiAgICAgICAgdHJ5Og0KICAgICAgICAgICAgaGVhZGVyLHJhdz1zZWxmLnJmaWxlLnJlYWQobikuc3BsaXQoYidcbicsMSkNCiAgICAgICAgICAgIGRhdGE9anNvbi5sb2FkcyhoZWFkZXIpDQogICAgICAgICAgICBpZiBkYXRhWydlbmdpbmUnXSE9TU9ERUwgb3Igbm90IDA8bGVuKGRhdGFbJ3RleHQnXSk8PTYwMCBvciBub3QgMDw9ZGF0YVsncG93ZXInXTw9MS42IG9yIGxlbihkYXRhWydzdHlsZSddKT4zNTA6IHJldHVybiBzZWxmLnNlbmQoNDAwKQ0KICAgICAgICAgICAgd2l0aCB3YXZlLm9wZW4oaW8uQnl0ZXNJTyhyYXcpKSBhcyB3Og0KICAgICAgICAgICAgICAgIGlmIHcuZ2V0bmNoYW5uZWxzKCkhPTEgb3Igdy5nZXRzYW1wd2lkdGgoKSE9MiBvciB3LmdldGZyYW1lcmF0ZSgpIT0yNDAwMCBvciBub3QgMjQwMDA8PXcuZ2V0bmZyYW1lcygpPD00ODAwMDA6cmV0dXJuIHNlbGYuc2VuZCg0MDApDQogICAgICAgICAgICB3aXRoIGxvY2ssdGVtcGZpbGUuVGVtcG9yYXJ5RGlyZWN0b3J5KCkgYXMgZDoNCiAgICAgICAgICAgICAgICBwYXRoPXBhdGhsaWIuUGF0aChkKS8nc3BlYWtlci53YXYnDQogICAgICAgICAgICAgICAgcGF0aC53cml0ZV9ieXRlcyhyYXcpDQogICAgICAgICAgICAgICAgb3V0PWluZmVyKGRhdGEsc3RyKHBhdGgpKQ0KICAgICAgICAgICAgc2VsZi5zZW5kKDIwMCxvdXQsJ2F1ZGlvL3dhdicpDQogICAgICAgIGV4Y2VwdCBFeGNlcHRpb24gYXMgZToNCiAgICAgICAgICAgIHRyYWNlYmFjay5wcmludF9leGMoKQ0KICAgICAgICAgICAgc2VsZi5zZW5kKDUwMCwodHlwZShlKS5fX25hbWVfXysnOiAnK3N0cihlKVs6MjIwXSkuZW5jb2RlKCkpDQoNCmltcG9ydCB3ZWJicm93c2VyLHVybGxpYi5yZXF1ZXN0LHNodXRpbCx0aW1lLGxvZ2dpbmcsY3R5cGVzDQpmcm9tIGNvbnRleHRsaWIgaW1wb3J0IGNvbnRleHRtYW5hZ2VyDQpsb2dnaW5nLmJhc2ljQ29uZmlnKGZpbGVuYW1lPXN0cihST09ULydpbnN0YWxsLmxvZycpLGxldmVsPWxvZ2dpbmcuSU5GTyxmb3JtYXQ9JyUoYXNjdGltZSlzICUobWVzc2FnZSlzJykNCg0KZGVmIGluc3RhbGwoKToNCiAgICByZWFkeT1ST09ULydwYWNrYWdlcy12Mi5vaycNCiAgICBpZiByZWFkeS5leGlzdHMoKTpyZXR1cm4NCiAgICB1dj1zdHIoUk9PVC8ndXYuZXhlJykNCiAgICBkZWYgcGlwKCphcmdzKToNCiAgICAgICAgY21kPVt1diwncGlwJywnaW5zdGFsbCcsJy0tcHl0aG9uJyxzeXMuZXhlY3V0YWJsZSwqYXJnc10NCiAgICAgICAgd2l0aCBzdWJwcm9jZXNzLlBvcGVuKGNtZCxzdGRvdXQ9c3VicHJvY2Vzcy5QSVBFLHN0ZGVycj1zdWJwcm9jZXNzLlNURE9VVCxlbmNvZGluZz0ndXRmLTgnLGVycm9ycz0ncmVwbGFjZScpIGFzIHA6DQogICAgICAgICAgICBmb3IgbGluZSBpbiBwLnN0ZG91dDoNCiAgICAgICAgICAgICAgICBwcmludChsaW5lLnJzdHJpcCgpKQ0KICAgICAgICAgICAgICAgIGxvZ2dpbmcuaW5mbyhsaW5lLnJzdHJpcCgpKQ0KICAgICAgICBpZiBwLndhaXQoKTpyYWlzZSBSdW50aW1lRXJyb3IoJ0tob25nIGNhaSBkdW9jIHRodSB2aWVuJykNCiAgICBncHU9Ym9vbChzaHV0aWwud2hpY2goJ252aWRpYS1zbWkuZXhlJykpDQogICAgcHJpbnQoJ1szLzVdIFRhaSBQeVRvcmNoIGNobycsICdOVklESUEnIGlmIGdwdSBlbHNlICdDUFUnLCctIGNvIHRoZSBtYXQgbmhpZXUgcGh1dC4uLicpDQogICAgZGVmIHRvcmNocGtncyhraW5kKToNCiAgICAgICAgcGlwKCd0b3JjaD09Mi42LjArJytraW5kLCd0b3JjaGF1ZGlvPT0yLjYuMCsnK2tpbmQsJy0taW5kZXgnLCdodHRwczovL2Rvd25sb2FkLnB5dG9yY2gub3JnL3dobC8nK2tpbmQpDQogICAgZnJvbSBpbXBvcnRsaWIubWV0YWRhdGEgaW1wb3J0IHZlcnNpb24sIFBhY2thZ2VOb3RGb3VuZEVycm9yDQogICAgdHJ5Og0KICAgICAgICBjdXJyZW50PXZlcnNpb24oJ3RvcmNoJykNCiAgICAgICAgaW5zdGFsbGVkPWN1cnJlbnQgaW4gKCcyLjYuMCtjcHUnLCcyLjYuMCtjdTEyNCcpIGFuZCBjdXJyZW50PT12ZXJzaW9uKCd0b3JjaGF1ZGlvJykNCiAgICBleGNlcHQgUGFja2FnZU5vdEZvdW5kRXJyb3I6DQogICAgICAgIGluc3RhbGxlZD1GYWxzZQ0KICAgIGlmIGluc3RhbGxlZDoNCiAgICAgICAgcHJpbnQoJ0RhIGNvIFB5VG9yY2gnLGN1cnJlbnQsJy0gZ2l1IGxhaSBiYW4gZGEgY2FpLicpDQogICAgZWxzZToNCiAgICAgICAgdHJ5OnRvcmNocGtncygnY3UxMjQnIGlmIGdwdSBlbHNlICdjcHUnKQ0KICAgICAgICBleGNlcHQgUnVudGltZUVycm9yOg0KICAgICAgICAgICAgaWYgbm90IGdwdTpyYWlzZQ0KICAgICAgICAgICAgcHJpbnQoJ1RodSBsYWkgdm9pIENQVS4uLicpDQogICAgICAgICAgICB0b3JjaHBrZ3MoJ2NwdScpDQogICAgcHJpbnQoJ1s0LzVdIENhaSBDaGF0dGVyYm94IHZvaSBOdW1QeSAxLjI1LjIuLi4nKQ0KICAgIHBpcCgnLS1vbmx5LWJpbmFyeScsJzphbGw6JywnY2hhdHRlcmJveC10dHM9PTAuMS42Jywnc2V0dXB0b29sczw4MScsJ2h1Z2dpbmdmYWNlLWh1YjwxJywnbnVtcHk9PTEuMjUuMicsJ3RyYW5zZm9ybWVycz09NC40Ni4zJykNCiAgICBzdWJwcm9jZXNzLmNoZWNrX2NhbGwoW3N5cy5leGVjdXRhYmxlLCctYycsJ2ltcG9ydCB0b3JjaCwgdG9yY2hhdWRpbywgc291bmRmaWxlOyBmcm9tIGNoYXR0ZXJib3gudHRzIGltcG9ydCBDaGF0dGVyYm94VFRTJ10pDQogICAgcmVhZHkudG91Y2goKQ0KDQpkZWYgbWFpbigpOg0KICAgIGdsb2JhbCBkZXZpY2UNCiAgICBpbXBvcnQgbXN2Y3J0DQogICAgaGFuZGxlPW9wZW4oUk9PVC8ncnVubmluZy5sb2NrJywnYStiJykNCiAgICBoYW5kbGUuc2VlaygwKQ0KICAgIHRyeTptc3ZjcnQubG9ja2luZyhoYW5kbGUuZmlsZW5vKCksbXN2Y3J0LkxLX05CTENLLDEpDQogICAgZXhjZXB0IE9TRXJyb3I6DQogICAgICAgIHByaW50KCdFbXBpcmUgZGFuZyBjaGF5IHRyb25nIGN1YSBzbyBraGFjLicpDQogICAgICAgIHdlYmJyb3dzZXIub3BlbihPUklHSU4pDQogICAgICAgIHRpbWUuc2xlZXAoMykNCiAgICAgICAgcmV0dXJuDQogICAgaW5zdGFsbCgpDQogICAgcHJpbnQoJ1s1LzVdIFRhaSB2YSBtbyBtb2RlbCBDaGF0dGVyYm94LiBMYW4gZGF1IGNhbiBJbnRlcm5ldC4uLicpDQogICAgaW1wb3J0IHRvcmNoDQogICAgaWYgdG9yY2guY3VkYS5pc19hdmFpbGFibGUoKToNCiAgICAgICAgZGV2aWNlPSdjdWRhJw0KICAgICAgICB0b3JjaC5jdWRhLnNldF9wZXJfcHJvY2Vzc19tZW1vcnlfZnJhY3Rpb24oLjgwKQ0KICAgIHRyeTptb2RlbChkZXZpY2UpDQogICAgZXhjZXB0IFJ1bnRpbWVFcnJvciBhcyBleGM6DQogICAgICAgIGlmIGRldmljZT09J2NwdSc6cmFpc2UNCiAgICAgICAgbG9nZ2luZy5leGNlcHRpb24oJ0dQVSBmYWlsZWQnKQ0KICAgICAgICBwcmludCgnQ2h1eWVuIHNhbmcgQ1BVLi4uJykNCiAgICAgICAgZGV2aWNlPSdjcHUnDQogICAgaWYgZGV2aWNlPT0nY3B1Jzptb2RlbCgnY3B1JykNCiAgICB3aXRoIFRocmVhZGluZ0hUVFBTZXJ2ZXIoKCcxMjcuMC4wLjEnLFBPUlQpLEhhbmRsZXIpIGFzIHNlcnZlcjoNCiAgICAgICAgcHJpbnQoJ1JFQURZIC0gJytkZXZpY2UudXBwZXIoKSsnIC0gRGEgc2FuIHNhbmcuIEdpdSBjdWEgc28gbmF5IG1vLicpDQogICAgICAgIHByaW50KCdUcm9uZyBhcHAsIGJhbSBLZXQgbm9pIG1heSBuYXkgPiBEdW5nIGNobyBob2kgdGhvYWkuJykNCiAgICAgICAgcHJpbnQoT1JJR0lOKQ0KICAgICAgICB3ZWJicm93c2VyLm9wZW4oT1JJR0lOKQ0KICAgICAgICBzZXJ2ZXIuc2VydmVfZm9yZXZlcigpDQoNCmlmIF9fbmFtZV9fPT0nX19tYWluX18nOg0KICAgIHRyeTptYWluKCkNCiAgICBleGNlcHQgS2V5Ym9hcmRJbnRlcnJ1cHQ6cGFzcw0KICAgIGV4Y2VwdCBFeGNlcHRpb246DQogICAgICAgIGxvZ2dpbmcuZXhjZXB0aW9uKCdTdGFydHVwJykNCiAgICAgICAgcmFpc2UNCg==';a.download='Empire-Setup-V6.4.2.cmd';a.click()};
const castDefaults65={narrator:'am_michael',you:'am_puck',olaf:'bm_george',bjorn:'am_eric',general:'am_fenrir',subutai:'am_onyx',chancellor:'bm_lewis',enrico:'bm_fable'};
const slots75={rebel:'bjorn',envoy:'enrico',citizen:'subutai',soldier:'olaf'};
const ids65=Object.keys(castDefaults65);
function roleId65(ep,b){
 const k=b.speaker||'narrator';
 if(ep?.meta?.waterloo&&Object.hasOwn(slots75,k))return slots75[k];
 if(Object.hasOwn(castDefaults65,k))return k;
 const name=String(ep?.meta?.speaker_names?.[k]||'').trim().toLowerCase();
 return ({olaf:'olaf',bjorn:'bjorn','björn':'bjorn',enrico:'enrico',subutai:'subutai',theodoros:'general',niketas:'chancellor'})[name]||k
}
function locked65(ep,b,preview=false){
 if(!S.cast65||(!preview&&!on6()))return null;
 const key=roleId65(ep,b);
 return Object.hasOwn(castDefaults65,key)?S.cast65[key]:null
}
function validate65(map){
 const seen=new Map();
 for(const k of ids65){
  const v=map[k];
  if(!KOKORO_VOICES.some(([id])=>id===v))throw Error('Giọng không hỗ trợ · '+SPEAKERS[k].vi);
  if(seen.has(v))throw Error('Trùng giọng · '+SPEAKERS[seen.get(v)].vi+' và '+SPEAKERS[k].vi+'. Chọn giọng khác rồi lưu.');
  seen.set(v,k)
 }
}
const panel65=document.createElement('details');
panel65.innerHTML='<summary style="cursor:pointer;margin:10px 0;color:#ffd06c" id="label65"></summary><div class="hint">Áp dụng cho hội thoại local, người kể Kokoro và mẫu A/B trên trình duyệt này. Giọng trong JSON vẫn được giữ.</div><div id="roles65" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:8px;margin:10px 0"></div><div class="row wrap"><button id="lock65" class="primary">Lưu và khóa giọng</button><button id="default65">Điền bộ gợi ý</button><button id="unlock65">Bỏ khóa</button></div><div id="info65" role="status" class="hint"></div>';
local6.append(panel65);
for(const k of ids65){
 const label=document.createElement('label'),sel=document.createElement('select');
 label.textContent=SPEAKERS[k].vi+' ';sel.id='role65-'+k;sel.style.width='100%';
 for(const [id,name] of KOKORO_VOICES)sel.add(new Option(name,id));
 label.append(sel);$('roles65').append(label)
}
function show65(){
 $('label65').textContent=S.cast65?'🔒 7 nhân vật và người kể · '+(on6()?'Đang áp dụng':'Đã lưu cho chế độ local'):'Giữ giọng 7 nhân vật và người kể qua các tập';
 $('voice').disabled=!!(on6()&&S.cast65);
 if($('voice').disabled)$('voice').value=S.cast65.narrator;
 $('unlock65').disabled=!S.cast65
}
function fill65(map){for(const k of ids65)$('role65-'+k).value=map[k]}
function apply65(map){
 if(busy||testing6||job)return $('info65').textContent='Chờ tác vụ hiện tại hoàn tất.';
 try{
  if(map)validate65(map);
  const config={...S,cast65:map,auto65:!!map};LS.setItem('empire_voice_cfg',JSON.stringify(config));S.cast65=map;S.auto65=!!map;
  if(EP){stop();setEngine(S.engine);changed({voice:true});renderCards();audit5()}
  show65();$('info65').textContent=map?'Đã lưu. Khi bật local, bấm Tạo toàn bộ để cập nhật các câu đổi giọng.':'Đã trở lại phân vai theo từng dự án.'
 }catch(e){$('info65').textContent=e.message}
}
$('lock65').onclick=()=>apply65(Object.fromEntries(ids65.map(k=>[k,$('role65-'+k).value])));
$('unlock65').onclick=()=>apply65(null);
$('default65').onclick=()=>{fill65(castDefaults65);$('info65').textContent='Bấm Lưu và khóa giọng để xác nhận.'};
fill65(S.cast65||castDefaults65);
show65();
async function reference65(voice){
 const id='ref65:'+voice;
 const saved=await loadVoices(id);
 if(saved[id]?.wav instanceof Blob)return saved[id].wav;
 const {x,sr}=await speak('I remember the morning we came to this city. The sun was rising and the streets were still quiet.',{voice});
 const wav=toWav(x,sr);
 if(!await putVoice(id,{wav}))$('info65').textContent='Bộ nhớ đầy, mẫu âm thanh chỉ giữ được trong phiên này.';
 return wav
}

function status6(){show65();$('state6').textContent=on6()?'Hội thoại · '+S.local6+' | Kể chuyện · Kokoro':'Local đang tắt · A/B dùng bộ chạy local độc lập.'}
$('get6').onclick=()=>{const a=document.createElement('a');a.href='data:application/zip;base64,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';a.download='Empire-Local-V6.4.zip';a.click()};
$('level6').value=S.level6??85;
$('value6').textContent=$('level6').value+'%';
$('level6').oninput=()=>{$('value6').textContent=$('level6').value+'%'};
$('level6').onchange=()=>{S.level6=+$('level6').value;saveCfg();if(on6())changed({voice:true})};
async function probe6(){
 const r=await fetch(endpoint6+'/status',{signal:AbortSignal.timeout(5000)}).catch(()=>null);
 if(!r?.ok)throw Error('Chưa kết nối. Chờ READY và cho phép trình duyệt truy cập máy này.');
 const x=await r.json();if(x.version!==64||!['chat','cosy'].includes(x.engine))throw Error('Cần bộ chạy V6.4');
 msg6((x.engine==='chat'?'Chatterbox':'CosyVoice')+' · '+x.device.toUpperCase()+' · Đã kết nối');return x.engine
}
const samples6=[['olaf','Bjorn! Stay with me!','shout'],['general','Everybody, get down now!','command'],['bjorn',"I know! I'm very nervous!",'terrified'],['you','Nobody gets left behind!','furious']];
const styles6={shout:'Shout desperately to reach a friend far away, voice cracking',command:'Shout a sharp urgent warning over a roaring crowd',terrified:'Speak in breathless panic, with a trembling voice',panic:'Speak fast, scared and out of breath',furious:'Roar in anger, with strong stress',whisper:'Whisper very softly',sad:'Speak softly with grief',exhausted:'Sound tired and out of breath',deadpan:'Speak dryly with no emotion',sarcastic:'Use dry sarcasm',excited:'Sound thrilled and energetic',dramatic:'Speak dramatically',proud:'Sound proud',suspicious:'Sound suspicious',laughing:'Speak with laughter',shocked:'Sound stunned'};
function delivery6(tone,level){
 const t=level/100,hot=['shout','command','furious','panic','terrified'].includes(tone);
 return {style:!level||!styles6[tone]?'Speak naturally in English.':styles6[tone]+', intensity '+level+' percent. Speak in English.',power:!level||!styles6[tone]?0.45:hot ? .45+.94*t:['deadpan','whisper','sad','exhausted'].includes(tone) ? .45-.22*t:.45+.35*t}
}
async function sound6(b,engine,level,voice,speed){
 if(!refs6.has(voice)){
   const p=reference65(voice).catch(e=>{refs6.delete(voice);throw e});
   refs6.set(voice,p)
 }
 const ref=await refs6.get(voice),head={engine,text:b.text,...delivery6(b.tone,level)};
 const r=await fetch(endpoint6+'/speech',{method:'POST',body:new Blob([JSON.stringify(head)+'\n',ref],{type:'application/octet-stream'}),signal:AbortSignal.timeout(300000)});
 if(!r.ok)throw Error((await r.text())||'Kiểm tra bộ chạy V6.4');
 const bytes=await r.arrayBuffer();
 if(speed===1)return bytes;
 const buf=await decode(bytes),ctx=new OfflineAudioContext(1,Math.ceil(buf.length/speed),buf.sampleRate),s=ctx.createBufferSource();
 s.buffer=buf;s.playbackRate.value=speed;s.connect(ctx.destination);s.start();
 return toWav((await ctx.startRendering()).getChannelData(0),buf.sampleRate).arrayBuffer()
}
let testing6=false;
async function act6(action){
 if(busy||testing6)return msg6('Chờ tác vụ giọng hiện tại.');
 testing6=true;
 try{
  if(action==='off'){S.local6='';setEngine(S.engine);changed({voice:true});msg6('Đã tắt. Chọn lại bộ giọng V5 nếu cần.');return}
  const engine=await probe6();
  if(action==='check')return;
  if(action==='use'){
    if(!EP)return;
    if(!S.cast65&&S.auto65!==false){S.cast65={...castDefaults65};fill65(S.cast65)}
    S.local6=engine;S.dialogEdge=false;S.expressive=true;
    $('dlg-edge').checked=false;$('expressive').checked=true;
    setEngine('kokoro');status6();changed({voice:true});msg6('Đã bật. Bấm Tạo toàn bộ giọng đọc ở ô 3.');return
  }
  const [speaker,text,tone]=samples6[$('line6').selectedIndex],b={speaker,text,tone};
  const voice=locked65(EP,b,true)||(S.auto65!==false&&castDefaults65[speaker])||speakerVoice(EP,b,'kokoro'),level=action==='hot'?+$('level6').value:0;
  stop();await lctx?.close();lctx=new AudioContext();await lctx.resume();const ctx=lctx;
  msg6('Đang tạo mẫu '+voice+' trên máy…');
  const buf=await decode(await sound6(b,engine,level,voice,1));
  const node=ctx.createBufferSource();node.buffer=buf;node.connect(ctx.destination);node.start();
  msg6(voice+' · '+level+'% · '+buf.duration.toFixed(1)+' giây')
 }catch(e){msg6(e.message)}finally{testing6=false}
}
for(const key of ['check','use','normal','hot','off'])$(key+'6').onclick=()=>act6(key);
status6();

const prev5=document.createElement('div');prev5.className='row wrap';
prev5.innerHTML='<label>Xem thử <select id="quality5"><option value="540">540p</option><option value="720">720p</option><option value="1080">1080p</option></select></label><span class="hint" id="fps5">FPS khi phát</span>';
$('screen').before(prev5);
$('quality5').value=LS.getItem('empire_preview5')||'720';
player.previewScale=+$('quality5').value/1080;
$('quality5').onchange=()=>{LS.setItem('empire_preview5',$('quality5').value);player.previewScale=+$('quality5').value/1080;draw(+$('seek').value)};
const exp5=document.createElement('div');exp5.className='row wrap';
exp5.innerHTML='<label>Phạm vi <select id="chapter5"></select></label><label>Khung hình <select id="hz5"><option value="30">30 FPS</option><option value="60">60 FPS</option></select></label>';
$('exp-title').after(exp5);
const seriesKey=()=>waterloo75()?'outoftime_cast_waterloo75':'outoftime_cast_v5';
function audit5(){
 if(!EP||!$('cast5').open)return;
 const portraits=$('portraits5');portraits.replaceChildren();
 const errors=[],old=globalThis.EMPIRE_KING_HAT;
 globalThis.EMPIRE_KING_HAT='crown';
 try{
  for(const [key,[name]] of Object.entries(waterloo75()?roles75:cast5)){
   const box=document.createElement('div'),cv=document.createElement('canvas');
   cv.width=236;cv.height=310;cv.style.cssText='width:118px;display:block;background:#383048;border-radius:9px';
   if(waterloo75())portrait75(cv.getContext('2d'),key,$('faces5').value);else lead(cv.getContext('2d'),key,118,286,1.68,1,$('faces5').value);
   const caption=document.createElement('div');caption.className='hint';
   const eng=S.engine==='kokoro'&&!dialogEdge()?'kokoro':'edge';
   caption.textContent=name+' · '+(locked65(EP,{speaker:key})||speakerVoice(EP,{speaker:key},eng)).replace(/^en-..-/,'').replace(/(Multilingual)?Neural/,'');
   box.append(cv,caption);portraits.append(box)
  }
 }finally{globalThis.EMPIRE_KING_HAT=old}
 let checked=0;
 EP.beats.forEach((b,i)=>{
  if(waterloo75()&&b.scene.startsWith('w75_')){if(SCENES.includes(b.scene))checked++;else errors.push('#'+(i+1)+' thiếu cảnh');return}
  const ids=roster5[b.scene]; if(!ids)return;checked++;
  if(b.speaker&&b.speaker!=='narrator'&&!ids.includes(b.speaker)&&!b.params?.offscreen)errors.push('#'+(i+1)+' người nói ngoài cảnh');
  for(const id of b.params?.expected_cast||[])if(!ids.includes(id))errors.push('#'+(i+1)+' thiếu '+id);
  if(b.params?.outfit || b.params?.tunicCol || b.params?.king_bareheaded)errors.push('#'+(i+1)+' trang phục riêng chưa hỗ trợ');
 });
 const voices=new Map();
 for(const id of new Set(EP.beats.map(b=>b.speaker||'narrator'))){
  const v=voiceOf({speaker:id==='narrator'?undefined:id});
  if(voices.has(v))errors.push(voices.get(v)+' và '+id+' trùng giọng');voices.set(v,id)
 }
 $('audit5').textContent=waterloo75()?'Waterloo · '+checked+'/'+EP.beats.length+' cảnh V7.5 · '+(errors.join(' · ')||'Không phát hiện giọng trùng.'):'Kiểm tra '+checked+'/'+EP.beats.length+' cảnh dùng mẫu V5. '+(errors.join(' · ')||'Không phát hiện lệch vai trong nhóm này.')+' Cảnh cũ giữ tạo hình gốc.';
}
$('cast5').ontoggle=$('faces5').onchange=audit5;
function configure5(engine,profile){
 if(busy||!EP)return;
 const settings=profile?.settings||{speed:waterloo75()?1:1.05,expressive:true,dialogEdge:false,kokoroVoice:'am_michael',edgeVoice:'en-US-ChristopherNeural'};
 S.local6='';Object.assign(S,settings);
 if(profile)EP.meta.voices=structuredClone(profile.voices);
 else {
  EP.meta.voices={...EP.meta.voices};
  for(const id of Object.keys(waterloo75()?roles75:cast5)){
   EP.meta.voices[id]={...EP.meta.voices[id],[engine]:waterloo75()&&engine==='kokoro'?castDefaults65[slots75[id]||id]:id==='you'&&engine==='kokoro'?'am_puck':SPEAKERS[id][engine]};
  }
 }
 $('speed').value=S.speed;$('speed-v').textContent=Number(S.speed).toFixed(2);
 $('expressive').checked=S.expressive;$('dlg-edge').checked=S.dialogEdge;
 setEngine(engine);persist();dropStaleVoices();changed({voice:true});audit5();
 $('note5').textContent='Đã chọn '+engine+'. Bấm Tạo toàn bộ giọng đọc. Bản tự thu được giữ riêng.';
}
$('edge5').onclick=()=>configure5('edge');$('kok5').onclick=()=>configure5('kokoro');
$('keep5').onclick=()=>{
 if(!EP||S.engine==='file')return alert('Chọn Edge hoặc Kokoro trước.');
 const {speed,expressive,dialogEdge,kokoroVoice,edgeVoice}=S;
 LS.setItem(seriesKey(),JSON.stringify({engine:S.engine,settings:{speed,expressive,dialogEdge,kokoroVoice,edgeVoice},voices:EP.meta.voices||{}}));
 $('note5').textContent='Đã lưu giọng series trên trình duyệt này.'
};
$('recall5').onclick=()=>{const p=JSON.parse(LS.getItem(seriesKey())||'null');if(p)configure5(p.engine,p);else alert('Chưa có bộ giọng đã lưu.')};
$('pilot5').onclick=async()=>{
 if(busy||job)return alert('Đợi tác vụ hiện tại hoàn tất.');
 const btn=$('pilot5');btn.disabled=true;
 try{
  const r=await fetch('samples/OutOfTime-V5-Preview.json',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
  let ep=normalizeEpisode(await r.json(),assets);
  if(projKey(ep)!==projKey(EP))await switchProject(loadProjects()[projKey(ep)]||ep);
  COLLAPSED.clear();saveCollapsed();renderCards();$('seek').value=0;await loadPlayer();draw(0);
  $('note5').textContent='Mẫu V5 đã mở. Chọn Edge hoặc Kokoro ở trên, sau đó bấm Tạo toàn bộ giọng đọc.';
 }catch(e){$('note5').textContent='Không mở được mẫu · '+e.message}finally{btn.disabled=false}
};
let liveMic=null;
function controls5(el,b){
 const panel=document.createElement('details');panel.className='hint';
 panel.innerHTML='<summary style="cursor:pointer;color:#ebbf72">🎙 Giọng từng câu</summary><div class="row wrap" style="margin:8px 0"></div>';
 el.append(panel);
 panel.ontoggle=()=>{
  if(!panel.open||panel.dataset.ready)return;panel.dataset.ready='1';
  const row=panel.querySelector('div'),note=document.createElement('div');note.setAttribute('role','status');panel.append(note);
  const button=(s,fn)=>{let x=document.createElement('button');x.textContent=s;x.onclick=fn;row.append(x);return x};
  const tell=s=>{note.textContent=s;vmsg(s)};
  for(const [key,label,min,max,step,def] of [['rate','Tốc độ TTS',.65,1.45,.05,1],['gain','Âm lượng',0,2,.05,1],['pause','Nghỉ sau (s)',0,4,.05,'']]){
   const l=document.createElement('label'),x=document.createElement('input');Object.assign(x,{type:'number',min,max,step,value:b[key]??def,placeholder:'Tự động'});x.style.width='76px';
   l.append(label+' ',x);row.append(l);x.onchange=()=>{
    if(x.value==='')delete b[key];else b[key]=+ (x.value=Math.max(min,Math.min(max,+x.value)));
    if(key==='rate'&&!b.take5){delete BUFS[b.id];tell('Bấm 🔊 để tạo lại theo tốc độ mới.')}
    persist();changed({voice:true});
   }
  }
  async function attach(file){
   if(!file||busy||!EP.beats.includes(b))return;
   if(FULL&&!confirm('Chuyển từ file cả bài sang giọng từng câu?'))return;
   try{
    const bytes=await file.arrayBuffer(),buf=await decode(bytes);
    if(buf.duration<.1||buf.duration>60)throw Error('Chọn đoạn có tiếng từ 0,1 đến 60 giây.');
    if(!EP.beats.includes(b))return;
    const take=crypto.randomUUID(),key=voicePrefix()+'take:'+take,sig='take:'+take;
    if(!await putVoice(key,{bytes,text:sig,voice:'recording'}))throw Error('Không lưu được, hãy kiểm tra dung lượng trình duyệt.');
    if(!EP.beats.includes(b))return;
    b.take5=take;buf._text=b._voiceText=sig;BUFS[b.id]=buf;FULL=null;persist();changed({voice:true});
    tell('Đã gắn bản thu · '+buf.duration.toFixed(1)+'s. Âm thanh lưu trên máy này, không nằm trong JSON.');await listen(b)
   }catch(e){tell('Lỗi bản thu · '+e.message)}
  }
  const file=document.createElement('input');file.type='file';file.accept='audio/*';file.onchange=()=>{attach(file.files[0]);file.value=''};
  button('MP3 / WAV',()=>file.click());
  const rec=button('Thu mic',async()=>{
   if(liveMic){if(liveMic.button===rec&&liveMic.recorder.state==='recording')liveMic.recorder.stop();else tell('Đang thu câu khác.');return}
   let stream;rec.disabled=true;
   try{
    if(busy||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Mic chưa sẵn sàng. Có thể chọn MP3 / WAV.');
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(liveMic||!EP.beats.includes(b))throw Error('Đã đổi câu hoặc đang thu.');
    const recorder=new MediaRecorder(stream),chunks=[];stop();lctx?.close();
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());liveMic=null;rec.textContent='Thu mic';attach(new Blob(chunks,{type:recorder.mimeType}))};
    recorder.start();liveMic={button:rec,recorder};rec.textContent='■ Dừng thu';tell('Đang thu · tối đa 59 giây.');
    const timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},59000);
   }catch(e){stream?.getTracks().forEach(t=>t.stop());tell(e.message)}finally{rec.disabled=false}
  });
  button('Trở lại TTS',()=>{delete b.take5;delete BUFS[b.id];delete b._voiceText;persist();changed({voice:true});tell('Bấm 🔊 để nghe giọng tổng hợp.')});
  note.textContent=b.take5?'Đang dùng bản thu riêng.':'Tốc độ áp dụng cho TTS. Để trống khoảng nghỉ để tự chọn.';
 }
}
function exportRange(tl,ch,fps){
 const selected=tl.beats.filter(b=>!ch||b.chapter===ch);
 if(!selected.length)throw Error('Chương trống');
 const start=ch?selected[0].f0:0,end=ch?selected.at(-1).f1:tl.frames;
 return {start,end,frames:Math.round((end-start)*fps/tl.fps),at:i=>Math.min(end-.001,start+i*tl.fps/fps)}
}
function sliceTrack(buf,start,end,fps){
 if(!buf)return null;
 const sr=buf.sampleRate,offset=Math.round(start*sr/fps),len=Math.round(end*sr/fps)-offset;
 const clip=new AudioBuffer({length:len,numberOfChannels:buf.numberOfChannels,sampleRate:sr});
 for(let i=0;i<buf.numberOfChannels;i++)clip.copyToChannel(buf.getChannelData(i).subarray(offset,offset+len),i);
 return clip
}

// ---------------- boot ----------------
(async () => {
  [assets, sample] = await Promise.all([fetch('core/assets.json').then(r => r.json()), fetch('samples/ep01.json').then(r => r.json())]);
  keys = { outfits: new Set(Object.keys(assets.outfits)), hair: new Set(assets.hair), hats: new Set(assets.hats), gear: new Set(assets.gear), faces: new Set(assets.faces) };
  if (document.fonts) await Promise.all([document.fonts.load('bold 40px "DejaVu Sans"'), document.fonts.load('40px "DejaVu Sans"')]).catch(() => {});
  setEngine(S.engine);
  let ep; try { ep = JSON.parse(LS.getItem('empire_ep')); } catch (e) {} EP = normalizeEpisode(ep && ep.beats ? ep : sample, assets);
  // restore saved voices whose text still matches
  const n=await restore5();
  if (n) vmsg(`✓ Đã nạp lại giọng đã lưu cho ${n}/${EP.beats.length} câu.`);
  loadCalendar=mountPlan({current:()=>({ep:EP,tl:timeline()}),open:async raw=>{
    if(job||busy||testing6||liveMic)throw Error('Đợi tác vụ hiện tại hoàn tất.');
    const ep=normalizeEpisode(raw,assets),key=projKey(ep);
    if(!ep.beats.length)throw Error('Dự án rỗng');
    if(projKey(EP)!==key&&!await switchProject(loadProjects()[key]||ep))throw Error('Không đổi được dự án. Hãy lưu JSON hiện tại.');
    stop();$('seek').value=0;await loadPlayer();draw(0);
  }});
  setEpisode(EP, { keepVoices: true }); renderProjects();demo84.disabled=demo85.disabled=demo86.disabled=demo87.disabled=demo88.disabled=demo89.disabled=demo90.disabled=m1Demo.disabled=demo17.disabled=demo92.disabled=demo96.disabled=survivalToggle.disabled=$('cut-review').disabled=false;$('pilot5').disabled=false;buttons75.forEach(b=>b.disabled=false);
})();
