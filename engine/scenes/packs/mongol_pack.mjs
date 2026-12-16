// mongol_pack (Claude): Byzantium 1204 vs the Mongols, part 1 — mongol_wall_assault, horde_horizon, theodosian_walls, feigned_retreat.
// Flat look of the Napoleon-pack rig (EMPIRE_NP). Enemies go down one by one (fall_fx.mjs): hit -> recoil, X_X, topple, poof, stay down.
import { W, H, INK, FONT, TAU, clamp, lerp, smooth, popEase, hash, rr, fit, person, pony, rider, arrow, flyingArrow, dust, smoke, steppe, tug, stoneWall, tower, greekFire, tag, popLabel, bubble } from './mongol_common.mjs';
import { fallTimes, fallenCount, lastFall, topple, plunge, unhorse, drawFalling, fallCounter, poof } from './fall_fx.mjs';

const DUR = 4.5;
function counter(ctx, p, times, t, x = 1660, y = 150, label = 'MONGOLS DOWN') {
  if (!p.fallen_counter) return;
  const per = Math.max(1, +p.fallen_per || 1), base = +p.fallen_start || 0, n = fallenCount(times, t), lf = lastFall(times, t);
  fallCounter(ctx, x, y, p.fallen_label || label, base + n * per, lf < 0 ? 9 : t - lf);
}
const shakeAt = (times, t, amp = 7) => { let a = 0; for (const ft of times) { const d = t - ft; if (d >= 0 && d < 0.25) a = Math.max(a, (1 - d / 0.25) * amp); } return a; };

