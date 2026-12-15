// army_faceoff (Claude): two crowds face each other across a line ("100 vs 10" cartoons). Characters are the Napoleon-pack rig
// (globalThis.EMPIRE_DRAW_SOLDIER), drawn small and staggered; the bigger army fills its half (120), the other in proportion (min 12).
import { fallTimes, fallenCount, lastFall, topple, drawFalling, fallCounter, downLabel } from './fall_fx.mjs';
const W = 1920, H = 1080, INK = '#2a1a1f', FONT = '"DejaVu Sans", Arial, sans-serif', TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const popEase = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const hash = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

// look -> rig role + weapon
const LOOK = { byzantine: ['byzantine', 'spear'], roman: ['byzantine', 'spear'], you: ['byzantine', 'spear'], crusader: ['crusader', 'sword'], venetian: ['venetian', 'spear'],
  gaul: ['venetian', 'axe'], rebel: ['venetian', 'spear'], viking: ['viking', 'axe'], french: ['french', 'musket'], russian: ['russian', 'musket'], cossack: ['cossack', 'lance'],
  france: ['french', 'musket'], grande_armee: ['french', 'musket'], napoleon: ['french', 'musket'], russia: ['russian', 'musket'], tsar: ['russian', 'musket'], mongol: ['mongol', 'bow'], mongols: ['mongol', 'bow'] };
const FRENCH_BLUE = '#1e40af';   // only here: the French side of a face-off wears the real blue coat (white crossbelts, red collar); other scenes keep the red player coat
const lookOf = (l, side) => LOOK[String(l || '').toLowerCase()] || (globalThis.EMPIRE_ERA === 'napoleonic' ? (side < 0 ? LOOK.french : LOOK.russian) : (side < 0 ? LOOK.byzantine : LOOK.crusader));
const FACES = ['angry', 'rage', 'smug', 'delight', 'angry', 'terrified'];

// slots in one half, ordered front (near the middle) to back; 9 rows x 14 columns = 126
function slots(side) {
  const out = []; const rows = 9, cols = 14, x0 = side < 0 ? 860 : 1060;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const y = 470 + r * 55 + (c % 2) * 18, depth = (y - 470) / 480, x = x0 + side * (c * 60 + (r % 2) * 28 + hash(c * 31 + r) * 12);
    if (side < 0 ? x < 40 : x > W - 40) continue; out.push({ x, y, s: 0.72 + depth * 0.32, k: c * 100 + r, d: c + Math.abs(r - 4) * 1.1 + hash(c * 7 + r) * 0.3 });
  }
  return out.sort((a, b) => a.d - b.d);   // filled from the front-middle outward: a small army is a tight block, a big one fills the half
}
const SLOTS = { [-1]: null, [1]: null };

