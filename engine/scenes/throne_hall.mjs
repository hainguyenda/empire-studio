// throne_hall: one-point hall, carpet to a throne on a dais, columns and banners. Slots: throne, left, right, center.
import { W, H, INK, lerp, ease, easeOut, clamp, drawChar, popAt, vignette, dust, rnd } from '../draw.mjs';

const LIGHT = {
  morning: { wall: ['#e8c9a0', '#c99b6c'], floor: '#b07a4f', tint: 'rgba(255,220,160,0.10)', vig: .45, dust: '255,236,190' },
  torch:   { wall: ['#6b3b2a', '#3a1f1a'], floor: '#5a3324', tint: 'rgba(255,120,40,0.16)', vig: .72, dust: '255,170,90' },
  night:   { wall: ['#2b3150', '#161a2e'], floor: '#22263c', tint: 'rgba(80,110,200,0.15)', vig: .78, dust: '170,190,255' },
};
const VX = W / 2, VY = 430;   // vanishing point

function column(ctx, x, top, bot, w, L) {
  ctx.fillStyle = L.wall[1]; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillRect(x - w / 2, top, w, bot - top); ctx.strokeRect(x - w / 2, top, w, bot - top);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x - w / 2 + w * .14, top, w * .14, bot - top);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + w * .22, top, w * .28, bot - top);
  for (const y of [top, bot - w * .35]) { ctx.fillStyle = L.wall[0]; ctx.fillRect(x - w * .66, y, w * 1.32, w * .35); ctx.strokeRect(x - w * .66, y, w * 1.32, w * .35); }
}
function banner(ctx, x, top, w, h, col, f, k) {
  const sw = Math.sin(f / 22 + k) * 6;
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w / 2 + sw, top + h); ctx.lineTo(x + sw, top + h - w * .35); ctx.lineTo(x - w / 2 + sw, top + h); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x + sw * .5, top + h * .38, w * .2, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + sw * .5, top + h * .38 - w * .12); ctx.lineTo(x + sw * .5 + w * .08, top + h * .38 + w * .1); ctx.lineTo(x + sw * .5 - w * .08, top + h * .38 + w * .1); ctx.closePath(); ctx.fill();
}
function throne(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 7;
  // dais steps
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#8a5a3a' : '#a06a44'; const w = 520 - i * 70; ctx.fillRect(-w / 2, 40 - i * 34, w, 36); ctx.strokeRect(-w / 2, 40 - i * 34, w, 36); }
  // back
  ctx.fillStyle = '#b8862b'; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-150, -430); ctx.quadraticCurveTo(0, -560, 150, -430); ctx.lineTo(150, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9b2226'; ctx.beginPath(); ctx.moveTo(-105, -60); ctx.lineTo(-105, -400); ctx.quadraticCurveTo(0, -490, 105, -400); ctx.lineTo(105, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, -470, 30, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-140, -420, 16, 370);
  // seat + arms
  ctx.fillStyle = '#b8862b'; ctx.fillRect(-190, -150, 60, 130); ctx.strokeRect(-190, -150, 60, 130); ctx.fillRect(130, -150, 60, 130); ctx.strokeRect(130, -150, 60, 130);
  ctx.fillStyle = '#7a1c1f'; ctx.fillRect(-140, -70, 280, 40); ctx.strokeRect(-140, -70, 280, 40);
  ctx.restore();
}

function room(ctx, S, L, zoom) {
  const g = ctx.createLinearGradient(0, 0, 0, VY + 120); g.addColorStop(0, L.wall[1]); g.addColorStop(1, L.wall[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // back wall arch window
  ctx.fillStyle = 'rgba(255,240,210,.35)'; ctx.beginPath(); ctx.moveTo(VX - 160, VY + 40); ctx.lineTo(VX - 160, 150); ctx.quadraticCurveTo(VX, 40, VX + 160, 150); ctx.lineTo(VX + 160, VY + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  // floor
  ctx.fillStyle = L.floor; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, VY + 220); ctx.lineTo(W, VY + 220); ctx.lineTo(W, H); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3;
  for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(VX + i * 60, VY + 220); ctx.lineTo(VX + i * 260, H); ctx.stroke(); }
  for (let k = 0; k < 7; k++) { const y = VY + 220 + Math.pow(k / 7, 1.7) * (H - VY - 220); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // carpet
  ctx.fillStyle = '#9b2226'; ctx.beginPath(); ctx.moveTo(VX - 120, VY + 220); ctx.lineTo(VX + 120, VY + 220); ctx.lineTo(VX + 420, H); ctx.lineTo(VX - 420, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(VX - 100, VY + 220); ctx.lineTo(VX - 380, H); ctx.moveTo(VX + 100, VY + 220); ctx.lineTo(VX + 380, H); ctx.stroke();
  // columns + banners, far to near
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = VX + side * (330 + k * 230 + k * k * 60), w = 60 + k * 34, top = 120 - k * 110, bot = VY + 230 + k * 90;
    column(ctx, x, top, bot, w, L);
    if (k < 2) banner(ctx, x + side * (110 + k * 60), 150 - k * 60, 70 + k * 30, 230 + k * 80, '#9b2226', S.f, k + side);
  }
}

export default function throne_hall(ctx, S) {
  const p = S.beat.params || {}, L = LIGHT[p.light] || LIGHT.morning, chars = S.beat.characters || [];
  // slow push-in, faster if the beat asks to zoom to the king
  const z = 1 + (p.zoom_to ? 0.16 : 0.05) * ease(S.u);
  ctx.save(); ctx.translate(VX, 640); ctx.scale(z, z); ctx.translate(-VX, -640);
  room(ctx, S, L);
  throne(ctx, VX, VY + 330, 0.9);
  const king = chars.find(c => c.slot === 'throne');
  if (king) drawChar(ctx, S.img(king), VX, VY + 300, 440, { pop: popAt(S.d), shadow: false });
  ctx.restore();
  // standing characters closer to camera
  for (const c of chars) {
    if (c.slot === 'throne') continue;
    const side = c.slot === 'left' ? -1 : c.slot === 'right' ? 1 : 0;
    let x = VX + side * 560, a = 1;
    if (c.enter) { const u = easeOut(S.d / 18); x = lerp(VX + side * 1300, x, u); }
    if (c.exit) { const u = ease((S.d - (S.len - 24)) / 20); x = lerp(x, VX + side * 1350, u); }
    drawChar(ctx, S.img(c), x, 1000, 760, { pop: popAt(S.d - 2), alpha: a });
  }
  ctx.fillStyle = L.tint; ctx.fillRect(0, 0, W, H);
  dust(ctx, S.f, 45, L.dust, 3);
  vignette(ctx, L.vig);
}
