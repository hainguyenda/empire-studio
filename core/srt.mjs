// SRT subtitles from a baked timeline (core/bake.mjs): English cues follow the per-word timing,
// Vietnamese cues spread text_vi over the same spoken span of each beat.
const MAX = 84, LINE = 42;

const ts = s => { const ms = Math.max(0, Math.round(s * 1000)), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };

// break a cue into at most two balanced lines
function wrap(text) {
  if (text.length <= LINE) return text;
  const ws = text.split(' '); let best = text, score = 1e9;
  for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), s = Math.max(a.length, b.length);
    if (s < score) { score = s; best = a + '\n' + b; } }
  return best;
}

// split a word list into evenly sized chunks of <= MAX chars, preferring to break after punctuation
function chunkWords(words) {
  const total = words.map(w => w.w).join(' ').length, n = Math.ceil(total / MAX), target = total / n, out = []; let cur = [], len = 0;
  words.forEach((w, i) => {
    cur.push(w); len += w.w.length + 1;
    const left = words.length - 1 - i, k = out.length + 1;
    if (!left || k >= n) return;
    const punct = /[.!?;:,]$/.test(w.w), nextLen = len + words[i + 1].w.length + 1;
    if ((punct && len >= target * 0.6) || nextLen > target * 1.15 || nextLen > MAX) { out.push(cur); cur = []; len = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
}

function chunkText(text) {
  const ws = text.split(/\s+/).filter(Boolean).map(w => ({ w }));
  return chunkWords(ws).map(c => c.map(x => x.w).join(' '));
}

export function buildSrt(tl, lang = 'en') {
  const fps = tl.fps, cues = [];
  tl.beats.forEach((b, bi) => {
    const ws = (b.words || []).filter(w => w.f1 > w.f0 || w.f0 >= 0);
    if (!ws.length) return;
    const end = (bi + 1 < tl.beats.length ? tl.beats[bi + 1].f0 : tl.frames) / fps;
    const s0 = ws[0].f0 / fps, s1 = Math.min(end, ws[ws.length - 1].f1 / fps + 0.4);
    if (lang === 'en') {
      chunkWords(ws).forEach(c => cues.push({ a: c[0].f0 / fps, b: c[c.length - 1].f1 / fps, text: c.map(x => x.w).join(' ') }));
    } else {
      const vi = (b.text_vi || '').trim(); if (!vi) return;
      const parts = chunkText(vi), total = parts.reduce((n, p) => n + p.length, 0); let t = s0;
      parts.forEach(p => { const d = (s1 - s0) * p.length / total; cues.push({ a: t, b: t + d, text: p }); t += d; });
    }
  });
  // hold each cue until the next one (max +0.6 s), never overlapping
  const duration=tl.frames/fps;
  cues.forEach((c, i) => {
    const nextStart=cues[i+1]?.a??duration, boundary=Math.min(nextStart,duration);
    const available=boundary-c.a;
    c.b=Math.min(Math.max(c.b+.6,c.a+1),boundary-(available>.06?.04:0));
    if(c.b<=c.a&&available>0)c.b=boundary;
  });
  return cues.filter(c=>c.b-c.a>=.001).map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${wrap(c.text)}\n`).join('\n');
}