function snowGround(ctx, t) {
  const sk = ctx.createLinearGradient(0, 0, 0, 440); sk.addColorStop(0, '#64748b'); sk.addColorStop(1, '#cbd5e1');   // leaden winter sky
  ctx.fillStyle = sk; ctx.fillRect(0, 0, W, 440);
  ctx.fillStyle = 'rgba(148,163,184,0.75)'; for (const [cx, cy, s] of [[260, 120, 1.2], [1000, 90, 1.4], [1650, 140, 1.1]]) for (const [dx, dy, r] of [[0, 0, 60], [70, -20, 72], [150, 0, 58], [75, 22, 60]]) { ctx.beginPath(); ctx.arc(cx + dx * s + t * 4, cy + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(600, 380, 1100, 420); ctx.quadraticCurveTo(1500, 450, W, 410); ctx.lineTo(W, 460); ctx.lineTo(0, 460); ctx.closePath(); ctx.fill();
  for (const [x, s] of [[70, 1.1], [180, 0.8], [330, 1.25], [1590, 1.0], [1720, 1.3], [1850, 0.9], [560, 0.7], [1380, 0.75]]) {   // snow-covered pines on the horizon
    const by = 438; ctx.fillStyle = '#3f2a1d'; ctx.fillRect(x - 5 * s, by - 18 * s, 10 * s, 20 * s);
    for (let k = 0; k < 3; k++) { const w = (54 - k * 12) * s, y0 = by - 14 * s - k * 30 * s, h = 46 * s;
      ctx.fillStyle = '#14532d'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x, y0 - h); ctx.lineTo(x + w, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y0 - h * 0.45); ctx.lineTo(x, y0 - h); ctx.lineTo(x + w * 0.55, y0 - h * 0.45); ctx.quadraticCurveTo(x, y0 - h * 0.3, x - w * 0.55, y0 - h * 0.45); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.quadraticCurveTo(x, y0 - 12 * s, x + w, y0); ctx.quadraticCurveTo(x, y0 - 4 * s, x - w, y0); ctx.fill(); } }
  const g = ctx.createLinearGradient(0, 440, 0, H); g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#cbd5e1'); ctx.fillStyle = g; ctx.fillRect(0, 440, W, H - 440);
  ctx.fillStyle = 'rgba(148,163,184,0.35)'; for (let i = 0; i < 14; i++) { const x = hash(i * 13) * W, y = 480 + hash(i * 17) * 560; ctx.beginPath(); ctx.ellipse(x, y, 90 + hash(i) * 80, 10 + hash(i * 3) * 6, 0, 0, TAU); ctx.fill(); }   // drifts
  ctx.fillStyle = 'rgba(203,213,225,0.7)'; ctx.beginPath(); ctx.moveTo(930, 440); ctx.lineTo(990, 440); ctx.lineTo(1040, H); ctx.lineTo(880, H); ctx.closePath(); ctx.fill();   // trodden strip between the armies
}
function weatherFx(ctx, kind, t) {
  if (kind !== 'snow' && kind !== 'blizzard') return;
  const bliz = kind === 'blizzard', n = bliz ? 480 : 90; ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = bliz ? 1100 + hash(i * 5) * 700 : 60 + hash(i * 5) * 50, drift = bliz ? -1.6 : 0.15, y = (hash(i * 3) * (H + 200) + t * sp) % (H + 200) - 100;
    const x = ((hash(i) * (W + 600) + (y + 100) * drift + Math.sin(t * 1.3 + i) * (bliz ? 0 : 18)) % (W + 600) + W + 600) % (W + 600) - 300, r = 1.6 + hash(i * 7) * (bliz ? 2.2 : 3.4);
    if (bliz) { ctx.strokeStyle = `rgba(255,255,255,${(0.5 + hash(i * 11) * 0.45).toFixed(2)})`; ctx.lineWidth = r; const L = 40 + hash(i * 13) * 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L * 0.85, y - L * 0.53); ctx.stroke(); }
    else { ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  }
  if (bliz) {   // white haze toward the frame edges, gusting
    for (let k = 0; k < 3; k++) { const y = 300 + k * 260, x = ((t * (500 + k * 140) + k * 700) % (W + 1400)) - 700, f = ctx.createLinearGradient(x - 600, 0, x + 600, 0);   // gusts of blown snow sweeping across
      f.addColorStop(0, 'rgba(241,245,249,0)'); f.addColorStop(0.5, 'rgba(241,245,249,0.38)'); f.addColorStop(1, 'rgba(241,245,249,0)'); ctx.fillStyle = f; ctx.fillRect(x - 600, y - 110, 1200, 220); }
    const a = 0.72 + 0.15 * Math.sin(t * 2.3), v = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100);
    v.addColorStop(0, 'rgba(241,245,249,0)'); v.addColorStop(1, `rgba(241,245,249,${a.toFixed(2)})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(226,232,240,${(0.12 + 0.06 * Math.sin(t * 3.1)).toFixed(2)})`; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function ground(ctx, terrain, t) {
  if (terrain === 'snow') return snowGround(ctx, t);
  const sk = ctx.createLinearGradient(0, 0, 0, 440); sk.addColorStop(0, '#7dd3fc'); sk.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sk; ctx.fillRect(0, 0, W, 440);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [cx, cy, s] of [[300, 110, 1], [1500, 80, 0.8], [980, 150, 0.6]]) for (const [dx, dy, r] of [[0, 0, 46], [52, -18, 56], [110, 0, 44]]) { ctx.beginPath(); ctx.arc(cx + dx * s + t * 6, cy + dy * s, r * s, 0, TAU); ctx.fill(); }
  if (terrain === 'harbor') {
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 250, W, 210);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = (hash(i) * W + t * 20) % W, y = 320 + hash(i * 3) * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 6, x + 40, y); ctx.stroke(); }
    for (let k = 0; k < 4; k++) {   // war galleys behind the right army
      const x = 1180 + k * 190, y = 360 + (k % 2) * 16 + Math.sin(t * 1.5 + k) * 4; ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.lineTo(70, 30); ctx.lineTo(-70, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3f2a1d'; ctx.fillRect(-4, -110, 8, 110); ctx.fillStyle = '#7e22ce'; ctx.beginPath(); ctx.moveTo(4, -105); ctx.lineTo(70, -70); ctx.lineTo(4, -35); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#a16207'; ctx.fillRect(0, 440, W, H - 440);   // dock planks
    ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3; for (let y = 470; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 432, W, 14);
    return;
  }
  ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(600, 380, 1100, 420); ctx.quadraticCurveTo(1500, 450, W, 410); ctx.lineTo(W, 460); ctx.lineTo(0, 460); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, 440, 0, H); g.addColorStop(0, '#84cc16'); g.addColorStop(1, '#3f6212'); ctx.fillStyle = g; ctx.fillRect(0, 440, W, H - 440);
  if (terrain === 'river') {
    ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.moveTo(925, 440); ctx.lineTo(995, 440); ctx.lineTo(1080, H); ctx.lineTo(840, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = 460 + ((i * 53 + t * 60) % 600), w = 30 + (y - 440) * 0.1; ctx.beginPath(); ctx.moveTo(960 - w / 2, y); ctx.lineTo(960 + w / 2, y); ctx.stroke(); }
    // stone bridge across the middle
    ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(860, 640); ctx.lineTo(1060, 640); ctx.lineTo(1060, 720); ctx.quadraticCurveTo(960, 690, 860, 720); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6d3d1'; ctx.fillRect(860, 626, 200, 18); ctx.strokeRect(860, 626, 200, 18);
  } else {
    ctx.fillStyle = 'rgba(217,249,157,0.55)'; ctx.beginPath(); ctx.moveTo(930, 440); ctx.lineTo(990, 440); ctx.lineTo(1040, H); ctx.lineTo(880, H); ctx.closePath(); ctx.fill();   // trampled no-man's land
    ctx.strokeStyle = 'rgba(54,83,20,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = hash(i * 7) * W, y = 470 + hash(i * 9) * 560; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 14); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 13); ctx.stroke(); }
  }
}

