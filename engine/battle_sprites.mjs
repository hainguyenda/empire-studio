// battle_sprites.mjs — Studio-grade Sprite Pre-baking & Shared FX for Empire Studio (1920x1080)
// Matches the char2d.mjs aesthetic (thick #2a1a1f ink, 3-step toon shading, crested helmets, shields, capes).
// Supports BOTH:
//   (A) Native app puppet pre-baking via setNativePuppetRenderer(fn)
//   (B) Built-in studio vector Roman/Rebel sprite baker (zero external dependencies, looks crisp out of the box)

export const INK = '#2a1a1f';

// --- Deterministic PRNG so renders are 100% reproducible across Playwright chunks ---
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, u) {
  return a + (b - a) * u;
}

export function easeOutBack(x) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function shadeHex(hex, factor = 0.72) {
  const c = String(hex || '#b91c1c').replace('#', '');
  const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

export function tintHex(hex, k = 0.25) {
  const c = String(hex || '#b91c1c').replace('#', '');
  const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * k));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * k));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * k));
  return `rgb(${r},${g},${b})`;
}

// --- OffscreenCanvas / HTMLCanvasElement factory (works in Browser & Playwright) ---
export function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// --- Optional Native Puppet Hook ---
let _nativePuppetDraw = null;
export function setNativePuppetRenderer(fn) {
  _nativePuppetDraw = typeof fn === 'function' ? fn : null;
}

