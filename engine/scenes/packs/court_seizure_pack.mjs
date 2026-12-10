// engine/scenes/packs/court_seizure_pack.mjs — noble_grain_seizure (drawn by Claude on Gemini's harbor_battle_pack puppet engine, copied below unchanged)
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

// =========================================================================
// SCENE PROPS
// =========================================================================
function drawSack(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#e7d3a1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -22); ctx.quadraticCurveTo(-40, 8, -32, 30); ctx.quadraticCurveTo(0, 40, 32, 30);
  ctx.quadraticCurveTo(40, 8, 26, -22); ctx.quadraticCurveTo(0, -14, -26, -22); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(146,104,52,0.25)';
  ctx.beginPath(); ctx.ellipse(14, 12, 12, 18, 0, 0, TAU); ctx.fill();
  // tied neck
  ctx.fillStyle = '#d6bd84';
  ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-20, -36); ctx.lineTo(20, -36); ctx.lineTo(14, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-15, -22); ctx.lineTo(15, -22); ctx.stroke();
  // wheat stamp
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -2); ctx.stroke();
  ctx.fillStyle = '#d97706';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.ellipse(-5, 14 - k * 7, 3.5, 6, -0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 14 - k * 7, 3.5, 6, 0.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawTorch(ctx, x, y, t, seed) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y - 40, 10, x, y - 40, 190);
  g.addColorStop(0, 'rgba(253,186,116,0.42)'); g.addColorStop(1, 'rgba(253,186,116,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 40, 190, 0, TAU); ctx.fill();
  ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rRect(ctx, x - 10, y - 8, 20, 70, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#78350f'; rRect(ctx, x - 18, y - 16, 36, 16, 5); ctx.fill(); ctx.stroke();
  drawFlame(ctx, x, y - 14, 0.42, t, seed);
  ctx.restore();
}

// fat noble: round belly in a rich robe, tiny legs, velvet cap with a feather
function drawNoble(ctx, { x, y, scale = 1, dir = 1, robe = '#15803d', face = 'rage', phase = 0, rot = 0, armsUp = false, sweat = false }) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  const cyc = phase * TAU, bob = -Math.abs(Math.sin(cyc)) * 6;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(15,10,14,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 8, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 16, -30 + bob); ctx.lineTo(s * 18 + Math.sin(cyc) * 6 * s, 0); ctx.lineTo(s * 18 + Math.sin(cyc) * 6 * s + dir * 12, 0); ctx.stroke(); }
  // belly
  const bg = ctx.createLinearGradient(-50, 0, 50, 0);
  bg.addColorStop(0, robe); bg.addColorStop(0.6, robe); bg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = robe; ctx.strokeStyle = INK; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.ellipse(0, -78 + bob, 50, 54, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = bg; ctx.fill(); ctx.stroke();
  // gold trim + belt + jewel
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, -130 + bob); ctx.lineTo(0, -26 + bob); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rRect(ctx, -48, -70 + bob, 96, 13, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, -63 + bob, 8, 0, TAU); ctx.fill(); ctx.stroke();
  // pearl necklace
  ctx.fillStyle = '#f8fafc';
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.arc(k * 9, -122 + bob + Math.abs(k) * -2 + 6, 4.5, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
  // arms
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  for (const s of [-1, 1]) {
    const ax = s * 44, ay = -104 + bob;
    const hx = armsUp ? s * 70 : s * 66, hy = armsUp ? -170 + Math.sin(cyc * 2 + s) * 14 : -62 + Math.sin(cyc * 2 + s) * 8;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(hx, hy + 1, 3, 0, TAU); ctx.fill(); // ring
  }
  // head + cap
  drawHead(ctx, { x: 0, y: -150 + bob, R: 27, role: 'noble', face, dir, sweat });
  ctx.fillStyle = robe; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, -176 + bob, 30, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-2, -184 + bob, 20, 10, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(10, -186 + bob); ctx.quadraticCurveTo(40, -214 + bob, 46, -196 + bob); ctx.stroke();
  ctx.restore();
}