function puff(ctx, x, y, r, a, col = '214,196,160') { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

function crowd(ctx, side, n, look, t, phase, P) {
  const [role, weapon] = lookOf(look, side), tunicCol = role === 'french' ? FRENCH_BLUE : null, snow = P.terrain === 'snow', shiver = P.weather === 'blizzard' && side < 0, S = SLOTS[side] || (SLOTS[side] = slots(side)), list = S.slice(0, n).sort((a, b) => a.y - b.y);
  const raise = phase === 'warcry' && P.cheer === side, fleeing = phase === 'rout' && P.loser === side, charging = phase === 'charge' && side > 0;
  const draw = globalThis.EMPIRE_DRAW_SOLDIER; if (!draw) return;
  // clash: the losing side front fighters go down one by one (fall_fx), one wave per punch/shake anchor
  const FT = {};
  if (phase === 'clash' && P.loser === side && P.falls !== false) {
    const fronts = list.filter(c => Math.abs(c.x - W / 2) < 260).sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2));
    const ft = fallTimes(fronts.length, P.info, { waves: [1.2, 2.0, 2.8], count: Math.min(fronts.length, +P.fallCount || 8), seed: 8 }); fronts.forEach((c, j) => { FT[c.k] = ft[j]; });
    if (P.downTimes) P.downTimes.push(...ft.filter(isFinite));
  }
  const downs = [];
  for (const c of list) {
    const ph = hash(c.k) * 7, face = fleeing ? 'terrified' : shiver && phase === 'standoff' ? (c.k % 3 ? 'terrified' : 'panic') : FACES[c.k % FACES.length];
    let x = c.x, y = c.y, dir = -side, pose = 'idle';
    if (raise) pose = (Math.floor(t * 3 + ph) % 2) ? 'cheer' : 'fight';
    if (charging) { const d = smooth(0.2, 3.0, t) * 420; x -= d * (0.6 + hash(c.k + 3) * 0.5); x = Math.max(x, 980); pose = 'run'; }
    if (phase === 'clash') { const front = Math.abs(c.x - W / 2) < 260; if (front) x = W / 2 + side * (70 + hash(c.k) * 120); pose = front ? 'fight' : 'cheer'; }
    if (fleeing) { const d = smooth(0.3, 3.4, t) * 900; x += side * d * (0.7 + hash(c.k + 5) * 0.5); dir = side; pose = 'run'; }
    if (phase === 'rout' && !fleeing) pose = 'cheer';
    if (shiver && pose === 'idle') x += (W / 2 - x) * 0.12 + Math.sin(t * 46 + ph * 9) * 2.2;   // blizzard: huddle toward the middle and shiver
    if (x < -60 || x > W + 60) continue;
    if (FT[c.k] !== undefined && t >= FT[c.k]) {   // hit: recoil, X_X, topple back towards its own side, stays down
      const fx = phase === 'clash' ? W / 2 + side * (190 + hash(c.k + 9) * 130) : x, sc = c.s * 0.95;   // knocked out of the dust cloud, drawn on top so each fall is seen
      downs.push(() => drawFalling(ctx, fx, y, sc, topple(t - FT[c.k], side), (xx, yy, st) => draw(ctx, { x: xx, y: yy, scale: sc, dir, role, weapon: st && st.landed ? 'none' : weapon, face: 'ko', pose: st ? st.pose : 'idle', tunicCol, phase: t * 4 + ph, shadow: false }), t));
      continue;
    }
    const bob = pose === 'idle' && !shiver ? Math.sin(t * 3 + ph) * 3 : 0, sink = snow ? 7 * c.s : 0;
    draw(ctx, { x, y: y + bob + sink, scale: c.s * 0.85, dir, role, weapon, face, pose, tunicCol, phase: t * (pose === 'run' ? 2.2 : 1.2) + ph, shadow: !snow });
    if (snow) { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = 'rgba(100,116,139,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 2, 26 * c.s, 9 * c.s, 0, 0, TAU); ctx.fill(); ctx.stroke(); }   // feet sunk in the snow
    if (charging || fleeing) { const a = 0.35 * (1 - (t * 2 + ph) % 1); puff(ctx, x + side * (charging ? 30 : -30), y - 6, 16 + 10 * ((t * 2 + ph) % 1), a, snow ? '241,245,249' : undefined); }
  }
  if (P.downDraw) P.downDraw.push(...downs); else downs.forEach(f => f());
}

