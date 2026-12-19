// Final sound mix, following the measured targets of the RicksClips skill (references/reports/sound.md):
// integrated loudness -14 LUFS, true peak <= -1.5 dBFS, heavy compression (small loudness range),
// SFX on every visual hit (punch / shake / stamp anchors), optional music bed under the voice
// (ducked to ~ -12 dB below speech while someone talks, a bit louder in the gaps).
const TARGET_LUFS = -14, CEIL = Math.pow(10, -1.5 / 20);

// ---- loudness (EBU R128 style gating; K-weighting approximated by a 100 Hz high-pass) ----
export function loudness(x, sr) {
  const blk = Math.round(sr * 0.4), hop = Math.round(sr * 0.1), ms = [];
  // one-pole high-pass ~100 Hz as a cheap stand-in for the K-weighting filter
  const a = Math.exp(-2 * Math.PI * 100 / sr); let px = 0, py = 0; const y = new Float32Array(blk);
  // Keep only the overlapping 400 ms. Preserve the old Float32 rounding
  // and summation order, including non-integral sample rates per hop.
  let cursor=0;
  for(let start=0;start+blk<=x.length;start+=hop){
    while(cursor<start+blk){
      py=a*(py+x[cursor]-px); px=x[cursor];
      y[cursor%blk]=py;cursor++;
    }
    let e=0;
    const head=start%blk;
    for(let j=head;j<blk;j++)e+=y[j]*y[j];
    for(let j=0;j<head;j++)e+=y[j]*y[j];
    ms.push(e/blk);
  }
  const L = m => -0.691 + 10 * Math.log10(m + 1e-12);
  let g = ms.filter(m => L(m) > -70); if (!g.length) return -70;
  const rel = L(g.reduce((p, q) => p + q, 0) / g.length) - 10; g = g.filter(m => L(m) > rel);
  return L(g.reduce((p, q) => p + q, 0) / g.length);
}

// ---- synthesized cartoon SFX (used when no sample library is given) ----
function noise(oc, dur) { const b = oc.createBuffer(1, Math.ceil(dur * oc.sampleRate), oc.sampleRate), d = b.getChannelData(0); let s = 12345; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) >>> 0; d[i] = s / 2147483648 - 1; } return b; }
function env(oc, node, t, peak, att, dec) { const g = oc.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + att + dec); node.connect(g); return g; }
function thump(oc, out, t, v, f0 = 140, f1 = 45, dec = 0.22) {
  const o = oc.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec);
  env(oc, o, t, v, 0.004, dec).connect(out); o.start(t); o.stop(t + dec + 0.05);
}
function burst(oc, out, t, v, dur, type, freq, q = 0.7) {
  const n = oc.createBufferSource(); n.buffer = noise(oc, dur + 0.05); const f = oc.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  n.connect(f); env(oc, f, t, v, 0.003, dur).connect(out); n.start(t); n.stop(t + dur + 0.05);
}
function whoosh(oc, out, t, v, dur = 0.32) {
  const n = oc.createBufferSource(); n.buffer = noise(oc, dur + 0.05); const f = oc.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.6); f.frequency.exponentialRampToValueAtTime(900, t + dur);
  n.connect(f); const g = oc.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.55); g.gain.linearRampToValueAtTime(0, t + dur); f.connect(g); g.connect(out); n.start(t); n.stop(t + dur + 0.05);
}
export const SFX = {
  key_click:(oc,out,t)=>{
    burst(oc,out,t,.28,.028,'bandpass',3700,4);
    thump(oc,out,t,.24,1780,1290,.095);
    burst(oc,out,t+.058,.2,.032,'bandpass',2200,3);
  },
  punch: (oc, out, t) => { thump(oc, out, t, 0.9, 160, 55, 0.18); burst(oc, out, t, 0.25, 0.06, 'highpass', 2500); },
  shake: (oc, out, t) => { thump(oc, out, t, 1.0, 90, 32, 0.55); burst(oc, out, t, 0.6, 0.5, 'lowpass', 420); },
  stamp: (oc, out, t) => { thump(oc, out, t, 1.0, 120, 40, 0.14); burst(oc, out, t, 0.55, 0.05, 'bandpass', 1800, 2); },
  whoosh: (oc, out, t) => whoosh(oc, out, t, 0.35),
  // sound v2 (napoleon_1812 on): flash = a quick "whoosh", tick = a money-counter rattle
  flash: (oc, out, t) => whoosh(oc, out, t, 0.45, 0.22),
  tick: (oc, out, t) => { for (let k = 0; k < 6; k++) burst(oc, out, t + k * 0.055, 0.5, 0.018, 'bandpass', 3200 + (k % 2) * 900, 6); },
};
const OLD_SFX = ['key_click', 'punch', 'shake', 'stamp', 'whoosh'];

