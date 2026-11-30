// scenes/army_march.mjs — Cinematic 16:9 Roman Army March (3-layer parallax + aqueduct + SPQR flags + dust)
import {
  INK, mulberry32, shadeHex, getSoldierStrip, stampSoldier,
  drawHeroOrFallback, drawRomanBanner
} from '../battle_sprites.mjs';

export const id = 'army_march';

const TERRAINS = {
  plains:   { sky: ['#1e3a5f', '#e07a3c', '#f7c873'], sun: '#fff3c4', mtn: '#4a5568', hill: '#5c7344', ground: ['#a88254', '#7d5b34'], dust: 'rgba(218, 190, 145, 0.55)' },
  mountain: { sky: ['#1f2937', '#64748b', '#cbd5e1'], sun: '#f8fafc', mtn: '#334155', hill: '#475569', ground: ['#78716c', '#57534e'], dust: 'rgba(203, 213, 225, 0.45)' },
  desert:   { sky: ['#2563eb', '#f59e0b', '#fde68a'], sun: '#ffffff', mtn: '#b45309', hill: '#d97706', ground: ['#e5b567', '#b88339'], dust: 'rgba(243, 210, 140, 0.6)' },
  snow:     { sky: ['#1e293b', '#64748b', '#e2e8f0'], sun: '#f1f5f9', mtn: '#475569', hill: '#94a3b8', ground: ['#e2e8f0', '#cbd5e1'], dust: 'rgba(255, 255, 255, 0.7)' },
};

