// Voice for every beat: Edge (server, instant) or Kokoro (in the browser). Kept per beat in IndexedDB, mixed into one track.
import { WPS } from './bake.mjs';
export const SR = 48000, LEAD = 0.4, PAUSE = 0.3;   // tight narration: the reference films keep word gaps short
// sound v2 (napoleon_1812): narration speed by tone (times the panel speed), pause after the line, loudness by tone
export const TONE_SPEED = { excited: 1.08, panic: 1.12, dramatic: 0.92, whisper: 0.88, deadpan: 0.95, sarcastic: 1.0, proud: 1.0 };
export const tonePause = b => (b.tone === 'deadpan' || b.tone === 'sarcastic' ? PAUSE + 0.45 : b.tone === 'excited' || b.tone === 'panic' ? 0.1 : PAUSE);
export const TONE_GAIN = { whisper: 0.8, dramatic: 1.1 };
export const EDGE_VOICES = [
  ['en-US-ChristopherNeural', 'Christopher – nam, trầm, kể chuyện ★'], ['en-US-AndrewMultilingualNeural', 'Andrew – nam, ấm'], ['en-US-BrianMultilingualNeural', 'Brian – nam, trẻ trung'],
  ['en-US-GuyNeural', 'Guy – nam, phát thanh'], ['en-US-EricNeural', 'Eric – nam'], ['en-US-RogerNeural', 'Roger – nam, lớn tuổi'], ['en-US-SteffanNeural', 'Steffan – nam'],
  ['en-GB-RyanNeural', 'Ryan – nam, giọng Anh'], ['en-GB-ThomasNeural', 'Thomas – nam, giọng Anh'], ['en-AU-WilliamNeural', 'William – nam, giọng Úc'],
  ['en-US-AriaNeural', 'Aria – nữ'], ['en-US-JennyNeural', 'Jenny – nữ'], ['en-US-EmmaMultilingualNeural', 'Emma – nữ, ấm'], ['en-GB-SoniaNeural', 'Sonia – nữ, giọng Anh'],
];