// =========================================================================
// SCENE: noble_grain_seizure
// =========================================================================
function render_noble_grain_seizure(ctx, t, p) {
  p = p || {};
  const D = 4.5, prog = clamp(t / (D - 0.4), 0, 1);
  const shake = t > 3.15 && t < 3.45 ? Math.sin(t * 90) * 5 : 0;
  ctx.save(); ctx.translate(shake, 0);

  // back wall
  const wall = ctx.createLinearGradient(0, 0, 0, 760);
  wall.addColorStop(0, '#3b2418'); wall.addColorStop(1, '#6b4426');
  ctx.fillStyle = wall; ctx.fillRect(-20, 0, W + 40, 780);
  // wallpaper diamonds
  ctx.fillStyle = 'rgba(250,204,21,0.07)';
  for (let yy = 40; yy < 720; yy += 80) for (let xx = (yy / 80 % 2) * 60; xx < W; xx += 120) {
    ctx.beginPath(); ctx.moveTo(xx, yy - 18); ctx.lineTo(xx + 14, yy); ctx.lineTo(xx, yy + 18); ctx.lineTo(xx - 14, yy); ctx.closePath(); ctx.fill();
  }
  // gold curtains + pelmet
  for (const [cx, cw] of [[0, 120], [W - 120, 120]]) {
    ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(cx, 0, cw, 740); ctx.strokeRect(cx, 0, cw, 740);
    ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx + k * cw / 4, 0); ctx.lineTo(cx + k * cw / 4, 740); ctx.stroke(); }
  }
  ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillRect(-20, 0, W + 40, 54); ctx.strokeRect(-20, 0, W + 40, 54);
  ctx.fillStyle = '#facc15';
  for (let xx = 20; xx < W; xx += 70) { ctx.beginPath(); ctx.moveTo(xx, 54); ctx.lineTo(xx + 35, 82); ctx.lineTo(xx + 70, 54); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // marble columns
  for (const cx of [610, 1310]) {
    ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillRect(cx - 42, 90, 84, 670); ctx.strokeRect(cx - 42, 90, 84, 670);
    ctx.strokeStyle = 'rgba(120,113,108,0.45)'; ctx.lineWidth = 3;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 14, 112); ctx.lineTo(cx + k * 14, 740); ctx.stroke(); }
    ctx.fillStyle = '#d6d3d1'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    rRect(ctx, cx - 60, 82, 120, 30, 6); ctx.fill(); ctx.stroke();
    rRect(ctx, cx - 60, 738, 120, 26, 6); ctx.fill(); ctx.stroke();
  }
  // gilded portrait of the noble (smug) between columns
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, 880, 150, 160, 200, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e3a2f'; ctx.fillRect(896, 166, 128, 168); ctx.strokeRect(896, 166, 128, 168);
  drawHead(ctx, { x: 960, y: 250, R: 38, role: 'noble', face: 'smug', dir: 1 });
  // torches
  drawTorch(ctx, 820, 330, t, 1.2);
  drawTorch(ctx, 1100, 330, t, 4.1);

  // marble floor
  const fl = ctx.createLinearGradient(0, 760, 0, H);
  fl.addColorStop(0, '#d6c7a8'); fl.addColorStop(1, '#a8957a');
  ctx.fillStyle = fl; ctx.fillRect(-20, 760, W + 40, H - 760);
  ctx.strokeStyle = 'rgba(42,26,31,0.22)'; ctx.lineWidth = 3;
  for (let k = -8; k < 24; k++) { ctx.beginPath(); ctx.moveTo(k * 120, 760); ctx.lineTo(k * 120 - 260, H); ctx.stroke(); }
  for (const yy of [820, 900, 990]) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-20, 760); ctx.lineTo(W + 20, 760); ctx.stroke();

  // hoard of sacks on the left, shrinking as soldiers carry them off
  const total = 15, left = Math.round(lerp(total, 4, smooth(0.2, 3.9, t)));
  const pile = [];
  for (let r = 0, n = 0; r < 5; r++) for (let c = 0; c < 5 - r; c++) pile.push([170 + c * 78 + r * 39, 860 - r * 62]);
  pile.slice(0, left).forEach(([px, py], i) => drawSack(ctx, px, py, 1.25, (hash01(i * 3.3) - 0.5) * 0.25));
  drawTag(ctx, 'HOARDED', 330, 520 + (total - left) * 9, '#92400e', '#fef08a', 26);

  // cart on the right, filling up
  const cx0 = 1700, cy0 = 860;
  const inCart = Math.round(lerp(0, 9, smooth(0.6, 4.1, t)));
  for (let i = 0; i < inCart; i++) drawSack(ctx, cx0 - 110 + (i % 5) * 52, cy0 - 92 - Math.floor(i / 5) * 46, 1.0, (hash01(i * 7.1) - 0.5) * 0.4);
  ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  rRect(ctx, cx0 - 160, cy0 - 70, 300, 70, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,26,31,0.4)'; ctx.lineWidth = 3;
  for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(cx0 - 160 + k * 60, cy0 - 70); ctx.lineTo(cx0 - 160 + k * 60, cy0); ctx.stroke(); }
  for (const wx of [cx0 - 105, cx0 + 85]) {
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(wx, cy0 + 8, 40, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(wx, cy0 + 8); ctx.rotate(t * 0.6);
    ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke(); }
    ctx.restore();
  }
  drawTag(ctx, 'IMPERIAL GRANARY', cx0 - 10, cy0 + 75, '#b91c1c', '#ffffff', 22);

  // king in the back watching, smug
  if (p.show_king !== false) {
    drawChar(ctx, { x: 1460, y: 760, scale: 1.75, dir: -1, role: 'king', cape: true, face: 'troll', phase: t * 0.6, pose: 'idle' });
  }

  // noble 3: fainted on a velvet pillow
  ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rRect(ctx, 900, 775, 200, 44, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; for (const tx of [900, 1100]) { ctx.beginPath(); ctx.arc(tx, 797, 9, 0, TAU); ctx.fill(); ctx.stroke(); }
  const faintK = smooth(1.2, 1.7, t);
  drawNoble(ctx, { x: 1000, y: 795, scale: 1.0, dir: -1, robe: '#a16207', face: faintK > 0.5 ? 'deadInside' : 'terrified', rot: lerp(0, -1.5, faintK), phase: 0 });

  // soldiers carrying sacks over their heads, looping left -> right
  const N = 4, span = 1040, speed = 250;
  const soldiers = [];
  for (let i = 0; i < N; i++) {
    const u = ((t * speed + i * span / N) % span) / span;
    const sx = 600 + u * span, sy = 905 + (i % 2) * 22;
    soldiers.push([sx, sy, u, i]);
  }
  soldiers.sort((a, b) => a[1] - b[1]);
  for (const [sx, sy, u, i] of soldiers) {
    const fade = clamp(u / 0.06, 0, 1) * clamp((1 - u) / 0.06, 0, 1);
    ctx.save(); ctx.globalAlpha = fade;
    drawChar(ctx, { x: sx, y: sy, scale: 2.0, dir: 1, role: 'byzantine', face: i % 2 ? 'proud' : 'delight', phase: t * 2.4 + i * 0.3, pose: 'hop', shadow: true });
    drawSack(ctx, sx + 6, sy - 290 + Math.sin((t * 2.4 + i * 0.3) * TAU) * 6, 1.3, Math.sin(t * 5 + i) * 0.08);
    // both hands up holding the sack
    ctx.strokeStyle = INK; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(sx - 18, sy - 200); ctx.lineTo(sx - 24, sy - 262); ctx.moveTo(sx + 26, sy - 200); ctx.lineTo(sx + 34, sy - 262); ctx.stroke();
    ctx.restore();
  }

  // noble 1: dragged on his belly, clinging to the lead soldier's ankle
  const lead = soldiers.reduce((a, b) => (b[2] > 0.25 && b[2] < 0.8 && (!a || b[2] > a[2]) ? b : a), null);
  if (lead) {
    const [lx, ly] = lead;
    drawNoble(ctx, { x: lx - 150, y: ly + 10, scale: 1.25, dir: 1, robe: '#7c2d12', face: 'terrified', phase: t * 3, rot: -1.25, armsUp: true, sweat: true });
    // dust puffs behind him
    for (let k = 0; k < 4; k++) {
      const a = (t * 3 + k * 0.25) % 1;
      ctx.fillStyle = `rgba(214,199,168,${0.7 * (1 - a)})`;
      ctx.beginPath(); ctx.arc(lx - 300 - a * 90, ly - 10 - a * 30, 16 + a * 22, 0, TAU); ctx.fill();
    }
  }

  // noble 2: by the pile, jumping in rage
  drawNoble(ctx, { x: 520, y: 930, scale: 1.55, dir: 1, robe: '#15803d', face: 'rage', phase: t * 2.2, armsUp: true });
  // food counter
  const from = +(p.counter_from ?? 14), to = +(p.counter_to ?? 30), unit = p.counter_unit ?? ' DAYS';
  const val = Math.round(lerp(from, to, smooth(0.4, 4.0, t)));
  ctx.save();
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
  rRect(ctx, 150, 110, 330, 112, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#94a3b8'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(p.counter_label || 'FOOD', 176, 140);
  ctx.fillStyle = '#4ade80'; ctx.font = `900 48px ${FONT}`;
  ctx.fillText(`${val}${unit}`, 176, 188);
  ctx.restore();

  // bubbles + stamp
  drawBubble(ctx, 520, 560 + Math.sin(t * 9) * 4, p.bubble1 || 'NOT MY WHEAT!!', popEase(clamp((t - 0.5) / 0.28, 0, 1)), 'down', 520);
  if (lead) drawBubble(ctx, clamp(lead[0] - 160, 380, 1500), 640, p.bubble2 || 'I HAVE RIGHTS!', popEase(clamp((t - 1.6) / 0.28, 0, 1)), 'down', 480);
  drawStamp(ctx, p.stamp_text || 'WHEAT SEIZED!', 1180, 190, popEase(clamp((t - 3.1) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);

  ctx.restore();
}

export default {
  name: 'Court seizure (Claude)',
  scenes: [
    { id: 'noble_grain_seizure', name_vi: 'Tịch Thu Lúa Nhà Quý Tộc', dur: 4.5,
      doc: 'Inside a noble mansion, red imperial soldiers carry hoarded wheat sacks out to the granary cart one by one while fat nobles scream, cling and faint; params bubble1, bubble2, stamp_text, counter_label, counter_from, counter_to, counter_unit, show_king.',
      params: { bubble1: 'NOT MY WHEAT!!', bubble2: 'I HAVE RIGHTS!', stamp_text: 'WHEAT SEIZED!', counter_label: 'FOOD', counter_from: 14, counter_to: 30, counter_unit: ' DAYS', show_king: true },
      render: (ctx, t, p) => render_noble_grain_seizure(ctx, t, p) },
  ],
};
