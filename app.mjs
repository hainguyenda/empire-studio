// Empire Studio web app: script -> voice -> preview -> export, all in the browser.
import { bake } from './core/bake.mjs';
import { align } from './core/align.mjs';
import { validate, SCENES } from './core/validate.mjs';
import { writeEpisode, repair } from './core/gemini.mjs';
import { createPlayer } from './engine/player.mjs';
import { VOICES, speak, speakEpisode, toWav } from './core/tts.mjs';

const $ = id => document.getElementById(id), LS = localStorage;
const SCENE_VI = { office_isekai: 'Văn phòng (mở đầu)', throne_hall: 'Điện chầu', empire_map: 'Bản đồ', stats_dashboard: 'Bảng chỉ số', king_meme_closeup: 'Cận mặt vua', council_office_split: 'So sánh công sở' };
let EP = null, WORDS = null, AUDIO = null, TL = null, dirty = true, assets = null, keys = null;
const player = createPlayer($('screen'));
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- tabs ----------
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
function showTab(t) {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('on', s.id === 'tab-' + t));
  if (t === 'preview') preparePreview();
  if (t !== 'preview') stop();
}

// ---------- episode state ----------
function setEpisode(ep, { keepVoice = false } = {}) {
  EP = ep; dirty = true; if (!keepVoice) { WORDS = null; clearAudio(); }
  try { LS.setItem('empire_ep', JSON.stringify(EP)); } catch (e) {}
  renderScript(); renderGates(); $('voice-text').value = EP.beats.map(b => b.text).join('\n\n');
}
function timeline() { if (dirty || !TL) { TL = bake(EP, { words: WORDS }); dirty = false; } return TL; }

function renderScript() {
  $('ep-title').textContent = EP ? `${EP.meta.title}${EP.meta.title_vi ? ' — ' + EP.meta.title_vi : ''}` : 'Chưa có kịch bản';
  const box = $('beats'); box.innerHTML = ''; let ch = null;
  EP.beats.forEach((b, i) => {
    if (b.chapter !== ch) { ch = b.chapter; const c = (EP.chapters || []).find(x => x.id === ch) || {};
      box.insertAdjacentHTML('beforeend', `<div class="chap">Chương ${c.index || ch}: ${c.title || ''}${c.title_vi ? ' · ' + c.title_vi : ''}</div>`); }
    const row = document.createElement('div'); row.className = 'beat';
    row.innerHTML = `<div class="id">#${i + 1}<br>${b.id}</div>
      <select>${SCENES.map(s => `<option value="${s}" ${s === b.scene ? 'selected' : ''}>${SCENE_VI[s]}</option>`).join('')}</select>
      <textarea>${b.text}</textarea><div class="vi">${b.text_vi || ''}</div>`;
    row.querySelector('select').onchange = e => { b.scene = e.target.value; setEpisode(EP, { keepVoice: true }); };
    row.querySelector('textarea').onchange = e => { b.text = e.target.value.trim(); repair(EP, assets); setEpisode(EP, { keepVoice: false }); };
    box.appendChild(row);
  });
}
function renderGates() {
  if (!EP) return; const R = validate(EP, timeline(), keys);
  $('gates').innerHTML = R.map(r => `<div><b class="${r.s}">${r.s === 'PASS' ? 'Đạt' : r.s === 'WARN' ? 'Lưu ý' : 'Lỗi'}</b><span>${r.id}: ${r.msg}</span></div>`).join('') +
    `<div><b></b><span>Thời lượng: <b>${fmt(TL.frames / TL.fps)}</b> (${TL.timing === 'audio' ? 'theo giọng đọc' : 'ước tính, chưa có giọng'}) · ${TL.beats.length} câu</span></div>`;
}

