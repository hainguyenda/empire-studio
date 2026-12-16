// engine/scenes/packs/napoleon_pack.mjs: Napoleon 1812 scenes #147-153 (drawn by Claude on Gemini's harbor_battle_pack puppet engine,
// extended with French shako / Russian fur hat / Cossack / Napoleon & Tsar bicornes, muskets, horses, cannons and wagons)
// Pure deterministic Canvas 2D · no imports · bottom 130px (y > 950) kept clear

const W = 1920, H = 1080;
const INK = '#2a1a1f';
const FONT = '"DejaVu Sans", Arial, sans-serif';
const TAU = Math.PI * 2;

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, u) { return a + (b - a) * u; }
function smooth(a, b, x) {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}
function popEase(u) {
  u = clamp(u, 0, 1);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}
function hash01(s) {
  const v = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function rRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.05) {
  if (pop <= 0.01 || !text) return;
  const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 46, pad: 76, min: 300, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(pop, pop);
  ctx.font = `900 46px ${FONT}`;
  const bw = Math.max(300, ctx.measureText(text).width + 76);
  // Drop shadow
  ctx.fillStyle = 'rgba(10, 8, 12, 0.45)';
  rRect(ctx, -bw / 2 + 8, -36, bw, 84, 16);
  ctx.fill();
  // Main badge
  ctx.fillStyle = bgCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  rRect(ctx, -bw / 2, -42, bw, 84, 16);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, 0, 2);
  ctx.fillStyle = txtCol;
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function drawTag(ctx, text, x, y, bgCol, txtCol = '#ffffff', size = 30) {
  if (!text) return;
  ctx.save();
  ctx.font = `900 ${size}px ${FONT}`;
  const bw = ctx.measureText(text).width + 42;
  const bh = size * 1.72;
  ctx.fillStyle = 'rgba(10, 8, 12, 0.35)';
  rRect(ctx, x - bw / 2 + 4, y - bh / 2 + 5, bw, bh, 13);
  ctx.fill();
  ctx.fillStyle = bgCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  rRect(ctx, x - bw / 2, y - bh / 2, bw, bh, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = txtCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 2);
  ctx.restore();
}

function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 540) {
  if (pop <= 0.01 || !text) return;
  if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 30, pad: 58, min: 220, bh: 78, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.font = `900 30px ${FONT}`;
  const bw = Math.min(maxW, Math.max(220, ctx.measureText(text).width + 58));
  const bh = 78;
  const fit = Math.min(30, Math.floor(30 * (bw - 44) / Math.max(1, ctx.measureText(text).width)));   // long text: shrink to fit the bubble
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  rRect(ctx, -bw / 2, -bh / 2, bw, bh, 22);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  if (tail === 'down') {
    ctx.moveTo(-16, bh / 2 - 2); ctx.lineTo(0, bh / 2 + 26); ctx.lineTo(16, bh / 2 - 2);
  } else if (tail === 'left') {
    ctx.moveTo(-bw / 2 + 2, -12); ctx.lineTo(-bw / 2 - 26, 6); ctx.lineTo(-bw / 2 + 2, 18);
  } else {
    ctx.moveTo(bw / 2 - 2, -12); ctx.lineTo(bw / 2 + 26, 6); ctx.lineTo(bw / 2 - 2, 18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  if (tail === 'down') ctx.fillRect(-13, bh / 2 - 8, 26, 10);
  else if (tail === 'left') ctx.fillRect(-bw / 2 - 2, -9, 10, 24);
  else ctx.fillRect(bw / 2 - 8, -9, 10, 24);
  ctx.fillStyle = INK;
  ctx.font = `900 ${fit}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function drawBurst(ctx, x, y, text, pop, col = '#fde047', txtCol = INK) {
  if (pop <= 0.01 || !text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.rotate(-0.08);
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const r = i % 2 ? 78 : 138;
    const a = (i / 20) * TAU;
    const px = Math.cos(a) * r * 1.38;
    const py = Math.sin(a) * r * 0.85;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.font = `900 50px ${FONT}`;
  { const _w = ctx.measureText(text).width; if (_w > 198) ctx.font = `900 ${Math.max(25, Math.floor(50 * 198 / _w))}px ${FONT}`; }   // long word: shrink to stay inside the burst
  if (ctx.measureText(text).width > 198 * 1.02) { globalThis.EMPIRE_FIT_TEXT(ctx, text, 0, 3, 218, 125, { size: 50, color: txtCol, stroke: '#ffffff', strokeWidth: 6, pad: 4 }); ctx.restore(); return; }   // still too long: two lines
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText(text, 0, 3);
  ctx.fillStyle = txtCol;
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

function drawFlame(ctx, x, y, size, t, seed) {
  if (size <= 0.02) return;
  const cols = ['#dc2626', '#f97316', '#fde047'];
  const ks = [1.0, 0.72, 0.44];
  for (let i = 0; i < 3; i++) {
    const k = ks[i];
    const w = 58 * size * k;
    const h = 152 * size * k * (1 + 0.14 * Math.sin(t * 17 + seed + i * 1.3));
    const sway = Math.sin(t * 10 + seed + i) * w * 0.28;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 1.12, y - h * 0.55, x + sway, y - h);
    ctx.quadraticCurveTo(x + w * 1.12, y - h * 0.55, x + w, y);
    ctx.closePath();
    ctx.fill();
  }
}

// =========================================================================
// OVERSIMPLIFIED CARTOON PUPPET ENGINE
// =========================================================================
function drawFace(ctx, face, R, dir = 1, sweat = false) {
  ctx.save();
  ctx.translate(dir * R * 0.1, 0);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.26;

  if (face === 'angry' || face === 'rage') {
    ctx.lineWidth = Math.max(3, R * 0.12);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.18, ey - R * 0.22); ctx.lineTo(exL + R * 0.14, ey - R * 0.05);
    ctx.moveTo(exR + R * 0.18, ey - R * 0.22); ctx.lineTo(exR - R * 0.14, ey - R * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, TAU);
    ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, TAU);
    ctx.fill();
    ctx.fillStyle = face === 'rage' ? '#7f1d1d' : '#ffffff';
    ctx.lineWidth = Math.max(2.5, R * 0.085);
    rRect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, face === 'rage' ? R * 0.34 : R * 0.2, R * 0.1);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
  } else if (face === 'terrified' || face === 'panic') {
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = Math.max(2.5, R * 0.085);
    ctx.beginPath();
    ctx.ellipse(exL, ey, R * 0.18, R * 0.23, 0, 0, TAU);
    ctx.ellipse(exR, ey, R * 0.18, R * 0.23, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(exL, ey, R * 0.048, 0, TAU);
    ctx.arc(exR, ey, R * 0.048, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, my + R * 0.12, R * 0.24, R * 0.28, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
  } else if (face === 'money') {
    ctx.font = `900 ${Math.round(R * 0.64)}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, R * 0.09);
    ctx.strokeStyle = INK; ctx.fillStyle = '#22c55e';
    ctx.strokeText('$', exL, ey); ctx.fillText('$', exL, ey);
    ctx.strokeText('$', exR, ey); ctx.fillText('$', exR, ey);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.34, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (face === 'smug' || face === 'troll') {
    ctx.lineWidth = Math.max(2.5, R * 0.09);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.16, ey - R * 0.16); ctx.quadraticCurveTo(exL, ey - R * 0.26, exL + R * 0.16, ey - R * 0.14);
    ctx.moveTo(exR - R * 0.16, ey - R * 0.14); ctx.quadraticCurveTo(exR, ey - R * 0.26, exR + R * 0.16, ey - R * 0.16);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, TAU);
    ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.05, 0, TAU);
    ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.05, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-R * 0.38, my - R * 0.05);
    ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.38, my - R * 0.08);
    ctx.quadraticCurveTo(R * 0.28, my + R * 0.32, 0, my + R * 0.3);
    ctx.quadraticCurveTo(-R * 0.28, my + R * 0.32, -R * 0.38, my - R * 0.05);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (face === 'deadInside') {
    ctx.lineWidth = Math.max(2.8, R * 0.095);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.16, ey); ctx.lineTo(exL + R * 0.16, ey);
    ctx.moveTo(exR - R * 0.16, ey); ctx.lineTo(exR + R * 0.16, ey);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.06, R * 0.065, 0, Math.PI);
    ctx.arc(exR, ey + R * 0.06, R * 0.065, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08);
    ctx.stroke();
  } else if (face === 'ko') {   // X_X: knocked out
    ctx.lineWidth = Math.max(3, R * 0.1);
    for (const ex of [exL, exR]) { ctx.beginPath(); ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13); ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-R * 0.24, my + R * 0.06); ctx.quadraticCurveTo(-R * 0.12, my - R * 0.06, 0, my + R * 0.06); ctx.quadraticCurveTo(R * 0.12, my + R * 0.18, R * 0.24, my + R * 0.06); ctx.stroke();
    ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(R * 0.08, my + R * 0.16, R * 0.08, R * 0.12, 0, 0, Math.PI); ctx.fill();
  } else if (face === 'dizzy') {   // swirly eyes
    ctx.lineWidth = Math.max(2, R * 0.06);
    for (const ex of [exL, exR]) { ctx.beginPath(); for (let a = 0; a < TAU * 2.4; a += 0.25) { const r = R * 0.02 + a * R * 0.016; const px = ex + Math.cos(a) * r, py = ey + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(0, my + R * 0.08, R * 0.12, R * 0.15, 0, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (face === 'calm' || face === 'curious') {   // calm monolid eyes (Subutai); curious: one brow up
    ctx.lineWidth = Math.max(3, R * 0.1);
    for (const ex of [exL, exR]) { ctx.beginPath(); ctx.moveTo(ex - R * 0.15, ey + R * 0.02); ctx.quadraticCurveTo(ex, ey - R * 0.07, ex + R * 0.15, ey + R * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + R * 0.02, ey + R * 0.05, R * 0.05, 0, TAU); ctx.fill(); }
    ctx.lineWidth = Math.max(2.4, R * 0.075);
    if (face === 'curious') { ctx.beginPath(); ctx.moveTo(exR - R * 0.16, ey - R * 0.24); ctx.quadraticCurveTo(exR, ey - R * 0.36, exR + R * 0.18, ey - R * 0.26); ctx.stroke();
      ctx.beginPath(); ctx.arc(R * 0.02, my + R * 0.06, R * 0.07, 0, TAU); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(exL - R * 0.16, ey - R * 0.22); ctx.lineTo(exL + R * 0.14, ey - R * 0.2); ctx.moveTo(exR - R * 0.14, ey - R * 0.2); ctx.lineTo(exR + R * 0.16, ey - R * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R * 0.16, my + R * 0.06); ctx.quadraticCurveTo(0, my + R * 0.13, R * 0.16, my + R * 0.06); ctx.stroke(); }
  } else {
    // proud / delight
    ctx.lineWidth = Math.max(3, R * 0.1);
    ctx.beginPath(); ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
    ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.28, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  if (sweat) {
    ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.06);
    ctx.beginPath();
    ctx.moveTo(R * 0.6, -R * 0.5);
    ctx.quadraticCurveTo(R * 0.76, -R * 0.16, R * 0.6, -R * 0.1);
    ctx.quadraticCurveTo(R * 0.44, -R * 0.16, R * 0.6, -R * 0.5);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'delight', dir = 1, sweat = false, beard = '#ea580c', hatCol = null }) {
  const opts2 = { hatCol };
  globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
  ctx.save();
  ctx.translate(x, y);
  // White egg head with crescent rim shading
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, R * 0.115);
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(180,196,222,0.34)';
  ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, TAU); ctx.stroke();

  drawFace(ctx, face, R, dir, sweat);
  if (globalThis.__NP_GLASSES) { ctx.save(); ctx.translate(dir * R * 0.1, 0); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, R * 0.09); ctx.fillStyle = 'rgba(186,230,253,0.35)';
    for (const sx of [-0.28, 0.24]) { ctx.beginPath(); ctx.arc(sx * R, -R * 0.06, R * 0.24, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-R * 0.05, -R * 0.08); ctx.lineTo(R * 0.01, -R * 0.08); ctx.stroke(); ctx.restore(); }

  ctx.lineWidth = Math.max(3.2, R * 0.095);
  ctx.lineJoin = 'round';
  if (role === 'king') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, typeof dir !== 'undefined' ? dir : 1); else {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-R * 0.84, -R * 0.62); ctx.lineTo(-R * 0.96, -R * 1.44);
    ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.58);
    ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.96, -R * 1.44);
    ctx.lineTo(R * 0.84, -R * 0.62); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.14, 0, TAU); ctx.fill();
  }
        } else if (role === 'general' || role === 'byzantine') {
    ctx.fillStyle = role === 'general' ? '#dc2626' : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-dir * R * 0.86, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.88, dir * R * 0.92, -R * 0.92);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-R * 0.14, -R * 1.24, R * 0.28, R * 0.96);
  } else if (role === 'viking') {
    // Braided thick beard
    ctx.fillStyle = beard;
    ctx.beginPath();
    ctx.moveTo(-R * 0.82, R * 0.34);
    ctx.quadraticCurveTo(-R * 0.45, R * 1.38, 0, R * 1.18);
    ctx.quadraticCurveTo(R * 0.45, R * 1.38, R * 0.82, R * 0.34);
    ctx.quadraticCurveTo(0, R * 0.66, -R * 0.82, R * 0.34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Curved white horns
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-R * 0.74, -R * 0.64); ctx.quadraticCurveTo(-R * 1.42, -R * 1.24, -R * 0.92, -R * 1.58);
    ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(R * 0.74, -R * 0.64); ctx.quadraticCurveTo(R * 1.42, -R * 1.24, R * 0.92, -R * 1.58);
    ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
    // Iron dome helm
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-R * 0.14, -R * 1.24, R * 0.28, R * 0.98);
  } else if (role === 'crusader' || role === 'venetian') {
    // Kettle helm
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(0, -R * 0.32, R * 0.96, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    rRect(ctx, -R * 1.26, -R * 0.46, R * 2.52, R * 0.24, 8); ctx.fill(); ctx.stroke();
    if (role === 'venetian') {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0, -R * 1.26, R * 0.18, 0, TAU); ctx.fill(); ctx.stroke();
    }
  } else if (role === 'french') {
    drawShako(ctx, R, dir);
  } else if (role === 'russian') {
    drawFurHat(ctx, R, '#2b1d16', true);
  } else if (role === 'cossack') {
    drawFurHat(ctx, R * 0.86, '#3f2a1d', false);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(0, -R * 1.32, R * 0.62, R * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  } else if ((role === 'napoleon' || role === 'tsar' || role === 'marshal' || role === 'davout') && !globalThis.__NP_NOHAT) {
    drawBicorne(ctx, R, role);
  } else if (role === 'mongol') {   // steppe rider: drooping moustache, conical felt hat with a thick fur brim and a red tassel
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, R * 0.08);
    ctx.beginPath(); ctx.moveTo(dir * R * 0.1 - R * 0.06, R * 0.18); ctx.quadraticCurveTo(dir * R * 0.1 - R * 0.3, R * 0.2, dir * R * 0.1 - R * 0.36, R * 0.46); ctx.moveTo(dir * R * 0.1 + R * 0.06, R * 0.18); ctx.quadraticCurveTo(dir * R * 0.1 + R * 0.3, R * 0.2, dir * R * 0.1 + R * 0.36, R * 0.46); ctx.stroke();
    ctx.lineWidth = Math.max(3.2, R * 0.095);
    ctx.fillStyle = opts2.hatCol || '#1e40af'; ctx.beginPath(); ctx.moveTo(-R * 0.86, -R * 0.6); ctx.quadraticCurveTo(-R * 0.3, -R * 1.5, 0, -R * 1.66); ctx.quadraticCurveTo(R * 0.3, -R * 1.5, R * 0.86, -R * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, -R * 1.68, R * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#78350f'; rRect(ctx, -R * 1.12, -R * 0.84, R * 2.24, R * 0.4, R * 0.2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,26,31,0.45)'; ctx.lineWidth = 2; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.24, -R * 0.8); ctx.lineTo(i * R * 0.24 + 3, -R * 0.5); ctx.stroke(); }
  } else if (role === 'subutai') {   // Subutai: long thin beard + moustache, tall pointed fur hat (dark blue, gold trim)
    ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = Math.max(3, R * 0.09); const bx = dir * R * 0.1;
    ctx.beginPath(); ctx.moveTo(bx - R * 0.08, R * 0.2); ctx.quadraticCurveTo(bx - R * 0.36, R * 0.24, bx - R * 0.42, R * 0.56); ctx.moveTo(bx + R * 0.08, R * 0.2); ctx.quadraticCurveTo(bx + R * 0.36, R * 0.24, bx + R * 0.42, R * 0.56); ctx.stroke();
    ctx.lineWidth = Math.max(4, R * 0.13); ctx.beginPath(); ctx.moveTo(bx - R * 0.06, R * 0.58); ctx.quadraticCurveTo(bx - R * 0.14, R * 1.3, bx + R * 0.02, R * 2.0); ctx.moveTo(bx + R * 0.08, R * 0.58); ctx.quadraticCurveTo(bx + R * 0.18, R * 1.2, bx + R * 0.14, R * 1.85); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.2, R * 0.095);
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.moveTo(-R * 0.84, -R * 0.62); ctx.quadraticCurveTo(-R * 0.4, -R * 1.6, dir * R * 0.12, -R * 2.05); ctx.quadraticCurveTo(R * 0.4, -R * 1.6, R * 0.84, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(3, R * 0.09); ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 1.02); ctx.quadraticCurveTo(0, -R * 1.2, R * 0.5, -R * 1.02); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.2, R * 0.095);
    ctx.fillStyle = '#57381c'; rRect(ctx, -R * 1.16, -R * 0.86, R * 2.32, R * 0.44, R * 0.22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.24, -R * 0.82); ctx.lineTo(i * R * 0.24 + 3, -R * 0.5); ctx.stroke(); }
  }
  ctx.restore();
}

// ---- Napoleonic headgear ----
function drawShako(ctx, R, dir = 1) {
  ctx.fillStyle = '#1f1720';
  ctx.beginPath();
  ctx.moveTo(-R * 0.8, -R * 0.52); ctx.lineTo(-R * 0.92, -R * 1.66); ctx.lineTo(R * 0.92, -R * 1.66); ctx.lineTo(R * 0.8, -R * 0.52);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-R * 0.9, -R * 1.62, R * 1.8, R * 0.14);
  ctx.beginPath(); ctx.moveTo(0, -R * 1.34); ctx.lineTo(R * 0.26, -R * 1.05); ctx.lineTo(0, -R * 0.76); ctx.lineTo(-R * 0.26, -R * 1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.ellipse(dir * R * 0.3, -R * 0.52, R * 0.78, R * 0.15, dir * 0.12, 0, TAU); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.ellipse(0, -R * 1.92, R * 0.2, R * 0.34, 0, 0, TAU); ctx.fill(); ctx.stroke();
}

function drawFurHat(ctx, R, col, badge) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-R * 0.92, -R * 0.5);
  ctx.lineTo(-R * 0.98, -R * 1.5);
  for (let i = 0; i < 6; i++) { const x0 = -R * 0.98 + i * R * 0.392; ctx.quadraticCurveTo(x0 + R * 0.196, -R * 1.78, x0 + R * 0.392, -R * 1.5); }
  ctx.lineTo(R * 0.92, -R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = Math.max(2, R * 0.06);
  for (let i = 0; i < 5; i++) { const xx = -R * 0.66 + i * R * 0.33; ctx.beginPath(); ctx.moveTo(xx, -R * 0.66); ctx.lineTo(xx + R * 0.08, -R * 1.38); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.2, R * 0.095);
  if (badge) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(0, -R * 1.0, R * 0.2, 0, TAU); ctx.fill(); ctx.stroke();
  }
}

function drawBicorne(ctx, R, role = 'napoleon') {
  if (role === 'marshal') {
    // Murat: more feathers than a parrot
    const cols = ['#f8fafc', '#dc2626', '#facc15', '#f8fafc', '#38bdf8'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.save(); ctx.translate(-R * 0.3 + i * R * 0.16, -R * 1.4); ctx.rotate(-0.7 + i * 0.32);
      ctx.beginPath(); ctx.ellipse(0, -R * 0.55, R * 0.2, R * 0.7, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    });
  } else if (role === 'tsar') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(0, -R * 1.62, R * 0.62, R * 0.26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#111014';
  ctx.beginPath();
  ctx.moveTo(-R * 1.5, -R * 0.58);
  ctx.quadraticCurveTo(-R * 0.7, -R * 1.92, 0, -R * 1.62);
  ctx.quadraticCurveTo(R * 0.7, -R * 1.92, R * 1.5, -R * 0.58);
  ctx.quadraticCurveTo(0, -R * 0.92, -R * 1.5, -R * 0.58);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2.4, R * 0.07);
  ctx.beginPath();
  ctx.moveTo(-R * 1.36, -R * 0.66); ctx.quadraticCurveTo(-R * 0.7, -R * 1.78, 0, -R * 1.52);
  ctx.quadraticCurveTo(R * 0.7, -R * 1.78, R * 1.36, -R * 0.66); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, R * 0.07);
  // round tricolour cockade
  [[R * 0.3, '#1d4ed8'], [R * 0.2, '#f8fafc'], [R * 0.1, '#dc2626']].forEach(([r, c], i) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-R * 0.62, -R * 1.18, r, 0, TAU); ctx.fill(); if (!i) ctx.stroke();
  });
}

