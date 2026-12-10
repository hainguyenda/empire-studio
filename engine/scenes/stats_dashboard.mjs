// stats_dashboard: four KPI cards in an old wooden frame. Numbers roll on "tick" events; the focus card is big.
import { W, H, INK, FONT, ease, easeOut, backOut, clamp, lerp, since, label, roundRect, drawChar, popAt, vignette, stamp } from '../draw.mjs';
import { drawPuppet } from './gemini14.mjs';

const METRICS = [
  { k: 'gold',   name: 'GOLD',   unit: '',      col: '#f2c14e', low: 150, max: 300 },
  { k: 'food',   name: 'FOOD',   unit: ' DAYS', col: '#8ab17d', low: 30,  max: 90 },
  { k: 'army',   name: 'ARMY',   unit: '',      col: '#e76f51', low: 1000, max: 2000 },
  { k: 'morale', name: 'TRUST',  unit: '/100',  col: '#e9a6c1', low: 50,  max: 100 },
];
function icon(ctx, k, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 6;
  if (k === 'gold') { for (let i = 0; i < 3; i++) { ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.moveTo(-40 + i * 14, 20 - i * 22); ctx.lineTo(40 + i * 14, 20 - i * 22); ctx.lineTo(28 + i * 14, -4 - i * 22); ctx.lineTo(-28 + i * 14, -4 - i * 22); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (k === 'food') { ctx.fillStyle = '#e9c46a'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(i * 18, -10, 12, 30, i * .3, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, 50); ctx.stroke(); }
  if (k === 'army') { ctx.fillStyle = '#c9ccd6'; ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(8, -50); ctx.lineTo(8, 20); ctx.lineTo(-8, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-28, 18, 56, 12); ctx.strokeRect(-28, 18, 56, 12); ctx.fillRect(-6, 30, 12, 24); ctx.strokeRect(-6, 30, 12, 24); }
  if (k === 'morale') { ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-70, -10, -30, -60, 0, -25); ctx.bezierCurveTo(30, -60, 70, -10, 0, 40); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

export default function stats_dashboard(ctx, S) {
  const p = S.beat.params || {}, b = S.beat;
  // background: dark wood + parchment board
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2a20'); g.addColorStop(1, '#1e140f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 3; for (let y = 20; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(600, y + 10, 1300, y - 10, W, y + 4); ctx.stroke(); }
  label(ctx, 'STATE OF THE EMPIRE', W / 2, 92, { size: 58, fill: '#f6e7c8', lw: 10 });
  label(ctx, 'QUARTERLY REPORT · YEAR ' + (S.tl.meta.era_year || ''), W / 2, 150, { size: 26, fill: '#c9a978', lw: 0 });
  const z = 1 + 0.03 * ease(S.u);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const cw = 340, ch = 430, gap = 36, x0 = (W - 340 - (cw * 4 + gap * 3)) / 2, y0 = 230;
  METRICS.forEach((m, i) => {
    const focus = p.focus === m.k, x = x0 + i * (cw + gap), d = since(S, 'tick', m.k);
    const v0 = b.before[m.k], v1 = b.after[m.k], v = d < Infinity ? Math.round(lerp(v0, v1, easeOut(d / 18))) : v0;
    const lift = focus ? -18 - 6 * Math.sin(S.f / 9) * (v < m.low ? 1 : 0) : 0, sc = focus ? 1.06 : 0.97;
    ctx.save(); ctx.translate(x + cw / 2, y0 + ch / 2 + lift); ctx.scale(sc, sc); ctx.translate(-cw / 2, -ch / 2);
    roundRect(ctx, 0, 0, cw, ch, 26); ctx.fillStyle = '#f3e3c3'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = focus ? (v < m.low ? '#d62839' : '#2a9d8f') : INK; ctx.stroke();
    roundRect(ctx, 0, 0, cw, 80, 26); ctx.fillStyle = m.col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    label(ctx, m.name, cw / 2, 42, { size: 40, fill: '#fff', lw: 8, maxW: cw - 30 });
    icon(ctx, m.k, cw / 2, 165, 1.25);
    const pk = d < Infinity && d < 12 ? 1 + 0.12 * Math.sin(Math.PI * d / 12) : 1;
    label(ctx, v.toLocaleString('en-US') + m.unit, cw / 2, 290, { size: m.unit.length > 3 ? 64 : 80, fill: v < m.low ? '#d62839' : INK, stroke: '#fff', lw: 8, scale: pk, maxW: cw - 44 });
    // bar
    roundRect(ctx, 30, 360, cw - 60, 30, 15); ctx.fillStyle = '#d9c6a3'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    const fr = clamp(v / m.max); if (fr > 0.02) { roundRect(ctx, 30, 360, (cw - 60) * fr, 30, 15); ctx.fillStyle = v < m.low ? '#d62839' : '#2a9d8f'; ctx.fill(); ctx.stroke(); }
    const dv = v1 - v0; if (d < Infinity && dv) label(ctx, (dv > 0 ? '▲ +' : '▼ ') + dv, cw - 20, 115, { size: 34, fill: dv > 0 ? '#2a9d8f' : '#d62839', lw: 6, align: 'right', alpha: clamp(d / 6) });
    ctx.restore();
  });
  ctx.restore();
  // king in the corner reacting
  const c = (b.characters || [])[0];
  if (p.king === 'photo' && c) { ctx.save(); ctx.beginPath(); ctx.rect(W - 340, 210, 340, 870); ctx.clip(); drawChar(ctx, S.img(c), W - 170, 1500, 1350, { pop: popAt(S.d), shadow: false }); ctx.restore(); }
  else if (p.king !== 'none') {
    // the same cartoon king as throne_hall; his face follows the focus number (up = delight, low = terrified)
    const FACE = { money: 'money', rich: 'money', happy: 'delight', joy: 'delight', cheer: 'delight', wow: 'starstruck', starstruck: 'starstruck', cool: 'cool', smug: 'smug', proud: 'proud', troll: 'troll', strain: 'nervous', sweat: 'nervous', worried: 'nervous', nervous: 'nervous', shock: 'scream', panic: 'scream', terrified: 'terrified', sad: 'crying', cry: 'crying', crying: 'crying', dizzy: 'dizzy', tired: 'tired', deadInside: 'deadInside', angry: 'angry', rage: 'rage' };
    let face = p.king_face || (c && FACE[c.face]);
    if (!face) {
      const m = METRICS.find(m => m.k === p.focus), v0 = m ? b.before[m.k] : 0, v1 = m ? b.after[m.k] : 0;
      face = !m ? 'proud' : v1 < m.low ? 'terrified' : v1 > v0 ? (m.k === 'gold' ? 'money' : 'starstruck') : v1 < v0 ? 'nervous' : 'proud';
    }
    const k = backOut(clamp(S.d / 12));
    ctx.save(); ctx.beginPath(); ctx.rect(W - 380, 180, 380, 900); ctx.clip();
    drawPuppet(ctx, { x: W - 215, y: 1000 + 140 * (1 - k), scale: 4.4, dir: -1, role: 'king', cape: true, face, phase: (S.f / 40) % 1, mode: face === 'delight' ? 'cheer' : 'idle' });
    ctx.restore();
  }
  if (p.caption) label(ctx, p.caption, (W - 340) / 2, 770, { size: 46, fill: '#fff', box: '#9b2226', lw: 0, maxW: W - 340 - 120, alpha: clamp((S.d - 8) / 6), scale: backOut((S.d - 8) / 10) });
  const sh = since(S, 'shake'); if (sh < 10) { ctx.fillStyle = `rgba(214,40,57,${0.25 * (1 - sh / 10)})`; ctx.fillRect(0, 0, W, H); }
  vignette(ctx, .5);
}
