// fall_fx (Claude): enemies go down ONE BY ONE in fight scenes (shared by mongol_pack, battle_looks_pack, faceoff_pack).
// Every enemy is its own sprite: hit -> recoils, X_X face, topples backwards and stays on the ground (never removed);
// riders fly off the horse (the horse runs away), climbers fall off ladders flailing with "AAA!"; landing = a "poof" of dust.
// Falls come in waves: one wave per punch/shake anchor of the line (info.events), else at default times; inside a wave the
// sprites drop 80-150 ms apart. params.fallen_counter shows a wooden "<ENEMY> DOWN" board that counts every fall.
const TAU = Math.PI * 2, INK = '#2a1a1f', FONT = '"DejaVu Sans", Arial, sans-serif';
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const hash = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const popEase = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

// anchor times (scene seconds) of punch / shake events at or after `after`
export function anchorWaves(info, after = 0) {
  return ((info && info.events) || []).filter(e => (e.event === 'punch' || e.event === 'shake') && e.t >= after - 0.05).map(e => Math.max(after, e.t)).sort((a, b) => a - b);
}

// fall time (scene seconds) of each of n sprites, in the order given (index 0 falls first); Infinity = stays up.
// count = how many fall; waves = default wave times when the line has no punch/shake anchors.
export function fallTimes(n, info, { waves = [1.2, 2.2, 3.2], after = 0, count = n, seed = 7, gap = [0.08, 0.15], maxT = 4.2 } = {}) {
  const A = anchorWaves(info, after), W = A.length ? A : waves, out = new Array(n).fill(Infinity);
  count = Math.min(n, Math.max(0, count | 0)); if (!count || !W.length) return out;
  const per = Math.ceil(count / W.length);
  for (let w = 0, i = 0; w < W.length && i < count; w++) {
    let tt = W[w];
    for (let k = 0; k < per && i < count; k++, i++) { out[i] = Math.min(maxT, tt); tt += gap[0] + hash(i * 13.7 + seed) * (gap[1] - gap[0]); }
  }
  return out;
}
export const fallenCount = (times, t) => times.reduce((c, ft) => c + (ft <= t ? 1 : 0), 0);
export const lastFall = (times, t) => times.reduce((m, ft) => (ft <= t && ft > m ? ft : m), -1);

// a standing sprite knocked over backwards (back = +1 falls to the right, -1 to the left); dt = seconds since the hit
export function topple(dt, back = 1) {
  if (!(dt >= 0)) return null;
  const a = clamp(dt / 0.12), b = clamp((dt - 0.12) / 0.3), land = dt >= 0.42;
  const rot = back * (0.28 * a + (1.52 - 0.28) * b * b), dx = back * (26 * a + 16 * b), dy = -Math.sin(Math.PI * b) * 14 - 16 * Math.abs(Math.sin(rot));
  return { dx, dy, rot, face: 'ko', pose: land ? 'idle' : 'flail', poof: land ? clamp((dt - 0.42) / 0.5) : -1, stars: land && dt < 2.4, landed: land };
}

// a climber falling off a ladder from height h (px, at scale 1 of the scene) backwards; lands, poof, lies there
export function plunge(dt, h, back = 1) {
  if (!(dt >= 0)) return null;
  const T = Math.sqrt((2 * Math.max(20, h)) / 2600), u = clamp(dt / T), land = dt >= T;
  const dy = Math.min(h, 1300 * dt * dt) - (land ? 16 : 0), dx = back * (40 * u + 220 * u * (1 - u * 0.4)), rot = back * (land ? 1.52 : 0.25 + 1.25 * u);
  return { dx, dy, rot, face: land ? 'ko' : 'terrified', pose: land ? 'idle' : 'flail', poof: land ? clamp((dt - T) / 0.5) : -1, aaa: !land, stars: land && dt - T < 2.2, landed: land, T };
}

// a rider thrown off a galloping horse: flies up and back, spins, lands behind; horse = {dx, dir, gait} runs away the other way
export function unhorse(dt, back = 1, saddle = 110) {
  if (!(dt >= 0)) return null;
  const T = 0.62, u = clamp(dt / T), land = dt >= T;
  const dy = land ? saddle - 16 : -260 * u * (1 - u) * 2 + saddle * u * u, dx = back * (200 * u);
  const rot = back * (land ? 1.52 : u * 2.4);
  return { dx, dy, rot, face: land ? 'ko' : 'dizzy', pose: land ? 'idle' : 'flail', poof: land ? clamp((dt - T) / 0.5) : -1, stars: land && dt - T < 2.2, landed: land,
    horse: { dx: dt < 0.25 ? -back * 30 * dt : -back * 7.5 + back * 760 * (dt - 0.25), turn: dt >= 0.25, rear: clamp(1 - Math.abs(dt - 0.15) / 0.15) } };
}

