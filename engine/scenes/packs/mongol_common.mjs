// mongol_common (Claude): shared drawing kit for the Byzantium-1204-vs-Mongols scenes (mongol_pack, mongol_pack2).
// Characters come from the Napoleon-pack rig (globalThis.EMPIRE_NP, set by napoleon_pack.mjs): same flat look as the other scenes.
export const W = 1920, H = 1080, INK = '#2a1a1f', FONT = '"DejaVu Sans", Arial, sans-serif', TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const popEase = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const hash = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
export const NP = () => globalThis.EMPIRE_NP;
export const fit = (ctx, text, cx, cy, w, h, o) => { const f = globalThis.EMPIRE_FIT_TEXT; if (f) f(ctx, String(text), cx, cy, w, h, o); else { ctx.save(); ctx.fillStyle = o.color || '#fff'; ctx.font = `900 ${o.size || 30}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(text), cx, cy, w - 10); ctx.restore(); } };

// throne_hall face names -> rig faces (ko / dizzy / calm / curious are drawn as themselves)
const FACE = { sus: 'deadInside', scream: 'panic', cool: 'smug', nervous: 'terrified', crying: 'terrified', starstruck: 'delight', proud: 'delight' };
const OWN = new Set(['angry', 'rage', 'terrified', 'panic', 'money', 'smug', 'troll', 'deadInside', 'delight', 'ko', 'dizzy', 'calm', 'curious']);
export const face = f => (OWN.has(f) ? f : FACE[f] || 'delight');

// cast code -> puppet (Byzantium side red, Olaf the Varangian, Subutai, Mongol riders, the notary...)
export function cast(who) {
  const C = {
    king: { role: 'king', cape: true, weapon: 'none', face: 'sus' },
    olaf: { role: 'viking', weapon: 'axe', face: 'rage' }, viking: { role: 'viking', weapon: 'axe', face: 'angry' },
    soldier: { role: 'byzantine', weapon: 'spear', face: 'angry' }, guard: { role: 'byzantine', weapon: 'spear', face: 'angry' }, archer: { role: 'byzantine', weapon: 'bow', face: 'angry' },
    subutai: { role: 'subutai', weapon: 'notebook', face: 'calm' },
    mongol: { role: 'mongol', weapon: 'bow', face: 'angry' }, rider: { role: 'mongol', weapon: 'bow', face: 'angry' },
    mongol_envoy: { role: 'mongol', weapon: 'scroll', face: 'smug', hatCol: '#7c2d12', trimCol: '#facc15' },
    champion: { role: 'mongol', weapon: 'none', face: 'rage', tunicCol: '#b91c1c', trimCol: '#facc15', hatCol: '#b91c1c', quiver: false },
    notary: { role: 'citizen', tunicCol: '#f5ebe0', glasses: true, weapon: 'scroll', face: 'terrified', sweat: true },
    citizen: { role: 'citizen', tunicCol: '#d97706', face: 'delight' },
  };
  if (C[who]) return C[who];
  const T = NP() && NP().tentCast ? NP().tentCast(who) : null;   // chancellor, general, envoy, senator, queen... like throne_hall
  return T || C.citizen;
}
// draw one cast member; o: {x, y, s, dir, face, pose, phase, weapon, sweat, ...extra rig opts}
export function person(ctx, who, o) {
  const C = typeof who === 'string' ? cast(who) : who, f = face(o.face || C.face || 'delight');
  NP().drawChar(ctx, { ...C, x: o.x, y: o.y, scale: o.s, dir: o.dir || 1, face: f, pose: o.pose || 'idle', phase: o.phase || 0, weapon: o.weapon !== undefined ? o.weapon : C.weapon || 'none',
    sweat: o.sweat !== undefined ? o.sweat : !!C.sweat || f === 'terrified' || f === 'panic', shadow: o.shadow !== false, draw: o.draw, weaponRot: o.weaponRot });
}

// small stocky steppe pony, shaggy mane and forelock; facing dir; gait 'gallop' | 'walk' | 'stand'; hooves at (x, y)
export function pony(ctx, { x, y, s = 1, dir = 1, phase = 0, gait = 'gallop', col = '#a16207', mane = '#3b2414', cloth = '#1e40af', rear = 0, shadow = true }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const cyc = phase * TAU, k = gait === 'gallop' ? 1 : gait === 'walk' ? 0.45 : 0.05, bob = gait === 'gallop' ? -Math.abs(Math.sin(cyc)) * 9 : 0;
  if (shadow) { ctx.fillStyle = 'rgba(15,10,14,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 9, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, bob); if (rear) { ctx.translate(-40, 0); ctx.rotate(-0.4 * rear); ctx.translate(40, 0); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const leg = (hx, a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 12; const kx = hx + Math.sin(a) * 16, fx = hx + Math.sin(a) * 24;
    ctx.beginPath(); ctx.moveTo(hx, -44); ctx.lineTo(kx, -22); ctx.lineTo(fx, -3 - bob); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(fx + 2, -3 - bob, 8, 5, 0, 0, TAU); ctx.fill(); };
  const sh = a => Math.sin(cyc + a) * 0.85 * k;
  leg(-34, sh(Math.PI * 0.5), INK); leg(36, sh(Math.PI * 1.5), INK);
  ctx.strokeStyle = mane; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-54, -70); ctx.quadraticCurveTo(-84, -62 + Math.sin(cyc * 2) * 8, -88, -28); ctx.stroke();   // bushy tail
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-58, -64); ctx.quadraticCurveTo(-94, -50 + Math.sin(cyc * 2 + 1) * 8, -80, -22); ctx.stroke();
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  rr(ctx, -60, -92, 116, 52, 26); ctx.fill(); ctx.stroke();   // round barrel body
  ctx.beginPath(); ctx.moveTo(30, -84); ctx.lineTo(56, -124); ctx.lineTo(76, -112); ctx.lineTo(56, -58); ctx.closePath(); ctx.fill(); ctx.stroke();   // short thick neck
  ctx.beginPath(); ctx.ellipse(76, -114, 24, 15, 0.45, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(58, -130); ctx.lineTo(62, -146); ctx.lineTo(70, -130); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = mane; ctx.beginPath(); ctx.moveTo(30, -88);   // shaggy mane in tufts + forelock
  for (let i = 0; i <= 6; i++) { const u = i / 6, mx = lerp(30, 60, u), my = lerp(-88, -132, u); ctx.lineTo(mx - 14, my + 4 + Math.sin(cyc * 2 + i) * 3); ctx.lineTo(mx - 2, my - 6); }
  ctx.lineTo(66, -128); ctx.lineTo(80, -122); ctx.lineTo(70, -116); ctx.lineTo(46, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(76, -120, 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(77.5, -120, 2.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(94, -106, 2.4, 0, TAU); ctx.fill();
  if (cloth) { ctx.fillStyle = cloth; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; rr(ctx, -22, -94, 50, 32, 6); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.strokeRect(-17, -89, 40, 22); }
  const near = '#7c4a13'; leg(-26, sh(0), near); leg(44, sh(Math.PI), near);
  ctx.restore();
}
// mounted character (rider drawn first, the pony's saddle covers the legs)
export function rider(ctx, { x, y, s = 1, dir = 1, phase = 0, gait = 'gallop', who = 'mongol', face: f, weapon, draw, horseCol, cloth, pose }) {
  const bob = gait === 'gallop' ? -Math.abs(Math.sin(phase * TAU)) * 9 * s : 0;
  person(ctx, who, { x: x - dir * 6 * s, y: y - 56 * s + bob, s: s * 0.95, dir, face: f, pose: pose || 'ride', phase, weapon, draw, shadow: false });
  pony(ctx, { x, y, s, dir, phase, gait, col: horseCol || '#a16207', cloth: cloth === undefined ? (who === 'mongol' || who === 'subutai' ? '#1e40af' : '#dc2626') : cloth });
}

export function arrow(ctx, x, y, ang, len = 70, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(14, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 10, -7); ctx.lineTo(-len + 8, 0); ctx.lineTo(-len - 10, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// an arrow in flight from (x0,y0) to (x1,y1) on a lob, u = 0..1
export function flyingArrow(ctx, x0, y0, x1, y1, u, lob = 160, s = 1) {
  const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(Math.PI * u) * lob;
  const dx = x1 - x0, dy = (y1 - y0) - Math.cos(Math.PI * u) * Math.PI * lob; arrow(ctx, x, y, Math.atan2(dy, dx), 56, s);
}

export function dust(ctx, x, y, r, a = 0.45, col = '214,196,165') { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
export function smoke(ctx, x, y, r, a = 0.6) { ctx.fillStyle = `rgba(68,64,60,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.7, y + r * 0.2, r * 0.75, 0, TAU); ctx.arc(x - r * 0.7, y + r * 0.25, r * 0.7, 0, TAU); ctx.fill(); }

// steppe sky + rolling ground; horizon at hy
export function steppe(ctx, t, { hy = 520, sky = ['#7dd3fc', '#fde7c3'], ground = ['#c9a96a', '#9a7b45'], hills = '#8b9a5b', clouds = true } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, hy + 80);
  if (clouds) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [cx, cy, sc] of [[260, 120, 1], [1180, 80, 0.8], [1700, 150, 0.7]]) for (const [dx, dy, r] of [[0, 0, 44], [50, -16, 54], [106, 0, 42]]) { ctx.beginPath(); ctx.arc(cx + dx * sc + t * 5, cy + dy * sc, r * sc, 0, TAU); ctx.fill(); } }
  ctx.fillStyle = hills; ctx.beginPath(); ctx.moveTo(-40, hy + 10); for (let x = -40; x <= W + 40; x += 80) ctx.lineTo(x, hy - 30 - Math.sin(x * 0.006) * 26 - Math.sin(x * 0.017) * 10); ctx.lineTo(W + 40, hy + 20); ctx.closePath(); ctx.fill();
  const gg = ctx.createLinearGradient(0, hy, 0, H); gg.addColorStop(0, ground[0]); gg.addColorStop(1, ground[1]); ctx.fillStyle = gg; ctx.fillRect(-40, hy, W + 80, H - hy + 40);
  ctx.strokeStyle = 'rgba(77,94,40,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 46; i++) { const x = hash(i * 7.3) * W, y = hy + 30 + hash(i * 9.1) * (H - hy - 40); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 13); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 12); ctx.stroke(); }
}