function countText(v) { return Math.round(v).toLocaleString('en-US'); }
function label(ctx, x, y, count, lab, pop, t, prevCount, side) {
  const k = pop ? popEase(clamp(t / 0.45)) * (1 + 0.25 * Math.max(0, 1 - t / 0.6)) : 1;
  const shown = prevCount != null ? lerp(prevCount, count, smooth(0, 0.8, t)) : count * smooth(0.1, 1.3, t);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 112px ${FONT}`; ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText(countText(shown), 0, 0, 820); ctx.fillStyle = side < 0 ? '#fde047' : '#ffffff'; ctx.fillText(countText(shown), 0, 0, 820);
  if (lab) { ctx.save(); ctx.translate(0, 92); const fit = globalThis.EMPIRE_FIT_TEXT;
    ctx.font = `900 46px ${FONT}`; const lw = ctx.measureText(String(lab)).width, two = lw > 420 && /\s/.test(String(lab).trim()), tw = two ? clamp(lw * 0.6 + 70, 380, 680) : Math.min(820, lw + 60), bh = two ? 124 : 72, by = two ? 26 : 0;   // a long label wraps onto 2 lines (stays inside the Short frame)
    ctx.fillStyle = side < 0 ? '#b91c1c' : '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(ctx, -tw / 2, by - bh / 2, tw, bh, 16); ctx.fill(); ctx.stroke();
    if (fit) fit(ctx, String(lab), 0, by + 2, tw, bh, { size: 46, color: '#ffffff', pad: 18 }); else { ctx.fillStyle = '#fff'; ctx.fillText(String(lab), 0, by + 2, tw - 30); }
    if (pop && t < 0.6) { ctx.strokeStyle = `rgba(253,224,71,${(1 - t / 0.6).toFixed(2)})`; ctx.lineWidth = 10; rr(ctx, -tw / 2 - 12, by - bh / 2 - 12, tw + 24, bh + 24, 22); ctx.stroke(); }
    ctx.restore(); }
  ctx.restore();
}

function burst(ctx, x, y, text, s) {
  if (!text || s <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.06);
  ctx.fillStyle = '#f97316'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath();
  for (let i = 0; i < 18; i++) { const r = i % 2 ? 70 : 120, a = (i / 18) * TAU; i ? ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85) : ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = `900 74px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText(String(text), 0, 4, 170); ctx.fillStyle = '#fde047'; ctx.fillText(String(text), 0, 4, 170); ctx.restore();
}

