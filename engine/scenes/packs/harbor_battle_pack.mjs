// engine/scenes/packs/harbor_battle_pack.mjs  (Gemini redraw of greek_fire_naval_battle, chain_bottleneck_fire, pier_shield_wall, viking_bonus_payout)
// Empire Studio — 4 Redrawn Harbor Fire & Viking Payout Scenes
// Pure deterministic Canvas 2D · Zero external imports · Bottom 130px (y > 950) kept clear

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

function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'delight', dir = 1, sweat = false, beard = '#ea580c' }) {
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
  }
  ctx.restore();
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
  } else if (pose === 'throw') {
    lean = 0.14 * dir;
    armAng = -2.2 + phase * 1.9;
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
  } else if (role === 'viking') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-6, -torsoH * 0.36, 12, 14);
  }

  drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, beard });

  // Front Arm + Weapon
  const lsY = -torsoH * 0.72;
  const hx = dir * 22 + Math.cos(armAng) * 14 * dir;
  const hy = lsY + 14 + Math.sin(armAng) * 18;
  ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
  ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.24, lsY); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, TAU); ctx.fill();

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
  } else if (weapon === 'bucket') {
    ctx.save(); ctx.translate(hx, hy);
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    rRect(ctx, -12, -4, 24, 22, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(-9, -2, 18, 6);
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

function drawSplash(ctx, x, y, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.fillStyle = '#bae6fd';
  ctx.strokeStyle = '#eff6ff';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.28;
    const d = 28 + 115 * k;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.25, 10 * (1 - k) + 4, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(x, y, 42 + 65 * k, 12 + 8 * k, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawCoin(ctx, x, y, r = 15) {
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.32, 0, TAU); ctx.fill();
}

// =========================================================================
// SCENE 1: greek_fire_naval_battle
// =========================================================================
function render_greek_fire_naval_battle(ctx, t, p) {
  const lt = clamp(t, 0, 5);
  const splashes = [1.6, 2.65, 3.55];

  // Camera micro-shake on each water splash explosion
  let shake = 0;
  for (const s of splashes) {
    if (lt >= s && lt < s + 0.45) shake = Math.max(shake, Math.exp(-(lt - s) * 8) * 18);
  }

  ctx.save();
  ctx.translate(Math.sin(lt * 95) * shake, Math.cos(lt * 83) * shake);

  // Night indigo sky + dynamic radial fire glow
  const fireK = clamp((lt - 0.5) / 3.5);
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#070b1d');
  sky.addColorStop(0.65, '#1e1b4b');
  sky.addColorStop(1, '#312e81');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(1360, 580, 40, 1360, 580, 820);
  glow.addColorStop(0, `rgba(249,115,22,${(0.62 * fireK).toFixed(2)})`);
  glow.addColorStop(0.55, `rgba(220,38,38,${(0.28 * fireK).toFixed(2)})`);
  glow.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  // Stars & crescent moon
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = `rgba(255,255,255,${(0.3 + 0.55 * hash01(i * 3.1)).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(hash01(i * 7.7) * W, hash01(i * 11.3) * 430, 2.2, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(275, 148, 50, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0d122c'; ctx.beginPath(); ctx.arc(298, 134, 46, 0, TAU); ctx.fill();

  // Far-left silhouette of Constantinople domes & harbor lighthouse
  ctx.fillStyle = '#11162d';
  ctx.fillRect(0, 510, 290, 135);
  ctx.beginPath(); ctx.arc(110, 510, 72, Math.PI, 0); ctx.fill();
  ctx.fillRect(215, 430, 32, 100);
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(231, 424, 12 + Math.sin(lt * 8) * 3, 0, TAU); ctx.fill();

  // Rolling dark-blue ocean
  const sea = ctx.createLinearGradient(0, 620, 0, H);
  sea.addColorStop(0, '#0f2e63'); sea.addColorStop(1, '#061126');
  ctx.fillStyle = sea; ctx.fillRect(0, 620, W, H - 620);

  // Shimmering fire reflections on water
  if (fireK > 0.05) {
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(251,146,60,${(0.34 * fireK).toFixed(2)})`;
      const rw = 110 + 75 * Math.sin(lt * 7 + i);
      rRect(ctx, 1080 + hash01(i * 5.2) * 420, 650 + i * 32, rw, 10, 5);
      ctx.fill();
    }
  }

  // Ocean wave crests
  ctx.strokeStyle = 'rgba(125,211,252,0.45)'; ctx.lineWidth = 4;
  for (let r = 0; r < 5; r++) {
    for (let i = 0; i < 12; i++) {
      const wx = ((i * 185 + r * 65 + lt * 55 * (r % 2 ? 1 : -1)) % (W + 185)) - 90;
      const wy = 655 + r * 58;
      ctx.beginPath(); ctx.arc(wx, wy, 26, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
  }

  const rockR = Math.sin(lt * 2.1) * 0.025;
  const rockL = Math.sin(lt * 1.8 + 1) * 0.022;
  const bobR = Math.sin(lt * 2.1) * 7;
  const bobL = Math.sin(lt * 1.8 + 1) * 7;

  // Mid-ground burning Venetian galley (far right)
  ctx.save();
  ctx.translate(1690, 585 + bobR * 0.6); ctx.rotate(rockR); ctx.scale(0.62, 0.62);
  ctx.fillStyle = '#5c2d16'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-210, -55); ctx.lineTo(220, -65); ctx.quadraticCurveTo(185, 42, 130, 42); ctx.lineTo(-140, 42); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#451a03'; ctx.fillRect(-10, -320, 20, 265);
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(-125, -300, 240, 185); ctx.strokeRect(-125, -300, 240, 185);
  ctx.fillStyle = '#dc2626'; ctx.fillRect(-18, -292, 32, 168); ctx.fillRect(-110, -225, 210, 32);
  ctx.restore();
  drawFlame(ctx, 1665, 535 + bobR * 0.6, 0.62 * clamp((lt - 2.3) / 1.2), lt, 9);

  // Foreground Venetian Flagship Galley (right)
  const gx = 1320, gy = 685 + bobR;
  ctx.save();
  ctx.translate(gx, gy); ctx.rotate(rockR);
  // Oars
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7;
  for (let o = 0; o < 6; o++) {
    const ox = -170 + o * 64;
    const sw = Math.sin(lt * 6 + o * 0.5) * 14;
    ctx.beginPath(); ctx.moveTo(ox, 16); ctx.lineTo(ox + 22 + sw, 78); ctx.stroke();
  }
  // Tall mast + crow's nest + charring red-cross white sail
  ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillRect(-12, -430, 24, 370); ctx.strokeRect(-12, -430, 24, 370);
  rRect(ctx, -38, -445, 76, 30, 8); ctx.fill(); ctx.stroke();

  const sailBurn = clamp((lt - 1.9) / 1.8);
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-165, -395); ctx.lineTo(165, -395);
  ctx.lineTo(165 - sailBurn * 68, -145); ctx.lineTo(-165 + sailBurn * 34, -145);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-20, -386, 40, 224);
  ctx.fillRect(-142, -296, 284, 38);
  if (sailBurn > 0.05) {
    ctx.fillStyle = `rgba(17,24,39,${(0.75 * sailBurn).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(45, -172, 130 * sailBurn, 62 * sailBurn, 0, 0, TAU); ctx.fill();
  }

  // Planked timber hull
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-275, -62); ctx.lineTo(295, -72); ctx.quadraticCurveTo(255, 48, 180, 48);
  ctx.lineTo(-200, 48); ctx.quadraticCurveTo(-250, 32, -275, -62); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-235, -24); ctx.lineTo(255, -30); ctx.moveTo(-215, 12); ctx.lineTo(225, 8); ctx.stroke();
  ctx.restore();

  // Two big panicking Venetian sailors throwing water buckets
  const throwProg = (s) => clamp((lt - (s - 0.38)) / 0.38, 0, 1);
  const throwing1 = Math.max(...splashes.map(s => (lt > s - 0.42 && lt < s + 0.12) ? throwProg(s) : 0));
  const throwing2 = (lt > 2.25 && lt < 2.8) ? throwProg(2.65) : 0;
  drawChar(ctx, { x: gx + 150, y: gy - 58, scale: 1.55, dir: -1, role: 'venetian', weapon: 'bucket', face: lt > 1.2 ? 'terrified' : 'angry', sweat: lt > 1.2, pose: throwing1 > 0 ? 'throw' : 'hop', phase: throwing1 || lt * 2.5, shadow: false });
  drawChar(ctx, { x: gx + 235, y: gy - 64, scale: 1.45, dir: -1, role: 'venetian', weapon: 'bucket', face: lt > 2.0 ? 'terrified' : 'angry', sweat: lt > 2.0, pose: throwing2 > 0 ? 'throw' : 'hop', phase: throwing2 || lt * 2.5 + 0.5, shadow: false });

  // Growing fire on Venetian deck (doubles on each water splash!)
  let fireSize = clamp((lt - 0.95) / 0.55) * 0.78;
  for (const s of splashes) {
    if (lt > s) fireSize += 0.48 * (1 + 0.55 * Math.exp(-(lt - s) * 4));
  }
  // Billowing dark smoke behind fire
  if (fireSize > 0.4) {
    for (let sm = 0; sm < 6; sm++) {
      const ph = (lt * 0.5 + hash01(sm * 4.7)) % 1;
      ctx.fillStyle = `rgba(24,24,27,${(0.45 * (1 - ph)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(gx - 90 + Math.sin(ph * 4 + sm) * 45, gy - 160 - ph * 280, 38 + ph * 65, 0, TAU); ctx.fill();
    }
  }
  drawFlame(ctx, gx - 175, gy - 52, fireSize * 0.9, lt, 1);
  drawFlame(ctx, gx - 42, gy - 62, fireSize * 1.05, lt, 2);
  drawFlame(ctx, gx - 108, gy - 44, fireSize * 0.78, lt, 3);

  // Blue water bucket arcs + golden flare burst + WHOOSH!
  for (const s of splashes) {
    const k = (lt - (s - 0.36)) / 0.36;
    if (k > 0 && k < 1) {
      const wx = lerp(gx + 135, gx - 75, k);
      const wy = gy - 155 - Math.sin(k * Math.PI) * 155;
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      for (let d = 0; d < 7; d++) {
        ctx.fillStyle = d % 2 ? '#7dd3fc' : '#0284c7';
        ctx.beginPath(); ctx.arc(wx + d * 18, wy + d * 7 + Math.sin(d * 2) * 8, 20 - d * 1.6, 0, TAU); ctx.fill(); ctx.stroke();
      }
    }
    const b = lt - s;
    if (b > 0 && b < 0.75) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - b / 0.75);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const r = (i % 2 ? 75 : 165) * (0.65 + b);
        const a = (i / 16) * TAU;
        const px = gx - 95 + Math.cos(a) * r, py = gy - 210 + Math.sin(a) * r * 0.75;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
      drawBurst(ctx, gx - 310, gy - 320, (p && p.splash_text) || 'WHOOSH!', popEase(b / 0.24) * 0.85, '#f97316', '#ffffff');
    }
  }

  // Left Foreground: Byzantine Dromon Warship
  const dx = 455, dy = 705 + bobL;
  ctx.save();
  ctx.translate(dx, dy); ctx.rotate(rockL);
  // Animated bank of oars
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7;
  for (let o = 0; o < 7; o++) {
    const ox = -205 + o * 62;
    const sw = Math.sin(lt * 7 + o * 0.45) * 16;
    ctx.beginPath(); ctx.moveTo(ox, 18); ctx.lineTo(ox - 20 + sw, 82); ctx.stroke();
  }
  // Purple Imperial Sail with gold emblem
  ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillRect(-75, -430, 22, 370); ctx.strokeRect(-75, -430, 22, 370);
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath(); ctx.moveTo(-225, -405); ctx.lineTo(95, -405); ctx.lineTo(75, -165); ctx.lineTo(-205, -165); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(-65, -285, 52, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(-73, -318, 16, 66); ctx.fillRect(-98, -293, 66, 16);

  // Planked hull + golden shield row
  ctx.fillStyle = '#5c2d16'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-290, -64); ctx.lineTo(310, -74); ctx.quadraticCurveTo(270, 50, 195, 50);
  ctx.lineTo(-220, 50); ctx.quadraticCurveTo(-265, 34, -290, -64); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (let s = 0; s < 6; s++) {
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-205 + s * 68, -46, 22, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // Bronze Dragon-Head Siphon + Bellows on Bow
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, 165, -126, 98, 66, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d97706';
  ctx.save(); ctx.translate(252, -98); ctx.rotate(-0.24);
  rRect(ctx, 0, -18, 134, 36, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(105, -6, 6, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();

  // Emperor (smug) & General Theodoros (pumping) on deck
  drawChar(ctx, { x: dx - 28, y: dy - 64, scale: 1.65, dir: 1, role: 'king', cape: true, face: lt > 1.0 ? 'smug' : 'proud', phase: lt * 1.4, shadow: false });
  drawChar(ctx, { x: dx + 125, y: dy - 64, scale: 1.6, dir: 1, role: 'general', face: 'delight', pose: lt > 0.4 ? 'pump' : 'idle', phase: lt * 2.8, shadow: false });

  // Pressurized Greek Fire Stream (t >= 0.4s)
  const sx = dx + 372, sy = dy - 134, ex = gx - 115, ey = gy - 82;
  const on = clamp((lt - 0.4) / 0.55);
  if (on > 0) {
    const N = 40;
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = ['#dc2626', '#f97316', '#fef08a'][pass];
      ctx.lineWidth = [46, 28, 12][pass];
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= N * on; i++) {
        const k = i / N;
        const px = lerp(sx, ex, k);
        const py = lerp(sy, ey, k) - Math.sin(k * Math.PI) * 180 + Math.sin(k * 20 - lt * 26) * 7 * (1 - pass * 0.3);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const k = (hash01(i * 4.3) + lt * 1.35) % 1;
      if (k > on) continue;
      const px = lerp(sx, ex, k);
      const py = lerp(sy, ey, k) - Math.sin(k * Math.PI) * 180 + (hash01(i * 9.1) - 0.5) * 52;
      ctx.fillStyle = i % 2 ? '#fef08a' : '#fb923c';
      ctx.beginPath(); ctx.arc(px, py, 6 + hash01(i * 7.2) * 7, 0, TAU); ctx.fill();
    }
  }

  // Top Team Labels, Captain Bubble, Final Stamp (all above y = 940)
  drawTag(ctx, (p && p.ally_label) || 'BYZANTIUM', 455, 72, '#b91c1c', '#fef08a', 34);
  drawTag(ctx, (p && p.enemy_label) || 'VENICE', 1420, 72, '#b91c1c', '#ffffff', 34);
  drawBubble(ctx, gx + 165, gy - 320, (p && p.bubble_text) || 'STOP THROWING WATER!', popEase((lt - 2.9) / 0.3), 'down', 480);
  drawStamp(ctx, (p && p.stamp_text) || 'FLEET ON FIRE!', W / 2, 188, popEase((lt - 3.9) / 0.3), '#dc2626', '#fef08a', -0.05);

  ctx.restore();
}

// =========================================================================
// SCENE 2: chain_bottleneck_fire
// =========================================================================
function drawTopShip(ctx, x, y, len, rot, sailCol, crossCol, burnK, lt, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // Rowing oars
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  for (let i = 0; i < 5; i++) {
    const ox = -len * 0.3 + i * len * 0.15;
    const sw = Math.sin(lt * 7 + seed + i) * 5;
    ctx.beginPath();
    ctx.moveTo(ox, -len * 0.12); ctx.lineTo(ox + sw, -len * 0.25);
    ctx.moveTo(ox, len * 0.12); ctx.lineTo(ox + sw, len * 0.25);
    ctx.stroke();
  }
  // Hull
  ctx.fillStyle = burnK > 0.55 ? '#3f2a1d' : '#92400e';
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(len / 2 + 12, 0);
  ctx.quadraticCurveTo(len * 0.24, -len * 0.17, -len / 2, -len * 0.12);
  ctx.lineTo(-len / 2, len * 0.12);
  ctx.quadraticCurveTo(len * 0.24, len * 0.17, len / 2 + 12, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Sail
  ctx.fillStyle = sailCol; ctx.lineWidth = 3.5;
  ctx.fillRect(-len * 0.08, -len * 0.22, len * 0.18, len * 0.44);
  ctx.strokeRect(-len * 0.08, -len * 0.22, len * 0.18, len * 0.44);
  if (crossCol) {
    ctx.fillStyle = crossCol;
    ctx.fillRect(-len * 0.02, -len * 0.2, len * 0.05, len * 0.4);
    ctx.fillRect(-len * 0.08, -len * 0.03, len * 0.18, len * 0.06);
  }
  ctx.restore();
  if (burnK > 0.02) {
    drawFlame(ctx, x - 6, y + 6, 0.36 * burnK + 0.08, lt, seed);
    drawFlame(ctx, x + 22, y + 10, 0.24 * burnK, lt, seed + 4);
  }
}

function render_chain_bottleneck_fire(ctx, t, p) {
  const lt = clamp(t, 0, 5);
  const chainX = 1265, chainTop = 330, chainBot = 740;
  const fireShake = lt > 2.0 ? Math.sin(lt * 65) * 4 * clamp((lt - 2.0) / 1.0) : 0;

  ctx.save();
  ctx.translate(fireShake, fireShake * 0.5);

  // Deep blue strait water
  const wg = ctx.createLinearGradient(0, 0, W, 0);
  wg.addColorStop(0, '#1d4ed8'); wg.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);

  // Animated wavelets
  ctx.strokeStyle = 'rgba(191,219,254,0.28)'; ctx.lineWidth = 3.5;
  for (let i = 0; i < 42; i++) {
    const wx = (hash01(i * 4.1) * W + lt * 35) % W;
    const wy = hash01(i * 9.3) * H;
    ctx.beginPath(); ctx.arc(wx, wy, 18, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }

  // Fire glow over jammed area
  if (lt > 1.9) {
    const fg = ctx.createRadialGradient(920, 540, 60, 920, 540, 480);
    fg.addColorStop(0, `rgba(249,115,22,${(0.45 * clamp((lt - 1.9) / 1.5)).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(249,115,22,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  }

  // Coastlines (warm parchment beaches + olive green hills)
  const shoreY = (x) => x < chainX ? 55 + 275 * Math.pow(x / chainX, 1.55) : chainTop - 10;
  const shoreB = (x) => x < chainX ? 1015 - 275 * Math.pow(x / chainX, 1.55) : chainBot + 10;

  for (const top of [true, false]) {
    ctx.fillStyle = '#e7c98b';
    ctx.beginPath(); ctx.moveTo(0, top ? 0 : H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, top ? shoreY(x) + 18 : shoreB(x) - 18);
    ctx.lineTo(W, top ? 0 : H); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#65a30d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, top ? 0 : H);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, top ? shoreY(x) : shoreB(x));
    ctx.lineTo(W, top ? 0 : H); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Tiny trees & hills on shores
  for (let i = 0; i < 14; i++) {
    const tx = 140 + i * 115;
    const ty = i % 2 === 0 ? shoreY(tx) - 48 : shoreB(tx) + 48;
    if (tx > 1420 || ty < 25 || ty > 920) continue;
    ctx.fillStyle = '#3f6212'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(tx, ty, 20, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // Constantinople Walled City & Purple-Domed Basilica on Right Bank
  ctx.fillStyle = '#d6d3d1'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const bx = 1525 + (i % 3) * 125;
    const by = (i < 3 ? 65 : 795) + (i % 2) * 34;
    rRect(ctx, bx, by, 96, 82, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = i === 1 ? '#facc15' : '#dc2626';
    ctx.beginPath(); ctx.arc(bx + 48, by + 41, 26, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6d3d1';
  }

  // 4 Safe Byzantine Purple-Sail Dromons inside Harbor firing Greek Fire arcs
  const byz = [[1455, 445], [1485, 535], [1455, 625], [1665, 535]];
  byz.forEach(([x, y], i) => {
    drawTopShip(ctx, x, y, 152, Math.PI, '#dc2626', '#facc15', 0, lt, i * 9);
    if (lt >= 1.85 && i < 3) {
      const fp = smooth(1.85 + i * 0.12, 2.35 + i * 0.12, lt);
      const ex = lerp(x - 76, 1080 - i * 45, fp);
      const ey = lerp(y, 440 + i * 95, fp);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 76, y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x - 76, y); ctx.lineTo(ex, ey); ctx.stroke();
    }
  });

  // ~22 Venetian Galleys jamming chaotically against the chain
  const ships = [];
  for (let c = 0; c < 6; c++) {
    const fx = chainX - 96 - c * 116;
    const top = shoreY(fx) + 56;
    const bot = shoreB(fx) - 56;
    const n = Math.max(2, Math.floor((bot - top) / 96) + 1);
    for (let r = 0; r < n; r++) {
      ships.push({ fx, fy: top + (bot - top) * (n === 1 ? 0.5 : r / (n - 1)), c, s: c * 7 + r });
    }
  }

  const jam = clamp((lt - 1.5) / 0.6);
  for (const s of ships) {
    const lag = s.c * 0.08 + hash01(s.s * 3.3) * 0.1;
    const m = smooth(0, 2.0, lt - lag);
    const x = s.fx - 540 * (1 - m) + Math.sin(lt * 15 + s.s) * 7 * jam;
    const y = s.fy + (hash01(s.s * 5.7) - 0.5) * 28 * (1 - m) + Math.cos(lt * 13 + s.s) * 5 * jam;
    const rot = (hash01(s.s * 7.1) - 0.5) * 0.55 * jam;
    const burnK = clamp((lt - 1.9 - s.c * 0.3 - hash01(s.s * 2.9) * 0.25) / 0.75);
    s.x = x; s.y = y; s.b = burnK;
    drawTopShip(ctx, x, y, 128, rot, '#f8fafc', '#dc2626', burnK, lt, s.s);
  }

  // Billowing dark smoke over burning traffic jam
  for (const s of ships) {
    if (s.b > 0.25) {
      for (let k = 0; k < 2; k++) {
        const ph = (lt * 0.55 + hash01(s.s * 3.1 + k * 7)) % 1;
        ctx.fillStyle = `rgba(30,27,26,${(0.45 * (1 - ph) * s.b).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s.x - ph * 145, s.y - 24 - ph * 65, 22 + ph * 42, 0, TAU); ctx.fill();
      }
    }
  }

  // Heavy Multi-Link Iron Chain + Fortified Winch Towers
  const sag = 20 + 16 * jam;
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    const ly = lerp(chainTop, chainBot, k);
    const lx = chainX - Math.sin(k * Math.PI) * sag;
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.ellipse(lx, ly, i % 2 ? 8 : 13, i % 2 ? 13 : 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // North & South Chain Towers with rotating winch gears
  for (const ty of [chainTop - 28, chainBot + 28]) {
    ctx.save(); ctx.translate(chainX, ty);
    ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.rotate(lt * 2.2);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7;
    for (let g = 0; g < 4; g++) {
      const a = (g / 4) * Math.PI;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * -28, Math.sin(a) * -28); ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); ctx.stroke();
    }
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  drawTag(ctx, (p && p.chain_label) || 'IRON CHAIN', chainX + 135, chainTop + 34, '#334155', '#fef08a', 28);

  // Dynamic counting Jam Badge at top-left
  if (lt > 1.6) {
    const rawJam = (p && p.jam_text) || '200 SHIPS STUCK';
    const txt = rawJam.replace(/\d+/, m => String(Math.min(+m, Math.round(+m * smooth(1.6, 2.7, lt)))));
    const sc = popEase((lt - 1.6) / 0.32);
    ctx.save(); ctx.translate(425, 118); ctx.scale(sc, sc);
    drawTag(ctx, txt, 0, 0, '#dc2626', '#ffffff', 40);
    ctx.restore();
  }

  // Final Stamp strictly at y = 850 (well above y = 950 subtitle zone!)
  if (lt > 3.2) {
    drawStamp(ctx, (p && p.stamp_text) || 'TRAFFIC JAM ON FIRE!', 780, 850, popEase((lt - 3.2) / 0.3), '#facc15', INK, -0.04);
  }

  ctx.restore();
}

// =========================================================================
// SCENE 3: pier_shield_wall
// =========================================================================
function render_pier_shield_wall(ctx, t, p) {
  const lt = clamp(t, 0, 5);
  const phase = (p && p.phase) || 'hold';
  const deckY = 855; // Keeps all characters & splashes strictly above y = 950!

  const hitPulse = phase === 'hold' ? Math.max(0, Math.sin(lt * 5.8)) : 0;
  const microShake = phase === 'hold' ? hitPulse * 6 : (phase === 'rout' && lt > 0.4 ? Math.sin(lt * 45) * 4 : 0);

  ctx.save();
  ctx.translate(Math.sin(lt * 80) * microShake, Math.cos(lt * 70) * microShake * 0.6);

  // Fiery night harbor sky
  const sg = ctx.createLinearGradient(0, 0, 0, 620);
  sg.addColorStop(0, '#140718');
  sg.addColorStop(0.65, '#7c2d12');
  sg.addColorStop(1, '#ea580c');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 620);

  // Silhouettes of blazing Venetian galleys on the horizon
  [[240, 555], [700, 568], [1180, 548], [1640, 562]].forEach(([bx, by], i) => {
    ctx.fillStyle = '#181414';
    ctx.beginPath(); ctx.moveTo(bx - 145, by); ctx.lineTo(bx + 145, by); ctx.lineTo(bx + 105, by + 38); ctx.lineTo(bx - 105, by + 38); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 4, by - 140, 8, 140);
    drawFlame(ctx, bx - 48, by + 4, 0.72, lt, i * 3);
    drawFlame(ctx, bx + 42, by + 4, 0.56, lt, i * 5 + 1);
  });

  // Shimmering ember-reflected ocean
  const sea = ctx.createLinearGradient(0, 595, 0, H);
  sea.addColorStop(0, '#0f172a'); sea.addColorStop(1, '#050914');
  ctx.fillStyle = sea; ctx.fillRect(0, 595, W, H - 595);
  ctx.strokeStyle = 'rgba(251,146,60,0.4)'; ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const wx = (hash01(i * 4.7) * W + lt * 45) % W;
    const wy = 620 + hash01(i * 9.1) * 300;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 64, wy); ctx.stroke();
  }

  // Timber Harbor Pier (pilings, deck planks, iron rings, barrels)
  ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let px = 55; px < W; px += 180) {
    ctx.fillRect(px, deckY + 26, 30, H - deckY); ctx.strokeRect(px, deckY + 26, 30, H - deckY);
    // Iron mooring ring
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + 15, deckY + 52, 11, 0, TAU); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
  }
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, deckY, W, 34); ctx.strokeRect(-5, deckY, W + 10, 34);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 68) { ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x, deckY + 34); ctx.stroke(); }

  // Cargo barrel prop on far left
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rRect(ctx, 42, deckY - 76, 62, 76, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.fillRect(42, deckY - 56, 62, 10); ctx.fillRect(42, deckY - 22, 62, 10);

  // Shield Wall X position by phase
  let wallX = 640;
  if (phase === 'push') wallX = lerp(550, 990, smooth(0.7, 3.4, lt));
  if (phase === 'rout') wallX = 510;

  // Dense column of Red-Cross Crusaders (right)
  const N = 10;
  for (let i = N - 1; i >= 0; i--) {
    const row = i % 2;
    const col = Math.floor(i / 2);
    let cx = wallX + 205 + col * 195 + row * 78;
    let cy = deckY + 4 - row * 28;
    let dir = -1, face = 'rage', pose = 'fight', sc = 2.0 - row * 0.14;

    if (phase === 'hold') {
      cx -= hitPulse * (col === 0 ? 28 : 10);
      face = col === 0 ? 'terrified' : 'rage';
    } else if (phase === 'push' && col <= 2) {
      const fk = clamp((lt - 1.35 - col * 0.55 - row * 0.18) / 0.65);
      if (fk > 0) {
        cx += 155 * fk;
        cy += fk * fk * 185;
        face = 'terrified'; pose = 'hop';
      }
      if (fk >= 1) {
        drawSplash(ctx, cx, 922, clamp((lt - 2.0 - col * 0.55 - row * 0.18) / 0.6));
        continue;
      }
    } else if (phase === 'rout') {
      dir = 1; pose = 'run'; face = 'terrified';
      const go = clamp((lt - 0.45 - hash01(i * 3.7) * 0.35) / 2.3);
      cx += go * 920;
      if (cx > 1470) {
        const jk = clamp((cx - 1470) / 220);
        cy += jk * jk * 180;
        if (jk >= 1) continue;
      }
    }

    ctx.save();
    if (cy > deckY + 25) ctx.globalAlpha = clamp(1 - (cy - deckY - 25) / 140);
    drawChar(ctx, {
      x: cx, y: cy, scale: sc, dir,
      role: 'crusader', weapon: phase === 'rout' ? 'none' : 'sword',
      face, sweat: face === 'terrified', pose, phase: lt * 2.6 + i * 0.3
    });
    ctx.restore();
  }

  // Water splashes & towering Greek Fire wall on right in 'rout' phase
  if (phase === 'rout') {
    for (let i = 0; i < 5; i++) drawSplash(ctx, 1545 + i * 62, 925, (lt * 0.95 + i * 0.22) % 1);
    for (let i = 0; i < 6; i++) drawFlame(ctx, 1650 + i * 54, deckY + 8, 1.9 + 0.25 * Math.sin(i), lt, i * 7);
  }

  // 3-Rank Byzantine Shield Wall (left)
  for (let r = 2; r >= 0; r--) {
    for (let k = 0; k < 2; k++) {
      const bx = wallX - r * 145 - k * 56 - (phase === 'hold' ? hitPulse * 8 : 0);
      const by = deckY + 4 - k * 28;
      drawChar(ctx, {
        x: bx, y: by, scale: 2.05 - k * 0.14, dir: 1,
        role: 'byzantine', weapon: 'spear', shield: true, cape: r === 0,
        face: 'angry', pose: phase === 'push' ? 'hop' : 'idle', phase: lt * 2 + r * 0.4
      });
    }
  }

  // Horned Viking Varangians charging in from the left in 'rout' phase!
  if (phase === 'rout') {
    for (let i = 0; i < 4; i++) {
      const vx = lerp(-260 + i * 195, 680 + i * 195, smooth(0.15 + i * 0.12, 1.85 + i * 0.12, lt));
      const vy = deckY + 4 - (i % 2) * 28;
      drawChar(ctx, {
        x: vx, y: vy, scale: 2.15, dir: 1,
        role: 'viking', weapon: 'axe', cape: i === 3,
        beard: i % 2 ? '#fbbf24' : '#ea580c',
        face: 'rage', pose: 'run', phase: lt * 3.2 + i * 0.4
      });
    }
  }

  // Team Tags
  const allyLabel = (p && p.ally_label) || '3,000 SHAREHOLDERS';
  const enemyLabel = (p && p.enemy_label) || '20,000 CRUSADERS';
  drawTag(ctx, allyLabel, Math.max(270, wallX - 140), 430, '#b91c1c', '#fef08a', 30);
  if (phase !== 'rout') drawTag(ctx, enemyLabel, Math.min(1630, wallX + 620), 430, '#dc2626', '#ffffff', 30);

  // Rhythmic Clash Starbursts (BONK! / SHOVE! / CHARGE!)
  const clashWord = (p && p.clash_text) || (phase === 'hold' ? 'BONK!' : phase === 'push' ? 'SHOVE!' : 'CHARGE!');
  if (phase === 'hold') {
    const k = (lt * 5.8 / Math.PI) % 2;
    if (lt > 0.45 && k < 0.65) drawBurst(ctx, wallX + 120, 610, clashWord, popEase(k / 0.24) * 0.82, '#fde047', '#dc2626');
  } else if (lt > 0.55 && lt < 2.55) {
    drawBurst(ctx, phase === 'rout' ? 760 : wallX + 125, 610, clashWord, popEase((lt - 0.55) / 0.28) * 0.88, '#facc15', '#991b1b');
  }

  // Optional Speech Bubble if p.cry is non-empty
  if (p && p.cry && lt > 1.1) {
    drawBubble(ctx, phase === 'rout' ? 1180 : Math.max(380, wallX - 150), 315, p.cry, popEase((lt - 1.1) / 0.28), 'down', 660);
  }

  // Final Stamp at y = 175
  const stampText = (p && p.stamp_text) || (phase === 'hold' ? 'NOT ON OUR PIER!' : phase === 'push' ? 'PUSHED INTO THE BAY!' : 'ENEMY ROUTED!');
  if (lt > 3.2) {
    drawStamp(ctx, stampText, W / 2, 175, popEase((lt - 3.2) / 0.3), '#facc15', INK, -0.04);
  }

  ctx.restore();
}