// ---------- script tab ----------
$('ai-key').value = LS.getItem('empire_gkey') || '';
$('ai-key').onchange = e => LS.setItem('empire_gkey', e.target.value.trim());
async function writeScript() {
  const key = $('ai-key').value.trim(), topic = $('ai-topic').value.trim(), log = m => $('ai-log').textContent = m;
  if (!key) { log('Hãy dán Gemini API key trước (xem hướng dẫn ngay dưới ô key).'); return false; }
  if (!topic) { log('Hãy gõ đề tài bằng tiếng Việt.'); return false; }
  const sample = await (await fetch('samples/ep01.json')).json();
  const ep = await writeEpisode({ key, model: $('ai-model').value, topic, chapters: +$('ai-chapters').value || 5, assets, sample, log });
  setEpisode(ep); log(`✔ Kịch bản xong: ${ep.beats.length} câu, ${ep.chapters.length} chương.`); return true;
}
const busy = on => ['ai-go', 'auto-go', 'tts-go'].forEach(id => $(id).disabled = on);
$('ai-go').onclick = async () => { busy(true); try { await writeScript(); } catch (e) { $('ai-log').textContent = 'Lỗi: ' + e.message; } finally { busy(false); } };
$('auto-go').onclick = async () => { busy(true);
  try { if (!(await writeScript())) return; $('ai-log').textContent += '\nĐang đọc giọng… (xem tiến độ ở tab 2)'; showTab('voice'); await makeVoice(); showTab('preview'); }
  catch (e) { $('ai-log').textContent = 'Lỗi: ' + e.message; } finally { busy(false); } };
$('open-sample').onclick = async () => setEpisode(await (await fetch('samples/ep01.json')).json());
$('open-file').onchange = async e => { const f = e.target.files[0]; if (f) { try { setEpisode(repair(JSON.parse(await f.text()), assets)); } catch (er) { alert('File không đúng định dạng: ' + er.message); } } };
$('save-file').onclick = () => { if (!EP) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(EP, null, 1)], { type: 'application/json' })); a.download = (EP.meta.episode_id || 'episode') + '.json'; a.click(); };

// ---------- voice tab ----------
// voices
for (const id of ['ai-voice', 'tts-voice']) { $(id).innerHTML = VOICES.map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); $(id).value = LS.getItem('empire_voice') || 'am_onyx';
  $(id).onchange = e => { LS.setItem('empire_voice', e.target.value); ['ai-voice', 'tts-voice'].forEach(x => $(x).value = e.target.value); }; }
const vst = m => $('voice-status').textContent = m;
$('tts-test').onclick = async () => { $('tts-test').disabled = true;
  try { vst('Đang chuẩn bị giọng…'); const { loadTTS } = await import('./core/tts.mjs'); await loadTTS(vst);
    const r = await speak('Congratulations. You are now the emperor of a country that is going bankrupt.', { voice: $('tts-voice').value, speed: +$('tts-speed').value });
    const ac = new AudioContext(), b = ac.createBuffer(1, r.x.length, r.sr); b.copyToChannel(r.x, 0); const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); vst('▶ Đang phát giọng thử.');
  } catch (e) { vst('Lỗi tải giọng: ' + e.message + '\nHãy dùng Chrome/Edge bản mới và kiểm tra mạng.'); } finally { $('tts-test').disabled = false; } };