// horsetail standard (tug): pole, gold trident top, swinging black horsetails
export function tug(ctx, x, y, h, t, s = 1, col = '#111827') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, -h - 4); ctx.lineTo(-14, -h - 22); ctx.moveTo(14, -h - 4); ctx.lineTo(14, -h - 22); ctx.moveTo(0, -h); ctx.lineTo(0, -h - 34); ctx.moveTo(-14, -h - 4); ctx.lineTo(14, -h - 4); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -h + 6, 9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.12, sw = Math.sin(t * 3 + i) * 10; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 8, -h + 14); ctx.quadraticCurveTo(Math.sin(a) * 26 + sw * 0.5, -h + 50, Math.sin(a) * 34 + sw, -h + 92); ctx.stroke(); }
  ctx.restore();
}

// stone wall face (x, top y, width, height); crenels on top; tone: 'sand' | 'grey'
export function stoneWall(ctx, x, y, w, h, { crenel = true, tone = 'sand', mw = 44, gap = 30, ch = 46 } = {}) {
  const base = tone === 'grey' ? ['#a8a29e', '#78716c'] : ['#e7c995', '#c49a5a'];
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(42,26,31,0.28)'; ctx.lineWidth = 2.5;
  for (let r = 0, yy = y + 12; yy < y + h; r++, yy += 40) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); for (let xx = x + (r % 2 ? 30 : 0); xx < x + w; xx += 64) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, Math.min(yy + 40, y + h)); ctx.stroke(); } }
  ctx.strokeStyle = 'rgba(185,28,28,0.45)'; ctx.lineWidth = 6; for (const yy of [y + h * 0.35, y + h * 0.7]) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }   // the brick bands of the Theodosian walls
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
  if (crenel) { ctx.fillStyle = base[0]; for (let xx = x; xx < x + w - 6; xx += mw + gap) { const ww = Math.min(mw, x + w - xx); ctx.fillRect(xx, y - ch, ww, ch + 3); ctx.strokeRect(xx, y - ch, ww, ch); } }
}
export function tower(ctx, x, y, w, h, t, flag = true) {   // square tower with a red roof and the red/gold-cross flag
  stoneWall(ctx, x, y, w, h, { crenel: false });
  ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x + w / 2, y - w * 0.7); ctx.lineTo(x + w + 16, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1f2937'; for (const k of [0.3, 0.62]) { rr(ctx, x + w / 2 - 12, y + h * k, 24, 40, 12); ctx.fill(); }
  if (flag) { const fx = x + w / 2, fy = y - w * 0.7, wv = Math.sin(t * 3) * 5; ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 90); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(fx, fy - 88); ctx.quadraticCurveTo(fx + 40, fy - 96 + wv, fx + 82, fy - 86 + wv); ctx.lineTo(fx + 82, fy - 44 + wv); ctx.quadraticCurveTo(fx + 40, fy - 52 + wv, fx, fy - 46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(fx + 34, fy - 84 + wv * 0.5, 9, 36); ctx.fillRect(fx + 22, fy - 72 + wv * 0.5, 34, 9); }
}