// =========================================================================
// SCENE 4: viking_bonus_payout
// =========================================================================
function render_viking_bonus_payout(ctx, t, p) {
  const lt = clamp(t, 0, 4.5);
  const floorY = 875; // Cleanly above y = 950 subtitle zone!

  // Grand Warm Torchlit Byzantine Treasury Hall
  const bg = ctx.createLinearGradient(0, 0, 0, floorY);
  bg.addColorStop(0, '#2a1106'); bg.addColorStop(1, '#6b2f0e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, floorY);

  // Arched stone bays & marble columns
  for (let i = 0; i < 6; i++) {
    const ax = 160 + i * 320;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rRect(ctx, ax - 105, 130, 210, 745, 105); ctx.fill();
    ctx.fillStyle = '#854d27'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(ax - 160, 0, 56, floorY); ctx.strokeRect(ax - 160, 0, 56, floorY);
  }

  // Flickering wall torches
  [320, 960, 1600].forEach((tx, idx) => {
    const fl = Math.sin(lt * 16 + idx * 2) * 8;
    const rg = ctx.createRadialGradient(tx, 300, 18, tx, 300, 210 + fl);
    rg.addColorStop(0, 'rgba(251,146,60,0.45)'); rg.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(tx, 300, 220, 0, TAU); ctx.fill();
    ctx.fillStyle = '#44403c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    rRect(ctx, tx - 10, 315, 20, 90, 5); ctx.fill(); ctx.stroke();
    drawFlame(ctx, tx, 318, 0.34, lt, idx * 4);
  });

  // Draped Purple Imperial Banner on left wall
  ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(115, 68); ctx.lineTo(295, 68); ctx.lineTo(295, 340); ctx.lineTo(205, 295); ctx.lineTo(115, 340); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(197, 108, 16, 145); ctx.fillRect(156, 155, 98, 16);

  // Polished stone floor
  ctx.fillStyle = '#57361f'; ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();

  // Huge Overflowing Iron-Banded Wooden Treasure Chest
  const cx = 475, cy = floorY + 6;
  ctx.save(); ctx.translate(cx, cy - 145); ctx.rotate(-0.24);
  ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, -148, -142, 296, 142, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(-148, -82, 296, 16);
  ctx.restore();
  // Gold pile + bars
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(cx, cy - 145, 146, 52, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) drawCoin(ctx, cx - 115 + (i % 6) * 46, cy - 160 - Math.floor(i / 6) * 20, 16);
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, cx - 148, cy - 145, 296, 145, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.fillRect(cx - 148, cy - 86, 296, 16);
  ctx.fillStyle = '#facc15'; rRect(ctx, cx - 22, cy - 108, 44, 52, 6); ctx.fill(); ctx.stroke();

  // Big Expressive Emperor swinging golden shovel!
  drawChar(ctx, {
    x: 215, y: floorY, scale: 2.35, dir: 1,
    role: 'king', cape: true, weapon: 'shovel',
    face: 'troll', pose: 'shovel', phase: lt * 2.2
  });

  // Queue of 5 Big Horned Viking Varangians (Olaf in front)
  const vikings = [
    { x: 830, name: 'OLAF', beard: '#ea580c', tunic: '#1d4ed8', sc: 2.35 },
    { x: 1085, name: '', beard: '#fbbf24', tunic: '#0f766e', sc: 2.15 },
    { x: 1315, name: '', beard: '#92400e', tunic: '#991b1b', sc: 2.15 },
    { x: 1540, name: '', beard: '#ea580c', tunic: '#475569', sc: 2.15 },
    { x: 1760, name: '', beard: '#fbbf24', tunic: '#1e3a8a', sc: 2.15 }
  ];

  vikings.forEach((v, i) => {
    const t0 = 0.45 + i * 0.52;
    const got = clamp((lt - t0 - 0.45) / 0.25);

    // Sparkling coin arc flying from chest to Viking
    for (let k = 0; k < 6; k++) {
      const q = (lt - t0 - k * 0.065) / 0.48;
      if (q > 0 && q < 1) {
        const px = lerp(cx, v.x, q);
        const py = cy - 190 - Math.sin(q * Math.PI) * (255 + i * 24) + q * 35;
        drawCoin(ctx, px, py, 14);
      }
    }

    drawChar(ctx, {
      x: v.x, y: floorY, scale: v.sc, dir: -1,
      role: 'viking', tunicCol: v.tunic, beard: v.beard,
      face: got > 0 ? 'money' : 'proud',
      pose: got > 0 ? 'cheer' : 'idle',
      phase: lt * 2.6 + i * 0.35
    });

    // Gold coins piled on helmet rim + bright green +5% tag
    if (got > 0) {
      for (let k = 0; k < 4; k++) {
        drawCoin(ctx, v.x - 24 + k * 16, floorY - v.sc * 116 - (k % 2) * 10, 12);
      }
      drawTag(ctx, (p && p.bonus_text) || '+5%', v.x, floorY - v.sc * 148 - 22 * smooth(0, 1, got), '#16a34a', '#fef08a', 30);
    }

    // OLAF badge cleanly at y = 918 (above y = 950!)
    if (v.name && lt > 0.3) {
      drawTag(ctx, v.name, v.x, 918, '#1e293b', '#fef08a', 24);
    }
  });

  // Speech bubble over Olaf at t = 1.2s
  if (lt > 1.2) {
    drawBubble(ctx, 845, 395, (p && p.bubble_text) || 'PAID ON TIME?!', popEase((lt - 1.2) / 0.28), 'down', 420);
  }

  // Top HUD Golden-Bordered Progress Bar (0% -> 100%)
  const barProg = smooth(0.45, 3.1, lt);
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
  rRect(ctx, 540, 44, 840, 72, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b'; rRect(ctx, 554, 56, 812, 48, 14); ctx.fill();
  ctx.fillStyle = '#16a34a'; rRect(ctx, 554, 56, Math.max(24, 812 * barProg), 48, 14); ctx.fill();
  ctx.font = `900 32px ${FONT}`; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = INK;
  const barTxt = `${(p && p.bar_label) || 'BONUS PAID'}: ${Math.round(barProg * 100)}%`;
  ctx.strokeText(barTxt, W / 2, 81); ctx.fillText(barTxt, W / 2, 81);

  // Finale at t = 3.2s: Gold Confetti Burst + Stamp
  if (lt > 3.2) {
    const dt = lt - 3.2;
    const cols = ['#facc15', '#fef08a', '#22c55e', '#f97316', '#38bdf8'];
    for (let i = 0; i < 42; i++) {
      const ang = hash01(i * 4.7) * TAU;
      const spd = 210 + hash01(i * 9.3) * 420;
      const px = 1260 + Math.cos(ang) * spd * dt;
      const py = 255 + Math.sin(ang) * spd * dt + 260 * dt * dt;
      if (py < 935) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(px, py, 14, 10);
      }
    }
    drawStamp(ctx, (p && p.stamp_text) || 'BONUS PAID IN FULL!', 1260, 255, popEase(dt / 0.3), '#facc15', INK, -0.05);
  }
}

export default {
  name: 'Harbor fire & Viking payout (redrawn)',
  scenes: [
    {
      id: 'greek_fire_naval_battle',
      name_vi: 'Hải Chiến Lửa Hy Lạp',
      dur: 5,
      doc: 'sea battle at night: a Byzantine dromon sprays Greek Fire from a bronze siphon onto Venetian galleys; their sailors throw buckets of seawater and the fire flares up bigger with every splash',
      params: { ally_label: 'BYZANTIUM', enemy_label: 'VENICE', bubble_text: 'STOP THROWING WATER!', splash_text: 'WHOOSH!', stamp_text: 'FLEET ON FIRE!' },
      render: render_greek_fire_naval_battle,
    },
    {
      id: 'chain_bottleneck_fire',
      name_vi: 'Bẫy Xích Thắt Cổ Chai Rực Lửa',
      dur: 5,
      doc: 'top-down map of a narrow strait: an iron chain blocks the harbor mouth, the enemy fleet jams against it ship by ship, then the whole jam catches fire and smokes',
      params: { chain_label: 'IRON CHAIN', jam_text: '200 SHIPS STUCK', stamp_text: 'TRAFFIC JAM ON FIRE!' },
      render: render_chain_bottleneck_fire,
    },
    {
      id: 'pier_shield_wall',
      name_vi: 'Tường Khiên Giữ Bến Cảng',
      dur: 5,
      doc: 'side view on a wooden harbor pier (empty clash_text/stamp_text = phase defaults BONK!/SHOVE!/CHARGE! and NOT ON OUR PIER!/PUSHED INTO THE BAY!/ENEMY ROUTED!) at night with burning ships behind: phase "hold" = the shield wall blocks a jammed enemy column (BONK), "push" = the wall advances and shoves the front ranks into the sea, "rout" = Viking axemen charge in and the enemy runs into a wall of fire and jumps into the bay',
      params: { phase: 'hold', ally_label: '3,000 SHAREHOLDERS', enemy_label: '20,000 CRUSADERS', clash_text: '', cry: '', stamp_text: '' },
      render: render_pier_shield_wall,
    },
    {
      id: 'viking_bonus_payout',
      name_vi: 'Trả Thưởng Cho Lính Viking',
      dur: 4.5,
      doc: 'the ruler shovels gold from an overflowing chest into a line of Viking mercenaries one by one; each one jumps for joy with a +5% tag while a BONUS PAID bar fills to 100%',
      params: { bonus_text: '+5%', bubble_text: 'PAID ON TIME?!', bar_label: 'BONUS PAID', stamp_text: 'BONUS PAID IN FULL!' },
      render: render_viking_bonus_payout,
    },
  ],
};
