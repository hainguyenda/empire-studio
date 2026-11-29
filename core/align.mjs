// Word timings for a voice file without timestamps (Kokoro / Piper / own recording).
// Finds pauses, picks one pause per sentence end by dynamic programming against expected sentence lengths
// (measured in speech time), then spreads words inside each sentence by length. Pure: input is mono samples.
import { splitWords } from './bake.mjs';

export function findPauses(x, sr, win = 0.02, minGap = 0.18) {
  const n = Math.round(sr * win), m = Math.floor(x.length / n), db = new Float32Array(m);
  for (let i = 0; i < m; i++) { let s = 0; for (let k = i * n; k < (i + 1) * n; k++) s += x[k] * x[k]; db[i] = 10 * Math.log10(s / n + 1e-12); }
  const sorted = Float32Array.from(db).sort(), pct = p => sorted[Math.min(m - 1, Math.floor(p * m))];
  const thr = Math.max(pct(.95) - 32, pct(.10) + 6), gaps = []; let first = -1, last = -1;
  for (let i = 0; i < m;) {
    if (db[i] < thr) { let j = i; while (j < m && db[j] < thr) j++; if ((j - i) * win >= minGap) gaps.push([i * win, j * win]); i = j; }
    else { if (first < 0) first = i; last = i; i++; }
  }
  const s0 = first * win, s1 = (last + 1) * win;
  return { gaps: gaps.filter(([a, b]) => a > s0 && b < s1), s0, s1 };
}

export function align(x, sr, beats) {
  const { gaps, s0, s1 } = findPauses(x, sr);
  let sents = [];
  beats.forEach((b, i) => { for (const s of b.text.match(/[^.?!]+[.?!]*/g) || [b.text]) if (s.trim()) sents.push([i, splitWords(s)]); });
  if (gaps.length < sents.length - 1) sents = beats.map((b, i) => [i, splitWords(b.text)]);
  const need = sents.length - 1;
  if (gaps.length < need) throw new Error(`Chỉ tìm thấy ${gaps.length} khoảng lặng cho ${beats.length} câu. Hãy tăng "nghỉ giữa câu" trong trang giọng đọc rồi tải lại.`);
  const weight = sents.map(([, ws]) => ws.reduce((a, w) => a + w.length + 2, 0)), W = weight.reduce((a, b) => a + b, 0);
  const speechT = t => t - s0 - gaps.reduce((a, [g0, g1]) => a + (g0 < t ? Math.min(g1, t) - g0 : 0), 0);
  const total = speechT(s1); let acc = 0; const exp = weight.slice(0, -1).map(w => (acc += w) / W * total);
  const mids = gaps.map(([a]) => speechT(a)), lens = gaps.map(([a, b]) => b - a), G = gaps.length;
  const D = Array.from({ length: need + 1 }, () => new Float64Array(G + 1).fill(Infinity)), back = Array.from({ length: need + 1 }, () => new Int32Array(G + 1));
  D[0].fill(0);
  for (let k = 1; k <= need; k++) { let best = Infinity, arg = -1;
    for (let g = k - 1; g < G; g++) { if (D[k - 1][g] < best) { best = D[k - 1][g]; arg = g; } D[k][g + 1] = best + (mids[g] - exp[k - 1]) ** 2 - 2 * lens[g]; back[k][g + 1] = arg; } }
  let g = 1; for (let j = 2; j <= G; j++) if (D[need][j] < D[need][g]) g = j;
  const picks = []; for (let k = need; k > 0; k--) { picks.push(g - 1); g = back[k][g]; } picks.reverse();
  const sb = [s0, ...picks.flatMap(p => gaps[p]), s1], out = [];
  sents.forEach(([, ws], k) => { const a = sb[2 * k], b = sb[2 * k + 1], wt = ws.map(w => w.length + 2 + (/[,:;]$/.test(w) ? 2 : 0)), sw = wt.reduce((p, q) => p + q, 0); let t = a;
    ws.forEach((w, i) => { const d = (b - a) * wt[i] / sw; out.push({ word: w, start: +t.toFixed(3), end: +(t + d * .9).toFixed(3) }); t += d; }); });
  return { words: out, speech: s1 - s0, pauses: gaps.length, sentences: sents.length };
}