function dustCloud(ctx, t) {   // cartoon fight cloud in the middle, weapons poking out
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 2, r = 120 + Math.sin(t * 6 + i) * 18; puff(ctx, 960 + Math.cos(a) * r * 1.3, 690 + Math.sin(a) * r * 0.7, 80 + (i % 3) * 14, 0.95, '229,231,235'); }
  puff(ctx, 960, 690, 150, 1, '243,244,246');
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.sin(t * 5 + i) * 0.4, r0 = 120, r1 = 230; ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * r0, 690 + Math.sin(a) * r0 * 0.7); ctx.lineTo(960 + Math.cos(a) * r1, 690 + Math.sin(a) * r1 * 0.7); ctx.stroke(); }
  ctx.fillStyle = '#fde047'; for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.3, x = 960 + Math.cos(a) * 190, y = 600 + Math.sin(a * 1.3) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let k = 0; k < 10; k++) { const rr2 = k % 2 ? 8 : 18, aa = k / 10 * TAU; k ? ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2) : ctx.moveTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); ctx.restore(); }
}

function render_army_faceoff(ctx, t, p, info) {
  p = p || {}; const phase = ['standoff', 'warcry', 'charge', 'clash', 'rout'].includes(p.phase) ? p.phase : 'standoff';
  const lc = Math.max(0, +p.left_count || 0), rc = Math.max(0, +p.right_count || 0), big = Math.max(lc, rc, 1);
  const nL = Math.round(clamp(120 * lc / big, 12, 120)), nR = Math.round(clamp(120 * rc / big, 12, 120));
  const prev = info && info.prev_params, P = { cheer: p.bubble_right && !p.bubble_left ? 1 : -1, loser: p.loser === 'left' ? -1 : p.loser === 'right' ? 1 : (rc >= lc ? -1 : 1) };
  if (phase === 'warcry' && p.bubble_left && p.bubble_right) P.cheer = 0;
  const shake = phase === 'warcry' || phase === 'clash' ? Math.sin(t * 42) * (phase === 'clash' ? 7 : 4) : 0;
  const terrain = ['river', 'harbor', 'snow'].includes(p.terrain) ? p.terrain : 'field', weather = p.weather === 'snow' || p.weather === 'blizzard' ? p.weather : null;
  P.terrain = terrain; P.weather = weather; P.info = info; P.falls = p.falls; P.fallCount = p.fall_count; P.downTimes = []; P.downDraw = [];
  ctx.save(); ctx.translate(shake, shake * 0.4);
  ground(ctx, terrain, t);
  const both = P.cheer === 0;
  if (both) { crowd(ctx, -1, nL, p.left_look, t, phase, { ...P, cheer: -1 }); crowd(ctx, 1, nR, p.right_look, t, phase, { ...P, cheer: 1 }); }
  else { crowd(ctx, -1, nL, p.left_look, t, phase, P); crowd(ctx, 1, nR, p.right_look, t, phase, P); }
  if (phase === 'clash') dustCloud(ctx, t);
  P.downDraw.forEach(f => f());   // the fallen, on top of the dust
  weatherFx(ctx, weather, t);
  ctx.restore();
  // labels: the count climbs from 0 (or from the last line's number); a label that changed from the last line pops
  const popL = prev && prev.left_label !== undefined && prev.left_label !== p.left_label, popR = prev && prev.right_label !== undefined && prev.right_label !== p.right_label;
  const pcL = prev && prev.left_count != null ? +prev.left_count : null, pcR = prev && prev.right_count != null ? +prev.right_count : null;
  if (p.fallen_counter && phase === 'clash') { const lf = lastFall(P.downTimes, t); fallCounter(ctx, 960, 360, downLabel(P.loser < 0 ? p.left_look : p.right_look, p), (+p.fallen_start || 0) + fallenCount(P.downTimes, t) * Math.max(1, +p.fallen_per || 1), lf < 0 ? 9 : t - lf); }
  label(ctx, 470, 150, lc, p.left_label, popL, t, pcL, -1);
  label(ctx, 1450, 150, rc, p.right_label, popR, t, pcR, 1);
  burst(ctx, 960, 175, p.middle_text, prev && prev.middle_text === p.middle_text ? 1 : popEase(clamp((t - 0.3) / 0.35)));   // same VS as the last line: no re-pop
  const bub = globalThis.EMPIRE_DRAW_BUBBLE;
  if (bub && p.bubble_left) bub(ctx, 620, 400, String(p.bubble_left), popEase(clamp((t - 0.5) / 0.3)), 'down', 520);
  if (bub && p.bubble_right) bub(ctx, 1300, 400, String(p.bubble_right), popEase(clamp((t - 0.7) / 0.3)), 'down', 520);
}

