// mongol_pack2 (Claude): Byzantium 1204 vs the Mongols, part 2 — refugees_gate, aqueduct_cut, basilica_cistern, subutai_hill,
// mongol_ger, bokh_wrestling, golden_gate_table. Same flat rig as the other scenes (EMPIRE_NP via mongol_common).
import { W, H, INK, FONT, TAU, clamp, lerp, smooth, popEase, hash, rr, fit, NP, face, person, pony, rider, arrow, dust, smoke, steppe, tug, stoneWall, tower, tag, popLabel, bubble, tinyRider, slot } from './mongol_common.mjs';
import { poof } from './fall_fx.mjs';

const DUR = 4.5;
const burst = (ctx, x, y, text, k, col = '#fde047', tc = '#dc2626') => { const b = NP() && NP().drawBurst; if (b && k > 0.01) b(ctx, x, y, text, k, col, tc); };
const stamp = (ctx, text, x, y, k) => { const s = NP() && NP().drawStamp; if (s && k > 0.01) s(ctx, text, x, y, k, '#dc2626', '#fef08a', -0.05); };

// ---------------------------------------------------------------------------------------------------------------
// refugees_gate: the city gate is open, a stream of refugees pours in (bundles, an ox cart, chickens); counter
// ---------------------------------------------------------------------------------------------------------------
function chicken(ctx, x, y, s, t, k, dir) {
  const hop = Math.abs(Math.sin(t * 9 + k)) * 14 * s; ctx.save(); ctx.translate(x, y - hop); ctx.scale(s * dir, s);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -22, 22, 16, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(18, -38, 10, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(18, -50, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(27, -40); ctx.lineTo(36, -37); ctx.lineTo(27, -34); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(20, -40, 2, 0, TAU); ctx.fill();
  const fl = Math.sin(t * 30 + k) * 0.6; ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.ellipse(-4, -26, 14, 8, -0.6 + fl, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-6 + Math.sin(t * 20 + k) * 5, 0); ctx.moveTo(6, -8); ctx.lineTo(8 - Math.sin(t * 20 + k) * 5, 0); ctx.stroke();
  ctx.restore();
}
function oxCart(ctx, x, y, s, t, dir = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineJoin = 'round';
  // cart (behind the ox)
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, -330, -120, 190, 60, 6); ctx.fill(); ctx.stroke();
  for (const [bx, c] of [[-310, '#d6d3d1'], [-260, '#a16207'], [-205, '#fef3c7']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(bx, -134, 30, 26, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-140, -90); ctx.lineTo(-40, -70); ctx.stroke();
  const rot = t * 3; ctx.save(); ctx.translate(-235, -50); ctx.rotate(rot); ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * TAU / 6) * 46, Math.sin(i * TAU / 6) * 46); ctx.stroke(); } ctx.restore();
  // ox
  const step = Math.sin(t * 4) * 0.3; ctx.strokeStyle = '#57381c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  for (const [lx, a] of [[-30, step], [60, -step]]) { ctx.beginPath(); ctx.moveTo(lx, -50); ctx.lineTo(lx + Math.sin(a) * 18, -4); ctx.stroke(); }
  ctx.fillStyle = '#8b5a2b'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; rr(ctx, -60, -120, 150, 74, 34); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(110, -100, 34, 26, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5ebe0'; ctx.beginPath(); ctx.moveTo(98, -122); ctx.quadraticCurveTo(84, -150, 100, -156); ctx.lineTo(104, -124); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(122, -122); ctx.quadraticCurveTo(140, -148, 126, -156); ctx.lineTo(118, -124); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(118, -104, 3.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#fca5a5'; ctx.beginPath(); ctx.ellipse(136, -90, 12, 9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, -128); ctx.lineTo(80, -60); ctx.stroke();
  for (const [lx, a] of [[-40, -step], [70, step]]) { ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(lx, -50); ctx.lineTo(lx + Math.sin(a) * 18, -4); ctx.stroke(); }
  ctx.restore();
}
function render_refugees_gate(ctx, t, p) {
  p = p || {}; const GX = 600, GW = 300, GH = 380, GY = 880;
  const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#93c5fd'); g.addColorStop(1, '#fef3c7'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, 700);
  ctx.fillStyle = '#a3864f'; ctx.beginPath(); ctx.moveTo(1100, 600); ctx.quadraticCurveTo(1500, 520, W + 40, 560); ctx.lineTo(W + 40, 640); ctx.lineTo(1100, 640); ctx.fill();
  for (let i = 0; i < 4; i++) { const a = (t * 0.2 + i * 0.25) % 1; ctx.fillStyle = `rgba(68,64,60,${(0.4 * (1 - a)).toFixed(2)})`; ctx.beginPath(); ctx.arc(1700 + i * 40 + Math.sin(a * 5) * 20, 560 - a * 300, 30 + a * 50, 0, TAU); ctx.fill(); }   // villages burning far away
  ctx.fillStyle = '#c9a96a'; ctx.fillRect(-40, 600, W + 80, 520);
  ctx.fillStyle = '#e2c48c'; ctx.beginPath(); ctx.moveTo(GX + 30, GY); ctx.lineTo(GX + GW - 30, GY); ctx.lineTo(W + 40, 990); ctx.lineTo(W + 40, 1080); ctx.lineTo(GX - 40, 1080); ctx.closePath(); ctx.fill();   // the road into the gate
  // wall with the gate opening (dark passage) — refugees are drawn into the dark, the gate piers cover them
  stoneWall(ctx, -30, 300, 1200, GY - 300);
  ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.moveTo(GX, GY); ctx.lineTo(GX, GY - GH + GW / 2); ctx.arc(GX + GW / 2, GY - GH + GW / 2, GW / 2, Math.PI, 0); ctx.lineTo(GX + GW, GY); ctx.closePath(); ctx.fill();
  const lg = ctx.createLinearGradient(GX, 0, GX + GW, 0); lg.addColorStop(0, 'rgba(251,191,36,0.0)'); lg.addColorStop(1, 'rgba(251,191,36,0.25)'); ctx.fillStyle = lg; ctx.fill();
  // open doors swung back against the wall
  for (const [dx, sgn] of [[GX - 120, -1], [GX + GW + 10, 1]]) { ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(dx, GY - GH + 60, 110, GH - 60); ctx.strokeRect(dx, GY - GH + 60, 110, GH - 60);
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 6; for (const yy of [GY - GH + 120, GY - 120]) { ctx.beginPath(); ctx.moveTo(dx, yy); ctx.lineTo(dx + 110, yy); ctx.stroke(); } ctx.fillStyle = '#facc15'; for (const yy of [GY - GH + 120, GY - 120]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(dx + 14 + i * 27, yy, 4, 0, TAU); ctx.fill(); } }
  tower(ctx, GX - 300, 200, 150, GY - 200, t); tower(ctx, GX + GW + 170, 200, 150, GY - 200, t);
  // refugees walking in from the right
  const walkers = [];
  const kinds = ['citizen', 'citizen', 'old', 'kid', 'citizen', 'mom', 'citizen', 'kid', 'old', 'citizen'];
  const span = 2300, speed = 150;
  for (let i = 0; i < 12; i++) { const x = W + 260 - ((t * speed + i * (span / 12)) % span), lane = i % 3; if (x < GX + 20 || x > W + 150) continue;
    walkers.push({ x, y: lerp(GY + 6, 1000, clamp((x - GX) / (W - GX))) + lane * 14, kind: kinds[i % kinds.length], i }); }
  const cartX = W + 500 - ((t * 120 + 600) % 2600), cartY = lerp(GY + 6, 1000, clamp((cartX - GX) / (W - GX))) - 6;
  const items = walkers.map(w => ({ y: w.y, draw: () => {
    const cols = ['#d97706', '#0f766e', '#be185d', '#4d7c0f', '#7c3aed', '#b45309'], col = cols[w.i % cols.length], s = (w.kind === 'kid' ? 0.85 : 1.25) * lerp(1, 1.12, clamp((w.x - GX) / (W - GX)));
    if (w.kind !== 'kid') { ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w.x + 22 * s, w.y - 118 * s, 26 * s, 30 * s, 0.2, 0, TAU); ctx.fill(); ctx.stroke(); }   // bundle on the back
    NP().drawChar(ctx, { x: w.x, y: w.y, scale: s, dir: -1, role: 'citizen', tunicCol: col, face: w.kind === 'old' ? 'deadInside' : w.i % 3 ? 'terrified' : 'panic', sweat: w.i % 2 === 0, pose: 'march', phase: t * 1.6 + w.i * 0.3, weapon: 'none' });
  } }));
  if (cartX > GX - 60 && cartX < W + 450) items.push({ y: cartY, draw: () => oxCart(ctx, cartX, cartY, 1.05, t, -1) });
  ctx.save(); ctx.beginPath(); ctx.rect(GX + 14, -40, W, H + 80); ctx.clip();
  items.sort((a, b) => a.y - b.y).forEach(o => o.draw());
  ctx.restore();
  for (let k = 0; k < 4; k++) { const x = 1000 + ((k * 330 + t * 210 * (k % 2 ? 1 : 0.7)) % 900), y = 990 + (k % 2) * 30; chicken(ctx, W - x + 700, y, 1.2, t, k, k % 2 ? -1 : 1); }
  // guards waving people in
  person(ctx, 'soldier', { x: GX - 70, y: GY + 30, s: 1.5, dir: 1, face: 'angry', pose: 'cheer', phase: t * 0.8 });
  person(ctx, 'soldier', { x: GX + GW + 150, y: GY + 60, s: 1.55, dir: -1, face: 'terrified', pose: 'idle', phase: t });
  if (p.counter != null && p.counter !== false) {
    const target = +p.counter || 0, v = target * smooth(0.2, 3.6, t);
    const x = 1500, y = 170; ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-120, -110); ctx.lineTo(-90, -62); ctx.moveTo(120, -110); ctx.lineTo(90, -62); ctx.stroke();
    ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -190, -66, 380, 132, 14); ctx.fill(); ctx.stroke();
    fit(ctx, p.counter_label || 'REFUGEES', 0, -38, 340, 40, { size: 28, color: '#fef3c7', pad: 6 });
    ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = INK; const txt = Math.round(v).toLocaleString('en-US');
    ctx.strokeText(txt, 0, 24, 340); ctx.fillStyle = '#fde047'; ctx.fillText(txt, 0, 24, 340); ctx.restore(); }
  if (p.label) tag(ctx, p.label, 750, 130, 520, 76, '#7c2d12', '#ffffff', 36);
  if (p.bubble) bubble(ctx, 1200, 470, p.bubble, popEase((t - 0.5) / 0.3), 'down', 520);
}

