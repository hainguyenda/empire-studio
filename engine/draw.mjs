// Shared drawing helpers for all scenes. Canvas is 1920 x 1080.
export const W = 1920, H = 1080, INK = '#231218';
export const FONT = '"DejaVu Sans", "Arial Black", Arial, sans-serif';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
export const backOut = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Napoleon's bicorne for the king's head (episodes with meta.king_hat = "bicorne"). Scenes call it through
// globalThis.EMPIRE_DRAW_BICORNE(ctx, R, dir) where they would draw the crown; R = head radius, head centre at 0,0.
export function drawKingBicorne(ctx, R, dir = 1) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a1a1f'; ctx.lineWidth = Math.max(3.2, R * 0.1); ctx.fillStyle = '#111014';
  ctx.beginPath();
  ctx.moveTo(-R * 1.55, -R * 0.56);
  ctx.quadraticCurveTo(-R * 0.72, -R * 1.8, 0, -R * 1.5);
  ctx.quadraticCurveTo(R * 0.72, -R * 1.8, R * 1.55, -R * 0.56);
  ctx.quadraticCurveTo(0, -R * 0.92, -R * 1.55, -R * 0.56);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2.4, R * 0.075);
  ctx.beginPath(); ctx.moveTo(-R * 1.4, -R * 0.64); ctx.quadraticCurveTo(-R * 0.72, -R * 1.68, 0, -R * 1.41);
  ctx.quadraticCurveTo(R * 0.72, -R * 1.68, R * 1.4, -R * 0.64); ctx.stroke();
  // round tricolour cockade on the side the king faces
  const cx = -dir * R * 0.62, cy = -R * 1.1;
  ctx.strokeStyle = '#2a1a1f'; ctx.lineWidth = Math.max(2.2, R * 0.06);
  ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
globalThis.EMPIRE_DRAW_BICORNE = drawKingBicorne;

// time since an event (frames); Infinity if not fired yet
export function since(S, name, target) {
  let best = Infinity;
  for (const e of S.beat.events) if (e.event === name && (target === undefined || e.target === target) && S.f >= e.f) best = Math.min(best, S.f - e.f);
  return best;
}
export const fired = (S, name, target) => since(S, name, target) < Infinity;

// camera kick from "punch" and "shake" events, applied by the player around every scene
// camera life, from the RicksClips skill measurements (references/reports/motion.md, STYLE_BIBLE):
// the camera is almost never still: a slow symmetric ease-in-out push-in across each line,
// punch-ins on emphasis words, impact shakes that flip sign every frame and decay in ~8 frames with a little roll.
export function cameraFx(S) {
  const u = Math.min(1, Math.max(0, S.u || 0)), ease = u * u * (3 - 2 * u);
  let z = S.beat.scene === 'chapter_title_card' ? 1 : 1 + 0.035 * ease, dx = 0, dy = 0, rot = 0;
  for (const e of S.beat.events) {
    const d = S.f - e.f; if (d < 0) continue;
    if (e.event === 'punch' && d < 14) z *= 1 + 0.06 * Math.sin(Math.PI * Math.min(1, d / 14)) * (d < 5 ? d / 5 : 1);
    if ((e.event === 'shake' || e.event === 'stamp') && d < 8) {
      const k = (e.event === 'shake' ? 12 : 7) * (1 - d / 8), sgn = d % 2 ? -1 : 1;
      dx += sgn * k; dy += sgn * k * 0.45 * (rnd(e.f) - .5) * 2; rot += sgn * (e.event === 'shake' ? 0.006 : 0.003) * (1 - d / 8);
    }
  }
  return { z, dx, dy, rot };
}

export function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// bold label with ink outline, optional box
export function label(ctx, text, x, y, { size = 48, fill = '#fff', stroke = INK, lw = 10, align = 'center', box = null, boxPad = 22, rot = 0, scale = 1, alpha = 1, weight = 'bold', maxW = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (maxW > 0) { const w = ctx.measureText(text).width + lw; if (w > maxW) { size = Math.max(8, Math.floor(size * maxW / w)); ctx.font = `${weight} ${size}px ${FONT}`; } }   // too wide for its box: smaller font
  if (box) { const w = ctx.measureText(text).width + boxPad * 2, h = size * 1.45, bx = align === 'center' ? -w / 2 : align === 'left' ? -boxPad : -w + boxPad;
    roundRect(ctx, bx, -h / 2, w, h, 16); ctx.fillStyle = box; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.lineJoin = 'round';
  if (stroke && lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(text, 0, 2); }
  ctx.fillStyle = fill; ctx.fillText(text, 0, 2); ctx.restore();
}

// a rubber stamp that slams in: big -> normal with a tilt
export function stamp(ctx, text, x, y, d, { color = '#d62839', size = 92, rot = -0.12 } = {}) {
  if (d < 0 || d === Infinity) return;
  const u = clamp(d / 7), s = lerp(2.4, 1, easeOut(u)), a = clamp(d / 3);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.font = `bold ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 70, h = size * 1.5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = 'rgba(255,250,240,.92)'; ctx.fill();
  ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, 4); ctx.restore();
}

// character card: 800 x 1500 image, feet at (400, 1440). Draws it with feet at (x, y), figure height ~h px.
export const CARD_FIG = 1180;
export function drawChar(ctx, img, x, y, h, { alpha = 1, pop = 0, shadow = true, flipX = false } = {}) {
  if (!img) return;
  const s = h / CARD_FIG * (1 + pop);
  if (shadow) { ctx.save(); ctx.globalAlpha = .28 * alpha; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, 150 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -400 * s, -1440 * s, 800 * s, 1500 * s); ctx.restore();
}
// a pop on face/pose change: 5 frames, peak +7 %
export const popAt = d => (d >= 0 && d < 6 ? 0.07 * Math.sin(Math.PI * d / 6) : 0);

export function vignette(ctx, k = .55, col = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function sky(ctx, top, bot, y0 = 0, y1 = H) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0); }

// floating dust in light
export function dust(ctx, f, n = 40, col = '255,240,200', seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = (rnd(i + seed) * W + f * (0.3 + rnd(i * 3) * .6)) % W, y = (rnd(i * 7 + seed) * H - f * (0.15 + rnd(i * 5) * .3) + H * 10) % H;
    ctx.fillStyle = `rgba(${col},${.15 + .25 * rnd(i * 11)})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * rnd(i * 13), 0, 7); ctx.fill();
  }
}
