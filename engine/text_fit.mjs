// Text fitting shared by every scene (all packs keep their own drawBubble / drawStamp / drawHead copies; each copy calls these
// globals first). Text that already fits draws exactly as before; only text that would spill out gets wrapped / shrunk / moved.
//  - EMPIRE_BUBBLE: a speech bubble whose one line would not fit wraps (max 3 lines, the bubble grows), then shrinks the font
//    (not below 60%), and squeezes as a last resort. Never wider than maxW, never off screen.
//  - EMPIRE_STAMP_FIX: a stamp wider than the screen shrinks; a stamp that would cover a main character's face / hat
//    (EMPIRE_HEADS, filled by EMPIRE_HEAD_LOG while the frame is drawn) or spill off screen moves to the nearest free spot up top.
//  - EMPIRE_FIT_TEXT: write a label inside a box (sign, plaque, flag, banner): shrinks to fit with a margin, wraps word by word,
//    or stacks letters for a tall narrow box.
const W = 1920, H = 1080, SUB_TOP = 940;
const FAM = '"DejaVu Sans", Arial, sans-serif';

function toScreen(m, x, y) { return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
function toLocal(m, X, Y) { const det = m.a * m.d - m.b * m.c || 1, dx = X - m.e, dy = Y - m.f; return [(m.d * dx - m.c * dy) / det, (-m.b * dx + m.a * dy) / det]; }
function overlap(a, b) { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > 0 && h > 0 ? w * h : 0; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

export function wrapLines(ctx, text, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (!cur || ctx.measureText(t).width <= maxW) cur = t; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur); return out.length ? out : [''];
}

// heads of the characters drawn in this frame (screen boxes incl. hat); only big (main) characters count
export function headLog(ctx, x, y, R) {
  const L = globalThis.EMPIRE_HEADS; if (!L || !globalThis.__EMPIRE_IN_SCENE || !ctx.getTransform) return;
  const m = ctx.getTransform(), s = Math.hypot(m.a, m.b), r = R * s; if (r < 40) return;
  const [cx, cy] = toScreen(m, x, y); L.push({ x: cx - r * 1.35, y: cy - r * 2.3, w: r * 2.7, h: r * 3.3 });
}

// st: { font, pad, min, h }  -> null (draw as is) or { x, y, k } (new local position, extra scale)
export function stampFix(ctx, text, x, y, st) {
  if (!ctx.getTransform || !text) return null;
  ctx.save(); ctx.font = `900 ${st.font}px ${FAM}`; const bw = Math.max(st.min || 300, ctx.measureText(String(text)).width + (st.pad || 70)); ctx.restore();
  const m = ctx.getTransform(), s = Math.hypot(m.a, m.b) || 1, bh = (st.h || 84) + 12;
  const SX = (globalThis.__EMPIRE_IN_SCENE && globalThis.EMPIRE_SAFE_X) || [14, W - 14];   // a Short shows only a slice of the frame: keep stamps inside it
  let k = 1; if (bw * s > SX[1] - SX[0] - 40) k = (SX[1] - SX[0] - 40) / (bw * s);
  const w = bw * s * k, h = bh * s * k, heads = (globalThis.__EMPIRE_IN_SCENE && globalThis.EMPIRE_HEADS) || [];
  const box = (cx, cy) => ({ x: cx - w / 2, y: cy - h / 2, w, h });
  const bad = (cx, cy) => { const b = box(cx, cy); let o = 0; for (const hd of heads) o += overlap(b, hd); return o; };
  const inside = (cx, cy) => cx - w / 2 >= SX[0] && cx + w / 2 <= SX[1] && cy - h / 2 >= 8 && cy + h / 2 <= SUB_TOP;
  const [X, Y] = toScreen(m, x, y);
  if (k === 1 && inside(X, Y) && !bad(X, Y)) return null;
  const cl = (v, a, b) => Math.min(b, Math.max(a, v)), CX = cl(X, SX[0] + w / 2, SX[1] - w / 2), CY = cl(Y, h / 2 + 8, SUB_TOP - h / 2), L0 = SX[0] + 26, R0 = SX[1] - 26, MX = (SX[0] + SX[1]) / 2;
  const cands = [[CX, CY], [L0 + w / 2, h / 2 + 40], [R0 - w / 2, h / 2 + 40], [MX, h / 2 + 40], [CX, h / 2 + 40],
    [L0 + w / 2, h / 2 + 170], [R0 - w / 2, h / 2 + 170], [CX, CY - 160], [CX, CY + 160]].filter(([a, b]) => inside(a, b));
  cands.sort((p, q) => (bad(...p) - bad(...q)) || (Math.hypot(p[0] - X, p[1] - Y) - Math.hypot(q[0] - X, q[1] - Y)));
  const best = cands[0] || [CX, CY];
  if (k === 1 && Math.abs(best[0] - X) < 1 && Math.abs(best[1] - Y) < 1) return null;
  const [lx, ly] = toLocal(m, best[0], best[1]); return { x: lx, y: ly, k };
}

// st: { font, pad, min, bh, r, lw, ink }; returns false when the one-line bubble fits (caller draws it as before)
export function bubble(ctx, x, y, text, pop, tail, maxW, st) {
  text = String(text); if (globalThis.EMPIRE_TEXT_SWAP) text = String(globalThis.EMPIRE_TEXT_SWAP(text)); const F = st.font, fam = st.family || FAM;
  ctx.save(); ctx.font = `900 ${F}px ${fam}`; const w0 = ctx.measureText(text).width; ctx.restore();
  if (w0 + st.pad <= maxW || pop <= 0.01) return false;
  if (st.shrink && (maxW - st.pad - 4) / w0 >= 0.88) return false;   // the copy's own slight shrink still reads fine: keep the old look
  const inner = maxW - st.pad; let size = F, lines;
  ctx.save();
  for (; size >= Math.ceil(F * 0.6); size--) { ctx.font = `900 ${size}px ${fam}`; lines = wrapLines(ctx, text, inner); if (lines.length <= 3 && lines.every(l => ctx.measureText(l).width <= inner)) break; }
  if (size < Math.ceil(F * 0.6)) { size = Math.ceil(F * 0.6); ctx.font = `900 ${size}px ${fam}`; lines = wrapLines(ctx, text, inner); if (lines.length > 3) lines = [lines[0], lines[1], lines.slice(2).join(' ')]; }
  const lineH = size * 1.2, longest = Math.max(...lines.map(l => Math.min(inner, ctx.measureText(l).width)));
  const bw = Math.min(maxW, Math.max(st.min || 210, longest + st.pad)), bh0 = st.bh || 76, bh = Math.max(bh0, lines.length * lineH + (bh0 - F) + 4);
  const top = tail === 'down' ? bh0 / 2 - bh : tail === 'up' ? -bh0 / 2 : -bh / 2;   // a taller bubble grows upward, the tail tip stays put
  // keep the whole bubble on screen (tail stays where it points)
  let dx = 0; if (ctx.getTransform) { const m = ctx.getTransform(), s = Math.hypot(m.a, m.b) * pop, [X] = toScreen(m, x, y);
    const L = X - (bw / 2) * s, R = X + (bw / 2) * s; if (L < 10) dx = (10 - L) / s; else if (R > W - 10) dx = (W - 10 - R) / s;
    dx = Math.max(-bw / 2 + 30, Math.min(bw / 2 - 30, dx)); }
  ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = st.ink || '#2a1a1f'; ctx.lineWidth = st.lw || 6; ctx.lineJoin = 'round';
  rr(ctx, dx - bw / 2, top, bw, bh, st.r || 22); ctx.fill(); ctx.stroke();
  const by = top + bh;
  ctx.beginPath();
  if (tail === 'down') { ctx.moveTo(-16, by - 2); ctx.lineTo(0, by + 26); ctx.lineTo(16, by - 2); }
  else if (tail === 'left') { ctx.moveTo(dx - bw / 2 + 2, -12); ctx.lineTo(dx - bw / 2 - 26, 6); ctx.lineTo(dx - bw / 2 + 2, 18); }
  else if (tail === 'right') { ctx.moveTo(dx + bw / 2 - 2, -12); ctx.lineTo(dx + bw / 2 + 26, 6); ctx.lineTo(dx + bw / 2 - 2, 18); }
  else if (tail === 'up') { ctx.moveTo(-14, top + 2); ctx.lineTo(0, top - 24); ctx.lineTo(14, top + 2); }
  if (tail === 'down' || tail === 'left' || tail === 'right' || tail === 'up') { ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff';
    if (tail === 'down') ctx.fillRect(-13, by - 8, 26, 10); else if (tail === 'up') ctx.fillRect(-12, top - 1, 24, 9); else if (tail === 'left') ctx.fillRect(dx - bw / 2 - 2, -9, 10, 24); else ctx.fillRect(dx + bw / 2 - 8, -9, 10, 24); }
  ctx.fillStyle = st.ink || '#2a1a1f'; ctx.font = `900 ${size}px ${fam}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cy = top + bh / 2 - ((lines.length - 1) * lineH) / 2 + 2;
  lines.forEach((l, i) => ctx.fillText(l, dx, cy + i * lineH, inner));
  ctx.restore(); return true;
}

// write text inside a box centred on (cx, cy): one line shrunk to fit (down to minSize), else wrapped, else squeezed.
// A box much taller than wide stacks the words (or the letters of a single word) vertically.
export function fitText(ctx, text, cx, cy, boxW, boxH, o = {}) {
  text = String(text ?? ''); if (globalThis.EMPIRE_TEXT_SWAP) text = String(globalThis.EMPIRE_TEXT_SWAP(text)); if (!text) return;
  const weight = o.weight || 900, fam = o.family || FAM, base = o.size || 40, min = o.minSize || Math.max(10, Math.round(base * 0.45)), pad = o.pad ?? Math.max(6, boxW * 0.08);
  const iw = Math.max(4, boxW - pad * 2), ih = Math.max(4, boxH - Math.min(pad, boxH * 0.1) * 2);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const draw = (lines, size) => { ctx.font = `${weight} ${size}px ${fam}`; const lh = size * 1.12, y0 = cy - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => { if (o.stroke) { ctx.lineWidth = o.strokeWidth || Math.max(2, size * 0.14); ctx.strokeStyle = o.stroke; ctx.strokeText(l, cx, y0 + i * lh, iw); } ctx.fillText(l, cx, y0 + i * lh, iw); }); };
  if (o.color) ctx.fillStyle = o.color;
  if (boxH > boxW * 1.6) {   // tall narrow box (hanging banner): words stacked, or the letters stacked one under another, whichever reads bigger
    const words = text.split(/\s+/).filter(Boolean), letters = [...text.trim()].map(c => (c === ' ' ? '' : c));
    const sizeFor = lines => { for (let s = base; s >= 6; s--) { ctx.font = `${weight} ${s}px ${fam}`; if (lines.every(l => ctx.measureText(l).width <= iw) && lines.length * s * 1.12 <= ih) return s; } return 6; };
    const sw = words.length > 1 ? sizeFor(words) : 0, sl = sizeFor(letters);
    if (sw >= sl) draw(words, sw); else draw(letters, sl);
    ctx.restore(); return;
  }
  for (let s = base; s >= min; s--) {   // biggest size that fits, on one line or wrapped
    ctx.font = `${weight} ${s}px ${fam}`;
    if (ctx.measureText(text).width <= iw && s * 1.1 <= ih) { draw([text], s); ctx.restore(); return; }
    const L = wrapLines(ctx, text, iw); if (L.length > 1 && L.length * s * 1.12 <= ih && L.every(l => ctx.measureText(l).width <= iw)) { draw(L, s); ctx.restore(); return; } }
  ctx.font = `${weight} ${min}px ${fam}`; const L = wrapLines(ctx, text, iw); const s = Math.max(6, Math.min(min, ih / (L.length * 1.12))); draw(L, s); ctx.restore();
}

// fillText / strokeText with a maxWidth that would squash the letters more than 8%: draw with a smaller font instead (same shape, no squeeze)
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.fillText.__fits) {
  const CP = CanvasRenderingContext2D.prototype;
  for (const name of ['fillText', 'strokeText']) {
    const orig = CP[name];
    const fn = function (s, x, y, mw) {
      if (mw !== undefined && mw > 0 && isFinite(mw)) { const w = this.measureText(s).width;
        if (w > mw * 1.08) { const f = this.font, m = f.match(/(\d+(?:\.\d+)?)px/);
          if (m) { this.font = f.replace(m[0], Math.max(4, parseFloat(m[1]) * mw / w).toFixed(2) + 'px'); try { return orig.call(this, s, x, y, mw); } finally { this.font = f; } } } }
      return mw === undefined ? orig.call(this, s, x, y) : orig.call(this, s, x, y, mw);
    };
    fn.__fits = true; CP[name] = fn;
  }
}

// params.texts swaps a scene's built-in text for the user's; a replacement wider than the text it replaces is drawn (and measured)
// with a smaller font so it takes the original's width (never below half size): it fits wherever the original fitted
export function installSwap(ctx, sw, f, st, mt) {
  const fit = (self, s) => { const r = sw(s); if (r === s) return [r, null, null];
    const wo = mt.call(self, s).width, wr = mt.call(self, r).width;
    if (wo > 0 && wr > wo * 1.05) { const old = self.font, m = old.match(/(\d+(?:\.\d+)?)px/); if (m) return [r, old, old.replace(m[0], (parseFloat(m[1]) * Math.max(0.5, wo / wr)).toFixed(2) + 'px')]; }
    return [r, null, null]; };
  const via = g => function (s, ...a) { const [r, old, nf] = fit(this, s); if (!old) return g.call(this, r, ...a); this.font = nf; try { return g.call(this, r, ...a); } finally { this.font = old; } };
  ctx.fillText = via(f); ctx.strokeText = via(st); ctx.measureText = via(mt);
}

globalThis.EMPIRE_SWAP_INSTALL = installSwap;
globalThis.EMPIRE_HEAD_LOG = headLog;
globalThis.EMPIRE_STAMP_FIX = stampFix;
globalThis.EMPIRE_BUBBLE = bubble;
globalThis.EMPIRE_FIT_TEXT = fitText;