// ---------------------------------------------------------------------------------------------------------------
// aqueduct_cut: the Valens aqueduct, Mongols hack one span down, the water stops reaching the city
// ---------------------------------------------------------------------------------------------------------------
function render_aqueduct_cut(ctx, t, p) {
  p = p || {}; const TOPY = 300, CH = 34, LOW = 600, GY = 880, B0 = 1180, B1 = 1420, CUT = 1.9;
  const fallen = smooth(CUT, CUT + 0.5, t), drain = smooth(CUT + 0.3, CUT + 2.0, t), shake = t > CUT && t < CUT + 0.4 ? (1 - (t - CUT) / 0.4) * 12 : 0;
  ctx.save(); ctx.translate(Math.sin(t * 70) * shake, Math.cos(t * 55) * shake * 0.5);
  steppe(ctx, t, { hy: 640, sky: ['#7dd3fc', '#fef3c7'], ground: ['#bfa36a', '#94763f'] });
  // the city on the left (domes), a public fountain fed by the aqueduct
  for (const [x, r] of [[110, 70], [250, 50]]) { ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, 640, r, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  const arch = (x0, x1, y0, y1, span) => {   // a row of stone arches between x0..x1, from y0 (top) to y1 (feet)
    ctx.fillStyle = '#d6b27a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(42,26,31,0.22)'; ctx.lineWidth = 2.5; for (let yy = y0 + 20; yy < y1; yy += 34) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); }
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    for (let x = x0 + span * 0.16; x + span * 0.84 <= x1 + 1; x += span) { const w = span * 0.68, top = y0 + (y1 - y0) * 0.28; ctx.beginPath(); ctx.moveTo(x, y1 + 2); ctx.lineTo(x, top + w / 2); ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y1 + 2); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  };
  // two tiers, drawn piecewise around the break
  const pieces = [[-40, B0], [B1, W + 40]];
  ctx.save(); ctx.beginPath(); ctx.rect(-40, 0, W + 80, GY); ctx.clip();
  for (const [x0, x1] of pieces) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip(); arch(-40, W + 40, LOW, GY, 240); arch(-40, W + 40, TOPY + CH, LOW, 160); ctx.restore(); }
  if (fallen < 1) { ctx.save(); ctx.beginPath(); ctx.rect(B0, 0, B1 - B0, H); ctx.clip(); ctx.translate(0, fallen * fallen * 500); arch(-40, W + 40, LOW, GY, 240); arch(-40, W + 40, TOPY + CH, LOW, 160); ctx.restore(); }
  ctx.restore();
  // falling blocks + dust at the break
  if (t > CUT) for (let i = 0; i < 14; i++) { const d = t - CUT - hash(i) * 0.3; if (d < 0) continue; const x = B0 + 20 + hash(i * 3) * (B1 - B0 - 40), y0 = TOPY + hash(i * 5) * 500, y = Math.min(GY - 20, y0 + 1400 * d * d);
    ctx.save(); ctx.translate(x + (hash(i * 7) - 0.5) * 120 * d, y); ctx.rotate(d * 4 * (hash(i) - 0.5)); ctx.fillStyle = '#d6b27a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-26, -16, 52, 32); ctx.strokeRect(-26, -16, 52, 32); ctx.restore(); }
  if (t > CUT + 0.2 && t < CUT + 1.6) for (let i = 0; i < 6; i++) dust(ctx, B0 + i * 45, GY - 30 - ((t - CUT) * 80) - (i % 2) * 30, 60 + (t - CUT) * 40, 0.5 * (1 - (t - CUT - 0.2) / 1.4));
  // water channel on top: flows left to the city; after the cut it gushes out of the break and the city side runs dry
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  for (const [x0, x1] of pieces) { ctx.fillRect(x0, TOPY, x1 - x0, CH); ctx.strokeRect(x0, TOPY, x1 - x0, CH); }
  if (fallen < 1) { ctx.fillRect(B0, TOPY + fallen * fallen * 500, B1 - B0, CH); ctx.strokeRect(B0, TOPY + fallen * fallen * 500, B1 - B0, CH); }
  const water = (x0, x1, lvl) => { if (lvl <= 0.02 || x1 <= x0) return; ctx.fillStyle = '#3b82f6'; ctx.fillRect(x0, TOPY + 6 + (1 - lvl) * 18, x1 - x0, 18 * lvl); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    for (let x = x0 + ((-t * 140) % 60 + 60) % 60; x < x1; x += 60) { ctx.beginPath(); ctx.moveTo(x, TOPY + 14); ctx.lineTo(x + 20, TOPY + 14); ctx.stroke(); } };
  water(B1, W + 40, 1); water(-40, B0, 1 - drain); if (t < CUT + 0.2) water(B0, B1, 1);
  if (t > CUT) { const k = smooth(CUT, CUT + 0.4, t); const gg = ctx.createLinearGradient(0, TOPY, 0, GY); gg.addColorStop(0, '#60a5fa'); gg.addColorStop(1, '#bfdbfe');   // waterfall out of the break
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(B1, TOPY + 6); ctx.quadraticCurveTo(B1 - 70, TOPY + 40, B1 - 60 + Math.sin(t * 14) * 6, lerp(TOPY, GY, k)); ctx.lineTo(B1 - 10, lerp(TOPY, GY, k)); ctx.quadraticCurveTo(B1 - 20, TOPY + 60, B1, TOPY + 26); ctx.closePath(); ctx.fill();
    if (k >= 1) for (let i = 0; i < 6; i++) { const a = (t * 2 + i / 6) % 1; ctx.fillStyle = `rgba(191,219,254,${(0.8 * (1 - a)).toFixed(2)})`; ctx.beginPath(); ctx.arc(B1 - 40 + (i - 3) * 22 * a * 2, GY - 10 - Math.sin(a * Math.PI) * 50, 10, 0, TAU); ctx.fill(); } }
  // spout + fountain in the city: the stream thins to drops
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, 300, 760, 170, 60, 10); ctx.fill(); ctx.stroke();
  const flow = 1 - smooth(CUT + 0.8, CUT + 2.1, t); if (flow > 0.05) { ctx.fillStyle = '#60a5fa'; ctx.fillRect(380 - 8 * flow, TOPY + CH, 16 * flow, 760 - TOPY - CH); } else { const a = (t * 2) % 1; ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.arc(380, lerp(TOPY + CH, 760, a), 6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#3b82f6'; ctx.fillRect(310, 770, 150, 26 * (0.3 + 0.7 * flow));
  person(ctx, 'citizen', { x: 540, y: 900, s: 1.45, dir: -1, face: t > CUT + 1.4 ? 'terrified' : 'delight', pose: 'idle', phase: t, weapon: 'bucket' });
  // the Mongols at the pier: two riders haul on ropes, two hack with axes
  const pull = t < CUT ? Math.sin(t * 5) * 0.5 + 0.5 : 1;
  for (const [x, i] of [[1560, 0], [1720, 1]]) { const rx = x + (t > CUT ? (t - CUT) * 90 : pull * 12);
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(B0 + 120, TOPY + 120 + fallen * 400); ctx.quadraticCurveTo((B0 + rx) / 2, TOPY + 300, rx - 40, 800); ctx.stroke();
    rider(ctx, { x: rx, y: 900 + i * 20, s: 1.15, dir: 1, phase: t * (t > CUT ? 2 : 0.6) + i, gait: t > CUT ? 'gallop' : 'walk', who: 'mongol', face: t > CUT ? 'delight' : 'rage', weapon: 'none' }); }
  for (const [x, i] of [[1100, 0], [1490, 1]]) person(ctx, 'mongol', { x: x + (t > CUT ? (i ? 60 : -60) * smooth(CUT, CUT + 0.5, t) : 0), y: 905, s: 1.35, dir: i ? -1 : 1, face: t > CUT ? 'terrified' : 'rage', pose: t < CUT ? 'fight' : 'run', phase: t * 2.4 + i, weapon: 'axe' });
  if (t > CUT - 0.05 && t < CUT + 0.8) burst(ctx, (B0 + B1) / 2, 470, p.crash_text || 'CRASH!', popEase((t - CUT) / 0.15) * (1 - Math.max(0, t - CUT - 0.5) / 0.3));
  if (t > CUT + 1.3 && p.stamp_text !== '') stamp(ctx, p.stamp_text || 'NO MORE WATER', 760, 170, popEase((t - CUT - 1.3) / 0.3));
  if (p.label) tag(ctx, p.label, 760, 90, 520, 72, '#1e3a8a', '#ffffff', 34);
  ctx.restore();
  if (p.bubble) bubble(ctx, 560, 560, p.bubble, popEase((t - 0.5) / 0.3), 'down', 480);
}

// ---------------------------------------------------------------------------------------------------------------
// basilica_cistern: dark underground hall, hundreds of columns mirrored in the water, the king with a torch
// ---------------------------------------------------------------------------------------------------------------
function column(ctx, x, top, bot, w, a) {
  ctx.globalAlpha = a; const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#78716c'); g.addColorStop(0.45, '#d6d3d1'); g.addColorStop(1, '#57534e');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, top, w, bot - top);
  ctx.fillStyle = '#a8a29e'; ctx.fillRect(x - w * 0.85, top - w * 0.55, w * 1.7, w * 0.55); ctx.fillStyle = '#78716c'; ctx.fillRect(x - w * 0.7, top - w * 0.15, w * 1.4, w * 0.15);
  ctx.strokeStyle = 'rgba(28,25,23,0.6)'; ctx.lineWidth = Math.max(1, w * 0.06); ctx.strokeRect(x - w / 2, top, w, bot - top); ctx.globalAlpha = 1;
}
function render_basilica_cistern(ctx, t, p) {
  p = p || {}; const VX = 1010, VY = 430, WL = 600;   // vanishing point, water line at the far end
  ctx.fillStyle = '#0c0a09'; ctx.fillRect(-40, -40, W + 80, H + 80);
  const glow = ctx.createRadialGradient(VX, VY, 20, VX, VY, 700); glow.addColorStop(0, 'rgba(234,179,8,0.25)'); glow.addColorStop(1, 'rgba(234,179,8,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // water floor
  const wg = ctx.createLinearGradient(0, VY, 0, H); wg.addColorStop(0, '#0f2a2a'); wg.addColorStop(1, '#134e4a'); ctx.fillStyle = wg; ctx.fillRect(-40, VY + 40, W + 80, H);
  // rows of columns from far to near, each mirrored in the water
  const depths = [0.08, 0.12, 0.17, 0.24, 0.34, 0.48, 0.68, 0.95];
  for (const d of depths) {
    const floorY = VY + 40 + (WL - VY) * d * 2.2, topY = VY - 60 - 700 * d, w = 70 * d + 6, sp = 520 * d + 50, a = clamp(0.25 + d * 0.9);
    for (let x = VX - Math.ceil(VX / sp) * sp; x < W + sp; x += sp) {
      column(ctx, x, topY, floorY, w, a);
      ctx.save(); ctx.translate(0, floorY * 2); ctx.scale(1, -1); ctx.beginPath(); ctx.rect(-40, floorY, W + 80, H); ctx.clip();   // reflection
      ctx.translate(Math.sin(t * 2 + x * 0.01) * 3, 0); column(ctx, x, topY + (floorY - topY) * 0.25, floorY, w, a * 0.28); ctx.restore();
      ctx.strokeStyle = `rgba(120,113,108,${(a * 0.8).toFixed(2)})`; ctx.lineWidth = Math.max(2, w * 0.25); ctx.beginPath(); ctx.moveTo(x, topY - w * 0.55); ctx.quadraticCurveTo(x + sp / 2, topY - w * 0.55 - sp * 0.35, x + sp, topY - w * 0.55); ctx.stroke();   // brick vaults
    }
  }
  ctx.fillStyle = 'rgba(12,10,9,0.55)'; ctx.fillRect(-40, -40, W + 80, 120);
  // drips and ripples
  for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i * 0.37) % 1, x = 200 + hash(i * 5) * 1500, y = 760 + hash(i * 3) * 220; ctx.strokeStyle = `rgba(204,251,241,${(0.5 * (1 - ph)).toFixed(2)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 10 + ph * 80, 3 + ph * 18, 0, 0, TAU); ctx.stroke(); }
  // wooden walkway and the king with a torch
  ctx.fillStyle = '#57341b'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 920); ctx.lineTo(1100, 920); ctx.lineTo(1180, 1000); ctx.lineTo(-40, 1000); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; for (let x = 60; x < 1100; x += 90) { ctx.beginPath(); ctx.moveTo(x, 920); ctx.lineTo(x + 20, 1000); ctx.stroke(); }
  for (const x of [80, 520, 960]) { ctx.fillStyle = '#3f2a1d'; ctx.fillRect(x, 1000, 18, 80); }
  const KX = 640, tg = ctx.createRadialGradient(KX + 60, 620, 10, KX + 60, 620, 520); tg.addColorStop(0, `rgba(253,186,116,${(0.45 + 0.05 * Math.sin(t * 9)).toFixed(2)})`); tg.addColorStop(1, 'rgba(253,186,116,0)');
  ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);
  person(ctx, 'king', { x: KX, y: 930, s: 2.1, dir: 1, face: p.king_face || 'starstruck', pose: 'pointup', phase: t * 0.8, weapon: 'torch' });
  if (p.left && p.left !== 'none') person(ctx, p.left, { x: 330, y: 935, s: 1.9, dir: 1, face: p.left_face, pose: 'idle', phase: t * 0.7 });
  if (p.label) tag(ctx, p.label, 1300, 120, 520, 72, '#0f766e', '#ffffff', 34);
  if (p.bubble) bubble(ctx, KX + (p.bubble_from === 'left' ? -300 : 0), 420, p.bubble, popEase((t - 0.5) / 0.3), 'down', 540);
}

// ---------------------------------------------------------------------------------------------------------------
// subutai_hill: Subutai on his pony on a hill, the city smoking below, writing in his notebook
// ---------------------------------------------------------------------------------------------------------------
function render_subutai_hill(ctx, t, p) {
  p = p || {};
  const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#4c1d95'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#fde68a'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, 720);
  ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(1500, 560, 90, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8d6e3c'; ctx.fillRect(-40, 600, W + 80, 500);
  // the city far below: walls, domes, smoke columns
  ctx.fillStyle = '#c2a580'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(1000, 560, 900, 70); ctx.strokeRect(1000, 560, 900, 70);
  for (let x = 1000; x < 1900; x += 36) { ctx.fillRect(x, 548, 22, 14); ctx.strokeRect(x, 548, 22, 14); }
  for (const [x, r] of [[1220, 60], [1450, 80], [1700, 50]]) { ctx.fillStyle = '#e7dcc4'; ctx.beginPath(); ctx.arc(x, 548, r, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  for (const [x, k] of [[1150, 0], [1350, 1], [1600, 2], [1800, 3]]) for (let i = 0; i < 5; i++) { const a = (t * 0.18 + i * 0.2 + k * 0.07) % 1; ctx.fillStyle = `rgba(41,37,36,${(0.55 * (1 - a)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x + Math.sin(a * 4 + k) * 40 + a * 120, 540 - a * 460, 30 + a * 70, 0, TAU); ctx.fill(); }
  for (const x of [1150, 1350, 1600, 1800]) { const f = NP() && NP().drawFlame; if (f) f(ctx, x, 560, 0.35, t, x * 0.01); }
  // the hill (foreground left)
  ctx.fillStyle = '#6b7f3a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 1100); ctx.lineTo(-40, 760); ctx.quadraticCurveTo(420, 650, 980, 860); ctx.quadraticCurveTo(1080, 920, 1140, 1100); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,60,20,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = 40 + hash(i) * 880, y = 790 + hash(i * 3) * 220; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 13); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 12); ctx.stroke(); }
  tug(ctx, 160, 800, 330, t, 1.2);
  const f = face(p.face || p.king_face || 'calm');
  rider(ctx, { x: 470, y: 930, s: 2.85, dir: 1, phase: t * 0.4, gait: 'stand', who: 'subutai', face: f, weapon: 'notebook', pose: p.bubble ? 'idle' : 'write', cloth: '#1e3a8a' });
  if (p.notes_text) {   // his notebook, opened big, the note being written
    const k = popEase((t - 0.3) / 0.35); if (k > 0) { ctx.save(); ctx.translate(1300, 270); ctx.rotate(0.04); ctx.scale(k, k);
      ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -330, -170, 660, 340, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7'; rr(ctx, -310, -150, 300, 300, 8); ctx.fill(); rr(ctx, 10, -150, 300, 300, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(42,26,31,0.15)'; ctx.lineWidth = 2; for (let y = -110; y < 140; y += 36) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(-20, y); ctx.moveTo(20, y); ctx.lineTo(300, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(42,26,31,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-250, -60); ctx.lineTo(-90, -60); ctx.lineTo(-90, 60); ctx.lineTo(-250, 60); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(-130, 0); ctx.stroke();   // a little sketch of the walls
      const wipe = smooth(0.6, 2.6, t); ctx.save(); ctx.beginPath(); ctx.rect(10, -150, 300 * wipe + 2, 300); ctx.clip();
      fit(ctx, p.notes_text, 160, 0, 290, 290, { size: 40, color: '#1e3a8a', pad: 14 }); ctx.restore();
      ctx.restore(); } }
  if (p.label) tag(ctx, p.label, 520, 90, 520, 72, '#1e3a8a', '#ffffff', 34);
  if (p.bubble) bubble(ctx, 560, 300, p.bubble, popEase((t - 0.5) / 0.3), 'down', 520);
}

// ---------------------------------------------------------------------------------------------------------------
// mongol_ger: inside a round Mongol tent; slots like throne_hall (center = host, left, right)
// ---------------------------------------------------------------------------------------------------------------
function render_mongol_ger(ctx, t, p) {
  p = p || {}; const night = p.light === 'night', TY = -120;
  ctx.fillStyle = night ? '#5b4630' : '#e9d5a8'; ctx.fillRect(-40, -40, W + 80, H + 80);
  // lattice wall (khana)
  ctx.save(); ctx.beginPath(); ctx.rect(-40, 330, W + 80, 470); ctx.clip();
  ctx.strokeStyle = night ? '#9a3412' : '#c2410c'; ctx.lineWidth = 7; for (let x = -600; x < W + 600; x += 64) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x + 470, 800); ctx.moveTo(x + 470, 330); ctx.lineTo(x, 800); ctx.stroke(); }
  ctx.restore();
  // felt band + roof poles to the crown
  ctx.fillStyle = night ? '#7c5a3a' : '#f5e6c4'; ctx.fillRect(-40, -40, W + 80, 370);
  ctx.strokeStyle = night ? '#b45309' : '#ea580c'; ctx.lineWidth = 9; for (let i = 0; i <= 26; i++) { const x = -300 + i * 96; ctx.beginPath(); ctx.moveTo(960 + (x - 960) * 0.18, TY + 160); ctx.lineTo(x, 335); ctx.stroke(); }
  ctx.fillStyle = night ? '#1e1b4b' : '#bae6fd'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(960, TY + 140, 210, 80, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(960, TY + 140); ctx.lineTo(960 + Math.cos(a) * 205, TY + 140 + Math.sin(a) * 78); ctx.stroke(); }
  if (!night) { ctx.fillStyle = 'rgba(254,249,195,0.28)'; ctx.beginPath(); ctx.moveTo(780, TY + 180); ctx.lineTo(1140, TY + 180); ctx.lineTo(1260, 900); ctx.lineTo(700, 900); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-40, 322, W + 80, 18); ctx.strokeRect(-40, 322, W + 80, 18);
  // painted chests and hangings
  for (const [x, w] of [[90, 220], [1610, 220]]) { ctx.fillStyle = '#ea580c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, x, 640, w, 160, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#1e40af'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + w / 2, 720, 18 + i * 16, 0, TAU); ctx.stroke(); } }
  ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, 380, 380, 180, 230, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.strokeRect(400, 400, 140, 190); ctx.beginPath(); ctx.moveTo(470, 420); ctx.lineTo(470, 570); ctx.moveTo(420, 495); ctx.lineTo(520, 495); ctx.stroke();
  tug(ctx, 1470, 800, 380, t, 0.9);
  // floor carpets
  ctx.fillStyle = night ? '#3f2a1d' : '#78350f'; ctx.fillRect(-40, 800, W + 80, 320);
  ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, 930, 820, 120, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, 930, 740, 96, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#1e40af'; ctx.lineWidth = 6; for (let i = -5; i <= 5; i++) { const x = 960 + i * 120; ctx.beginPath(); ctx.moveTo(x - 30, 930); ctx.lineTo(x, 905); ctx.lineTo(x + 30, 930); ctx.lineTo(x, 955); ctx.closePath(); ctx.stroke(); }
  // the stove with its pipe through the roof
  const SX = 1240; ctx.fillStyle = '#374151'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(SX - 16, -40, 32, 760); ctx.strokeRect(SX - 16, -40, 32, 760);
  rr(ctx, SX - 80, 700, 160, 130, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f97316'; rr(ctx, SX - 46, 742, 92, 50, 8); ctx.fill();
  const fl = NP() && NP().drawFlame; if (fl) fl(ctx, SX, 790, 0.18, t, 3);
  if (night) { const gl = ctx.createRadialGradient(SX, 760, 10, SX, 760, 520); gl.addColorStop(0, 'rgba(253,186,116,0.4)'); gl.addColorStop(1, 'rgba(253,186,116,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); }
  // the three people
  const C = slot(ctx, p, 'center', 'subutai', 960, 850, 2.5, 1, t, { face: 'calm', ph: 0.3 });
  // low table with bowls of mare's milk
  ctx.fillStyle = '#c2410c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, 760, 880, 400, 40, 8); ctx.fill(); ctx.stroke(); ctx.fillRect(790, 920, 20, 50); ctx.strokeRect(790, 920, 20, 50); ctx.fillRect(1110, 920, 20, 50); ctx.strokeRect(1110, 920, 20, 50);
  for (const x of [840, 960, 1080]) { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, 876, 36, 12, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 36, 876); ctx.quadraticCurveTo(x, 920, x + 36, 876); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fefce8'; ctx.beginPath(); ctx.ellipse(x, 876, 28, 8, 0, 0, TAU); ctx.fill(); }
  const L = slot(ctx, p, 'left', 'king', 430, 990, 2.75, 1, t, { face: 'sus' }), R = slot(ctx, p, 'right', 'mongol', 1530, 990, 2.75, -1, t, { face: 'smug', ph: 1 });
  if (p.bubble) { const from = p.bubble_from || 'center', k = popEase((t - (p.enter ? 1.3 : 0.4)) / 0.25);
    const at = from === 'left' && L ? [Math.max(380, L.x), 330] : from === 'right' && R ? [Math.min(1540, R.x), 330] : [960, 240];
    bubble(ctx, at[0], at[1], p.bubble, k, 'down', 540); }
}

// ---------------------------------------------------------------------------------------------------------------
// bokh_wrestling: Olaf vs the Mongol champion in a ring of spectators
// ---------------------------------------------------------------------------------------------------------------
function render_bokh_wrestling(ctx, t, p) {
  p = p || {}; const phase = ['grapple', 'throw', 'hug'].includes(p.phase) ? p.phase : 'grapple';
  const lift = phase === 'throw' ? smooth(0.7, 1.3, t) : 0, toss = phase === 'throw' ? clamp((t - 1.5) / 0.55) : 0, landed = phase === 'throw' && t > 2.05, LT = 2.05;
  const shock = phase === 'throw' && t > 1.4 && t < 2.6, quake = landed && t < LT + 0.35 ? (1 - (t - LT) / 0.35) * 14 : 0;
  ctx.save(); ctx.translate(Math.sin(t * 70) * quake, Math.cos(t * 50) * quake * 0.5);
  steppe(ctx, t, { hy: 520, sky: ['#38bdf8', '#e0f2fe'], ground: ['#a3b55a', '#6b7f3a'], hills: '#7c8a4a' });
  for (const [x, s] of [[200, 0.8], [1780, 0.7]]) { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, 520, 110 * s, 30 * s, 0, Math.PI, 0); ctx.lineTo(x + 110 * s, 520); ctx.lineTo(x + 110 * s, 470); ctx.quadraticCurveTo(x, 380 * (1 / s) * s, x - 110 * s, 470); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // gers in the distance
  tug(ctx, 520, 600, 260, t, 0.8); tug(ctx, 1400, 600, 260, t + 1, 0.8);
  // back row of spectators
  for (let i = 0; i < 11; i++) { const x = 140 + i * 165, cheer = !shock; person(ctx, i % 3 ? 'mongol' : 'citizen', { x, y: 690 + (i % 2) * 16, s: 1.05, dir: x < 960 ? 1 : -1, face: shock ? 'panic' : i % 2 ? 'delight' : 'rage', pose: cheer ? 'cheer' : 'idle', phase: t * 1.5 + i, weapon: 'none' }); }
  ctx.fillStyle = '#c9b77a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(960, 900, 680, 130, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const OX = 790, CX = 1130, sway = phase === 'grapple' ? Math.sin(t * 2.2) * 40 : 0;
  if (phase === 'grapple') {
    for (let i = 0; i < 3; i++) dust(ctx, 960 + sway + (i - 1) * 90, 870, 30 + Math.sin(t * 5 + i) * 8, 0.35);
    person(ctx, 'champion', { x: CX + sway - 20, y: 930, s: 2.9, dir: -1, face: 'rage', pose: 'grapple', phase: t * 0.8 + 0.5 });
    person(ctx, 'olaf', { x: OX + sway + 20, y: 930, s: 2.85, dir: 1, face: 'rage', pose: 'grapple', phase: t * 0.8 });
    burst(ctx, 960 + sway, 380, p.burst_text || 'GRRR!', popEase((t - 0.4) / 0.2) * 0.8, '#fde047', '#b91c1c');
  } else if (phase === 'throw') {
    const ox = OX + 40; person(ctx, 'olaf', { x: ox, y: 930, s: 2.85, dir: 1, face: t > LT ? 'delight' : 'rage', pose: lift > 0 && toss < 1 ? 'carry' : 'cheer', phase: t * 0.8 });
    if (t < 0.7) person(ctx, 'champion', { x: CX - 40, y: 930, s: 2.9, dir: -1, face: 'rage', pose: 'grapple', phase: t });
    else if (!landed) {   // lifted overhead, then thrown in an arc
      const hx = lerp(ox + 10, 1500, toss), hy = lerp(930 - 400 * lift, 950, toss) - Math.sin(Math.PI * toss) * 260;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-Math.PI / 2 + toss * 4.2); person(ctx, 'champion', { x: 0, y: 0, s: 2.9, dir: -1, face: 'dizzy', pose: 'flail', phase: t * 3, shadow: false }); ctx.restore();
    } else {
      ctx.save(); ctx.translate(1450, 935); ctx.rotate(1.52); person(ctx, 'champion', { x: 0, y: 0, s: 2.9, dir: -1, face: 'ko', pose: 'idle', phase: 0, shadow: false }); ctx.restore();
      poof(ctx, 1640, 935, 1.8, clamp((t - LT) / 0.6)); burst(ctx, 1560, 520, p.burst_text || 'WHAM!', popEase((t - LT) / 0.15) * (1 - Math.max(0, t - LT - 0.7) / 0.3));
    }
  } else {
    person(ctx, 'champion', { x: 1030, y: 930, s: 2.9, dir: -1, face: 'delight', pose: 'hug', phase: t });
    person(ctx, 'olaf', { x: 885, y: 930, s: 2.85, dir: 1, face: 'delight', pose: 'hug', phase: t + 0.4 });
    for (let i = 0; i < 6; i++) { const a = (t * 0.5 + i / 6) % 1, x = 960 + Math.sin(i * 2.3 + a * 6) * 160, y = 520 - a * 380; ctx.save(); ctx.translate(x, y); ctx.scale(1.4 - a * 0.6, 1.4 - a * 0.6); ctx.globalAlpha = 1 - a;
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -6, -16, -30, 0, -14); ctx.bezierCurveTo(16, -30, 30, -6, 0, 14); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // front spectators at the edges
  person(ctx, 'mongol', { x: 90, y: 1060, s: 2.0, dir: 1, face: shock ? 'panic' : 'delight', pose: shock ? 'idle' : 'cheer', phase: t * 1.4, weapon: 'none' });
  person(ctx, 'soldier', { x: 1830, y: 1060, s: 2.0, dir: -1, face: phase === 'throw' && t > LT ? 'delight' : 'terrified', pose: phase === 'throw' && t > LT ? 'cheer' : 'idle', phase: t * 1.3 });
  if (p.label) tag(ctx, p.label, 960, 90, 520, 72, '#b91c1c', '#ffffff', 34);
  ctx.restore();
  if (p.bubble) bubble(ctx, p.bubble_from === 'champion' ? 1200 : 760, 330, p.bubble, popEase((t - 0.4) / 0.3), 'down', 520);
}

// ---------------------------------------------------------------------------------------------------------------
// golden_gate_table: treaty table in front of the Golden Gate, the Mongol army behind
// ---------------------------------------------------------------------------------------------------------------
function render_golden_gate_table(ctx, t, p) {
  p = p || {}; const phase = ['signing', 'dagger', 'standoff'].includes(p.phase) ? p.phase : 'signing';
  const tense = phase === 'standoff' ? 0.18 + 0.06 * Math.sin(t * 4) : 0;
  steppe(ctx, t, { hy: 640, sky: ['#93c5fd', '#fef3c7'], ground: ['#c9a96a', '#9a7b45'], clouds: true });
  // the Golden Gate (left): white marble, three arches, golden doors
  const GX = 120, GW = 760, GT = 200, GB = 700;
  ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(GX, GT, GW, GB - GT); ctx.strokeRect(GX, GT, GW, GB - GT);
  ctx.fillStyle = '#e7e5e4'; ctx.fillRect(GX - 30, GT - 50, GW + 60, 56); ctx.strokeRect(GX - 30, GT - 50, GW + 60, 56);
  for (const [cx, w, h] of [[GX + GW / 2, 230, 380], [GX + 120, 120, 250], [GX + GW - 120, 120, 250]]) {
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(cx - w / 2, GB); ctx.lineTo(cx - w / 2, GB - h + w / 2); ctx.arc(cx, GB - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(cx + w / 2, GB); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, GB - h + 10); ctx.lineTo(cx, GB); ctx.stroke(); for (let y = GB - h + w / 2 + 30; y < GB; y += 60) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + 10, y); ctx.lineTo(cx + w / 2 - 10, y); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 6; }
  fit(ctx, 'PORTA AUREA', GX + GW / 2, GT - 22, 420, 44, { size: 30, color: '#a16207', pad: 6 });
  // the Mongol army behind (right)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) { const x = 980 + i * 52 + (r % 2) * 26, y = 600 + r * 30, raise = phase === 'standoff' ? smooth(0.1 + i * 0.03 + r * 0.1, 0.4 + i * 0.03 + r * 0.1, t) > 0.5 : false; tinyRider(ctx, x, y, 0.26 + r * 0.05, t * 0.3, r * 40 + i, r ? '#4a2e17' : '#5c3d22', raise); }
  tug(ctx, 1260, 640, 200, t, 0.7); tug(ctx, 1700, 640, 200, t + 1, 0.7);
  if (tense) { ctx.fillStyle = `rgba(127,29,29,${tense.toFixed(2)})`; ctx.fillRect(0, 0, W, H); }
  // notary behind the table, trembling
  const tremble = Math.sin(t * 52) * (phase === 'signing' ? 3 : 5);
  person(ctx, 'notary', { x: 960 + tremble, y: 900, s: 1.9, dir: 1, face: phase === 'dagger' && t > 1.4 ? 'dizzy' : 'terrified', pose: 'idle', phase: t * 2 });
  // the table: cloth, treaty, quill & ink, a sandwich on a plate
  ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, 620, 770, 680, 46, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(640, 812); ctx.lineTo(1280, 812); ctx.lineTo(1260, 900); ctx.lineTo(660, 900); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(660, 880); ctx.lineTo(1260, 880); ctx.stroke();
  ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.save(); ctx.translate(920, 762); ctx.rotate(-0.05); rr(ctx, -110, -26, 220, 44, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-90, -14 + i * 10); ctx.lineTo(70, -14 + i * 10); ctx.stroke(); }
  const signed = phase !== 'signing' ? 1 : smooth(1.1, 2.0, t); if (signed > 0) { ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 20 * signed; i++) { const u = i / 20; ctx.lineTo(-40 + u * 110, 10 + Math.sin(u * 18) * 6); } ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#1f2937'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rr(ctx, 1060, 742, 30, 26, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(1190, 765, 70, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();   // plate
  for (const [dy, c, h] of [[-6, '#d97706', 12], [-16, '#16a34a', 6], [-22, '#dc2626', 6], [-32, '#d97706', 12]]) { ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; rr(ctx, 1140, 765 + dy - h, 100, h, 6); ctx.fill(); ctx.stroke(); }
  if (phase === 'signing' && t > 1.9 && t < 3.2) { const k = popEase((t - 1.9) / 0.25); ctx.fillStyle = '#fde047'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 2; ctx.beginPath(); ctx.arc(930 + Math.cos(a) * 80 * k, 740 + Math.sin(a) * 40 * k, 6, 0, TAU); ctx.fill(); } }
  // left / right people (default the king and Subutai)
  const L = slot(ctx, p, 'left', 'king', 420, 990, 2.6, 1, t, { face: phase === 'dagger' && t > 0.8 ? 'terrified' : phase === 'standoff' ? 'nervous' : 'smug', pose: phase === 'signing' && t > 1.0 && t < 2.1 ? 'write' : 'idle', weapon: phase === 'signing' ? 'scroll' : undefined });
  const R = slot(ctx, p, 'right', 'subutai', 1500, 990, 2.6, -1, t, { face: phase === 'standoff' ? 'calm' : phase === 'dagger' && t > 1.4 ? 'curious' : 'calm', pose: phase === 'standoff' ? 'pointup' : 'idle' });
  if (phase === 'dagger') {   // a fake soldier draws a dagger and lunges; Olaf flies in and tackles him
    const lunge = smooth(0.5, 1.2, t), hitT = 1.35, ax = lerp(1780, 760, lunge), tackled = t > hitT;
    if (!tackled) person(ctx, 'mongol', { x: ax, y: 980, s: 2.1, dir: -1, face: 'rage', pose: lunge > 0 && lunge < 1 ? 'run' : 'fight', phase: t * 2, weapon: 'dagger' });
    const ox = tackled ? lerp(760, 1100, smooth(hitT, hitT + 0.5, t)) : lerp(-250, 760, smooth(0.8, hitT, t)), oy = tackled ? 990 : 980 - Math.sin(Math.PI * smooth(0.8, hitT, t)) * 260;
    if (t > 0.8 && !tackled) { ctx.save(); ctx.translate(ox, oy); ctx.rotate(0.5); person(ctx, 'olaf', { x: 0, y: 0, s: 2.2, dir: 1, face: 'rage', pose: 'push', phase: t, weapon: 'none' }); ctx.restore(); }
    if (tackled) { const d = t - hitT; ctx.save(); ctx.translate(ox + 130, 1000); ctx.rotate(1.5); person(ctx, 'mongol', { x: 0, y: 0, s: 2.1, dir: -1, face: 'ko', pose: 'idle', phase: 0, weapon: 'none', shadow: false }); ctx.restore();
      person(ctx, 'olaf', { x: ox, y: 990, s: 2.2, dir: 1, face: 'rage', pose: 'push', phase: t });
      const dx = 900 + d * 700, dy = 700 - 900 * d + 1500 * d * d; if (dy < 1000) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(d * 18); ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(44, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#78350f'; ctx.fillRect(-16, -5, 16, 10); ctx.restore(); }
      if (d < 0.9) { for (let i = 0; i < 4; i++) dust(ctx, ox + 60 + i * 50, 980 - i * 10, 40 + d * 40, 0.5 * (1 - d / 0.9)); burst(ctx, ox + 120, 640, p.burst_text || 'TACKLE!', popEase(d / 0.15) * (1 - Math.max(0, d - 0.6) / 0.3)); } }
  }
  if (phase === 'standoff') {   // a front line of archers draws on the table
    for (let i = 0; i < 4; i++) person(ctx, 'mongol', { x: 1640 + i * 90, y: 900 + (i % 2) * 30, s: 1.6, dir: -1, face: 'angry', pose: 'aim', draw: 1, weapon: 'bow' });
    person(ctx, 'olaf', { x: 200, y: 980, s: 2.1, dir: 1, face: 'rage', pose: 'cheer', phase: 0.25 });
    popLabel(ctx, p.label || '50,000 BOWS', 1400, 120, popEase((t - 0.5) / 0.3), '#7c2d12', '#ffffff', 0.04, 460, 100, 56);
  } else if (p.label) tag(ctx, p.label, 1400, 110, 520, 72, '#7c2d12', '#ffffff', 34);
  if (p.bubble) { const from = p.bubble_from || 'left', k = popEase((t - 0.4) / 0.25), at = from === 'right' && R ? [Math.min(1500, R.x), 420] : from === 'center' ? [960, 360] : L ? [Math.max(420, L.x), 420] : [960, 360];
    bubble(ctx, at[0], at[1], p.bubble, k, 'down', 520); }
}

