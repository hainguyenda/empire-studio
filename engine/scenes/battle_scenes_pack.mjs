// engine/scenes/battle_scenes_pack.mjs
// Self-contained 1920x1080 (16:9) 2D Vector + Sprite Pre-baking Renderer
// for: army_march, battle_clash, battle_topdown, village_market, war_camp

const W = 1920;
const H = 1080;
const INK = '#2a1a1f';

const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
const lerp = (a, b, u) => a + (b - a) * u;
const smoothstep = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const easeOutBack = (u) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
function seeded(seed) {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  if (w < 0) { x += w; w = -w; }   // left-facing weapons pass a negative width
  if (h < 0) { y += h; h = -h; }
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// =============================================================================
// 1. VECTOR 2D PUPPET & MEME FACE DRAWER (GROUND-ORIGIN AT FEET)
// =============================================================================
function drawFace(ctx, face, cx, cy, R, dir = 1) {
  ctx.save();
  ctx.translate(cx + dir * R * 0.14, cy);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const exL = -R * 0.28;
  const exR = R * 0.24;
  const ey = -R * 0.08;
  const my = R * 0.26;

  if (face === 'angry' || face === 'rage') {
    ctx.lineWidth = Math.max(3, R * 0.12);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.18, ey - R * 0.24);
    ctx.lineTo(exL + R * 0.14, ey - R * 0.06);
    ctx.moveTo(exR + R * 0.18, ey - R * 0.24);
    ctx.lineTo(exR - R * 0.14, ey - R * 0.06);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
    ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = face === 'rage' ? '#7f1d1d' : '#ffffff';
    ctx.lineWidth = Math.max(2.5, R * 0.08);
    roundRect(ctx, -R * 0.32, my - R * 0.06, R * 0.64, face === 'rage' ? R * 0.32 : R * 0.2, R * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-R * 0.26, my - R * 0.04, R * 0.52, R * 0.09);
  } else if (face === 'ko') {
    ctx.lineWidth = Math.max(2.4, R * 0.08);
    [exL, exR].forEach((ex) => {
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4; a += 0.35) {
        const rr = (a / (Math.PI * 4)) * R * 0.18;
        const px = ex + Math.cos(a) * rr;
        const py = ey + Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-R * 0.24, my + R * 0.05);
    ctx.quadraticCurveTo(0, my - R * 0.05, R * 0.24, my + R * 0.05);
    ctx.stroke();
  } else if (face === 'terrified' || face === 'scream') {
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = Math.max(2.5, R * 0.08);
    ctx.beginPath();
    ctx.ellipse(exL, ey, R * 0.16, R * 0.21, 0, 0, Math.PI * 2);
    ctx.ellipse(exR, ey, R * 0.16, R * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2);
    ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, my + R * 0.12, R * 0.22, R * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (face === 'troll') {
    ctx.lineWidth = Math.max(2.6, R * 0.09);
    ctx.beginPath();
    ctx.moveTo(exL - R * 0.18, ey - R * 0.16);
    ctx.quadraticCurveTo(exL, ey - R * 0.28, exL + R * 0.16, ey - R * 0.14);
    ctx.moveTo(exR - R * 0.16, ey - R * 0.14);
    ctx.quadraticCurveTo(exR, ey - R * 0.28, exR + R * 0.18, ey - R * 0.16);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-R * 0.42, my - R * 0.06);
    ctx.quadraticCurveTo(0, my + R * 0.1, R * 0.42, my - R * 0.1);
    ctx.quadraticCurveTo(R * 0.32, my + R * 0.34, 0, my + R * 0.32);
    ctx.quadraticCurveTo(-R * 0.32, my + R * 0.34, -R * 0.42, my - R * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (face === 'delight' || face === 'proud') {
    ctx.lineWidth = Math.max(3, R * 0.105);
    ctx.beginPath();
    ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
    ctx.beginPath();
    ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(exL, ey, R * 0.09, 0, Math.PI * 2);
    ctx.arc(exR, ey, R * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(2.5, R * 0.085);
    ctx.beginPath();
    ctx.moveTo(-R * 0.18, my + R * 0.05);
    ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.2, my + R * 0.02);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDefaultSoldier(ctx, opts) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    dir = 1,
    primaryColor = '#b91c1c',
    secondaryColor = '#e2b13c',
    faction = 'ally', // 'ally' | 'enemy' | 'citizen'
    build = 'standard',
    weapon = 'spear', // 'spear' | 'sword' | 'axe' | 'torch' | 'none'
    shield = true,
    helmet = 'roman', // 'roman' | 'enemy' | 'crown' | 'none'
    cape = false,
    face = 'angry',
    phase = 0,
    mode = 'march' // 'march' | 'slash' | 'tumble' | 'cheer' | 'idle'
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (mode === 'tumble') {
    ctx.translate(0, -68);
    ctx.rotate(phase * Math.PI * 2 * (dir > 0 ? 1 : -1));
    ctx.translate(0, 68);
  }

  const wMul = build === 'chad' ? 1.24 : build === 'brute' ? 1.32 : 1.0;
  const hMul = build === 'chad' ? 1.08 : build === 'brute' ? 1.12 : 1.0;
  const torsoW = 24 * wMul;
  const torsoH = 44 * hMul;
  const legLen = 36 * hMul;
  const headR = 26;

  const cyc = phase * Math.PI * 2;
  let bob = 0;
  let lean = 0;
  let legA = 0;
  let legB = 0;
  let armFrontAng = -0.3;

  if (mode === 'march') {
    bob = Math.abs(Math.sin(cyc)) * -5.5;
    lean = 0.08 * dir;
    legA = Math.sin(cyc) * 0.55;
    legB = -Math.sin(cyc) * 0.55;
    armFrontAng = -0.25 + Math.sin(cyc) * 0.16;
  } else if (mode === 'slash') {
    bob = Math.sin(cyc * 2) * -4.0;
    const swing = Math.sin(cyc);
    lean = (0.12 + swing * 0.15) * dir;
    legA = 0.46;
    legB = -0.42;
    armFrontAng = -1.35 + (swing + 1) * 1.15;
  } else if (mode === 'cheer') {
    bob = Math.abs(Math.sin(cyc)) * -14;
    legA = Math.sin(cyc) * 0.22;
    legB = -Math.sin(cyc) * 0.22;
    armFrontAng = -2.35 + Math.sin(cyc * 2) * 0.25;
  } else if (mode === 'idle') {
    bob = Math.sin(cyc) * -2.0;
  }

  const hipY = -legLen + bob;
  const shoulderY = hipY - torsoH * 0.74;
  const headY = hipY - torsoH - headR * 0.72;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mode !== 'tumble') {
    ctx.fillStyle = 'rgba(20, 12, 16, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (cape) {
    const wave1 = Math.sin(cyc) * 10;
    ctx.fillStyle = primaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-dir * torsoW * 0.35, shoulderY - 2);
    ctx.quadraticCurveTo(-dir * (torsoW * 1.6 + 18), shoulderY + 22, -dir * (torsoW * 1.8 + 26), hipY + 26 + wave1);
    ctx.lineTo(-dir * (torsoW * 0.75 + 8), hipY + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const drawLeg = (angle, hipOffX) => {
    const hx = hipOffX;
    const hy = hipY + 2;
    const kneeX = hx + Math.sin(angle) * legLen * 0.54 + dir * 4;
    const kneeY = hy + Math.cos(angle) * legLen * 0.54;
    const footX = hx + Math.sin(angle * 0.85) * legLen;
    const footY = Math.min(0, hy + Math.cos(angle * 0.85) * legLen);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.lineTo(footX + dir * 12, footY);
    ctx.stroke();
  };

  drawLeg(legB, -dir * 6);
  drawLeg(legA, dir * 6);

  // Torso
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);

  ctx.fillStyle = primaryColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-torsoW * 0.84, -torsoH * 0.14);
  ctx.bezierCurveTo(-torsoW * 1.06, -torsoH * 0.55, -torsoW * 0.88, -torsoH, 0, -torsoH);
  ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.06, -torsoH * 0.55, torsoW * 0.84, -torsoH * 0.14);
  ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
  ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.84, -torsoH * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (faction === 'ally') {
    ctx.fillStyle = '#aeb4c2';
    roundRect(ctx, -torsoW * 0.76, -torsoH * 0.88, torsoW * 1.52, torsoH * 0.58, 9);
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.fillStyle = secondaryColor;
    ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
    ctx.strokeRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
  } else if (faction === 'enemy') {
    ctx.strokeStyle = '#4a3a2c';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.65, -torsoH * 0.88);
    ctx.lineTo(torsoW * 0.65, -torsoH * 0.25);
    ctx.stroke();
  }

  // Head
  const localHeadY = headY - hipY;
  ctx.save();
  ctx.translate(0, localHeadY);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.04, headR * 0.97, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawFace(ctx, face, 0, 2, headR, dir);

  if (helmet === 'roman') {
    ctx.fillStyle = primaryColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-dir * headR * 0.9, -headR * 0.65);
    ctx.quadraticCurveTo(0, -headR * 1.85, dir * headR * 0.95, -headR * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cfd5e2';
    ctx.beginPath();
    ctx.arc(0, -headR * 0.22, headR * 1.05, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (helmet === 'enemy') {
    ctx.fillStyle = '#4b5563';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, -headR * 0.24, headR * 1.04, Math.PI * 1.04, Math.PI * 1.96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (helmet === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-headR * 0.82, -headR * 0.62);
    ctx.lineTo(-headR * 0.95, -headR * 1.42);
    ctx.lineTo(0, -headR * 1.56);
    ctx.lineTo(headR * 0.95, -headR * 1.42);
    ctx.lineTo(headR * 0.82, -headR * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Front Arm + Weapon
  const shY = -torsoH * 0.72;
  const handX = dir * 24 + Math.cos(armFrontAng) * 14 * dir;
  const handY = shY + 14 + Math.sin(armFrontAng) * 18;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.8;
  ctx.beginPath();
  ctx.moveTo(dir * torsoW * 0.25, shY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  if (weapon === 'spear') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(mode === 'march' ? -0.52 * dir : 0.04 * dir);
    ctx.strokeStyle = '#a8683a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-dir * 34, 0);
    ctx.lineTo(dir * 52, 0);
    ctx.stroke();
    ctx.fillStyle = '#d9dde6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(dir * 46, -6);
    ctx.lineTo(dir * 68, 0);
    ctx.lineTo(dir * 46, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (weapon === 'sword' || weapon === 'axe') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(mode === 'slash' ? (armFrontAng + 0.5) * dir : -0.65 * dir);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, 0, -4, dir * 46, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (weapon === 'torch') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(dir * 12, -26);
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(dir * 14, -32, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(dir * 14, -32, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (shield) {
    ctx.save();
    ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
    ctx.fillStyle = faction === 'ally' ? primaryColor : '#4a3a2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// =============================================================================
// 2. SPRITE PRE-BAKING CACHE (12 FRAMES / SHEET)
// =============================================================================
const SPRITE_CACHE = new Map();
const FRAMES_PER_SHEET = 12;
const SHEET_FW = 190;
const SHEET_FH = 190;

export function getBakedSheet(key, drawFn) {
  if (SPRITE_CACHE.has(key)) return SPRITE_CACHE.get(key);
  const c = document.createElement('canvas');
  c.width = SHEET_FW * FRAMES_PER_SHEET;
  c.height = SHEET_FH;
  const g = c.getContext('2d');
  for (let i = 0; i < FRAMES_PER_SHEET; i++) {
    g.save();
    g.translate(i * SHEET_FW + SHEET_FW * 0.5, SHEET_FH - 24);
    drawFn(g, i / FRAMES_PER_SHEET);
    g.restore();
  }
  const entry = { canvas: c, fw: SHEET_FW, fh: SHEET_FH, frames: FRAMES_PER_SHEET };
  SPRITE_CACHE.set(key, entry);
  return entry;
}

function stampSheet(ctx, sheet, frameFloat, x, y, scale = 1, flipX = false) {
  const idx = ((Math.floor(frameFloat) % sheet.frames) + sheet.frames) % sheet.frames;
  const dw = sheet.fw * scale;
  const dh = sheet.fh * scale;
  ctx.save();
  ctx.translate(x, y);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(sheet.canvas, idx * sheet.fw, 0, sheet.fw, sheet.fh, -dw * 0.5, -dh + 24 * scale, dw, dh);
  ctx.restore();
}

// =============================================================================
// 3. FIVE NEW SCENE RENDERERS (1920x1080)
// =============================================================================

/**
 * SCENE A: army_march
 * params: { terrain?: "plains"|"mountain"|"desert"|"snow", faction_color?: "#b91c1c",
 *           soldier_count?: 28, direction?: 1|-1, morale?: "high"|"tired" }
 */
export function renderArmyMarch(ctx, params = {}, t = 0) {
  const terrain = params.terrain || 'plains';
  const color = params.faction_color || '#b91c1c';
  const count = clamp(params.soldier_count || 28, 8, 45);
  const dir = params.direction === -1 ? -1 : 1;
  const tired = params.morale === 'tired';

  const sheet = getBakedSheet(`march_${color}_${tired ? 'tired' : 'high'}`, (g, p) =>
    drawDefaultSoldier(g, {
      primaryColor: color,
      faction: 'ally',
      weapon: 'spear',
      shield: true,
      helmet: 'roman',
      face: tired ? 'terrified' : 'angry',
      dir: 1,
      phase: p,
      mode: 'march'
    })
  );

  // Sky & Terrain Palette
  const sky = ctx.createLinearGradient(0, 0, 0, 650);
  if (terrain === 'snow') {
    sky.addColorStop(0, '#1e293b');
    sky.addColorStop(1, '#cbd5e1');
  } else if (terrain === 'desert') {
    sky.addColorStop(0, '#7c2d12');
    sky.addColorStop(1, '#fed7aa');
  } else {
    sky.addColorStop(0, '#1e3a5f');
    sky.addColorStop(0.55, '#d97757');
    sky.addColorStop(1, '#fde68a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Parallax Hills
  const p1 = (t * 28 * dir) % 960;
  ctx.fillStyle = terrain === 'snow' ? '#94a3b8' : terrain === 'desert' ? '#d97706' : '#6b705c';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = -960; x <= W + 960; x += 480) {
    ctx.quadraticCurveTo(x - p1 + 240, 410, x - p1 + 480, 560);
  }
  ctx.lineTo(W, 680);
  ctx.lineTo(0, 680);
  ctx.closePath();
  ctx.fill();

  // Road
  ctx.fillStyle = terrain === 'snow' ? '#e2e8f0' : terrain === 'desert' ? '#eab308' : '#a6855c';
  ctx.fillRect(0, 660, W, H - 660);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.lineTo(W, 660);
  ctx.stroke();

  const speedMul = tired ? 0.55 : 1.0;
  const bounce = Math.abs(Math.sin(t * Math.PI / 0.45)) * -4.5;
  ctx.save();
  ctx.translate(0, bounce);

  for (let i = 0; i < count; i++) {
    const row = i % 3;
    const scale = row === 0 ? 0.82 : row === 1 ? 1.08 : 1.36;
    const y = row === 0 ? 685 : row === 1 ? 775 : 890;
    const speed = (row === 0 ? 95 : row === 1 ? 125 : 155) * speedMul;
    const span = W + 420;
    const baseX = seeded(i * 19.3) * span;
    const sx = ((baseX + t * speed * dir) % span + span) % span - 210;
    const frame = (t * 14 * speedMul + seeded(i * 7.1) * 12) % 12;
    stampSheet(ctx, sheet, frame, sx, y, scale, dir === -1);
  }

  // Hero Commander in foreground
  const heroX = clamp(420 + t * 110 * dir, 220, W - 220);
  drawDefaultSoldier(ctx, {
    x: heroX,
    y: 945,
    scale: 1.95,
    dir,
    primaryColor: color,
    faction: 'ally',
    build: 'chad',
    weapon: 'sword',
    shield: true,
    helmet: 'roman',
    cape: true,
    face: tired ? 'terrified' : 'angry',
    phase: (t * 1.45 * speedMul) % 1,
    mode: 'march'
  });

  ctx.restore();
}

/**
 * SCENE B: battle_clash
 * params: { ally_color?: "#b91c1c", enemy_color?: "#6b46c1", arrow_volley?: true,
 *           clash_at?: 1.2, intensity?: "heavy"|"rout" }
 */
export function renderBattleClash(ctx, params = {}, t = 0) {
  const allyCol = params.ally_color || '#b91c1c';
  const enemyCol = params.enemy_color || '#6b46c1';
  const impactT = params.clash_at ?? 1.2;

  const allySheet = getBakedSheet(`clash_ally_${allyCol}`, (g, p) =>
    drawDefaultSoldier(g, {
      primaryColor: allyCol,
      faction: 'ally',
      weapon: 'sword',
      shield: true,
      helmet: 'roman',
      face: 'rage',
      dir: 1,
      phase: p,
      mode: 'slash'
    })
  );
  const enemySheet = getBakedSheet(`clash_enemy_${enemyCol}`, (g, p) =>
    drawDefaultSoldier(g, {
      primaryColor: enemyCol,
      faction: 'enemy',
      weapon: 'axe',
      shield: true,
      helmet: 'enemy',
      face: 'rage',
      dir: -1,
      phase: p,
      mode: 'slash'
    })
  );
  const koSheet = getBakedSheet(`clash_ko_${enemyCol}`, (g, p) =>
    drawDefaultSoldier(g, {
      primaryColor: enemyCol,
      faction: 'enemy',
      weapon: 'none',
      shield: false,
      helmet: 'enemy',
      face: 'ko',
      dir: -1,
      phase: p,
      mode: 'tumble'
    })
  );

  let zoom = 1.0;
  let sx = 0;
  let sy = 0;
  if (t >= impactT) {
    const dt = t - impactT;
    zoom = 1.0 + 0.13 * Math.exp(-dt * 4.0);
    const amp = dt < 0.7 ? 20 * (1 - dt / 0.7) : 2.5;
    sx = Math.sin(t * 78) * amp;
    sy = Math.cos(t * 64) * amp * 0.7;
  }

  ctx.save();
  ctx.translate(W / 2 + sx, H / 2 + sy);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H / 2);

  // Sunset war sky + muddy battlefield
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#2b1024');
  sky.addColorStop(0.5, '#9a3412');
  sky.addColorStop(1, '#f59e0b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#594731';
  ctx.fillRect(0, 630, W, H - 630);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 630);
  ctx.lineTo(W, 630);
  ctx.stroke();

  const chargeP = smoothstep(0, impactT, t);
  const meleeT = Math.max(0, t - impactT);

  // 44 Soldiers across 3 depth rows
  for (let row = 0; row < 3; row++) {
    const y = row === 0 ? 675 : row === 1 ? 780 : 905;
    const scale = row === 0 ? 0.85 : row === 1 ? 1.15 : 1.42;
    for (let i = 0; i < 7; i++) {
      const push = meleeT > 0 ? Math.sin(meleeT * 5.2 + i) * 18 : 0;
      const ax = lerp(-150 + i * 75, 420 + i * 68, chargeP) + push;
      const ex = lerp(W + 150 - i * 75, 1500 - i * 68, chargeP) - push;
      stampSheet(ctx, allySheet, (t * 17 + i * 1.7) % 12, ax, y, scale, false);
      stampSheet(ctx, enemySheet, (t * 17 + i * 2.3) % 12, ex, y, scale, false);
    }
  }

  // Hero Duel in foreground
  const heroMode = meleeT > 0 ? 'slash' : 'march';
  drawDefaultSoldier(ctx, {
    x: lerp(240, 845, chargeP) + (meleeT > 0 ? Math.sin(meleeT * 6.5) * 16 : 0),
    y: 955,
    scale: 2.05,
    dir: 1,
    primaryColor: allyCol,
    faction: 'ally',
    build: 'chad',
    weapon: 'sword',
    shield: true,
    helmet: 'roman',
    cape: true,
    face: 'rage',
    phase: (t * 1.9) % 1,
    mode: heroMode
  });
  drawDefaultSoldier(ctx, {
    x: lerp(W - 240, 1075, chargeP) - (meleeT > 0 ? Math.sin(meleeT * 6.5) * 16 : 0),
    y: 955,
    scale: 2.1,
    dir: -1,
    primaryColor: enemyCol,
    faction: 'enemy',
    build: 'brute',
    weapon: 'axe',
    shield: true,
    helmet: 'enemy',
    cape: true,
    face: 'rage',
    phase: (t * 1.9 + 0.45) % 1,
    mode: heroMode
  });

  // Parabolic Arrows
  if (params.arrow_volley !== false) {
    for (let i = 0; i < 24; i++) {
      const fromLeft = i % 2 === 0;
      const u = (t - seeded(i * 3.1) * 1.1) / 0.85;
      if (u < 0 || u > 1) continue;
      const x0 = fromLeft ? 120 : W - 120;
      const x1 = fromLeft ? 1150 + seeded(i * 7) * 600 : 170 + seeded(i * 7) * 600;
      const ax = lerp(x0, x1, u);
      const ay = 680 - Math.sin(u * Math.PI) * 260;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax - (fromLeft ? 28 : -28), ay + 12);
      ctx.lineTo(ax, ay);
      ctx.stroke();
    }
  }

  // Knocked-flying Enemy Soldier every 1.1s after impact
  if (meleeT > 0.2) {
    const slot = Math.floor(meleeT / 1.1);
    const dt = meleeT - slot * 1.1;
    if (dt < 0.95) {
      const rx = 1000 + dt * 620;
      const ry = 820 - dt * 580 + 0.5 * 1100 * dt * dt;
      stampSheet(ctx, koSheet, dt * 16, rx, ry, 1.3, false);
    }
  }

  ctx.restore();
}

/**
 * SCENE C: battle_topdown
 * params: { ally: {color: "#b91c1c", count: 4200}, enemy: {color: "#6b46c1", count: 6000},
 *           phase?: "clash"|"flank"|"rout", fire_attack?: true }
 */
export function renderBattleTopdown(ctx, params = {}, t = 0) {
  const allyCol = params.ally?.color || '#dc2626';
  const enemyCol = params.enemy?.color || '#7c3aed';
  const phase = params.phase || 'clash';
  const isRout = phase === 'rout' || t > 2.6;

  // Stylized Tactical Map Ground + River + Stone Bridge
  ctx.fillStyle = '#738d58';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#bfa074';
  ctx.fillRect(0, 490, W, 130);

  ctx.fillStyle = '#2b6cb0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(860, 0);
  ctx.lineTo(1040, 0);
  ctx.lineTo(1000, H);
  ctx.lineTo(820, H);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stone Bridge
  ctx.fillStyle = '#d6cfc2';
  roundRect(ctx, 815, 478, 250, 154, 10);
  ctx.fill();
  ctx.stroke();

  // 360 Instanced Units (170 Ally East, 190 Enemy West)
  const routDist = isRout ? Math.max(0, t - 2.6) * 260 : 0;
  for (let i = 0; i < 360; i++) {
    const isAlly = i < 170;
    const idx = isAlly ? i : i - 170;
    const col = idx % 15;
    const row = Math.floor(idx / 15);
    let ux = isAlly ? 1050 + col * 24 : 780 - col * 24;
    let uy = 310 + row * 22 + (seeded(i * 3.7) - 0.5) * 6;

    if (isAlly) {
      ux -= isRout ? Math.min(280, routDist * 0.85) : 35 * smoothstep(0, 2, t);
    } else {
      ux += isRout ? -routDist * (0.7 + seeded(i * 9.1) * 0.6) : 35 * smoothstep(0, 2, t);
      if (isRout) uy += (seeded(i * 5.3) - 0.5) * routDist * 0.7;
    }

    if (ux < -20 || ux > W + 20) continue;
    ctx.fillStyle = isAlly ? allyCol : enemyCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ux, uy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Fire Flank Attack Effect
  if (params.fire_attack && t > 1.6) {
    const fires = [
      { x: 310, y: 390, r: 68 },
      { x: 250, y: 540, r: 80 },
      { x: 320, y: 690, r: 72 }
    ];
    for (let i = 0; i < fires.length; i++) {
      const f = fires[i];
      const pulse = Math.sin(t * 20 + i) * 10;
      ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Balance of Power Top Bar
  const allyN = params.ally?.count ?? 4200;
  const enemyN = Math.round((params.enemy?.count ?? 6000) * (isRout ? 0.25 : 0.9));
  const ratio = allyN / Math.max(1, allyN + enemyN);
  ctx.fillStyle = 'rgba(15,17,23,0.88)';
  ctx.strokeStyle = '#e2b13c';
  ctx.lineWidth = 4;
  roundRect(ctx, 410, 34, 1100, 92, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = enemyCol;
  roundRect(ctx, 440, 82, 1040, 26, 10);
  ctx.fill();
  ctx.fillStyle = allyCol;
  roundRect(ctx, 440, 82, 1040 * ratio, 26, 10);
  ctx.fill();
}

/**
 * SCENE D: village_market
 * params: { mood?: "prosperous"|"famine"|"riot", crowd_count?: 8 }
 */
export function renderVillageMarket(ctx, params = {}, t = 0) {
  const mood = params.mood || 'prosperous';
  const crowd = clamp(params.crowd_count || 8, 3, 14);

  // Sky changes by mood
  const sky = ctx.createLinearGradient(0, 0, 0, 580);
  if (mood === 'prosperous') {
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#fef9c3');
  } else if (mood === 'famine') {
    sky.addColorStop(0, '#475569');
    sky.addColorStop(1, '#94a3b8');
  } else {
    sky.addColorStop(0, '#1f1218');
    sky.addColorStop(1, '#9a3412');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Town buildings & stalls
  for (let i = 0; i < 6; i++) {
    const bx = i * 330 - (t * 25) % 330;
    ctx.fillStyle = mood === 'famine' ? '#94a3b8' : '#f5ebe0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(bx + 20, 330, 280, 350);
    ctx.strokeRect(bx + 20, 330, 280, 350);

    ctx.fillStyle = mood === 'famine' ? '#475569' : '#c2410c';
    ctx.beginPath();
    ctx.moveTo(bx + 6, 335);
    ctx.lineTo(bx + 160, 230);
    ctx.lineTo(bx + 314, 335);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Plaza Ground
  ctx.fillStyle = mood === 'famine' ? '#78716c' : '#d6ccc2';
  ctx.fillRect(0, 675, W, H - 675);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 675);
  ctx.lineTo(W, 675);
  ctx.stroke();

  // Citizens
  const palette = ['#e2b13c', '#059669', '#2563eb', '#d97706', '#b91c1c'];
  for (let i = 0; i < crowd; i++) {
    const cx = 180 + i * (1560 / crowd);
    const cy = i % 2 === 0 ? 895 : 805;
    const scale = i % 2 === 0 ? 1.45 : 1.15;
    drawDefaultSoldier(ctx, {
      x: cx,
      y: cy,
      scale,
      dir: i % 2 === 0 ? 1 : -1,
      primaryColor: mood === 'famine' ? '#64748b' : palette[i % palette.length],
      faction: 'citizen',
      helmet: 'none',
      shield: false,
      weapon: mood === 'riot' ? 'torch' : 'none',
      face: mood === 'prosperous' ? 'delight' : mood === 'famine' ? 'terrified' : 'rage',
      phase: (t * (mood === 'famine' ? 0.5 : 1.8) + i * 0.23) % 1,
      mode: mood === 'prosperous' ? 'cheer' : mood === 'riot' ? 'slash' : 'idle'
    });
  }
}

/**
 * SCENE E: war_camp
 * params: { lighting?: "night"|"dawn", soldier_count?: 5 }
 */
export function renderWarCamp(ctx, params = {}, t = 0) {
  const isDawn = params.lighting === 'dawn';
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, isDawn ? '#1e293b' : '#090d16');
  sky.addColorStop(1, isDawn ? '#d97706' : '#1e1b4b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Ground
  ctx.fillStyle = isDawn ? '#4d5d3c' : '#1f2937';
  ctx.fillRect(0, 635, W, H - 635);

  // Command Tent + Soldier Tents
  const tents = [
    { x: 360, y: 650, w: 380, h: 250, col: '#991b1b' },
    { x: 1480, y: 645, w: 300, h: 200, col: '#7f1d1d' },
    { x: 1730, y: 640, w: 240, h: 165, col: '#7f1d1d' }
  ];
  for (const tn of tents) {
    ctx.fillStyle = tn.col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tn.x - tn.w / 2, tn.y);
    ctx.lineTo(tn.x, tn.y - tn.h);
    ctx.lineTo(tn.x + tn.w / 2, tn.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Animated Central Campfire
  const fx = 960;
  const fy = 820;
  const flicker = Math.sin(t * 22) * 14;
  ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
  ctx.beginPath();
  ctx.arc(fx, fy - 30, 210 + flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(fx, fy - 24, 42 + flicker * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(fx, fy - 20, 22 + flicker * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Guards & Commander around campfire
  drawDefaultSoldier(ctx, {
    x: 740,
    y: 885,
    scale: 1.75,
    dir: 1,
    primaryColor: '#b91c1c',
    faction: 'ally',
    build: 'chad',
    weapon: 'sword',
    shield: true,
    helmet: 'roman',
    cape: true,
    face: 'angry',
    phase: (t * 0.7) % 1,
    mode: 'idle'
  });
  drawDefaultSoldier(ctx, {
    x: 1180,
    y: 885,
    scale: 1.7,
    dir: -1,
    primaryColor: '#b91c1c',
    faction: 'ally',
    weapon: 'spear',
    shield: true,
    helmet: 'roman',
    face: 'angry',
    phase: (t * 0.7 + 0.4) % 1,
    mode: 'idle'
  });
}

// =============================================================================
// 4. UNIFIED DISPATCHER FOR THE PLAYER LOOP
// =============================================================================
export const NEW_BATTLE_SCENES = new Set([
  'army_march',
  'battle_clash',
  'battle_topdown',
  'village_market',
  'war_camp'
]);

export function renderBattleScene(ctx, sceneId, params = {}, localTimeSec = 0) {
  switch (sceneId) {
    case 'army_march':
      renderArmyMarch(ctx, params, localTimeSec);
      return true;
    case 'battle_clash':
      renderBattleClash(ctx, params, localTimeSec);
      return true;
    case 'battle_topdown':
      renderBattleTopdown(ctx, params, localTimeSec);
      return true;
    case 'village_market':
      renderVillageMarket(ctx, params, localTimeSec);
      return true;
    case 'war_camp':
      renderWarCamp(ctx, params, localTimeSec);
      return true;
    default:
      return false;
  }
}