// draw a sprite under a fall state: draw(x, y, st) draws it with its feet at (x, y); st = null when untouched
export function drawFalling(ctx, x, y, s, st, draw, t = 0) {
  if (!st) return draw(x, y, null);
  ctx.save(); ctx.translate(x + st.dx * s, y + st.dy * s); ctx.rotate(st.rot); draw(0, 0, st); ctx.restore();
  const gx = x + st.dx * s + Math.sin(st.rot) * 70 * s, gy = y + st.dy * s;
  if (st.poof > 0 && st.poof < 1) poof(ctx, gx, gy + 6 * s, s, st.poof);
  if (st.stars) stars(ctx, gx, gy - 26 * s, s, t);
  if (st.aaa) aaa(ctx, x + st.dx * s - Math.sign(st.rot || 1) * 40 * s, y + st.dy * s - 190 * s, s);
}

export function poof(ctx, x, y, s, u) {   // dust ring on landing + "poof"
  ctx.save(); const a = 1 - u;
  for (let i = 0; i < 7; i++) { const ang = Math.PI + (i / 6) * Math.PI, r = (18 + 70 * u) * s;
    ctx.fillStyle = `rgba(226,214,190,${(0.85 * a).toFixed(2)})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * r * 1.4, y + Math.sin(ang) * r * 0.5, (16 + 18 * u) * s, 0, TAU); ctx.fill(); }
  if (u < 0.7 && s > 0.55) { ctx.globalAlpha = 1 - u / 0.7; ctx.font = `900 ${Math.round(30 * s)}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 6 * s; ctx.strokeStyle = INK; ctx.strokeText('poof', x, y - 40 * s - 30 * u * s); ctx.fillStyle = '#f8fafc'; ctx.fillText('poof', x, y - 40 * s - 30 * u * s); }
  ctx.restore();
}
function stars(ctx, x, y, s, t) {
  for (let k = 0; k < 3; k++) { const a = x * 0.01 + k * TAU / 3 + t * 6;
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.beginPath();
    for (let j = 0; j < 10; j++) { const r = (j % 2 ? 4 : 10) * s, b = j / 10 * TAU; const px = x + Math.cos(a) * 34 * s + Math.cos(b) * r, py = y + Math.sin(a) * 10 * s + Math.sin(b) * r; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
function aaa(ctx, x, y, s) {   // small "AAA!" shout bubble over a falling climber
  ctx.save(); ctx.translate(x, y); const k = Math.max(0.6, s);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.ellipse(0, 0, 58 * k, 30 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10 * k, 26 * k); ctx.lineTo(4 * k, 48 * k); ctx.lineTo(12 * k, 24 * k); ctx.fill();
  ctx.font = `900 ${Math.round(28 * k)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#dc2626'; ctx.fillText('AAA!', 0, 1, 100 * k);
  ctx.restore();
}

// wooden board "MONGOLS DOWN" with the running count; bump = seconds since the last fall (pops the number)
export function fallCounter(ctx, x, y, label, value, bump = 9) {
  const k = 1 + 0.25 * Math.max(0, 1 - bump / 0.25);
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-120, -110); ctx.lineTo(-90, -62); ctx.moveTo(120, -110); ctx.lineTo(90, -62); ctx.stroke();
  ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-170, -66, 340, 132, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.3)'; ctx.lineWidth = 3; for (const yy of [-24, 18]) { ctx.beginPath(); ctx.moveTo(-160, yy); ctx.lineTo(160, yy); ctx.stroke(); }
  ctx.fillStyle = '#57534e'; for (const [nx, ny] of [[-152, -50], [152, -50], [-152, 50], [152, 50]]) { ctx.beginPath(); ctx.arc(nx, ny, 5, 0, TAU); ctx.fill(); }
  const fit = globalThis.EMPIRE_FIT_TEXT;
  if (fit) fit(ctx, String(label), 0, -38, 300, 40, { size: 28, color: '#fef3c7', pad: 6 }); else { ctx.fillStyle = '#fef3c7'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(String(label), 0, -32, 290); }
  ctx.save(); ctx.translate(0, 22); ctx.scale(k, k); ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 10; ctx.strokeStyle = INK; const txt = Math.round(value).toLocaleString('en-US'); ctx.strokeText(txt, 0, 0, 300); ctx.fillStyle = '#fde047'; ctx.fillText(txt, 0, 0, 300); ctx.restore();
  ctx.restore();
}

// "<ENEMY> DOWN" label from a look name
export function downLabel(look, p) {
  if (p && p.fallen_label) return String(p.fallen_label);
  const L = { mongol: 'MONGOLS', crusader: 'CRUSADERS', seljuk: 'SELJUKS', gaul: 'GAULS', viking: 'VIKINGS', russian: 'RUSSIANS', cossack: 'COSSACKS', french: 'FRENCH', venetian: 'VENETIANS', bulgar: 'BULGARS' }[String(look || '').toLowerCase()];
  return (L || 'ENEMIES') + ' DOWN';
}