// render each SFX once into a short buffer, then mix by plain sample math (a 15-minute Web Audio graph with
// hundreds of nodes renders slowly; arrays are fast)
const SFX_CACHE = {};
async function sfxSample(type, sr) {
  const k = type + sr; if (SFX_CACHE[k]) return SFX_CACHE[k];
  const oc = new OfflineAudioContext(1, Math.round(sr * 0.8), sr); SFX[type](oc, oc.destination, 0.01);
  return (SFX_CACHE[k] = (await oc.startRendering()).getChannelData(0));
}

// voice: AudioBuffer (mono); events: [{ t, type }] in seconds; cuts: [seconds] where a chapter starts;
// music: AudioBuffer | null; speech: [[start, end]] seconds where the voice is talking
// v2 extras: beds = [{ buf, t, end }] per-line sound effects (params.sfx), played from t, 60 % ducked to 30 % under the voice,
// 0.5 s fade out at end; musics = [{ buf, t, end }] chapter music, looped in its window, 1.5 s crossfades
export async function finalMix(voice, { events = [], cuts = [], speech = [], music = null, sfx = true, musicDb = -12, v2 = false, beds = [], musics = [] } = {}) {
  const sr = voice.sampleRate, len = voice.length, v = voice.getChannelData(0);
  const out = new AudioBuffer({ length: len, numberOfChannels: 1, sampleRate: sr }), x = out.getChannelData(0);
  // 1. voice through a compressor (threshold -24 dB, ratio 4, attack 5 ms, release 120 ms)
  const at = Math.exp(-1 / (0.005 * sr)), rl = Math.exp(-1 / (0.12 * sr)), thr = Math.pow(10, -24 / 20);
  let e = 0; for (let i = 0; i < len; i++) { const a = Math.abs(v[i]); e = a > e ? a + (e - a) * at : a + (e - a) * rl;
    x[i] = v[i] * (e > thr ? Math.pow(e / thr, 1 / 4 - 1) : 1); }
  const vl = loudness(x, sr);
  // 2. SFX about 6 dB under the voice
  if (sfx) {
    const hits = events.filter(h => SFX[h.type] && (v2 || OLD_SFX.includes(h.type))).concat(cuts.map(t => ({ t: Math.max(0, t - 0.18), type: 'whoosh' })));
    const g = Math.pow(10, (vl - (v2 ? 11 : 6) - (-12)) / 20) * 0.5;     // samples peak near -6 dBFS (~ -12 LUFS-ish); v2: quieter (about 30 %), never over the voice
    for (const h of hits) { const smp = await sfxSample(h.type, sr), o = Math.round(h.t * sr);
      for (let j = 0; j < smp.length && o + j < len; j++) if (o + j >= 0) x[o + j] += smp[j] * g; }
  }
  // talking mask (10 ms cells) for the ducking below
  const talk = new Uint8Array(Math.ceil(len / sr * 100) + 1);
  for (const [a, b] of speech) for (let c = Math.max(0, Math.floor((a - 0.15) * 100)); c < Math.min(talk.length, Math.ceil((b + 0.1) * 100)); c++) talk[c] = 1;
  const duckMix = (src, srcSr, t0, t1, loud, quiet, fadeIn, fadeOut, loop) => {   // add src (looped or once) from t0 to t1, gain loud / quiet while talking
    const m = src.getChannelData(0), mn = m.length, step = srcSr / sr, a = Math.max(0, Math.round(t0 * sr)), b = Math.min(len, Math.round(t1 * sr));
    const kd = 1 - Math.exp(-1 / (0.05 * sr)), ku = 1 - Math.exp(-1 / (0.25 * sr)); let gn = loud;
    for (let i = a; i < b; i++) { const k = Math.floor((i - a) * step); if (!loop && k >= mn) break;
      const want = talk[Math.floor(i / sr * 100)] ? quiet : loud; gn += (want - gn) * (want < gn ? kd : ku);
      const fi = fadeIn > 0 ? Math.min(1, (i - a) / (fadeIn * sr)) : 1, fo = fadeOut > 0 ? Math.min(1, (b - i) / (fadeOut * sr)) : 1;
      x[i] += m[k % mn] * gn * fi * fo; } };
  // 2b. per-line sound effects (warcry, charge...): 60 % of the voice level, 30 % while the voice talks, 0.5 s fade out at the next line
  for (const bd of beds) { if (!bd.buf) continue; const bl = loudness(bd.buf.getChannelData(0), bd.buf.sampleRate), k = Math.pow(10, (vl - bl) / 20);
    duckMix(bd.buf, bd.buf.sampleRate, bd.t, bd.end, k * 0.6, k * 0.3, 0.02, 0.5, false); }
  // 3b. chapter music (chapters[].music): looped in each chapter, 12-15 % (about -17 dB under the voice), ducked while talking, 1.5 s crossfades
  for (const mu of musics) { if (!mu.buf) continue; const ml = loudness(mu.buf.getChannelData(0), mu.buf.sampleRate), k = Math.pow(10, (vl - ml) / 20);
    duckMix(mu.buf, mu.buf.sampleRate, Math.max(0, mu.t - 0.75), mu.end + 0.75, k * 0.15, k * 0.1, 1.5, 1.5, true); }
  if (musics.some(m => m.buf)) music = null;   // chapter music replaces the single music bed
  // 3. music bed, looped, ducked under speech (-musicDb vs voice while talking, +4 dB in gaps), fades out at the end
  if (music) {
    const m = music.getChannelData(0), mn = m.length, ml = loudness(m, music.sampleRate), base = Math.pow(10, (vl + musicDb - ml) / 20), gap = base * Math.pow(10, 4 / 20);
    const step = Math.max(1, music.sampleRate / sr), talk = new Uint8Array(Math.ceil(len / sr * 100));
    for (const [a, b] of speech) for (let c = Math.max(0, Math.floor((a - 0.15) * 100)); c < Math.min(talk.length, Math.ceil((b + 0.1) * 100)); c++) talk[c] = 1;
    const kd = 1 - Math.exp(-1 / (0.05 * sr)), ku = 1 - Math.exp(-1 / (0.25 * sr)), fade = len - Math.round(2.5 * sr); let gn = gap;
    for (let i = 0; i < len; i++) { const want = talk[Math.floor(i / sr * 100)] ? base : gap; gn += (want - gn) * (want < gn ? kd : ku);
      const f = i > fade ? Math.max(0, 1 - (i - fade) / (2.5 * sr)) : 1; x[i] += m[Math.floor(i * step) % mn] * gn * f; }
  }
  // 4. gain to -14 LUFS, then a look-ahead peak limiter at -1.5 dBFS (twice: the limiter costs a few tenths of a dB)
  for (let pass = 0; pass < 2; pass++) { const l = loudness(x, sr); if (pass && Math.abs(l - TARGET_LUFS) < 0.2) break; limit(x, sr, Math.pow(10, (TARGET_LUFS - l) / 20)); }
  return out;
}

function limit(x, sr, gain) {
  // A monotone queue needs at most look+1 peaks. Read future samples
  // before writing the limited output back into the same array.
  const rel=Math.exp(-1/(.08*sr)), look=Math.round(.003*sr);
  const cap=look+2, indices=new Int32Array(cap), peaks=new Float32Array(cap);
  let h=0,t=0,next=0,env2=1;
  for(let i=0;i<x.length;i++){
    while(h!==t && indices[h]<i)h=(h+1)%cap;
    while(next<x.length && next<=i+look){
      const peak=Math.fround(Math.abs(x[next]*gain));
      while(t!==h && peaks[(t+cap-1)%cap]<=peak)t=(t+cap-1)%cap;
      indices[t]=next++;peaks[t]=peak;t=(t+1)%cap;
    }
    const need=peaks[h]>CEIL?CEIL/peaks[h]:1;
    env2=need<env2?need:need+(env2-need)*rel;
    x[i]=Math.max(-CEIL,Math.min(CEIL,x[i]*gain*env2));
  }
}
