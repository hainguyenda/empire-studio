// Expressive delivery for the free Edge voices. The free Edge service only takes Edge's own SSML (one <prosody> per
// request), so a line is cut into phrases; each phrase is read with its own rate / pitch / volume and the app joins
// them with short pauses. Pure: used by api/tts.js (server) and app.mjs (cache key, pauses).

// tone of a line (beat.tone): offsets added to every phrase. rate/vol in %, pitch in Hz.
export const TONES = {
  shout:     { vi:'Hét gọi', rate:0, pitch:8, vol:18, gap:0.65 },
  command:   { vi:'Ra lệnh', rate:-4, pitch:-5, vol:16, gap:0.72 },
  furious:   { vi:'Giận dữ', rate:5, pitch:-8, vol:17, gap:0.85 },
  terrified: { vi:'Hoảng sợ', rate:11, pitch:14, vol:6, gap:1.45 },
  sad:       { vi:'Buồn', rate:-18, pitch:-9, vol:-13, gap:1.7 },
  exhausted: { vi:'Kiệt sức', rate:-15, pitch:-6, vol:-16, gap:2 },
  suspicious:{ vi:'Nghi ngờ', rate:-9, pitch:-3, vol:-5, gap:1.5 },
  laughing:  { vi:'Vui cười', rate:7, pitch:9, vol:4, gap:1.12 },
  shocked:   { vi:'Sững sờ', rate:-13, pitch:8, vol:6, gap:1.9 },
  auto:      { vi: 'Tự động',         rate: 0,   pitch: 0,   vol: 0,   gap: 1 },
  excited:   { vi: 'Hào hứng',        rate: 8,   pitch: 6,   vol: 10,  gap: 0.8 },
  deadpan:   { vi: 'Tỉnh bơ',         rate: -6,  pitch: -7,  vol: 0,   gap: 1.3 },
  sarcastic: { vi: 'Mỉa mai',         rate: -8,  pitch: 3,   vol: 0,   gap: 1.4 },
  dramatic:  { vi: 'Kịch tính',       rate: -12, pitch: -5,  vol: 12,  gap: 1.6 },
  panic:     { vi: 'Hoảng loạn',      rate: 16,  pitch: 10,  vol: 10,  gap: 0.6 },
  whisper:   { vi: 'Thì thầm',        rate: -8,  pitch: -4,  vol: -30, gap: 1.2 },
  proud:     { vi: 'Tự hào',          rate: -2,  pitch: 4,   vol: 12,  gap: 1.1 },
};

const words = s => s.split(/\s+/).filter(Boolean).length;

// text -> [{ text, rate, pitch, vol, gap }]  (gap = seconds of silence after the phrase)
export function plan(text, tone = 'auto') {
  const T = TONES[tone] || TONES.auto;
  // 1) sentences, 2) cut at dashes / colons / ellipses, and at commas inside long sentences
  const parts = [];
  for (const sent of String(text).trim().split(/(?<=[.!?…])\s+(?=\S)/)) {
    let bits = sent.split(/(?<=\s[—–-]{1,2}|[—–]|:|\.\.\.|…)\s*/).map(s => s.trim()).filter(Boolean);
    // long sentences also turn at commas (both sides 4+ words), so a single long line still rises and falls
    bits = bits.flatMap(b => { if (words(b) < 9) return [b]; const c = b.split(/(?<=,)\s+/), out = [];
      for (const x of c) { const l = out[out.length - 1]; if (l && (words(l) < 4 || words(x) < 4)) out[out.length - 1] = l + ' ' + x; else out.push(x); } return out; });
    bits.forEach((b, i) => parts.push({ text: b, endOfSentence: i === bits.length - 1, comma: /,$/.test(b) }));
  }
  // merge tiny phrases (< 3 words) into the next one so the voice does not sound chopped
  const P = [];
  for (const p of parts) { const last = P[P.length - 1]; if (last && words(last.text) < 3 && !/[.!?]$/.test(last.text)) { last.text += ' ' + p.text; last.endOfSentence = p.endOfSentence; } else P.push({ ...p }); }
  const n = P.length;
  return P.map((p, i) => {
    let rate = 0, pitch = 0, vol = 0, gap = p.endOfSentence ? 0.22 : /\.\.\.|…$/.test(p.text) ? 0.45 : p.comma ? 0.1 : 0.18;
    const q = /\?["')]*$/.test(p.text), ex = /!["')]*$/.test(p.text);
    if (n > 1 && i === 0) { rate += 3; pitch += 2; }                    // a lively opening
    if (q) { pitch += 7; rate += 2; }                                    // questions go up
    if (ex) { rate += 6; pitch += 5; vol += 10; }                        // exclamations punch
    if (n > 1 && i === n - 1 && !q && !ex) { rate -= 9; pitch -= 6; }    // the punchline: slower, lower, deadpan
    if (n === 1 && !q && !ex) { const h = [...p.text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 3; rate += [4, -3, 1][h]; pitch += [3, -3, 5][h]; }  // one-phrase lines: vary so lines do not all sound alike
    if (n > 1 && i === n - 2) gap += 0.12;                               // beat of silence before the punchline
    if (/\b[A-Z]{4,}\b/.test(p.text)) { vol += 8; rate -= 3; }           // SHOUTED words
    return { text: p.text, rate: rate + T.rate, pitch: pitch + T.pitch, vol: vol + T.vol, gap: i === n - 1 ? 0 : +(gap * T.gap).toFixed(2) };
  });
}

export const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const sign = v => (v >= 0 ? '+' : '') + Math.round(v);
// prosody strings for one phrase; speed = the app's speed slider (0.8-1.2)
export function prosodyOf(ph, speed = 1) {
  return { rate: sign((speed - 1) * 100 + ph.rate) + '%', pitch: sign(ph.pitch) + 'Hz', volume: sign(ph.vol) + '%' };
}
// cache key: a saved voice is reused only if text, tone and delivery mode are the same
export const voiceSig = (b, expressive) => (b.speaker && b.speaker !== 'narrator' ? 'sp:' + b.speaker + '|' : '') + (expressive ? 'x2|' + (b.tone || 'auto') + '|' : '') + b.text;