// Greek fire: a flaming, slightly green-tinged gush
export function greekFire(ctx, x, y, s, t, seed = 1) {
  const f = NP() && NP().drawFlame; if (f) f(ctx, x, y, s, t, seed);
  ctx.fillStyle = `rgba(132,204,22,${(0.35 + 0.15 * Math.sin(t * 9 + seed)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(x, y - 30 * s * 3, 20 * s * 3, 40 * s * 3, 0, 0, TAU); ctx.fill();
}

// wooden sign / tag with fitted text
export function tag(ctx, text, x, y, w, h, bg = '#b91c1c', fg = '#ffffff', size = 34, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.stroke();
  fit(ctx, text, 0, 2, w, h, { size, color: fg, pad: 12 }); ctx.restore();
}
// big stamp-like label that pops (e.g. "TRAP")
export function popLabel(ctx, text, x, y, k, bg = '#dc2626', fg = '#fef08a', rot = -0.06, w = 300, h = 110, size = 70) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = fg; ctx.lineWidth = 4; rr(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 10); ctx.stroke();
  fit(ctx, text, 0, 3, w, h, { size, color: fg, pad: 22 }); ctx.restore();
}
export function bubble(ctx, x, y, text, k, tail = 'down', w = 520) { const b = globalThis.EMPIRE_DRAW_BUBBLE; if (b && text) b(ctx, x, y, String(text), k, tail, w); }

// far-away rider silhouette (cheap, for big hordes); bow: raised bow
export function tinyRider(ctx, x, y, s, t, k, col = '#3b2414', bow = false) {
  const b = Math.abs(Math.sin(t * 6 + k)) * 4 * s; ctx.save(); ctx.translate(x, y - b); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, -40, 46, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(-34, -40, 10, 40); ctx.fillRect(24, -40, 10, 40);
  ctx.beginPath(); ctx.moveTo(-36, -54); ctx.lineTo(-62, -86); ctx.lineTo(-50, -92); ctx.lineTo(-24, -52); ctx.fill();
  ctx.fillRect(-10, -96, 20, 44); ctx.beginPath(); ctx.arc(0, -104, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -112); ctx.lineTo(0, -138); ctx.lineTo(14, -112); ctx.fill();
  if (bow) { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-30, -120, 26, -2.3, 0.7); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-30 + Math.cos(-2.3) * 26, -120 + Math.sin(-2.3) * 26); ctx.lineTo(-30 + Math.cos(0.7) * 26, -120 + Math.sin(0.7) * 26); ctx.stroke(); }
  else if (k % 4 === 0) ctx.fillRect(16, -150, 4, 90);
  ctx.restore();
}
// slot people like throne_hall: who (cast code | "none"), x, ground y, dir, face, mode (idle|cheer|slash), enter (walks in from its edge)
export function slot(ctx, p, k, def, x, y, s, dir, t, extra = {}) {
  const who = p[k] === undefined ? def : p[k]; if (!who || who === 'none') return null;
  const ent = p.enter === k ? smooth(0, 1.3, t) : 1, xx = p.enter === k ? lerp(dir > 0 ? -200 : W + 200, x, ent) : x;
  const md = p[k + '_mode'], pose = ent < 1 ? 'run' : md === 'cheer' ? 'cheer' : md === 'slash' ? 'fight' : extra.pose || 'idle';
  person(ctx, who, { x: xx + (extra.jitter || 0), y, s, dir, face: p[k + '_face'] || extra.face, pose, phase: t * (ent < 1 ? 1.8 : 0.7) + (extra.ph || 0), weapon: extra.weapon });
  return { x: xx, who };
}
