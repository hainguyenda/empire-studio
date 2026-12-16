// Free voice inside the browser: Kokoro-82M (Apache-2.0) through kokoro-js. The model (~90 MB) downloads once, then is cached by the browser.
// Each beat is spoken separately, so we know exactly where every line starts and ends: no alignment step needed.
export const VOICES = [
  ['am_onyx', 'Onyx – nam, trầm (Mỹ) ★'], ['am_michael', 'Michael – nam, ấm (Mỹ)'], ['am_fenrir', 'Fenrir – nam, mạnh (Mỹ)'], ['am_puck', 'Puck – nam, vui (Mỹ)'],
  ['bm_george', 'George – nam (Anh)'], ['bm_lewis', 'Lewis – nam, trầm (Anh)'], ['bm_fable', 'Fable – nam, kể chuyện (Anh)'],
  ['af_heart', 'Heart – nữ (Mỹ)'], ['af_bella', 'Bella – nữ (Mỹ)'], ['bf_emma', 'Emma – nữ (Anh)'],
];
const CDN = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/+esm', MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let ttsP = null;

export function loadTTS(onProgress = () => {}) {
  if (!ttsP) ttsP = (async () => {
    const { KokoroTTS } = await import(CDN);
    const gpu = !JSON.parse(localStorage.getItem('empire_voice_cfg')||'{}').local6 && !!(navigator.gpu && await navigator.gpu.requestAdapter().catch(() => null));
    const files = {};
    const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: gpu ? 'fp32' : 'q8', device: gpu ? 'webgpu' : 'wasm',
      progress_callback: p => { if (p.status === 'progress' && p.total) { files[p.file] = [p.loaded, p.total];
        const [l, t] = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); onProgress(`Đang tải bộ giọng đọc ${(l / 1e6).toFixed(0)}/${(t / 1e6).toFixed(0)} MB (chỉ lần đầu)…`); } } });
    tts._device = gpu ? 'webgpu' : 'wasm'; return tts;
  })().catch(e => { ttsP = null; throw e; });
  return ttsP;
}

// text -> Float32Array at 24 kHz
export async function speak(text, { voice = 'am_onyx', speed = 1 } = {}) {
  const tts = await loadTTS(); const a = await tts.generate(text, { voice, speed });
  return { x: a.audio, sr: a.sampling_rate };
}

// trim silence at both ends (so the pause between lines is exactly what we choose)
function trim(x, sr) { const thr = 0.01, n = x.length; let a = 0, b = n - 1; while (a < n && Math.abs(x[a]) < thr) a++; while (b > a && Math.abs(x[b]) < thr) b--;
  return x.subarray(Math.max(0, a - Math.round(sr * .02)), Math.min(n, b + Math.round(sr * .05))); }

// whole episode -> one track + word timings. onProgress(i, n, eta)
export async function speakEpisode(beats, { voice, speed = 1, pause = 0.45, lead = 0.4, onProgress = () => {}, shouldStop = () => false } = {}) {
  await loadTTS(); const parts = []; let sr = 24000, t = lead; const words = [], t0 = performance.now();
  for (let i = 0; i < beats.length; i++) {
    if (shouldStop()) throw new Error('Đã dừng.');
    const b = beats[i], r = await speak(b.text, { voice, speed }); sr = r.sr; const y = trim(r.x, sr), dur = y.length / sr;
    // words: spread by length inside this line, with a little extra time after commas / full stops
    const ws = b.text.split(/\s+/).filter(Boolean), wt = ws.map(w => w.length + 2 + (/[,;:]$/.test(w) ? 3 : /[.?!]$/.test(w) ? 4 : 0)), sw = wt.reduce((p, q) => p + q, 0);
    let s = t; ws.forEach((w, k) => { const d = dur * wt[k] / sw; words.push({ word: w, start: +s.toFixed(3), end: +(s + d * .9).toFixed(3) }); s += d; });
    parts.push({ y, at: t }); t += dur + pause;
    const el = (performance.now() - t0) / 1000; onProgress(i + 1, beats.length, el / (i + 1) * (beats.length - i - 1));
  }
  const out = new Float32Array(Math.ceil((t + 0.6) * sr)); for (const p of parts) out.set(p.y, Math.round(p.at * sr));
  return { x: out, sr, words };
}

export function toWav(x, sr) {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return new Blob([b], { type: 'audio/wav' });
}