function drawAqueduct(ctx, W, horizonY, scrollX) {
  const span = 140;
  const startX = -((scrollX % span) + span) % span - span;
  const topY = horizonY - 118;

  ctx.save();
  ctx.fillStyle = '#9c8c74';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;

  // Top water channel
  ctx.fillRect(0, topY, W, 24);
  ctx.beginPath(); ctx.moveTo(0, topY); ctx.lineTo(W, topY); ctx.moveTo(0, topY + 24); ctx.lineTo(W, topY + 24); ctx.stroke();

  // Arches & piers
  for (let x = startX; x < W + span; x += span) {
    // Pier
    ctx.fillStyle = '#8b7b63';
    ctx.fillRect(x, topY + 24, 34, 100);
    ctx.strokeRect(x, topY + 24, 34, 100);
    // Arch bridge
    ctx.fillStyle = '#9c8c74';
    ctx.beginPath();
    ctx.moveTo(x + 34, topY + 24);
    ctx.lineTo(x + span, topY + 24);
    ctx.lineTo(x + span, topY + 68);
    ctx.arc(x + 34 + (span - 34) * 0.5, topY + 68, (span - 34) * 0.5, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx, state = {}) {
  const W = state.W || 1920, H = state.H || 1080;
  const t = state.t || 0;
  const p = state.params || {};
  const terrain = TERRAINS[p.terrain] || TERRAINS.plains;
  const dir = p.direction === -1 ? -1 : 1;
  const color = p.faction_color || '#b91c1c';
  const count = Math.max(12, Math.min(48, p.soldier_count || 28));
  const bannerText = p.banner_text || 'SPQR';
  const speed = p.morale === 'tired' ? 95 : 155;

  // Subtle camera marching bob
  const camBob = Math.sin(t * 9.5) * 3.5;

  ctx.save();
  ctx.translate(0, camBob);

  // 1. MULTI-STOP SUNRISE SKY
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
  skyGrad.addColorStop(0, terrain.sky[0]);
  skyGrad.addColorStop(0.58, terrain.sky[1]);
  skyGrad.addColorStop(1, terrain.sky[2]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, -10, W, H * 0.58);

  // Glowing sun disc + atmospheric halo
  const sunX = W * 0.76, sunY = H * 0.25;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 290);
  sunGlow.addColorStop(0, terrain.sun);
  sunGlow.addColorStop(0.32, 'rgba(255, 224, 150, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath(); ctx.arc(sunX, sunY, 290, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = terrain.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 54, 0, Math.PI * 2); ctx.fill();

  // Drifting stylized clouds (0.08x parallax)
  ctx.fillStyle = 'rgba(255, 245, 225, 0.38)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 390 - t * 14 * dir) % (W + 400) + W + 400) % (W + 400) - 200;
    const cy = 90 + (i % 3) * 58;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 55, cy - 12, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 50, cy + 5, 65, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const horizonY = H * 0.53;

  // 2. DISTANT JAGGED MOUNTAIN RANGE (0.14x parallax)
  ctx.fillStyle = terrain.mtn;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  const mStep = 220;
  const mOff = -(((t * speed * 0.14 * dir) % mStep) + mStep) % mStep - mStep;
  for (let x = mOff, idx = 0; x < W + mStep * 2; x += mStep, idx++) {
    const peakH = 125 + ((idx * 53) % 95);
    ctx.lineTo(x + mStep * 0.5, horizonY - peakH);
    ctx.lineTo(x + mStep, horizonY - 22);
  }
  ctx.lineTo(W, horizonY);
  ctx.closePath();
  ctx.fill();

  // 3. ICONIC ROMAN AQUEDUCT (0.26x parallax)
  drawAqueduct(ctx, W, horizonY + 4, t * speed * 0.26 * dir);

  // 4. MID-GROUND ROLLING RIDGES + CYPRESS SILHOUETTES (0.42x parallax)
  ctx.fillStyle = terrain.hill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 18);
  const hStep = 360;
  const hOff = -(((t * speed * 0.42 * dir) % hStep) + hStep) % hStep - hStep;
  for (let x = hOff; x < W + hStep * 2; x += hStep) {
    ctx.quadraticCurveTo(x + hStep * 0.5, horizonY - 46, x + hStep, horizonY + 12);
  }
  ctx.lineTo(W, horizonY + 45);
  ctx.lineTo(0, horizonY + 45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tall Italian cypress trees along ridge
  ctx.fillStyle = shadeHex(terrain.hill, 0.55);
  for (let x = hOff + 60; x < W + 200; x += 190) {
    ctx.beginPath();
    ctx.ellipse(x, horizonY - 18, 12, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 22, horizonY - 10, 9, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. TEXTURED MARCHING ROAD (1.0x parallax)
  const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  gGrad.addColorStop(0, terrain.ground[0]);
  gGrad.addColorStop(1, terrain.ground[1]);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY + 20);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

  // Scrolling road pebbles & grass tufts
  const rng = mulberry32(2001);
  for (let i = 0; i < 48; i++) {
    const bx = rng() * (W + 300);
    const py = horizonY + 25 + rng() * (H - horizonY - 80);
    const depth = (py - horizonY) / (H - horizonY);
    const sx = ((bx - t * speed * (0.55 + depth * 0.85) * dir) % (W + 300) + W + 300) % (W + 300) - 150;
    ctx.fillStyle = 'rgba(42, 26, 31, 0.18)';
    ctx.beginPath();
    ctx.ellipse(sx, py, 8 + depth * 18, 3 + depth * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. PRE-BAKED SOLDIERS IN 3 DEPTH LAYERS + SPQR BANNERS + DUST CLOUDS
  const strip = getSoldierStrip({ color, style: 'roman', weapon: 'spear', action: 'march', dir, frames: 8 });
  const layers = [
    { n: Math.floor(count * 0.36), y: horizonY + 84,  sc: 0.62, speedK: 0.68, alpha: 0.92 },
    { n: Math.floor(count * 0.38), y: horizonY + 178, sc: 0.82, speedK: 0.86, alpha: 1.0 },
    { n: Math.max(4, count - Math.floor(count * 0.74)), y: horizonY + 272, sc: 1.02, speedK: 1.04, alpha: 1.0 },
  ];

  // Dust puffs under back/mid ranks
  for (let d = 0; d < 22; d++) {
    const dx = ((d * 115 - t * speed * 0.75 * dir) % (W + 240) + W + 240) % (W + 240) - 120;
    const dy = horizonY + 95 + (d % 3) * 85 - Math.abs(Math.sin(t * 4 + d)) * 14;
    const r = 24 + (d % 4) * 11;
    ctx.fillStyle = terrain.dust;
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  }

  layers.forEach((L, li) => {
    const spacing = (W + 340) / L.n;
    for (let i = 0; i < L.n; i++) {
      const jitterX = Math.sin(i * 7.3 + li * 3) * 18;
      const jitterY = Math.cos(i * 4.1 + li * 2) * 12;
      const sx = ((i * spacing + jitterX + t * 38 * L.speedK * dir) % (W + 340) + W + 340) % (W + 340) - 170;
      const phase = t * 1.9 + i * 0.17 + li * 0.33;
      stampSoldier(ctx, strip, sx, L.y + jitterY, L.sc, phase, L.alpha);

      // Place SPQR banners inside middle layer
      if (li === 1 && i % 4 === 1) {
        drawRomanBanner(ctx, sx + 12 * dir, L.y + jitterY - 30, t, bannerText, color, 0.78);
      }
    }
  });

  // 7. FOREGROUND COMMANDER HERO (keeps clear of bottom subtitle zone y > 865)
  const heroChar = (state.characters && state.characters[0]) || { who: 'general', face: 'rage' };
  const heroX = dir === 1 ? W * 0.28 : W * 0.72;
  const heroY = H * 0.79;
  drawHeroOrFallback(ctx, state, heroChar, heroX, heroY, {
    scale: 1.32,
    dir,
    color,
    style: 'roman',
    weapon: 'sword',
    action: 'march',
    phase: (t * 1.85) % 1,
  });

  // Foreground eagle standard right behind commander
  drawRomanBanner(ctx, heroX - 115 * dir, heroY - 12, t, bannerText, color, 1.05);

  ctx.restore();
}

export default { id, render };
