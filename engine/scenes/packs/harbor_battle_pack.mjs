// Claude: harbor battle scenes for sea sieges (#140-#142).
//  chain_bottleneck_fire  - top-down: an iron chain jams the enemy fleet in a narrow strait, then the jam catches fire
//  pier_shield_wall       - side view on a harbor pier: shield wall holds / pushes / routs the enemy (phase)
//  viking_bonus_payout    - the ruler pours a chest of gold into a line of happy Viking mercenaries
import { W, H, INK, FONT, clamp, ease, back, hash, rr, sailor, flame, stamp, bubble } from './naval_fire_pack.mjs';

const TAU = Math.PI * 2;

function tag(ctx, text, x, y, bg, fg = '#fff', size = 30) {
  ctx.save(); ctx.font = `900 ${size}px ${FONT}`; const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, x - w / 2, y - size * 0.85, w, size * 1.7, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 2); ctx.restore();
}

function burst(ctx, x, y, text, k, col = '#fde047') {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.08);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i < 24; i++) { const r = i % 2 ? 70 : 125, a = i / 24 * TAU; ctx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = `900 54px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}

function splash(ctx, x, y, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#bfdbfe'; ctx.strokeStyle = '#eff6ff'; ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, d = 30 + 110 * k; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.3, 9 * (1 - k) + 4, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(x, y, 40 + 60 * k, 12 + 8 * k, 0, 0, TAU); ctx.stroke(); ctx.restore();
}

// ---------- top-down ship ----------
function topShip(ctx, x, y, len, rot, sail, cross, burnK, t, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; // oars
  for (let i = 0; i < 5; i++) { const ox = -len * 0.3 + i * len * 0.15, sw = Math.sin(t * 6 + seed + i) * 4; ctx.beginPath(); ctx.moveTo(ox, -len * 0.12); ctx.lineTo(ox + sw, -len * 0.24); ctx.moveTo(ox, len * 0.12); ctx.lineTo(ox + sw, len * 0.24); ctx.stroke(); }
  ctx.fillStyle = burnK > 0.6 ? '#3f2a1d' : '#92400e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(len / 2 + 10, 0); ctx.quadraticCurveTo(len * 0.25, -len * 0.16, -len / 2, -len * 0.12); ctx.lineTo(-len / 2, len * 0.12); ctx.quadraticCurveTo(len * 0.25, len * 0.16, len / 2 + 10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = sail; ctx.lineWidth = 3; ctx.fillRect(-len * 0.06, -len * 0.2, len * 0.14, len * 0.4); ctx.strokeRect(-len * 0.06, -len * 0.2, len * 0.14, len * 0.4);
  if (cross) { ctx.fillStyle = cross; ctx.fillRect(-len * 0.01, -len * 0.18, len * 0.04, len * 0.36); ctx.fillRect(-len * 0.06, -len * 0.025, len * 0.14, len * 0.05); }
  ctx.restore();
  if (burnK > 0) { flame(ctx, x - 6, y + 8, 0.32 * burnK + 0.08, t, seed); flame(ctx, x + 22, y + 10, 0.22 * burnK, t, seed + 3); }
}

function smokePuff(ctx, x, y, r, a) { ctx.fillStyle = `rgba(41,37,36,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

function renderBottleneck(ctx, t, p) {
  const chainX = 1290, chainTop = 340, chainBot = 745;
  // water
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#1e40af'); g.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(191,219,254,.25)'; ctx.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const x = (hash(i) * W + t * 30) % W, y = hash(i + 50) * H; ctx.beginPath(); ctx.arc(x, y, 18, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  // shores: open sea on the left, narrow strait at the chain, harbor + city on the right
  const shoreY = x => x < chainX ? 60 + 280 * Math.pow(x / chainX, 1.6) : chainTop - 10;
  const shoreB = x => x < chainX ? 1020 - 285 * Math.pow(x / chainX, 1.6) : chainBot + 10;
  for (const top of [true, false]) {
    ctx.fillStyle = '#e9c98b'; ctx.beginPath(); ctx.moveTo(0, top ? 0 : H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, top ? shoreY(x) + 14 : shoreB(x) - 14);
    ctx.lineTo(W, top ? 0 : H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, top ? 0 : H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, top ? shoreY(x) : shoreB(x));
    ctx.lineTo(W, top ? 0 : H); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // city on the right bank
  ctx.fillStyle = '#d6d3d1'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) { const bx = 1560 + (i % 3) * 120, by = (i < 3 ? 70 : 880) + (i % 2) * 40; rr(ctx, bx, by, 90, 80, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(bx + 45, by + 40, 26, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d6d3d1'; }
  // Byzantine ships safe behind the chain
  [[1480, 470], [1520, 610], [1700, 540]].forEach(([x, y], i) => topShip(ctx, x, y, 150, Math.PI, '#7c3aed', '#facc15', 0, t, i * 9));

  // enemy fleet: start in open sea, sail right and jam against the chain
  const ships = [];
  for (let c = 0; c < 6; c++) {
    const fx = chainX - 95 - c * 118, top = shoreY(fx) + 55, bot = shoreB(fx) - 55, n = Math.max(2, Math.floor((bot - top) / 95) + 1);
    for (let r = 0; r < n; r++) ships.push({ fx, fy: top + (bot - top) * (n === 1 ? 0.5 : r / (n - 1)), c, s: c * 7 + r });
  }
  const move = ease(t / 2.0), jam = clamp((t - 1.6) / 0.6);
  for (const s of ships) {
    const lag = s.c * 0.08 + hash(s.s) * 0.1;
    const m = ease((t - lag) / 2.0);
    const x = s.fx - 520 * (1 - m) + Math.sin(t * 14 + s.s) * 6 * jam;
    const y = s.fy + (hash(s.s + 3) - 0.5) * 30 * (1 - m) + Math.cos(t * 12 + s.s) * 4 * jam;
    const rot = (hash(s.s + 7) - 0.5) * 0.5 * jam;
    const burnK = clamp((t - 2.0 - s.c * 0.32 - hash(s.s) * 0.25) / 0.8);
    s.x = x; s.y = y; s.b = burnK;
    topShip(ctx, x, y, 128, rot, '#f8fafc', '#dc2626', burnK, t, s.s);
  }
  // smoke over the burning jam
  for (const s of ships) if (s.b > 0.3) for (let k = 0; k < 2; k++) { const ph = (t * 0.6 + hash(s.s + k)) % 1; smokePuff(ctx, s.x - ph * 140, s.y - 30 - ph * 60, 20 + ph * 40, 0.45 * (1 - ph) * s.b); }

  // chain towers + chain
  const sag = 18 + 10 * jam;
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
  for (let i = 0; i <= 26; i++) {
    const k = i / 26, y = chainTop + (chainBot - chainTop) * k, x = chainX - Math.sin(k * Math.PI) * sag + (i % 2 ? 0 : 2);
    ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 7 : 11, i % 2 ? 11 : 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  for (const y of [chainTop - 25, chainBot + 25]) { ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(chainX, y, 44, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(chainX, y, 22, 0, TAU); ctx.fill(); }
  tag(ctx, (p && p.chain_label) || 'IRON CHAIN', chainX + 130, chainTop + 40, '#334155', '#fff', 28);

  // labels
  if (t > 1.7) {
    const n = Math.round(200 * ease((t - 1.7) / 1.0));
    const txt = ((p && p.jam_text) || '200 SHIPS STUCK').replace(/\d+/, m => String(Math.min(+m, Math.round(+m * ease((t - 1.7) / 1.0)))));
    ctx.save(); ctx.translate(470, 140); ctx.scale(back((t - 1.7) / 0.35), back((t - 1.7) / 0.35)); tag(ctx, txt, 0, 0, '#dc2626', '#fff', 40); ctx.restore();
  }
  if (t > 3.3) stamp(ctx, (p && p.stamp_text) || 'TRAFFIC JAM ON FIRE!', 760, 960, back((t - 3.3) / 0.3), '#fde047', INK, -0.05);
}

// ---------- side view soldiers ----------
function shieldman(ctx, x, y, s, t, seed, hit) {
  hit *= s;
  sailor(ctx, x, y, s, { body: '#6d28d9', helm: '#94a3b8', face: 'calm', arm: 0.2 });
  ctx.save(); ctx.translate(x + 26 * s + hit, y - 50 * s); ctx.scale(s, s);
  ctx.fillStyle = '#7c3aed'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, -14, -58, 30, 112, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(-2, -42, 6, 78); ctx.fillRect(-10, -12, 22, 6);
  ctx.restore();
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 90 * s); ctx.lineTo(x + 70 * s, y - 140 * s); ctx.stroke();
}

function crusader(ctx, x, y, s, dir, face, t, seed, run) {
  const bob = run ? Math.abs(Math.sin(t * 16 + seed)) * 10 : 0;
  sailor(ctx, x, y - bob, s, { body: '#f8fafc', helm: '#9ca3af', face, arm: run ? 1 : 0.4 + 0.2 * Math.sin(t * 10 + seed), dir });
  ctx.fillStyle = '#dc2626'; ctx.fillRect(x - 4 * s, y - bob - 36 * s, 8 * s, 30 * s); ctx.fillRect(x - 12 * s, y - bob - 26 * s, 24 * s, 7 * s);
}

function viking(ctx, x, y, s, dir, t, seed, { face = 'grin', arm = 0.5, axe = true, beard = '#ea580c', body = '#92400e' } = {}) {
  sailor(ctx, x, y, s, { body, helm: '#94a3b8', face, arm, dir });
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#f5f5f4';
  ctx.beginPath(); ctx.moveTo(-20, -76); ctx.quadraticCurveTo(-40, -86, -38, -108); ctx.quadraticCurveTo(-30, -90, -14, -86); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -76); ctx.quadraticCurveTo(40, -86, 38, -108); ctx.quadraticCurveTo(30, -90, 14, -86); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = beard; ctx.beginPath(); ctx.moveTo(-18, -52); ctx.quadraticCurveTo(0, -18, 20, -52); ctx.quadraticCurveTo(0, -42, -18, -52); ctx.fill(); ctx.stroke();
  if (axe) { ctx.save(); ctx.translate(14, -34); ctx.rotate(-0.6 - arm * 1.6); ctx.fillStyle = '#78350f'; ctx.fillRect(-3, 20, 7, 46); ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(0, 58); ctx.quadraticCurveTo(26, 52, 26, 78); ctx.lineTo(2, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

function renderPier(ctx, t, p) {
  const phase = (p && p.phase) || 'hold';
  const deckY = 880; const S = 1.9;
  // burning night sky
  const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#1c0a1a'); g.addColorStop(0.7, '#7c2d12'); g.addColorStop(1, '#ea580c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // burning ships on the horizon
  [[260, 560], [720, 575], [1180, 550], [1640, 565]].forEach(([x, y], i) => {
    ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.moveTo(x - 150, y); ctx.lineTo(x + 150, y); ctx.lineTo(x + 110, y + 40); ctx.lineTo(x - 110, y + 40); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 4, y - 150, 8, 150);
    flame(ctx, x - 50, y + 4, 0.7, t, i * 3); flame(ctx, x + 40, y + 4, 0.55, t, i * 5 + 1);
  });
  // sea
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 600, W, H - 600);
  ctx.strokeStyle = 'rgba(251,146,60,.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) { const x = (hash(i) * W + t * 40) % W, y = 620 + hash(i + 9) * 440; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke(); }
  // pier: posts + planks
  ctx.fillStyle = '#57361f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let x = 40; x < W; x += 170) { ctx.fillRect(x, deckY + 20, 28, 200); ctx.strokeRect(x, deckY + 20, 28, 200); }
  ctx.fillStyle = '#a16207'; ctx.fillRect(0, deckY, W, 34); ctx.strokeRect(-5, deckY, W + 10, 34);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x, deckY + 34); ctx.stroke(); }

  // wall position
  let wallX = 640;
  if (phase === 'push') wallX = 560 + 420 * ease((t - 0.8) / 2.6);
  if (phase === 'rout') wallX = 520;
  const hitPulse = phase === 'hold' ? Math.max(0, Math.sin(t * 5.5)) : 0;

  // enemies
  const N = 12;
  for (let i = N - 1; i >= 0; i--) {
    const row = i % 2, col = Math.floor(i / 2);
    let x = wallX + 190 + col * 190 + row * 80, y = deckY + 4 - row * 40, dir = -1, face = 'scream', run = false, s = (1.15 - row * 0.1) * S;
    if (phase === 'hold') x -= hitPulse * (col === 0 ? 20 : 8) * (1 - col * 0.1);
    if (phase === 'push' && col <= 2) {
      // front ranks get shoved off the pier into the sea
      const fk = clamp((t - 1.4 - col * 0.55 - row * 0.2) / 0.7);
      if (fk > 0) { x += 120 * fk; y += fk * fk * 320; }
      if (fk >= 1) { splash(ctx, x, 1000, clamp((t - 2.1 - col * 0.55 - row * 0.2) / 0.6)); continue; }
    }
    if (phase === 'rout') {
      dir = 1; run = true;
      const go = clamp((t - 0.5 - hash(i) * 0.4) / 2.5);
      x += go * 900; face = 'scream';
      // the ones reaching the fire jump into the sea
      if (x > 1500) { const jk = clamp((x - 1500) / 240); y += jk * jk * 330; if (jk >= 1) { continue; } }
    }
    ctx.save(); if (y > deckY + 40) ctx.globalAlpha = clamp(1 - (y - deckY - 40) / 240); crusader(ctx, x, y, s, dir, face, t, i, run); ctx.restore();
  }
  if (phase === 'rout') for (let i = 0; i < 5; i++) splash(ctx, 1580 + i * 60, 1010, ((t * 0.9 + i * 0.23) % 1));

  // flame wall at the end of the pier (rout)
  if (phase === 'rout') for (let i = 0; i < 6; i++) flame(ctx, 1660 + i * 55, deckY + 10, 1.9 + 0.3 * Math.sin(i), t, i * 7);

  // shield wall (3 ranks)
  for (let r = 2; r >= 0; r--) for (let k = 0; k < 2; k++) {
    const x = wallX - r * 150 - k * 60, y = deckY + 4 - k * 40;
    shieldman(ctx, x, y, (1.15 - k * 0.1) * S, t, r * 2 + k, phase === 'hold' ? -hitPulse * 6 : 0);
  }
  // vikings charging in from the left (rout)
  if (phase === 'rout') for (let i = 0; i < 5; i++) {
    const vx = -300 + i * 190 + 900 * ease((t - 0.2 - i * 0.15) / 1.6), vy = deckY + 4 - (i % 2) * 40;
    viking(ctx, vx, vy - Math.abs(Math.sin(t * 14 + i)) * 18, 2.3, 1, t, i, { arm: 0.5 + 0.5 * Math.sin(t * 12 + i) });
  }

  // labels
  const al = (p && p.ally_label) || '3,000 SHAREHOLDERS', el = (p && p.enemy_label) || '20,000 CRUSADERS';
  tag(ctx, al, Math.max(260, wallX - 150), 470, '#6d28d9');
  if (phase !== 'rout') tag(ctx, el, Math.min(1640, wallX + 640), 470, '#dc2626');
  const word = (p && p.clash_text) || (phase === 'hold' ? 'BONK!' : phase === 'push' ? 'SHOVE!' : 'CHARGE!');
  if (phase === 'hold') { const k = (t * 5.5 / Math.PI) % 2; if (t > 0.5 && k < 0.6) burst(ctx, wallX + 120, 640, word, back(k / 0.25) * 0.8); }
  else if (t > 0.6 && t < 2.4) burst(ctx, phase === 'rout' ? 760 : wallX + 120, 640, word, back((t - 0.6) / 0.3) * 0.85);
  if (p && p.cry && t > 1.2) bubble(ctx, phase === 'rout' ? 1250 : Math.max(330, wallX - 160), 370, p.cry, back((t - 1.2) / 0.3));
  const st = (p && p.stamp_text) || (phase === 'hold' ? 'NOT ON OUR PIER!' : phase === 'push' ? 'PUSHED INTO THE BAY!' : 'ENEMY ROUTED!');
  if (t > 3.2) stamp(ctx, st, W / 2, 170, back((t - 3.2) / 0.3), '#fde047', INK, -0.04);
}

// ---------- bonus payout ----------
function coin(ctx, x, y, r = 14) { ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); ctx.fill(); }

function renderPayout(ctx, t, p) {
  // warm hall
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#451a03'); g.addColorStop(1, '#78350f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) ctx.fillRect(140 + i * 300, 0, 120, 700);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 890, W, 190); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 890); ctx.lineTo(W, 890); ctx.stroke();
  // banner
  ctx.fillStyle = '#6d28d9'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, 60); ctx.lineTo(330, 60); ctx.lineTo(330, 330); ctx.lineTo(240, 290); ctx.lineTo(150, 330); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(232, 100, 16, 150); ctx.fillRect(190, 150, 100, 16);

  // the chest (overflowing)
  const cx = 470, cy = 900;
  ctx.save(); ctx.translate(cx, cy - 150); ctx.rotate(-0.22); ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -150, -150, 300, 150, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#facc15'; ctx.fillRect(-150, -90, 300, 16); ctx.restore();
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, cx - 150, cy - 150, 300, 150, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#facc15'; ctx.fillRect(cx - 150, cy - 90, 300, 14);
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(cx, cy - 150, 150, 50, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) coin(ctx, cx - 120 + (i % 6) * 48, cy - 165 - Math.floor(i / 6) * 20, 16);
  ctx.fillStyle = '#facc15'; ctx.fillRect(cx - 18, cy - 110, 36, 46); ctx.strokeRect(cx - 18, cy - 110, 36, 46);
  // the ruler with a shovel tossing coins
  const toss = Math.sin(t * 8);
  sailor(ctx, 220, 900, 2.9, { body: '#6d28d9', helm: '#facc15', face: 'grin', arm: 0.6 + 0.4 * toss });
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(175, 640); ctx.lineTo(185, 580); ctx.lineTo(205, 615); ctx.lineTo(220, 570); ctx.lineTo(235, 615); ctx.lineTo(255, 580); ctx.lineTo(265, 640); ctx.closePath(); ctx.fill(); ctx.stroke();

  // vikings in a line, each gets a stream of coins in turn
  const vik = [[820, 'OLAF'], [1080, ''], [1320, ''], [1550, ''], [1780, '']];
  vik.forEach(([vx, name], i) => {
    const t0 = 0.5 + i * 0.55, got = clamp((t - t0 - 0.5) / 0.3);
    // coins flying from the chest
    for (let k = 0; k < 6; k++) {
      const q = (t - t0 - k * 0.07) / 0.55;
      if (q > 0 && q < 1) { const x = cx + (vx - cx) * q, y = cy - 200 - Math.sin(q * Math.PI) * (260 + i * 30) + q * 40; coin(ctx, x, y, 13); }
    }
    const jump = got > 0 ? Math.abs(Math.sin((t - t0) * 9)) * 30 * (1 - clamp((t - t0 - 1.6) / 0.5)) : 0;
    const vs = i === 0 ? 3.0 : 2.5;
    viking(ctx, vx, 900 - jump, vs, -1, t, i, { face: got > 0 ? 'grin' : 'calm', arm: got > 0 ? 1 : 0.1, axe: false, beard: i % 2 ? '#fbbf24' : '#ea580c', body: i % 2 ? '#78716c' : '#92400e' });
    // helmet-full of gold
    if (got > 0) { for (let k = 0; k < 4; k++) coin(ctx, vx - 24 + k * 16, 900 - jump - vs * 90 - (k % 2) * 12, 13); }
    if (got > 0) tag(ctx, (p && p.bonus_text) || '+5%', vx, 900 - vs * 130 - 30 * ease(got), '#16a34a', '#fff', 30);
    if (name && t > 0.4) tag(ctx, name, vx, 950, '#1f2937', '#fff', 24);
  });
  if (t > 1.3) bubble(ctx, 860, 400, (p && p.bubble_text) || 'PAID ON TIME?!', back((t - 1.3) / 0.3));

  // progress bar at the top
  const k = ease((t - 0.5) / 2.6);
  ctx.fillStyle = '#1f2937'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, 560, 40, 800, 70, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#22c55e'; rr(ctx, 568, 48, 784 * k, 54, 16); ctx.fill();
  ctx.font = `900 34px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${(p && p.bar_label) || 'BONUS PAID'}: ${Math.round(k * 100)}%`, 960, 77);
  if (t > 3.3) stamp(ctx, (p && p.stamp_text) || 'BONUS PAID IN FULL!', 1330, 250, back((t - 3.3) / 0.3), '#fde047', INK, -0.05);
}

export default {
  name: 'Harbor battle',
  scenes: [
    {
      id: 'chain_bottleneck_fire', name_vi: 'Bẫy Xích Thắt Cổ Chai Rực Lửa', dur: 5,
      doc: 'top-down map of a narrow strait: an iron chain blocks the harbor mouth, the enemy fleet jams against it ship by ship, then the whole jam catches fire and smokes',
      params: { chain_label: 'IRON CHAIN', jam_text: '200 SHIPS STUCK', stamp_text: 'TRAFFIC JAM ON FIRE!' },
      render: renderBottleneck,
    },
    {
      id: 'pier_shield_wall', name_vi: 'Tường Khiên Giữ Bến Cảng', dur: 5,
      doc: 'side view on a wooden harbor pier (empty clash_text/stamp_text = phase defaults BONK!/SHOVE!/CHARGE! and NOT ON OUR PIER!/PUSHED INTO THE BAY!/ENEMY ROUTED!) at night with burning ships behind: phase "hold" = the shield wall blocks a jammed enemy column (BONK), "push" = the wall advances and shoves the front ranks into the sea, "rout" = Viking axemen charge in and the enemy runs into a wall of fire and jumps into the bay',
      params: { phase: 'hold', ally_label: '3,000 SHAREHOLDERS', enemy_label: '20,000 CRUSADERS', clash_text: '', cry: '', stamp_text: '' },
      render: renderPier,
    },
    {
      id: 'viking_bonus_payout', name_vi: 'Trả Thưởng Cho Lính Viking', dur: 4.5,
      doc: 'the ruler shovels gold from an overflowing chest into a line of Viking mercenaries one by one; each one jumps for joy with a +5% tag while a BONUS PAID bar fills to 100%',
      params: { bonus_text: '+5%', bubble_text: 'PAID ON TIME?!', bar_label: 'BONUS PAID', stamp_text: 'BONUS PAID IN FULL!' },
      render: renderPayout,
    },
  ],
};