let ttsStop = false;
async function makeVoice() {
  if (!EP) throw new Error('Chưa có kịch bản.');
  ttsStop = false; $('tts-stop').style.display = 'inline-block'; $('tts-bar').style.width = '0';
  try {
    const { loadTTS } = await import('./core/tts.mjs'); await loadTTS(vst);
    vst('Đang đọc câu 1…');
    const r = await speakEpisode(EP.beats, { voice: $('tts-voice').value, speed: +$('tts-speed').value, shouldStop: () => ttsStop,
      onProgress: (i, n, eta) => { $('tts-bar').style.width = (100 * i / n).toFixed(1) + '%'; vst(`Đang đọc câu ${i}/${n} — còn khoảng ${fmt(eta)}`); } });
    const ac = new AudioContext({ sampleRate: r.sr }), buf = ac.createBuffer(1, r.x.length, r.sr); buf.copyToChannel(r.x, 0); ac.close();
    AUDIO = buf; WORDS = r.words; dirty = true; renderGates();
    const url = URL.createObjectURL(toWav(r.x, r.sr)); $('voice-audio').src = url; $('voice-audio').style.display = 'block';
    $('voice-dl').href = url; $('voice-dl').download = (EP.meta.episode_id || 'empire') + '_voice.wav'; $('voice-dl').style.display = 'inline-block';
    vst(`✔ Xong giọng đọc: dài ${fmt(buf.duration)}. Sang tab 3 · Xem trước.`);
  } finally { $('tts-stop').style.display = 'none'; }
}
$('tts-go').onclick = async () => { busy(true); try { await makeVoice(); } catch (e) { vst('Lỗi: ' + e.message); } finally { busy(false); } };
$('tts-stop').onclick = () => ttsStop = true;
$('copy-text').onclick = async () => { await navigator.clipboard.writeText($('voice-text').value); $('copy-text').textContent = '✔ Đã copy'; setTimeout(() => $('copy-text').textContent = '📋 Copy lời đọc', 1500); };
const drop = $('drop');
['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('over')));
drop.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) loadVoice(e.dataTransfer.files[0]); });
$('voice-file').onchange = e => e.target.files[0] && loadVoice(e.target.files[0]);
$('voice-clear').onclick = () => { WORDS = null; clearAudio(); dirty = true; renderGates(); $('voice-status').textContent = 'Đang dùng thời gian ước tính.'; };
function clearAudio() { AUDIO = null; $('voice-audio').style.display = 'none'; $('voice-audio').removeAttribute('src'); $('voice-dl').style.display = 'none'; }
async function loadVoice(file) {
  if (!EP) return alert('Hãy mở hoặc tạo kịch bản trước.');
  const st = $('voice-status'); st.textContent = 'Đang đọc file…';
  try {
    const ac = new AudioContext(), buf = await ac.decodeAudioData(await file.arrayBuffer()); ac.close();
    const ch0 = buf.getChannelData(0), x = buf.numberOfChannels > 1 ? ch0.map((v, i) => (v + buf.getChannelData(1)[i]) / 2) : ch0;
    st.textContent = 'Đang khớp lời với giọng…';
    const r = align(x, buf.sampleRate, EP.beats);
    WORDS = r.words; AUDIO = buf; dirty = true;
    $('voice-audio').src = URL.createObjectURL(file); $('voice-audio').style.display = 'block';
    renderGates();
    st.textContent = `✔ Đã khớp: giọng dài ${fmt(buf.duration)}, tìm thấy ${r.pauses} khoảng lặng cho ${r.sentences} câu. Sang bước 3 để xem.`;
  } catch (e) { st.textContent = 'Lỗi: ' + e.message; }
}

// ---------- preview tab ----------
let playing = false, raf = 0, src = null, actx = null, t0 = 0, startF = 0;
async function preparePreview() {
  if (!EP) { $('loading').textContent = 'Chưa có kịch bản.'; return; }
  const tl = timeline();
  if (player.timeline !== tl) {
    $('loading').textContent = 'Đang vẽ nhân vật…';
    await player.load(tl, (d, n) => $('loading').textContent = `Đang vẽ nhân vật ${d}/${n}…`);
    $('loading').textContent = ''; $('seek').max = tl.frames - 1; buildBoard(tl);
  }
  player.subtitles = $('subs').checked; player.render(+$('seek').value || 0); updTime(+$('seek').value || 0);
}
function buildBoard(tl) {
  const board = $('board'); board.innerHTML = '';
  tl.beats.forEach((b, i) => {
    const fig = document.createElement('figure'), c = document.createElement('canvas'); c.width = 384; c.height = 216;
    const last = Math.max(b.f0, ...b.events.map(e => e.f)), f = Math.min(b.f1 - 2, Math.max(b.f0 + Math.round((b.f1 - b.f0) * .66), last + 12));
    player.render(f); c.getContext('2d').drawImage($('screen'), 0, 0, 384, 216);
    fig.append(c); fig.insertAdjacentHTML('beforeend', `<figcaption>#${i + 1} ${SCENE_VI[b.scene]} · ${b.text}</figcaption>`);
    fig.onclick = () => { stop(); $('seek').value = b.f0; player.render(b.f0); updTime(b.f0); };
    board.append(fig);
  });
}
function updTime(f) { const tl = player.timeline; if (!tl) return; $('time').textContent = `${fmt(f / tl.fps)} / ${fmt(tl.frames / tl.fps)}`;
  const bi = player.beatAt(f); document.querySelectorAll('#board figure').forEach((x, i) => x.classList.toggle('on', i === bi)); }