// ---------------------------------------------------------------------------------------------------------------
// mongol_wall_assault
// ---------------------------------------------------------------------------------------------------------------
const WALL_R = 640, TOP = 400, BASE = 905;   // wall face 0..640, walkway at y 400, foot at y 905
function wallSet(ctx, t, defenders) {
  steppe(ctx, t, { hy: 560, sky: ['#93c5fd', '#fde7c3'], ground: ['#c9a96a', '#9a7b45'] });
  for (const [x, k] of [[1500, 0], [1750, 1]]) for (let i = 0; i < 4; i++) { const a = (t * 0.25 + i * 0.25 + k * 0.1) % 1; ctx.fillStyle = `rgba(87,83,78,${(0.35 * (1 - a)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x + Math.sin(a * 5 + k) * 20, 520 - a * 300, 26 + a * 50, 0, TAU); ctx.fill(); }   // distant burning camps
  defenders && defenders();   // defenders stand on the walkway: the parapet hides their legs
  stoneWall(ctx, -30, TOP, WALL_R + 30, BASE - TOP);
  ctx.fillStyle = '#57534e'; ctx.fillRect(-30, TOP - 6, WALL_R + 30, 10);
  tower(ctx, 10, 250, 170, BASE - 250, t);
  ctx.fillStyle = 'rgba(42,26,31,0.18)'; ctx.fillRect(-30, BASE - 4, WALL_R + 60, 14);
}
function defender(ctx, x, o = {}) { person(ctx, o.who || 'archer', { x, y: TOP + 24, s: 1.45, dir: o.dir || 1, face: o.face || 'angry', pose: o.pose || 'idle', phase: o.phase || 0, draw: o.draw, weapon: o.weapon }); }

function assaultRiders(t, phase) {   // 3 rows of riders charging at the wall (left)
  const out = [], rows = [[705, 1.0, 5], [815, 1.2, 5], [930, 1.4, 4]];
  rows.forEach(([y, s, n], r) => { for (let i = 0; i < n; i++) {
    const k = r * 10 + i, base = 820 + i * 250 + r * 80 + hash(k) * 30;
    const x = phase === 'charge' ? base + 760 * (1 - t / DUR) : phase === 'fire' ? base + 120 * (1 - t / DUR) - 20 : base + 380 * (1 - t / DUR);
    out.push({ k, r, i, x, y, s, xAt: tt => (phase === 'charge' ? base + 760 * (1 - tt / DUR) : phase === 'fire' ? base + 120 * (1 - tt / DUR) - 20 : base + 380 * (1 - tt / DUR)) }); } });
  return out;
}
function drawRiders(ctx, list, t, times, { trail = true } = {}) {
  const order = list.slice().sort((a, b) => a.y - b.y || a.x - b.x);
  for (const R of order) {
    const ft = times[R.k] ?? Infinity, ph = t * 2.3 + hash(R.k) * 3;
    if (t < ft) {
      if (trail) for (let j = 0; j < 3; j++) dust(ctx, R.x + (70 + j * 46) * R.s, R.y - 14 * R.s - j * 6, (20 + j * 10) * R.s, 0.32 - j * 0.08);
      rider(ctx, { x: R.x, y: R.y, s: R.s, dir: -1, phase: ph, gait: 'gallop', who: 'mongol', face: R.face || (R.k % 3 ? 'angry' : 'rage'), weapon: 'bow' });
      continue;
    }
    const xh = R.xAt(ft), d = t - ft, st = unhorse(d, -1, 56), hx = xh + (d < 0.25 ? -30 * d : -7.5 + 760 * (d - 0.25)) * R.s;   // the pony rears and throws him off over its head, then bolts back the way it came
    if (hx < W + 120) pony(ctx, { x: hx, y: R.y, s: R.s, dir: d >= 0.25 ? 1 : -1, phase: t * 2.6 + R.k, gait: 'gallop', rear: st.horse.rear, cloth: '#1e40af' });
    drawFalling(ctx, xh + (hash(R.k * 3) - 0.5) * 120 * R.s, R.y - 56 * R.s, R.s, st, (x, y, s2) => person(ctx, 'mongol', { x, y, s: R.s * 0.95, dir: -1, face: s2 ? s2.face : 'angry', pose: s2 ? s2.pose : 'ride', phase: t * 3, weapon: s2 && s2.landed ? 'none' : 'bow', shadow: false }), t);
  }
}
function volley(ctx, t, from, n = 26, t0 = 0, x0 = 860, x1 = 1800, y0 = 640, y1 = 900) {   // decorative arrows: in flight, then stuck in the ground
  for (let k = 0; k < n; k++) {
    const launch = t0 + k * 0.12, u = (t - launch) / 0.85; if (u < 0) continue;
    const [ax, ay] = from[k % from.length], tx = x0 + hash(k * 3.1) * (x1 - x0), ty = y0 + hash(k * 5.7) * (y1 - y0);
    if (u < 1) flyingArrow(ctx, ax, ay, tx, ty, u, 180, 0.9); else arrow(ctx, tx + 6, ty - 4, 1.15 + hash(k) * 0.3, 40, 0.9);
  }
}

function render_mongol_wall_assault(ctx, t, p, info) {
  p = p || {}; const phase = ['charge', 'arrows', 'ladders', 'push', 'fire', 'melee', 'corridor'].includes(p.phase) ? p.phase : 'charge';
  ctx.save();
  if (phase === 'melee') renderMelee(ctx, t, p, info);
  else if (phase === 'corridor') renderCorridor(ctx, t, p, info);
  else if (phase === 'ladders' || phase === 'push') renderLadders(ctx, t, p, info, phase);
  else {
    const riders = assaultRiders(t, phase), byX = riders.slice().sort((a, b) => a.xAt(2) - b.xAt(2));
    let times = new Array(30).fill(Infinity);
    if (phase === 'arrows' || phase === 'fire') {
      const n = Math.min(byX.length, Math.max(1, +p.count || (phase === 'fire' ? 9 : 9)));
      const ft = fallTimes(byX.length, info, { waves: phase === 'fire' ? [1.1, 1.9, 2.7] : [0.9, 1.9, 2.9], count: n, seed: 3 });
      byX.forEach((R, j) => { times[R.k] = ft[j]; });
    }
    const quake = phase === 'charge' ? Math.sin(t * 38) * 3 : 0, hit = shakeAt(times.filter(isFinite), t, 4);
    ctx.translate(quake + Math.sin(t * 60) * hit, Math.cos(t * 47) * (Math.abs(quake) * 0.6 + hit * 0.5));
    const archers = [250, 380, 510];
    wallSet(ctx, t, () => {
      if (phase === 'fire') {
        defender(ctx, 300, { who: 'soldier', face: 'rage', pose: 'push', phase: t }); defender(ctx, 500, { who: 'soldier', face: 'rage', pose: 'push', phase: t + 0.3 });
      } else archers.forEach((x, i) => { const cyc = (t * 1.6 + i * 0.27) % 1; defender(ctx, x, { face: phase === 'charge' ? (i % 2 ? 'terrified' : 'angry') : 'rage', pose: phase === 'charge' ? 'idle' : 'aim', draw: phase === 'charge' ? 0 : 1 - cyc * 0.7, phase: t }); });
    });
    if (phase === 'fire') fireFlow(ctx, t, riders, times);
    if (phase === 'charge') { ctx.fillStyle = 'rgba(214,196,165,0.35)'; for (let i = 0; i < 10; i++) { const x = 900 + ((i * 160 + t * 260) % 1100); dust(ctx, x, 560 + (i % 3) * 30, 60 + (i % 4) * 14, 0.28); } }
    drawRiders(ctx, riders, t, times);
    if (phase === 'arrows') {
      volley(ctx, t, archers.map(x => [x + 40, TOP - 80]), 28, 0, 860, 1850, 660, 930);
      byX.forEach((R, j) => { const ft = times[R.k]; if (!isFinite(ft)) return; const u = (t - (ft - 0.5)) / 0.5; if (u > 0 && u < 1) flyingArrow(ctx, archers[j % 3] + 40, TOP - 80, R.xAt(ft) - 6 * R.s, R.y - 128 * R.s, u, 90); });
    }
    if (phase === 'fire') { const cauld = (x, tip) => { ctx.save(); ctx.translate(x, TOP - 52); ctx.rotate(tip * 0.9); ctx.fillStyle = '#1f2937'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f97316'; ctx.fillRect(-30, -6, 60, 8); ctx.restore(); };
      cauld(380, smooth(0.2, 0.7, t)); cauld(580, smooth(0.35, 0.85, t)); }
    if (p.label) tag(ctx, p.label, 1100, 80, 460, 70, '#7c2d12', '#ffffff', 34);
    counter(ctx, p, times.filter(isFinite), t);
  }
  ctx.restore();
  if (p.bubble) bubble(ctx, p.bubble_from === 'mongol' ? 1300 : phase === 'melee' ? 900 : 420, phase === 'melee' ? 330 : 140, p.bubble, popEase((t - 0.4) / 0.3), 'down', 520);
}

function fireFlow(ctx, t, riders, times) {   // Greek fire gushing down the wall face and spreading along the ground
  for (const [x, t0] of [[380, 0.55], [580, 0.7]]) { const u = smooth(t0, t0 + 0.5, t); if (u <= 0) continue;
    const g = ctx.createLinearGradient(0, TOP, 0, BASE); g.addColorStop(0, '#fde047'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#84cc16');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 18, TOP - 30); ctx.quadraticCurveTo(x + 30, TOP + 40, x + 26 + Math.sin(t * 9) * 6, lerp(TOP, BASE, u)); ctx.lineTo(x + 70, lerp(TOP, BASE, u)); ctx.quadraticCurveTo(x + 50, TOP + 40, x + 14, TOP - 30); ctx.closePath(); ctx.fill(); }
  let front = 600; for (const R of riders) { const ft = times[R.k]; if (isFinite(ft) && ft <= t + 0.35) front = Math.max(front, R.xAt(ft) + 90 * smooth(ft - 0.35, ft, t)); }
  if (t > 0.9) for (let x = 360; x < front; x += 46) { const s = 0.2 + 0.12 * hash(x); greekFire(ctx, x + Math.sin(t * 3 + x) * 6, BASE + 18 + (x % 3) * 8, s, t, x * 0.1); }
  for (const R of riders) { const ft = times[R.k]; if (!isFinite(ft) || t < ft) continue; for (let i = 0; i < 3; i++) { const a = ((t - ft) * 0.45 + i * 0.33) % 1; smoke(ctx, R.xAt(ft) + Math.sin(a * 5 + i) * 30, R.y - 60 - a * 360, 30 + a * 50, 0.42 * (1 - a)); } }
}

function ladderGeom(i) { const fx = 250 + i * 118, foot = [fx + 50, BASE + 8], top = [fx - 24, TOP + 6]; return { foot, top, len: Math.hypot(top[0] - foot[0], top[1] - foot[1]) }; }
function drawLadder(ctx, foot, ang, len, s = 1) {   // ang = angle of the ladder from its foot (radians, -PI/2 = straight up)
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(ang + Math.PI / 2);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-20, -len); ctx.moveTo(20, 0); ctx.lineTo(20, -len); ctx.stroke();
  ctx.lineWidth = 5; for (let y = -30; y > -len; y -= 42) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-24, -len); ctx.moveTo(24, 0); ctx.lineTo(24, -len); ctx.stroke();
  ctx.restore();
}
function renderLadders(ctx, t, p, info, phase) {
  const NL = 4, L = [...Array(NL)].map((_, i) => ladderGeom(i)), climbers = [];
  L.forEach((G, i) => { for (let j = 0; j < 3; j++) climbers.push({ i, j, k: i * 3 + j }); });
  const lj = (c) => 0.12 + c.j * 0.3;
  // push: one ladder per wave; its climbers drop one after another
  let ladT = new Array(NL).fill(Infinity), cT = new Array(climbers.length).fill(Infinity);
  if (phase === 'push') { const order = [1, 3, 0, 2]; const lt = fallTimes(NL, info, { waves: [0.8, 1.6, 2.4, 3.2], count: Math.min(NL, +p.count || NL), gap: [0.5, 0.6], seed: 5 });
    order.forEach((li, j) => { ladT[li] = lt[j]; });
    climbers.forEach(c => { cT[c.k] = ladT[c.i] + 0.12 + (2 - c.j) * (0.08 + hash(c.k) * 0.07); }); }
  const hit = shakeAt(ladT.filter(isFinite), t, 6); ctx.translate(Math.sin(t * 60) * hit, 0);
  wallSet(ctx, t, () => {
    if (phase === 'ladders') { [260, 420, 570].forEach((x, i) => defender(ctx, x, { who: 'soldier', face: i === 1 ? 'terrified' : 'panic', pose: 'idle', phase: t })); }
    else { const pushers = [[290, 'olaf'], [440, 'viking'], [580, 'viking']];
      pushers.forEach(([x, who], i) => { const near = L.reduce((b, G, li) => (Math.abs(G.top[0] - x) < Math.abs(L[b].top[0] - x) ? li : b), 0), d = t - ladT[near];
        person(ctx, who, { x, y: TOP + 24, s: who === 'olaf' ? 1.65 : 1.45, dir: 1, face: d > 0 && d < 1.2 ? 'delight' : 'rage', pose: d > -0.4 && d < 0.5 ? 'push' : 'fight', phase: t * 1.2 + i }); }); }
  });
  const waiting = [];   // mongols at the foot holding the ladders / waiting their turn
  for (let i = 0; i < 5; i++) waiting.push({ x: 880 + i * 190 + hash(i) * 30, y: BASE + 10 + (i % 2) * 30, s: 1.3 });
  // ladders: swing up at the start of "ladders"; tip back when pushed
  L.forEach((G, i) => {
    const lean = Math.atan2(G.top[1] - G.foot[1], G.top[0] - G.foot[0]);
    let ang = lean;
    if (phase === 'ladders') ang = lerp(-0.06, lean, smooth(0.1 + i * 0.18, 0.75 + i * 0.18, t));   // swung up off the ground
    if (phase === 'push') { const d = t - ladT[i]; if (d > 0) ang = lerp(lean, -0.06, Math.pow(clamp(d / 0.7), 1.6)); }   // tipped back onto the ground
    G.lean = lean;
    G.ang = ang; drawLadder(ctx, G.foot, ang, G.len);
    if (phase === 'push' && t - ladT[i] > 0.62 && t - ladT[i] < 1.1) poof(ctx, G.foot[0] + G.len * 0.8, BASE + 10, 1.2, (t - ladT[i] - 0.62) / 0.48);
  });
  // climbers on the ladders (their position follows the ladder; pushed ones fall off flailing)
  climbers.forEach(c => {
    const G = L[c.i], up = phase === 'ladders' ? clamp((t - 0.9 - c.i * 0.2) * 0.22 + 0.04 + c.j * 0.3, 0, lj(c)) : lj(c);
    if (phase === 'ladders' && t < 0.9 + c.i * 0.2 + (2 - c.j) * 0.3) return;
    const ang = G.ang, px = G.foot[0] + Math.cos(ang) * G.len * up, py = G.foot[1] + Math.sin(ang) * G.len * up;
    const ft = cT[c.k];
    if (t < ft) { person(ctx, 'mongol', { x: px + 12, y: py + 24, s: 1.15, dir: -1, face: phase === 'push' && t > ladT[c.i] - 0.6 ? 'terrified' : 'angry', pose: 'carry', phase: t * 1.5 + c.k, weapon: 'none', shadow: false }); return; }
    const x0 = G.foot[0] + Math.cos(G.lean) * G.len * up, y0 = G.foot[1] + Math.sin(G.lean) * G.len * up;
    const st = plunge(t - ft, (BASE + 6 - (y0 + 24)) / 1.15, 1);
    drawFalling(ctx, x0 + 12, y0 + 24, 1.15, st, (x, y, s2) => person(ctx, 'mongol', { x, y, s: 1.15, dir: -1, face: s2.face, pose: s2.pose, phase: t * 4 + c.k, weapon: 'none', shadow: false }), t);
  });
  waiting.forEach((m, i) => person(ctx, 'mongol', { x: m.x, y: m.y, s: m.s, dir: -1, face: phase === 'push' && t > 1.5 ? 'terrified' : i % 2 ? 'rage' : 'angry', pose: phase === 'ladders' ? 'cheer' : 'idle', phase: t * 1.4 + i, weapon: i % 3 ? 'bow' : 'none' }));
  if (p.label) tag(ctx, p.label, 1100, 80, 460, 70, '#7c2d12', '#ffffff', 34);
  counter(ctx, p, cT.filter(isFinite), t);
}

function renderMelee(ctx, t, p, info) {   // close-up on the wall walk: mongols climb over the parapet, Olaf sends them flying one by one
  const n = Math.max(1, Math.min(6, +p.count || 5)), ft = fallTimes(n, info, { waves: [0.9, 1.6, 2.3, 3.0, 3.6], count: n, gap: [0.45, 0.55], seed: 9 });
  const hit = shakeAt(ft, t, 9); ctx.translate(Math.sin(t * 70) * hit, Math.cos(t * 55) * hit * 0.5);
  const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#60a5fa'); g.addColorStop(1, '#fde7c3'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, 640);
  ctx.fillStyle = '#9a7b45'; ctx.fillRect(-40, 470, W + 80, 120);
  for (let i = 0; i < 30; i++) { const x = hash(i) * W, s = 0.12 + hash(i * 3) * 0.06; ctx.fillStyle = 'rgba(60,40,20,0.6)'; ctx.beginPath(); ctx.ellipse(x, 500 + hash(i * 7) * 40, 22 * s * 4, 8 * s * 4, 0, 0, TAU); ctx.fill(); }   // the horde far below
  // outer parapet across the back of the wall walk
  ctx.fillStyle = '#d6b27a'; ctx.fillRect(-40, 560, W + 80, 220); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-40, 560, W + 80, 220);
  for (let x = -20; x < W; x += 150) { ctx.fillStyle = '#e7c995'; ctx.fillRect(x, 470, 96, 92); ctx.strokeRect(x, 470, 96, 92); }
  ctx.strokeStyle = 'rgba(42,26,31,0.25)'; ctx.lineWidth = 2.5; for (let y = 600; y < 780; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const tops = [1180, 1480, 1760];
  tops.forEach(x => { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 24, 640); ctx.lineTo(x - 30, 440); ctx.moveTo(x + 24, 640); ctx.lineTo(x + 18, 440); ctx.stroke(); ctx.lineWidth = 6; for (let y = 460; y < 640; y += 40) { ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 22, y); ctx.stroke(); } });
  ctx.fillStyle = '#a8a29e'; ctx.fillRect(-40, 780, W + 80, 340); ctx.strokeStyle = 'rgba(42,26,31,0.3)'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 780); ctx.lineTo(x - 60, H); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 780); ctx.lineTo(W + 40, 780); ctx.stroke();
  // our soldiers cheering on the left, Olaf in the middle
  [[120, 0], [300, 1]].forEach(([x, i]) => person(ctx, 'soldier', { x, y: 930, s: 1.7, dir: 1, face: 'delight', pose: 'cheer', phase: t * 1.3 + i }));
  const OX = 780, nextHit = ft.find(f => f > t - 0.15) ?? 99, swing = t > nextHit - 0.35 && t < nextHit + 0.15;
  person(ctx, 'olaf', { x: OX, y: 940, s: 2.2, dir: 1, face: 'rage', pose: swing ? 'fight' : 'idle', phase: swing ? (t - nextHit + 0.35) / 0.5 * 0.5 : t * 0.6 });
  // attackers: appear at a ladder top, hop down, rush Olaf, get hit and fly back over the edge
  for (let i = n - 1; i >= 0; i--) {
    const f = ft[i], top = tops[i % 3], arrive = f - 1.25;
    if (t < arrive) continue;
    if (t < f) { const u = clamp((t - arrive) / 0.35), run = clamp((t - arrive - 0.35) / 0.9);
      const x = lerp(top, OX + 210, run), y = u < 1 ? lerp(470, 940, u * u) - Math.sin(Math.PI * u) * 60 : 940;
      person(ctx, 'mongol', { x, y, s: 1.9, dir: -1, face: 'rage', pose: run > 0 && run < 1 ? 'run' : 'fight', phase: t * 2 + i, weapon: 'dagger' }); continue; }
    const d = t - f, x = OX + 210 + d * 1500, y = 940 - (900 * d - 1500 * d * d);   // flies up and back off the wall
    if (x > W + 200 || y > H + 200) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(d * 9); person(ctx, 'mongol', { x: 0, y: 0, s: 1.9, dir: -1, face: 'ko', pose: 'flail', phase: t * 4, weapon: 'none', shadow: false }); ctx.restore();
    if (d < 0.6) { const b = globalThis.EMPIRE_NP && globalThis.EMPIRE_NP.drawBurst; if (b) b(ctx, OX + 230, 700, i % 2 ? 'BONK!' : 'WHAM!', popEase(d / 0.12) * (1 - d / 0.6), '#fde047', '#dc2626'); }
    if (d < 1.2) { ctx.save(); ctx.translate(Math.min(W - 90, x), Math.max(90, y - 200)); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 70, 36, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#dc2626'; ctx.fillText('AAA!', 0, 2); ctx.restore(); }
  }
  if (p.label) tag(ctx, p.label, 1100, 80, 460, 70, '#7c2d12', '#ffffff', 34);
  counter(ctx, p, ft, t, 1660, 150);
}

function renderCorridor(ctx, t, p, info) {   // mongols caught between the two walls, arrows rain from both sides
  const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#93c5fd'); g.addColorStop(1, '#fef3c7'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, 1200);
  ctx.fillStyle = '#9a7b45'; ctx.fillRect(1700, 820, 300, 300); ctx.fillStyle = '#1d4ed8'; ctx.fillRect(1720, 850, 300, 70);   // moat beyond
  ctx.fillStyle = '#b7965b'; ctx.fillRect(380, 900, 1120, 200);   // corridor floor
  ctx.strokeStyle = 'rgba(77,94,40,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 22; i++) { const x = 400 + hash(i * 3) * 1080, y = 920 + hash(i * 5) * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 11); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 10); ctx.stroke(); }
  const inner = [70, 180, 290], outer = [1560, 1660];
  inner.forEach((x, i) => person(ctx, 'archer', { x, y: 248, s: 1.1, dir: 1, face: 'rage', pose: 'aim', draw: 1 - ((t * 1.7 + i * 0.3) % 1) * 0.7 }));
  outer.forEach((x, i) => person(ctx, 'archer', { x, y: 578, s: 1.0, dir: -1, face: 'rage', pose: 'aim', draw: 1 - ((t * 1.7 + i * 0.4) % 1) * 0.7 }));
  stoneWall(ctx, -30, 230, 410, 680); tower(ctx, 60, 120, 160, 790, t);
  stoneWall(ctx, 1500, 560, 200, 350);
  const n = 12, M = [];
  for (let i = 0; i < n; i++) M.push({ k: i, x: 470 + (i % 6) * 175 + hash(i) * 40, y: 900 + Math.floor(i / 6) * 70 - (i % 2) * 18, s: 1.05 + Math.floor(i / 6) * 0.12 });
  const order = M.slice().sort((a, b) => hash(a.k * 7) - hash(b.k * 7)), ftO = fallTimes(n, info, { waves: [0.8, 1.6, 2.4, 3.2], count: Math.min(n, +p.count || 10), seed: 11 }), ft = new Array(n);
  order.forEach((m, j) => { ft[m.k] = ftO[j]; });
  // rain of arrows (decorative) + the arrows that hit
  for (let k = 0; k < 40; k++) { const launch = k * 0.1, u = (t - launch) / 0.8; if (u < 0) continue; const fromL = k % 3 !== 2, ax = fromL ? inner[k % 3] + 30 : outer[k % 2] - 30, ay = fromL ? 190 : 520;
    const tx = 420 + hash(k * 2.3) * 1040, ty = 905 + hash(k * 4.1) * 120; if (u < 1) flyingArrow(ctx, ax, ay, tx, ty, u, 120, 0.85); else arrow(ctx, tx, ty - 6, fromL ? 1.1 : 2.0, 38, 0.85); }
  M.slice().sort((a, b) => a.y - b.y).forEach(m => { const f = ft[m.k], back = m.k % 2 ? 1 : -1;
    drawFalling(ctx, m.x, m.y, m.s, topple(t - f, back), (x, y, st) => person(ctx, 'mongol', { x, y, s: m.s, dir: m.x < 900 ? -1 : 1, face: st ? st.face : (m.k % 3 ? 'terrified' : 'panic'), pose: st ? st.pose : 'idle', phase: t * 1.5 + m.k, weapon: st ? 'none' : 'bow', shadow: !st }), t);
    const u = (t - (f - 0.45)) / 0.45; if (u > 0 && u < 1) { const fromL = m.k % 3 !== 2; flyingArrow(ctx, fromL ? 100 : 1590, fromL ? 190 : 520, m.x, m.y - 130 * m.s, u, 60, 0.9); } });
  if (p.label !== '') tag(ctx, p.label || 'THE CORRIDOR', 940, 230, 420, 70, '#7c2d12', '#ffffff', 34);
  counter(ctx, p, ft.filter(isFinite), t, 1660, 150);
}

// ---------------------------------------------------------------------------------------------------------------
// horde_horizon
// ---------------------------------------------------------------------------------------------------------------
function tinyRider(ctx, x, y, s, t, k, col = '#3b2414') {   // far-away rider silhouette (fast)
  const b = Math.abs(Math.sin(t * 6 + k)) * 4 * s; ctx.save(); ctx.translate(x, y - b); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, -40, 46, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(-34, -40, 10, 40); ctx.fillRect(24, -40, 10, 40);
  ctx.beginPath(); ctx.moveTo(-36, -54); ctx.lineTo(-62, -86); ctx.lineTo(-50, -92); ctx.lineTo(-24, -52); ctx.fill();
  ctx.fillRect(-10, -96, 20, 44); ctx.beginPath(); ctx.arc(0, -104, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -112); ctx.lineTo(0, -138); ctx.lineTo(14, -112); ctx.fill();
  if (k % 4 === 0) { ctx.fillRect(16, -150, 4, 90); }
  ctx.restore();
}
function render_horde_horizon(ctx, t, p) {
  p = p || {}; const phase = ['arrive', 'lineup', 'second_wave'].includes(p.phase) ? p.phase : 'arrive', HY = 540;
  ctx.save(); if (phase === 'second_wave') ctx.translate(Math.sin(t * 40) * 3, 0);
  steppe(ctx, t, { hy: HY, sky: ['#f59e0b', '#fde68a'], ground: ['#c2a061', '#8d6e3c'], hills: '#a3864f' });
  ctx.fillStyle = 'rgba(146,64,14,0.25)'; ctx.fillRect(-40, 300, W + 80, 320);
  for (let i = 0; i < 14; i++) { const a = (t * 0.12 + i / 14) % 1; dust(ctx, ((i * 151 + t * 40) % (W + 300)) - 150, HY - 40 - hash(i) * 60, 90 + hash(i * 3) * 70, 0.32 + 0.1 * Math.sin(a * TAU), '205,170,120'); }
  const rows = [[HY - 10, 0.22, 44, 0], [HY + 45, 0.34, 32, 1], [HY + 150, 0.62, 13, 2]];
  rows.forEach(([y, s, n, r]) => { for (let i = 0; i < n; i++) { const k = r * 100 + i, x = (i + 0.5) * W / n + (hash(k) - 0.5) * 30;
    const rise = phase === 'arrive' ? smooth(0.2 + (x / W) * 1.8 + r * 0.3, 0.8 + (x / W) * 1.8 + r * 0.3, t) : 1; if (rise <= 0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(-40, -40, W + 80, y + 2 + 40); ctx.clip();
    if (r < 2 || ctx.canvas?.width <= 1280) tinyRider(ctx, x, y + (1 - rise) * 140 * s, s, t, k, r ? '#4a2e17' : '#5c3d22');
    else rider(ctx, { x, y: y + (1 - rise) * 90, s, dir: -1, phase: t * 0.6 + hash(k) * 3, gait: 'stand', who: 'mongol', face: 'angry', weapon: 'bow' });
    ctx.restore();
    if (r === 1 && i % 6 === 2 && rise > 0.6) tug(ctx, x + 10, y - 20, 190 * s * 2.2, t + i, 0.55);
  } });
  if (phase === 'second_wave') {   // a denser, faster second wave sweeps in behind the first
    for (let i = 0; i < 40; i++) { const k = 500 + i, x = W + 200 - ((t * 700 + i * 70) % (W + 600)) + 300, y = HY + 75 + (i % 4) * 20; if (x < -120 || x > W+120) continue; tinyRider(ctx, x, y, 0.42, t * 1.8, k, '#2b1a0e'); if (i % 5 === 0) dust(ctx, x + 60, y - 20, 50, 0.3, '205,170,120'); }
  }
  // front row: big riders facing the city (left)
  for (let i = 0; i < 5; i++) { const k = 900 + i, x0 = 230 + i * 370 + hash(k) * 40, y = 935 - (i % 2) * 45;
    let x = x0, gait = phase === 'lineup' ? 'stand' : 'walk';
    if (phase === 'arrive') { const u = smooth(0.4 + i * 0.12, 2.6 + i * 0.12, t); x = lerp(x0 + 1500, x0, u); gait = u < 1 ? 'gallop' : 'stand'; if (u <= 0) continue; }
    if (phase === 'second_wave') { const u = smooth(0.1 + i * 0.08, 1.4 + i * 0.08, t); x = lerp(x0 + 1700, x0, u); gait = u < 1 ? 'gallop' : 'stand'; }
    if (gait === 'gallop') for (let j = 0; j < 3; j++) dust(ctx, x + 80 + j * 50, y - 16 - j * 8, 24 + j * 12, 0.35 - j * 0.08);
    rider(ctx, { x, y, s: 1.3, dir: -1, phase: t * (gait === 'gallop' ? 2.4 : 0.5) + i, gait, who: 'mongol', face: phase === 'second_wave' ? 'rage' : i % 2 ? 'smug' : 'angry', weapon: 'bow' });
    if (i === 2 && (phase !== 'arrive' || t > 2)) tug(ctx, x + 40, y - 80, 300, t, 1.1);
  }
  if (p.label) tag(ctx, p.label, 960, 90, 560, 80, '#7c2d12', '#ffffff', 40);
  ctx.restore();
  if (p.bubble) bubble(ctx, 900, 420, p.bubble, popEase((t - 0.5) / 0.3), 'down', 560);
}

// ---------------------------------------------------------------------------------------------------------------
// theodosian_walls (cross-section: city | inner wall | corridor | outer wall | terrace | moat)
// ---------------------------------------------------------------------------------------------------------------
function render_theodosian_walls(ctx, t, p) {
  p = p || {}; const phase = ['calm', 'pitch', 'corridor'].includes(p.phase) ? p.phase : 'calm', GY = 860;
  const IN0 = 190, IN1 = 400, OUT0 = 1010, OUT1 = 1130, MO0 = 1480, MO1 = 1760;   // inner wall | corridor | outer wall | terrace | moat
  const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#60a5fa'); g.addColorStop(1, '#fde7c3'); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, GY + 80);
  ctx.fillStyle = '#a3864f'; ctx.beginPath(); ctx.moveTo(MO1, GY); ctx.quadraticCurveTo(1840, 760, W + 40, 780); ctx.lineTo(W + 40, GY); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i++) { const x = 1790 + i * 26; ctx.fillStyle = 'rgba(60,40,20,0.7)'; ctx.beginPath(); ctx.ellipse(x, 790 - i * 3, 12, 6, 0, 0, TAU); ctx.fill(); }   // a few riders watching far away
  // the city behind the inner wall: dome + houses
  ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-30, 600, 200, GY - 600); ctx.strokeRect(-30, 600, 200, GY - 600);
  ctx.beginPath(); ctx.arc(70, 600, 100, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(70, 500); ctx.lineTo(70, 460); ctx.moveTo(56, 474); ctx.lineTo(84, 474); ctx.stroke();
  // ground
  ctx.fillStyle = '#b7965b'; ctx.fillRect(-40, GY, MO0 + 40, H - GY + 40); ctx.fillStyle = '#9a7b45'; ctx.fillRect(MO1, GY, W - MO1 + 40, H - GY + 40);
  ctx.fillStyle = '#7c5f33'; ctx.fillRect(MO0, GY, MO1 - MO0, H - GY + 40);
  ctx.fillStyle = '#1d4ed8'; ctx.fillRect(MO0 + 10, GY + 18, MO1 - MO0 - 20, 70); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const x = MO0 + 30 + ((i * 41 + t * 30) % (MO1 - MO0 - 80)); ctx.beginPath(); ctx.moveTo(x, GY + 40 + (i % 2) * 24); ctx.quadraticCurveTo(x + 12, GY + 34 + (i % 2) * 24, x + 24, GY + 40 + (i % 2) * 24); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(77,94,40,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = hash(i * 3) * W, y = GY + 20 + hash(i * 5) * 160; if (x > MO0 - 10 && x < MO1 + 10) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 11); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 10); ctx.stroke(); }
  if (phase === 'corridor') { const a = 0.16 + 0.12 * Math.sin(t * 6); ctx.fillStyle = `rgba(220,38,38,${a.toFixed(2)})`; ctx.fillRect(IN1, 420, OUT0 - IN1, GY - 420); }
  // soldiers on the walls (the parapets hide their legs)
  const onIn = [250, 350], onOut = [1050];
  tower(ctx, 205, 170, 110, GY - 170, t); tower(ctx, 1080, 470, 60, GY - 470, t, false);   // towers behind, soldiers in front of them, parapets in front of the soldiers
  onIn.forEach((x, i) => person(ctx, 'soldier', { x, y: 322, s: 1.3, dir: 1, face: phase === 'pitch' ? 'rage' : 'angry', pose: phase === 'pitch' ? 'push' : 'idle', phase: t + i }));
  onOut.forEach(x => person(ctx, 'archer', { x, y: 582, s: 1.2, dir: 1, face: 'angry', pose: 'aim', draw: 0.5 }));
  stoneWall(ctx, IN0, 300, IN1 - IN0, GY - 300, { mw: 40, gap: 26 }); stoneWall(ctx, OUT0, 560, OUT1 - OUT0, GY - 560, { mw: 30, gap: 20, ch: 38 });
  stoneWall(ctx, MO0 - 40, GY - 70, 40, 70, { mw: 16, gap: 10, ch: 26 });
  // citizens in the corridor (with buckets: a bucket line)
  const cit = p.citizens_buckets ? 5 : 3;
  for (let i = 0; i < cit; i++) { const x = 480 + i * (p.citizens_buckets ? 115 : 150) + Math.sin(t * 0.8 + i) * 10;
    person(ctx, 'citizen', { x, y: GY + 20, s: 1.3, dir: i % 2 ? 1 : -1, face: phase === 'corridor' ? 'terrified' : phase === 'pitch' ? 'panic' : i % 2 ? 'delight' : 'smug', pose: p.citizens_buckets ? 'march' : 'idle', phase: t * 1.4 + i, weapon: p.citizens_buckets ? 'bucket' : 'none' }); }
  if (phase === 'pitch') {   // barrels of Greek fire tipped over the inner wall into the corridor
    onIn.forEach((x, i) => { const tip = smooth(0.3 + i * 0.3, 0.8 + i * 0.3, t); ctx.save(); ctx.translate(x + 85, 250); ctx.rotate(tip * 1.4);
      ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, -30, -38, 60, 76, 14); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -16); ctx.lineTo(30, -16); ctx.moveTo(-30, 16); ctx.lineTo(30, 16); ctx.stroke(); ctx.restore();
      if (tip > 0.6) { const gg = ctx.createLinearGradient(0, 280, 0, GY); gg.addColorStop(0, '#fde047'); gg.addColorStop(0.6, '#f97316'); gg.addColorStop(1, '#84cc16'); ctx.fillStyle = gg; const w = 26 + Math.sin(t * 12 + i) * 6;
        ctx.fillRect(IN1 + 6 + i * 26, 280, w, lerp(0, GY - 280, smooth(0.6, 1, tip) * smooth(0.5 + i * 0.3, 1.1 + i * 0.3, t))); } });
    if (t > 1.0) for (let x = IN1 + 20; x < lerp(IN1 + 40, OUT0 - 10, smooth(1.0, 2.6, t)); x += 40) greekFire(ctx, x, GY + 10 - (x % 3) * 4, 0.26 + 0.1 * hash(x), t, x * 0.07);
    for (let i = 0; i < 5; i++) { const a = (t * 0.4 + i * 0.2) % 1; if (t > 1.3) smoke(ctx, IN1 + 80 + i * 110 + Math.sin(a * 4) * 20, GY - 60 - a * 420, 34 + a * 44, 0.45 * (1 - a)); }
  }
  if (phase === 'corridor') {
    for (let i = 0; i < 4; i++) person(ctx, 'mongol', { x: 520 + i * 135, y: GY + 20, s: 1.15, dir: -1, face: i % 2 ? 'curious' : 'terrified', pose: 'idle', phase: t + i, weapon: 'bow' });
    const k = popEase((t - 0.5) / 0.35), bob = Math.sin(t * 5) * 10;
    if (k > 0) { ctx.save(); ctx.translate(705, 330 + bob); ctx.scale(k, k); ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-34, -90); ctx.lineTo(34, -90); ctx.lineTo(34, 10); ctx.lineTo(70, 10); ctx.lineTo(0, 90); ctx.lineTo(-70, 10); ctx.lineTo(-34, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    popLabel(ctx, p.trap_text || 'TRAP', 705, 150, popEase((t - 0.8) / 0.3), '#dc2626', '#fef08a', -0.06, 320, 120, 80);
  }
  if (p.labels !== false) {
    tag(ctx, 'INNER WALL', 290, 70, 250, 50, '#7c2d12', '#ffffff', 26);
    tag(ctx, 'OUTER WALL', 1070, 400, 250, 50, '#7c2d12', '#ffffff', 26);
    tag(ctx, 'MOAT', 1620, 790, 170, 50, '#1e3a8a', '#ffffff', 26);
    if (phase !== 'corridor') tag(ctx, 'CORRIDOR', 705, 560, 240, 50, '#57534e', '#ffffff', 26);
  }
  if (p.bubble) bubble(ctx, 720, 200, p.bubble, popEase((t - 0.4) / 0.3), 'down', 520);
}

// ---------------------------------------------------------------------------------------------------------------
// feigned_retreat
// ---------------------------------------------------------------------------------------------------------------
function render_feigned_retreat(ctx, t, p, info) {
  p = p || {}; const phase = ['chase', 'turn', 'ambush'].includes(p.phase) ? p.phase : 'chase';
  const scroll = phase === 'chase' ? t * 420 : phase === 'turn' ? 4.5 * 420 * 0.2 + t * 60 : 0;
  ctx.save();
  steppe(ctx, t, { hy: 560, sky: ['#7dd3fc', '#fef3c7'], ground: ['#c9b06a', '#93793f'] });
  ctx.strokeStyle = 'rgba(77,94,40,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = ((hash(i * 3.3) * (W + 200) - scroll) % (W + 200) + W + 200) % (W + 200) - 100, y = 600 + hash(i * 1.7) * 420; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - 14); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 13); ctx.stroke(); }
  // flank hills where the hidden archers wait
  const rise = phase === 'turn' ? smooth(1.4, 2.1, t) : phase === 'ambush' ? 1 : 0;
  for (const [hx, dirA] of [[1300, -1], [1720, -1]]) { for (let i = 0; i < 3; i++) if (rise > 0) person(ctx, 'mongol', { x: hx - 80 + i * 80, y: 560 + (1 - rise) * 120, s: 0.75, dir: dirA, face: 'smug', pose: 'aim', draw: phase === 'ambush' ? 1 - ((t * 1.6 + i * 0.3) % 1) * 0.7 : 0.4, weapon: 'bow' }); }
  for (const [hx, w] of [[1300, 380], [1720, 360]]) { ctx.fillStyle = '#7c8a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, 590, w / 2, 70, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  // the Mongols: flee (fake panic) -> wheel around (smug) -> shoot
  const M = [...Array(5)].map((_, i) => ({ k: i, x: 1080 + (i % 3) * 290 + Math.floor(i / 3) * 140, y: 790 + Math.floor(i / 3) * 150 + (i % 3) * 14, s: 1.15 + Math.floor(i / 3) * 0.18 }));
  const turnT = i => 0.4 + i * 0.13;
  M.slice().sort((a, b) => a.y - b.y).forEach(m => {
    const turned = phase === 'ambush' || (phase === 'turn' && t > turnT(m.k)), dir = turned ? -1 : 1, x = m.x + (phase === 'chase' ? Math.sin(t * 2 + m.k) * 20 : 0);
    if (!turned) for (let j = 0; j < 3; j++) dust(ctx, x - (70 + j * 46) * m.s, m.y - 14 * m.s - j * 6, (20 + j * 10) * m.s, 0.3 - j * 0.08);
    const spin = phase === 'turn' && Math.abs(t - turnT(m.k)) < 0.15;
    rider(ctx, { x, y: m.y, s: m.s, dir, phase: t * (turned && phase === 'turn' ? 0.6 : 2.4) + m.k, gait: phase === 'chase' || (phase === 'turn' && !turned) ? 'gallop' : 'stand', who: 'mongol', face: turned ? 'smug' : 'terrified', weapon: 'bow', pose: phase === 'ambush' ? 'aim' : 'ride', draw: phase === 'ambush' ? 1 - ((t * 1.8 + m.k * 0.2) % 1) * 0.7 : undefined });
    if (spin) dust(ctx, x, m.y - 30, 70, 0.4);
  });
  // our cavalry (red) chasing from the left
  const O = [...Array(5)].map((_, i) => ({ k: 20 + i, x: 160 + (i % 3) * 270 + Math.floor(i / 3) * 140, y: 810 + Math.floor(i / 3) * 140 + (i % 3) * 10, s: 1.15 + Math.floor(i / 3) * 0.18 }));
  const oft = phase === 'ambush' ? fallTimes(O.length, info, { waves: [0.9, 1.8, 2.7], count: Math.min(O.length, +p.count || 4), seed: 13 }) : new Array(O.length).fill(Infinity);
  const ordered = O.slice().sort((a, b) => b.x - a.x); const ft = {}; ordered.forEach((o, j) => { ft[o.k] = oft[j]; });
  O.slice().sort((a, b) => a.y - b.y).forEach(o => {
    const stop = phase === 'turn' ? smooth(1.0, 2.0, t) : phase === 'ambush' ? 1 : 0, x = o.x + (phase === 'chase' ? Math.sin(t * 2.2 + o.k) * 16 : 0);
    const f = ft[o.k];
    if (t < f) { if (stop < 1) for (let j = 0; j < 3; j++) dust(ctx, x - (70 + j * 46) * o.s, o.y - 14 * o.s - j * 6, (20 + j * 10) * o.s, 0.3 - j * 0.08);
      rider(ctx, { x, y: o.y, s: o.s, dir: 1, phase: t * (stop < 1 ? 2.4 : 0.5) + o.k, gait: stop < 0.8 ? 'gallop' : 'stand', who: 'soldier', face: phase === 'chase' ? 'delight' : 'terrified', weapon: 'spear', horseCol: '#e7e5e4', cloth: '#dc2626' }); return; }
    const st = unhorse(t - f, -1, 56), hx = x + st.horse.dx * o.s;
    if (hx > -150) pony(ctx, { x: hx, y: o.y, s: o.s, dir: st.horse.turn ? -1 : 1, phase: t * 2.6 + o.k, gait: 'gallop', rear: st.horse.rear, col: '#e7e5e4', cloth: '#dc2626' });
    drawFalling(ctx, x, o.y - 56 * o.s, o.s, st, (xx, yy, s2) => person(ctx, 'soldier', { x: xx, y: yy, s: o.s * 0.95, dir: 1, face: s2.face, pose: s2.pose, phase: t * 3, weapon: 'none', shadow: false }), t);
    const u = (t - (f - 0.5)) / 0.5; if (u > 0 && u < 1) flyingArrow(ctx, 1300, 520, x, o.y - 120 * o.s, u, 90);
  });
  if (phase === 'ambush') for (let k = 0; k < 30; k++) { const launch = k * 0.11, u = (t - launch) / 0.8; if (u < 0) continue; const from = k % 2 ? [1300, 520] : [1150 + (k % 3) * 200, 680];
    const tx = 120 + hash(k * 2.1) * 760, ty = 760 + hash(k * 3.9) * 240; if (u < 1) flyingArrow(ctx, from[0], from[1], tx, ty, u, 150, 0.85); else arrow(ctx, tx, ty - 6, 2.0, 36, 0.85); }
  if (phase === 'turn' || phase === 'ambush') popLabel(ctx, p.trap_text || 'TRAP', 1060, 250, phase === 'ambush' ? 1 : popEase((t - 0.9) / 0.3), '#dc2626', '#fef08a', -0.06, 320, 120, 84);
  if (phase === 'chase' && p.label !== '') tag(ctx, p.label || '"THEY\'RE RUNNING!"', 520, 200, 520, 76, '#b91c1c', '#ffffff', 36);
  counter(ctx, p, Object.values(ft).filter(isFinite), t, 1660, 150, 'OUR RIDERS DOWN');
  ctx.restore();
  if (p.bubble) bubble(ctx, p.bubble_from === 'mongol' ? 1300 : 560, p.bubble_from === 'mongol' ? 430 : 470, p.bubble, popEase((t - 0.5) / 0.3), 'down', 520);
}

export default {
  name: 'Byzantium vs Mongols I (Claude)',
  scenes: [
    { id: 'mongol_wall_assault', name_vi: 'Mông Cổ Công Thành', dur: DUR,
      doc: 'Main Mongol fight: a tall city wall on the left with your soldiers on top (red), Mongol cavalry rushing in from the right. ENEMIES GO DOWN ONE BY ONE (one wave per punch/shake anchor of the line; each sprite falls 80-150 ms after the last and stays down). phase: "charge" (a wave of riders gallops in, dust, the ground shakes) | "arrows" (the archers on the wall shoot, front riders are thrown off one by one and their ponies bolt) | "ladders" (ladders swing up against the wall, Mongols climb) | "push" (Olaf and the Vikings push the ladders over, climbers fall backwards one by one with "AAA!") | "fire" (Greek fire poured down the wall, the row of riders goes down in the smoke) | "melee" (close-up on the wall walk: Mongols climb over, Olaf knocks each one off the wall) | "corridor" (Mongols trapped between the two walls under an arrow rain, fall one by one; label = sign text, default "THE CORRIDOR"). params fallen_counter (true = wooden "MONGOLS DOWN" board counting each fall), fallen_label, fallen_start (number already down), fallen_per (men per figure, e.g. 100), count (figures that fall), label, bubble, bubble_from (wall|mongol), sfx ("arrows" | "hit" | "fall" | "warcry" | "charge").',
      params: { phase: 'arrows' }, render: render_mongol_wall_assault },
    { id: 'horde_horizon', name_vi: 'Đại Quân Mông Cổ Chân Trời', dur: DUR,
      doc: 'The horizon fills with Mongol cavalry: rows of riders over the crest, rolling dust, horsetail standards, big front riders facing the city. phase: "arrive" (they come over the crest left to right, the front row gallops in) | "lineup" (all lined up, standards swaying) | "second_wave" (a second, denser and faster wave sweeps in behind, faces angry, the ground shakes). params label (sign at the top), bubble.',
      params: { phase: 'arrive' }, render: render_horde_horizon },
    { id: 'theodosian_walls', name_vi: 'Ba Lớp Tường Theodosius', dur: DUR,
      doc: 'Cross-section of the Theodosian walls of Constantinople: city on the left, tall inner wall with towers, the corridor, lower outer wall, terrace and the water moat on the right, each labelled. phase: "calm" (soldiers on the walls, citizens below; citizens_buckets: true = they carry buckets) | "pitch" (soldiers tip barrels of Greek fire into the corridor, it burns) | "corridor" (the corridor flashes red, a big arrow and "TRAP" sign point at it, a few Mongols wander in). params citizens_buckets, trap_text, labels (false hides the name tags), bubble.',
      params: { phase: 'calm' }, render: render_theodosian_walls },
    { id: 'feigned_retreat', name_vi: 'Giả Vờ Rút Lui', dur: DUR,
      doc: 'Explains the Mongol fake retreat. phase: "chase" (Mongol riders flee with fake panic, your red cavalry chases them; label default "THEY\'RE RUNNING!", "" hides it) | "turn" (the Mongols wheel their ponies around with smug faces, a "TRAP" sign pops, hidden archers rise on the hills) | "ambush" (arrow rain, YOUR riders are thrown off one by one, their horses bolt). params trap_text, count, fallen_counter (label default "OUR RIDERS DOWN"), fallen_label, bubble, bubble_from (mongol|ours).',
      params: { phase: 'chase' }, render: render_feigned_retreat },
  ],
};
