// office_isekai: late-night office. phase "desk" = working; phase "flash" = screen flashes and a vortex swallows you.
import { W, H, INK, FONT, ease, easeOut, clamp, lerp, since, label, roundRect, drawChar, popAt, vignette, rnd } from '../draw.mjs';

function room(ctx, S, kpi) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#0d1226'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // window with city lights
  ctx.fillStyle = '#0a0f22'; roundRect(ctx, 1180, 90, 600, 470, 8); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#2d3a5e'; ctx.stroke();
  for (let i = 0; i < 14; i++) { const bx = 1190 + i * 42, bh = 120 + rnd(i) * 260; ctx.fillStyle = '#18213d'; ctx.fillRect(bx, 560 - bh, 38, bh);
    for (let k = 0; k < 8; k++) if (rnd(i * 31 + k) > .55) { ctx.fillStyle = `rgba(255,214,120,${.5 + .5 * rnd(k + i)})`; ctx.fillRect(bx + 6 + (k % 2) * 16, 570 - bh + 16 + Math.floor(k / 2) * 30, 9, 12); } }
  ctx.strokeStyle = '#2d3a5e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1480, 90); ctx.lineTo(1480, 560); ctx.stroke();
  // calendar
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(170, 140, 220, 240); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(170, 140, 220, 240);
  ctx.fillStyle = '#d62839'; ctx.fillRect(170, 140, 220, 60); ctx.strokeRect(170, 140, 220, 60);
  label(ctx, 'FRIDAY', 280, 172, { size: 34, fill: '#fff', lw: 0 }); label(ctx, '9 PM', 280, 290, { size: 70, fill: INK, lw: 0 });
  // clock
  ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.arc(640, 210, 80, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(640, 210); ctx.lineTo(640, 160); ctx.moveTo(640, 210); ctx.lineTo(600, 210); ctx.stroke();
}
function desk(ctx, S, kpi, glow) {
  // monitor
  ctx.save(); ctx.translate(700, 560);
  ctx.fillStyle = '#2a2f3d'; roundRect(ctx, -260, -230, 520, 330, 14); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = glow > 0 ? `rgb(${lerp(234, 255, glow)},${lerp(246, 255, glow)},255)` : '#eaf6ff'; ctx.fillRect(-236, -206, 472, 282);
  if (glow < .6) { ctx.fillStyle = '#1d6f42'; ctx.fillRect(-236, -206, 472, 36); label(ctx, 'report_FINAL_v7.xlsx', -220, -188, { size: 20, fill: '#fff', lw: 0, align: 'left' });
    ctx.strokeStyle = '#b8c4cf'; ctx.lineWidth = 2; for (let r = 0; r < 7; r++) { ctx.beginPath(); ctx.moveTo(-236, -140 + r * 30); ctx.lineTo(236, -140 + r * 30); ctx.stroke(); }
    for (let c = 0; c < 5; c++) { ctx.beginPath(); ctx.moveTo(-236 + c * 100, -170); ctx.lineTo(-236 + c * 100, 76); ctx.stroke(); }
    label(ctx, kpi, 0, 10, { size: 50, fill: '#d62839', stroke: '#fff', lw: 8 }); }
  ctx.fillStyle = '#2a2f3d'; ctx.fillRect(-30, 100, 60, 70); ctx.strokeRect(-30, 100, 60, 70); ctx.restore();
  // desk top + coffee + paper stack
  ctx.fillStyle = '#6b4a35'; ctx.fillRect(0, 730, W, 60); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(-10, 730, W + 20, 60);
  ctx.fillStyle = '#4e3526'; ctx.fillRect(0, 790, W, H - 790);
  ctx.fillStyle = '#fff'; ctx.fillRect(1010, 660, 80, 70); ctx.strokeRect(1010, 660, 80, 70); ctx.beginPath(); ctx.arc(1095, 690, 22, -1.2, 1.2); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f4f1ea' : '#e9e4d8'; ctx.fillRect(250 - i * 3, 700 - i * 14, 200, 14); ctx.lineWidth = 3; ctx.strokeRect(250 - i * 3, 700 - i * 14, 200, 14); }
}
function vortex(ctx, f, k) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.globalAlpha = clamp(k);
  for (let i = 0; i < 26; i++) { ctx.rotate(Math.PI * 2 / 26); ctx.strokeStyle = i % 2 ? 'rgba(120,200,255,.8)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = 10 + 10 * k;
    ctx.beginPath(); for (let t = 0; t < 1; t += .04) { const r = 40 + t * 1200, a = t * 4 + f / 6; t ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); }
  ctx.restore();
}

export default function office_isekai(ctx, S) {
  const p = S.beat.params || {}, c = (S.beat.characters || [])[0], fl = since(S, 'flash'), sh = since(S, 'shake');
  const z = 1 + 0.06 * ease(S.u);
  const spin = sh < Infinity ? easeOut(sh / 40) : 0;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z * (1 - spin * .7), z * (1 - spin * .7)); ctx.rotate(spin * 2.6); ctx.translate(-W / 2, -H / 2);
  room(ctx, S); const glow = fl < Infinity ? clamp(fl / 6) : (p.phase === 'flash' ? clamp(S.d / 40) * .4 : 0);
  // you sit behind the desk: draw the character first, the desk covers the legs
  if (c) drawChar(ctx, S.img(c), 1270, 1180, 880, { pop: popAt(S.d), shadow: false });
  desk(ctx, S, p.kpi_text || '', glow);
  ctx.restore();
  // monitor light on the room
  ctx.fillStyle = `rgba(120,180,255,${0.06 + glow * .2})`; ctx.fillRect(0, 0, W, H);
  if (sh < Infinity) { ctx.fillStyle = `rgba(8,10,30,${clamp(sh / 20) * .8})`; ctx.fillRect(0, 0, W, H); vortex(ctx, S.f, sh / 20); }
  if (fl < 14) { ctx.fillStyle = `rgba(255,255,255,${fl < 4 ? 1 : 1 - (fl - 4) / 10})`; ctx.fillRect(0, 0, W, H); }
  vignette(ctx, .6);
}