export default {
  name: 'Army face-off (Claude)',
  scenes: [
    { id: 'army_faceoff', name_vi: 'Hai Đạo Quân Đối Mặt', dur: 4.5,
      doc: 'Two crowds face each other across a line ("100 vs 10" cartoon): your side on the left, the enemy on the right, many small round characters, the bigger army fills its half and the other is drawn in proportion (12-120 figures), so the gap is obvious. Above each side a big count (climbs from 0, thousands separators) and a label (a long label like "YOU + OFFICE SKILLS" wraps onto 2 lines). Middle: middle_text (e.g. "VS"). params left_label, left_count, left_look, right_label, right_count, right_look (byzantine | crusader | venetian | viking | french = blue coat with white crossbelts and shako | russian = dark-green coat and fur hat | cossack | gaul | mongol = steppe rider with bow, brown deel and fur-trimmed hat), terrain (field | river = a river with a stone bridge in the middle | harbor = docks with warships behind the right side | snow = white-grey snowfield, leaden sky, snowy pines, feet sunk in the snow), weather (snow = light snowfall | blizzard = hard slanted blizzard, white haze at the frame edges, the left side shivers and huddles; add sfx "wind" for the howling wind), middle_text, bubble_left, bubble_right, sfx, loser (left | right, for rout), phase: "standoff" (both sides bob, counts climb), "warcry" (the side with a bubble raises its weapons, the screen shakes), "charge" (the right side rushes to the middle, dust), "clash" (both meet in a cartoon dust cloud, weapons poking out; the losing side front fighters go down ONE BY ONE, one wave per punch/shake anchor, and stay down; fallen_counter: true = wooden "<ENEMY> DOWN" board, fallen_label, fallen_per, fall_count, falls: false = no falls), "rout" (the loser turns and runs off its edge). When the label changes from the previous line of the same scene (e.g. "YOU" -> "YOU + OFFICE SKILLS") it pops.',
      params: { phase: 'standoff', left_count: 1200, right_count: 20000, left_label: 'YOU', right_label: 'CRUSADERS', middle_text: 'VS', terrain: 'field' }, render: render_army_faceoff },
  ],
};
