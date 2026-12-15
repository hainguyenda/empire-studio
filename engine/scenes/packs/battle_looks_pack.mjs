// engine/scenes/packs/battle_looks_pack.mjs
// #40 ambush_forest — Phục Kích Rừng Rậm
// #42 bridge_chokepoint — Tử Thủ Cầu Đá (Nút Cổ Chai)
// battle_clash — Giáp Chiến
// #46 retreat_stampede — Vỡ Trận Tháo Chạy
// Looks: ally roman | byzantine | viking | french; enemy gaul | seljuk | mongol | crusader | bulgar | russian | cossack

const W = 1920, H = 1080;
const INK = '#2a1a1f';
const FONT = '"DejaVu Sans", Arial, sans-serif';
const TAU = Math.PI * 2;
import { fallTimes, fallenCount, lastFall, topple, drawFalling, fallCounter, downLabel } from './fall_fx.mjs';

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
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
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

// =========================================================================
// SHARED LOOK TABLES (Reused across all 4 scenes & future packs)
// =========================================================================
const LOOKS = {
  // Ally looks
  roman: {
    tunic: '#dc2626', shade: '#991b1b', trim: '#facc15',
    armor: 'lorica', helmet: 'roman', beard: null,
    shield: 'scutum', weapon: 'gladius',
    bannerBg: '#b91c1c', bannerEmblem: 'eagle', tagCol: '#b91c1c',
  },
  byzantine: {
    tunic: '#dc2626', shade: '#991b1b', trim: '#facc15',
    armor: 'scale', helmet: 'byzantine', beard: null,
    shield: 'kite_gold', weapon: 'spear',
    bannerBg: '#b91c1c', bannerEmblem: 'cross_gold', tagCol: '#b91c1c',
  },
  viking: {
    tunic: '#92400e', shade: '#6b3410', trim: '#9ca3af',
    armor: 'fur', helmet: 'viking', beard: '#ea580c',
    shield: 'wood_round', weapon: 'axe',
    bannerBg: '#b45309', bannerEmblem: 'raven', tagCol: '#b45309',
  },
  // Enemy looks
  gaul: {
    tunic: '#7e22ce', shade: '#581c87', trim: '#94a3b8',
    armor: 'belt', helmet: 'gaul', beard: '#78350f',
    shield: 'gaul_round', weapon: 'axe',
    bannerBg: '#6b21a8', bannerEmblem: 'boar', tagCol: '#6b21a8',
  },
  seljuk: {
    tunic: '#15803d', shade: '#14532d', trim: '#f8fafc',
    armor: 'sash', helmet: 'seljuk', beard: '#27272a',
    shield: 'crescent_round', weapon: 'scimitar',
    bannerBg: '#047857', bannerEmblem: 'crescent', tagCol: '#047857',
  },
  mongol: {   // steppe rider: brown deel with a blue trim (same as the mongol_pack rig)
    tunic: '#8b5a2b', shade: '#5c3a1a', trim: '#2563eb',
    armor: 'lamellar', helmet: 'mongol', beard: '#1f2937',
    shield: 'leather_round', weapon: 'bow',
    bannerBg: '#c2410c', bannerEmblem: 'sun', tagCol: '#c2410c',
  },
  crusader: {
    tunic: '#f8fafc', shade: '#cbd5e1', trim: '#dc2626',
    armor: 'cross', helmet: 'crusader', beard: null,
    shield: 'kite_cross', weapon: 'sword',
    bannerBg: '#b91c1c', bannerEmblem: 'cross_red', tagCol: '#b91c1c',
  },
  // Napoleonic looks (Napoleon 1812): the player's French are RED by channel rule, Russians dark green
  french: {
    tunic: '#dc2626', shade: '#991b1b', trim: '#facc15',
    armor: 'crossbelt', helmet: 'shako', beard: null,
    shield: 'none', weapon: 'musket',
    bannerBg: '#b91c1c', bannerEmblem: 'cross_gold', tagCol: '#b91c1c',
  },
  russian: {
    tunic: '#166534', shade: '#14532d', trim: '#dc2626',
    armor: 'crossbelt', helmet: 'russian_fur', beard: null,
    shield: 'none', weapon: 'musket',
    bannerBg: '#166534', bannerEmblem: 'saltire', tagCol: '#166534',
  },
  cossack: {
    tunic: '#14532d', shade: '#052e16', trim: '#dc2626',
    armor: 'cossack', helmet: 'papakha', beard: '#3f2a1d',
    shield: 'none', weapon: 'lance',
    bannerBg: '#166534', bannerEmblem: 'saltire', tagCol: '#166534',
  },
  bulgar: {
    tunic: '#7f1d1d', shade: '#450a0a', trim: '#facc15',
    armor: 'frogs', helmet: 'bulgar', beard: '#27272a',
    shield: 'bulgar_round', weapon: 'spear',
    bannerBg: '#881337', bannerEmblem: 'horse', tagCol: '#881337',
  },
};

function getLook(name, fallback) {
  return LOOKS[name] || LOOKS[fallback];
}