function drawChar(ctx, opts = {}) {
  const {
    x = 0, y = 0, scale = 1, dir = 1,
    role = 'king', face = 'delight', sweat = false,
    weapon = 'none', shield = false, cape = false,
    phase = 0, pose = 'idle', tunicCol = null, beard = '#ea580c',
    shadow = true
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const torsoW = 24, torsoH = 46, legLen = 36, headR = 27;
  const cyc = phase * TAU;
  let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

  if (pose === 'hop' || pose === 'run') {
    bob = -Math.abs(Math.sin(cyc)) * (pose === 'run' ? 16 : 12);
    lean = (pose === 'run' ? 0.18 : 0.08) * dir;
    legA = Math.sin(cyc) * 0.68; legB = -Math.sin(cyc) * 0.68;
    armAng = pose === 'run' ? -1.4 + Math.sin(cyc) * 0.8 : -0.3 + Math.sin(cyc) * 0.35;
  } else if (pose === 'cheer') {
    bob = -Math.abs(Math.sin(cyc)) * 16;
    legA = Math.sin(cyc) * 0.24; legB = -Math.sin(cyc) * 0.24;
    armAng = -2.3 + Math.sin(cyc * 2) * 0.38;
  } else if (pose === 'fight' || pose === 'shovel') {
    bob = Math.sin(cyc * 2) * -3;
    lean = 0.12 * dir;
    legA = 0.34; legB = -0.34;
    armAng = -1.4 + Math.sin(cyc) * 1.3;
  } else if (pose === 'pump') {
    bob = Math.sin(cyc) * -4;
    lean = 0.1 * dir;
    armAng = -0.8 + Math.sin(cyc) * 0.9;
  } else if (pose === 'march') {
    bob = -Math.abs(Math.sin(cyc)) * 7;
    lean = 0.05 * dir;
    legA = Math.sin(cyc) * 0.5; legB = -Math.sin(cyc) * 0.5;
    armAng = -0.2;
  } else if (pose === 'aim') {
    lean = 0.04 * dir; legA = 0.3; legB = -0.25; armAng = -0.35;
  } else if (pose === 'scrub') {
    bob = Math.sin(cyc * 2) * -3; lean = 0.32 * dir; legA = 0.28; legB = -0.28;
    armAng = 0.9 + Math.sin(cyc * 2) * 0.35;
  } else if (pose === 'pointup') {   // arm up and forward, index finger out (pointing at something above)
    armAng = -1.25;
  } else if (pose === 'ride') {
    legA = 0.95; legB = 0.75; armAng = -0.5 + Math.sin(cyc) * 0.15;
  } else if (pose === 'throw') {
    lean = 0.14 * dir;
    armAng = -2.2 + phase * 1.9;
  } else if (pose === 'flail') {   // falling: arms and legs windmilling
    armAng = -2.4 + Math.sin(cyc * 3) * 1.0; legA = Math.sin(cyc * 3.2) * 0.9; legB = -Math.sin(cyc * 3.2 + 0.6) * 0.9;
  } else if (pose === 'push') {   // both arms straight forward, leaning in, legs braced
    lean = 0.3 * dir; legA = 0.5; legB = -0.45; armAng = -0.25 + Math.sin(cyc * 2) * 0.08;
  } else if (pose === 'grapple') {
    lean = 0.34 * dir + Math.sin(cyc) * 0.08 * dir; legA = 0.55; legB = -0.5; armAng = -0.7 + Math.sin(cyc * 2) * 0.15;
  } else if (pose === 'hug') {
    lean = 0.12 * dir; armAng = -0.6; bob = Math.sin(cyc) * -2;
  } else if (pose === 'write') {
    armAng = 0.35 + Math.sin(cyc * 4) * 0.12;
  } else if (pose === 'carry') {   // lifting something overhead
    armAng = -2.0; legA = 0.3; legB = -0.3; bob = Math.sin(cyc * 2) * -2;
  } else {
    bob = Math.sin(cyc) * -2;
  }

  const hipY = -legLen + bob;
  const shY = hipY - torsoH * 0.72;
  const headY = hipY - torsoH - headR * 0.72;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (shadow) {
    ctx.fillStyle = 'rgba(15,10,14,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 1.0, 7, 0, 0, TAU); ctx.fill();
  }

  if (cape) {
    ctx.fillStyle = role === 'king' ? '#b91c1c' : '#7f1d1d';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-dir * torsoW * 0.35, shY);
    ctx.quadraticCurveTo(-dir * 52, shY + 22, -dir * 66, hipY + 26 + Math.sin(cyc) * 8);
    ctx.lineTo(-dir * 24, hipY + 30); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  const drawLeg = (ang, ox) => {
    const hx = ox, hy = hipY + 2;
    const fx = hx + Math.sin(ang) * legLen;
    const fy = Math.min(0, hy + Math.cos(ang) * legLen);
    ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
    ctx.beginPath(); ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.sin(ang) * legLen * 0.55 + dir * 3, hy + Math.cos(ang) * legLen * 0.55);
    ctx.lineTo(fx, fy); ctx.lineTo(fx + dir * 11, fy); ctx.stroke();
  };
  drawLeg(legB, -dir * 6);
  drawLeg(legA, dir * 6);

  ctx.save();
  ctx.translate(0, hipY); ctx.rotate(lean);

  let col = tunicCol || '#b91c1c', shade = '#7f1d1d';
  if (role === 'king') { col = '#dc2626'; shade = '#7f1d1d'; }
  else if (role === 'general' || role === 'byzantine') { col = tunicCol || '#b91c1c'; shade = '#7f1d1d'; }
  else if (role === 'viking') { col = tunicCol || '#92400e'; shade = '#78350f'; }
  else if (role === 'crusader') { col = '#f8fafc'; shade = '#cbd5e1'; }
  else if (role === 'venetian') { col = tunicCol || '#7e22ce'; shade = '#581c87'; }
  else if (role === 'french' || role === 'napoleon' || role === 'marshal' || role === 'davout') { col = tunicCol || '#dc2626'; shade = role === 'french' && tunicCol ? '#172554' : '#7f1d1d'; }
  else if (role === 'russian' || role === 'tsar') { col = tunicCol || '#166534'; shade = '#14532d'; }
  else if (role === 'cossack') { col = tunicCol || '#14532d'; shade = '#052e16'; }
  else if (role === 'mongol') { col = tunicCol || '#8b5a2b'; shade = '#5c3a1a'; }
  else if (role === 'subutai') { col = tunicCol || '#1e3a8a'; shade = '#172554'; }

  const tg = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
  tg.addColorStop(0, col); tg.addColorStop(0.65, col); tg.addColorStop(1, shade);
  ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.85, -torsoH * 0.14);
  ctx.bezierCurveTo(-torsoW * 1.05, -torsoH * 0.56, -torsoW * 0.88, -torsoH, 0, -torsoH);
  ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.05, -torsoH * 0.56, torsoW * 0.85, -torsoH * 0.14);
  ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
  ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.85, -torsoH * 0.14);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Outfit details
  if (role === 'king') {
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
  } else if (role === 'general' || role === 'byzantine') {
    ctx.fillStyle = '#cbd5e1';
    rRect(ctx, -torsoW * 0.74, -torsoH * 0.84, torsoW * 1.48, torsoH * 0.48, 7);
    ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(-4, -torsoH * 0.8, 8, torsoH * 0.42);
  } else if (role === 'crusader') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-5, -torsoH * 0.84, 10, torsoH * 0.68);
    ctx.fillRect(-15, -torsoH * 0.6, 30, 10);
  } else if (role === 'french' || role === 'russian') {
    // white crossbelts + brass buttons
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(torsoW * 0.6, -torsoH * 0.16);
    ctx.moveTo(torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(-torsoW * 0.6, -torsoH * 0.16); ctx.stroke();
    ctx.fillStyle = role === 'russian' || tunicCol ? '#dc2626' : '#1d4ed8';   // a blue French coat (tunicCol) gets the red collar
    rRect(ctx, -torsoW * 0.5, -torsoH * 1.0, torsoW, 8, 3); ctx.fill();
  } else if (role === 'cossack') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-torsoW * 0.84, -torsoH * 0.36, torsoW * 1.68, 9);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
    for (const k of [-0.5, 0.5]) { ctx.beginPath(); ctx.moveTo(torsoW * k, -torsoH * 0.88); ctx.lineTo(torsoW * k, -torsoH * 0.6); ctx.stroke(); }
  } else if (role === 'napoleon' || role === 'tsar' || role === 'marshal' || role === 'davout') {
    if (role === 'napoleon') { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -9, -torsoH * 0.88, 18, torsoH * 0.62, 4); ctx.fill(); ctx.stroke(); }
    if (role === 'tsar') { ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke(); }
    if (role === 'marshal') { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5; for (const k of [-0.78, -0.64, -0.5, -0.36]) { ctx.beginPath(); ctx.moveTo(-torsoW * 0.55, torsoH * k); ctx.lineTo(torsoW * 0.55, torsoH * k); ctx.stroke(); } }
    // gold epaulettes
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * torsoW * 0.72, -torsoH * 0.9, 11, 6, s2 * 0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
  } else if (role === 'mongol' || role === 'subutai') {   // deel: lapel crossing to one side with a coloured trim, wide sash
    const trim = role === 'subutai' ? '#facc15' : (opts.trimCol || '#2563eb');
    ctx.strokeStyle = trim; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-dir * torsoW * 0.45, -torsoH * 0.98); ctx.quadraticCurveTo(dir * torsoW * 0.2, -torsoH * 0.7, dir * torsoW * 0.62, -torsoH * 0.36); ctx.stroke();
    ctx.fillStyle = role === 'subutai' ? '#facc15' : '#f59e0b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; rRect(ctx, -torsoW * 0.86, -torsoH * 0.34, torsoW * 1.72, 10, 3); ctx.fill(); ctx.stroke();
    if (role === 'mongol' && opts.quiver !== false) {   // quiver of arrows on the back hip
      ctx.save(); ctx.translate(-dir * torsoW * 0.95, -torsoH * 0.3); ctx.rotate(-dir * 0.5);
      ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -7, -30, 14, 34, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2; for (const ax of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(ax, -30); ctx.lineTo(ax, -42); ctx.stroke(); }
      ctx.fillStyle = '#dc2626'; for (const ax of [-3, 1, 5]) { ctx.beginPath(); ctx.moveTo(ax, -42); ctx.lineTo(ax - 3, -48); ctx.lineTo(ax + 3, -48); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
  } else if (role === 'viking') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-6, -torsoH * 0.36, 12, 14);
  }

  globalThis.__NP_GLASSES = !!opts.glasses;
  drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, beard, hatCol: opts.hatCol || null });
  globalThis.__NP_GLASSES = false;

  // Front Arm + Weapon
  const lsY = -torsoH * 0.72;
  let hx = dir * 22 + Math.cos(armAng) * 14 * dir;
  let hy = lsY + 14 + Math.sin(armAng) * 18;
  if (pose === 'pointup') { hx = dir * (torsoW * 0.24 + 26); hy = lsY - 30; }   // long arm reaching up and forward
  ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
  ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.24, lsY); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, TAU); ctx.fill();
  if (pose === 'pointup') { ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 10, hy - 13); ctx.stroke(); }

  if (weapon === 'axe') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.7) * dir);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-dir * 16, 0); ctx.lineTo(dir * 44, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(dir * 26, -4); ctx.quadraticCurveTo(dir * 46, -24, dir * 52, -15);
    ctx.quadraticCurveTo(dir * 56, 0, dir * 52, 15); ctx.quadraticCurveTo(dir * 46, 24, dir * 26, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'spear') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.22 * dir);
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-dir * 24, 0); ctx.lineTo(dir * 56, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(dir * 52, -7); ctx.lineTo(dir * 74, 0); ctx.lineTo(dir * 52, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'sword') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rRect(ctx, 0, -4.5, dir * 44, 9, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'musket') {
    const wr = opts.weaponRot !== undefined ? opts.weaponRot : (pose === 'aim' ? 0.02 * dir : pose === 'fight' ? (armAng + 1.2) * dir * 0.5 : -1.2 * dir);
    drawMusket(ctx, hx, hy, dir, wr, 1);
  } else if (weapon === 'lance') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(opts.weaponRot !== undefined ? opts.weaponRot : -0.32 * dir);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-dir * 60, 0); ctx.lineTo(dir * 150, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(dir * 146, -6); ctx.lineTo(dir * 172, 0); ctx.lineTo(dir * 146, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = opts.pennant || '#f8fafc';
    ctx.beginPath(); ctx.moveTo(dir * 120, 0); ctx.lineTo(dir * 96, -20 + Math.sin(cyc * 3) * 4); ctx.lineTo(dir * 104, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'saber') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(opts.weaponRot !== undefined ? opts.weaponRot : (armAng - 0.6) * dir);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(dir * 34, -10, dir * 62, -22); ctx.quadraticCurveTo(dir * 40, 2, 0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; rRect(ctx, -dir * 5, -9, dir * 8, 18, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'torch') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.5 * dir);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(dir * 40, 0); ctx.stroke();
    drawFlame(ctx, dir * 44, 2, 0.28, phase * 3, 3.1);
    ctx.restore();
  } else if (weapon === 'scroll') {
    ctx.save(); ctx.translate(hx, hy);
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8; rRect(ctx, -10, -15, 20, 30, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'brush') {
    ctx.save(); ctx.translate(hx, hy);
    ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -14, -6, 28, 12, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'bucket') {
    ctx.save(); ctx.translate(hx, hy);
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    rRect(ctx, -12, -4, 24, 22, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(-9, -2, 18, 6);
    ctx.restore();
  } else if (weapon === 'bow') {   // short curved composite bow, held upright
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(opts.weaponRot !== undefined ? opts.weaponRot : 0);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-dir * 6, -40); ctx.quadraticCurveTo(dir * 2, -44, dir * 4, -30); ctx.quadraticCurveTo(dir * 20, 0, dir * 4, 30); ctx.quadraticCurveTo(dir * 2, 44, -dir * 6, 40); ctx.stroke();
    const pull = opts.draw ? -dir * 22 * opts.draw : 0;
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-dir * 5, -38); ctx.lineTo(pull, 0); ctx.lineTo(-dir * 5, 38); ctx.stroke();
    if (opts.draw) { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pull, 0); ctx.lineTo(dir * 46, 0); ctx.stroke(); ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(dir * 46, -5); ctx.lineTo(dir * 58, 0); ctx.lineTo(dir * 46, 5); ctx.fill(); }
    ctx.restore();
  } else if (weapon === 'notebook') {   // small leather notebook (Subutai's notes)
    ctx.save(); ctx.translate(hx, hy - 4); ctx.rotate(-0.15 * dir);
    ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -16, -20, 32, 38, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; rRect(ctx, -12, -16, 24, 30, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(42,26,31,0.5)'; ctx.lineWidth = 1.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8, -10 + i * 7); ctx.lineTo(8, -10 + i * 7); ctx.stroke(); }
    ctx.restore();
  } else if (weapon === 'dagger') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(opts.weaponRot !== undefined ? opts.weaponRot : -0.6 * dir);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(dir * 6, -4); ctx.lineTo(dir * 38, 0); ctx.lineTo(dir * 6, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#78350f'; rRect(ctx, -dir * 8, -4, dir * 14, 8, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'shovel') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.4) * dir);
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-dir * 18, 0); ctx.lineTo(dir * 44, 0); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    rRect(ctx, dir * 40, -14, dir * 24, 28, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  if (shield) {
    ctx.save(); ctx.translate(dir * torsoW * 0.85, -torsoH * 0.44);
    ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -32); ctx.lineTo(16, -32); ctx.lineTo(18, 6); ctx.lineTo(0, 36); ctx.lineTo(-18, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-3, -24, 6, 46);
    ctx.fillRect(-12, -8, 24, 6);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}


function drawMusket(ctx, x, y, dir = 1, rot = 0, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.lineJoin = 'round';
  // wooden stock with butt
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(-dir * 34, -5); ctx.lineTo(dir * 60, -3); ctx.lineTo(dir * 60, 3); ctx.lineTo(-dir * 14, 4);
  ctx.lineTo(-dir * 36, 12); ctx.lineTo(-dir * 42, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  // steel barrel + bayonet
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-dir * 6, -6); ctx.lineTo(dir * 86, -6); ctx.stroke();
  ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(dir * 82, -9); ctx.lineTo(dir * 118, -6); ctx.lineTo(dir * 82, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(dir > 0 ? 6 : -14, -2, 8, 6);
  ctx.restore();
}

// side-view cartoon horse; gait: 'walk' | 'gallop' | 'idle' | 'rear'
function drawHorse(ctx, { x = 0, y = 0, scale = 1, dir = 1, col = '#92400e', mane = '#3f230e', cloth = '#dc2626', phase = 0, gait = 'walk' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * dir, scale);
  const cyc = phase * TAU, k = gait === 'gallop' ? 1 : gait === 'walk' ? 0.45 : 0.06;
  const bob = gait === 'gallop' ? -Math.abs(Math.sin(cyc)) * 10 : -Math.abs(Math.sin(cyc)) * 3 * k;
  const rear = gait === 'rear' ? -0.32 : 0;
  ctx.fillStyle = 'rgba(15,10,14,0.26)'; ctx.beginPath(); ctx.ellipse(0, 0, 78, 10, 0, 0, TAU); ctx.fill();
  ctx.translate(0, bob); ctx.rotate(rear);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const leg = (hx, a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 11; const kx = hx + Math.sin(a) * 22, fx = hx + Math.sin(a) * 30 + Math.sin(a * 1.4) * 10;
    ctx.beginPath(); ctx.moveTo(hx, -50); ctx.lineTo(kx, -26); ctx.lineTo(fx, -3 - bob); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(fx + 3, -3 - bob, 8, 5, 0, 0, TAU); ctx.fill(); };
  const sh = (a) => Math.sin(cyc + a) * 0.75 * k;
  // far legs (darker)
  leg(-40, sh(Math.PI * 0.5), INK); leg(44, sh(Math.PI * 1.5), INK);
  // tail
  ctx.strokeStyle = mane; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-60, -78); ctx.quadraticCurveTo(-92, -70 + Math.sin(cyc * 2) * 8, -100, -40); ctx.stroke();
  // body
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  rRect(ctx, -66, -96, 128, 52, 26); ctx.fill(); ctx.stroke();
  // neck + head
  ctx.beginPath(); ctx.moveTo(36, -88); ctx.lineTo(66, -134); ctx.lineTo(86, -122); ctx.lineTo(62, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(84, -126, 22, 14, 0.5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(66, -142); ctx.lineTo(72, -158); ctx.lineTo(78, -140); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = mane; ctx.beginPath(); ctx.moveTo(40, -92); ctx.quadraticCurveTo(52, -128, 66, -142); ctx.lineTo(60, -118); ctx.quadraticCurveTo(50, -100, 44, -86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(82, -131, 4.5, 0, TAU); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(83.5, -131, 2.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(100, -120, 2.4, 0, TAU); ctx.fill();
  // saddle cloth with gold trim
  ctx.fillStyle = cloth; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  rRect(ctx, -22, -98, 50, 34, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.strokeRect(-18, -94, 42, 26);
  // near legs
  leg(-30, sh(0), col === '#f1f5f9' ? '#cbd5e1' : '#78350f'); leg(52, sh(Math.PI), col === '#f1f5f9' ? '#cbd5e1' : '#78350f');
  ctx.restore();
}

// horse + rider in one call (rider drawn first, the horse's saddle covers the legs)
function drawRider(ctx, o) {
  const { x, y, scale = 1, dir = 1, phase = 0, gait = 'walk' } = o;
  const bob = gait === 'gallop' ? -Math.abs(Math.sin(phase * TAU)) * 10 * scale : -Math.abs(Math.sin(phase * TAU)) * 1.4 * scale;
  drawChar(ctx, Object.assign({ pose: 'ride', shadow: false }, o.rider, { x: x - dir * 4 * scale, y: y - 58 * scale + bob, scale: scale * 0.95, dir, phase }));
  drawHorse(ctx, { x, y, scale, dir, phase, gait, col: o.horseCol || '#92400e', mane: o.mane || '#3f230e', cloth: o.cloth || '#dc2626' });
}

function drawCannon(ctx, { x = 0, y = 0, scale = 1, dir = 1, recoil = 0, team = 'red', sled = false } = {}) {
  ctx.save(); ctx.translate(x - dir * recoil * 26 * scale, y); ctx.scale(scale * dir, scale);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(15,10,14,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 9, 0, 0, TAU); ctx.fill();
  // trail
  ctx.fillStyle = team === 'red' ? '#7f1d1d' : '#14532d';
  ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(10, -40); ctx.lineTo(18, -26); ctx.lineTo(-74, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // bronze barrel
  ctx.save(); ctx.translate(4, -46); ctx.rotate(-0.12 - recoil * 0.06);
  const g = ctx.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#fde68a'); g.addColorStop(0.5, '#d97706'); g.addColorStop(1, '#92400e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(70, -10); ctx.lineTo(70, 10); ctx.lineTo(-40, 16); ctx.quadraticCurveTo(-54, 0, -40, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#92400e'; rRect(ctx, 64, -13, 12, 26, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-50, 0, 5, 0, TAU); ctx.fill();
  ctx.restore();
  if (sled) {   // a wooden sled instead of wheels: two curled runners and cross boards (slides back on the ice when it fires)
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#a16207';
    rRect(ctx, -70, -26, 130, 16, 5); ctx.fill(); ctx.stroke();
    for (const k of [-40, 0, 40]) { ctx.fillRect(k - 5, -14, 10, 12); ctx.strokeRect(k - 5, -14, 10, 12); }
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-80, -2); ctx.lineTo(60, -2); ctx.quadraticCurveTo(84, -2, 82, -24); ctx.stroke();
    ctx.restore(); return;
  }
  // wheel
  ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(0, -30, 30, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 24, 0, TAU); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + recoil; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(Math.cos(a) * 24, -30 + Math.sin(a) * 24); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -30, 6, 0, TAU); ctx.fill();
  ctx.restore();
}

// covered supply wagon pulled by a horse; cargo: 'bread' | 'barrels' | 'meat' | 'grain' | 'none'
function drawWagon(ctx, { x = 0, y = 0, scale = 1, dir = 1, phase = 0, cargo = 'bread', cover = '#dc2626', horse = true, moving = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * dir, scale);
  if (horse) drawHorse(ctx, { x: 150, y: 0, scale: 0.82, dir: 1, phase, gait: moving ? 'walk' : 'idle', col: '#78350f', cloth: '#7f1d1d' });
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(15,10,14,0.25)'; ctx.beginPath(); ctx.ellipse(-10, 0, 110, 11, 0, 0, TAU); ctx.fill();
  // shaft
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(70, -50); ctx.lineTo(130, -62); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // bed
  ctx.fillStyle = '#a16207'; rRect(ctx, -110, -92, 190, 44, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-110 + i * 38, -92); ctx.lineTo(-110 + i * 38, -48); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // cargo peeking out / canvas cover
  if (cargo === 'bread') { ctx.fillStyle = '#d97706'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-84 + i * 36, -100, 20, 12, 0.2, 0, TAU); ctx.fill(); ctx.stroke(); } }
  else if (cargo === 'barrels') { for (let i = 0; i < 4; i++) { ctx.fillStyle = '#b45309'; rRect(ctx, -100 + i * 44, -132, 36, 42, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f8fafc'; ctx.fillRect(-97 + i * 44, -118, 30, 12); ctx.fillStyle = INK; ctx.font = `900 7px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('FLOUR', -82 + i * 44, -109, 27); } }
  else if (cargo === 'meat') { for (let i = 0; i < 4; i++) { ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.ellipse(-80 + i * 44, -108, 22, 16, -0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(-62 + i * 44, -118, 6, 0, TAU); ctx.fill(); ctx.stroke(); } }
  else if (cargo === 'grain') { ctx.fillStyle = '#e7d3a1'; for (let i = 0; i < 4; i++) { rRect(ctx, -100 + i * 44, -132, 36, 44, 12); ctx.fill(); ctx.stroke(); } }
  if (cover) {
    ctx.fillStyle = cover;
    ctx.beginPath(); ctx.moveTo(-112, -92); ctx.bezierCurveTo(-112, -180, 82, -180, 82, -92);
    ctx.lineTo(56, -92); ctx.bezierCurveTo(56, -150, -86, -150, -86, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(-20, -150, 10, 30); ctx.fillRect(-30, -140, 30, 10);
  }
  // wheels
  for (const wx of [-74, 46]) {
    const r = wx < 0 ? 34 : 28;
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(wx, -r, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(wx, -r); ctx.rotate(moving ? phase * TAU * 0.5 : 0); ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-r + 6, 0); ctx.lineTo(r - 6, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

function drawEagleFlag(ctx, x, y, t, { scale = 1, dir = 1, col = '#dc2626', emblem = 'cross' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -230); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12, -232); ctx.lineTo(0, -256); ctx.lineTo(12, -232); ctx.closePath(); ctx.fill(); ctx.stroke();
  const wv = Math.sin(t * 6) * 10;
  ctx.fillStyle = col; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(0, -226); ctx.quadraticCurveTo(dir * 60, -238 + wv, dir * 120, -222 + wv * 0.6);
  ctx.lineTo(dir * 120, -150 + wv * 0.6); ctx.quadraticCurveTo(dir * 60, -166 + wv, 0, -154); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col === '#dc2626' || col === '#b91c1c' ? '#facc15' : '#f8fafc';
  const ex = dir * 60, ey = -190 + wv * 0.5;
  if (emblem === 'saltire') { ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ex - 26, ey - 22); ctx.lineTo(ex + 26, ey + 22); ctx.moveTo(ex + 26, ey - 22); ctx.lineTo(ex - 26, ey + 22); ctx.stroke(); }
  else { ctx.fillRect(ex - 6, ey - 24, 12, 48); ctx.fillRect(ex - 22, ey - 6, 44, 12); }
  ctx.restore();
}

function drawSmoke(ctx, x, y, r, a = 0.8, col = '230,230,226') {
  ctx.fillStyle = `rgba(${col},${a})`;
  for (const [dx, dy, k] of [[0, 0, 1], [-r * 0.7, r * 0.2, 0.72], [r * 0.7, r * 0.18, 0.78], [-r * 0.3, -r * 0.5, 0.7], [r * 0.4, -r * 0.42, 0.66]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r * k, 0, TAU); ctx.fill(); }
}


// =========================================================================
// NAPOLEON 1812 PROPS
// =========================================================================
function sky(ctx, stops, h = 700) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, h + 40);
}

function cloud(ctx, x, y, s, a = 0.9, col = '255,255,255') {
  ctx.fillStyle = `rgba(${col},${a})`;
  for (const [dx, dy, r] of [[0, 0, 46], [52, -18, 56], [110, 0, 44], [56, 14, 50]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
}

function tearCalendar(ctx, x, y, month, day, pop, t) {
  if (pop <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop); ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(10,8,12,0.35)'; rRect(ctx, -122, -112, 260, 250, 18); ctx.fill();
  ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, -130, -120, 260, 250, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626'; rRect(ctx, -130, -120, 260, 74, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15';
  for (const rx of [-70, 70]) { ctx.beginPath(); ctx.arc(rx, -120, 12, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(month, 0, -82, 236);
  ctx.fillStyle = INK; ctx.font = `900 120px ${FONT}`;
  ctx.fillText(day, 0, 46);
  // a page tearing off at the start
  const tear = clamp((t - 0.35) / 0.5, 0, 1);
  if (tear < 1) {
    ctx.save(); ctx.translate(-130 + tear * 120, -46 + tear * 160); ctx.rotate(tear * 1.1);
    ctx.globalAlpha = 1 - tear;
    ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rRect(ctx, 0, 0, 260, 176, 12); ctx.fill(); ctx.stroke();
    const prev = /^\d+$/.test(day) ? String(+day - 1) : '';
    ctx.fillStyle = INK; ctx.font = `900 110px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(prev, 130, 96);
    ctx.restore();
  }
  ctx.restore();
}

function izba(ctx, x, y, s, burn, t, seed, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  // log walls
  ctx.fillStyle = burn > 0.6 ? '#57341b' : '#92400e';
  rRect(ctx, -110, -150, 220, 150, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.45)'; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-110, -150 + i * 21); ctx.lineTo(110, -150 + i * 21); ctx.stroke(); }
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 112, -140 + i * 21, 9, 0, TAU); ctx.fill(); ctx.stroke(); } }
  // carved window
  ctx.fillStyle = burn > 0.3 ? '#fb923c' : '#1e293b'; ctx.lineWidth = 4;
  rRect(ctx, -32, -112, 64, 54, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(-44, -116); ctx.lineTo(0, -140); ctx.lineTo(44, -116); ctx.closePath(); ctx.fill(); ctx.stroke();
  // steep roof
  ctx.fillStyle = burn > 0.6 ? '#3f2a1d' : '#78350f';
  ctx.beginPath(); ctx.moveTo(-138, -144); ctx.lineTo(0, -268); ctx.lineTo(138, -144); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (burn > 0.02) {
    drawFlame(ctx, x - 40 * s, y - 180 * s, 0.55 * s * burn, t, seed);
    drawFlame(ctx, x + 50 * s, y - 170 * s, 0.48 * s * burn, t, seed + 2);
    drawFlame(ctx, x, y - 250 * s, 0.62 * s * burn, t, seed + 5);
  }
}

function louse(ctx, x, y, s, phase, bag = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const cyc = phase * TAU;
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a = Math.sin(cyc + i * 2) * 0.6;
    ctx.beginPath(); ctx.moveTo(-8 + i * 10, 6); ctx.lineTo(-14 + i * 10 + Math.sin(a) * 10, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8 + i * 10, 6); ctx.lineTo(-2 + i * 10 - Math.sin(a) * 10, 20); ctx.stroke(); }
  ctx.fillStyle = '#a8a29e'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.4)'; ctx.lineWidth = 2;
  for (const k of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(k, -13); ctx.lineTo(k, 13); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = '#d6d3d1'; ctx.beginPath(); ctx.arc(22, -4, 11, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (const ex of [19, 28]) { ctx.beginPath(); ctx.arc(ex, -8, 5, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK; for (const ex of [20, 29]) { ctx.beginPath(); ctx.arc(ex + 1, -8, 2, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(26, 2, 4, 3, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -14); ctx.lineTo(34, -26); ctx.moveTo(22, -14); ctx.lineTo(24, -28); ctx.stroke();
  ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.ellipse(10, -16, 3, 5, 0.3, 0, TAU); ctx.fill();
  if (bag) { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-26, -30); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(-28, -32, 7, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

function tent(ctx, x, y, s, col = '#f8fafc', stripe = '#dc2626') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(0, -150); ctx.lineTo(110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(42,26,31,0.25)'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, -92); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = stripe; ctx.beginPath(); ctx.moveTo(-34, -104); ctx.lineTo(0, -150); ctx.lineTo(34, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drum(ctx, x, y, s, hit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#dc2626'; rRect(ctx, -30, -24, 60, 44, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 20, -20); ctx.lineTo(-20 + i * 20, 16); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-32, -28, 64, 8); ctx.strokeRect(-32, -28, 64, 8); ctx.fillRect(-32, 16, 64, 8); ctx.strokeRect(-32, 16, 64, 8);
  ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(0, -28, 32, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
  for (const sd of [-1, 1]) { const up = (sd < 0 ? hit : 1 - hit) * 24;
    ctx.beginPath(); ctx.moveTo(sd * 30, -54 - up); ctx.lineTo(sd * 8, -32 - up * 0.2); ctx.stroke(); }
  ctx.restore();
}

function counterPanel(ctx, x, y, label, val, frac, unit) {
  ctx.save();
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
  rRect(ctx, x, y, 400, 132, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#94a3b8'; ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 24, y + 30, 352);
  ctx.fillStyle = '#4ade80'; ctx.font = `900 46px ${FONT}`;
  ctx.fillText(`${val}${unit}`, x + 24, y + 74);
  ctx.fillStyle = '#1e293b'; rRect(ctx, x + 24, y + 104, 352, 14, 7); ctx.fill();
  ctx.fillStyle = '#22c55e'; rRect(ctx, x + 24, y + 104, 352 * clamp(frac, 0, 1), 14, 7); ctx.fill();
  ctx.restore();
}

// =========================================================================
// #147 niemen_river_crossing
// =========================================================================
function render_niemen_river_crossing(ctx, t, p) {
  p = p || {};
  sky(ctx, [[0, '#3b1d4a'], [0.5, '#c2410c'], [1, '#fde68a']], 540);
  const sunY = 520 - smooth(0, 5, t) * 70;
  ctx.fillStyle = 'rgba(254,240,138,0.35)'; ctx.beginPath(); ctx.arc(1380, sunY, 150, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1380, sunY, 82, 0, TAU); ctx.fill();
  cloud(ctx, 220 + t * 8, 120, 0.9, 0.9, '253,186,116'); cloud(ctx, 980 + t * 5, 80, 1.1, 0.85, '251,146,60');
  // far bank: Russian forest
  ctx.fillStyle = '#365314';
  ctx.beginPath(); ctx.moveTo(0, 520); for (let x = 0; x <= W; x += 120) ctx.quadraticCurveTo(x + 60, 470, x + 120, 505); ctx.lineTo(W, 545); ctx.lineTo(0, 545); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 34; i++) { const tx = i * 60 + hash01(i * 3.1) * 30, th = 60 + hash01(i * 7.7) * 50;
    ctx.fillStyle = i % 2 ? '#14532d' : '#166534'; ctx.beginPath(); ctx.moveTo(tx, 530 - th); ctx.lineTo(tx - 26, 532); ctx.lineTo(tx + 26, 532); ctx.closePath(); ctx.fill(); }
  // river
  const rv = ctx.createLinearGradient(0, 530, 0, 840); rv.addColorStop(0, '#f59e0b'); rv.addColorStop(0.15, '#1e40af'); rv.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = rv; ctx.fillRect(0, 530, W, 330);
  ctx.fillStyle = 'rgba(254,240,138,0.45)';
  for (let i = 0; i < 9; i++) { const yy = 560 + i * 26, w = 160 - i * 12; ctx.fillRect(1380 - w / 2 + Math.sin(t * 2 + i) * 14, yy, w, 6); }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const xx = ((hash01(i * 4.3) * W + t * 40) % (W + 100)) - 50, yy = 600 + hash01(i * 9.1) * 230;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 20, yy - 6, xx + 40, yy); ctx.stroke(); }
  // pontoon bridge from near bank (A) to far bank (B)
  const A = [640, 818], B = [1560, 540];
  const pt = u => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
  for (let k = 0; k <= 12; k++) { const [bx, by] = pt(k / 12), s = lerp(1, 0.45, k / 12);
    ctx.fillStyle = '#5b3a1e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(bx, by + 14 * s, 34 * s, 12 * s, -0.25, 0, Math.PI); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.4)'; ctx.lineWidth = 2;
  for (let k = 0; k < 40; k++) { const [bx, by] = pt(k / 40); ctx.beginPath(); ctx.moveTo(bx - 6, by - 12); ctx.lineTo(bx + 4, by + 12); ctx.stroke(); }
  // far-bank column disappearing into the forest
  for (let i = 0; i < 14; i++) { const u = ((i / 14) + t * 0.05) % 1, x = lerp(1560, 1900, u), y = lerp(540, 520, u);
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(x, y - 16, 6, 12); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 3, y - 20, 4, 0, TAU); ctx.fill(); }
  // soldiers crossing (far first)
  const N = 34, crossers = [];
  for (let i = 0; i < N; i++) for (const lane of [-1, 1]) crossers.push([((i / N) + t * 0.045 + (lane > 0 ? 0.5 / N : 0)) % 1, lane]);
  crossers.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  crossers.forEach(([u, lane]) => { const [x, y] = pt(u), s = lerp(0.66, 0.24, u);
    drawChar(ctx, { x: x + lane * 4 * s, y: y - 2 + lane * 7 * s, scale: s, dir: 1, role: 'french', weapon: 'musket', face: 'proud', pose: 'march', phase: t * 1.6 + u * 7 + lane, shadow: false }); });
  for (let i = 0; i < 3; i++) { const u = ((i / 3) + 0.08 + t * 0.045) % 1, [x, y] = pt(u); drawEagleFlag(ctx, x + 6, y - 40 * lerp(0.62, 0.24, u), t + i, { scale: lerp(0.5, 0.2, u) }); }
  // near bank
  ctx.fillStyle = '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 700); ctx.quadraticCurveTo(380, 760, 640, 790); ctx.quadraticCurveTo(1200, 830, W, 830); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#65a30d';
  for (let i = 0; i < 40; i++) { const gx = hash01(i * 2.7) * W, gy = 840 + hash01(i * 5.3) * 100; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 6, gy - 18); ctx.lineTo(gx + 12, gy); ctx.closePath(); ctx.fill(); }
  // waiting column on the near bank, marching to the bridge
  const col = [];
  for (let i = 0; i < 14; i++) for (const row of [0, 1]) col.push([((i / 14) + t * 0.05 + row * 0.035) % 1, row, i]);
  col.sort((a, b) => a[1] - b[1] || b[0] - a[0]);
  col.forEach(([u, row, i]) => { const x = lerp(W + 60, 680, u), y = lerp(900, 830, u) + row * 46, s = lerp(1.15, 0.8, u) + row * 0.12;
    if (y < 950) drawChar(ctx, { x, y, scale: s, dir: -1, role: 'french', weapon: 'musket', face: i % 3 ? 'delight' : 'proud', pose: 'march', phase: t * 1.7 + i * 0.37 + row }); });
  // Napoleon on his white horse
  drawRider(ctx, { x: 330, y: 945, scale: 2.05, dir: 1, phase: t * 0.6, gait: 'idle', horseCol: '#f1f5f9', mane: '#94a3b8', cloth: '#dc2626',
    rider: { role: 'napoleon', face: t > 2.6 ? 'troll' : 'smug', weapon: 'none' } });
  tearCalendar(ctx, 250, 230, p.calendar_text || 'JUNE 1812', p.calendar_day || '24', popEase(clamp((t - 0.1) / 0.3, 0, 1)), t);
  drawStamp(ctx, p.stamp_text || '600,000 MEN', 1180, 180, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
}

// =========================================================================
// #148 grande_armee_march
// =========================================================================
function render_grande_armee_march(ctx, t, p) {
  p = p || {};
  const spring = p.season === 'spring', home = spring;
  sky(ctx, spring ? [[0, '#93c5fd'], [1, '#fce7f3']] : [[0, '#0ea5e9'], [1, '#bae6fd']], 460);
  if (!spring) { ctx.fillStyle = 'rgba(254,240,138,0.4)'; ctx.beginPath(); ctx.arc(1660, 130, 120, 0, TAU); ctx.fill(); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(1660, 130, 70, 0, TAU); ctx.fill(); }
  cloud(ctx, 160 + t * 14, 110, 1, 0.9); cloud(ctx, 820 + t * 10, 70, 0.8, 0.85); cloud(ctx, 1200 + t * 12, 190, 0.7, 0.8);
  // distant hills + windmill
  ctx.fillStyle = spring ? '#86efac' : '#a3e635';
  ctx.beginPath(); ctx.moveTo(0, 460); for (let x = 0; x <= W; x += 320) ctx.quadraticCurveTo(x + 160, 380, x + 320, 455); ctx.lineTo(W, 480); ctx.lineTo(0, 480); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(560, 440); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#f5f5f4';
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-16, -90); ctx.lineTo(16, -90); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.translate(0, -90); ctx.rotate(t * 0.8); ctx.fillStyle = '#fde68a';
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); rRect(ctx, 4, -8, 70, 16, 3); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  // fields
  ctx.fillStyle = spring ? '#4ade80' : '#84cc16'; ctx.fillRect(0, 470, W, H - 470);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(W, 470); ctx.stroke();
  for (let i = 0; i < 8; i++) { ctx.fillStyle = spring ? (i % 2 ? '#22c55e' : '#86efac') : (i % 2 ? '#facc15' : '#a3e635');
    ctx.beginPath(); ctx.moveTo(1500, 470); ctx.lineTo(W + 400, 470 + i * 90); ctx.lineTo(W + 400, 470 + (i + 0.5) * 90); ctx.closePath(); ctx.fill(); }
  // the long road from the near left to the horizon on the right
  const P0 = [600, 950], P1 = [1540, 470];
  const road = u => [lerp(P0[0], P1[0], Math.pow(u, 0.75)), lerp(P0[1], P1[1], Math.pow(u, 0.75))];
  const wAt = u => lerp(700, 14, Math.pow(u, 0.6));
  ctx.fillStyle = '#d6b37a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40, [x, y] = road(u); ctx.lineTo(x - wAt(u) * 0.25, y - wAt(u) * 0.42); }
  for (let i = 40; i >= 0; i--) { const u = i / 40, [x, y] = road(u); ctx.lineTo(x + wAt(u) * 0.25, y + wAt(u) * 0.42); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // farm + hay bales on the right field
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillStyle = '#fef3c7'; ctx.fillRect(1700, 520, 150, 100); ctx.strokeRect(1700, 520, 150, 100);
  ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(1686, 524); ctx.lineTo(1775, 466); ctx.lineTo(1864, 524); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#78350f'; ctx.fillRect(1760, 570, 30, 50); ctx.strokeRect(1760, 570, 30, 50);
  for (const [hx, hy, hs] of [[1780, 840, 1.5], [1500, 930, 1.3], [300, 640, 0.9], [150, 800, 1.4]]) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(hx - 80 * hs, hy); ctx.quadraticCurveTo(hx - 80 * hs, hy - 130 * hs, hx, hy - 140 * hs); ctx.quadraticCurveTo(hx + 80 * hs, hy - 130 * hs, hx + 80 * hs, hy); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(hx - 76 * hs + k * 6, hy - k * 32 * hs); ctx.quadraticCurveTo(hx, hy - k * 32 * hs - 14 * hs, hx + 76 * hs - k * 6, hy - k * 32 * hs); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 5; }
  ctx.restore();
  // roadside: sunflowers (summer) / blossom trees (spring)
  for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.1, [x, y] = road(u), s = lerp(1.1, 0.25, Math.pow(u, 0.6)), side = i % 2 ? 1 : -1;
    const fx = x + side * wAt(u) * 0.55, fy = y - side * wAt(u) * 0.7 - 10;
    if (fy > 950) continue;
    if (spring) { ctx.fillStyle = '#78350f'; ctx.fillRect(fx - 6 * s, fy - 90 * s, 12 * s, 90 * s); ctx.fillStyle = '#f9a8d4'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(fx, fy - 110 * s, 56 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(fx - 18 * s, fy - 124 * s, 26 * s, 0, TAU); ctx.fill(); }
    else { ctx.strokeStyle = '#15803d'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 100 * s); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy - 104 * s, 26 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(fx, fy - 104 * s, 11 * s, 0, TAU); ctx.fill(); } }
  if (spring) for (let i = 0; i < 26; i++) { const px = (hash01(i * 3.3) * W + t * 60) % W, py = (hash01(i * 7.1) * 700 + t * 50) % 900;
    ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.ellipse(px, py, 7, 4, t + i, 0, TAU); ctx.fill(); }
  // marching rows (3 abreast) + supply wagons
  const ROWS = 30, items = [];
  for (let i = 0; i < ROWS; i++) { let u = ((i / ROWS) + t * 0.03 * (home ? -1 : 1)) % 1; if (u < 0) u += 1; items.push({ u, i }); }
  items.sort((a, b) => b.u - a.u);
  for (const { u, i } of items) {
    const [x, y] = road(u), s = lerp(1.6, 0.1, Math.pow(u, 0.5)), w = wAt(u);
    if (i % 7 === 3) { if (y < 950) drawWagon(ctx, { x, y, scale: s * 0.8, dir: home ? -1 : 1, phase: t * 1.4 + i, cargo: i % 2 ? 'bread' : 'barrels' }); continue; }
    for (const lane of [-1, 0, 1]) {
      const lx = x + lane * w * 0.2, ly = y + lane * w * 0.3;
      if (ly > 950) continue;
      drawChar(ctx, { x: lx, y: ly, scale: s, dir: home ? -1 : 1, role: 'french', tunicCol:p.waterloo?'#244c93':null, weapon: 'musket', face: home ? 'delight' : (lane === 0 ? 'deadInside' : 'proud'), pose: 'march', phase: t * 1.5 + i * 0.31 + lane * 0.2, shadow: s > 0.3 });
    }
    if (i % 10 === 5 && s > 0.2) drawEagleFlag(ctx, x + 10 * s, y - 40 * s, t + i, { scale: s * 0.8, dir: home ? -1 : 1 });
  }
  // banner ribbon
  const bt = p.banner_text || 'THE GRAND ARMY';
  const bp = popEase(clamp((t - 0.3) / 0.35, 0, 1));
  if (bp > 0.01) { ctx.save(); ctx.translate(960, 96); ctx.scale(bp, bp);
    ctx.font = `900 46px ${FONT}`; const bw = Math.min(1400, ctx.measureText(bt).width + 120);
    ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * bw / 2, -26); ctx.lineTo(sd * (bw / 2 + 60), -26); ctx.lineTo(sd * (bw / 2 + 40), 8); ctx.lineTo(sd * (bw / 2 + 60), 42); ctx.lineTo(sd * bw / 2, 42); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#dc2626'; rRect(ctx, -bw / 2, -40, bw, 80, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (ctx.measureText(bt).width <= bw - 60) ctx.fillText(bt, 0, 2); else globalThis.EMPIRE_FIT_TEXT(ctx, bt, 0, 2, bw, 80, { size: 46, color: '#fef08a', pad: 20 });
    ctx.restore(); }
  drawStamp(ctx, p.stamp_text || (spring ? 'BACK HOME ALIVE!' : 'SLOW AND STEADY'), 1460, 290, popEase(clamp((t - 3.1) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
}

// =========================================================================
// #149 scorched_earth_village
// =========================================================================
function render_scorched_earth_village(ctx, t, p) {
  p = p || {};
  sky(ctx, [[0, '#1c1917'], [0.5, '#7c2d12'], [1, '#f97316']], 600);
  // onion-dome church far right
  ctx.save(); ctx.translate(1760, 560); ctx.scale(0.8, 0.8); ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#e7e5e4'; ctx.fillRect(-70, -180, 140, 180); ctx.strokeRect(-70, -180, 140, 180);
  ctx.fillStyle = '#1e293b'; rRect(ctx, -18, -140, 36, 60, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-60, -180); ctx.bezierCurveTo(-90, -250, -10, -270, 0, -310); ctx.bezierCurveTo(10, -270, 90, -250, 60, -180); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.fillRect(-3, -350, 6, 44); ctx.fillRect(-16, -334, 32, 6);
  ctx.restore();
  for (let i = 0; i < 30; i++) { const tx = i * 68, th = 90 + hash01(i * 2.1) * 70; if (tx > 1660 && tx < 1860) continue; ctx.fillStyle = '#0c1f14'; ctx.beginPath(); ctx.moveTo(tx, 570 - th); ctx.lineTo(tx - 34, 572); ctx.lineTo(tx + 34, 572); ctx.closePath(); ctx.fill(); }
  // dirt ground with cart ruts
  const gd = ctx.createLinearGradient(0, 560, 0, H); gd.addColorStop(0, '#57463a'); gd.addColorStop(1, '#3b2f27');
  ctx.fillStyle = gd; ctx.fillRect(0, 560, W, H - 560);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 562); ctx.lineTo(W, 562); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,14,10,0.45)'; ctx.lineWidth = 6;
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(960 + k * 60, 600); ctx.quadraticCurveTo(960 + k * 200, 820, 960 + k * 520, H); ctx.stroke(); }
  // black smoke columns
  for (let c = 0; c < 3; c++) { const bx = [300, 820, 1260][c];
    for (let k = 0; k < 10; k++) { const a = ((t * 0.33 + k / 10 + c * 0.17) % 1), sy = 520 - a * 560, sx = bx + Math.sin(a * 5 + c) * 50 + a * 160;
      drawSmoke(ctx, sx, sy, 40 + a * 90, 0.6 * (1 - a), '28,25,28'); } }
  // Russian soldiers with torches retreat to the right along the road
  for (let i = 0; i < 7; i++) { const x = 560 + i * 120 + t * 150, y = 640 + (i % 2) * 22;
    if (x < W + 60) drawChar(ctx, { x, y, scale: 0.95 + (i % 2) * 0.08, dir: 1, role: 'russian', weapon: i % 2 ? 'torch' : 'musket', face: i % 3 ? 'smug' : 'troll', pose: 'march', phase: t * 1.8 + i * 0.4 }); }
  // houses catch fire one after another
  const burnAt = i => smooth(0.2 + i * 0.45, 1.0 + i * 0.45, t);
  izba(ctx, 1290, 840, 1.25, burnAt(2), t, 7);
  izba(ctx, 860, 870, 1.55, burnAt(1), t, 3);
  // barn (left) collapses
  const fall = smooth(2.0, 2.9, t);
  ctx.save(); ctx.translate(300, 900); ctx.rotate(fall * 0.36); ctx.translate(0, fall * 50); ctx.scale(1.25, 1.25);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillStyle = '#7c2d12';
  rRect(ctx, -170, -220, 340, 220, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#451a03'; ctx.fillRect(-60, -150, 120, 150); ctx.strokeRect(-60, -150, 120, 150);
  ctx.strokeStyle = '#a16207'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-60, -150); ctx.lineTo(60, 0); ctx.moveTo(60, -150); ctx.lineTo(-60, 0); ctx.stroke();
  ctx.fillStyle = '#3f2a1d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-200, -210); ctx.lineTo(0, -330 + fall * 70); ctx.lineTo(200, -210); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  drawFlame(ctx, 250, 650, 1.05 * burnAt(0), t, 1); drawFlame(ctx, 390, 690, 0.85 * burnAt(0), t, 4);
  if (fall > 0.6) for (let k = 0; k < 6; k++) { const a = clamp((t - 2.6 - k * 0.05) * 1.5, 0, 1); drawSmoke(ctx, 200 + k * 50, 920 - a * 60, 20 + a * 40, 0.7 * (1 - a), '120,105,90'); }
  // creek + wooden bridge snapping (right foreground)
  ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1440, 950); ctx.quadraticCurveTo(1560, 800, 1700, 760); ctx.lineTo(1920, 760); ctx.lineTo(1920, 950); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(191,219,254,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const yy = 800 + i * 18, xx = 1620 + ((i * 70 + t * 60) % 260); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 40, yy); ctx.stroke(); }
  const snap = smooth(2.6, 3.2, t);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(1700 + sd * 12, 830); ctx.rotate(sd * snap * 0.55);
    ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rRect(ctx, sd < 0 ? -230 : 0, -18, 230, 30, 4); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo((sd < 0 ? -230 : 0) + k * 29, -18); ctx.lineTo((sd < 0 ? -230 : 0) + k * 29, 12); ctx.stroke(); }
    ctx.fillStyle = '#78350f'; ctx.fillRect(sd < 0 ? -200 : 170, 12, 16, 80); ctx.strokeRect(sd < 0 ? -200 : 170, 12, 16, 80);
    drawFlame(ctx, sd * 110, -18, 0.42 * smooth(1.2, 2.2, t), t, 9 + sd); ctx.restore(); }
  if (snap > 0.5) for (let k = 0; k < 5; k++) { const a = clamp((t - 2.95 - k * 0.08) * 1.8, 0, 1); if (a > 0 && a < 1) { ctx.fillStyle = `rgba(191,219,254,${1 - a})`; ctx.beginPath(); ctx.arc(1660 + k * 22, 900 - a * 70, 12 + a * 16, 0, TAU); ctx.fill(); } }
  // embers
  for (let i = 0; i < 46; i++) { const a = (hash01(i * 5.9) + t * 0.25) % 1, x = hash01(i * 2.3) * W + Math.sin(t * 2 + i) * 20, y = 920 - a * 860;
    ctx.fillStyle = `rgba(253,186,116,${1 - a})`; ctx.beginPath(); ctx.arc(x, y, 3 + hash01(i) * 3, 0, TAU); ctx.fill(); }
  drawStamp(ctx, p.stamp_text || 'NOTHING LEFT!', 960, 190, popEase(clamp((t - 3.3) / 0.3, 0, 1)), '#166534', '#fef08a', -0.06);
}

// =========================================================================
// #150 supply_depot_wagons
// =========================================================================
function render_supply_depot_wagons(ctx, t, p) {
  p = p || {};
  sky(ctx, [[0, '#38bdf8'], [1, '#e0f2fe']], 560);
  cloud(ctx, 560 + t * 10, 110, 0.9); cloud(ctx, 1000 + t * 8, 70, 0.7);
  ctx.fillStyle = '#86efac'; ctx.beginPath(); ctx.moveTo(0, 520); for (let x = 0; x <= W; x += 380) ctx.quadraticCurveTo(x + 190, 450, x + 380, 520); ctx.lineTo(W, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 548, W, H - 548);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 548); ctx.lineTo(W, 548); ctx.stroke();
  // depot warehouse + stockpiles
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#a16207'; rRect(ctx, 1360, 360, 520, 280, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(1360 + i * 52, 360); ctx.lineTo(1360 + i * 52, 640); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(1330, 372); ctx.lineTo(1620, 230); ctx.lineTo(1910, 372); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(1608, 262, 24, 70); ctx.fillRect(1586, 284, 68, 22);
  ctx.restore();
  const grow = smooth(0.4, 4.2, t);
  const loaves = Math.round(5 + grow * 14);
  for (let i = 0; i < loaves; i++) { const r = Math.floor(i / 6), c = i % 6; ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(1400 + c * 36 + r * 18, 650 - r * 22, 22, 13, 0.2, 0, TAU); ctx.fill(); ctx.stroke(); }
  const bars = Math.round(3 + grow * 7);
  for (let i = 0; i < bars; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, c = i - [0, 4, 7, 9][r];
    ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, 1680 + c * 46 + r * 23, 600 - r * 50, 42, 48, 9); ctx.fill(); ctx.stroke(); }
  // dirt road to the gate
  ctx.fillStyle = '#c8a26a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-20, 860); ctx.lineTo(1310, 770); ctx.lineTo(1460, 778); ctx.lineTo(1460, 820); ctx.lineTo(-20, 1000); ctx.closePath(); ctx.fill(); ctx.stroke();
  // palisade + gate
  for (let x = 1120; x < W + 30; x += 36) { if (x > 1280 && x < 1450) continue;
    const top = 600 + hash01(x) * 22; ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x, top); ctx.lineTo(x + 16, top - 28); ctx.lineTo(x + 32, top); ctx.lineTo(x + 32, 800); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillRect(1272, 520, 30, 290); ctx.strokeRect(1272, 520, 30, 290); ctx.fillRect(1440, 520, 30, 290); ctx.strokeRect(1440, 520, 30, 290);
  ctx.fillStyle = '#fef3c7'; rRect(ctx, 1220, 470, 300, 84, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7f1d1d'; ctx.font = `900 50px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  { const st = p.sign_text || 'DEPOT #3'; if (ctx.measureText(st).width <= 272) ctx.fillText(st, 1370, 513, 272); else globalThis.EMPIRE_FIT_TEXT(ctx, st, 1370, 512, 300, 84, { size: 50, color: '#7f1d1d', pad: 12 }); }
  // wagons rolling in, big in the foreground
  const N = 4, span = 1900, cargos = ['bread', 'barrels', 'meat', 'bread'];
  const wag = [];
  for (let i = 0; i < N; i++) wag.push([-320 + ((i * span / N + t * 230) % span), i]);
  wag.sort((a, b) => b[0] - a[0]);
  wag.forEach(([x, i]) => { if (x > 1330) return; const u = clamp(x / 1330, 0, 1), y = lerp(950, 800, u), sc = lerp(1.45, 0.85, u), fade = clamp((1330 - x) / 140, 0, 1);
    ctx.save(); ctx.globalAlpha = fade; drawWagon(ctx, { x, y, scale: sc, dir: 1, phase: t * 1.6 + i * 0.3, cargo: cargos[i] }); ctx.restore(); });
  // unloading crew + guard
  const carry = (t * 0.55) % 1;
  drawChar(ctx, { x: lerp(1480, 1700, carry), y: 900, scale: 1.55, dir: 1, role: 'french', tunicCol:p.waterloo?'#244c93':null, face: 'delight', pose: 'hop', phase: t * 2.2 });
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, lerp(1480, 1700, carry) - 26, 900 - 262, 52, 58, 12); ctx.fill(); ctx.stroke();
  drawChar(ctx, { x: 1830, y: 945, scale: 1.85, dir: -1, role: 'french', tunicCol:p.waterloo?'#244c93':null, weapon: 'musket', face: 'proud', pose: 'idle', phase: t });
  const from = +(p.count_from ?? 24), to = +(p.count_to ?? 45), max = +(p.count_max ?? 60), k = smooth(0.6, 4.0, t), v = Math.round(lerp(from, to, k));
  counterPanel(ctx, 70, 70, p.count_label || 'FOOD SUPPLY', v, v / max, p.count_unit ?? ' DAYS');
  drawStamp(ctx, p.stamp_text || 'SUPPLY CHAIN: ONLINE', 860, 290, popEase(clamp((t - 3.3) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

// =========================================================================
// #151 lice_laundry_camp
// =========================================================================
function render_lice_laundry_camp(ctx, t, p) {
  p = p || {};
  sky(ctx, [[0, '#7dd3fc'], [1, '#f0f9ff']], 520);
  cloud(ctx, 1500 + t * 9, 80, 0.9);
  ctx.fillStyle = '#84cc16'; ctx.fillRect(0, 500, W, H - 500);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(W, 500); ctx.stroke();
  for (let i = 0; i < 7; i++) tent(ctx, 80 + i * 300, 560 - (i % 2) * 14, 1.0 - (i % 2) * 0.12);
  // clothesline
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(470, 720); ctx.lineTo(470, 190); ctx.moveTo(1400, 720); ctx.lineTo(1400, 190); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(470, 200); ctx.quadraticCurveTo(935, 270, 1400, 200); ctx.stroke();
  const items = ['coat', 'pants', 'sock', 'coat', 'shirt', 'sock', 'pants'];
  items.forEach((it, i) => { const x = 545 + i * 130, y = 212 + Math.sin(Math.PI * (x - 470) / 930) * 50, sw = Math.sin(t * 3 + i) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(1.3, 1.3); ctx.strokeStyle = INK; ctx.lineWidth = 4;
    if (it === 'coat') { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(56, 40); ctx.lineTo(34, 46); ctx.lineTo(30, 110); ctx.lineTo(-30, 110); ctx.lineTo(-34, 46); ctx.lineTo(-56, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-24, 6); ctx.lineTo(22, 100); ctx.moveTo(24, 6); ctx.lineTo(-22, 100); ctx.stroke(); }
    else if (it === 'pants') { ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(34, 110); ctx.lineTo(8, 110); ctx.lineTo(0, 40); ctx.lineTo(-8, 110); ctx.lineTo(-34, 110); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (it === 'shirt') { ctx.fillStyle = '#fef3c7'; rRect(ctx, -34, 0, 68, 84, 8); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(10, 50); ctx.lineTo(28, 62); ctx.lineTo(22, 76); ctx.lineTo(-10, 66); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(120,113,108,0.5)'; ctx.beginPath(); ctx.arc(12, 66, 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#a16207'; ctx.fillRect(-4, -10, 8, 18); ctx.restore(); });
  // sign
  ctx.fillStyle = '#78350f'; ctx.fillRect(205, 470, 20, 300); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(205, 470, 20, 300);
  ctx.save(); ctx.translate(215, 470); ctx.rotate(-0.05); ctx.fillStyle = '#fef3c7'; ctx.lineWidth = 7; rRect(ctx, -170, -110, 340, 110, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; globalThis.EMPIRE_FIT_TEXT(ctx, p.sign_text || 'LAUNDRY DAY', 0, -55, 340, 110, { size: 44, color: '#1d4ed8' }); ctx.restore();
  // burning straw beds (right)
  for (let k = 0; k < 7; k++) { const a = (t * 0.4 + k / 7) % 1; drawSmoke(ctx, 1640 + a * 80, 700 - a * 560, 30 + a * 60, 0.5 * (1 - a), '120,113,108'); }
  ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1470, 900); ctx.quadraticCurveTo(1640, 640, 1840, 900); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#a16207'; ctx.lineWidth = 4; for (let i = 0; i < 18; i++) { const a = hash01(i * 3.7); ctx.beginPath(); ctx.moveTo(1500 + a * 310, 900); ctx.lineTo(1510 + a * 300 + (a - 0.5) * 60, 800 - hash01(i) * 70); ctx.stroke(); }
  drawFlame(ctx, 1580, 860, 1.0 * smooth(0.3, 1.2, t), t, 2); drawFlame(ctx, 1700, 870, 0.85 * smooth(0.5, 1.4, t), t, 5); drawFlame(ctx, 1640, 790, 0.7 * smooth(0.7, 1.6, t), t, 8);
  // soldiers scrubbing in wooden tubs
  for (const [x, ph] of [[330, 0], [820, 0.4], [1270, 0.8]]) {
    drawChar(ctx, { x: x - 90, y: 945, scale: 1.95, dir: 1, role: 'french', weapon: 'brush', face: x === 820 ? 'deadInside' : 'angry', pose: 'scrub', phase: t * 1.6 + ph });
    ctx.save(); ctx.translate(x + 60, 945); ctx.scale(1.35, 1.35);
    ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-80, -80); ctx.lineTo(80, -80); ctx.lineTo(66, 0); ctx.lineTo(-66, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-76, -58); ctx.lineTo(76, -58); ctx.moveTo(-70, -22); ctx.lineTo(70, -22); ctx.stroke();
    ctx.fillStyle = '#93c5fd'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -80, 80, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(-20, -84, 30, 8, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
    for (let b = 0; b < 8; b++) { const a = (t * 0.7 + b / 8 + ph) % 1, bx = -60 + hash01(b * 3 + x) * 120, by = -90 - a * 150;
      ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - a)})`; ctx.strokeStyle = `rgba(42,26,31,${0.5 * (1 - a)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, 9 + hash01(b) * 10, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // lice fleeing to the right edge
  for (let i = 0; i < 16; i++) { const start = 0.3 + hash01(i * 1.7) * 1.8, a = clamp((t - start) / 2.4, 0, 1); if (a <= 0) continue;
    const x0 = i % 2 ? 1500 + hash01(i) * 260 : 380 + hash01(i) * 900, x = x0 + a * (W + 140 - x0), y = 640 + hash01(i * 4.9) * 290 - Math.abs(Math.sin(t * 9 + i)) * 14;
    louse(ctx, x, y, 1.5 + hash01(i * 2) * 0.9, t * 3 + i, i % 3 === 0); }
  drawStamp(ctx, p.stamp_text || 'LICE: EVICTED!', 1400, 130, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
}

// =========================================================================
// #152 cannon_battery_fire
// =========================================================================
function render_cannon_battery_fire(ctx, t, p) {
  p = p || {};
  const K = 3, PERIOD = 1.2, SC = 1.8, xs = [430, 930, 1430], taus = [];
  for (let k = 0; k < K; k++) { const r = t - 0.35 - k * 0.4; let a = r % PERIOD; if (a < 0) a += PERIOD; taus.push(r < 0 ? 99 : a); }
  const kick = Math.max(...taus.map(a => (a < 0.25 ? Math.exp(-a * 16) : 0)));
  ctx.save(); ctx.translate(Math.sin(t * 95) * 10 * kick, Math.cos(t * 83) * 7 * kick);
  sky(ctx, [[0, '#475569'], [0.6, '#94a3b8'], [1, '#e2e8f0']], 760);
  // enemy tree line on the far right with fleeing Russians
  ctx.fillStyle = '#365314'; ctx.beginPath(); ctx.moveTo(1100, 620); for (let x = 1100; x <= W + 40; x += 70) ctx.quadraticCurveTo(x + 35, 500 - hash01(x) * 60, x + 70, 620); ctx.lineTo(W + 40, 640); ctx.lineTo(1100, 640); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) { const x = 1240 + i * 72 + Math.max(0, t - 1.4) * 90, y = 630;
    if (x < W + 40) drawChar(ctx, { x, y, scale: 0.55, dir: 1, role: 'russian', weapon: 'musket', face: 'terrified', sweat: true, pose: t > 1.4 ? 'run' : 'idle', phase: t * 2 + i }); }
  // impacts in the tree line
  taus.forEach((a, k) => { if (a > PERIOD) return; if (a > 0.55 && a < 1.15) { const u = (a - 0.55) / 0.6; drawSmoke(ctx, 1500 + k * 140, 600 - u * 50, 24 + u * 50, 0.75 * (1 - u), '214,196,165'); } });
  // ridge
  ctx.fillStyle = '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-40, 690); ctx.quadraticCurveTo(700, 620, 1300, 700); ctx.lineTo(W + 40, 740); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f6212'; for (let i = 0; i < 30; i++) { const gx = hash01(i * 2.9) * W, gy = 760 + hash01(i * 6.1) * 160; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 7, gy - 20); ctx.lineTo(gx + 14, gy); ctx.closePath(); ctx.fill(); }
  // cannonballs flying to the tree line
  taus.forEach((a, k) => { if (a > 0.55) return; const u = a / 0.55, x0 = xs[k] + 150, y0 = 820;
    const x = lerp(x0, 1500 + k * 140, u), y = lerp(y0, 600, u) - Math.sin(u * Math.PI) * 260;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); });
  // the battery: gunner + cannon + powder smoke
  for (let k = 0; k < K; k++) { const a = taus[k], x = xs[k], y = 920, rec = a < 0.35 ? 1 - a / 0.35 : 0;
    drawChar(ctx, { x: x - 170, y: y + 6, scale: 1.6, dir: 1, role: 'french', weapon: 'torch', face: a < 0.3 ? 'terrified' : 'angry', sweat: a < 0.3, pose: 'idle', phase: t + k });
    drawCannon(ctx, { x, y, scale: SC, dir: 1, recoil: p.sleds ? rec * 2.2 : rec, sled: !!p.sleds });
    if (a < PERIOD) drawSmoke(ctx, x + 150 + a * 140, y - 110 - a * 120, 40 + a * 80, 0.85 * (1 - a / PERIOD));
    if (a < 0.14) drawBurst(ctx, x + 190, y - 120, p.boom_text || 'BOOM!', popEase(clamp(a / 0.08, 0, 1)) * 0.85, '#fde047', '#dc2626');
  }
  // drummer boy at the far left
  const hit = Math.abs(Math.sin(t * 14));
  drawChar(ctx, { x: 90, y: 945, scale: 1.55, dir: 1, role: 'french', face: 'rage', pose: 'idle', phase: t * 2 });
  drum(ctx, 130, 860, 1.4, hit);
  ctx.restore();
  // fake meeting invite card
  const ip = popEase(clamp((t - 0.2) / 0.35, 0, 1));
  if (ip > 0.01) { ctx.save(); ctx.translate(1530, 180); ctx.scale(ip, ip); ctx.rotate(0.03);
    ctx.fillStyle = 'rgba(10,8,12,0.35)'; rRect(ctx, -262, -118, 540, 250, 18); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, -270, -126, 540, 250, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d4ed8'; rRect(ctx, -270, -126, 540, 64, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(p.banner_text || 'FAKE MEETING INVITE', -240, -94, 480);
    ctx.fillStyle = INK; ctx.font = `800 28px ${FONT}`;
    ctx.fillText(p.when_text || 'WHEN: RIGHT NOW', -240, -26, 480); ctx.fillText(p.where_text || 'WHERE: BEHIND YOU', -240, 18, 480);
    ctx.fillStyle = '#16a34a'; rRect(ctx, -240, 52, 150, 50, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626'; rRect(ctx, -70, 52, 150, 50, 10); ctx.fill(); ctx.stroke();
    ctx.restore(); }
  drawStamp(ctx, p.stamp_text || 'BOOM! BOOM!', 620, 180, popEase(clamp((t - 2.6) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
}

// =========================================================================
// #153 river_raft_summit
// =========================================================================
function render_river_raft_summit(ctx, t, p) {
  p = p || {};
  sky(ctx, [[0, '#7dd3fc'], [1, '#fef3c7']], 440);
  cloud(ctx, 600 + t * 8, 90, 0.9); cloud(ctx, 1240 + t * 6, 130, 0.7);
  const rv = ctx.createLinearGradient(0, 420, 0, H); rv.addColorStop(0, '#60a5fa'); rv.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = rv; ctx.fillRect(0, 420, W, H - 420);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 34; i++) { const xx = (hash01(i * 4.1) * W + t * 30) % W, yy = 440 + hash01(i * 8.3) * 480;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 22, yy - 6, xx + 44, yy); ctx.stroke(); }
  const deal = t > 3.0;
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#65a30d' : '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); if (side < 0) { ctx.moveTo(-20, 420); ctx.lineTo(330, 420); ctx.quadraticCurveTo(440, 680, 300, 960); ctx.lineTo(-20, 960); }
    else { ctx.moveTo(W + 20, 420); ctx.lineTo(1590, 420); ctx.quadraticCurveTo(1480, 680, 1620, 960); ctx.lineTo(W + 20, 960); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    drawEagleFlag(ctx, side < 0 ? 300 : W - 300, 520, t, { scale: 1.0, dir: side < 0 ? 1 : -1, col: side < 0 ? '#dc2626' : '#166534', emblem: side < 0 ? 'cross' : 'saltire' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const s = 0.85 + r * 0.22, x = side < 0 ? 50 + c * 90 + r * 10 : W - 50 - c * 90 - r * 10, y = 530 + r * 150;
      drawChar(ctx, { x, y, scale: s, dir: side < 0 ? 1 : -1, tunicCol:p.waterloo&&side<0?'#244c93':null,role: side < 0 ? 'french' : 'russian', weapon: 'musket', face: deal ? 'delight' : 'deadInside', pose: deal ? 'cheer' : 'idle', phase: t * 2 + r + c * 0.3 }); }
  }
  // the raft with a striped pavilion
  const bob = Math.sin(t * 2.2) * 6;
  ctx.save(); ctx.translate(960, 880 + bob);
  ctx.fillStyle = 'rgba(30,58,138,0.45)'; ctx.beginPath(); ctx.ellipse(0, 40, 560, 36, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let i = 0; i < 13; i++) { const x = -520 + i * 80; ctx.fillStyle = i % 2 ? '#a16207' : '#b45309'; rRect(ctx, x, -26, 80, 56, 26); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#d6b37a'; rRect(ctx, -510, -46, 1020, 30, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; rRect(ctx, -230, -400, 460, 360, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(42,26,31,0.16)'; ctx.fillRect(-50, -390, 100, 346);
  ctx.beginPath(); ctx.moveTo(-290, -390); ctx.lineTo(0, -560); ctx.lineTo(290, -390); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill();
  ctx.save(); ctx.clip(); for (let i = -6; i < 6; i++) { ctx.fillStyle = i < 0 ? '#dc2626' : '#166534'; ctx.beginPath(); ctx.moveTo(0, -560); ctx.lineTo(i * 56, -390); ctx.lineTo(i * 56 + 28, -390); ctx.closePath(); ctx.fill(); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-290, -390); ctx.lineTo(0, -560); ctx.lineTo(290, -390); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -568, 14, 0, TAU); ctx.fill(); ctx.stroke();
  // banner hung on the pavilion front, above the leaders' heads
  const bt = p.banner_text || 'PEACE SUMMIT';
  ctx.font = `900 46px ${FONT}`; const bw = Math.min(520, ctx.measureText(bt).width + 70);
  ctx.fillStyle = '#facc15'; ctx.lineWidth = 6; rRect(ctx, -bw / 2, -500, bw, 76, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(bt, 0, -460, bw - 36);
  ctx.restore();
  // Napoleon and the Tsar walk in and shake hands
  const meet = smooth(0.6, 1.8, t), pump = t > 1.8 ? Math.sin((t - 1.8) * 14) * 8 : 0;
  const nx = lerp(640, 850, meet), tx = lerp(1280, 1070, meet), fy = 846 + bob;
  drawChar(ctx, { x: nx, y: fy, scale: 2.1, dir: 1, role:'napoleon',tunicCol:p.waterloo?'#203f82':null, face: deal ? 'troll' : 'smug', pose: meet < 1 ? 'hop' : 'idle', phase: t * 2 });
  drawChar(ctx, { x: tx, y: fy, scale: 2.1, dir: -1, role: 'tsar', face: deal ? 'delight' : 'angry', pose: meet < 1 ? 'hop' : 'idle', phase: t * 2 + 0.5 });
  if (meet > 0.95) { const hy = fy - 118 + pump; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx + 22, fy - 148); ctx.lineTo(960, hy); ctx.lineTo(tx - 22, fy - 148); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, hy, 26, 19, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  if (deal) for (let i = 0; i < 24; i++) { const a = ((t - 3) * 0.6 + hash01(i)) % 1, x = 960 + (hash01(i * 3) - 0.5) * 1100, y = 100 + a * 760;
    ctx.fillStyle = ['#dc2626', '#facc15', '#22c55e', '#ffffff'][i % 4]; ctx.fillRect(x, y, 12, 18); }
  drawStamp(ctx, p.stamp_text || 'DEAL!', 960, 150, popEase(clamp((t - 3.0) / 0.3, 0, 1)), '#16a34a', '#fef08a', -0.06);
}


// =========================================================================
// #155 command_tent: field command tent at night (throne_hall params)
// =========================================================================
const TENT_FACE = { sus: 'deadInside', scream: 'panic', ko: 'terrified', cool: 'smug', nervous: 'terrified', crying: 'terrified', dizzy: 'deadInside',
  starstruck: 'delight', proud: 'delight', smug: 'smug', troll: 'troll', rage: 'rage', angry: 'angry', terrified: 'terrified', deadInside: 'deadInside', delight: 'delight', money: 'money', panic: 'panic' };
const tentFace = f => TENT_FACE[f] || 'delight';
// cast code -> puppet; in a Napoleonic episode (globalThis.EMPIRE_ERA) the general is Murat, soldiers are French, the envoy is the Tsar's
function tentCast(who) {
  const napo = globalThis.EMPIRE_ERA === 'napoleonic';
  const T = {
    general: napo ? { role: 'marshal', weapon: 'saber', face: 'rage' } : { role: 'general', weapon: 'sword', face: 'rage' },
    soldier: napo ? { role: 'french', weapon: 'musket', face: 'terrified' } : { role: 'byzantine', weapon: 'spear', face: 'terrified' },
    guard: napo ? { role: 'french', weapon: 'musket', face: 'panic' } : { role: 'byzantine', weapon: 'spear', face: 'panic' },
    envoy: napo ? { role: 'tsar', weapon: 'scroll', face: 'troll' } : { role: 'citizen', tunicCol: '#d97706', weapon: 'scroll', face: 'troll' },
    chancellor: { role: 'citizen', tunicCol: '#f5ebe0', weapon: 'scroll', face: 'troll' }, senator: { role: 'citizen', tunicCol: '#f5ebe0', weapon: 'scroll', face: 'angry' },
    knight: { role: 'general', weapon: 'sword', face: 'rage' },   // the old helmeted general, kept for any episode
    viking: { role: 'viking', weapon: 'axe', face: 'angry' }, rebel: { role: 'russian', weapon: 'musket', face: 'rage' },
    citizen: { role: 'citizen', tunicCol: '#d97706', face: 'delight' }, queen: { role: 'citizen', tunicCol: '#a21caf', face: 'delight', cape: true },
  };
  if (T[who] && (napo || !(globalThis.EMPIRE_CAST || {})[who] || ['general', 'soldier', 'guard', 'envoy', 'chancellor'].includes(who))) return T[who];
  const c = (globalThis.EMPIRE_CAST || {})[who];   // any other cast key (e.g. "davout"), by its cast role
  if (c) { const r = c.role === 'general' ? (napo ? { role: 'davout', weapon: 'saber', face: 'delight' } : T.general) : c.role === 'minister' ? T.chancellor : c.role === 'soldier' ? T.soldier : c.role === 'envoy' ? T.envoy : T.citizen;
    return c.accessory === 'glasses' ? { ...r, glasses: true } : r; }
  return T[who] || T.senator;
}

// horse for command_tent riders (same drawing as war_camp's steed), facing dir, hooves at y
function tentSteed(ctx, x, y, s, dir, phase, gait) {
  const rr = (X, Y, w, h, r) => { ctx.beginPath(); ctx.roundRect(X, Y, w, h, r); };
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const cyc = phase * Math.PI * 2, k = gait === 'gallop' ? 1 : 0.06, bob = gait === 'gallop' ? -Math.abs(Math.sin(cyc)) * 8 : 0;
  ctx.fillStyle = 'rgba(15,10,14,0.26)'; ctx.beginPath(); ctx.ellipse(0, 0, 78, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, bob); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const leg = (hx, a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 11; const kx = hx + Math.sin(a) * 22, fx = hx + Math.sin(a) * 30;
    ctx.beginPath(); ctx.moveTo(hx, -50); ctx.lineTo(kx, -26); ctx.lineTo(fx, -3 - bob); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(fx + 3, -3 - bob, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); };
  const sh = a => Math.sin(cyc + a) * 0.8 * k;
  leg(-40, sh(Math.PI * 0.5), INK); leg(44, sh(Math.PI * 1.5), INK);
  ctx.strokeStyle = '#3f230e'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-60, -78); ctx.quadraticCurveTo(-92, -70 + Math.sin(cyc * 2) * 8, -100, -40); ctx.stroke();
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  rr(-66, -96, 128, 52, 26); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, -88); ctx.lineTo(66, -134); ctx.lineTo(86, -122); ctx.lineTo(62, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(84, -126, 22, 14, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f230e'; ctx.beginPath(); ctx.moveTo(40, -92); ctx.quadraticCurveTo(52, -128, 66, -142); ctx.lineTo(60, -118); ctx.quadraticCurveTo(50, -100, 44, -86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(82, -131, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(83.5, -131, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; rr(-22, -98, 50, 34, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.strokeRect(-18, -94, 42, 26);
  leg(-30, sh(0), '#78350f'); leg(52, sh(Math.PI), '#78350f');
  ctx.restore();
}

// other packs draw a cast member in the episode's era look through this (e.g. war_room_sandtable's general)
globalThis.EMPIRE_DRAW_HEAD = (ctx, o) => drawHead(ctx, o);   // e.g. the Tsar's portrait in treaty_signing_desk
globalThis.EMPIRE_DRAW_SOLDIER = (ctx, o) => drawChar(ctx, { weapon: 'musket', ...o });
globalThis.EMPIRE_DRAW_CAST = (ctx, o) => { const C = tentCast(o.who); drawChar(ctx, { x: o.x, y: o.y, scale: o.scale, dir: o.dir, role: C.role, glasses: !!C.glasses, tunicCol: C.tunicCol || null, weapon: o.weapon || C.weapon || 'none', cape: !!C.cape, face: tentFace(o.face || C.face), phase: o.phase || 0, pose: o.pose || 'idle' }); };

function render_command_tent(ctx, t, p) {
  p = p || {};
  const light = p.light || 'night', dark = light === 'night' || light === 'torch';
  const door = p.door === 'left' || p.door === 'right' ? p.door : null, KT = 0.35, kick = door ? t - KT : -1;
  ctx.save();
  if (kick >= 0 && kick < 0.45) { const a = (1 - kick / 0.45) * 16; ctx.translate(Math.sin(kick * 90) * a, Math.cos(kick * 70) * a * 0.6); }
  // canvas walls + peaked roof seen from inside
  const cv = { night: ['#6b5a3e', '#3f3424'], torch: ['#8a5a2e', '#4a2f17'], sunset: ['#e9a46a', '#a1582a'], morning: ['#efe4c8', '#cdbb92'] }[light] || ['#6b5a3e', '#3f3424'];
  const wg = ctx.createLinearGradient(0, 0, 0, 760); wg.addColorStop(0, cv[1]); wg.addColorStop(1, cv[0]);
  ctx.fillStyle = wg; ctx.fillRect(-40, -40, W + 80, 840);
  ctx.strokeStyle = 'rgba(42,26,31,0.28)'; ctx.lineWidth = 3;
  for (let x = 120; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(960 + (x - 960) * 0.35, 0); ctx.lineTo(x, 760); ctx.stroke(); }
  // outside glimpses through the two entrance flaps
  const outside = { night: '#0f172a', torch: '#1e1b4b', sunset: '#fb923c', morning: '#7dd3fc' }[light] || '#0f172a';
  for (const side of ['left', 'right']) {
    const ex = side === 'left' ? 150 : W - 150, sgn = side === 'left' ? 1 : -1;
    ctx.fillStyle = outside; ctx.beginPath(); ctx.moveTo(ex - 110, 760); ctx.lineTo(ex, 330); ctx.lineTo(ex + 110, 760); ctx.closePath(); ctx.fill();
    if (dark) { ctx.fillStyle = '#fef9c3'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(ex - 50 + hash01(i * 3 + ex) * 100, 470 + hash01(i * 7 + ex) * 200, 2.5, 0, TAU); ctx.fill(); } }
    const open = door === side ? clamp(kick / 0.14, 0, 1) : 0;   // the flap is thrown open when someone bursts in
    ctx.fillStyle = cv[0]; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (const f of [-1, 1]) { const sw = f * (1 - open * 0.92) + (open >= 1 ? Math.sin(kick * 24) * 0.08 * Math.exp(-kick * 4) * f : 0);
      ctx.beginPath(); ctx.moveTo(ex, 330); ctx.lineTo(ex + f * 112, 760); ctx.lineTo(ex + f * 112 - sw * 110, 760); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex - sgn * 130, 760); ctx.lineTo(ex, 320); ctx.stroke();
  }
  // poles, ridge and ropes
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillRect(948, 0, 24, 780); ctx.strokeRect(948, 0, 24, 780);
  ctx.strokeStyle = 'rgba(42,26,31,0.5)'; ctx.lineWidth = 3; for (const x of [600, 1320]) { ctx.beginPath(); ctx.moveTo(960, 40); ctx.quadraticCurveTo(x, 120, x + (x - 960) * 0.6, 300); ctx.stroke(); }
  // hanging lantern on the centre pole
  { const sw = Math.sin(t * 1.6) * 0.06; ctx.save(); ctx.translate(960, 170); ctx.rotate(sw);
    const lg = ctx.createRadialGradient(0, 90, 6, 0, 90, dark ? 320 : 160); lg.addColorStop(0, dark ? 'rgba(253,186,116,0.38)' : 'rgba(253,186,116,0.16)'); lg.addColorStop(1, 'rgba(253,186,116,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 90, dark ? 320 : 160, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 50); ctx.stroke();
    ctx.fillStyle = '#1f2937'; rRect(ctx, -26, 50, 52, 14, 4); ctx.fill(); ctx.stroke(); rRect(ctx, -26, 124, 52, 12, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a'; rRect(ctx, -20, 64, 40, 60, 6); ctx.fill(); ctx.stroke(); drawFlame(ctx, 0, 112, 0.14, t, 7);
    ctx.restore(); }
  // red flag with a gold cross on a stand, maps pinned to the canvas
  ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1540, 760); ctx.lineTo(1540, 300); ctx.stroke();
  const wv = Math.sin(t * 3) * 6; ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(1540, 310); ctx.quadraticCurveTo(1600, 300 + wv, 1660, 316 + wv); ctx.lineTo(1660, 420 + wv); ctx.quadraticCurveTo(1600, 404 + wv, 1540, 414); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(1592, 330 + wv * 0.5, 14, 64); ctx.fillRect(1568, 354 + wv * 0.5, 62, 14);
  ctx.save(); ctx.translate(600, 300); ctx.rotate(-0.04); ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -110, -80, 220, 160, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-90, 30); ctx.quadraticCurveTo(-20, -10, 60, 20); ctx.quadraticCurveTo(80, 30, 96, -10); ctx.stroke();
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-80, -40); ctx.lineTo(70, -20); ctx.stroke(); ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(78, -18); ctx.lineTo(60, -30); ctx.lineTo(60, -8); ctx.closePath(); ctx.fill();
  ctx.restore();
  // floor: wooden boards with a rug
  ctx.fillStyle = dark ? '#57341b' : '#92400e'; ctx.fillRect(-40, 760, W + 80, 360);
  ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3; for (const y of [820, 890]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, 880, 560, 70, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 760); ctx.lineTo(W + 40, 760); ctx.stroke();
  if(p.waterloo){
    ctx.save();ctx.translate(1540,309);
    for(let i=0;i<24;i++){ctx.fillStyle=['#244c93','#fff','#bc303b'][Math.floor(i/8)];ctx.fillRect(i*5,7*Math.sin(t*3+i*.21)-5,5.5,118)}
    ctx.restore();
    if(p.backgroundOnly){ctx.restore();return}
  }
  // the king behind the map table
  const kface = tentFace(p.king_face || 'sus');
  const gift = p.gift === 'bucket_medal' && (p.gift_to === 'left' || p.gift_to === 'right');   // the king steps over and pins a golden bucket medal on that person
  if (!gift) drawChar(ctx, { x: 960, y: 800, scale: 2.1, dir: 1, role: p.waterloo?'napoleon':'king', tunicCol:p.waterloo?'#203f82':null, cape: true, face: kface, sweat: kface === 'terrified' || kface === 'panic', phase: t * 0.6, pose: 'idle' });
  // map table with candles
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (const lx of [720, 1200]) { ctx.fillRect(lx - 12, 740, 24, 140); ctx.strokeRect(lx - 12, 740, 24, 140); }
  ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.moveTo(670, 700); ctx.lineTo(1250, 700); ctx.lineTo(1290, 760); ctx.lineTo(630, 760); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a16207'; ctx.fillRect(630, 760, 660, 22); ctx.strokeRect(630, 760, 660, 22);
  ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.moveTo(760, 708); ctx.lineTo(1160, 708); ctx.lineTo(1180, 752); ctx.lineTo(740, 752); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(800, 740); ctx.quadraticCurveTo(940, 712, 1080, 728); ctx.stroke();
  ctx.strokeStyle = '#166534'; ctx.beginPath(); ctx.moveTo(1140, 716); ctx.lineTo(1060, 744); ctx.stroke();
  for (const [cx2, k] of [[700, 0], [1220, 1]]) {
    const g = ctx.createRadialGradient(cx2, 650, 4, cx2, 650, dark ? 260 : 140); g.addColorStop(0, dark ? 'rgba(253,186,116,0.42)' : 'rgba(253,186,116,0.2)'); g.addColorStop(1, 'rgba(253,186,116,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx2, 650, dark ? 260 : 140, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, cx2 - 9, 660, 18, 46, 4); ctx.fill(); ctx.stroke();
    drawFlame(ctx, cx2, 662, 0.16, t, 2 + k * 3);
  }
  // the two cast members (default: chancellor left, general right) — enter walks in, door bursts in through the flap
  const side = (k, x0, dir, def) => {
    const who = p[k] === undefined ? def : p[k]; if (!who || who === 'none') return null;
    const C = p.waterloo&&who==='chancellor'?{...tentCast(who),glasses:true,tunicCol:'#e8cf9f'}:tentCast(who), viaDoor = door === k, DX = k === 'left' ? 150 : W - 150;
    const ent = viaDoor ? smooth(KT + 0.1, KT + 1.0, t) : p.enter === k ? smooth(0, 1.4, t) : 1;
    if (viaDoor && t < KT + 0.06) return x0;
    const x = viaDoor ? lerp(DX, x0, ent) : p.enter === k ? lerp(k === 'left' ? -200 : W + 200, x0, ent) : x0;
    const md = p[k + '_mode'], pose = ent < 1 ? 'run' : md === 'cheer' ? 'cheer' : md === 'slash' ? 'fight' : 'idle';
    const face = tentFace(p[k + '_face'] || C.face);
    if (p.mounted === k) {   // on horseback: gallops in (door: bursts through the flap and the horse rears up)
      const rear = viaDoor ? Math.sin(Math.PI * clamp((t - KT - 0.2) / 1.1, 0, 1)) : 0, hy = 915, rx0 = x - dir * 70;
      ctx.save(); ctx.translate(rx0, hy); ctx.rotate(-dir * 0.42 * rear); ctx.translate(-rx0, -hy);
      drawChar(ctx, { x: x - dir * 6, y: hy - 112, scale: 2.0, dir, role: C.role, glasses: !!C.glasses, tunicCol: C.tunicCol || null, weapon: C.weapon || 'none', cape: !!C.cape, face, sweat: face === 'terrified' || face === 'panic', phase: t * 0.8, pose: md === 'cheer' ? 'cheer' : 'idle' });
      tentSteed(ctx, x, hy, 1.75, dir, t * (ent < 1 ? 2.2 : 0.4), ent < 1 || rear > 0.05 ? 'gallop' : 'stand');
      ctx.restore();
      if (ent < 1) { ctx.fillStyle = 'rgba(200,180,150,.35)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - dir * (90 + i * 45), hy - 12 - i * 6, 26 + i * 8, 0, Math.PI * 2); ctx.fill(); } }
      return x;
    }
    drawChar(ctx, { x, y: 915, scale: 2.1, dir, role: C.role, glasses: !!C.glasses, tunicCol: C.tunicCol || null, weapon: C.weapon || 'none', cape: !!C.cape, face, sweat: face === 'terrified' || face === 'panic', phase: t * (ent < 1 ? 1.8 : 0.8), pose });
    return x;
  };
  const lx = side('left', 430, 1, 'chancellor'), rx = side('right', 1490, -1, 'general');
  if (gift) { const tx = p.gift_to === 'left' ? lx : rx;
    if (tx !== null) { const go = smooth(0.2, 1.3, t), kx = lerp(960, tx + (p.gift_to === 'left' ? 190 : -190), go);
      drawChar(ctx, { x: kx, y: 915, scale: 2.1, dir: p.gift_to === 'left' ? -1 : 1, role: p.waterloo?'napoleon':'king', tunicCol:p.waterloo?'#203f82':null, cape: true, face: t > 1.6 ? 'delight' : kface, phase: t * (go < 1 ? 1.6 : 0.6), pose: go < 1 ? 'run' : 'idle' });
      const pin = smooth(1.3, 1.8, t), mx = lerp(kx, tx, pin), my = lerp(760, 790, pin); if (t > 1.0) bucketMedal(ctx, mx + (p.gift_to === 'left' ? 10 : -10), my, 1.3, t); } }
  if (door && kick >= 0 && kick < 0.8) {   // SWOOSH!
    const DX = door === 'left' ? 150 : W - 150;
    drawBurst(ctx, door === 'left' ? DX + 190 : DX - 190, 420, p.door_text || 'SWOOSH!', popEase(clamp(kick / 0.12, 0, 1)) * (1 - Math.max(0, kick - 0.5) / 0.3), '#fde047', '#b91c1c');
  }
  if (p.bubble) {
    const from = p.bubble_from || 'king', k = clamp((t - (p.enter || door ? 1.3 : 0.3)) / 0.25, 0, 1);
    if (from === 'king') drawBubble(ctx, 960, 330, p.bubble, popEase(k), 'down', 560);
    else if (from === 'left' && lx !== null) drawBubble(ctx, Math.max(330, lx), p.mounted === 'left' ? 330 : 470, p.bubble, popEase(k), 'down', 520);
    else if (from === 'right' && rx !== null) drawBubble(ctx, Math.min(1590, rx), p.mounted === 'right' ? 330 : 470, p.bubble, popEase(k), 'down', 520);
  }
  ctx.restore();
}

// =========================================================================
// #156 encircled_marshal · #157 fortified_hill_battle · #158 moscow_burning
// =========================================================================
const LOOK_ROLE = l => (l === 'cossack' ? 'cossack' : l === 'french' ? 'french' : 'russian');
function pine(ctx, x, y, s, col = '#1f3d22') {
  ctx.fillStyle = '#3f2a1d'; ctx.fillRect(x - 6 * s, y - 30 * s, 12 * s, 30 * s);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) { const w = (70 - k * 16) * s, top = y - (70 + k * 48) * s, bot = y - (20 + k * 46) * s;
    ctx.beginPath(); ctx.moveTo(x - w, bot); ctx.lineTo(x, top); ctx.lineTo(x + w, bot); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
function boot(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#1c1917'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(14, -46); ctx.lineTo(14, 6); ctx.lineTo(40, 8); ctx.quadraticCurveTo(46, 22, 36, 24); ctx.lineTo(-14, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#78350f'; ctx.fillRect(-16, -52, 32, 12); ctx.strokeRect(-16, -52, 32, 12); ctx.restore();
}
function forestClearing(ctx, t) {
  sky(ctx, [[0, '#334155'], [0.6, '#64748b'], [1, '#94a3b8']], 700);
  for (let i = 0; i < 16; i++) pine(ctx, -40 + i * 130 + (i % 2) * 40, 560 + (i % 3) * 14, 1.25, '#284a2b');
  ctx.fillStyle = '#5b4632'; ctx.beginPath(); ctx.moveTo(-40, 600); ctx.quadraticCurveTo(W / 2, 540, W + 40, 600); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3726'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 220, 700 + (i % 3) * 90, 90, 18, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(120,140,170,0.45)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(300 + i * 360, 860 + (i % 2) * 40, 70, 12, 0, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 5; i++) { const a = (t * 0.12 + i * 0.2) % 1; drawSmoke(ctx, (i * 420 + t * 30) % (W + 200) - 100, 420 - a * 80, 60 + a * 40, 0.28 * (1 - a), '203,213,225'); }
}

function render_encircled_marshal(ctx, t, p) {
  p = p || {};
  const C = tentCast(p.who || 'general'), eRole = LOOK_ROLE(p.enemy_look || 'russian'), cx = 960, gy = 820, N = 12;
  const breakout = p.phase === 'breakout';
  const ride = breakout ? smooth(0.3, 2.3, t) : 0, rx = lerp(820, 1620, ride);
  const shake = breakout && t > 0.3 && t < 2.4 ? 7 : 0;
  ctx.save(); ctx.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake * 0.6);
  forestClearing(ctx, t);
  // the ring of enemy bayonets (tightening while trapped)
  const R0 = breakout ? 470 : lerp(640, 430, smooth(0, 3.2, t));
  const ring = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.13, x = cx + Math.cos(a) * R0, y = gy - 20 + Math.sin(a) * R0 * 0.3; ring.push({ x, y, a, i }); }
  const soldier = s => {
    let x = s.x, y = s.y, rot = 0, face = breakout ? 'terrified' : 'angry';
    if (breakout && Math.abs(s.y - gy) < 140 && s.x > 820 && rx > s.x - 90) {   // knocked flying as the horse passes
      const u = clamp((rx - (s.x - 90)) / 420, 0, 1); x += u * 260; y -= Math.sin(u * Math.PI) * 260 - u * 60; rot = u * 7 * (s.i % 2 ? 1 : -1); face = 'terrified';
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    drawChar(ctx, { x: 0, y: 0, scale: 1.35, dir: s.x < cx ? 1 : -1, role: eRole, weapon: 'musket', face, sweat: breakout, pose: breakout ? 'idle' : 'aim', phase: t + s.i * 0.3 });
    ctx.restore();
  };
  ring.filter(s => Math.sin(s.a) < 0).sort((a, b) => a.y - b.y).forEach(soldier);
  if (!breakout) {   // the one in the middle: forced grin, sweating, drooping plume
    drawChar(ctx, { x: cx, y: gy, scale: 2.1, dir: 1, role: C.role, glasses: !!C.glasses, weapon: C.weapon || 'none', face: 'delight', sweat: true, pose: 'idle', phase: t * 0.6 });
    if (C.role === 'marshal') { ctx.save(); ctx.translate(cx + 30, gy - 300); ctx.rotate(1.2 + Math.sin(t * 2) * 0.05); ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 26, 9, 34, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  } else {
    // mud flying off the hooves
    for (let i = 0; i < 14; i++) { const a = (t * 2.2 + i * 0.13) % 1; if (ride >= 1 && a > 0.4) continue; ctx.fillStyle = '#3f2a1d'; ctx.beginPath(); ctx.arc(rx - 120 - a * 260, gy - 30 - Math.sin(a * Math.PI) * 120 + i % 3 * 8, 7 + (i % 4) * 2, 0, TAU); ctx.fill(); }
    drawRider(ctx, { x: rx, y: gy + 20, scale: 1.55, dir: 1, phase: t * 2.4, gait: ride < 1 ? 'gallop' : 'idle', rider: { role: C.role, glasses: !!C.glasses, weapon: C.weapon || 'saber', face: 'rage' } });
    // one boot spinning through the air
    const bu = clamp((t - 0.9) / 1.8, 0, 1); if (bu > 0 && bu < 1) boot(ctx, lerp(rx - 60, 520, bu), gy - 160 - Math.sin(bu * Math.PI) * 420, 1.3, bu * 12);
    else if (bu >= 1) boot(ctx, 520, gy - 30, 1.3, 1.6);
  }
  ring.filter(s => Math.sin(s.a) >= 0).sort((a, b) => a.y - b.y).forEach(soldier);
  ctx.restore();
  if (!breakout) drawBubble(ctx, cx + 40, 380, p.bubble, popEase(clamp((t - 0.6) / 0.3, 0, 1)), 'down', 560);
  drawStamp(ctx, p.stamp_text, W / 2, 170, popEase(clamp((t - (breakout ? 2.4 : 2.3)) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

// side view: the enemy's hill fort on the right, your army on the plain on the left
const hillY = x => (x < 860 ? 860 : 860 - 420 * smooth(860, 1500, x));
function render_fortified_hill_battle(ctx, t, p) {
  p = p || {};
  const phase = p.phase || 'dug_in', aRole = p.ally_look === 'russian' ? 'russian' : 'french', eRole = LOOK_ROLE(p.enemy_look || 'russian');
  const PER = 0.8, shots = [];
  if (phase === 'barrage') for (let k = 0; k < 6; k++) { const r = t - 0.25 - k * 0.4; let a = r % (PER * 1.5); if (a < 0) a += PER * 1.5; shots.push(r < 0 ? 99 : a); }
  const kick = Math.max(0, ...shots.map(a => (a < 0.25 ? Math.exp(-a * 14) : 0)));
  const zoom = phase === 'dug_in' ? 1 + 0.07 * smooth(0, 4.5, t) : 1;
  ctx.save(); ctx.translate(W / 2 + Math.sin(t * 95) * 12 * kick, H / 2 + Math.cos(t * 81) * 8 * kick); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  sky(ctx, phase === 'dug_in' ? [[0, '#64748b'], [0.6, '#cbd5e1'], [1, '#fef3c7']] : [[0, '#3f3f46'], [0.6, '#a8a29e'], [1, '#e7e5e4']], 900);
  // the hill
  ctx.fillStyle = '#65a30d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-40, 860); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, hillY(x)); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4d7c0f'; ctx.fillRect(-40, 860, 940, 220);
  // trenches across the slope
  [1000, 1180].forEach(x => { ctx.fillStyle = '#3f2a1d'; ctx.beginPath(); ctx.ellipse(x, hillY(x) + 14, 70, 12, -0.5, 0, TAU); ctx.fill(); });
  // enemy gun line + soldiers behind the earth redoubt
  const guns = [1420, 1570, 1720];
  guns.forEach((x, k) => { const a = shots[k * 2 + 1] ?? 99; drawCannon(ctx, { x, y: 448, scale: 1.0, dir: -1, recoil: a < 0.3 ? 1 - a / 0.3 : 0, team: 'green' }); });
  for (let i = 0; i < 8; i++) drawChar(ctx, { x: 1360 + i * 64, y: 430, scale: 0.9, dir: -1, role: p.waterloo?'french':eRole, tunicCol:p.waterloo?'#c72936':null, weapon: 'musket', face: phase === 'assault' ? 'rage' : 'angry', pose: 'aim', phase: t + i * 0.3, shadow: false });
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1320, 470); ctx.lineTo(1360, 405); ctx.lineTo(W + 20, 405); ctx.lineTo(W + 20, 470); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#92400e'; for (let x = 1370; x < W; x += 46) { ctx.fillRect(x, 392, 30, 18); ctx.strokeRect(x, 392, 30, 18); }
  drawEagleFlag(ctx, 1840, 330, t, { scale: 0.9, dir: -1, col:p.waterloo?'#b7202d':'#166534', emblem: 'saltire' });
  // your guns on the plain (they fire in the barrage)
  const myGuns = [260, 520, 780];
  myGuns.forEach((x, k) => { const a = shots[k * 2] ?? 99; drawCannon(ctx, { x, y: 900, scale: 1.25, dir: 1, recoil: a < 0.3 ? 1 - a / 0.3 : 0 });
    if (phase !== 'assault') drawChar(ctx, { x: x - 120, y: 905, scale: 1.2, dir: 1, role: aRole, tunicCol:p.waterloo?'#244c93':null, weapon: 'torch', face: 'angry', pose: 'idle', phase: t + k }); });
  if (phase === 'barrage') shots.forEach((a, k) => {   // muzzle smoke + balls in flight + impacts
    const mine = k % 2 === 0, gx = mine ? myGuns[k / 2] + 110 : guns[(k - 1) / 2] - 90, gy2 = mine ? 830 : 400;
    if (a < 1.1) drawSmoke(ctx, gx + (mine ? 1 : -1) * a * 120, gy2 - a * 90, 34 + a * 60, 0.85 * (1 - a / 1.1));
    if (a < 0.14) drawBurst(ctx, gx, gy2 - 20, 'BOOM!', popEase(clamp(a / 0.08, 0, 1)) * 0.7, '#fde047', '#dc2626');
    if (a < 0.6) { const u = a / 0.6, tx = mine ? 1500 + (k % 3) * 80 : 300 + (k % 3) * 160, ty = mine ? 420 : 880; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(lerp(gx, tx, u), lerp(gy2, ty, u) - Math.sin(u * Math.PI) * 220, 10, 0, TAU); ctx.fill(); }
    else if (a < 1.2) { const u = (a - 0.6) / 0.6; drawSmoke(ctx, mine ? 1500 + (k % 3) * 80 : 300 + (k % 3) * 160, (mine ? 420 : 880) - u * 50, 20 + u * 60, 0.8 * (1 - u), '120,105,90'); }
  });
  // infantry: waiting on the plain, or climbing the slope (assault) while shells tear gaps in the lines
  const blasts = [0.6, 1.2, 1.8, 2.4, 3.0].map((b, i) => ({ t: b, x: 980 + (i % 3) * 120 + i * 30 }));
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    let x, y, pose = 'idle';
    if (phase === 'assault') { x = 300 + i * 120 + row * 70 + smooth(0, 4.5, t) * 520; y = hillY(x) + 10 + row * 34; pose = 'march'; if (x > 1340) continue; }
    else { x = 120 + i * 70 + row * 26; y = 960 + row * 30; if (phase === 'barrage') pose = 'idle'; }
    if (phase === 'assault' && blasts.some(b => t > b.t && Math.abs(x - b.x) < 60 + row * 10)) continue;   // the gap the shell made
    drawChar(ctx, { x, y, scale: phase === 'assault' ? 1.0 : 0.95, dir: 1, role: aRole, tunicCol:p.waterloo?'#244c93':null, weapon: 'musket', face: phase === 'assault' ? 'rage' : 'angry', pose, phase: t * 1.4 + i * 0.2 + row });
  }
  if (phase === 'assault') blasts.forEach(b => { const a = t - b.t; if (a < 0 || a > 1.2) return; const y = hillY(b.x) - 30;
    if (a < 0.18) drawBurst(ctx, b.x, y, 'BOOM!', popEase(clamp(a / 0.1, 0, 1)) * 0.8, '#fde047', '#dc2626'); drawSmoke(ctx, b.x, y - a * 60, 30 + a * 70, 0.8 * (1 - a / 1.2), '87,83,78'); });
  ctx.restore();
  // banner + counter
  if (p.banner_text) { ctx.fillStyle = 'rgba(17,24,39,0.88)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rRect(ctx, 520, 26, 880, 78, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(p.banner_text), W / 2, 66, 840); }
  const to = +p.counter_to || (phase === 'assault' ? 70000 : phase === 'barrage' ? 1000 : 400), u = phase === 'dug_in' ? smooth(0.3, 3.6, t) : smooth(0.2, 3.6, t);
  if(!p.waterloo)counterPanel(ctx, 70, 140, String(p.counter_label || (phase === 'assault' ? 'FELL IN ONE DAY' : 'CANNONS')).toUpperCase(), Math.round(to * u).toLocaleString('en-US'), u, '');
  drawStamp(ctx, p.stamp_text, W / 2 - 80, 250, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

function onionChurch(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#f5f5f4'; ctx.fillRect(-60, -160, 120, 160); ctx.strokeRect(-60, -160, 120, 160);
  ctx.fillRect(-26, -230, 52, 70); ctx.strokeRect(-26, -230, 52, 70);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-34, -230); ctx.bezierCurveTo(-44, -280, -6, -290, 0, -320); ctx.bezierCurveTo(6, -290, 44, -280, 34, -230); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -320); ctx.lineTo(0, -352); ctx.moveTo(-12, -338); ctx.lineTo(12, -338); ctx.stroke();
  ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(0, -60, 22, Math.PI, 0); ctx.lineTo(22, 0); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function render_moscow_burning(ctx, t, p) {
  p = p || {};
  const phase = p.phase || 'both', fire = phase === 'burning' ? smooth(0.2, 1.4, t) : phase === 'both' ? smooth(2.0, 3.0, t) : 0, t0 = phase === 'burning' ? 0.2 : 2.0;
  sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 880);
  if (fire > 0) { ctx.globalAlpha = fire; sky(ctx, [[0, '#1c1917'], [0.5, '#9a3412'], [1, '#f97316']], 880); ctx.globalAlpha = 1; }
  // skyline: onion domes, then the red Kremlin wall with towers
  const bl = [[160, 560, 1.0, '#16a34a'], [420, 540, 1.15, '#2563eb'], [700, 560, 0.9, '#dc2626'], [1240, 545, 1.1, '#facc15'], [1520, 560, 1.0, '#16a34a'], [1780, 550, 0.95, '#2563eb']];
  bl.forEach(([x, y, s, c]) => onionChurch(ctx, x, y, s, c));
  ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-20, 560, W + 40, 120); ctx.strokeRect(-20, 560, W + 40, 120);
  for (let x = 0; x < W; x += 60) { ctx.fillRect(x, 536, 34, 26); ctx.strokeRect(x, 536, 34, 26); }
  [240, 980, 1680].forEach(x => { ctx.fillStyle = '#991b1b'; ctx.fillRect(x - 50, 470, 100, 210); ctx.strokeRect(x - 50, 470, 100, 210); ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.moveTo(x - 56, 470); ctx.lineTo(x, 380); ctx.lineTo(x + 56, 470); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  // houses along the empty square
  const houses = [80, 330, 1560, 1810];
  houses.forEach((x, i) => { ctx.fillStyle = '#d6d3d1'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(x - 110, 640, 220, 200); ctx.strokeRect(x - 110, 640, 220, 200);
    ctx.fillStyle = '#57534e'; ctx.beginPath(); ctx.moveTo(x - 130, 642); ctx.lineTo(x, 560); ctx.lineTo(x + 130, 642); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x - 70, 700, 50, 50); ctx.fillRect(x + 20, 700, 50, 50); });
  // cobbled square
  ctx.fillStyle = '#a8a29e'; ctx.fillRect(-20, 840, W + 40, 260); ctx.strokeStyle = 'rgba(68,64,60,0.35)'; ctx.lineWidth = 3;
  for (let y = 860; y < H; y += 34) for (let x = (y / 34 % 2) * 30; x < W; x += 60) { ctx.strokeRect(x, y, 56, 30); }
  // fire spreads roof to roof
  if (fire > 0) {
    const roofs = [[160, 420], [420, 380], [700, 430], [1240, 400], [1520, 420], [1780, 420], [80, 570], [330, 570], [1560, 570], [1810, 570], [240, 390], [980, 390], [1680, 390]];
    roofs.forEach(([x, y], i) => { const k = clamp((t - t0 - i * 0.16) / 0.5, 0, 1); if (k <= 0) return;
      drawSmoke(ctx, x + Math.sin(t + i) * 20, y - 140 - ((t * 40 + i * 30) % 160), 60 + k * 40, 0.55 * k, '28,25,23');
      drawFlame(ctx, x - 30, y + 10, 0.55 * k, t, i * 2); drawFlame(ctx, x + 30, y + 14, 0.45 * k, t, i * 3 + 1); });
  } else {   // wind blowing papers across the empty square
    for (let i = 0; i < 7; i++) { const u = (t * 0.25 + i * 0.14) % 1, x = -60 + u * (W + 120), y = 900 + Math.sin(u * 9 + i) * 40 - i * 6;
      ctx.save(); ctx.translate(x, y); ctx.rotate(u * 10 + i); ctx.fillStyle = '#fafaf9'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-16, -12, 32, 24); ctx.strokeRect(-16, -12, 32, 24); ctx.restore(); }
  }
  // the emperor alone in the middle, next to a wooden sign
  if (p.sign_text) { const sx = 1180, sy = 930; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#78350f'; ctx.fillRect(sx - 9, sy - 200, 18, 200); ctx.strokeRect(sx - 9, sy - 200, 18, 200);
    ctx.font = `900 36px ${FONT}`; const tw = Math.min(560, Math.max(260, ctx.measureText(String(p.sign_text)).width + 60));
    ctx.save(); ctx.translate(sx, sy - 220); ctx.rotate(0.04); ctx.fillStyle = '#a16207'; rRect(ctx, -tw / 2, -50, tw, 92, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (ctx.measureText(String(p.sign_text)).width <= tw - 40) ctx.fillText(String(p.sign_text), 0, -4); else globalThis.EMPIRE_FIT_TEXT(ctx, String(p.sign_text), 0, -4, tw, 92, { size: 36, color: '#fef3c7', pad: 14 }); ctx.restore(); }
  drawChar(ctx, { x: 900, y: 935, scale: 2.2, dir: 1, role: 'king', cape: true, face: fire > 0.3 ? 'terrified' : 'deadInside', sweat: fire > 0.3, pose: 'idle', phase: t * 0.6 });
  drawStamp(ctx, p.stamp_text, W / 2, 180, popEase(clamp((t - (phase === 'empty' ? 2.6 : 3.3)) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

// =========================================================================
// #159 snowball_fight · domino chain (domino_chain_effect params) · horseshoe forge (blacksmith_forge item "horseshoe")
// =========================================================================
function snowField(ctx, t) {
  sky(ctx, [[0, '#64748b'], [0.7, '#cbd5e1'], [1, '#e2e8f0']], 900);
  for (let i = 0; i < 18; i++) pine(ctx, -30 + i * 118 + (i % 2) * 30, 600 + (i % 3) * 10, 0.9, '#3f5f45');
  ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(-40, 610); ctx.quadraticCurveTo(W / 2, 560, W + 40, 610); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(100 + i * 200, 700 + (i % 3) * 80, 120, 16, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 40; i++) { const x = (hash01(i * 3.1) * W + t * 30) % W, y = (hash01(i * 7.7) * 900 + t * 60) % 900; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, TAU); ctx.fill(); }
}
function snowball(ctx, x, y, r = 12) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); }
function bannerStrip(ctx, text) {
  if (!text) return; ctx.save(); ctx.fillStyle = 'rgba(17,24,39,0.88)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rRect(ctx, 420, 26, 1080, 78, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (ctx.measureText(String(text)).width <= 1040) ctx.fillText(String(text), W / 2, 66, 1040); else globalThis.EMPIRE_FIT_TEXT(ctx, String(text), W / 2, 66, 1080, 78, { size: 38, color: '#fef08a', pad: 18 }); ctx.restore();
}
function render_snowball_fight(ctx, t, p) {
  p = p || {};
  const C = tentCast(p.who || 'general'), cooks = p.phase === 'cooks_win';
  snowField(ctx, t);
  if (!cooks) {
    // two lines of French soldiers lobbing snowballs at each other
    const L = [180, 300, 420, 540], R = [1380, 1500, 1620, 1740];
    L.forEach((x, i) => drawChar(ctx, { x, y: 880 - (i % 2) * 40, scale: 1.25, dir: 1, role: 'french', face: 'rage', pose: 'throw', phase: (t * 0.9 + i * 0.27) % 1, shadow: true }));
    R.forEach((x, i) => drawChar(ctx, { x, y: 880 - (i % 2) * 40, scale: 1.25, dir: -1, role: 'french', face: 'delight', pose: 'throw', phase: (t * 0.9 + i * 0.27 + 0.5) % 1 }));
    for (let i = 0; i < 8; i++) { const u = (t * 0.9 + i * 0.13) % 1, fromL = i % 2 === 0, x0 = fromL ? L[i % 4] + 30 : R[i % 4] - 30, x1 = fromL ? R[(i + 1) % 4] : L[(i + 2) % 4];
      snowball(ctx, lerp(x0, x1, u), 740 - Math.sin(u * Math.PI) * 300, 11); }
    // the officer with a whistle and a roll-call board
    drawChar(ctx, { x: 760, y: 900, scale: 1.5, dir: 1, role: 'french', face: 'angry', pose: 'idle', phase: t });
    ctx.save(); ctx.translate(810, 770); ctx.rotate(-0.1); ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -34, -46, 68, 92, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(-26, -34, 52, 72); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-20, -22 + k * 13); ctx.lineTo(20, -22 + k * 13); ctx.stroke(); } ctx.restore();
    if (Math.sin(t * 9) > 0.3) { ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(790 + Math.cos(a) * 40, 735 + Math.sin(a) * 40); ctx.lineTo(790 + Math.cos(a) * 62, 735 + Math.sin(a) * 62); ctx.stroke(); } }
    // who stands in the middle, frowning, a snowball in his hand
    drawChar(ctx, { x: 1060, y: 905, scale: 1.9, dir: -1, role: C.role, glasses: !!C.glasses, weapon: 'none', face: 'angry', pose: 'idle', phase: t * 0.6 });
    snowball(ctx, 1010, 800, 16);
    drawBubble(ctx, 1060, 560, p.bubble, popEase(clamp((t - 0.8) / 0.3, 0, 1)), 'down', 520);
    bannerStrip(ctx, p.banner_text);
    drawStamp(ctx, p.stamp_text, W / 2, 200, popEase(clamp((t - 2.6) / 0.3, 0, 1)), '#1d4ed8', '#ffffff', -0.05);
    return;
  }
  // cooks_win: a line of cooks (white coats, tall hats, pots on heads) with a wheelbarrow of snow bury the marshal
  const WX = 1380, WY = 905;
  for (let i = 0; i < 5; i++) { const x = 160 + i * 150, y = 900 - (i % 2) * 30, pot = i % 2 === 1;
    drawChar(ctx, { x, y, scale: 1.3, dir: 1, role: 'citizen', tunicCol: '#f8fafc', face: 'troll', pose: 'throw', phase: (t * 1.1 + i * 0.21) % 1 });
    const hy = y - 101 * 1.3 - 27 * 1.3 * 0.7; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    if (pot) { ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.ellipse(x, hy + 6, 40, 14, 0, Math.PI, 0); ctx.lineTo(x + 36, hy - 26); ctx.lineTo(x - 36, hy - 26); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(x - 52, hy - 18, 14, 6); ctx.fillRect(x + 38, hy - 18, 14, 6); }
    else { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 22, hy - 58, 44, 50); ctx.strokeRect(x - 22, hy - 58, 44, 50); ctx.beginPath(); ctx.arc(x - 14, hy - 60, 16, 0, TAU); ctx.arc(x + 14, hy - 60, 16, 0, TAU); ctx.arc(x, hy - 72, 18, 0, TAU); ctx.fill(); ctx.stroke(); } }
  // wheelbarrow heaped with snow
  ctx.save(); ctx.translate(920, 900); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#78350f';
  ctx.beginPath(); ctx.moveTo(-90, -70); ctx.lineTo(70, -70); ctx.lineTo(40, -10); ctx.lineTo(-70, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90, -60); ctx.lineTo(-160, -30); ctx.stroke(); ctx.fillStyle = '#44403c'; ctx.beginPath(); ctx.arc(40, 0, 24, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[-50, -80, 30], [-10, -92, 34], [30, -80, 28]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore();
  // the barrage
  for (let i = 0; i < 12; i++) { const u = (t * 1.3 + i * 0.083) % 1, x0 = 200 + (i % 5) * 150; snowball(ctx, lerp(x0, WX + Math.sin(i) * 40, u), 740 - Math.sin(u * Math.PI) * 260 + u * 40, 12); }
  // the marshal, hat knocked off, getting buried
  const hatOff = t > 1.2;
  globalThis.__NP_NOHAT = hatOff;
  drawChar(ctx, { x: WX, y: WY, scale: 1.9, dir: -1, role: C.role, glasses: !!C.glasses, weapon: 'none', face: hatOff ? 'terrified' : 'angry', sweat: true, pose: 'idle', phase: t });
  globalThis.__NP_NOHAT = false;
  const bury = smooth(1.0, 4.0, t); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(WX, WY, 120, 30 + bury * 120, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 6; k++) if (bury > k / 6) { ctx.beginPath(); ctx.arc(WX - 40 + (k % 3) * 40, WY - 150 + Math.floor(k / 3) * 60 + 30, 16, 0, TAU); ctx.fill(); ctx.stroke(); }
  if (hatOff) {   // the plumed bicorne flies off and lands half buried in the snow
    const u = clamp((t - 1.2) / 0.7, 0, 1), hx = lerp(WX, WX + 300, u), hy = lerp(WY - 230, WY - 20, u) - Math.sin(u * Math.PI) * 160;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(u * 5 + (u >= 1 ? 0.3 : 0)); ctx.strokeStyle = INK; ctx.lineWidth = 3; drawBicorne(ctx, 34, C.role === 'marshal' ? 'marshal' : 'napoleon'); ctx.restore();
    if (u >= 1) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(WX + 300, WY - 4, 80, 22 + smooth(1.9, 3.5, t) * 26, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); }
  }
  drawBubble(ctx, WX - 40, 560, p.bubble, popEase(clamp((t - 1.6) / 0.3, 0, 1)), 'down', 520);
  bannerStrip(ctx, p.banner_text);
  // scoreboard
  const sp = popEase(clamp((t - 2.3) / 0.35, 0, 1));
  if (sp > 0.01 && p.stamp_text) { ctx.save(); ctx.translate(W / 2 + 60, 250); ctx.scale(sp, sp); ctx.rotate(-0.03);
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 7; rRect(ctx, -330, -80, 660, 160, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.font = `900 50px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(p.stamp_text), 0, 4, 600); ctx.restore(); }
}

// domino_chain_effect with params.chain: a row of dominoes on a snowy road (first = horse, last = a red army block)
function chainIcon(ctx, lab, i, n, t) {
  const L = String(lab).toUpperCase();
  if (i === 0 || /HORSE/.test(L)) { drawHorse(ctx, { x: 0, y: 30, scale: 0.42, dir: 1, phase: t, gait: 'idle' }); return; }
  if (i === n - 1 || /ARMY|TROOP|SOLDIER/.test(L)) { for (let k = 0; k < 3; k++) drawChar(ctx, { x: -36 + k * 36, y: 34, scale: 0.42, dir: 1, role: 'french', weapon: 'musket', face: 'angry', pose: 'idle', phase: t + k, shadow: false }); return; }
  if (/WAGON|CART/.test(L)) { drawWagon(ctx, { x: 0, y: 30, scale: 0.36, dir: 1, phase: 0, cargo: 'bread', horse: false, moving: false }); return; }
  if (/FOOD|BREAD|SUPPL/.test(L)) { ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 4, 40, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fde68a'; for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(dx - 6, -6); ctx.lineTo(dx + 6, 10); ctx.stroke(); } return; }
  ctx.fillStyle = '#dc2626'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 6);
}
function render_domino_chain(ctx, t, p) {
  const chain = p.chain.slice(0, 5).map(String), n = chain.length, phase = p.phase === 'setup' ? 'setup' : 'chain';
  const T0 = i => 0.4 + i * 0.6, fall = i => (phase === 'chain' ? smooth(T0(i), T0(i) + 0.45, t) : 0);
  let shake = 0; if (phase === 'chain') for (let i = 0; i < n; i++) { const a = t - T0(i) - 0.45; if (a >= 0 && a < 0.3) shake = Math.max(shake, (1 - a / 0.3) * 12); }
  const z = phase === 'setup' ? 1 + 0.06 * smooth(0, 4.5, t) : 1;
  ctx.save(); ctx.translate(W / 2 + Math.sin(t * 90) * shake, H / 2 + Math.cos(t * 77) * shake * 0.6); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  sky(ctx, [[0, '#475569'], [0.7, '#94a3b8'], [1, '#cbd5e1']], 820);
  for (let i = 0; i < 18; i++) pine(ctx, -30 + i * 118, 640 + (i % 3) * 8, 0.8, '#3f5f45');
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-40, 650, W + 80, 500);
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-40, 790, W + 80, 70);   // the snowy road
  ctx.strokeStyle = 'rgba(100,116,139,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([30, 24]); ctx.beginPath(); ctx.moveTo(-40, 826); ctx.lineTo(W + 40, 826); ctx.stroke(); ctx.setLineDash([]);
  const x0 = 300, x1 = 1380, gap = n > 1 ? (x1 - x0) / (n - 1) : 0, base = 830, w = 170;
  for (let i = n - 1; i >= 0; i--) {
    const h = 300 + i * 22, x = x0 + i * gap, f = fall(i), wob = phase === 'setup' && i === 0 ? Math.sin(t * 10) * 0.04 : 0;
    ctx.save(); ctx.translate(x + w / 2, base); ctx.rotate(f * 1.22 + wob); ctx.translate(-w / 2, 0);
    ctx.fillStyle = 'rgba(15,10,14,0.2)'; rRect(ctx, 8, -h + 8, w, h, 16); ctx.fill();
    ctx.fillStyle = i === n - 1 ? '#fee2e2' : '#fffbeb'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, 0, -h, w, h, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = i === n - 1 ? '#dc2626' : '#1e293b'; rRect(ctx, 0, -h, w, 40, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), w / 2, -h + 21);
    ctx.save(); ctx.translate(w / 2, -h * 0.62); chainIcon(ctx, chain[i], i, n, t); ctx.restore();
    ctx.fillStyle = INK; ctx.font = `900 ${chain[i].length > 11 ? 20 : 24}px ${FONT}`; ctx.textAlign = 'center';
    const words = chain[i].split(' '), mid = Math.ceil(words.length / 2), lines = words.length > 1 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [chain[i]];
    lines.forEach((l, k) => ctx.fillText(l, w / 2, -h * 0.28 + k * 28, w - 16));
    ctx.restore();
    // the label pops up when this domino lands
    if (phase === 'chain') { const k = popEase(clamp((t - T0(i) - 0.4) / 0.25, 0, 1)); if (k > 0.01) drawTag(ctx, chain[i], x + w * 0.9, 470 - (i % 2) * 70, i === n - 1 ? '#dc2626' : '#1e293b', '#fef08a', Math.round(30 * k)); }
  }
  ctx.restore();
  bannerStrip(ctx, p.title);
  if (phase === 'chain') drawStamp(ctx, p.stamp_text, W / 2, 230, popEase(clamp((t - T0(n - 1) - 0.55) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

// blacksmith_forge with item "horseshoe": the smith hammers spiked horseshoes, the pile grows, a patient horse waits
function horseshoe(ctx, x, y, s, rot, hot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 34, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
  ctx.strokeStyle = hot ? '#f97316' : '#64748b'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 34, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
  ctx.fillStyle = hot ? '#fde047' : '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;   // ice spikes (calks)
  for (const a of [0.2, 0.8]) { const px = Math.cos(Math.PI * a) * 34, py = Math.sin(Math.PI * a) * 34; ctx.beginPath(); ctx.moveTo(px - 7, py + 4); ctx.lineTo(px, py + 18); ctx.lineTo(px + 7, py + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function render_horseshoe_forge(ctx, t, p) {
  const hitP = 0.55, a = t % hitP, hit = a < 0.08;
  ctx.save(); if (hit) ctx.translate(Math.sin(t * 90) * 4, 0);
  ctx.fillStyle = '#1c120e'; ctx.fillRect(-20, -20, W + 40, 740); ctx.fillStyle = '#3f3632'; ctx.fillRect(-20, 710, W + 40, 400);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 710); ctx.lineTo(W, 710); ctx.stroke();
  // wooden beams + snowy window
  ctx.fillStyle = '#3f2a1d'; for (const x of [40, 1880]) ctx.fillRect(x - 20, 0, 40, 710);
  ctx.fillStyle = '#cbd5e1'; rRect(ctx, 1240, 140, 260, 180, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(1370, 140); ctx.lineTo(1370, 320); ctx.moveTo(1240, 230); ctx.lineTo(1500, 230); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(1250 + (i * 37 + t * 40) % 240, 150 + (i * 53 + t * 70) % 160, 4, 0, TAU); ctx.fill(); }
  // furnace
  ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, 90, 230, 380, 500, 22); ctx.fill(); ctx.stroke();
  const fl = Math.sin(t * 22) * 14; ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(280, 640, 130 + fl * 0.4, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(280, 640, 92 - fl * 0.3, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(280, 640, 54, Math.PI, 0); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(280, 600, 20, 280, 600, 520); g.addColorStop(0, 'rgba(251,146,60,0.32)'); g.addColorStop(1, 'rgba(251,146,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 1080);
  // wooden sign
  if (p.sign_text) { ctx.save(); ctx.translate(800, 150); ctx.rotate(-0.03); ctx.font = `900 34px ${FONT}`; const tw = Math.min(620, Math.max(320, ctx.measureText(String(p.sign_text)).width + 60));
    ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, -tw / 2, -44, tw, 88, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (ctx.measureText(String(p.sign_text)).width <= tw - 40) ctx.fillText(String(p.sign_text), 0, 2); else globalThis.EMPIRE_FIT_TEXT(ctx, String(p.sign_text), 0, 2, tw, 86, { size: 34, color: ctx.fillStyle, pad: 14 }); ctx.restore(); }
  // anvil + smith + hammer
  ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(640, 760); ctx.lineTo(880, 760); ctx.lineTo(920, 730); ctx.lineTo(600, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(700, 760, 120, 110); ctx.strokeRect(700, 760, 120, 110); ctx.fillRect(660, 870, 200, 26); ctx.strokeRect(660, 870, 200, 26);
  horseshoe(ctx, 760, 712, 0.9, 0, true);
  drawChar(ctx, { x: 560, y: 920, scale: 2.0, dir: 1, role: 'citizen', tunicCol: '#78350f', face: 'angry', sweat: true, pose: 'idle', phase: t });
  const sw = a < 0.12 ? 0 : clamp((a - 0.12) / (hitP - 0.12), 0, 1), ang = -0.2 - Math.sin(sw * Math.PI) * 1.3;
  ctx.save(); ctx.translate(600, 700); ctx.rotate(ang); ctx.strokeStyle = '#78350f'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, 130, -30, 56, 60, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  if (hit) for (let k = 0; k < 12; k++) { const an = -Math.PI * (k / 11), r = 40 + a * 900; ctx.fillStyle = k % 2 ? '#fde047' : '#f97316'; ctx.beginPath(); ctx.arc(760 + Math.cos(an) * r, 705 + Math.sin(an) * r * 0.7, 6, 0, TAU); ctx.fill(); }
  // the pile of finished horseshoes grows with the counter
  const to = +p.counter_to || 1000, u = smooth(0.3, 3.8, t), nPile = Math.round(2 + u * 18);
  for (let k = 0; k < nPile; k++) horseshoe(ctx, 1010 + (k % 6) * 46 - Math.floor(k / 6) * 10, 900 - Math.floor(k / 6) * 34, 0.55, (k % 3 - 1) * 0.4, false);
  // a patient horse waiting
  drawHorse(ctx, { x: 1600, y: 920, scale: 1.9, dir: -1, phase: t * 0.3, gait: 'idle', col: '#92400e' });
  counterPanel(ctx, 1460, 380, String(p.counter_label || 'HORSESHOES').toUpperCase(), Math.round(to * u).toLocaleString('en-US'), u, '');
  ctx.restore();
  drawStamp(ctx, p.stamp_text, W / 2 + 160, 520, popEase(clamp((t - 3.3) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}
globalThis.EMPIRE_DOMINO_CHAIN = (ctx, t, p) => render_domino_chain(ctx, t, p);
globalThis.EMPIRE_HORSESHOE_FORGE = (ctx, t, p) => render_horseshoe_forge(ctx, t, p || {});

// =========================================================================
// #160 russia_1812_map — hand-drawn parchment map: "campaign" (West -> East) | "borodino" (battlefield from above)
// =========================================================================
const RU_CITY = { 'VILNIUS': [640, 520], 'VITEBSK': [900, 440], 'SMOLENSK': [1170, 560], 'BORODINO': [1430, 610], 'MOSCOW': [1620, 650], 'ST PETERSBURG': [1430, 220] };
const ruCity = n => RU_CITY[String(n || '').toUpperCase().replace(/\s+/g, ' ').trim()] || null;
function parchment(ctx, cold) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1150); g.addColorStop(0, cold ? '#eef2f3' : '#f3e3bd'); g.addColorStop(1, cold ? '#b9c6cc' : '#c9a56b');
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(120,80,40,${(0.03 + hash01(i * 3.3) * 0.05).toFixed(3)})`; ctx.beginPath(); ctx.arc(hash01(i * 1.7) * W, hash01(i * 5.1) * H, 20 + hash01(i * 2.9) * 90, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(92,58,30,0.75)'; ctx.lineWidth = 10; ctx.strokeRect(24, 24, W - 48, H - 48); ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
}
function wobblyPoly(ctx, pts, seed) { ctx.beginPath(); pts.forEach(([x, y], i) => { const jx = Math.sin(i * 2.1 + seed) * 8, jy = Math.cos(i * 1.7 + seed) * 8; i ? ctx.lineTo(x + jx, y + jy) : ctx.moveTo(x + jx, y + jy); }); ctx.closePath(); }
function mapArrow(ctx, a, b, col, k, dashed, label, bend = 0.18) {
  if (k <= 0.01) return; const [x0, y0] = a, [x1, y1] = b, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  const P = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash(dashed ? [26, 18] : []);
  for (const [c, w] of [[INK, 22], [col, 13]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); for (let u = 0.03; u <= k + 1e-6; u += 0.03) ctx.lineTo(...P(Math.min(u, k))); ctx.stroke(); }
  ctx.setLineDash([]); const [hx, hy] = P(k), [qx, qy] = P(Math.max(0, k - 0.04)), an = Math.atan2(hy - qy, hx - qx);
  ctx.translate(hx, hy); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-16, -24); ctx.lineTo(-16, 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  if (label && k > 0.6) { const [lx, ly] = P(0.5); drawTag(ctx, String(label), lx, ly - 40, col, '#ffffff', 26); }
}
function render_russia_campaign(ctx, t, p) {
  const snow = !!p.snow;
  parchment(ctx, snow);
  // land: Poland / Prussia (left, red-tinted), Russia (right, green), the Baltic sea at the top left
  ctx.fillStyle = snow ? 'rgba(148,163,184,0.25)' : 'rgba(96,165,250,0.3)'; wobblyPoly(ctx, [[60, 60], [760, 60], [700, 170], [520, 240], [300, 300], [60, 330]], 1); ctx.fill();
  ctx.fillStyle = 'rgba(220,38,38,0.12)'; wobblyPoly(ctx, [[60, 330], [300, 300], [520, 260], [560, 520], [520, 820], [480, 1020], [60, 1020]], 2); ctx.fill();
  ctx.fillStyle = snow ? 'rgba(22,101,52,0.14)' : 'rgba(22,101,52,0.22)'; wobblyPoly(ctx, [[560, 250], [760, 70], [1860, 70], [1860, 1020], [480, 1020], [520, 820], [560, 520]], 3); ctx.fill();
  ctx.strokeStyle = 'rgba(92,58,30,0.6)'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(540, 250); ctx.quadraticCurveTo(580, 520, 500, 1020); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(92,58,30,0.7)'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PRUSSIA', 260, 470); ctx.fillText('POLAND', 270, 760); ctx.font = `900 80px ${FONT}`; ctx.fillStyle = 'rgba(22,101,52,0.35)'; ctx.fillText('R U S S I A', 1250, 860);
  // the Niemen
  ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(560, 250); for (let y = 250; y <= 1000; y += 30) ctx.lineTo(560 + Math.sin(y * 0.02) * 22 - (y - 250) * 0.06, y); ctx.stroke();
  ctx.save(); ctx.translate(515, 880); ctx.rotate(-Math.PI / 2 + 0.06); ctx.fillStyle = '#1d4ed8'; ctx.font = `900 30px ${FONT}`; ctx.fillText('NIEMEN', 0, 0); ctx.restore();
  // Paris, off the map to the left
  mapArrow(ctx, [230, 560], [80, 560], '#dc2626', 1, false, null, 0); ctx.fillStyle = INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('PARIS ←', 100, 610);
  // the route (red line drawing itself), burned villages along it
  const route = (p.route || []).map(ruCity).filter(Boolean), ru = smooth(0.2, 3.0, t);
  if (route.length > 1) {
    const segs = []; let tot = 0; for (let i = 1; i < route.length; i++) { const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); segs.push(d); tot += d; }
    let left = tot * ru; const pts = [route[0]];
    for (let i = 1; i < route.length && left > 0; i++) { const k = Math.min(1, left / segs[i - 1]); pts.push([lerp(route[i - 1][0], route[i][0], k), lerp(route[i - 1][1], route[i][1], k)]); left -= segs[i - 1];
      for (let v = 1; v <= 2; v++) { const vk = v / 3; if (k < vk) continue; const vx = lerp(route[i - 1][0], route[i][0], vk), vy = lerp(route[i - 1][1], route[i][1], vk) + (v % 2 ? 34 : -34);
        drawSmoke(ctx, vx, vy - 18 - (t * 20 % 20), 12, 0.6, '60,50,45'); ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(vx, vy, 7, 0, TAU); ctx.fill(); } }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [c, w] of [[INK, 20], ['#dc2626', 12]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
  }
  // cities
  for (const [name, [x, y]] of Object.entries(RU_CITY)) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    if (name === 'MOSCOW') { ctx.fillStyle = '#f5f5f4'; ctx.fillRect(x - 34, y - 40, 68, 40); ctx.strokeRect(x - 34, y - 40, 68, 40);
      [[-20, '#16a34a'], [0, '#facc15'], [20, '#2563eb']].forEach(([dx, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + dx - 12, y - 40); ctx.bezierCurveTo(x + dx - 16, y - 60, x + dx - 2, y - 62, x + dx, y - 76); ctx.bezierCurveTo(x + dx + 2, y - 62, x + dx + 16, y - 60, x + dx + 12, y - 40); ctx.closePath(); ctx.fill(); ctx.stroke(); }); }
    else if (name === 'ST PETERSBURG') { ctx.fillStyle = '#e7e5e4'; ctx.fillRect(x - 30, y - 36, 60, 36); ctx.strokeRect(x - 30, y - 36, 60, 36); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(x - 6, y - 36); ctx.lineTo(x, y - 80); ctx.lineTo(x + 6, y - 36); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (name === 'BORODINO') { ctx.fillStyle = '#a16207'; ctx.fillRect(x - 14, y - 20, 28, 20); ctx.strokeRect(x - 14, y - 20, 28, 20); ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(x - 18, y - 20); ctx.lineTo(x, y - 36); ctx.lineTo(x + 18, y - 20); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.arc(x, y - 10, 18, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y - 10, 6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.font = `900 ${name === 'BORODINO' ? 22 : 28}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(name).width + 20; rRect(ctx, x - tw / 2, y + 12, tw, 36, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillText(name, x, y + 31);
  }
  // arrows (ally red / enemy green)
  (p.arrows || []).forEach((a, i) => { const A = ruCity(a.from), B = ruCity(a.to); if (!A || !B) return;
    mapArrow(ctx, A, B, a.side === 'ally' ? '#dc2626' : '#166534', smooth(0.8 + i * 0.4, 2.4 + i * 0.4, t), !!a.dashed, a.label, i % 2 ? -0.18 : 0.18); });
  // you are here: red flag + a hopping bicorne
  const Y = ruCity(p.you_at);
  if (Y) { const [x, y] = Y; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 26, y - 10); ctx.lineTo(x + 26, y - 110); ctx.stroke();
    const wv = Math.sin(t * 6) * 6; ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(x + 26, y - 110); ctx.quadraticCurveTo(x + 60, y - 110 + wv, x + 92, y - 104); ctx.lineTo(x + 92, y - 66); ctx.quadraticCurveTo(x + 60, y - 72 + wv, x + 26, y - 70); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 54, y - 104, 8, 34); ctx.fillRect(x + 40, y - 91, 36, 8);
    ctx.save(); ctx.translate(x - 30, y - 70 - Math.abs(Math.sin(t * 5)) * 28); drawBicorne(ctx, 26, 'napoleon'); ctx.restore(); }
  if (snow) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 90; i++) { const x = (hash01(i * 3.1) * W + t * 25) % W, y = (hash01(i * 7.7) * H + t * 80) % H; ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3) * 2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(hash01(i * 4.4) * W, hash01(i * 6.6) * H, 140, 40, 0, 0, TAU); ctx.fill(); } }
  bannerStrip(ctx, p.title);
  drawStamp(ctx, p.stamp_text, 1000, 330, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}
function render_russia_borodino(ctx, t, p) {
  parchment(ctx, false);
  ctx.fillStyle = 'rgba(101,163,13,0.18)'; ctx.fillRect(48, 48, W - 96, H - 96);
  // the hill with flèches
  for (let k = 0; k < 4; k++) { ctx.strokeStyle = `rgba(92,58,30,${0.5 - k * 0.1})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(1470, 470, 330 - k * 70, 250 - k * 55, 0.1, 0, TAU); ctx.stroke(); }
  [[1300, 330], [1270, 480], [1300, 630]].forEach(([x, y]) => { ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x + 30, y - 50); ctx.lineTo(x + 10, y); ctx.lineTo(x + 30, y + 50); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  // the wood (bottom left)
  for (let i = 0; i < 34; i++) { const x = 120 + hash01(i * 2.3) * 620, y = 760 + hash01(i * 5.9) * 170; ctx.fillStyle = i % 3 ? '#2f5d2a' : '#3b6e31'; ctx.strokeStyle = 'rgba(20,30,15,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 26 + (i % 3) * 6, 0, TAU); ctx.fill(); ctx.stroke(); }
  // unit blocks
  const flankU = smooth(0.4, 3.0, t), behind = flankU > 0.97, turn = smooth(3.0, 3.3, t);
  const block = (cx, cy, cols, rows, col, face) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = cx + (i - cols / 2) * 20, y = cy + (j - rows / 2) * 20;
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(face) * 13, y + Math.sin(face) * 13); ctx.stroke();
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.stroke(); } };
  [[330, 6, 4], [480, 6, 4], [630, 6, 4]].forEach(([y, c, r]) => block(1450, y, c, r, '#166534', Math.PI + turn * Math.PI));
  [[320, 6, 4], [480, 6, 4], [640, 6, 4]].forEach(([y, c, r]) => block(520, y, c, r, '#dc2626', 0));
  // the French gun line, firing in turn
  for (let k = 0; k < 5; k++) { const x = 760, y = 300 + k * 90, a = (t - k * 0.18) % 0.9; ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, x - 26, y - 9, 52, 18, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x - 16, y + 12, 8, 0, TAU); ctx.fill(); if (a >= 0 && a < 0.6) drawSmoke(ctx, x + 40 + a * 80, y - a * 20, 14 + a * 30, 0.75 * (1 - a / 0.6)); }
  if (p.front_label) drawTag(ctx, String(p.front_label), 760, 220, '#dc2626', '#fef08a', 28);
  // the flank march: from the French lines into the wood, then round behind the Russian hill
  const PTS = [[560, 700], [420, 860], [900, 900], [1500, 900], [1820, 700], [1760, 470]];
  const seg = u => { const n = PTS.length - 1, f = Math.min(n - 1e-6, u * n), i = Math.floor(f), k = f - i; return [lerp(PTS[i][0], PTS[i + 1][0], k), lerp(PTS[i][1], PTS[i + 1][1], k)]; };
  ctx.save(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10; ctx.setLineDash([24, 16]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...PTS[0]);
  for (let u = 0.01; u <= Math.min(1, flankU + 0.08); u += 0.01) ctx.lineTo(...seg(u)); ctx.stroke(); ctx.setLineDash([]);
  if (flankU > 0.9) { const [hx, hy] = seg(1), [qx, qy] = seg(0.97), an = Math.atan2(hy - qy, hx - qx); ctx.translate(hx, hy); ctx.rotate(an); ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-14, -22); ctx.lineTo(-14, 22); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  const [fx, fy] = seg(flankU), [gx, gy] = seg(Math.max(0, flankU - 0.02)); block(fx, fy, 4, 3, '#dc2626', Math.atan2(fy - gy, fx - gx));
  if (p.flank_label) drawTag(ctx, String(p.flank_label), fx, fy - 60, '#dc2626', '#fef08a', 28);
  if (behind) for (let i = 0; i < 3; i++) { const k = popEase(clamp((t - 3.0 - i * 0.08) / 0.25, 0, 1)); if (k > 0.01) drawTag(ctx, '?!', 1450 + 90, 330 + i * 150 - 50, '#facc15', INK, Math.round(40 * k)); }
  bannerStrip(ctx, p.title);
  drawStamp(ctx, p.stamp_text, 1050, 190, popEase(clamp((t - 3.4) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}
function render_russia_1812_map(ctx, t, p) { p = p || {}; return p.view === 'borodino' ? render_russia_borodino(ctx, t, p) : render_russia_campaign(ctx, t, p); }

// =========================================================================
// siege_wall cold-open phases (napoleon_1812): "warcry" | "charge" | "ladders"  (called from oversimplified7 siege_wall)
// =========================================================================
function blizzard(ctx, t, n = 140, a = 0.85) {
  ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = (hash01(i * 3.1) * (W + 400) - t * 380 * (0.6 + hash01(i) * 0.8)) % (W + 400), xx = x < -200 ? x + W + 400 : x, y = (hash01(i * 7.7) * H + t * 260 * (0.7 + hash01(i * 2) * 0.6)) % H;
    ctx.lineWidth = 2 + (i % 3) * 1.5; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx - 18, y + 10); ctx.stroke(); }
}
function render_siege_warcry(ctx, t, p, dur) {
  const eRole = LOOK_ROLE(p.enemy_look || 'russian'), ft = p._flash_u != null ? p._flash_u * dur : 2.2, sh = t > ft && t < ft + 0.7 ? (1 - (t - ft) / 0.7) * 20 : 0;
  ctx.save(); ctx.translate(Math.sin(t * 95) * sh, Math.cos(t * 80) * sh * 0.6);
  sky(ctx, [[0, '#334155'], [0.6, '#64748b'], [1, '#cbd5e1']], 1100);
  // ghost lines of soldiers in the storm
  ctx.globalAlpha = 0.3; for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) drawChar(ctx, { x: 40 + i * 125 + r * 60, y: 690 + r * 50, scale: 0.75 + r * 0.15, dir: 1, role: eRole, weapon: 'musket', face: 'rage', pose: 'idle', phase: t + i * 0.3, shadow: false });
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-20, 820, W + 40, 300);
  blizzard(ctx, t, 90, 0.5);
  // the officer on his horse, sword raised, mouth wide open
  const rear = Math.sin(t * 2.2) * 0.04;
  ctx.save(); ctx.translate(1060, 1130); ctx.rotate(-rear); ctx.translate(-1060, -1130);
  drawRider(ctx, { x: 1060, y: 1130, scale: 4.0, dir: -1, phase: t * 0.4, gait: 'idle', horseCol: '#3f2a1d', mane: '#111827', cloth: '#166534',
    rider: { role: eRole, weapon: 'saber', face: 'rage', pose: 'cheer' } });   // Russian fur hat (the bicorne carries a French cockade)
  ctx.restore();
  blizzard(ctx, t + 3, 70, 0.9);
  ctx.restore();
  // the huge shout
  if (p.bubble) { const k = popEase(clamp((t - 0.3) / 0.3, 0, 1)); if (k > 0.01) { ctx.save(); ctx.translate(W / 2 - 120 + Math.sin(t * 60) * 7, 260 + Math.cos(t * 50) * 6); ctx.scale(k, k); ctx.rotate(-0.06);
    ctx.font = `900 190px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.strokeText(String(p.bubble), 0, 0, 1500);
    ctx.fillStyle = '#f8fafc'; ctx.fillText(String(p.bubble), 0, 0, 1500); ctx.restore(); } }
  if (t > ft && t < ft + 0.45) { ctx.fillStyle = `rgba(255,255,255,${(1 - (t - ft) / 0.45).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  drawStamp(ctx, p.stamp_text, W / 2, 900, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#166534', '#ffffff', -0.05);
}
function render_siege_charge(ctx, t, p, dur) {
  const eRole = LOOK_ROLE(p.enemy_look || 'russian'), z = 1.14 - 0.14 * smooth(0, dur, t);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 420);
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-200, 380, W + 400, 900);
  // the black mass on the horizon
  ctx.fillStyle = '#1f2a24'; for (let i = 0; i < 260; i++) { const x = -150 + hash01(i * 2.3) * (W + 300), y = 392 + hash01(i * 5.1) * 26; ctx.beginPath(); ctx.arc(x, y, 3 + hash01(i) * 2, 0, TAU); ctx.fill(); }
  // waves pouring towards the wall: far = small, near = big
  for (let w = 0; w < 5; w++) { const d = clamp(((t * 0.18 + w * 0.2) % 1), 0, 1), y = lerp(430, 760, d * d), s = lerp(0.22, 0.85, d * d), n = Math.round(lerp(26, 11, d));
    for (let i = 0; i < n; i++) { const x = -120 + (i + (w % 2) * 0.5) * ((W + 240) / n) + Math.sin(w * 3 + i) * 14;
      drawChar(ctx, { x, y: y + (i % 2) * 8 * s, scale: s, dir: 1, role: eRole, weapon: 'musket', face: 'rage', pose: 'run', phase: (t * 1.6 + i * 0.27) % 1, shadow: false }); }
    if (w % 2 === 0) drawEagleFlag(ctx, 200 + w * 360, y - 40 * s, t, { scale: s * 1.2, dir: 1, col: '#166534', emblem: 'saltire' });
    for (let k = 0; k < 3; k++) drawSmoke(ctx, 300 + k * 600 + w * 40, y - 30 * s, 18 + 40 * s, 0.35, '241,245,249'); }
  ctx.restore();
  // the top of your wall in the foreground
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-20, 860, W + 40, 240); ctx.strokeRect(-20, 860, W + 40, 240);
  for (let x = 0; x < W; x += 160) { ctx.fillRect(x, 790, 100, 80); ctx.strokeRect(x, 790, 100, 80); ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 4, 782, 108, 14); ctx.fillStyle = '#a8a29e'; }
  blizzard(ctx, t, 110, 0.7);
  const to = +p.counter_to || 30000, u = smooth(0.2, 3.6, t);
  counterPanel(ctx, 70, 120, String(p.counter_label || 'RUSSIANS').toUpperCase(), Math.round(to * u).toLocaleString('en-US'), u, '');
  drawStamp(ctx, p.stamp_text, W / 2 + 300, 220, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#166534', '#ffffff', -0.05);
}
function render_siege_ladders(ctx, t, p, dur) {
  const eRole = LOOK_ROLE(p.enemy_look || 'russian'), N = 7, hits = [];
  for (let i = 0; i < N; i++) hits.push(0.3 + i * 0.42);
  let sh = 0; hits.forEach(h => { const a = t - h - 0.3; if (a >= 0 && a < 0.2) sh = Math.max(sh, (1 - a / 0.2) * 9); });
  ctx.save(); ctx.translate(Math.sin(t * 95) * sh, Math.cos(t * 80) * sh * 0.6);
  sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 1100);
  // the wall face (left two thirds), snow at its foot
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-20, 120, 1500, 900); ctx.strokeRect(-20, 120, 1500, 900);
  ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3; for (let y = 150; y < 900; y += 60) for (let x = (y / 60 % 2) * 70; x < 1480; x += 140) ctx.strokeRect(x, y, 140, 60);
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let x = 0; x < 1480; x += 150) { ctx.fillRect(x, 60, 90, 62); ctx.strokeRect(x, 60, 90, 62); }
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(-20, 112, 1500, 14);
  ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(-20, 880); ctx.quadraticCurveTo(900, 840, W + 20, 870); ctx.lineTo(W + 20, H + 20); ctx.lineTo(-20, H + 20); ctx.closePath(); ctx.fill();
  // ladders swing up one by one and slam into the top of the wall
  hits.forEach((h, i) => { const k = smooth(h, h + 0.3, t); if (k <= 0) return; const bx = 120 + i * 190, by = 900, len = 820, ang = lerp(-1.25, -0.08, k);
    ctx.save(); ctx.translate(bx + 120, by); ctx.rotate(ang); ctx.strokeStyle = '#78350f'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -len); ctx.moveTo(22, 0); ctx.lineTo(22, -len); ctx.stroke(); ctx.lineWidth = 5;
    for (let r = 1; r < 12; r++) { ctx.beginPath(); ctx.moveTo(-22, -r * len / 12); ctx.lineTo(22, -r * len / 12); ctx.stroke(); } ctx.restore();
    const a = t - h - 0.3; if (a >= 0 && a < 0.35) drawBurst(ctx, bx + 60, 150, p.hit_text || 'THOK!', popEase(clamp(a / 0.1, 0, 1)) * 0.6, '#fde047', '#dc2626');
    // soldiers start climbing once the ladder is up
    const c = clamp((t - h - 0.5) / 2.4, 0, 1); if (c > 0) { for (let m = 0; m < 2; m++) { const cc = clamp(c - m * 0.25, 0, 1); if (cc <= 0) continue;
      drawChar(ctx, { x: bx + 112 - Math.sin(0.08) * 0, y: lerp(900, 380, cc), scale: 1.05, dir: -1, role: eRole, weapon: 'musket', face: 'rage', pose: 'hop', phase: t * 2 + m, shadow: false }); } } });
  // more soldiers crowding the foot of the wall
  for (let i = 0; i < 9; i++) drawChar(ctx, { x: 1540 + (i % 3) * 120, y: 930 + Math.floor(i / 3) * 30, scale: 1.1, dir: -1, role: eRole, weapon: 'musket', face: 'rage', pose: 'run', phase: t * 1.5 + i * 0.3 });
  blizzard(ctx, t, 110, 0.75);
  ctx.restore();
  drawStamp(ctx, p.stamp_text, W / 2, 230, popEase(clamp((t - 3.4) / 0.3, 0, 1)), '#166534', '#ffffff', -0.05);
}
globalThis.EMPIRE_SIEGE_PHASE = (ctx, t, p, dur) => p.phase === 'warcry' ? render_siege_warcry(ctx, t, p, dur) : p.phase === 'charge' ? render_siege_charge(ctx, t, p, dur) : render_siege_ladders(ctx, t, p, dur);
globalThis.EMPIRE_NP = { drawChar, drawHead, drawHorse, drawBubble, drawBurst, drawStamp, drawTag, drawFlame, drawSmoke, rRect, tentCast, tentFace: f => tentFace(f), popEase, smooth, clamp, lerp, hash01 };   // the rig for Claude-drawn packs (mongol_pack)
globalThis.EMPIRE_DRAW_BUBBLE = (ctx, x, y, text, pop, tail, maxW) => drawBubble(ctx, x, y, text, pop, tail, maxW);

// =========================================================================
// #161 boiling_water_wall · duel_champion (Napoleonic: left_who) · siege_wall "rider" · bucket medal
// =========================================================================
function snowyWallScene(ctx, t) {
  sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 900);
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-20, 820, W + 40, 300);
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-20, 330, 920, 600); ctx.strokeRect(-20, 330, 920, 600);
  ctx.strokeStyle = 'rgba(42,26,31,0.3)'; ctx.lineWidth = 3; for (let y = 360; y < 830; y += 56) for (let x = (y / 56 % 2) * 60; x < 900; x += 120) ctx.strokeRect(x, y, 120, 56);
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let x = 0; x < 880; x += 130) { ctx.fillRect(x, 272, 80, 60); ctx.strokeRect(x, 272, 80, 60); ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 4, 264, 88, 12); ctx.fillStyle = '#a8a29e'; }
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(-20, 322, 920, 14);
}
const LADDERS = [[1180, 900, 905, 360], [1320, 905, 905, 470], [1450, 910, 905, 590]];
function ladderPt(L, u) { return [lerp(L[0], L[2], u), lerp(L[1], L[3], u)]; }
function render_boiling_water_wall(ctx, t, p) {
  // side view like siege_wall: snowy wall on the left (top at y 560 so people on it stay whole), snow field and ladders on the right
  p = p || {}; const C = tentCast(p.who || 'general'), ph = p.phase === 'ice' ? 'ice' : p.phase === 'pour' ? 'pour' : 'rush';
  const TOP = 560, EDGE = 1000, GY = 900, S = 1.45;
  sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 900);
  for (let i = 0; i < 9; i++) pine(ctx, 1060 + i * 110, 700 + (i % 2) * 10, 0.7, '#475569');
  ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.moveTo(EDGE, 720); ctx.quadraticCurveTo(1500, 690, W + 20, 720); ctx.lineTo(W + 20, H + 20); ctx.lineTo(EDGE, H + 20); ctx.closePath(); ctx.fill();
  // the wall: stone face, snowy top, inner stairs on the left
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-20, TOP, EDGE + 20, H - TOP + 20); ctx.strokeRect(-20, TOP, EDGE + 20, H - TOP + 20);
  ctx.strokeStyle = 'rgba(42,26,31,0.3)'; ctx.lineWidth = 3; for (let y = TOP + 30; y < H; y += 56) for (let x = (Math.round(y / 56) % 2) * 60; x < EDGE; x += 120) ctx.strokeRect(x, y, 120, 56);
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -20, TOP - 12, EDGE + 26, 20, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#78716c'; for (let k = 0; k < 7; k++) { const sx = 30 + k * 44, sy = GY + 20 - k * 48; ctx.fillRect(sx, sy, 60, 48); ctx.strokeRect(sx, sy, 60, 48); }   // inner stairs
  if (p.sign_text) { ctx.save(); ctx.translate(620, 760); ctx.rotate(-0.03); ctx.font = `900 34px ${FONT}`; const tw = Math.min(560, Math.max(300, ctx.measureText(String(p.sign_text)).width + 60));
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-tw / 3, -42); ctx.lineTo(0, -90); ctx.lineTo(tw / 3, -42); ctx.stroke();
    ctx.fillStyle = '#a16207'; ctx.lineWidth = 5; rRect(ctx, -tw / 2, -42, tw, 84, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (ctx.measureText(String(p.sign_text)).width <= tw - 40) ctx.fillText(String(p.sign_text), 0, 2); else globalThis.EMPIRE_FIT_TEXT(ctx, String(p.sign_text), 0, 2, tw, 86, { size: 34, color: ctx.fillStyle, pad: 14 }); ctx.restore(); }
  // ladders against the outer face (ice: glazed)
  const LAD = [[1230, GY + 10, EDGE + 4, TOP + 40], [1380, GY + 20, EDGE + 4, TOP + 120], [1530, GY + 30, EDGE + 4, TOP + 200]];
  const lp = (L, u) => [lerp(L[0], L[2], u), lerp(L[1], L[3], u)];
  LAD.forEach(L => { const [x0, y0, x1, y1] = L, an = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(an) * 20, ny = Math.cos(an) * 20;
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 + nx * s, y0 + ny * s); ctx.lineTo(x1 + nx * s, y1 + ny * s); ctx.stroke(); }
    ctx.lineWidth = 5; for (let r = 1; r < 9; r++) { const [rx, ry] = lp(L, r / 9); ctx.beginPath(); ctx.moveTo(rx - nx, ry - ny); ctx.lineTo(rx + nx, ry + ny); ctx.stroke(); }
    if (ph === 'ice') { ctx.strokeStyle = 'rgba(186,230,253,0.9)'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 - 8, y0 - 12); ctx.lineTo(x1 - 6, y1 - 6); ctx.stroke();
      for (let k = 0; k < 4; k++) { const [sx, sy] = lp(L, (k + 0.5) / 4), tw = 6 + Math.abs(Math.sin(t * 6 + k)) * 10; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(sx, sy - tw); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy + tw); ctx.lineTo(sx - 3, sy); ctx.closePath(); ctx.fill(); } } });
  // water + steam pouring down the ladders
  const tipK = ph === 'pour' ? smooth(0.4, 1.2, t) : 0;
  if (ph === 'pour' && tipK > 0.5) LAD.forEach((L, i) => { const flow = smooth(0.9 + i * 0.15, 1.8 + i * 0.15, t);
    ctx.strokeStyle = 'rgba(224,242,254,0.9)'; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(EDGE - 20, TOP - 30); ctx.quadraticCurveTo(EDGE + 30, TOP - 10, L[2] + 10, L[3]);
    const [ex, ey] = lp(L, 1 - flow); ctx.lineTo(ex, ey); ctx.stroke();
    for (let k = 0; k < 4; k++) { const a = (t * 0.7 + k * 0.25 + i * 0.1) % 1, [sx, sy] = lp(L, 1 - a * flow); drawSmoke(ctx, sx + a * 30, sy - 30 - a * 60, 22 + a * 30, 0.75 * (1 - a), '248,250,252'); } });
  // Russians on the ladders
  LAD.forEach((L, li) => { for (let m = 0; m < 2; m++) {
    let u, rot = 0, face = 'rage', pose = 'hop';
    if (ph === 'rush') u = 0.35 + m * 0.25 + Math.sin(t * 2 + li) * 0.02;
    else if (ph === 'pour') { const hit = 1.1 + li * 0.15; u = 0.4 + m * 0.25 - (t > hit ? smooth(hit, hit + 1.4, t) * (0.35 + m * 0.2) : 0); if (t > hit) { face = 'terrified'; rot = -0.4; pose = 'idle'; } }
    else { const s0 = 0.3 + (li * 2 + m) * 0.33; u = 0.75 - m * 0.25 - (t > s0 ? (t - s0) * 1.7 : 0); face = t > s0 ? 'terrified' : 'rage'; if (t > s0) { rot = -0.95; pose = 'idle'; } }
    if (u <= 0) continue; const [x, y] = lp(L, Math.min(0.95, u));
    ctx.save(); ctx.translate(x + 26, y + 34); ctx.rotate(rot); drawChar(ctx, { x: 0, y: 0, scale: 1.05, dir: -1, role: 'russian', weapon: ph === 'rush' ? 'musket' : 'none', face, sweat: face === 'terrified', pose, phase: t * 2 + m, shadow: false }); ctx.restore(); } });
  if (ph !== 'rush') { const n = ph === 'ice' ? Math.min(6, Math.floor(smooth(0.6, 3.6, t) * 6.99)) : Math.floor(smooth(1.6, 3.6, t) * 2.99);   // the pile at the foot of the wall
    for (let k = 0; k < n; k++) { ctx.save(); ctx.translate(1100 + k * 85, GY + 40 - (k % 2) * 26); ctx.rotate(k % 2 ? 1.3 : -1.4); drawChar(ctx, { x: 0, y: 0, scale: 1.0, dir: k % 2 ? 1 : -1, role: 'russian', weapon: 'none', face: 'terrified', pose: 'idle', phase: t, shadow: false }); ctx.restore(); } }
  // the laundry squad: aprons + big copper pots
  const apron = (x, y) => { ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, x - 17 * S / 1.45, y - 92 * S / 1.45, 34 * S / 1.45, 44 * S / 1.45, 5); ctx.fill(); ctx.stroke(); };
  const pot = (x, y, tilt, steam) => { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-38, -26); ctx.lineTo(38, -26); ctx.quadraticCurveTo(40, 26, 0, 30); ctx.quadraticCurveTo(-40, 26, -38, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fcd34d'; ctx.fillRect(-36, -26, 72, 7); ctx.strokeRect(-44, -20, 8, 10); ctx.strokeRect(36, -20, 8, 10); ctx.restore();
    if (steam) for (let k = 0; k < 3; k++) { const a = (t * 0.8 + k * 0.33) % 1; drawSmoke(ctx, x + Math.sin(k * 3 + t) * 12, y - 40 - a * 90, 12 + a * 18, 0.6 * (1 - a), '248,250,252'); } };
  if (ph === 'rush') {
    for (let k = 0; k < 6; k++) { const u = clamp((t * 0.55 + k * 0.17) % 1.3, 0, 1);   // a line running up the stairs and along the wall top
      const x = u < 0.45 ? lerp(40, 340, u / 0.45) : lerp(340, 560 + k * 10, (u - 0.45) / 0.55), y = u < 0.45 ? lerp(GY + 20, TOP, u / 0.45) : TOP;
      drawChar(ctx, { x, y, scale: S, dir: 1, role: 'french', weapon: 'none', face: 'angry', sweat: true, pose: 'run', phase: t * 2 + k * 0.3, shadow: false }); apron(x, y); pot(x + 42, y - 72 * S, 0, true); }
    drawChar(ctx, { x: 820, y: TOP, scale: 1.7, dir: -1, role: C.role, glasses: !!C.glasses, weapon: 'bucket', face: 'rage', pose: 'cheer', phase: t * 1.4, shadow: false });
    drawBubble(ctx, 820, TOP - 260, p.bubble, popEase(clamp((t - 0.4) / 0.3, 0, 1)), 'down', 460);
  } else {
    const xs = [470, 580, 690, 800, 910];
    if (ph === 'pour') drawChar(ctx, { x: 330, y: TOP, scale: 1.7, dir: 1, role: C.role, glasses: !!C.glasses, weapon: 'bucket', face: 'rage', pose: 'fight', phase: t * 1.2, shadow: false });
    xs.forEach((x, k) => { const cheer = ph === 'ice', dir = cheer ? (k % 2 ? -1 : 1) : 1;
      drawChar(ctx, { x, y: TOP, scale: S, dir, role: 'french', weapon: 'none', face: cheer ? 'delight' : 'angry', sweat: !cheer, pose: cheer ? 'cheer' : 'pump', phase: t * (cheer ? 2 : 1) + k * 0.25, shadow: false }); apron(x, TOP);
      if (!cheer) pot(x + 46, TOP - 70 * S, tipK * 1.3, tipK < 0.6); });
    if (ph === 'ice') { for (let k = 0; k < 2; k++) { const x = (xs[k * 2] + xs[k * 2 + 1]) / 2, a = Math.abs(Math.sin(t * 4 + k)); if (a > 0.7) drawBurst(ctx, x, TOP - 230, 'CLAP!', 0.45, '#fde047', '#dc2626'); }
      drawChar(ctx, { x: 330, y: TOP, scale: 1.7, dir: 1, role: C.role, glasses: !!C.glasses, weapon: 'bucket', face: 'troll', pose: 'cheer', phase: t * 1.6, shadow: false }); }
    if (p.bubble) drawBubble(ctx, 330, TOP - 260, p.bubble, popEase(clamp((t - 0.4) / 0.3, 0, 1)), 'down', 460);
  }
  blizzard(ctx, t, 90, 0.7);
  drawStamp(ctx, p.stamp_text, 1450, 230, popEase(clamp((t - 3.0) / 0.3, 0, 1)), '#0369a1', '#ffffff', -0.05);
}

function render_duel_napoleon(ctx, t, p) {
  const snow = p.weather === 'snow', L = tentCast(p.left_who || 'general'), rRole = p.right_look === 'russian' ? 'russian' : 'cossack', fin = 2.4, done = t > fin + 0.4;
  let sh = 0; if (t > fin && t < fin + 0.5) sh = (1 - (t - fin) / 0.5) * 16;
  ctx.save(); ctx.translate(Math.sin(t * 90) * sh, Math.cos(t * 77) * sh * 0.6);
  if (snow) { sky(ctx, [[0, '#475569'], [1, '#cbd5e1']], 900); for (let i = 0; i < 16; i++) pine(ctx, -20 + i * 128, 640 + (i % 3) * 8, 0.85, '#3f5f45'); ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-20, 650, W + 40, 500); }
  else { sky(ctx, [[0, '#7dd3fc'], [1, '#fef3c7']], 900); ctx.fillStyle = '#84cc16'; ctx.fillRect(-20, 650, W + 40, 500); }
  // fighters: the cast member with a bucket vs the Cossack leader with a long lance
  const lx = t < fin ? 700 + Math.sin(t * 5) * 40 : lerp(700, 1080, smooth(fin - 0.3, fin, t)), rx = 1240 + Math.sin(t * 4 + 1) * 30;
  const spin = done ? (t - fin - 0.4) * 9 : 0, fall = smooth(fin + 1.0, fin + 1.6, t);
  ctx.save(); ctx.translate(rx, 900); ctx.rotate(fall * 1.45); ctx.translate(-rx, -900);
  drawChar(ctx, { x: rx, y: 900, scale: 2.2, dir: done ? (Math.floor(spin) % 2 ? 1 : -1) : -1, role: rRole, weapon: 'lance', face: done ? 'terrified' : 'rage', pose: t < fin ? 'fight' : 'idle', phase: t * 1.4 });
  if (done) { const hy = 900 - 2.2 * 101 - 20; ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(rx - 52, hy + 30); ctx.lineTo(rx - 40, hy - 50); ctx.lineTo(rx + 40, hy - 50); ctx.lineTo(rx + 52, hy + 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(rx - 48, hy); ctx.lineTo(rx + 48, hy); ctx.stroke(); }
  ctx.restore();
  if (done) for (let k = 0; k < 5; k++) { const a = t * 6 + k * 1.25; ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(rx + Math.cos(a) * 70, 900 - 2.2 * 101 - 90 + Math.sin(a) * 22, 9, 0, TAU); ctx.fill(); }
  drawChar(ctx, { x: lx, y: 900, scale: 2.2, dir: 1, role: L.role, glasses: !!L.glasses, weapon: done ? 'none' : 'bucket', face: done ? 'troll' : 'rage', pose: t < fin ? 'fight' : 'cheer', phase: t * 1.6 });
  ctx.restore();
  // arcade health bars
  const hpL = 1 - 0.35 * smooth(0.4, 2.0, t), hpR = done ? 0 : 1 - 0.45 * smooth(0.6, 2.2, t);
  const bar = (x, w, v, col, name, right) => { ctx.fillStyle = '#111827'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rRect(ctx, x, 64, w, 46, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; rRect(ctx, right ? x + 6 + (w - 12) * (1 - v) : x + 6, 70, (w - 12) * v, 34, 7); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = right ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillText(String(name).toUpperCase(), right ? x + w : x, 136); };
  bar(120, 720, hpL, '#dc2626', p.left_name || 'MURAT', false); bar(1080, 720, hpR, '#166534', p.right_name || 'COSSACK CHIEF', true);
  ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText('VS', W / 2, 88); ctx.fillText('VS', W / 2, 88); ctx.textBaseline = 'alphabetic';
  if (t > fin) drawBurst(ctx, 1150, 470, p.finisher_text || 'BUCKET BONK!', popEase(clamp((t - fin) / 0.15, 0, 1)) * (t < fin + 1.2 ? 1 : 0.9), '#fde047', '#dc2626');
  drawStamp(ctx, p.stamp_text, W / 2, 260, popEase(clamp((t - 3.4) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

function render_siege_rider(ctx, t, p) {
  sky(ctx, [[0, '#334155'], [1, '#cbd5e1']], 900);
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-20, 420, W + 40, 700);
  ctx.fillStyle = 'rgba(148,163,184,0.5)'; ctx.beginPath(); ctx.moveTo(W / 2 - 30, 420); ctx.lineTo(W / 2 + 30, 420); ctx.lineTo(W / 2 + 300, 820); ctx.lineTo(W / 2 - 300, 820); ctx.closePath(); ctx.fill();   // the road to the gate
  for (let i = 0; i < 14; i++) pine(ctx, -40 + i * 150, 440, 0.6, '#475569');
  // the lone rider with a white flag, slowly coming closer
  const u = smooth(0, 4.5, t), s = lerp(0.35, 1.0, u), y = lerp(470, 760, u);
  drawRider(ctx, { x: W / 2 + Math.sin(t * 0.8) * 12, y, scale: s, dir: -1, phase: t * 0.7, gait: 'walk', horseCol: '#3f2a1d', mane: '#111827', cloth: '#166534', rider: { role: 'russian', weapon: 'none', face: 'deadInside', pose: 'ride' } });
  const fx = W / 2 - 10 * s, fy = y - 150 * s, wv = Math.sin(t * 7) * 10 * s; ctx.strokeStyle = INK; ctx.lineWidth = 5 * s + 1; ctx.beginPath(); ctx.moveTo(fx, fy + 40 * s); ctx.lineTo(fx, fy - 140 * s); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy - 140 * s); ctx.quadraticCurveTo(fx + 50 * s, fy - 140 * s + wv, fx + 100 * s, fy - 130 * s); ctx.lineTo(fx + 100 * s, fy - 80 * s); ctx.quadraticCurveTo(fx + 50 * s, fy - 90 * s + wv, fx, fy - 84 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  // your wall in the foreground, red soldiers with lowered muskets watching
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-20, 880, W + 40, 240); ctx.strokeRect(-20, 880, W + 40, 240);
  for (let k = 0; k < 6; k++) { const x = 180 + k * 300 + (k > 2 ? 120 : 0); drawChar(ctx, { x, y: 1000, scale: 1.6, dir: k < 3 ? 1 : -1, role: 'french', weapon: 'musket', face: 'sus', pose: 'idle', phase: t + k }); }
  for (let x = 0; x < W; x += 170) { ctx.fillStyle = '#a8a29e'; ctx.fillRect(x, 850, 100, 60); ctx.strokeRect(x, 850, 100, 60); ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 4, 842, 108, 12); }
  blizzard(ctx, t, 150, 0.85);
  drawStamp(ctx, p.stamp_text, W / 2, 200, popEase(clamp((t - 3.2) / 0.3, 0, 1)), '#475569', '#ffffff', -0.05);
}
const _siegePhase = globalThis.EMPIRE_SIEGE_PHASE;
globalThis.EMPIRE_SIEGE_PHASE = (ctx, t, p, dur) => (p.phase === 'rider' ? render_siege_rider(ctx, t, p, dur) : _siegePhase(ctx, t, p, dur));
globalThis.EMPIRE_DUEL_NAPOLEON = (ctx, t, p) => render_duel_napoleon(ctx, t, p);

// a small golden bucket medal on a tricolour ribbon (command_tent gift)
function bucketMedal(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 3;
  [['#1d4ed8', -10], ['#f8fafc', 0], ['#dc2626', 10]].forEach(([c, dx]) => { ctx.fillStyle = c; ctx.fillRect(dx - 5, -30, 10, 26); }); ctx.strokeRect(-15, -30, 30, 26);
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -4, 14, Math.PI, 0); ctx.stroke();
  for (let k = 0; k < 4; k++) { const a = t * 3 + k * 1.57, r = 26 + Math.sin(t * 8 + k) * 4; ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, 6 + Math.sin(a) * r, 3.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// #162 rabbit_stampede: Tilsit 1807, a hunting party where the released rabbits charge the emperor instead of fleeing
function rabbit(ctx, x, y, s, dir, phase, glow, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const hop = Math.abs(Math.sin(phase * TAU)) * 10;
  ctx.fillStyle = 'rgba(15,10,14,0.2)'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 5, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -hop); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(-4, -16, 22, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();            // body
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-25, -20, 7, 0, TAU); ctx.fill(); ctx.stroke(); // tail
  ctx.fillStyle = col;
  for (const [ex, er] of [[12, -0.25], [20, 0.15]]) { ctx.save(); ctx.translate(ex, -38); ctx.rotate(er); ctx.beginPath(); ctx.ellipse(0, -18, 5.5, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.ellipse(0, -18, 2.4, 11, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.restore(); }
  ctx.beginPath(); ctx.arc(16, -30, 13, 0, TAU); ctx.fill(); ctx.stroke();                         // head
  if (glow) { ctx.fillStyle = 'rgba(250,204,21,0.55)'; ctx.beginPath(); ctx.arc(21, -33, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(21, -33, 4.5, 0, TAU); ctx.fill(); }
  else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(21, -33, 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(29, -28, 3, 0, TAU); ctx.fill();
  ctx.restore();
}
const BUN_COL = ['#ffffff', '#f5f5f4', '#a16207', '#92400e', '#e7e5e4', '#d6a76c'];
function leafyTree(ctx, x, y, s) {
  ctx.fillStyle = '#5b3a1e'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(x - 9 * s, y - 70 * s, 18 * s, 70 * s); ctx.strokeRect(x - 9 * s, y - 70 * s, 18 * s, 70 * s);
  ctx.fillStyle = '#15803d'; for (const [dx, dy, r] of [[0, -120, 52], [-40, -90, 40], [42, -92, 42], [0, -80, 40]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); ctx.stroke(); }
}
function bunCage(ctx, x, y, open) {
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, x - 42, y - 64, 84, 64, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f2a1d'; ctx.fillRect(x - 30, y - 52, 60, 46);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4; ctx.save(); ctx.translate(x - 30, y - 6); ctx.rotate(open * 1.5);   // front door hinged at the bottom-left, swings down
  ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.strokeRect(0, -46, 60, 46); for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(k * 12, -46); ctx.lineTo(k * 12, 0); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, x - 48, y - 72, 96, 12, 4); ctx.fill(); ctx.stroke();
}
function imperialCoach(ctx, x, y, doorOpen) {
  // red coach body (box x-150..x+150, bottom at y-50), gold trim, door at x-60..x+20
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(15,10,14,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 200, 14, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3f2a1d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-190, -60); ctx.lineTo(-290, -40); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(-170, -70); ctx.quadraticCurveTo(-180, -300, -120, -320); ctx.lineTo(130, -320); ctx.quadraticCurveTo(185, -300, 170, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; rRect(ctx, -140, -345, 280, 30, 10); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-160, -110); ctx.lineTo(160, -110); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillStyle = '#bae6fd'; rRect(ctx, 50, -270, 90, 80, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7f1d1d'; ctx.fillRect(52, -268, 26, 76);
  if (doorOpen > 0) { ctx.fillStyle = '#1c1917'; ctx.fillRect(-60, -290, 80, 210); ctx.strokeRect(-60, -290, 80, 210); }
  ctx.save(); ctx.translate(-60, -290); ctx.scale(1 - doorOpen * 1.6, 1);    // door folds open toward the viewer's left
  ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, 80, 210); ctx.strokeRect(0, 0, 80, 210);
  ctx.fillStyle = '#facc15'; ctx.fillRect(28, 70, 24, 70); ctx.fillRect(14, 94, 52, 22); ctx.restore();
  for (const wx of [-110, 120]) { const r = wx < 0 ? 62 : 56; ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(wx, -r, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(wx, -r, 12, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 12, -r + Math.sin(a) * 12); ctx.lineTo(wx + Math.cos(a) * (r - 6), -r + Math.sin(a) * (r - 6)); ctx.stroke(); } ctx.lineWidth = 5; }
  ctx.restore();
}
function summerMeadow(ctx, t) {
  sky(ctx, [[0, '#38bdf8'], [1, '#e0f2fe']], 640);
  cloud(ctx, 420 + t * 10, 120, 0.9); cloud(ctx, 1220 + t * 7, 90, 0.7);
  ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(700, 520, 1300, 570); ctx.quadraticCurveTo(1650, 600, W, 560); ctx.lineTo(W, 660); ctx.lineTo(0, 660); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) leafyTree(ctx, 40 + i * 150 + (i % 2) * 30, 640 + (i % 3) * 8, 0.95 + (i % 2) * 0.2);
  const g = ctx.createLinearGradient(0, 640, 0, H); g.addColorStop(0, '#84cc16'); g.addColorStop(1, '#4d7c0f'); ctx.fillStyle = g; ctx.fillRect(0, 640, W, H - 640);
  ctx.strokeStyle = 'rgba(54,83,20,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 60; i++) { const gx = hash01(i * 3.7) * W, gy = 680 + hash01(i * 9.1) * 380; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 6, gy - 16); ctx.moveTo(gx, gy); ctx.lineTo(gx + 6, gy - 14); ctx.stroke(); }
  for (let i = 0; i < 14; i++) { const fx = hash01(i * 5.3) * W, fy = 700 + hash01(i * 2.9) * 300; ctx.fillStyle = i % 2 ? '#fde047' : '#ffffff'; ctx.beginPath(); ctx.arc(fx, fy, 6, 0, TAU); ctx.fill(); }
}
const CAGE_X = [90, 210, 330, 450, 570, 690, 810];
function render_rabbit_stampede(ctx, t, p) {
  p = p || {}; const ph = p.phase === 'swarm' ? 'swarm' : 'release';
  let shake = 0; if (ph === 'release' && t > 2.3) shake = Math.sin(t * 60) * 4 * clamp(t - 2.3, 0, 1);
  ctx.save(); ctx.translate(shake, 0);
  summerMeadow(ctx, t);
  const COACH_X = 1690, COACH_Y = 920;
  if (ph === 'release') {
    imperialCoach(ctx, COACH_X, COACH_Y, 0);
    const open = smooth(0.2, 0.7, t);
    for (let k = 0; k < 4; k++) drawChar(ctx, { x: CAGE_X[k * 2] + 40, y: 770, scale: 1.25, dir: k % 2 ? -1 : 1, role: 'french', weapon: 'none', face: t < 1.8 ? 'delight' : 'terrified', sweat: t > 2.0, pose: t < 0.7 ? 'fight' : 'idle', phase: t * 2 + k });
    CAGE_X.forEach((cx, i) => bunCage(ctx, cx, 800, open));
    const KX = 1330, KY = 900, T1 = 1.7, T2 = 2.3;
    const buns = [];
    for (let i = 0; i < 110; i++) {
      const c = i % CAGE_X.length, s0 = 0.45 + hash01(i * 1.3) * 0.9; if (t < s0) continue;
      const ang = (hash01(i * 7.7) - 0.5) * Math.PI * 1.4 + (hash01(i * 2.2) > 0.3 ? 0 : Math.PI), sp = 160 + hash01(i * 4.4) * 260;
      const tt = Math.min(t, T1) - s0;
      let x = CAGE_X[c] + Math.cos(ang) * sp * tt, y = 830 + Math.abs(Math.sin(ang)) * sp * tt * 0.5 + hash01(i * 5.1) * 90;
      x = clamp(x, 30, 1120); y = clamp(y, 820, 945);
      let dir = Math.cos(ang) >= 0 ? 1 : -1, glow = false, ph2 = (t - s0) * 3 + hash01(i);
      if (t > T1) { dir = 1; glow = true; ph2 = 0; }
      if (t > T2) { const run = t - T2 - hash01(i * 6.1) * 0.3; if (run > 0) { const sp2 = 650 + hash01(i * 8.8) * 350; x = Math.min(x + run * sp2, KX - 60 - hash01(i * 3.3) * 90); y = lerp(y, KY - 10 + (hash01(i * 2.6) - 0.5) * 120, clamp(run * 0.8, 0, 1)); ph2 = run * 5 + hash01(i); } }
      buns.push([y, x, dir, glow, ph2, BUN_COL[i % BUN_COL.length], t > T2]);
    }
    buns.sort((a, b) => a[0] - b[0]);
    for (const [y, x, dir, glow, ph2, col, run] of buns) {
      if (run) { drawSmoke(ctx, x - 40, y - 8, 18, 0.45, '214,190,140'); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 90, y - 26); ctx.lineTo(x - 40, y - 26); ctx.stroke(); }
      rabbit(ctx, x, y, 1.45, dir, ph2, glow, col);
    }
    if (t > T1 && t < T2 + 0.4) drawBurst(ctx, 640, 600, '!!!', popEase(clamp((t - T1) / 0.25, 0, 1)) * 0.8, '#fde047', '#dc2626');
    if (t > T2) { ctx.save(); ctx.globalAlpha = 0.9; for (let k = 0; k < 3; k++) { const ay = 700 + k * 90, ax = 500 + ((t - T2) * 500 + k * 120) % 500;   // big speed arrows
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, ay - 14); ctx.lineTo(ax + 90, ay - 14); ctx.lineTo(ax + 90, ay - 30); ctx.lineTo(ax + 130, ay); ctx.lineTo(ax + 90, ay + 30); ctx.lineTo(ax + 90, ay + 14); ctx.lineTo(ax, ay + 14); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    const kf = t < 1.6 ? 'smug' : t < 2.2 ? 'deadInside' : 'terrified';
    drawChar(ctx, { x: KX, y: KY, scale: 2.1, dir: -1, role: 'king', cape: true, weapon: 'musket', face: kf, sweat: t > 1.6, phase: t * (t > 2.2 ? 3 : 0.6), pose: 'idle' });
    if (t > 2.2) drawBurst(ctx, KX + 30, 470, 'CHARGE?!', popEase(clamp((t - 2.25) / 0.25, 0, 1)) * 0.75, '#ffffff', '#dc2626');
  } else {
    const RUN0 = 0.2, RUN1 = 2.3, SLAM = 2.45;
    const doorOpen = t < RUN1 + 0.05 ? 1 : 1 - smooth(RUN1 + 0.05, SLAM, t);
    // stream of rabbits pouring in from the left toward the coach
    const stream = [];
    for (let i = 0; i < 80; i++) { const sp = 380 + hash01(i * 2.3) * 260, off = hash01(i * 7.1) * 6;
      let x = -60 + ((t + off) * sp) % (1640 + 60 * hash01(i)), y = 760 + hash01(i * 4.9) * 175;
      if (x > COACH_X - 240 - hash01(i * 3.1) * 120) { const bounce = t > SLAM ? Math.abs(Math.sin((t + off) * 7)) : 0; x = COACH_X - 240 - hash01(i * 3.1) * 120 - bounce * 70; y -= bounce * 40; }
      stream.push([y, x, i]); }
    stream.sort((a, b) => a[0] - b[0]);
    const kx = lerp(1150, COACH_X - 30, smooth(RUN0, RUN1, t)), inside = t > RUN1;
    imperialCoach(ctx, COACH_X, COACH_Y, doorOpen);
    for (const [y, x, i] of stream) if (y < 860) rabbit(ctx, x, y, 1.35, 1, t * 4 + hash01(i), true, BUN_COL[i % BUN_COL.length]);
    // officers swatting with their hats
    for (const [ox, who] of [[520, 'marshal'], [840, 'davout']]) {
      globalThis.__NP_NOHAT = true;
      drawChar(ctx, { x: ox, y: 880, scale: 1.8, dir: 1, role: who, weapon: 'none', face: 'angry', sweat: true, pose: 'cheer', phase: t * 3 + ox, shadow: true });
      globalThis.__NP_NOHAT = false;
      const sw = Math.sin(t * 14 + ox), hx = ox + 30 + sw * 50, hy = 880 - 250 + Math.abs(sw) * 10; ctx.save(); ctx.translate(hx, hy); ctx.rotate(sw * 0.7); drawBicorne(ctx, 40, who); ctx.restore(); }
    if (!inside) {
      drawChar(ctx, { x: kx, y: 900, scale: 2.1, dir: 1, role:p.waterloo?'napoleon':'king',tunicCol:p.waterloo?'#203f82':null, cape: true, weapon: 'none', face: 'panic', sweat: true, pose: 'run', phase: t * 2.4 });
      const S = 2.1, CL = [[-12, -10, 1], [14, -22, -1], [-22, -62, 1], [18, -72, -1], [-34, -92, 1], [26, -40, 1], [-6, -100, -1], [4, -126, 1]];   // rabbits hanging on legs, coat, cape and the hat
      CL.forEach(([dx, dy, d], k) => { if (t < 0.15 + k * 0.12) return; rabbit(ctx, kx + dx * S, 900 + dy * S + Math.sin(t * 10 + k) * 5, k === CL.length - 1 ? 0.95 : 0.85, d, t * 2 + k, true, BUN_COL[(k + 2) % BUN_COL.length]); });
    } else if (t < SLAM + 0.5) drawBurst(ctx, COACH_X - 40, 560, 'SLAM!', popEase(clamp((t - SLAM) / 0.2, 0, 1)), '#fde047', '#dc2626');
    for (const [y, x, i] of stream) if (y >= 860) rabbit(ctx, x, y, 1.5, 1, t * 4 + hash01(i), true, BUN_COL[i % BUN_COL.length]);
    if (t > SLAM) for (let k = 0; k < 3; k++) { const a = (t * 2.2 + k * 0.33) % 1; if (a < 0.35) drawBurst(ctx, COACH_X - 120 + k * 30, 700 + k * 60, 'THUD', 0.4, '#ffffff', INK); }
  }
  ctx.restore();
  bannerStrip(ctx, p.banner_text);
  drawStamp(ctx, p.stamp_text, 960, ph === 'swarm' ? 230 : 210, popEase(clamp((t - 3.1) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
}

// to_be_continued_outro in a Napoleonic episode: parchment map of Belgium, a red dot, a little bicorne hops onto it, next_text / teaser_text / stamp_text
function render_tbc_belgium(ctx, t, p) {
  p = p || {};
  parchment(ctx, false);
  // North Sea top-left, coast running down to the right
  ctx.fillStyle = '#9fc5cf'; ctx.strokeStyle = 'rgba(92,58,30,0.8)'; ctx.lineWidth = 5;
  wobblyPoly(ctx, [[40, 40], [900, 40], [760, 130], [560, 190], [380, 270], [220, 300], [40, 330]], 2.2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(30,64,90,0.55)'; ctx.font = `italic 800 40px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('NORTH SEA', 300, 150);
  // borders (dashed) and rivers
  ctx.setLineDash([18, 14]); ctx.strokeStyle = 'rgba(92,58,30,0.65)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(220, 300); ctx.bezierCurveTo(600, 820, 1100, 780, 1580, 860); ctx.stroke();     // France border
  ctx.beginPath(); ctx.moveTo(760, 130); ctx.bezierCurveTo(1000, 330, 1300, 260, 1600, 330); ctx.stroke();     // Netherlands border
  ctx.beginPath(); ctx.moveTo(1600, 330); ctx.bezierCurveTo(1520, 520, 1600, 700, 1580, 860); ctx.stroke();    // Prussian Rhineland
  ctx.setLineDash([]); ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(600, 900); ctx.bezierCurveTo(800, 700, 1100, 720, 1300, 600); ctx.bezierCurveTo(1400, 540, 1470, 520, 1560, 470); ctx.stroke();   // Sambre-Meuse
  ctx.fillStyle = 'rgba(92,58,30,0.55)'; ctx.font = `900 44px ${FONT}`;
  ctx.fillText('FRANCE', 520, 900); ctx.fillText('NETHERLANDS', 1180, 190); ctx.fillText('PRUSSIA →', 1720, 560);
  ctx.fillStyle = 'rgba(92,58,30,0.4)'; ctx.font = `900 70px ${FONT}`; ctx.fillText('BELGIUM', 1080, 470);
  const town = (x, y, n) => { ctx.fillStyle = '#5c3a1e'; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); ctx.font = `800 28px ${FONT}`; ctx.fillText(n, x, y - 22); };
  town(760, 400, 'BRUSSELS'); town(820, 730, 'CHARLEROI'); town(1260, 640, 'NAMUR'); town(1000, 290, 'ANTWERP');
  // the red dot (Waterloo, just south of Brussels)
  const DX = 760, DY = 520, pulse = (t * 1.2) % 1;
  ctx.strokeStyle = `rgba(220,38,38,${(1 - pulse).toFixed(2)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(DX, DY, 20 + pulse * 60, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(DX, DY, 20, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7f1d1d'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('?', DX + 32, DY + 10); ctx.textAlign = 'center';
  // little bicorne hops in from the bottom-left (France) and lands on the dot
  const land = 1.4, k = clamp(t / land, 0, 1), hops = 3, hk = (k * hops) % 1;
  const bx = lerp(260, DX, k), by = lerp(880, DY - 14, k) - (k < 1 ? Math.sin(hk * Math.PI) * 120 : Math.abs(Math.sin((t - land) * 5)) * 10);
  ctx.save(); ctx.translate(bx, by); const sq = k < 1 ? 1 : 1 + Math.max(0, 0.25 - (t - land)) * 1.2; ctx.scale(1 / sq, sq); drawBicorne(ctx, 34, 'napoleon'); ctx.restore();
  // next_text big in the middle, teaser below, then the stamp
  const pn = popEase(clamp((t - 1.6) / 0.35, 0, 1));
  if (p.next_text && pn > 0) { ctx.save(); ctx.translate(W / 2 + 130, 620); ctx.scale(pn, pn); ctx.font = `900 120px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = Math.min(1500, ctx.measureText(String(p.next_text)).width); ctx.fillStyle = 'rgba(43,26,15,0.82)'; rRect(ctx, -tw / 2 - 50, -90, tw + 100, 180, 24); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText(String(p.next_text), 0, 6, 1500); ctx.fillStyle = '#fef3c7'; ctx.fillText(String(p.next_text), 0, 6, 1500); ctx.restore(); }
  const pt = clamp((t - 2.1) / 0.4, 0, 1);
  if (p.teaser_text && pt > 0) { ctx.globalAlpha = pt; ctx.fillStyle = '#5c3a1e'; ctx.font = `800 38px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(String(p.teaser_text), W / 2 + 130, 760, 1400); ctx.globalAlpha = 1; }
  const ft = t - 2.6;
  if (ft > 0) { const slide = popEase(clamp(ft / 0.4, 0, 1)); ctx.fillStyle = 'rgba(180,130,60,0.18)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(lerp(-760, 90, slide), 860); const txt = p.stamp_text || 'TO BE CONTINUED...'; ctx.font = `italic 900 44px ${FONT}`; const aw = Math.max(520, ctx.measureText(txt).width + 80);
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(aw, -48); ctx.lineTo(aw, -76); ctx.lineTo(aw + 125, 0); ctx.lineTo(aw, 76); ctx.lineTo(aw, 48); ctx.lineTo(0, 48); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7f1d1d'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 34, 4); ctx.restore(); }
}
globalThis.EMPIRE_TBC_NAPOLEON = (ctx, t, p) => render_tbc_belgium(ctx, t, p);

export default {
  name: 'Napoleon 1812 (Claude)',
  scenes: [
    { id: 'niemen_river_crossing', name_vi: 'Vượt Sông Niemen', dur: 5,
      doc: 'Dawn on the Niemen: a huge red army crosses a pontoon bridge into Russia while Napoleon watches on a white horse; a tear-off calendar shows the date. params calendar_text, calendar_day, stamp_text.',
      params: { calendar_text: 'JUNE 1812', calendar_day: '24', stamp_text: '600,000 MEN' }, render: render_niemen_river_crossing },
    { id: 'grande_armee_march', name_vi: 'Đại Quân Hành Quân', dur: 5,
      doc: 'The red Grand Army marches along a dirt road to the horizon with supply wagons; season "summer" marches east (sunflowers), "spring" marches home (blossoms). params season, banner_text, stamp_text.',
      params: { season: 'summer', banner_text: 'THE GRAND ARMY', stamp_text: '' }, render: render_grande_armee_march },
    { id: 'scorched_earth_village', name_vi: 'Làng Nga Tiêu Thổ', dur: 5,
      doc: 'A Russian log village burns house by house, a barn collapses and a wooden bridge snaps, while green Russian soldiers with torches retreat into the distance. params stamp_text.',
      params: { stamp_text: 'NOTHING LEFT!' }, render: render_scorched_earth_village },
    { id: 'supply_depot_wagons', name_vi: 'Kho Lương Và Đoàn Xe', dur: 5,
      doc: 'Wagons of bread, flour barrels and salted meat roll through the gate of a fenced supply depot while a food counter climbs. params sign_text, count_label, count_from, count_to, count_max, count_unit, stamp_text.',
      params: { sign_text: 'DEPOT #3', count_label: 'FOOD SUPPLY', count_from: 24, count_to: 45, count_max: 60, count_unit: ' DAYS', stamp_text: 'SUPPLY CHAIN: ONLINE' }, render: render_supply_depot_wagons },
    { id: 'lice_laundry_camp', name_vi: 'Ngày Giặt Đồ Diệt Chấy', dur: 5,
      doc: 'Red soldiers scrub uniforms in wooden tubs, red coats dry on a line, straw beds burn and panicking cartoon lice run away. params sign_text, stamp_text.',
      params: { sign_text: 'LAUNDRY DAY', stamp_text: 'LICE: EVICTED!' }, render: render_lice_laundry_camp },
    { id: 'cannon_battery_fire', name_vi: 'Dàn Đại Bác Khai Hỏa', dur: 4.5,
      doc: 'A row of red cannons fires in sequence with smoke and BOOM bursts, drummers pound, the screen shakes on every shot and Russians in the tree line flee; a fake meeting-invite card pops up. params banner_text, when_text, where_text, boom_text, stamp_text, sleds:true (each gun sits on a wooden sled and slides back on the ice when it fires).',
      params: { banner_text: 'FAKE MEETING INVITE', when_text: 'WHEN: RIGHT NOW', where_text: 'WHERE: BEHIND YOU', boom_text: 'BOOM!', stamp_text: 'BOOM! BOOM!' }, render: render_cannon_battery_fire },
    { id: 'command_tent', name_vi: 'Lều Chỉ Huy Dã Chiến', dur: 4.5,
      doc: 'Field command tent at night (canvas walls, wooden poles, a map table with candles, a red flag): the king stands at the map table with two cast members; use it instead of throne_hall while the army is on campaign. Same params as throne_hall: light (night|torch|sunset|morning), king_face, left / right (general|chancellor|soldier|guard|envoy|senator|none), left_face / right_face, left_mode / right_mode (idle|cheer|slash), enter (left|right walks in), door (left|right bursts in through the tent flap, SWOOSH!; door_text replaces it), gift "bucket_medal" + gift_to (left|right: the king walks over and pins a sparkling golden bucket medal on that person), mounted (left|right: that person is on a horse; with enter it gallops in, with door on the same side it bursts through the flap and rears up; a later line without mounted shows them standing), bubble, bubble_from (king|left|right).',
      params: { light: 'night', king_face: 'sus' }, render: render_command_tent },
    { id: 'river_raft_summit', name_vi: 'Thượng Đỉnh Trên Bè', dur: 5,
      doc: 'Napoleon and the Tsar meet on a wooden raft with a striped pavilion in the middle of a river and shake hands; red troops cheer on the left bank, green troops on the right. params banner_text, stamp_text.',
      params: { banner_text: 'PEACE SUMMIT', stamp_text: 'DEAL!' }, render: render_river_raft_summit },
    { id: 'encircled_marshal', name_vi: 'Thống Chế Bị Vây (#156)', dur: 4.5,
      doc: 'A muddy clearing in a smoky pine forest: one cast member (who, default "general" = Murat) in the middle. phase "trapped": a ring of 12 enemy soldiers (enemy_look) points bayonets at him and closes in, he grins nervously, bubble; phase "breakout": he gallops through the ring on a horse, soldiers fly, mud splashes, one boot spins through the air, the screen shakes. params who, enemy_look, phase, bubble, stamp_text.',
      params: { who: 'general', enemy_look: 'russian', phase: 'trapped', bubble: 'I MEANT TO DO THAT!', stamp_text: 'SURROUNDED!' }, render: render_encircled_marshal },
    { id: 'fortified_hill_battle', name_vi: 'Đồi Pháo Đài (#157)', dur: 4.5,
      doc: 'Side view: the enemy (enemy_look) dug in on a hill on the right (earth redoubt, trenches, a row of cannons), your army (ally_look) on the plain on the left. phase "dug_in": quiet, slow push-in, a counter climbs to counter_to; "barrage": both sides fire in turns, smoke, the screen shakes on every volley; "assault": red lines climb the slope while shells tear gaps in them, the counter counts the fallen. params phase, ally_look, enemy_look, banner_text (strip at the top), counter_label, counter_to, stamp_text.',
      params: { phase: 'dug_in', ally_look: 'french', enemy_look: 'russian', banner_text: 'BORODINO · 1812', counter_label: 'CANNONS', counter_to: 400 }, render: render_fortified_hill_battle },
    { id: 'moscow_burning', name_vi: 'Moscow Bốc Cháy (#158)', dur: 4.5,
      doc: 'An empty Moscow square (onion domes, the red Kremlin wall, nobody around), the emperor alone in the middle next to a wooden sign (sign_text). phase "empty" (quiet, wind blows papers), "burning" (fire jumps from roof to roof, black smoke), "both" = empty, then burning. params phase, sign_text, stamp_text.',
      params: { phase: 'both', sign_text: 'MOSCOW: POP. 0', stamp_text: 'CLIENT MOVED OUT.' }, render: render_moscow_burning },
    { id: 'snowball_fight', name_vi: 'Đánh Trận Tuyết (#159)', dur: 4.5,
      doc: 'A snowy field under a grey sky. phase "drill": two lines of red French soldiers lob snowballs at each other, an officer with a whistle and a roll-call board, the cast member (who, default "general" = Murat) frowns in the middle holding a snowball, stamp_text; phase "cooks_win": a line of cooks (white coats, tall hats, pots on heads) and a wheelbarrow of snow bury who, his plumed bicorne is knocked off into the snow, a scoreboard shows stamp_text, bubble. params phase, who, banner_text, bubble, stamp_text.',
      params: { phase: 'drill', who: 'general' }, render: render_snowball_fight },
    { id: 'russia_1812_map', name_vi: 'Bản Đồ Nga 1812 (#160)', dur: 4.5,
      doc: 'Hand-drawn parchment map, your side RED, Russia GREEN (does not use the episode map). view "campaign": West to East, Prussia/Poland left, the Niemen river, cities VILNIUS, VITEBSK, SMOLENSK, BORODINO, MOSCOW (onion domes), ST PETERSBURG, a "PARIS ←" arrow; route (city names: a thick red line drawing itself, burning villages along it), you_at (city: red flag + hopping bicorne), arrows [{from, to, side:"ally"|"enemy", label, dashed}] (city names), snow:true (cold map, falling snow). view "borodino": the battlefield from above: Russian green lines on a hill with arrow-shaped earth forts (right), French red lines and a firing gun row (left, front_label above it), a pine wood bottom left; a red column (flank_label) marches into the wood and swings round BEHIND the hill, the Russians turn round with "?!". Both: title, stamp_text.',
      params: { view: 'campaign' }, render: render_russia_1812_map },
    { id: 'boiling_water_wall', name_vi: 'Dội Nước Sôi Từ Tường (#161)', dur: 4.5,
      doc: 'Side view like siege_wall: snowy wall on the left, snow field and green Russian ladders on the right, snow falling. phase "rush": the cast member (who, default "general" = Murat) on the wall raises a bucket and shouts (bubble), 5-6 red soldiers in laundry aprons run up the inner stairs, each carrying a big steaming copper pot, a wooden sign (sign_text) on the wall; "pour": the apron squad along the edge tip their pots, boiling water and steam run down the ladders, the climbing Russians panic and let go, Murat directs with his bucket; "ice": the ladders froze into shiny pale-blue slides, the Russians slide down one by one and pile up at the foot of the wall, the squad high-fives on the wall, stamp_text. params phase, who, bubble, sign_text, stamp_text.',
      params: { phase: 'pour', who: 'general' }, render: render_boiling_water_wall },
    { id: 'rabbit_stampede', name_vi: 'Thỏ Xung Phong (#162)', dur: 4.5,
      doc: 'A summer meadow by a forest (Tilsit 1807): a row of wooden cages, the emperor\'s red coach in the right corner. phase "release": red soldiers open the cages, hundreds of white/brown rabbits pour out and scatter, then all turn toward the emperor, eyes glowing, and charge him like cavalry (dust, speed arrows); the emperor stands with a hunting gun, smug, then panicking. phase "swarm": rabbits climb his legs, cling to his cape and sit on his bicorne while he runs to the coach, officers swat with their hats, the coach door slams and rabbits thud against it. params phase, banner_text, stamp_text.',
      params: { phase: 'release' }, render: render_rabbit_stampede },
  ],
};

// Shared 1812 rig for the Waterloo pack.
export {drawChar,drawHorse,drawEagleFlag,drawSmoke,drawFlame,drawWagon,rabbit};
