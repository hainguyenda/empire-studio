// scenes/battle_clash.mjs — Cinematic 2.5D Melee Clash (overlapping armies, arrow volleys, hero duel, flying enemies, sparks)
import {
  INK, clamp, mulberry32, getSoldierStrip, stampSoldier,
  drawHeroOrFallback, drawRomanBanner, drawArrow, drawClashSpark,
  drawStampBanner, drawCornerPortrait, drawStudioWarrior
} from '../battle_sprites.mjs';

export const id = 'battle_clash';

export function render(ctx, state = {}) {
  const W = state.W || 1920, H = state.H || 1080;
  const t = state.t || 0;
  const progress = clamp(state.progress ?? (t % 5) / 5, 0, 1);
  const p = state.params || {};
  const allyCol = p.ally_color || '#b91c1c';
  const enemyCol = p.enemy_color || '#6b46c1';
  const totalSoldiers = Math.max(20, Math.min(60, p.soldier_count || 44));
  const phaseMode = p.phase || 'clash'; // 'clash' | 'push_win' | 'push_lose'
  const showArrows = p.arrows !== false;

  // Rhythmic sword clash pulse (every 0.65s) + impact shake
  const duelCycle = (t * 1.55) % 1;
  const hitMoment = Math.exp(-Math.pow((duelCycle - 0.52) / 0.08, 2));
  const shakeAmt = hitMoment * 11 + (phaseMode === 'clash' ? 2.5 : 1.5);
  const shakeX = Math.sin(t * 67) * shakeAmt;
  const shakeY = Math.cos(t * 53) * shakeAmt * 0.7;

  // Frontline push shift
  const pushShift = phaseMode === 'push_win' ? progress * 150
                  : phaseMode === 'push_lose' ? -progress * 150
                  : Math.sin(t * 3.2) * 26;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  const horizonY = H * 0.47;

  // 1. DRAMATIC WAR SKY (blood-amber dusk + rising smoke plumes + embers)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#180c18');
  skyGrad.addColorStop(0.42, '#5c1824');
  skyGrad.addColorStop(0.8, '#c2410c');
  skyGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-20, -20, W + 40, horizonY + 24);

  // Billowing dark war smoke columns on the horizon
  for (let i = 0; i < 7; i++) {
    const sx = 140 + i * 280 + Math.sin(t * 0.7 + i) * 35;
    for (let k = 0; k < 5; k++) {
      const puffY = horizonY - k * 68 - ((t * 36 + i * 40) % 70);
      const puffR = 48 + k * 24;
      ctx.fillStyle = `rgba(32, 18, 26, ${0.42 - k * 0.06})`;
      ctx.beginPath(); ctx.arc(sx + k * 22, puffY, puffR, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Distant dark ridge & silhouette watchtower
  ctx.fillStyle = '#2d1a22';
  ctx.beginPath();
  ctx.moveTo(-20, horizonY + 6);
  ctx.lineTo(W * 0.16, horizonY - 58);
  ctx.lineTo(W * 0.38, horizonY - 22);
  ctx.lineTo(W * 0.64, horizonY - 72);
  ctx.lineTo(W * 0.85, horizonY - 30);
  ctx.lineTo(W + 20, horizonY - 48);
  ctx.lineTo(W + 20, horizonY + 12);
  ctx.closePath();
  ctx.fill();

  // 2. BATTLEFIELD DIRT GROUND + SCORCH MARKS + STUCK ARROWS
  const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  gGrad.addColorStop(0, '#785a3a');
  gGrad.addColorStop(0.55, '#59422b');
  gGrad.addColorStop(1, '#3b2b1d');
  ctx.fillStyle = gGrad;
  ctx.fillRect(-20, horizonY, W + 40, H - horizonY + 40);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-20, horizonY); ctx.lineTo(W + 20, horizonY); ctx.stroke();

  // Ground scorch patches & quivering arrows already stuck in dirt
  const rng = mulberry32(4207);
  for (let i = 0; i < 16; i++) {
    const gx = 90 + rng() * (W - 180);
    const gy = horizonY + 55 + rng() * (H - horizonY - 220);
    ctx.fillStyle = 'rgba(26, 15, 18, 0.25)';
    ctx.beginPath(); ctx.ellipse(gx, gy, 42 + rng() * 55, 12 + rng() * 14, 0, 0, Math.PI * 2); ctx.fill();
    if (i % 2 === 0) {
      const wobble = Math.sin(t * 28 + i) * 0.04;
      drawArrow(ctx, gx, gy - 18, 1.12 + (i % 3 - 1) * 0.22 + wobble, 52);
    }
  }

  // 3. OVERLAPPING MELEE ARMIES (3 DEPTH LAYERS SURGING INTO THE CENTER!)
  const allyStrip  = getSoldierStrip({ color: allyCol,  style: 'roman', weapon: 'spear', action: 'fight', dir: 1,  frames: 8 });
  const enemyStrip = getSoldierStrip({ color: enemyCol, style: 'rebel', weapon: 'spear', action: 'fight', dir: -1, frames: 8 });

  const clashCenterX = W * 0.5 + pushShift;
  const half = Math.floor(totalSoldiers / 2);

  // Back banners rising above the melee
  drawRomanBanner(ctx, clashCenterX - 310, horizonY + 125, t, 'SPQR', allyCol, 0.85);
  drawRomanBanner(ctx, clashCenterX - 150, horizonY + 145, t, 'LEG X', allyCol, 0.9);
  drawRomanBanner(ctx, clashCenterX + 220, horizonY + 135, t, 'GAUL', enemyCol, 0.85);

  const meleeLayers = [
    { y: horizonY + 98,  sc: 0.62, n: Math.floor(half * 0.38), spread: 370 },
    { y: horizonY + 184, sc: 0.80, n: Math.floor(half * 0.36), spread: 340 },
    { y: horizonY + 266, sc: 0.96, n: Math.max(4, half - Math.floor(half * 0.74)), spread: 310 },
  ];

  // Precompute fighters sorted properly per depth band
  meleeLayers.forEach((L, li) => {
    // Ground battle dust fog between layers
    for (let d = 0; d < 8; d++) {
      const dx = clashCenterX + (d - 3.5) * 115 + Math.sin(t * 2.5 + d + li) * 28;
      const dy = L.y - 10 + Math.cos(t * 3 + d) * 10;
      ctx.fillStyle = 'rgba(210, 175, 130, 0.22)';
      ctx.beginPath(); ctx.arc(dx, dy, 48 + (d % 3) * 18, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < L.n; i++) {
      const frac = i / Math.max(1, L.n - 1); // 0 = rear, 1 = front melee edge
      const jitterX = Math.sin(t * 7 + i * 2.9 + li) * 14;
      const jitterY = Math.cos(i * 5.1 + li * 3) * 16;

      // Ally surges right up to and slightly overlapping center line
      const ax = clashCenterX - 32 - (1 - frac) * L.spread + jitterX;
      const aphase = t * 2.6 + i * 0.23 + li * 0.4;
      stampSoldier(ctx, allyStrip, ax, L.y + jitterY, L.sc, aphase);

      // Enemy surges left right into ally spears (true overlapping clash!)
      const ex = clashCenterX + 32 + (1 - frac) * L.spread - jitterX;
      const ephase = t * 2.5 + i * 0.31 + li * 0.2;
      stampSoldier(ctx, enemyStrip, ex, L.y - jitterY * 0.7, L.sc, ephase);

      // Random clash sparks right on the frontline
      if (frac > 0.78 && Math.sin(t * 13 + i * 4.7 + li * 2) > 0.82) {
        drawClashSpark(ctx, clashCenterX + Math.sin(i * 9) * 44, L.y - 78 * L.sc, 0.55);
      }
    }
  });

  // 4. FLYING / KNOCKED-BACK REBEL SOLDIERS (when phase === 'push_win' or during clash!)
  const flyCount = phaseMode === 'push_win' ? 6 : 2;
  for (let f = 0; f < flyCount; f++) {
    const ft = (t * 0.95 + f * 0.27) % 1;
    const fx = clashCenterX + 40 + ft * 520 + f * 35;
    const fy = horizonY + 210 - Math.sin(ft * Math.PI) * (210 + (f % 3) * 45);
    const spin = ft * Math.PI * 3.5 + f;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(spin);
    drawStudioWarrior(ctx, {
      color: enemyCol,
      style: 'rebel',
      weapon: 'none',
      action: 'fly',
      face: 'terrified',
      dir: -1,
      scale: 0.72,
    });
    ctx.restore();
  }

  // 5. FOREGROUND HERO DUEL (General Marcus vs Rebel Clodius — clear of bottom subtitles!)
  const chars = state.characters || [];
  const leftHero  = chars.find(c => c.slot === 'left')  || { who: 'general', face: 'rage' };
  const rightHero = chars.find(c => c.slot === 'right') || { who: 'rebel',   face: 'evil' };
  const cornerChar = chars.find(c => c.slot === 'corner') || null;

  const lunge = Math.sin(duelCycle * Math.PI) * 55;
  const duelY = H * 0.80;
  const leftX  = clashCenterX - 165 + lunge;
  const rightX = clashCenterX + 165 - lunge * (phaseMode === 'push_win' ? 0.55 : 1.0);

  drawHeroOrFallback(ctx, state, leftHero, leftX, duelY, {
    scale: 1.38,
    dir: 1,
    color: allyCol,
    style: 'roman',
    weapon: 'sword',
    action: 'fight',
    phase: duelCycle,
  });

  drawHeroOrFallback(ctx, state, rightHero, rightX, duelY, {
    scale: 1.38,
    dir: -1,
    color: enemyCol,
    style: 'rebel',
    weapon: 'sword',
    action: phaseMode === 'push_win' ? 'fly' : 'fight',
    phase: (duelCycle + 0.08) % 1,
  });

  // Big foreground sword clash spark + shockwave right between both generals!
  drawClashSpark(ctx, (leftX + rightX) * 0.5, duelY - 145, hitMoment * 1.35);

  // 6. PARABOLIC ARROW VOLLEYS (detailed arrows with feathers arcing across sky)
  if (showArrows) {
    for (let a = 0; a < 22; a++) {
      const fromLeft = a % 2 === 0;
      const u = (t * 0.92 + a * 0.13) % 1;
      const startX = fromLeft ? -80 : W + 80;
      const endX   = fromLeft ? clashCenterX + 80 + (a % 5) * 95 : clashCenterX - 80 - (a % 5) * 95;
      const ax = startX + (endX - startX) * u;
      const arcH = 290 + (a % 4) * 65;
      const startY = horizonY - 20;
      const endY = horizonY + 120 + (a % 5) * 35;
      const ay = startY + (endY - startY) * u - Math.sin(u * Math.PI) * arcH;
      const dx = (endX - startX);
      const dy = (endY - startY) - Math.cos(u * Math.PI) * Math.PI * arcH;
      drawArrow(ctx, ax, ay, Math.atan2(dy, dx), 66);
    }
  }

  // Rising hot battle embers
  for (let e = 0; e < 24; e++) {
    const ex = ((e * 97 + t * 55) % (W + 100)) - 50;
    const ey = H - ((t * 115 + e * 63) % (H + 60));
    ctx.fillStyle = e % 2 ? '#fde047' : '#fb923c';
    ctx.beginPath(); ctx.arc(ex, ey, 2.5 + (e % 3), 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore(); // end camera shake

  // 7. CORNER KING REACTION PiP & COMIC STAMP BANNER (locked to screen, no shake)
  if (cornerChar) {
    drawCornerPortrait(ctx, state, cornerChar, W, { label: 'EMPEROR LIVE' });
  }
  if (p.pop_text) {
    drawStampBanner(ctx, W, p.pop_text, progress, {
      bg: phaseMode === 'push_win' ? '#b91c1c' : '#991b1b',
      fg: '#fef08a',
    });
  }
}

export default { id, render };