$('seek').oninput = e => { stop(); player.render(+e.target.value); updTime(+e.target.value); };
$('subs').onchange = e => { player.subtitles = e.target.checked; player.render(+$('seek').value); };
$('play').onclick = () => playing ? stop() : play();
function play() {
  const tl = player.timeline; if (!tl) return; playing = true; $('play').textContent = '⏸ Dừng';
  startF = +$('seek').value; if (startF >= tl.frames - 1) startF = 0;
  if (AUDIO && WORDS) { actx = new AudioContext(); src = actx.createBufferSource(); src.buffer = AUDIO; src.connect(actx.destination); src.start(0, startF / tl.fps); t0 = actx.currentTime; }
  else t0 = performance.now() / 1000;
  const loop = () => { const now = actx ? actx.currentTime : performance.now() / 1000, f = Math.floor(startF + (now - t0) * tl.fps);
    if (f >= tl.frames) return stop(); player.render(f); $('seek').value = f; updTime(f); raf = requestAnimationFrame(loop); };
  loop();
}
function stop() { playing = false; $('play').textContent = '▶ Phát'; cancelAnimationFrame(raf); if (src) { try { src.stop(); } catch (e) {} src = null; } if (actx) { actx.close(); actx = null; } }

// ---------- export tab ----------
let rec = null, expStop = false;
$('exp-go').onclick = async () => {
  if (!EP) return alert('Chưa có kịch bản.');
  await preparePreview(); stop();
  const tl = player.timeline, cv = $('screen'), st = $('exp-status'); player.subtitles = $('exp-subs').checked;
  const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const mime = types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!mime) return st.textContent = 'Trình duyệt này không hỗ trợ xuất video. Hãy dùng Google Chrome hoặc Edge bản mới.';
  const stream = cv.captureStream(tl.fps), ac = new AudioContext();
  let s = null; if (AUDIO && WORDS) { s = ac.createBufferSource(); s.buffer = AUDIO; const dest = ac.createMediaStreamDestination(); s.connect(dest); dest.stream.getAudioTracks().forEach(t => stream.addTrack(t)); }
  const chunks = []; rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: +$('exp-bitrate').value, audioBitsPerSecond: 192000 });
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => rec.onstop = r);
  $('exp-go').disabled = true; $('exp-stop').style.display = 'inline-block'; $('exp-link').style.display = 'none'; expStop = false;
  player.render(0); rec.start(1000); await new Promise(r => setTimeout(r, 300));
  const T0 = ac.currentTime + 0.05; if (s) s.start(T0);
  await new Promise(res => { const loop = () => { const f = Math.floor((ac.currentTime - T0) * tl.fps);
      if (expStop || f >= tl.frames) return res(); if (f >= 0) { player.render(f); $('exp-bar').style.width = (100 * f / tl.frames).toFixed(1) + '%';
        st.textContent = `Đang dựng ${fmt(f / tl.fps)} / ${fmt(tl.frames / tl.fps)} — giữ tab này mở`; } requestAnimationFrame(loop); }; loop(); });
  await new Promise(r => setTimeout(r, 400)); rec.stop(); await done; if (s) try { s.stop(); } catch (e) {} ac.close();
  const ext = mime.includes('mp4') ? 'mp4' : 'webm', blob = new Blob(chunks, { type: mime.split(';')[0] });
  const a = $('exp-link'); a.href = URL.createObjectURL(blob); a.download = `${EP.meta.episode_id || 'empire'}.${ext}`; a.style.display = 'inline-block'; a.textContent = `⬇ Tải video (${ext.toUpperCase()}, ${(blob.size / 1e6).toFixed(0)} MB)`;
  st.textContent = expStop ? 'Đã dừng giữa chừng.' : `Xong! ${ext === 'webm' ? 'File WebM: YouTube nhận được, CapCut cũng mở được.' : ''}`; $('exp-bar').style.width = '100%';
  $('exp-go').disabled = false; $('exp-stop').style.display = 'none'; player.subtitles = $('subs').checked;
};
$('exp-stop').onclick = () => expStop = true;

// ---------- boot ----------
(async () => {
  assets = await (await fetch('core/assets.json')).json();
  keys = { outfits: new Set(Object.keys(assets.outfits)), hair: new Set(assets.hair), hats: new Set(assets.hats), gear: new Set(assets.gear), faces: new Set(assets.faces) };
  if (document.fonts) await Promise.all([document.fonts.load('bold 40px "DejaVu Sans"'), document.fonts.load('40px "DejaVu Sans"')]).catch(() => {});
  const saved = LS.getItem('empire_ep');
  setEpisode(saved ? JSON.parse(saved) : await (await fetch('samples/ep01.json')).json());
})();
