// scenes/battle_topdown.mjs — Tactical Bird's-Eye Battle (380+ instanced troops, Tiber river bridge, fire barges, live troop HUD)
import {
  INK, clamp, lerp, mulberry32, shadeHex,
  drawCornerPortrait, drawStampBanner, drawArrow
} from '../battle_sprites.mjs';

export const id = 'battle_topdown';

function drawUnitDot(ctx, x, y, r, color, dirX) {
  // Ground shadow
  ctx.fillStyle = 'rgba(20,12,16,0.28)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 3, r * 1.05, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  // Shield / helmet dot
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Glinting spear line pointing in facing direction
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dirX * (r * 2.2), y - r * 0.35); ctx.stroke();
}

function drawFireBarge(ctx, x, y, angle, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Water wake behind barge
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-48, -14); ctx.lineTo(-85, -24); ctx.moveTo(-48, 14); ctx.lineTo(-85, 24); ctx.stroke();

  // Wooden hull
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.quadraticCurveTo(22, -20, -40, -16);
  ctx.lineTo(-46, 0);
  ctx.lineTo(-40, 16);
  ctx.quadraticCurveTo(22, 20, 46, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Roaring fire glow
  const flick = Math.sin(t * 22 + x * 0.1) * 6;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 56 + flick);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.75)');
  glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 56 + flick, 0, Math.PI * 2); ctx.fill();

  // Flame tongues
  ctx.fillStyle = '#f97316';
  ctx.beginPath(); ctx.arc(-4, 0, 16 + flick * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.arc(4, 0, 9 + flick * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function render(ctx, state = {}) {
  const W = state.W || 1920, H = state.H || 1080;
  const t = state.t || 0;
  const progress = clamp(state.progress ?? (t % 5) / 5, 0, 1);
  const p = state.params || {};
  const allyCol = p.ally_color || '#b91c1c';
  const enemyCol = p.enemy_color || '#6b46c1';
  const phase = p.phase || 'flank_fire'; // 'clash' | 'flank_fire' | 'rout' | 'victory'
  const showBarges = p.fire_barges !== false;
  const isRiver = p.terrain !== 'plains';

  // 1. TACTICAL BATTLEFIELD TERRAIN (warm olive parchment grass)
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, '#8ba163');
  bg.addColorStop(0.65, '#6b7e49');
  bg.addColorStop(1, '#4b5933');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Contour elevation lines (tactical map aesthetic)
  ctx.strokeStyle = 'rgba(42, 26, 31, 0.14)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 5; r++) {
    ctx.beginPath();
    ctx.ellipse(W * 0.2, H * 0.28, 220 + r * 75, 110 + r * 45, 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W * 0.82, H * 0.72, 240 + r * 80, 120 + r * 48, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dirt roads leading to the bridge
  ctx.strokeStyle = '#b49468';
  ctx.lineWidth = 115;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.52);
  ctx.quadraticCurveTo(W * 0.5, H * 0.50, W, H * 0.53);
  ctx.stroke();

  // 2. WINDING TIBER RIVER + ARCHED STONE BRIDGE
  const riverX = W * 0.47;
  if (isRiver) {
    // Muddy banks
    ctx.strokeStyle = '#9c7c4e';
    ctx.lineWidth = 230;
    ctx.beginPath();
    ctx.moveTo(riverX - 50, -40);
    ctx.bezierCurveTo(riverX + 90, H * 0.3, riverX - 90, H * 0.7, riverX + 40, H + 40);
    ctx.stroke();

    // River water
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 185;
    ctx.stroke();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 140;
    ctx.stroke();

    // Flowing water ripple dashes
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 34]);
    ctx.lineDashOffset = -t * 75;
    ctx.beginPath();
    ctx.moveTo(riverX - 35, -40);
    ctx.bezierCurveTo(riverX + 95, H * 0.3, riverX - 85, H * 0.7, riverX + 45, H + 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // Roman Stone Bridge across the chokepoint
    const bx = riverX - 120, by = H * 0.44, bw = 240, bh = 155;
    ctx.fillStyle = '#d6c7ae';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
    // Bridge parapets & stone joints
    ctx.fillStyle = '#a8977d';
    ctx.fillRect(bx, by, bw, 18); ctx.strokeRect(bx, by, bw, 18);
    ctx.fillRect(bx, by + bh - 18, bw, 18); ctx.strokeRect(bx, by + bh - 18, bw, 18);
    ctx.strokeStyle = 'rgba(42,26,31,0.28)'; ctx.lineWidth = 3;
    for (let sx = bx + 30; sx < bx + bw; sx += 30) {
      ctx.beginPath(); ctx.moveTo(sx, by + 18); ctx.lineTo(sx, by + bh - 18); ctx.stroke();
    }
  }

  // 3. ENEMY CAMP ON RIGHT BANK (burns during flank_fire / rout)
  const campX = W * 0.79, campY = H * 0.30;
  const campBurning = phase === 'flank_fire' || phase === 'rout' || phase === 'victory';
  for (let i = 0; i < 6; i++) {
    const tx = campX + (i % 3) * 76 - 76;
    const ty = campY + Math.floor(i / 3) * 66;
    ctx.fillStyle = campBurning ? '#5b3a4a' : '#7c539e';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 26); ctx.lineTo(tx + 28, ty + 18); ctx.lineTo(tx - 28, ty + 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // 4. 380 INSTANCED TROOPS IN FORMATIONS
  const rng = mulberry32(9001);
  const routAmt = phase === 'rout' ? progress : phase === 'victory' ? 1 : 0;
  const pushAmt = phase === 'flank_fire' ? progress * 75 : routAmt * 180;

  // ALLY ROMAN COHORTS (Left side pushing across bridge — 170 units)
  const allyBlocks = [
    { cx: riverX - 180 + pushAmt * 0.65, cy: H * 0.51, cols: 14, rows: 6 }, // Bridge vanguard
    { cx: riverX - 360 + pushAmt * 0.45, cy: H * 0.35, cols: 10, rows: 4 }, // North cohort
    { cx: riverX - 360 + pushAmt * 0.45, cy: H * 0.68, cols: 11, rows: 4 }, // South cohort
  ];
  allyBlocks.forEach((b, bi) => {
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const jx = Math.sin(t * 8 + c * 1.7 + r * 3.1 + bi) * 3.2;
        const jy = Math.cos(t * 7 + c * 2.3 + r) * 2.5;
        const ux = b.cx + (c - b.cols * 0.5) * 16 + jx;
        const uy = b.cy + (r - b.rows * 0.5) * 17 + jy;
        drawUnitDot(ctx, ux, uy, 6.2, allyCol, 1);
      }
    }
  });

  // ENEMY GAUL WARBANDS (Right side — 210 units; scatter and flee on 'rout'!)
  const enemyBlocks = [
    { cx: riverX + 190 + pushAmt * 0.55, cy: H * 0.51, cols: 15, rows: 6 },
    { cx: riverX + 350 + pushAmt * 0.35, cy: H * 0.36, cols: 12, rows: 5 },
    { cx: riverX + 350 + pushAmt * 0.35, cy: H * 0.67, cols: 12, rows: 5 },
  ];
  enemyBlocks.forEach((b, bi) => {
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const seed = rng();
        const fleeDist = routAmt * (180 + seed * 360);
        const fleeAngle = (seed - 0.5) * 1.4;
        const jx = Math.sin(t * 9 + c * 2.1 + r * 2.7) * (3.5 + routAmt * 8);
        const jy = Math.cos(t * 8 + c * 1.9 + r) * (3.5 + routAmt * 8);
        const ux = b.cx + (c - b.cols * 0.5) * 16 + Math.cos(fleeAngle) * fleeDist + jx;
        const uy = b.cy + (r - b.rows * 0.5) * 17 + Math.sin(fleeAngle) * fleeDist + jy;
        // Fade out casualties during rout
        if (routAmt > 0.35 && seed < routAmt * 0.35) continue;
        drawUnitDot(ctx, ux, uy, 6.2, enemyCol, routAmt > 0.25 ? 1 : -1);
      }
    }
  });

  // Tactical curved red flank arrow on map
  if (phase === 'flank_fire' || phase === 'rout') {
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 10;
    ctx.setLineDash([22, 14]);
    ctx.lineDashOffset = -t * 90;
    ctx.beginPath();
    ctx.moveTo(riverX - 10, H * 0.88);
    ctx.quadraticCurveTo(riverX + 95, H * 0.68, campX - 45, campY + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 5. PTOLEMY'S FIRE BARGES SAILING UP RIVER & IGNITING CAMP
  if (showBarges) {
    for (let b = 0; b < 4; b++) {
      const bu = clamp((progress * 1.15) - b * 0.14, 0, 1);
      const bx = lerp(riverX - 30 + (b % 2) * 38, campX - 65 + b * 24, bu);
      const by = lerp(H + 40, campY + 35 + (b % 2) * 32, bu);
      const ang = Math.atan2(campY - H, campX - riverX);
      drawFireBarge(ctx, bx, by, ang, t);
    }
  }

  // Burning camp fireballs & smoke plumes
  if (campBurning) {
    for (let f = 0; f < 10; f++) {
      const fx = campX - 70 + (f % 5) * 36 + Math.sin(t * 7 + f) * 8;
      const fy = campY - 10 + Math.floor(f / 5) * 48;
      const r = 24 + Math.sin(t * 15 + f * 2) * 8;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.78)';
      ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.beginPath(); ctx.arc(fx, fy, r * 0.5, 0, Math.PI * 2); ctx.fill();
      // Rising smoke
      const smY = fy - 35 - ((t * 48 + f * 17) % 85);
      ctx.fillStyle = 'rgba(24, 16, 22, 0.42)';
      ctx.beginPath(); ctx.arc(fx + 14, smY, 22 + (f % 3) * 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Overhead arrow volleys across bridge
  for (let a = 0; a < 14; a++) {
    const u = (t * 1.1 + a * 0.14) % 1;
    const ax = lerp(riverX - 240, riverX + 240, u);
    const ay = H * 0.48 + (a - 7) * 26 - Math.sin(u * Math.PI) * 55;
    drawArrow(ctx, ax, ay, -0.15 + u * 0.3, 44);
  }

  // 6. TACTICAL BALANCE-OF-POWER HUD BAR (Top Center)
  const allyStart = p.ally_count || 4200;
  const enemyStart = p.enemy_count || 6000;
  const allyNow = Math.round(allyStart - (phase === 'rout' ? 350 : 120) * progress);
  const enemyNow = Math.round(enemyStart * (phase === 'rout' ? lerp(0.55, 0.18, progress) : lerp(1.0, 0.65, progress)));
  const ratio = allyNow / Math.max(1, allyNow + enemyNow);

  const barW = 760, barH = 42, barX = (W - barW) * 0.5, barY = 38;
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 22, 0.85)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(barX - 16, barY - 12, barW + 32, barH + 54, 16); ctx.fill(); ctx.stroke();

  // Left (Ally) vs Right (Enemy) bar
  ctx.fillStyle = allyCol;
  ctx.beginPath(); ctx.roundRect(barX, barY, barW * ratio, barH, [10, 0, 0, 10]); ctx.fill();
  ctx.fillStyle = enemyCol;
  ctx.beginPath(); ctx.roundRect(barX + barW * ratio, barY, barW * (1 - ratio), barH, [0, 10, 10, 0]); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.strokeRect(barX, barY, barW, barH);

  // Numbers inside bar
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(`ROME: ${allyNow.toLocaleString()}`, barX + 16, barY + barH * 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(`REBELS: ${enemyNow.toLocaleString()}`, barX + barW - 16, barY + barH * 0.5);

  // Battle title under bar
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.label || 'TACTICAL BATTLEFIELD', W * 0.5, barY + barH + 22);
  ctx.restore();

  // 7. CORNER PORTRAIT & STAMP
  const cornerChar = (state.characters || []).find(c => c.slot === 'corner') || null;
  if (cornerChar) drawCornerPortrait(ctx, state, cornerChar, W);
  if (phase === 'rout') {
    drawStampBanner(ctx, W, p.label || 'TOTAL ROUT!', progress, { y: 175, bg: '#b91c1c', fg: '#fef08a' });
  }
}

export default { id, render };