// =========================================================================
// SHARED UI & FX HELPERS (Stamps, Bubbles, Bursts, Tags, Banners, Arrows, Dust)
// =========================================================================
function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.05) {
  if (pop <= 0.01 || !text) return;
  const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 48, pad: 78, min: 320, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(pop, pop);
  ctx.font = `900 48px ${FONT}`;
  const bw = Math.max(320, ctx.measureText(text).width + 78);
  ctx.fillStyle = 'rgba(10, 8, 12, 0.44)';
  rRect(ctx, -bw / 2 + 8, -36, bw, 86, 16);
  ctx.fill();
  ctx.fillStyle = bgCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  rRect(ctx, -bw / 2, -43, bw, 86, 16);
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
  const bw = ctx.measureText(text).width + 44;
  const bh = size * 1.72;
  ctx.fillStyle = 'rgba(10, 8, 12, 0.36)';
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

function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 580) {
  if (pop <= 0.01 || !text) return;
  if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 28, pad: 54, min: 220, bh: 74, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.font = `900 28px ${FONT}`;
  const bw = Math.min(maxW, Math.max(220, ctx.measureText(text).width + 54));
  const bh = 74;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  rRect(ctx, -bw / 2, -bh / 2, bw, bh, 22);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  if (tail === 'down') {
    ctx.moveTo(-15, bh / 2 - 2); ctx.lineTo(0, bh / 2 + 24); ctx.lineTo(15, bh / 2 - 2);
  } else if (tail === 'left') {
    ctx.moveTo(-bw / 2 + 2, -12); ctx.lineTo(-bw / 2 - 24, 6); ctx.lineTo(-bw / 2 + 2, 18);
  } else {
    ctx.moveTo(bw / 2 - 2, -12); ctx.lineTo(bw / 2 + 24, 6); ctx.lineTo(bw / 2 - 2, 18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  if (tail === 'down') ctx.fillRect(-13, bh / 2 - 8, 26, 10);
  else if (tail === 'left') ctx.fillRect(-bw / 2 - 2, -9, 10, 24);
  else ctx.fillRect(bw / 2 - 8, -9, 10, 24);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function drawBurst(ctx, x, y, text, pop, col = '#fde047', txtCol = '#dc2626') {
  if (pop <= 0.01 || !text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.rotate(-0.07);
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const r = i % 2 ? 84 : 152;
    const a = (i / 20) * TAU;
    const px = Math.cos(a) * r * 1.42;
    const py = Math.sin(a) * r * 0.88;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.font = `900 56px ${FONT}`;
  { const _w = ctx.measureText(text).width; if (_w > 219) ctx.font = `900 ${Math.max(28, Math.floor(56 * 219 / _w))}px ${FONT}`; }   // long word: shrink to stay inside the burst
  if (ctx.measureText(text).width > 219 * 1.02) { globalThis.EMPIRE_FIT_TEXT(ctx, text, 0, 3, 239, 140, { size: 56, color: txtCol, stroke: '#ffffff', strokeWidth: 6, pad: 4 }); ctx.restore(); return; }   // still too long: two lines
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, 0, 3);
  ctx.fillStyle = txtCol;
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

function drawDust(ctx, x, y, r, alpha = 0.5, col = 'rgba(214,196,165,') {
  if (alpha <= 0.01) return;
  ctx.fillStyle = `${col}${alpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.arc(x - r * 0.55, y + r * 0.15, r * 0.72, 0, TAU);
  ctx.arc(x + r * 0.58, y + r * 0.12, r * 0.68, 0, TAU);
  ctx.fill();
}

function drawArrow(ctx, x, y, ang, len = 76) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
  // Steel arrowhead
  ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // White fletching feathers
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 12, -9); ctx.lineTo(-len + 8, -3); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - 12, 9); ctx.lineTo(-len + 8, 3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBanner(ctx, x, y, look, t, dir = 1, scale = 1, snapped = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (snapped) ctx.rotate(0.68);
  // Pole
  ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -250); ctx.stroke();
  // Gold finial
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, -255, 11, 0, TAU); ctx.fill(); ctx.stroke();
  // Waving pennant
  const wv = snapped ? 0 : Math.sin(t * 7) * 12;
  ctx.fillStyle = look.bannerBg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -235);
  ctx.quadraticCurveTo(dir * 65, -245 + wv, dir * 130, -225 + wv * 0.6);
  ctx.lineTo(dir * 108, -182 + wv * 0.5);
  ctx.lineTo(dir * 132, -138 + wv * 0.8);
  ctx.quadraticCurveTo(dir * 65, -152 + wv, 0, -142);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Emblem
  ctx.fillStyle = look.bannerEmblem === 'cross_red' ? '#f8fafc' : '#facc15';
  const ex = dir * 56, ey = -188 + wv * 0.4;
  if (look.bannerEmblem === 'crescent') {
    ctx.beginPath(); ctx.arc(ex, ey, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = look.bannerBg; ctx.beginPath(); ctx.arc(ex + dir * 7, ey - 3, 16, 0, TAU); ctx.fill();
  } else if (look.bannerEmblem === 'saltire') {
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(ex - 20, ey - 20); ctx.lineTo(ex + 20, ey + 20); ctx.moveTo(ex + 20, ey - 20); ctx.lineTo(ex - 20, ey + 20); ctx.stroke();
  } else if (look.bannerEmblem === 'cross_gold' || look.bannerEmblem === 'cross_red') {
    ctx.fillRect(ex - 6, ey - 22, 12, 44);
    ctx.fillRect(ex - 20, ey - 6, 40, 12);
  } else {
    ctx.beginPath(); ctx.arc(ex, ey, 16, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// UNIFIED PUPPET ENGINE (Faces, Helmets, Shields, Weapons, King)
// =========================================================================
function drawFace(ctx, face, R, dir = 1, sweat = false) {
  ctx.save();
  ctx.translate(dir * R * 0.1, 0);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.06, my = R * 0.28;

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
  } else if (face === 'terrified' || face === 'scream') {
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
    ctx.ellipse(0, my + R * 0.1, R * 0.24, face === 'scream' ? R * 0.3 : R * 0.22, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
  } else if (face === 'ko') {
    ctx.lineWidth = Math.max(2.6, R * 0.09);
    [exL, exR].forEach(ex => {
      ctx.beginPath();
      ctx.moveTo(ex - R * 0.12, ey - R * 0.12); ctx.lineTo(ex + R * 0.12, ey + R * 0.12);
      ctx.moveTo(ex + R * 0.12, ey - R * 0.12); ctx.lineTo(ex - R * 0.12, ey + R * 0.12);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-R * 0.2, my + R * 0.12); ctx.quadraticCurveTo(0, my - R * 0.04, R * 0.2, my + R * 0.12);
    ctx.stroke();
  } else if (face === 'confused') {
    ctx.lineWidth = Math.max(2.6, R * 0.09);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.16, ey - R * 0.22); ctx.lineTo(exL + R * 0.14, ey - R * 0.14);
    ctx.moveTo(exR - R * 0.14, ey - R * 0.28); ctx.lineTo(exR + R * 0.16, ey - R * 0.24);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.03, R * 0.085, 0, TAU);
    ctx.arc(exR, ey + R * 0.03, R * 0.085, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-R * 0.18, my + R * 0.1); ctx.quadraticCurveTo(0, my + R * 0.02, R * 0.22, my + R * 0.14);
    ctx.stroke();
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
    ctx.moveTo(-R * 0.38, my - R * 0.04);
    ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.38, my - R * 0.06);
    ctx.quadraticCurveTo(R * 0.28, my + R * 0.32, 0, my + R * 0.3);
    ctx.quadraticCurveTo(-R * 0.28, my + R * 0.32, -R * 0.38, my - R * 0.04);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (face === 'calm') {
    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.02, R * 0.085, 0, TAU);
    ctx.arc(exR, ey + R * 0.02, R * 0.085, 0, TAU);
    ctx.fill();
    ctx.lineWidth = Math.max(2.6, R * 0.085);
    ctx.beginPath(); ctx.moveTo(-R * 0.18, my + R * 0.06); ctx.lineTo(R * 0.18, my + R * 0.06); ctx.stroke();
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
    ctx.moveTo(R * 0.62, -R * 0.45);
    ctx.quadraticCurveTo(R * 0.78, -R * 0.12, R * 0.62, -R * 0.06);
    ctx.quadraticCurveTo(R * 0.46, -R * 0.12, R * 0.62, -R * 0.45);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// Helmets sit neatly ON TOP of the head (above eyes/mouth) so faces stay 100% legible!
function drawHelmet(ctx, type, R, dir = 1) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(3.2, R * 0.095);
  ctx.lineJoin = 'round';

  if (type === 'roman') {
    // Bold red crest plume
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-dir * R * 0.88, -R * 0.66);
    ctx.quadraticCurveTo(0, -R * 1.92, dir * R * 0.94, -R * 0.96);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Steel dome + brow guard
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(0, -R * 0.34, R * 1.04, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    rRect(ctx, -R * 1.06, -R * 0.5, R * 2.12, R * 0.16, 4); ctx.fill(); ctx.stroke();
  } else if (type === 'byzantine') {
    // Steel domed helm with gold brow band & small top spike
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(0, -R * 0.34, R * 1.04, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(-R * 0.14, -R * 1.32); ctx.lineTo(0, -R * 1.66); ctx.lineTo(R * 0.14, -R * 1.32); ctx.closePath();
    ctx.fill(); ctx.stroke();
    rRect(ctx, -R * 1.06, -R * 0.52, R * 2.12, R * 0.2, 5); ctx.fill(); ctx.stroke();
  } else if (type === 'viking' || type === 'gaul') {
    // Big curved ivory horns
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.44, -R * 1.24, -R * 0.92, -R * 1.58);
    ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.44, -R * 1.24, R * 0.92, -R * 1.58);
    ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
    ctx.fillStyle = type === 'viking' ? '#64748b' : '#3f3f46';
    ctx.beginPath(); ctx.arc(0, -R * 0.34, R * 1.04, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = type === 'viking' ? '#facc15' : '#94a3b8';
    ctx.fillRect(-R * 0.13, -R * 1.32, R * 0.26, R * 0.92);
  } else if (type === 'seljuk') {
    // Pointed spiked steel helmet protruding above thick folded white turban
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-R * 0.58, -R * 0.85); ctx.lineTo(0, -R * 1.85); ctx.lineTo(R * 0.58, -R * 0.85);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Thick folded white turban wrapping cleanly around brow
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(0, -R * 0.68, R * 1.22, R * 0.42, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = Math.max(2, R * 0.06);
    ctx.beginPath();
    ctx.moveTo(-R * 0.9, -R * 0.82); ctx.quadraticCurveTo(0, -R * 0.42, R * 0.9, -R * 0.82);
    ctx.stroke();
    // Emerald & gold jewel clasp in center of turban
    ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2, R * 0.07);
    ctx.beginPath(); ctx.arc(0, -R * 0.7, R * 0.16, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (type === 'mongol') {
    // Conical fur-trimmed steppe hat + red top tassel
    ctx.fillStyle = '#1e40af';
    ctx.beginPath();
    ctx.moveTo(-R * 0.92, -R * 0.62); ctx.lineTo(0, -R * 1.62); ctx.lineTo(R * 0.92, -R * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Red tassel
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(0, -R * 1.66, R * 0.18, 0, TAU); ctx.fill(); ctx.stroke();
    // Thick fur brim
    ctx.fillStyle = '#78350f';
    rRect(ctx, -R * 1.15, -R * 0.78, R * 2.3, R * 0.36, R * 0.18); ctx.fill(); ctx.stroke();
  } else if (type === 'crusader') {
    // Open-face domed steel helmet with gold cross trim (face 100% visible!)
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(0, -R * 0.34, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-R * 0.12, -R * 1.32, R * 0.24, R * 0.88);
    ctx.fillRect(-R * 0.52, -R * 0.92, R * 1.04, R * 0.2);
  } else if (type === 'shako') {
    // French shako: flared black cylinder, gold plate, black visor, red pompom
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
  } else if (type === 'russian_fur' || type === 'papakha') {
    // tall Russian fur hat (grenadier) / short Cossack papakha with a red top
    const k = type === 'papakha' ? 0.86 : 1;
    ctx.fillStyle = type === 'papakha' ? '#3f2a1d' : '#2b1d16';
    ctx.beginPath();
    ctx.moveTo(-R * 0.92 * k, -R * 0.5); ctx.lineTo(-R * 0.98 * k, -R * 1.5 * k);
    for (let i = 0; i < 6; i++) { const x0 = -R * 0.98 * k + i * R * 0.392 * k; ctx.quadraticCurveTo(x0 + R * 0.196 * k, -R * 1.78 * k, x0 + R * 0.392 * k, -R * 1.5 * k); }
    ctx.lineTo(R * 0.92 * k, -R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = Math.max(2, R * 0.06);
    for (let i = 0; i < 5; i++) { const xx = (-R * 0.66 + i * R * 0.33) * k; ctx.beginPath(); ctx.moveTo(xx, -R * 0.66); ctx.lineTo(xx + R * 0.08, -R * 1.38 * k); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.2, R * 0.095);
    if (type === 'papakha') { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, -R * 1.32 * k, R * 0.6, R * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -R * 1.0, R * 0.2, 0, TAU); ctx.fill(); ctx.stroke(); }
  } else if (type === 'bulgar') {
    // Rounded dark brown fluffy fur cap with gold clasp
    ctx.fillStyle = '#3f2a1d';
    ctx.beginPath(); ctx.ellipse(0, -R * 0.74, R * 1.16, R * 0.56, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(0, -R * 0.72, R * 0.17, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawShield(ctx, type, x, y, scale = 1, rot = 0) {
  if (type === 'none') return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;

  if (type === 'scutum') {
    ctx.fillStyle = '#dc2626';
    rRect(ctx, -18, -32, 36, 64, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.strokeRect(-14, -27, 28, 54);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
  } else if (type === 'kite_gold' || type === 'kite_cross') {
    ctx.fillStyle = type === 'kite_gold' ? '#b91c1c' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-19, -30); ctx.lineTo(19, -30); ctx.lineTo(20, 4); ctx.lineTo(0, 35); ctx.lineTo(-20, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = type === 'kite_gold' ? '#facc15' : '#dc2626';
    ctx.fillRect(-4, -23, 8, 46);
    ctx.fillRect(-13, -9, 26, 8);
  } else if (type === 'wood_round') {
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (type === 'gaul_round') {
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(-22, -4, 44, 8);
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.stroke();
  } else if (type === 'crescent_round') {
    ctx.fillStyle = '#047857';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke();
    // Gold crescent & star
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(-2, 0, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#047857';
    ctx.beginPath(); ctx.arc(3, -1, 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(9, -1, 3.5, 0, TAU); ctx.fill();
  } else if (type === 'leather_round') {
    ctx.fillStyle = '#9a3412';
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  } else {
    // bulgar_round
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawWeapon(ctx, type, x, y, dir = 1, rot = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;

  if (type === 'gladius' || type === 'sword') {
    const len = type === 'sword' ? 48 : 38;
    ctx.fillStyle = '#e2e8f0';
    rRect(ctx, 0, -4.5, dir * len, 9, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    rRect(ctx, -dir * 4, -12, dir * 7, 24, 2); ctx.fill(); ctx.stroke();
  } else if (type === 'spear') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-dir * 26, 0); ctx.lineTo(dir * 54, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(dir * 50, -7); ctx.lineTo(dir * 72, 0); ctx.lineTo(dir * 50, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (type === 'axe') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-dir * 16, 0); ctx.lineTo(dir * 42, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(dir * 24, -4); ctx.quadraticCurveTo(dir * 44, -22, dir * 50, -14);
    ctx.quadraticCurveTo(dir * 54, 0, dir * 50, 14); ctx.quadraticCurveTo(dir * 44, 22, dir * 24, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'scimitar') {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(dir * 30, -16, dir * 50, -24);
    ctx.quadraticCurveTo(dir * 42, 4, 0, 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    rRect(ctx, -dir * 4, -10, dir * 7, 20, 2); ctx.fill(); ctx.stroke();
  } else if (type === 'musket') {
    // flintlock musket with a fixed bayonet
    ctx.fillStyle = '#92400e'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-dir * 34, -5); ctx.lineTo(dir * 60, -3); ctx.lineTo(dir * 60, 3); ctx.lineTo(-dir * 14, 4);
    ctx.lineTo(-dir * 36, 12); ctx.lineTo(-dir * 42, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-dir * 6, -6); ctx.lineTo(dir * 86, -6); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dir * 82, -9); ctx.lineTo(dir * 118, -6); ctx.lineTo(dir * 82, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'lance') {
    // long Cossack lance with a small pennant
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-dir * 50, 0); ctx.lineTo(dir * 140, 0); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(dir * 136, -6); ctx.lineTo(dir * 162, 0); ctx.lineTo(dir * 136, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(dir * 112, 0); ctx.lineTo(dir * 90, -18); ctx.lineTo(dir * 96, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'bow') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(dir * 4, -34);
    ctx.quadraticCurveTo(dir * 30, 0, dir * 4, 34);
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dir * 4, -34); ctx.lineTo(dir * 4, 34); ctx.stroke();
  }
  ctx.restore();
}

function drawKingHead(ctx, x, y, R, face, sweat = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(4, R * 0.11);
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(180,196,222,0.34)';
  ctx.beginPath(); ctx.ellipse(-R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, TAU); ctx.stroke();

  drawFace(ctx, face, R, 1, sweat);

  // Golden imperial crown (or Napoleon's bicorne when the episode sets meta.king_hat)
  if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, 1); else {
  ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.5, R * 0.095); ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-R * 0.84, -R * 0.62); ctx.lineTo(-R * 0.96, -R * 1.44);
  ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.58);
  ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.96, -R * 1.44);
  ctx.lineTo(R * 0.84, -R * 0.62); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.14, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawSoldier(ctx, opts = {}) {
  const {
    x = 0, y = 0, scale = 1, dir = 1,
    lookName = 'roman', fallback = 'roman',
    face = 'angry', sweat = false,
    pose = 'idle', phase = 0,
    hasShield = true, hasWeapon = true, weaponOverride = null,
    cape = false, shadow = true, rot = 0, arrowInHelm = false
  } = opts;

  const look = getLook(lookName, fallback);
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(scale, scale);

  const torsoW = 24, torsoH = 46, legLen = 36, headR = 27;
  const cyc = phase * TAU;
  let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

  if (pose === 'march') {
    bob = -Math.abs(Math.sin(cyc)) * 8;
    lean = 0.08 * dir;
    legA = Math.sin(cyc) * 0.55; legB = -Math.sin(cyc) * 0.55;
    armAng = -0.25 + Math.sin(cyc) * 0.25;
  } else if (pose === 'run' || pose === 'hop') {
    bob = -Math.abs(Math.sin(cyc)) * 16;
    lean = (pose === 'run' ? 0.2 : 0.08) * dir;
    legA = Math.sin(cyc) * 0.72; legB = -Math.sin(cyc) * 0.72;
    armAng = pose === 'run' ? -1.8 + Math.sin(cyc * 2) * 0.7 : -0.3 + Math.sin(cyc) * 0.35;
  } else if (pose === 'fight') {
    bob = Math.sin(cyc * 2) * -4;
    lean = (0.1 + Math.sin(cyc) * 0.14) * dir;
    legA = 0.42; legB = -0.38;
    armAng = -1.35 + (Math.sin(cyc) + 1) * 1.1;
  } else if (pose === 'guard') {
    bob = Math.sin(cyc) * -2;
    lean = 0.06 * dir;
    legA = 0.32; legB = -0.32;
    armAng = -0.45;
  } else if (pose === 'bow') {
    bob = 0; lean = 0.06 * dir; armAng = -0.15;
  } else {
    bob = Math.sin(cyc) * -2;
  }

  const hipY = -legLen + bob;
  const shY = hipY - torsoH * 0.72;
  const headY = hipY - torsoH - headR * 0.72;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (shadow) {
    ctx.fillStyle = 'rgba(15,10,14,0.26)';
    ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 1.0, 7, 0, 0, TAU); ctx.fill();
  }

  if (cape) {
    ctx.fillStyle = look.bannerBg; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-dir * torsoW * 0.35, shY);
    ctx.quadraticCurveTo(-dir * 50, shY + 22, -dir * 62, hipY + 26 + Math.sin(cyc) * 7);
    ctx.lineTo(-dir * 22, hipY + 30); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Legs
  const drawLeg = (ang, ox) => {
    const hx = ox, hy = hipY + 2;
    const fx = hx + Math.sin(ang) * legLen;
    const fy = Math.min(0, hy + Math.cos(ang) * legLen);
    ctx.strokeStyle = INK; ctx.lineWidth = 7.2;
    ctx.beginPath(); ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.sin(ang) * legLen * 0.55 + dir * 3, hy + Math.cos(ang) * legLen * 0.55);
    ctx.lineTo(fx, fy); ctx.lineTo(fx + dir * 11, fy); ctx.stroke();
  };
  drawLeg(legB, -dir * 6);
  drawLeg(legA, dir * 6);

  ctx.save();
  ctx.translate(0, hipY); ctx.rotate(lean);

  // Torso body
  const tg = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
  tg.addColorStop(0, look.tunic); tg.addColorStop(0.65, look.tunic); tg.addColorStop(1, look.shade);
  ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.85, -torsoH * 0.14);
  ctx.bezierCurveTo(-torsoW * 1.05, -torsoH * 0.56, -torsoW * 0.88, -torsoH, 0, -torsoH);
  ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.05, -torsoH * 0.56, torsoW * 0.85, -torsoH * 0.14);
  ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
  ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.85, -torsoH * 0.14);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Armor / outfit accents per look
  if (look.armor === 'lorica' || look.armor === 'scale') {
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rRect(ctx, -torsoW * 0.76, -torsoH * 0.86, torsoW * 1.52, torsoH * 0.52, 7); ctx.fill(); ctx.stroke();
    if (look.armor === 'scale') {
      ctx.fillStyle = '#facc15'; ctx.fillRect(-4, -torsoH * 0.82, 8, torsoH * 0.44);
    }
  } else if (look.armor === 'fur') {
    ctx.fillStyle = '#9ca3af'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rRect(ctx, -torsoW * 0.94, -torsoH * 0.96, torsoW * 1.88, 16, 7); ctx.fill(); ctx.stroke();
  } else if (look.armor === 'sash') {
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88); ctx.lineTo(torsoW * 0.64, -torsoH * 0.18); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
  } else if (look.armor === 'lamellar') {
    ctx.fillStyle = '#f97316'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    rRect(ctx, -torsoW * 0.74, -torsoH * 0.82, torsoW * 1.48, torsoH * 0.48, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#7c2d12'; ctx.beginPath();
    ctx.moveTo(-torsoW * 0.68, -torsoH * 0.66); ctx.lineTo(torsoW * 0.68, -torsoH * 0.66);
    ctx.moveTo(-torsoW * 0.68, -torsoH * 0.5); ctx.lineTo(torsoW * 0.68, -torsoH * 0.5); ctx.stroke();
  } else if (look.armor === 'cross') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-5, -torsoH * 0.85, 10, torsoH * 0.68);
    ctx.fillRect(-15, -torsoH * 0.6, 30, 10);
  } else if (look.armor === 'crossbelt') {
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(torsoW * 0.6, -torsoH * 0.16);
    ctx.moveTo(torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(-torsoW * 0.6, -torsoH * 0.16); ctx.stroke();
    ctx.fillStyle = look.trim; rRect(ctx, -torsoW * 0.5, -torsoH * 1.0, torsoW, 8, 3); ctx.fill();
  } else if (look.armor === 'cossack') {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(-torsoW * 0.84, -torsoH * 0.36, torsoW * 1.68, 9);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
    for (const k of [-0.5, 0.5]) { ctx.beginPath(); ctx.moveTo(torsoW * k, -torsoH * 0.88); ctx.lineTo(torsoW * k, -torsoH * 0.6); ctx.stroke(); }
  } else if (look.armor === 'frogs') {
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
    [-0.74, -0.56, -0.38].forEach(k => {
      ctx.beginPath(); ctx.moveTo(-torsoW * 0.45, torsoH * k); ctx.lineTo(torsoW * 0.45, torsoH * k); ctx.stroke();
    });
  } else {
    ctx.fillStyle = '#475569'; ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 9);
  }

  // Round white head
  const hyHead = headY - hipY;
  ctx.save();
  ctx.translate(0, hyHead);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.ellipse(0, 0, headR * 1.04, headR * 0.96, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(180,196,222,0.34)';
  ctx.beginPath(); ctx.ellipse(-dir * headR * 0.68, 4, headR * 0.72, headR * 1.08, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, headR * 1.04, headR * 0.96, 0, 0, TAU); ctx.stroke();

  // Beard (under mouth/chin so face stays clear)
  if (look.beard) {
    ctx.fillStyle = look.beard; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-headR * 0.72, headR * 0.42);
    ctx.quadraticCurveTo(0, headR * 1.24, headR * 0.72, headR * 0.42);
    ctx.quadraticCurveTo(0, headR * 0.68, -headR * 0.72, headR * 0.42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  drawFace(ctx, face, headR, dir, sweat);
  drawHelmet(ctx, look.helmet, headR, dir);

  if (arrowInHelm) {
    drawArrow(ctx, 10, -headR * 0.95, 2.55, 58);
  }
  ctx.restore();

  // Front Arm + Weapon
  const lsY = -torsoH * 0.72;
  const hx = dir * 22 + Math.cos(armAng) * 14 * dir;
  const hy = lsY + 14 + Math.sin(armAng) * 18;
  ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
  ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.24, lsY); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, TAU); ctx.fill();

  if (hasWeapon) {
    const wp = weaponOverride || look.weapon;
    const wRot = pose === 'fight' ? (armAng + 0.55) * dir : (wp === 'bow' ? 0 : -0.35 * dir);
    drawWeapon(ctx, wp, hx, hy, dir, wRot, 1);
  }

  if (hasShield) {
    drawShield(ctx, look.shield, dir * torsoW * 0.84, -torsoH * 0.42, 1, 0);
  }

  ctx.restore();
  ctx.restore();
}

// =========================================================================
// SCENE 1: #40 ambush_forest
// =========================================================================
const AMBUSH_DEFAULTS = {
  ally_look: 'roman',
  enemy_look: 'gaul',
  ally_label: '',
  enemy_label: '',
  bubble_text: 'Huh... why did the birds stop singing?',
  stamp_text: "IT'S A TRAP!!",
};

function render_ambush_forest(ctx, t, p) {
  const cfg = Object.assign({}, AMBUSH_DEFAULTS, p || {});
  const lt = clamp(t, 0, 5);
  const allyLook = getLook(cfg.ally_look, 'roman');
  const enemyLook = getLook(cfg.enemy_look, 'gaul');

  const ambushOn = lt >= 1.9;
  const shake = ambushOn ? Math.sin(lt * 78) * 10 * Math.exp(-(lt - 1.9) * 1.4) : 0;

  ctx.save();
  ctx.translate(shake, shake * 0.55);

  // Deep twilight forest sky
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#07101f');
  sky.addColorStop(0.55, '#132a2e');
  sky.addColorStop(1, '#1e3a34');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  // Misty moon
  ctx.fillStyle = 'rgba(254, 249, 195, 0.22)';
  ctx.beginPath(); ctx.arc(960, 175, 115, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath(); ctx.arc(960, 175, 58, 0, TAU); ctx.fill();

  // Distant pine silhouettes
  ctx.fillStyle = '#0c1f1c';
  for (let i = 0; i < 18; i++) {
    const px = i * 118 - 30;
    const ph = 260 + hash(i * 3.1) * 140;
    ctx.beginPath();
    ctx.moveTo(px, 640); ctx.lineTo(px + 65, 640 - ph); ctx.lineTo(px + 130, 640);
    ctx.closePath(); ctx.fill();
  }

  // Forest ground & winding dirt road
  ctx.fillStyle = '#1f3622'; ctx.fillRect(0, 635, W, H - 635);
  ctx.fillStyle = '#7c5d3b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 715); ctx.quadraticCurveTo(960, 675, W, 720);
  ctx.lineTo(W, 945); ctx.quadraticCurveTo(960, 910, 0, 945);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Towering flanking pine trees
  const trees = [
    { x: 145, sc: 1.18 }, { x: 430, sc: 0.96 }, { x: 1495, sc: 0.98 }, { x: 1775, sc: 1.2 }
  ];
  trees.forEach(tr => {
    ctx.save(); ctx.translate(tr.x, 705); ctx.scale(tr.sc, tr.sc);
    ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.fillRect(-34, -220, 68, 220); ctx.strokeRect(-34, -220, 68, 220);
    for (let tier = 0; tier < 3; tier++) {
      const ty = -170 - tier * 135;
      const tw = 195 - tier * 30;
      ctx.fillStyle = tier % 2 ? '#14532d' : '#166534';
      ctx.beginPath(); ctx.moveTo(-tw, ty); ctx.lineTo(0, ty - 210); ctx.lineTo(tw, ty); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  });

  // Hidden ally archers peeking out of canopies & bushes (revealed 1.25s+)
  const archReveal = smooth(1.25, 1.85, lt);
  if (archReveal > 0.02) {
    const spots = [
      { x: 195, y: 465, dir: 1 },
      { x: 445, y: 495, dir: 1 },
      { x: 1485, y: 490, dir: -1 },
      { x: 1735, y: 460, dir: -1 }
    ];
    spots.forEach((sp, i) => {
      drawSoldier(ctx, {
        x: sp.x, y: sp.y + (1 - archReveal) * 45, scale: 1.22, dir: sp.dir,
        lookName: cfg.ally_look, fallback: 'roman',
        face: 'smug', pose: 'bow', phase: lt,
        hasShield: false, weaponOverride: allyLook.weapon === 'musket' ? 'musket' : 'bow', shadow: false
      });
      // musket looks: muzzle flash + white powder smoke instead of bow strings
      if (allyLook.weapon === 'musket' && ambushOn) {
        const ph = ((lt - 1.9) * 1.6 + i * 0.27) % 1;
        const mx = sp.x + sp.dir * 150, my = sp.y - 70;
        if (ph < 0.18) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(mx, my, 22 * (1 - ph / 0.18) + 6, 0, TAU); ctx.fill(); }
        ctx.fillStyle = `rgba(241,245,249,${(0.75 * (1 - ph)).toFixed(3)})`;
        for (const [dx, dy, r] of [[0, 0, 26], [sp.dir * 30, -14, 22], [sp.dir * 14, 16, 20]]) { ctx.beginPath(); ctx.arc(mx + dx + sp.dir * ph * 60, my + dy - ph * 30, r * (0.6 + ph), 0, TAU); ctx.fill(); }
      }
    });
  }

  // Dark foreground bushes with blinking glowing golden eyes (0.9s - 2.2s)
  const bushes = [
    { x: 240, y: 695, r: 95 }, { x: 645, y: 685, r: 78 },
    { x: 1275, y: 685, r: 80 }, { x: 1680, y: 695, r: 98 }
  ];
  bushes.forEach((b, idx) => {
    ctx.fillStyle = '#0f2e1d'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, Math.PI, 0);
    ctx.arc(b.x - b.r * 0.72, b.y + 8, b.r * 0.65, Math.PI, 0);
    ctx.arc(b.x + b.r * 0.72, b.y + 8, b.r * 0.65, Math.PI, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Glowing golden eyes blinking open at 0.9s+
    if (lt >= 0.9 + idx * 0.14) {
      const blink = Math.sin(lt * 9 + idx * 2) > -0.75 ? 1 : 0.15;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(b.x - 16, b.y - 34, 8, 5 * blink, 0, 0, TAU);
      ctx.ellipse(b.x + 16, b.y - 34, 8, 5 * blink, 0, 0, TAU);
      ctx.fill();
    }
  });

  // Enemy Vanguard (7 big puppets) marching left -> right along forest road
  const marchP = smooth(0, 1.9, lt);
  for (let i = 0; i < 7; i++) {
    const row = i % 2;
    const baseX = lerp(290, 560, marchP) + i * 138;
    const baseY = 825 + row * 68;
    const isLead = i === 6;
    const panic = ambushOn;
    const face = panic ? (i % 2 ? 'scream' : 'terrified') : (isLead ? 'confused' : 'calm');
    const pose = panic ? 'hop' : 'march';
    drawSoldier(ctx, {
      x: baseX + (panic ? Math.sin(lt * 14 + i) * 14 : 0),
      y: baseY,
      scale: 1.58 + row * 0.18,
      dir: 1,
      lookName: cfg.enemy_look, fallback: 'gaul',
      face, sweat: panic || isLead,
      pose, phase: lt * (panic ? 3.2 : 1.8) + i * 0.25,
      arrowInHelm: panic && i === 4 && allyLook.weapon !== 'musket'
    });
  }

  // Dense Arrow Rain from every tree & bush (t >= 1.9s)
  if (ambushOn) {
    const at = lt - 1.9;
    for (let i = 0; i < 28; i++) {
      const fromL = i % 2 === 0;
      const cycle = (at * 1.45 + hash(i * 4.3)) % 1;
      const sx = fromL ? 120 + hash(i * 7.1) * 440 : 1360 + hash(i * 7.1) * 440;
      const sy = 210 + hash(i * 9.7) * 280;
      const ex = 440 + hash(i * 11.3) * 1040;
      const ey = 740 + hash(i * 13.7) * 185;
      const ax = lerp(sx, ex, cycle);
      const ay = lerp(sy, ey, cycle);
      const ang = Math.atan2(ey - sy, ex - sx);
      if (allyLook.weapon === 'musket') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ax, ay, 6, 0, TAU); ctx.fill(); }
      else drawArrow(ctx, ax, ay, ang, 72);
      if (cycle > 0.88) {
        drawDust(ctx, ex, ey, 18 * (1 - (cycle - 0.88) / 0.12), 0.65);
      }
    }
    // Arrows already pinned into dirt road
    for (let k = 0; k < 8 && allyLook.weapon !== 'musket'; k++) {
      const px = 480 + k * 135;
      const py = 865 + (k % 2) * 32;
      drawArrow(ctx, px, py, k % 2 ? 0.95 : 2.2, 54);
    }
  }

  // Lead enemy speech bubble (0.3s - 2.0s)
  if (lt >= 0.3 && lt <= 2.15) {
    const bPop = lt < 1.85 ? popEase((lt - 0.3) / 0.28) : clamp(1 - (lt - 1.85) / 0.3);
    drawBubble(ctx, 1340, 465, cfg.bubble_text, bPop, 'down', 560);
  }

  // Optional Faction Tags (only if non-empty)
  if (cfg.ally_label) drawTag(ctx, cfg.ally_label, 330, 92, allyLook.tagCol, '#fef08a', 30);
  if (cfg.enemy_label) drawTag(ctx, cfg.enemy_label, 1540, 92, enemyLook.tagCol, '#ffffff', 30);

  // Comic Stamp at 2.5s+
  if (lt >= 2.5) {
    drawStamp(ctx, cfg.stamp_text, W / 2, 225, popEase((lt - 2.5) / 0.28), '#dc2626', '#fef08a', -0.05);
  }

  ctx.restore();
}

// =========================================================================
// SCENE 2: #42 bridge_chokepoint
// =========================================================================
const BRIDGE_DEFAULTS = {
  ally_look: 'roman',
  enemy_look: 'gaul',
  ally_label: '',
  enemy_label: '',
  clash_word: 'BONK!',
  stamp_text: 'NONE SHALL PASS!',
};

function render_bridge_chokepoint(ctx, t, p) {
  const cfg = Object.assign({}, BRIDGE_DEFAULTS, p || {});
  const lt = clamp(t, 0, 5);
  const allyLook = getLook(cfg.ally_look, 'roman');
  const enemyLook = getLook(cfg.enemy_look, 'gaul');
  const deckY = 700;
  // musket armies on both sides (e.g. french vs russian): no shields, volleys with muzzle flash and smoke, BANG! instead of BONK!
  const GUNS = ['french', 'russian', 'cossack'], gunfight = GUNS.includes(cfg.ally_look) && GUNS.includes(cfg.enemy_look);
  if (gunfight && (!p || !p.clash_word || p.clash_word === BRIDGE_DEFAULTS.clash_word)) cfg.clash_word = 'BANG!';

  const hits = [0.7, 1.8, 2.9, 4.0];
  let shake = 0, activeHit = -1, hitDt = 9;
  for (let i = 0; i < hits.length; i++) {
    const dt = lt - hits[i];
    if (dt >= 0 && dt < 0.55) {
      shake = Math.max(shake, Math.exp(-dt * 8) * 18);
      activeHit = i;
      hitDt = dt;
    }
  }

  ctx.save();
  ctx.translate(Math.sin(lt * 95) * shake, Math.cos(lt * 85) * shake * 0.6);

  // Warm dramatic canyon sky
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#0c4a6e');
  sky.addColorStop(0.6, '#38bdf8');
  sky.addColorStop(1, '#fde68a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  // Distant canyon mesas
  ctx.fillStyle = '#92400e';
  ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(360, 390); ctx.lineTo(680, 480); ctx.lineTo(1260, 460); ctx.lineTo(1560, 370); ctx.lineTo(W, 490); ctx.lineTo(W, 760); ctx.lineTo(0, 760); ctx.closePath(); ctx.fill();

  // Fast-flowing turquoise canyon river below
  const river = ctx.createLinearGradient(0, 760, 0, H);
  river.addColorStop(0, '#0284c7'); river.addColorStop(1, '#0369a1');
  ctx.fillStyle = river; ctx.fillRect(0, 760, W, H - 760);
  ctx.strokeStyle = 'rgba(224,242,254,0.7)'; ctx.lineWidth = 6;
  for (let r = 0; r < 9; r++) {
    const rx = ((r * 250 - lt * 260) % (W + 280) + W + 280) % (W + 280) - 140;
    const ry = 805 + (r % 3) * 42;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 125, ry); ctx.stroke();
  }

  // Steep foreground rocky cliffs
  ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(280, 455); ctx.lineTo(355, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W, 315); ctx.lineTo(1640, 455); ctx.lineTo(1565, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Thick Arched Stone Bridge spanning center
  ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(210, deckY); ctx.lineTo(1710, deckY); ctx.lineTo(1710, 825);
  ctx.arc(W / 2, 910, 375, 0, Math.PI, true);
  ctx.lineTo(210, 825); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Stone parapet blocks
  ctx.fillStyle = '#78716c';
  ctx.fillRect(210, deckY - 18, 1500, 34); ctx.strokeRect(210, deckY - 18, 1500, 34);

  // Ally war banner waving behind shield wall
  drawBanner(ctx, 295, deckY - 10, allyLook, lt, 1, 1.15);

  // Left half: 3-rank Ally Shield Wall locked tight
  const pushRecoil = activeHit >= 0 ? Math.sin(clamp(hitDt / 0.2) * Math.PI) * 14 : 0;
  for (let r = 2; r >= 0; r--) {
    for (let k = 0; k < 2; k++) {
      const ax = 760 - r * 145 - k * 48 - pushRecoil;
      const ay = deckY - 8 - k * 24;
      drawSoldier(ctx, {
        x: ax, y: ay, scale: 1.72 - k * 0.12, dir: 1,
        lookName: cfg.ally_look, fallback: 'roman',
        face: 'angry', pose: 'guard', phase: lt * 1.4 + r * 0.3,
        hasShield: !gunfight, cape: r === 0 && !gunfight
      });
    }
  }

  // Right half: Tightly jammed column of 9 Enemy Soldiers pushing left
  for (let i = 8; i >= 0; i--) {
    const row = i % 2;
    const col = Math.floor(i / 2);
    const ex = 935 + col * 142 + row * 56 - (activeHit >= 0 && col === 0 ? 18 : 0);
    const ey = deckY - 8 - row * 24;
    drawSoldier(ctx, {
      x: ex, y: ey, scale: 1.7 - row * 0.12, dir: -1,
      lookName: cfg.enemy_look, fallback: 'gaul',
      face: col === 0 ? 'terrified' : 'rage',
      sweat: col === 0,
      pose: 'fight', phase: lt * 2.6 + i * 0.35
    });
  }

  // Enemies knocked flying spinning down into the river on each BONK hit!
  hits.forEach((hT, idx) => {
    const dt = lt - hT;
    if (dt >= 0 && dt < 1.15) {
      const fx = lerp(920, 1140 + (idx % 2) * 90, dt / 0.85);
      const fy = 610 - Math.sin(clamp(dt / 0.85) * Math.PI) * 185 + dt * dt * 390;
      if (fy < 880) {
        drawSoldier(ctx, {
          x: fx, y: fy, scale: 1.45, dir: -1,
          lookName: cfg.enemy_look, fallback: 'gaul',
          face: 'ko', pose: 'hop', phase: dt * 4,
          rot: dt * 9.5, shadow: false, hasShield: false
        });
      } else {
        // Cartoon water splash in river (stays cleanly above y=950)
        const spK = clamp((dt - 0.72) / 0.42);
        if (spK > 0 && spK < 1) {
          ctx.save(); ctx.globalAlpha = 1 - spK;
          ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
          for (let d = 0; d < 7; d++) {
            const a = -Math.PI / 2 + (d - 3) * 0.32;
            const dist = 25 + spK * 95;
            ctx.beginPath(); ctx.arc(fx + Math.cos(a) * dist, 875 + Math.sin(a) * dist, 10 * (1 - spK) + 4, 0, TAU); ctx.fill();
          }
          ctx.beginPath(); ctx.ellipse(fx, 882, 42 + spK * 65, 12, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
    }
  });

  if (gunfight) hits.forEach((hT, idx) => {   // the front ranks fire a volley just before each hit
    const dt = lt - hT + 0.25; if (dt < 0 || dt > 1.2) return;
    for (let r = 0; r < 3; r++) { const mx = 860 - r * 145, my = deckY - 120 - (idx % 2) * 18;
      if (dt < 0.14) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(mx, my, 20 * (1 - dt / 0.14) + 6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = `rgba(241,245,249,${(0.75 * (1 - dt / 1.2)).toFixed(3)})`;
      for (const [dx, dy, rr] of [[0, 0, 22], [26, -12, 18], [12, 14, 16]]) { ctx.beginPath(); ctx.arc(mx + dx + dt * 60, my + dy - dt * 40, rr * (0.6 + dt), 0, TAU); ctx.fill(); } }
  });

  // Comic BONK! burst & sparks on active hit
  if (activeHit >= 0) {
    drawBurst(ctx, 885, 480, cfg.clash_word, popEase(hitDt / 0.2) * 0.86, '#fde047', '#dc2626');
  }

  // Optional Faction Tags
  if (cfg.ally_label) drawTag(ctx, cfg.ally_label, 420, 92, allyLook.tagCol, '#fef08a', 32);
  if (cfg.enemy_label) drawTag(ctx, cfg.enemy_label, 1480, 92, enemyLook.tagCol, '#ffffff', 32);

  // Stamp at 3.1s+
  if (lt >= 3.1) {
    drawStamp(ctx, cfg.stamp_text, W / 2, 205, popEase((lt - 3.1) / 0.28), '#dc2626', '#fef08a', -0.04);
  }

  ctx.restore();
}

// =========================================================================
// SCENE 3: battle_clash
// =========================================================================
const CLASH_DEFAULTS = {
  ally_look: 'roman',
  enemy_look: 'gaul',
  ally_label: '',
  enemy_label: '',
  clash_text: 'CLASH!',
  king_before: 'YOU: HOLD!',
  king_after: 'YOU: PERFECT!',
};

function render_battle_clash(ctx, t, p, info) {
  const cfg = Object.assign({}, CLASH_DEFAULTS, p || {});
  const lt = clamp(t, 0, 4.8);
  // losers go down one by one after the clash (fall_fx): one wave per punch/shake anchor, else 3 waves; falls: false turns it off
  const loseAlly = cfg.loser === 'ally', NF = cfg.falls === false ? 0 : Math.max(0, Math.min(12, +cfg.fall_count || 8));
  const order = []; for (let i = 3; i >= 0; i--) for (const row of [2, 1, 0]) order.push(row * 4 + i);   // front of the line first
  const fo = fallTimes(12, info, { after: 1.45, waves: [1.6, 2.4, 3.2], count: NF, seed: 4 }), FT = new Array(12).fill(Infinity); order.forEach((k, j) => { FT[k] = fo[j]; });
  const allyLook = getLook(cfg.ally_look, 'roman');
  const enemyLook = getLook(cfg.enemy_look, 'gaul');

  const clashT = 1.15;
  const hit = lt >= clashT;
  const mt = Math.max(0, lt - clashT);
  const shake = hit ? Math.exp(-mt * 4.5) * 26 : 0;

  ctx.save();
  ctx.translate(Math.sin(lt * 95) * shake, Math.cos(lt * 83) * shake * 0.65);

  // Fiery sunset battlefield sky
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#2b1024');
  sky.addColorStop(0.55, '#b45309');
  sky.addColorStop(1, '#fde047');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

  // Rolling distant hills & dusty ground
  ctx.fillStyle = '#78350f';
  ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(480, 520, 960, 600); ctx.quadraticCurveTo(1440, 510, W, 610); ctx.lineTo(W, 660); ctx.lineTo(0, 660); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b5036'; ctx.fillRect(0, 620, W, H - 620);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(W, 620); ctx.stroke();

  const chargeP = smooth(0, clashT, lt);
  const pushShift = hit ? smooth(clashT, 4.6, lt) * 155 : 0;

  // Waving faction banners behind each army
  drawBanner(ctx, lerp(120, 320, chargeP) + pushShift * 0.5, 670, allyLook, lt, 1, 1.15);
  drawBanner(ctx, lerp(1800, 1580, chargeP) + pushShift * 0.5, 670, enemyLook, lt, -1, 1.15);

  // 3 Depth Rows of Ally (left) & Enemy (right) charging & colliding!
  for (let row = 0; row < 3; row++) {
    const ry = 695 + row * 102;
    const sc = 1.18 + row * 0.34;
    for (let i = 0; i < 4; i++) {
      const jitter = hit ? Math.sin(mt * 12 + i + row) * 14 : 0;
      const ft = FT[row * 4 + i], down = lt >= ft;
      const atT = tt => { const cp = smooth(0, clashT, tt), ps = tt >= clashT ? smooth(clashT, 4.6, tt) * 155 : 0; return [lerp(-80 + i * 115, 420 + i * 140, cp) + ps, lerp(W + 80 - i * 115, 1500 - i * 140, cp) + ps]; };
      let ax = lerp(-80 + i * 115, 420 + i * 140, chargeP) + pushShift + jitter;
      let ex = lerp(W + 80 - i * 115, 1500 - i * 140, chargeP) + pushShift - jitter;
      if (down) {   // the loser at this slot is hit: recoil, X_X, topple backwards, stays on the ground
        const [fa, fe] = atT(ft), st = topple(lt - ft, loseAlly ? -1 : 1), sc0 = sc;
        const body = (x, y, s2) => drawSoldier(ctx, { x, y, scale: sc0, dir: loseAlly ? 1 : -1, lookName: loseAlly ? cfg.ally_look : cfg.enemy_look, fallback: loseAlly ? 'roman' : 'gaul', face: 'ko', pose: s2 && s2.pose === 'flail' ? 'hop' : 'idle', phase: lt * 4, hasShield: false, hasWeapon: !(s2 && s2.landed), shadow: false });
        if (loseAlly) { drawFalling(ctx, fa, ry, sc, st, body, lt); ax = null; } else { drawFalling(ctx, fe, ry, sc, st, body, lt); ex = null; }
      }
      if (ax !== null) drawSoldier(ctx, {
        x: ax, y: ry, scale: sc, dir: 1,
        lookName: cfg.ally_look, fallback: 'roman',
        face: hit ? 'rage' : 'angry',
        pose: hit ? 'fight' : 'run',
        phase: lt * 2.6 + i * 0.3 + row * 0.2,
        cape: row === 2 && i === 3
      });
      if (ex !== null) drawSoldier(ctx, {
        x: ex, y: ry, scale: sc, dir: -1,
        lookName: cfg.enemy_look, fallback: 'gaul',
        face: lt > 2.6 && i === 3 ? 'terrified' : 'rage',
        sweat: lt > 2.6 && i === 3,
        pose: hit ? 'fight' : 'run',
        phase: lt * 2.6 + i * 0.35 + row * 0.25
      });
    }
  }

  // Impact Flash, Dust Clouds, Sparks & Giant CLASH! Burst
  if (hit) {
    if (mt < 0.22) {
      ctx.fillStyle = `rgba(254, 249, 195, ${(0.75 * (1 - mt / 0.22)).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
    // Dust clouds along collision line
    for (let d = 0; d < 6; d++) {
      drawDust(ctx, 940 + pushShift + (hash(d * 5.3) - 0.5) * 260, 880 - d * 25, 42 + Math.sin(mt * 6 + d) * 10, 0.36);
    }
    // Flying steel sparks
    for (let sp = 0; sp < 14; sp++) {
      const age = (mt * 2.2 + hash(sp * 7.1)) % 1;
      const ang = hash(sp * 3.7) * TAU;
      const sx = 960 + pushShift + Math.cos(ang) * age * 210;
      const sy = 710 + Math.sin(ang) * age * 140;
      ctx.fillStyle = sp % 2 ? '#fef08a' : '#f97316';
      ctx.beginPath(); ctx.arc(sx, sy, 6 * (1 - age), 0, TAU); ctx.fill();
    }
    if (mt < 1.35) {
      drawBurst(ctx, 960 + pushShift * 0.3, 415, cfg.clash_text, popEase(mt / 0.24) * 1.15, '#fde047', '#dc2626');
    }
  }

  // Optional Faction Tags (placed cleanly clear of top-right King circle)
  if (cfg.ally_label) drawTag(ctx, cfg.ally_label, 330, 88, allyLook.tagCol, '#fef08a', 30);
  if (cfg.enemy_label) drawTag(ctx, cfg.enemy_label, 1210, 88, enemyLook.tagCol, '#ffffff', 30);
  if (cfg.fallen_counter) { const ft = FT.filter(isFinite), lf = lastFall(ft, lt); fallCounter(ctx, 1690, 500, downLabel(loseAlly ? cfg.ally_look : cfg.enemy_look, cfg), (+cfg.fallen_start || 0) + fallenCount(ft, lt) * Math.max(1, +cfg.fallen_per || 1), lf < 0 ? 9 : lt - lf); }

  // Top-Right Corner King Reaction Circle (cx=1690, cy=200, r=132)
  const isAfter = lt >= 2.4;
  const popK = isAfter ? popEase((lt - 2.4) / 0.25) : 1;
  ctx.save();
  ctx.translate(1690, 200);
  ctx.scale(popK, popK);
  ctx.fillStyle = isAfter ? '#991b1b' : '#450a0a';   // the player's side is red: never purple
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, 132, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

  // Clip King torso + red cape + purple robe + golden crown inside circle
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, 124, 0, TAU); ctx.clip();
  // dark red cape
  ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 118, 95, 65, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // red robe + gold sash (player faction = red)
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.ellipse(0, 122, 68, 62, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-42, 72); ctx.lineTo(44, 132); ctx.stroke();
  // King head
  drawKingHead(ctx, 0, 22, 58, isAfter ? 'troll' : 'terrified', !isAfter);
  ctx.restore();
  ctx.restore();

  // King Reaction Speech Pill under circle
  const kingTxt = isAfter ? cfg.king_after : cfg.king_before;
  drawTag(ctx, kingTxt, 1690, 368, isAfter ? '#15803d' : '#dc2626', '#fef08a', 28);

  ctx.restore();
}

// =========================================================================
// SCENE 4: #46 retreat_stampede
// =========================================================================
const STAMPEDE_DEFAULTS = {
  ally_look: 'roman',
  enemy_look: 'gaul',
  ally_label: '',
  enemy_label: '',
  bubble_text: 'RUN FOR THE HILLS!!',
  stamp_text: 'TOTAL STAMPEDE!',
};

function render_retreat_stampede(ctx, t, p, info) {
  const cfg = Object.assign({}, STAMPEDE_DEFAULTS, p || {});
  const lt = clamp(t, 0, 4.8);
  // the rearmost runners are caught and go down one by one (fall_fx); falls: false turns it off
  const runX = (i, tt) => { const row = i % 3, ex = 690 + (i * 128) + tt * (165 + row * 28); return ((ex - 550) % 1560) + 550; };
  const NF = cfg.falls === false ? 0 : Math.max(0, Math.min(9, +cfg.fall_count || 4));
  const rorder = [...Array(9).keys()].sort((a, b) => runX(a, 2) - runX(b, 2)), rf = fallTimes(9, info, { waves: [1.2, 2.2, 3.2], count: NF, seed: 6 }), RT = new Array(9).fill(Infinity);
  rorder.forEach((k, j) => { RT[k] = rf[j]; });
  const allyLook = getLook(cfg.ally_look, 'roman');
  const enemyLook = getLook(cfg.enemy_look, 'gaul');

  const shake = Math.sin(lt * 55) * 4;
  ctx.save();
  ctx.translate(shake, 0);

  // Dusty dusk battlefield sky
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#1e1b2e');
  sky.addColorStop(0.6, '#7c2d12');
  sky.addColorStop(1, '#d97706');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

  // Distant battlefield smoke plumes
  for (let i = 0; i < 5; i++) {
    const sx = 280 + i * 370;
    for (let k = 0; k < 4; k++) {
      const age = (lt * 0.3 + k * 0.25 + i * 0.15) % 1;
      ctx.fillStyle = `rgba(30,27,32,${(0.38 * (1 - age)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx + Math.sin(age * 4 + i) * 32, 620 - age * 400, 36 + age * 62, 0, TAU); ctx.fill();
    }
  }

  // Dusty ground
  ctx.fillStyle = '#785a3a'; ctx.fillRect(0, 615, W, H - 615);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 615); ctx.lineTo(W, 615); ctx.stroke();

  // Snapped enemy banner tilted in the dirt
  drawBanner(ctx, 730, 725, enemyLook, lt, -1, 1.0, true);

  // Flattened trampled enemy teammate in center dirt with KO face & spinning stars!
  ctx.save();
  ctx.translate(955, 865);
  ctx.scale(1.55, 0.58);
  drawSoldier(ctx, {
    x: 0, y: 0, scale: 1.0, dir: 1,
    lookName: cfg.enemy_look, fallback: 'gaul',
    face: 'ko', pose: 'idle', hasShield: false, hasWeapon: false, shadow: false, rot: -1.45
  });
  ctx.restore();
  // Spinning stars over flattened soldier
  for (let s = 0; s < 3; s++) {
    const a = lt * 6 + s * (TAU / 3);
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(935 + Math.cos(a) * 44, 792 + Math.sin(a) * 14, 9, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // Dropped enemy shields & weapons tumbling through air & bouncing along ground!
  for (let d = 0; d < 6; d++) {
    const dx = 640 + d * 190 - lt * 45;
    const bounce = Math.abs(Math.sin(lt * 5 + d * 1.4)) * 45 * Math.exp(-lt * 0.4);
    if (d % 2 === 0) {
      drawShield(ctx, enemyLook.shield, dx, 885 - bounce, 1.35, lt * 4 + d);
    } else {
      drawWeapon(ctx, enemyLook.weapon, dx, 895 - bounce, 1, lt * 6 + d, 1.35);
    }
  }

  // Billowing dust clouds behind sprinting enemies
  for (let d = 0; d < 9; d++) {
    const dx = 680 + ((d * 175 + lt * 260) % 1240);
    const dy = 865 - (d % 3) * 48;
    drawDust(ctx, dx, dy, 44 + (d % 3) * 12, 0.42);
  }

  // 9 Panicked Enemy Soldiers sprinting wildly rightward!
  for (let i = 0; i < 9; i++) {
    const row = i % 3;
    const ex = 690 + (i * 128) + lt * (165 + row * 28);
    const ey = 720 + row * 88;
    if (lt >= RT[i]) {   // caught: trips forward, X_X, stays down while the rest run on
      const sc0 = 1.42 + row * 0.2; drawFalling(ctx, runX(i, RT[i]), ey, sc0, topple(lt - RT[i], 1), (x, y, s2) => drawSoldier(ctx, { x, y, scale: sc0, dir: 1, lookName: cfg.enemy_look, fallback: 'gaul', face: 'ko', pose: s2 && s2.pose === 'flail' ? 'hop' : 'idle', phase: lt * 4, hasShield: false, hasWeapon: false, shadow: false }), lt);
      continue;
    }
    drawSoldier(ctx, {
      x: ((ex - 550) % 1560) + 550,
      y: ey,
      scale: 1.42 + row * 0.2,
      dir: 1,
      lookName: cfg.enemy_look, fallback: 'gaul',
      face: i % 2 ? 'scream' : 'terrified',
      sweat: true,
      pose: 'run',
      phase: lt * 3.8 + i * 0.35,
      hasShield: false, hasWeapon: false
    });
  }

  // Left: 4 Triumphant Ally Soldiers chasing after them + raised banner
  const chaseShift = smooth(0, 4.8, lt) * 260;
  drawBanner(ctx, 130 + chaseShift, 755, allyLook, lt, 1, 1.15);
  for (let i = 0; i < 4; i++) {
    const row = i % 2;
    drawSoldier(ctx, {
      x: 175 + i * 115 + chaseShift,
      y: 770 + row * 92,
      scale: 1.62 + row * 0.2,
      dir: 1,
      lookName: cfg.ally_look, fallback: 'roman',
      face: i % 2 ? 'delight' : 'rage',
      pose: 'run',
      phase: lt * 3.0 + i * 0.3,
      cape: i === 3
    });
  }

  // Panicked speech bubble following fleeing crowd (0.9s+)
  if (lt >= 0.9) {
    drawBubble(ctx, lerp(1120, 1460, smooth(0.9, 4.5, lt)), 445, cfg.bubble_text, popEase((lt - 0.9) / 0.28), 'down', 500);
  }

  // Optional Faction Tags
  if (cfg.ally_label) drawTag(ctx, cfg.ally_label, 330, 92, allyLook.tagCol, '#fef08a', 30);
  if (cfg.enemy_label) drawTag(ctx, cfg.enemy_label, 1520, 92, enemyLook.tagCol, '#ffffff', 30);
  if (cfg.fallen_counter) { const ft = RT.filter(isFinite), lf = lastFall(ft, lt); fallCounter(ctx, 1700, 330, downLabel(cfg.enemy_look, cfg), (+cfg.fallen_start || 0) + fallenCount(ft, lt) * Math.max(1, +cfg.fallen_per || 1), lf < 0 ? 9 : lt - lf); }

  // Huge Comic Stamp at 2.6s+
  if (lt >= 2.6) {
    drawStamp(ctx, cfg.stamp_text, W / 2, 215, popEase((lt - 2.6) / 0.28), '#dc2626', '#fef08a', -0.05);
  }

  ctx.restore();
}

export default {
  name: 'Battle Looks Pack',
  scenes: [
    {
      id: 'ambush_forest',
      name_vi: 'Phục Kích Rừng Rậm',
      dur: 5,
      doc: 'Enemy vanguard marches into a dark pine forest where hidden ally archers with glowing eyes unleash a dense arrow rain from every tree; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, bubble_text, stamp_text.',
      params: Object.assign({}, AMBUSH_DEFAULTS),
      render: render_ambush_forest,
    },
    {
      id: 'bridge_chokepoint',
      name_vi: 'Tử Thủ Cầu Đá (Nút Cổ Chai)',
      dur: 5,
      doc: 'Narrow arched stone bridge over a canyon river where an ally shield wall holds back a jammed enemy column with BONK impacts and enemies knocked into the river; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, clash_word, stamp_text. With musket looks on both sides (french vs russian) there are no shields: volleys with muzzle flashes and smoke, BANG! by default.',
      params: Object.assign({}, BRIDGE_DEFAULTS),
      render: render_bridge_chokepoint,
    },
    {
      id: 'battle_clash',
      name_vi: 'Giáp Chiến',
      dur: 4.8,
      doc: 'Two opposing battle lines collide in an open battlefield with a huge CLASH burst while the cartoon king reacts in a corner circle shifting from king_before to king_after; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, clash_text, king_before, king_after.',
      params: Object.assign({}, CLASH_DEFAULTS),
      render: render_battle_clash,
    },
    {
      id: 'retreat_stampede',
      name_vi: 'Vỡ Trận Tháo Chạy',
      dur: 4.8,
      doc: 'Enemy battle line shatters as panicked enemy troops drop their shields and weapons, trample each other, and sprint away in dust while ally soldiers chase them; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, bubble_text, stamp_text.',
      params: Object.assign({}, STAMPEDE_DEFAULTS),
      render: render_retreat_stampede,
    },
  ],
};