export default {
  name: 'Byzantium vs Mongols II (Claude)',
  scenes: [
    { id: 'refugees_gate', name_vi: 'Dân Tị Nạn Vào Thành', dur: DUR,
      doc: 'The city gate stands open: a stream of refugees walks in from the right (bundles on their backs, kids, old people, an ox cart), chickens running around, guards waving them in, villages smoking far away. params counter (number: a wooden board counts up to it), counter_label (default "REFUGEES"), label, bubble.',
      params: {}, render: render_refugees_gate },
    { id: 'aqueduct_cut', name_vi: 'Cắt Cầu Dẫn Nước', dur: DUR,
      doc: 'The Valens aqueduct (two tiers of stone arches, water flowing on top to the city on the left). Mongol riders haul on ropes and two axemen hack a pier; at about 40 % of the line one span crashes down (CRASH!, dust), the water gushes out of the break and the city fountain dries up (a citizen with a bucket looks shocked). params stamp_text (default "NO MORE WATER", "" hides it), crash_text, label, bubble.',
      params: {}, render: render_aqueduct_cut },
    { id: 'basilica_cistern', name_vi: 'Bể Chứa Nước Ngầm', dur: DUR,
      doc: 'The Basilica Cistern: a dark underground hall, hundreds of stone columns in rows mirrored in the still water, drips making ripples; the king on a wooden walkway holds up a torch and gazes in awe. params king_face (default "starstruck"), left (a cast member beside him, e.g. "chancellor"), left_face, label, bubble, bubble_from (king|left).',
      params: {}, render: render_basilica_cistern },
    { id: 'subutai_hill', name_vi: 'Subutai Trên Đồi', dur: DUR,
      doc: 'Subutai (Mongol general: long thin beard, tall pointed fur hat, dark-blue deel with gold trim, calm eyes) sits on his pony on a hill at sunset, a horsetail standard beside him, looking down at the city smoking below and writing in his notebook. params notes_text (the note: the open notebook appears big and the words are written in), face (calm|curious|smug|...), bubble (when he speaks), label.',
      params: {}, render: render_subutai_hill },
    { id: 'mongol_ger', name_vi: 'Trong Lều Mông Cổ', dur: DUR,
      doc: 'Inside a round Mongol ger: red lattice walls, roof poles to the round crown with a beam of light, painted chests, a stove with its pipe through the roof, red patterned carpet, a low table with bowls of mare\'s milk. Laid out like throne_hall: center (host, default "subutai"), left (default "king"), right (default "mongol"); cast codes king|olaf|subutai|mongol|mongol_envoy|champion|notary|general|chancellor|soldier|envoy|citizen|none; center_face / left_face / right_face, left_mode / right_mode (idle|cheer|slash), enter (left|right), bubble, bubble_from (center|left|right), light (day|night).',
      params: {}, render: render_mongol_ger },
    { id: 'bokh_wrestling', name_vi: 'Đấu Vật Bökh', dur: DUR,
      doc: 'Mongol wrestling on the steppe: a ring of cheering spectators, gers and standards behind; Olaf against the big Mongol champion (red and gold). phase: "grapple" (locked together, swaying, dust, GRRR!) | "throw" (Olaf lifts the champion overhead and throws him, WHAM!, poof, the crowd gasps then cheers) | "hug" (the two hug, hearts float up). params burst_text, label, bubble, bubble_from (olaf|champion).',
      params: { phase: 'grapple' }, render: render_bokh_wrestling },
    { id: 'golden_gate_table', name_vi: 'Bàn Ký Kết Cổng Vàng', dur: DUR,
      doc: 'A treaty table in front of the Golden Gate (white marble, golden doors), the Mongol army lined up behind on the right; a trembling notary behind the table with the treaty, quill and a sandwich on a plate. Like throne_hall: left (default "king"), right (default "subutai"), left_face / right_face, bubble, bubble_from (left|right|center). phase: "signing" (the king signs, sparkles) | "dagger" (a fake soldier draws a dagger and lunges at the king, Olaf flies in and tackles him, TACKLE!) | "standoff" (the whole army raises its bows, archers aim at the table, red tension, label default "50,000 BOWS").',
      params: { phase: 'signing' }, render: render_golden_gate_table },
  ],
};
