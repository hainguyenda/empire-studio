// scenes/war_camp.mjs — Roman War Camp (starry night/dusk, legion tents, palisade, animated campfire glow)
import {
  INK, clamp, mulberry32, shadeHex, drawHeroOrFallback, drawRomanBanner
} from '../battle_sprites.mjs';

export const id = 'war_camp';

function drawTent(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  // Tent body
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.lineTo(w * 0.5, 0);
  ctx.lineTo(-w * 0.5, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Shaded right panel
  ctx.fillStyle = shadeHex(color, 0.72);
  ctx.beginPath();
  ctx.moveTo(0, -h); ctx.lineTo(w * 0.5, 0); ctx.lineTo(w * 0.08, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Dark tent entrance flap
  ctx.fillStyle = '#181016';
  ctx.beginPath();
  ctx.moveTo(-4, -h * 0.52); ctx.lineTo(18, 0); ctx.lineTo(-22, 0); ctx.closePath();
  ctx.fill();
  // Top pennant
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(24, -h - 8); ctx.lineTo(0, -h - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function render(ctx, state = {}) {
  const W = state.W || 1920, H = state.H || 1080;
  const t = state.t || 0;
  const p = state.params || {};
  const isNight = (p.time || 'night') === 'night';
  const bannerCol = p.banner_color || '#b91c1c';
  const horizonY = H * 0.54;

  // 1. NIGHT / DUSK SKY
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (isNight) {
    skyGrad.addColorStop(0, '#070b1a');
    skyGrad.addColorStop(0.55, '#132042');
    skyGrad.addColorStop(1, '#2d3250');
  } else {
    skyGrad.addColorStop(0, '#1e1b4b');
    skyGrad.addColorStop(0.6, '#7c2d12');
    skyGrad.addColorStop(1, '#f59e0b');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY + 10);

  // Twinkling stars & crescent moon
  if (isNight) {
    const rng = mulberry32(1142);
    for (let i = 0; i < 65; i++) {
      const sx = rng() * W, sy = rng() * (horizonY - 60);
      const tw = 0.45 + 0.55 * Math.sin(t * 3.5 + i * 1.9);
      ctx.fillStyle = `rgba(255, 250, 220, ${tw})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    // Crescent moon
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.arc(W * 0.82, 130, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101a36';
    ctx.beginPath(); ctx.arc(W * 0.82 + 18, 118, 38, 0, Math.PI * 2); ctx.fill();
  }

  // Distant pine/hill ridge + wooden palisade wall
  ctx.fillStyle = '#151929';
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(W * 0.25, horizonY - 82);
  ctx.lineTo(W * 0.55, horizonY - 38);
  ctx.lineTo(W * 0.80, horizonY - 95);
  ctx.lineTo(W, horizonY - 40);
  ctx.lineTo(W, horizonY + 10);
  ctx.closePath();
  ctx.fill();

  // Wooden stake palisade along back of camp
  ctx.fillStyle = '#3b2618';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let px = 0; px < W; px += 28) {
    ctx.beginPath();
    ctx.moveTo(px, horizonY + 12);
    ctx.lineTo(px, horizonY - 46);
    ctx.lineTo(px + 14, horizonY - 62);
    ctx.lineTo(px + 28, horizonY - 46);
    ctx.lineTo(px + 28, horizonY + 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // 2. CAMP GROUND
  const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  gGrad.addColorStop(0, '#362a24');
  gGrad.addColorStop(1, '#1d1614');
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // 3. LEGION TENTS & BANNERS
  drawTent(ctx, W * 0.16, horizonY + 110, 270, 175, '#b8a07e');
  drawTent(ctx, W * 0.84, horizonY + 115, 285, 185, '#b8a07e');
  drawTent(ctx, W * 0.36, horizonY + 60,  195, 130, '#8f7b5e');
  drawTent(ctx, W * 0.65, horizonY + 62,  195, 130, '#8f7b5e');
  drawRomanBanner(ctx, W * 0.27, horizonY + 105, t, 'LEG X', bannerCol, 0.95);
  drawRomanBanner(ctx, W * 0.73, horizonY + 105, t, 'SPQR', bannerCol, 0.95);

  // 4. WARM CAMPFIRE RADIAL GLOW (illuminates ground + characters)
  const fireX = W * 0.5, fireY = H * 0.77;
  const flick = Math.sin(t * 17) * 14 + Math.cos(t * 29) * 8;
  const glow = ctx.createRadialGradient(fireX, fireY - 20, 20, fireX, fireY - 20, 480 + flick);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  glow.addColorStop(0.38, 'rgba(249, 115, 22, 0.28)');
  glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(fireX, fireY - 20, 480 + flick, 0, Math.PI * 2); ctx.fill();

  // 5. HERO CHARACTERS STRATEGIZING AROUND CAMPFIRE
  const chars = state.characters || [];
  chars.forEach((ch, idx) => {
    const isLeft = ch.slot === 'left' || (ch.slot !== 'right' && idx === 0);
    const cx = isLeft ? W * 0.36 : W * 0.64;
    drawHeroOrFallback(ctx, state, ch, cx, H * 0.79, {
      scale: 1.32,
      dir: ch.dir || (isLeft ? 1 : -1),
      color: bannerCol,
      style: 'roman',
      weapon: ch.who === 'general' ? 'sword' : 'none',
      action: 'idle',
      phase: (t * 0.8 + idx * 0.4) % 1,
    });
  });

  // 6. FOREGROUND ANIMATED CAMPFIRE (logs + multi-layer dancing flames + rising embers)
  ctx.save();
  ctx.translate(fireX, fireY);
  // Crossed wooden logs
  ctx.fillStyle = '#5c341d'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.save(); ctx.rotate(0.24); ctx.beginPath(); ctx.roundRect(-55, -8, 110, 22, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.rotate(-0.26); ctx.beginPath(); ctx.roundRect(-55, -8, 110, 22, 8); ctx.fill(); ctx.stroke(); ctx.restore();

  // Outer red-orange flame
  const fH = 92 + Math.sin(t * 15) * 14;
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.quadraticCurveTo(-48, -fH * 0.6, Math.sin(t * 11) * 12, -fH);
  ctx.quadraticCurveTo(48, -fH * 0.6, 42, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Inner golden flame
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-24, -2);
  ctx.quadraticCurveTo(-26, -fH * 0.45, Math.cos(t * 13) * 8, -fH * 0.7);
  ctx.quadraticCurveTo(26, -fH * 0.45, 24, -2);
  ctx.closePath();
  ctx.fill();

  // White hot core
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath(); ctx.ellipse(0, -14, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rising campfire embers
  for (let e = 0; e < 18; e++) {
    const u = (t * 0.65 + e * 0.17) % 1;
    const ex = fireX + Math.sin(t * 4 + e * 2.1) * (35 + u * 55);
    const ey = fireY - 50 - u * 340;
    ctx.fillStyle = `rgba(253, 224, 71, ${1 - u})`;
    ctx.beginPath(); ctx.arc(ex, ey, 3.2 * (1 - u * 0.5), 0, Math.PI * 2); ctx.fill();
  }

  // Location tag at top-left
  if (p.label) {
    ctx.fillStyle = 'rgba(20, 12, 16, 0.78)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(42, 36, 360, 56, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.label, 222, 65);
  }
}

export default { id, render };
