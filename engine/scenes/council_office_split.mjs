// council_office_split: left = the empire (warm palace), right = your old office (cool, whiteboard). One character per side.
import { W, H, INK, ease, easeOut, backOut, clamp, lerp, since, label, drawChar, popAt, vignette, stamp, roundRect } from '../draw.mjs';

function palace(ctx, x0, w) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c98a5a'); g.addColorStop(1, '#7a4a2e'); ctx.fillStyle = g; ctx.fillRect(x0, 0, w, H);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (let k = 0; k < 3; k++) { const x = x0 + 80 + k * (w - 160) / 2; ctx.fillStyle = '#e3b98a'; ctx.fillRect(x - 32, 140, 64, 640); ctx.strokeRect(x - 32, 140, 64, 640); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + 6, 140, 20, 640); }
  ctx.fillStyle = '#9b2226'; ctx.fillRect(x0 + w * .3, 170, w * .4, 300); ctx.strokeRect(x0 + w * .3, 170, w * .4, 300);
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x0 + w / 2, 300, 46, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e4527'; ctx.fillRect(x0, 780, w, H - 780); ctx.beginPath(); ctx.moveTo(x0, 780); ctx.lineTo(x0 + w, 780); ctx.stroke();
}
function office(ctx, x0, w) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe0ee'); g.addColorStop(1, '#8fa9c2'); ctx.fillStyle = g; ctx.fillRect(x0, 0, w, H);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  // whiteboard with a falling chart
  roundRect(ctx, x0 + w * .18, 150, w * .64, 330, 10); ctx.fillStyle = '#fbfdff'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d62839'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0 + w * .24, 220); ctx.lineTo(x0 + w * .38, 260); ctx.lineTo(x0 + w * .5, 240); ctx.lineTo(x0 + w * .64, 380); ctx.lineTo(x0 + w * .76, 440); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#5b6b7d'; ctx.fillRect(x0, 780, w, H - 780); ctx.beginPath(); ctx.moveTo(x0, 780); ctx.lineTo(x0 + w, 780); ctx.stroke();
  ctx.fillStyle = '#4d7c4a'; ctx.beginPath(); ctx.ellipse(x0 + w - 90, 640, 60, 110, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b5651d'; ctx.fillRect(x0 + w - 130, 720, 80, 70); ctx.strokeRect(x0 + w - 130, 720, 80, 70);
}

export default function council_office_split(ctx, S) {
  const p = S.beat.params || {}, chars = S.beat.characters || [], half = W / 2;
  const punch = since(S, 'punch'), zr = punch < Infinity ? 1 + 0.07 * easeOut(punch / 10) : 1;
  // left panel slides in from the left, right panel from the right
  const sl = lerp(-180, 0, easeOut(S.d / 10)), sr = lerp(180, 0, easeOut((S.d - 3) / 10));
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(half + 60, 0); ctx.lineTo(half - 60, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); ctx.translate(sl, 0);
  palace(ctx, -200, half + 300);
  const L = chars.find(c => c.side === 'left'); if (L) drawChar(ctx, S.img(L), half / 2 - 20, 960, 720, { pop: popAt(S.d - 2) });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(half + 60, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(half - 60, H); ctx.closePath(); ctx.clip(); ctx.translate(sr, 0);
  ctx.translate(W * .75, 700); ctx.scale(zr, zr); ctx.translate(-W * .75, -700);
  office(ctx, half - 100, half + 300);
  const R = chars.find(c => c.side === 'right'); if (R) drawChar(ctx, S.img(R), W * .75 + 20, 960, 720, { pop: popAt(S.d - 5) });
  ctx.restore();
  // divider + equals badge
  ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(half + 60, 0); ctx.lineTo(half - 60, H); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
  const bs = backOut((S.d - 8) / 10); ctx.save(); ctx.translate(half, H * .5); ctx.scale(bs, bs); ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  label(ctx, '=', half, H * .5 - 4, { size: 96, fill: '#fff', lw: 12, scale: bs });
  label(ctx, p.left_title || 'THE EMPIRE', half / 2 - 20, 70, { size: 44, fill: '#fff6e0', lw: 10 });
  label(ctx, p.right_title || 'YOUR OLD OFFICE', W * .75 + 20, 70, { size: 44, fill: '#ffffff', lw: 10 });
  if (p.left_label) label(ctx, p.left_label, half / 2 - 20, 160, { size: 40, fill: '#fff', box: '#9b2226', lw: 0, scale: backOut((S.d - 6) / 9) });
  if (p.right_label) label(ctx, p.right_label, W * .75 + 20, 160, { size: 40, fill: '#fff', box: '#1d4e89', lw: 0, scale: backOut((S.d - 12) / 9) });
  const sd = since(S, 'stamp'), sv = (S.beat.events.find(e => e.event === 'stamp') || {}).value;
  if (sv) stamp(ctx, sv, W * .75, 620, sd, { size: 80 });
  vignette(ctx, .35);
}
