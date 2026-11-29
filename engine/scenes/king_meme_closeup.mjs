// king_meme_closeup: head and shoulders huge, a burst background, meme fx and a punchline stamp.
import { W, H, INK, ease, easeOut, backOut, clamp, drawChar, since, stamp, rnd, vignette } from '../draw.mjs';

const BG = {
  panic: ['#ff6b35', '#c1121f', '#ffd166'],
  dark:  ['#2b1d3a', '#120c1c', '#6b4f8a'],
  glory: ['#ffd166', '#e09f3e', '#fff3c4'],
};
function burst(ctx, f, [a, b, c]) {
  const g = ctx.createRadialGradient(W / 2, H * .45, 50, W / 2, H * .45, W * .7); g.addColorStop(0, c); g.addColorStop(.35, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H * .45); ctx.rotate(f / 240); ctx.fillStyle = 'rgba(255,255,255,.09)';
  for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI * 2 / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -110); ctx.lineTo(1400, 110); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function sweat(ctx, f, x, y) {
  for (let i = 0; i < 3; i++) { const t = ((f + i * 17) % 40) / 40, px = x + (i - 1) * 120 + rnd(i) * 40, py = y + t * 260;
    ctx.save(); ctx.globalAlpha = 1 - t; ctx.fillStyle = '#7fd1ff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(px, py - 34); ctx.quadraticCurveTo(px + 22, py, px, py + 16); ctx.quadraticCurveTo(px - 22, py, px, py - 34); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
function sparkles(ctx, f) {
  for (let i = 0; i < 9; i++) { const ph = (f / 18 + rnd(i) * 6) % 1, x = 300 + rnd(i * 3) * 1320, y = 120 + rnd(i * 5) * 600, r = 26 * Math.sin(Math.PI * ph);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ph); ctx.fillStyle = '#fff6c2'; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * .3 : r; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
}

export default function king_meme_closeup(ctx, S) {
  const p = S.beat.params || {}, c = (S.beat.characters || [])[0];
  burst(ctx, S.f, BG[p.bg] || BG.panic);
  // snap zoom in: 0.85 -> 1, then a slow creep
  const z = (0.86 + 0.14 * backOut(S.d / 9)) * (1 + 0.04 * ease(S.u));
  if (c) { const h = 1900 * z, faceY = 450; drawChar(ctx, S.img(c), W / 2, faceY + (1440 - 600) * h / 1180, h, { shadow: false }); }   // card face centre ~ y 600
  if (p.fx === 'sweat') sweat(ctx, S.f, W / 2 - 40, 140);
  if (p.fx === 'stars') sparkles(ctx, S.f);
  if (p.bg === 'dark') vignette(ctx, .7);
  const d = since(S, 'stamp');
  if (p.pop_text && d < Infinity) stamp(ctx, p.pop_text, W / 2, 830, d, { color: p.bg === 'glory' ? '#9b2226' : '#d62839', size: 96 });
}