// ---- engines: text -> encoded bytes (mp3 / wav) ----
export async function edgeVoice(text, voice, rate, { tone = 'auto', expressive = false } = {}) {
  const r = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice, rate, tone, expressive }) });
  if (r.ok && (r.headers.get('Content-Type') || '').includes('json')) return joinParts(await r.json());
  if (!r.ok) { const j = await r.json().catch(() => ({ error: r.statusText })); throw new Error(j.error || 'Lỗi ' + r.status); }
  return await r.arrayBuffer();
}
export async function kokoroVoice(text, voice, rate, onLoad, { tone = 'auto', expressive = false, paced = false } = {}) {
  const { loadTTS, speak, toWav } = await import('./tts.mjs'); await loadTTS(onLoad);
  if (paced) {   // sound v2: sentence by sentence, 0.25 s after ".", 0.35 s after "?", 0.2 s after "!"
    const sents = text.match(/[^.?!]+[.?!]+["')]*|[^.?!]+$/g) || [text], parts = []; let sr = 24000;
    for (const st of sents.map(x => x.trim()).filter(Boolean)) { const a = await speak(st, { voice, speed: rate }); sr = a.sr; let x = a.x, s0 = 0, e = x.length - 1;
      while (s0 < x.length && Math.abs(x[s0]) < 0.01) s0++; while (e > s0 && Math.abs(x[e]) < 0.01) e--;
      parts.push([x.subarray(Math.max(0, s0 - Math.round(sr * .02)), Math.min(x.length, e + Math.round(sr * .05))), /\?["')]*$/.test(st) ? 0.35 : /!["')]*$/.test(st) ? 0.2 : 0.25]); }
    if (expressive && parts.length > 1 && ['deadpan','sarcastic'].includes(tone))
      parts[parts.length - 2][1] += 0.18;
    const n = parts.reduce((m, [y, g], i) => m + y.length + (i < parts.length - 1 ? Math.round(g * sr) : 0), 0), out = new Float32Array(n); let o = 0;
    parts.forEach(([y, g]) => { out.set(y, o); o += y.length + Math.round(g * sr); }); return await toWav(out, sr).arrayBuffer();
  }
  if (!expressive) { const a = await speak(text, { voice, speed: rate }); return await toWav(a.x, a.sr).arrayBuffer(); }
  // expressive Kokoro ("nhấn nhá"): the same phrase plan as Edge (core/prosody.mjs). Kokoro only takes a speed, so pitch is made
  // by resampling: speak at speed/p, then play p times faster -> same length, pitch moved by p. Volume is a gain, pauses are silence.
  const { plan } = await import('./prosody.mjs');
  const parts = [], gaps = []; let sr = 24000;
  for (const ph of plan(text, tone)) {
    const semis = Math.max(-3, Math.min(3, 12 * Math.log2((120 + ph.pitch) / 120))), pf = Math.pow(2, semis / 12);
    const spd = Math.max(0.5, Math.min(2, rate * (1 + ph.rate / 100) / pf));
    const a = await speak(ph.text, { voice, speed: spd }); sr = a.sr;
    const n = Math.floor(a.x.length / pf), y = new Float32Array(n), g = Math.max(0.3, Math.min(1.6, 1 + ph.vol / 100));
    for (let i = 0; i < n; i++) { const t = i * pf, k = Math.floor(t), u = t - k; y[i] = ((a.x[k] || 0) * (1 - u) + (a.x[k + 1] || 0) * u) * g; }
    let s = 0, e = n - 1; while (s < n && Math.abs(y[s]) < 0.01) s++; while (e > s && Math.abs(y[e]) < 0.01) e--;
    parts.push(y.subarray(Math.max(0, s - Math.round(sr * .02)), Math.min(n, e + Math.round(sr * .05)))); gaps.push(ph.gap);
  }
  const len = parts.reduce((m, p, i) => m + p.length + Math.round((gaps[i] || 0) * sr), 0), x = new Float32Array(len);
  let o = 0; parts.forEach((p, i) => { x.set(p, o); o += p.length + Math.round((gaps[i] || 0) * sr); });
  return await toWav(x, sr).arrayBuffer();
}

// expressive Edge read: phrases (mp3, base64) joined with the planned pauses -> one WAV
async function joinParts({ parts, gaps }) {
  const bufs = []; for (const b64 of parts) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); bufs.push(await decode(u.buffer)); }
  const sr = bufs[0].sampleRate, len = bufs.reduce((n, b, i) => n + b.length + Math.round((gaps[i] || 0) * sr), 0), x = new Float32Array(len);
  let o = 0; bufs.forEach((b, i) => { x.set(b.getChannelData(0), o); o += b.length + Math.round((gaps[i] || 0) * sr); });
  const { toWav } = await import('./tts.mjs'); return await toWav(x, sr).arrayBuffer();
}

// ---- decode + trim silence at both ends ----
let ac = null; const ctx = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }));
export async function decode(bytes) {
  const buf = await ctx().decodeAudioData(bytes.slice(0)), x = buf.getChannelData(0), n = x.length, thr = 0.008;
  let a = 0, b = n - 1; while (a < n && Math.abs(x[a]) < thr) a++; while (b > a && Math.abs(x[b]) < thr) b--;
  a = Math.max(0, a - Math.round(SR * .02)); b = Math.min(n, b + Math.round(SR * .06));
  const out = ctx().createBuffer(1, Math.max(1, b - a), buf.sampleRate); out.copyToChannel(x.subarray(a, b), 0); return out;
}

// ---- estimated length of a line without voice (same pace as bake) ----
export function estDur(text) {
  let t = 0; for (const w of text.split(/\s+/).filter(Boolean)) { t += Math.max(0.18, (w.length + 2) / (WPS * 8.4)); if (/[.,?!:]$/.test(w)) t += /[,:]$/.test(w) ? 0.12 : 0.22; } return t;
}

// ---- layout: where each line starts, and word timings for bake() ----
// opt.v2: pause after a line by tone; params.pre_black (seconds of black screen + its sfx) always pushes the line later
export function layout(beats, bufs, opt = {}) {
  let t = LEAD; const starts = [], words = [];
  beats.forEach((b, i) => {
    t += +(b.params && b.params.pre_black) || 0;
    const dur = bufs[b.id] ? bufs[b.id].duration : estDur(b.text); starts.push(t);
    const ws = b.text.split(/\s+/).filter(Boolean), wt = ws.map(w => w.length + 2 + (/[,;:]$/.test(w) ? 3 : /[.?!]$/.test(w) ? 4 : 0)), sw = wt.reduce((p, q) => p + q, 0) || 1;
    let s = t; ws.forEach((w, k) => { const d = dur * wt[k] / sw; words.push({ word: w, start: +s.toFixed(3), end: +(s + d * .9).toFixed(3) }); s += d; });
    const pause=Number.isFinite(b.pause) ? Math.max(0,Math.min(4,b.pause)) : opt.short ? 0.15 : opt.v2 ? tonePause(b) : PAUSE;
    // The optional minimum is a gap in the mixed track, never a narration speed change.
    t += Math.max(dur+pause,opt.minSpans?.[i]||0);
  });
  return { starts, words, total: t + 0.5 };
}

// ---- one mixed track (mono, 48 kHz) from the per-beat buffers ----
// opt.v2: whisper -20 %, dramatic +10 %, the soldier sounds like a far-away radio.
// opt.fx (meta.voice_fx): per speaker "none" | "echo" | "radio"; overrides the v2 default and works with v2 off too.
export const VOICE_FX = [['none', 'không'], ['echo', 'vang'], ['radio', 'radio']];
export const fxOf = (sp, opt = {}) => (sp && opt.fx && opt.fx[sp]) || (opt.v2 && sp === 'soldier' ? 'radio' : 'none');
export async function mixTrack(beats, bufs, lay, opt = {}) {
  const len = Math.ceil(lay.total * SR), oc = new OfflineAudioContext(1, len, SR);
  beats.forEach((b, i) => { const buf = bufs[b.id]; if (!buf) return; const n = oc.createBufferSource(); n.buffer = buf;
    const fx = b.speaker && b.speaker !== 'narrator' ? fxOf(b.speaker, opt) : 'none';
    if (!opt.v2 && fx === 'none' && b.gain == null) { n.connect(oc.destination); n.start(lay.starts[i]); return; }
    const g = oc.createGain(); g.gain.value = opt.v2 && (!b.speaker || b.speaker === 'narrator') ? (TONE_GAIN[b.tone] || 1) : 1; if (Number.isFinite(b.gain)) g.gain.value *= Math.min(2,Math.max(0,b.gain)); n.connect(g);
    if (fx === 'radio') { const hp = oc.createBiquadFilter(), lp = oc.createBiquadFilter(), ws = oc.createWaveShaper(), cv = new Float32Array(256);
      hp.type = 'highpass'; hp.frequency.value = 450; lp.type = 'lowpass'; lp.frequency.value = 2800; for (let k = 0; k < 256; k++) { const xx = k / 128 - 1; cv[k] = Math.tanh(xx * 2.2) * 0.9; } ws.curve = cv;
      g.connect(hp); hp.connect(lp); lp.connect(ws); ws.connect(oc.destination); }
    else if (fx === 'echo') { const d = oc.createDelay(1), fb = oc.createGain(), wet = oc.createGain(); d.delayTime.value = 0.075; fb.gain.value = 0.35; wet.gain.value = 0.4;
      g.connect(oc.destination); g.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(oc.destination); }
    else g.connect(oc.destination);
    n.start(lay.starts[i]); });
  return oc.startRendering();
}

// ---- IndexedDB: keep generated voices between visits ----
const DB = 'empire_voice', STORE = 'beats';
const db = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(STORE, mode), s = t.objectStore(STORE), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
export const putVoice = (id, v) => tx('readwrite', s => s.put(v, id)).then(()=>true,()=>false);
export const delVoice = id => tx('readwrite', s => s.delete(id)).catch(() => {});
export const clearVoices = () => tx('readwrite', s => s.clear()).catch(() => {});
export async function loadVoices(prefix=null){
  let d;
  try {
    d=await db();
    return await new Promise(ok=>{
      const out={}, tx=d.transaction(STORE), store=tx.objectStore(STORE);
      const scan=(range,legacy=false)=>{
        const r=store.openCursor(range);
        r.onsuccess=()=>{
          const c=r.result;if(!c)return;
          if(!legacy||/^ch[0-9]+_s[0-9]+$/.test(c.key))out[c.key]=c.value;
          c.continue();
        };
      };
      if(!prefix)scan(null);
      else{
        scan(IDBKeyRange.bound(prefix,prefix+'\uffff'));
        if(prefix.startsWith('long:'))scan(IDBKeyRange.bound('ch','ci',false,true),true);
      }
      tx.oncomplete=tx.onabort=()=>ok(out);
    });
  }catch{return {}}finally{d?.close()}
}