// --- Studio-grade char2d-style Roman/Rebel Soldier & Hero Vector Renderer ---
// Drawn at local origin (0, 0) = feet center, total height ~220px at scale=1
export function drawStudioWarrior(ctx, opts = {}) {
  const {
    color = '#b91c1c',
    style = 'roman',      // 'roman' | 'rebel' | 'citizen'
    weapon = 'spear',     // 'spear' | 'sword' | 'none'
    action = 'march',     // 'march' | 'fight' | 'cheer' | 'idle' | 'fly'
    phase = 0,            // 0..1 animation phase
    isHero = false,
    face = 'angry',       // 'angry' | 'proud' | 'terrified' | 'evil' | 'delight' | 'strain' | 'sus'
    dir = 1,
    scale = 1,
  } = opts;

  const darkCol = shadeHex(color, 0.66);
  const lightCol = tintHex(color, 0.24);
  const p = phase * Math.PI * 2;

  ctx.save();
  ctx.scale(dir * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Ground shadow
  if (action !== 'fly') {
    ctx.fillStyle = 'rgba(20, 12, 16, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, isHero ? 42 : 30, isHero ? 11 : 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dynamic motion values
  const stride = action === 'march' ? Math.sin(p) : action === 'fight' ? Math.sin(p) * 0.65 : 0;
  const bob = action === 'march' ? Math.abs(Math.sin(p)) * -9
            : action === 'fight' ? Math.sin(p * 2) * -6
            : action === 'cheer' ? Math.abs(Math.sin(p)) * -14
            : Math.sin(p) * -2;
  const jab = action === 'fight' ? Math.max(0, Math.sin(p)) : 0;
  const bodyLean = action === 'fight' ? 0.12 + jab * 0.14
                 : action === 'march' ? 0.08
                 : action === 'fly' ? 0.45 : 0;

  // 1. FLOWING CAPE (behind body for heroes & elite troops)
  if (isHero || style === 'roman') {
    const capeLen = isHero ? 116 : 74;
    const flutter = Math.sin(p * 2 + 0.6) * (isHero ? 16 : 9);
    const capeCol = style === 'roman' ? color : darkCol;
    ctx.fillStyle = shadeHex(capeCol, 0.78);
    ctx.strokeStyle = INK;
    ctx.lineWidth = isHero ? 5.5 : 4.2;
    ctx.beginPath();
    ctx.moveTo(-10, -124 + bob);
    ctx.quadraticCurveTo(-48 - flutter * 0.5, -72 + bob, -64 - flutter, -124 + bob + capeLen);
    ctx.quadraticCurveTo(-30 - flutter * 0.3, -118 + bob + capeLen + 8, -4, -54 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 2. BENT-KNEE INK LEGS (char2d signature thick ink legs with sharp ankle L)
  const legW = isHero ? 10.5 : 8.5;
  ctx.strokeStyle = INK;
  ctx.lineWidth = legW;
  const drawLeg = (hipX, sgn, far) => {
    const swing = stride * 26 * sgn;
    const lift = action === 'march' ? Math.max(0, Math.sin(p + (sgn > 0 ? 0 : Math.PI))) * 15 : 0;
    const footX = hipX + swing;
    const footY = -lift;
    const kneeX = (hipX + footX) * 0.5 + 10;
    const kneeY = (-52 + bob + footY) * 0.5 - 4;
    ctx.beginPath();
    ctx.moveTo(hipX, -56 + bob);
    ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
    ctx.lineTo(footX + 14, footY);
    ctx.stroke();
  };
  drawLeg(-9, -1, true);
  drawLeg(9, 1, false);

  // Rotate torso & head slightly for lean
  ctx.save();
  ctx.translate(0, -56 + bob);
  ctx.rotate(bodyLean);

  // 3. BACK ARM + WEAPON (spear or sword)
  const armBaseX = 6, armBaseY = -58;
  const handX = action === 'fight' ? 38 + jab * 28
              : action === 'cheer' ? 30 + Math.sin(p) * 8
              : 28 + Math.sin(p) * 5;
  const handY = action === 'fight' ? -46 - jab * 14
              : action === 'cheer' ? -98 - Math.abs(Math.sin(p)) * 18
              : -36 + Math.cos(p) * 4;

  // Draw weapon behind/through hand
  if (weapon === 'spear') {
    const ang = action === 'fight' ? -0.14 - jab * 0.16 : -0.34 + Math.sin(p) * 0.04;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(ang);
    // Wooden shaft
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(84, 0); ctx.stroke();
    ctx.strokeStyle = '#9b6b3e';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-76, 0); ctx.lineTo(82, 0); ctx.stroke();
    // Leaf steel spearhead
    ctx.fillStyle = '#dde3ec';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(78, -9);
    ctx.lineTo(116, 0);
    ctx.lineTo(78, 9);
    ctx.lineTo(84, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Highlight glint on tip
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(86, -3); ctx.lineTo(106, -1); ctx.stroke();
    ctx.restore();
  } else if (weapon === 'sword') {
    const slash = action === 'fight' ? -1.15 + jab * 1.95 : -0.85;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(slash);
    // Blade
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-8, -92);
    ctx.lineTo(0, -108);
    ctx.lineTo(8, -92);
    ctx.lineTo(6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Blade ridge highlight
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-2, -18); ctx.lineTo(-2, -92); ctx.stroke();
    // Gold crossguard & grip
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(16, -8); ctx.stroke();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -8); ctx.stroke();
    ctx.restore();
  }

  // Arm curve
  ctx.strokeStyle = INK;
  ctx.lineWidth = isHero ? 9.5 : 7.8;
  ctx.beginPath();
  ctx.moveTo(armBaseX, armBaseY);
  ctx.quadraticCurveTo(armBaseX + 18, armBaseY + 14, handX, handY);
  ctx.stroke();
  // Round ink fist
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(handX, handY, isHero ? 8 : 6.5, 0, Math.PI * 2);
  ctx.fill();

  // 4. BEAN TORSO + ARMOR / TUNIC (3-step toon gradient)
  const torsoW = isHero ? 30 : 24;
  const torsoH = isHero ? 78 : 70;
  const grad = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
  if (style === 'roman') {
    grad.addColorStop(0, '#eef2f7');
    grad.addColorStop(0.5, '#cbd5e1');
    grad.addColorStop(1, '#7c8a9e');
  } else if (style === 'rebel') {
    grad.addColorStop(0, lightCol);
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, darkCol);
  } else {
    grad.addColorStop(0, tintHex(color, 0.25));
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, darkCol);
  }

  // Tunic skirt (pteruges) under armor
  if (style !== 'citizen') {
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-torsoW + 3, -12);
    ctx.lineTo(torsoW - 3, -12);
    ctx.lineTo(torsoW + 4, 10);
    ctx.lineTo(-torsoW - 4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Main bean torso
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = isHero ? 5.5 : 4.5;
  ctx.beginPath();
  ctx.moveTo(-torsoW + 4, -torsoH);
  ctx.bezierCurveTo(-torsoW - 4, -torsoH * 0.55, -torsoW - 2, -16, -torsoW + 6, -4);
  ctx.quadraticCurveTo(0, 4, torsoW - 6, -4);
  ctx.bezierCurveTo(torsoW + 2, -16, torsoW + 4, -torsoH * 0.55, torsoW - 4, -torsoH);
  ctx.quadraticCurveTo(0, -torsoH - 6, -torsoW + 4, -torsoH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armor details (Lorica Segmentata horizontal steel plates + gold belt)
  if (style === 'roman') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    for (let y = -torsoH + 18; y <= -22; y += 14) {
      ctx.beginPath();
      ctx.moveTo(-torsoW + 2, y);
      ctx.quadraticCurveTo(0, y + 4, torsoW - 2, y);
      ctx.stroke();
    }
    // Red shoulder mantle + gold belt
    ctx.fillStyle = color;
    ctx.fillRect(-torsoW + 3, -torsoH + 2, (torsoW - 3) * 2, 11);
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(-torsoW + 1, -18, (torsoW - 1) * 2, 10);
    ctx.strokeRect(-torsoW + 1, -18, (torsoW - 1) * 2, 10);
  } else if (style === 'rebel') {
    // Crossed leather chest straps + iron buckle
    ctx.strokeStyle = '#4a3222';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-torsoW + 6, -torsoH + 6); ctx.lineTo(torsoW - 6, -12);
    ctx.moveTo(torsoW - 6, -torsoH + 6); ctx.lineTo(-torsoW + 6, -12);
    ctx.stroke();
    ctx.fillStyle = '#d4a33a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, -torsoH * 0.5, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // 5. BIG EXPRESSIVE CHAR2D HEAD (white cartoon head + crescent shade)
  const headR = isHero ? 38 : 31;
  const headY = -torsoH - headR * 0.72;
  ctx.save();
  ctx.translate(2, headY);

  // Head silhouette (slightly egg-shaped like char2d 'rick')
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = isHero ? 5.8 : 4.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.04, headR * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cool right-side crescent shadow
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(180, 192, 212, 0.28)';
  ctx.beginPath();
  ctx.ellipse(headR * 0.42, headR * 0.14, headR * 0.95, headR * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Re-stroke head outline cleanly
  ctx.strokeStyle = INK;
  ctx.lineWidth = isHero ? 5.8 : 4.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.04, headR * 0.96, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Facial expression (facing slightly right)
  const fx = headR * 0.22;
  const ey = 2;
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  if (face === 'terrified' || action === 'fly') {
    // Wide scared eyes + screaming O mouth
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(fx - 8, ey - 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(fx + 10, ey - 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(fx - 7, ey - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 11, ey - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c94a5f';
    ctx.beginPath(); ctx.ellipse(fx + 2, ey + 15, 7, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (face === 'proud' || face === 'delight') {
    // Happy confident eyes + wide grin
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(fx - 8, ey, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 10, ey, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(fx - 10, ey + 11); ctx.quadraticCurveTo(fx + 2, ey + 24, fx + 15, ey + 10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Fierce angry war face (thick slanted V brows + shouting teeth)
    ctx.beginPath(); ctx.arc(fx - 8, ey + 1, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 10, ey + 1, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(fx - 16, ey - 9); ctx.lineTo(fx - 2, ey - 3);
    ctx.moveTo(fx + 18, ey - 9); ctx.lineTo(fx + 4, ey - 3);
    ctx.stroke();
    // Gritted teeth / battle cry mouth
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(fx - 9, ey + 10, 21, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 2, ey + 10); ctx.lineTo(fx - 2, ey + 20);
    ctx.moveTo(fx + 5, ey + 10); ctx.lineTo(fx + 5, ey + 20);
    ctx.stroke();
  }

  // 6. HELMET & PLUME CREST (Roman Galea vs Rebel Iron Helm)
  if (style === 'roman') {
    // Flowing crimson horsehair crest (big crest for hero, neat crest for soldiers)
    const crestH = isHero ? 26 : 16;
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-headR * 0.9, -headR * 0.65);
    ctx.bezierCurveTo(-headR * 0.7, -headR - crestH * 1.35, headR * 0.45, -headR - crestH * 1.15, headR * 0.72, -headR * 0.55);
    ctx.quadraticCurveTo(0, -headR * 0.92, -headR * 0.9, -headR * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Steel helmet dome
    const hGrad = ctx.createLinearGradient(-headR, -headR, headR, 0);
    hGrad.addColorStop(0, '#f1f5f9');
    hGrad.addColorStop(0.55, '#aeb8c6');
    hGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = hGrad;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, -4, headR * 1.07, Math.PI * 1.04, Math.PI * 1.96);
    ctx.lineTo(headR * 1.16, -9);
    ctx.quadraticCurveTo(0, -18, -headR * 1.12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold brow band & cheek guard
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-headR * 0.95, -11); ctx.quadraticCurveTo(0, -19, headR * 1.02, -12); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-headR * 0.52, -10); ctx.lineTo(-headR * 0.28, 12); ctx.lineTo(-headR * 0.66, 8); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (style === 'rebel') {
    // Dark iron Spartan/Gaul helm with curved ridge & horns/crest
    const hGrad = ctx.createLinearGradient(-headR, -headR, headR, 0);
    hGrad.addColorStop(0, '#7c8594');
    hGrad.addColorStop(0.5, '#475569');
    hGrad.addColorStop(1, '#1e293b');
    if (isHero) {
      // Mohawk crest for Rebel Boss Clodius
      ctx.fillStyle = color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-headR * 0.75, -headR * 0.7);
      ctx.quadraticCurveTo(-headR * 0.1, -headR - 30, headR * 0.65, -headR * 0.6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, -4, headR * 1.06, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(0, -12, -headR * 1.06, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Nose guard
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.roundRect(fx - 3, -11, 8, 16, 3); ctx.fill(); ctx.stroke();
  }
  ctx.restore(); // end head

  // 7. SHIELD IN FRONT (Roman rectangular Scutum vs Rebel round iron-rimmed buckler)
  if (style === 'roman') {
    const shX = 16 + jab * 6, shY = -36;
    const sw = isHero ? 34 : 26, sh = isHero ? 74 : 58;
    ctx.save();
    ctx.translate(shX, shY);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.roundRect(-sw * 0.5, -sh * 0.5, sw, sh, 8);
    ctx.fill();
    ctx.stroke();
    // Gold border & Roman wing-bolt motif
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.2;
    ctx.strokeRect(-sw * 0.5 + 4, -sh * 0.5 + 4, sw - 8, sh - 8);
    ctx.beginPath();
    ctx.moveTo(-sw * 0.28, -sh * 0.3); ctx.lineTo(sw * 0.28, sh * 0.3);
    ctx.moveTo(sw * 0.28, -sh * 0.3); ctx.lineTo(-sw * 0.28, sh * 0.3);
    ctx.stroke();
    // Center bronze boss
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, 0, isHero ? 8 : 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (style === 'rebel') {
    const shX = 15 + jab * 6, shY = -36;
    const sr = isHero ? 32 : 24;
    ctx.save();
    ctx.translate(shX, shY);
    ctx.fillStyle = darkCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.beginPath(); ctx.ellipse(0, 0, sr * 0.62, sr, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, sr * 0.44, sr * 0.76, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end torso lean
  ctx.restore(); // end root transform
}

// --- SPRITE SHEET PRE-BAKE CACHE ---
// Pre-bakes 8 animation frames per soldier variant once into OffscreenCanvas bitmaps.
// Drawing 45 soldiers per frame then takes < 0.8ms via ctx.drawImage().
const _spriteCache = new Map();

export function getSoldierStrip(opts = {}) {
  const {
    color = '#b91c1c',
    style = 'roman',
    weapon = 'spear',
    action = 'march',
    frames = 8,
    dir = 1,
  } = opts;
  const key = `${style}|${color}|${weapon}|${action}|${dir}|${frames}`;
  if (_spriteCache.has(key)) return _spriteCache.get(key);

  const fw = 240, fh = 260;
  const list = [];
  for (let i = 0; i < frames; i++) {
    const cv = makeCanvas(fw, fh);
    const c = cv.getContext('2d');
    const phase = i / frames;
    c.save();
    c.translate(fw * 0.48, fh * 0.88);
    drawStudioWarrior(c, {
      color,
      style,
      weapon,
      action,
      phase,
      isHero: false,
      face: action === 'fight' ? 'angry' : 'angry',
      dir,
      scale: 0.92,
    });
    c.restore();
    list.push({ canvas: cv, w: fw, h: fh, anchorX: fw * 0.48, anchorY: fh * 0.88 });
  }
  _spriteCache.set(key, list);
  return list;
}

export function stampSoldier(ctx, strip, x, y, scale, phase01, alpha = 1) {
  const idx = Math.floor(((phase01 % 1) + 1) % 1 * strip.length) % strip.length;
  const f = strip[idx];
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(f.canvas, x - f.anchorX * scale, y - f.anchorY * scale, f.w * scale, f.h * scale);
  ctx.restore();
}

// --- HERO DRAWING BRIDGE ---
// Uses the app's native char2d puppet renderer if provided in state.drawCharacter;
// falls back seamlessly to drawStudioWarrior so it NEVER looks like stick circles.
export function drawHeroOrFallback(ctx, state, charObj, x, y, opts = {}) {
  const { scale = 1, dir = 1, color = '#b91c1c', style = 'roman', weapon = 'sword', action = 'fight', phase = 0 } = opts;
  const nativeFn = (state && (state.drawCharacter || state.renderPuppet)) || _nativePuppetDraw;
  if (typeof nativeFn === 'function' && charObj) {
    try {
      ctx.save();
      const handled = nativeFn(ctx, charObj, x, y, { scale, dir, weapon, action, phase });
      ctx.restore();
      if (handled !== false) return;
    } catch (_) {
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(x, y);
  drawStudioWarrior(ctx, {
    color,
    style,
    weapon,
    action,
    phase,
    isHero: true,
    face: (charObj && charObj.face) || 'angry',
    dir,
    scale,
  });
  ctx.restore();
}

// --- SHARED CINEMATIC OVERLAYS ---

// 1. Slanted Comic Stamp Banner (e.g., "CLASH!", "HOLD THE LINE!", "EXCEEDS EXPECTATIONS")
export function drawStampBanner(ctx, W, text, progress, opts = {}) {
  if (!text) return;
  const { y = 135, bg = '#b91c1c', fg = '#fef08a', angle = -0.04 } = opts;
  const pop = progress < 0.16 ? easeOutBack(progress / 0.16) : 1;
  ctx.save();
  ctx.translate(W * 0.5, y);
  ctx.rotate(angle);
  ctx.scale(pop, pop);

  ctx.font = '900 54px "Impact", "Arial Black", system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = tw + 68, bh = 82;

  // Hard comic shadow
  ctx.fillStyle = 'rgba(20,10,14,0.55)';
  ctx.beginPath(); ctx.roundRect(-bw / 2 + 8, -bh / 2 + 8, bw, bh, 12); ctx.fill();

  // Main plate
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 12); ctx.fill(); ctx.stroke();

  // Inner gold trim
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.strokeRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16);

  // Text
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.strokeText(text, 0, 3);
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

// 2. Corner Reaction Portrait (Picture-in-Picture King / Envoy / Rebel meme face)
export function drawCornerPortrait(ctx, state, charObj, W, opts = {}) {
  if (!charObj) return;
  const { x = W - 260, y = 42, w = 220, h = 210, label = '' } = opts;
  ctx.save();

  // Comic drop shadow
  ctx.fillStyle = 'rgba(18, 10, 15, 0.5)';
  ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w, h, 18); ctx.fill();

  // Radial panic/glory background inside frame
  const grad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 16, x + w * 0.5, y + h * 0.5, w * 0.8);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.65, '#f59e0b');
  grad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();

  // Clip portrait inside box
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 14); ctx.clip();

  // Speedlines inside PiP
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5 + Math.cos(a) * 45, y + h * 0.5 + Math.sin(a) * 45);
    ctx.lineTo(x + w * 0.5 + Math.cos(a) * 180, y + h * 0.5 + Math.sin(a) * 180);
    ctx.stroke();
  }

  // Try native portrait hook first, else draw crisp studio close-up
  const portraitFn = state && (state.drawPortrait || state.drawCharacter);
  let drewNative = false;
  if (typeof portraitFn === 'function') {
    try {
      const r = portraitFn(ctx, charObj, x + w * 0.5, y + h * 1.48, { scale: 1.55, dir: 1, closeup: true });
      if (r !== false) drewNative = true;
    } catch (_) {}
  }
  if (!drewNative) {
    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 1.38);
    drawStudioWarrior(ctx, {
      color: charObj.who === 'rebel' ? '#6b46c1' : '#b91c1c',
      style: charObj.who === 'rebel' ? 'rebel' : 'roman',
      weapon: 'none',
      action: 'idle',
      isHero: true,
      face: charObj.face || 'strain',
      scale: 1.55,
    });
    ctx.restore();
  }
  ctx.restore(); // end clip

  // Outer thick ink border
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();

  // Name badge at bottom of PiP
  const tag = label || String(charObj.who || 'EMPEROR').toUpperCase();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.roundRect(x + 18, y + h - 22, w - 36, 30, 8); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, x + w * 0.5, y + h - 7);
  ctx.restore();
}

// 3. Detailed Arrow with wooden shaft, steel tip, and white fletching feathers
export function drawArrow(ctx, x, y, angle, len = 62) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Shaft outline + wood fill
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(-len * 0.5, 0); ctx.lineTo(len * 0.5, 0); ctx.stroke();
  ctx.strokeStyle = '#b47b48';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(-len * 0.5, 0); ctx.lineTo(len * 0.5, 0); ctx.stroke();
  // Iron tip
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(len * 0.44, -6);
  ctx.lineTo(len * 0.65, 0);
  ctx.lineTo(len * 0.44, 6);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // White fletching feathers
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0); ctx.lineTo(-len * 0.64, -7); ctx.lineTo(-len * 0.36, -5); ctx.lineTo(-len * 0.28, 0);
  ctx.lineTo(-len * 0.36, 5); ctx.lineTo(-len * 0.64, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// 4. Roman Vexillum / SPQR Banner Flag (animated wave)
export function drawRomanBanner(ctx, x, y, t, text = 'SPQR', color = '#b91c1c', scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Pole
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -175); ctx.stroke();
  ctx.strokeStyle = '#9b6b3e';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -175); ctx.stroke();

  // Golden Aquila Eagle topper
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-24, -184); ctx.quadraticCurveTo(0, -198, 24, -184);
  ctx.lineTo(14, -172); ctx.lineTo(-14, -172); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Crossbar
  ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-44, -162); ctx.lineTo(44, -162); ctx.stroke();
  ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-42, -162); ctx.lineTo(42, -162); ctx.stroke();

  // Waving cloth banner
  const w1 = Math.sin(t * 5.2 + x * 0.01) * 9;
  const w2 = Math.cos(t * 4.4 + x * 0.01) * 7;
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-38, -160);
  ctx.lineTo(38, -160);
  ctx.quadraticCurveTo(42 + w1, -120, 36 + w2, -74);
  ctx.lineTo(w2, -62);
  ctx.lineTo(-36 + w2, -74);
  ctx.quadraticCurveTo(-34 + w1, -120, -38, -160);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Gold border + SPQR letters
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-30, -152); ctx.lineTo(30, -152);
  ctx.moveTo(-28 + w2, -82); ctx.lineTo(28 + w2, -82);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w1 * 0.35, -118);
  ctx.restore();
}

// 5. Starburst Spark + Shockwave Ring (for sword clashes & impacts)
export function drawClashSpark(ctx, x, y, intensity = 1) {
  if (intensity <= 0.05) return;
  ctx.save();
  ctx.translate(x, y);
  const r = 46 * intensity;

  // Shockwave ring
  ctx.strokeStyle = `rgba(254, 240, 138, ${0.85 * intensity})`;
  ctx.lineWidth = 6 * intensity;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.stroke();

  // 8-point comic starburst
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? r * 1.15 : r * 0.38;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hot white core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
