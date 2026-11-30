// scenes/village_market.mjs — Roman Market / Forum (prosperous | taxed | famine | riot)
import {
  INK, clamp, lerp, mulberry32, shadeHex, drawHeroOrFallback,
  drawStudioWarrior, drawStampBanner
} from '../battle_sprites.mjs';

export const id = 'village_market';

const MOODS = {
  prosperous: { sky: ['#2563eb', '#60a5fa', '#fef3c7'], wall: '#f3e5c8', roof: '#c2410c', ground: '#d6bc92', awningA: '#b91c1c', awningB: '#fef3c7', tint: null },
  taxed:      { sky: ['#475569', '#94a3b8', '#cbd5e1'], wall: '#d6cfc2', roof: '#7c4a34', ground: '#a89982', awningA: '#64748b', awningB: '#e2e8f0', tint: 'rgba(30,41,59,0.12)' },
  famine:     { sky: ['#334155', '#64748b', '#94a3b8'], wall: '#b8b2a6', roof: '#57534e', ground: '#8c8376', awningA: '#57534e', awningB: '#d6d3d1', tint: 'rgba(15,23,42,0.22)' },
  riot:       { sky: ['#180b14', '#7f1d1d', '#ea580c'], wall: '#a88c7d', roof: '#451a03', ground: '#5c4738', awningA: '#991b1b', awningB: '#fb923c', tint: 'rgba(234,88,12,0.16)' },
};

function drawMarketStall(ctx, x, y, w, h, moodKey, cfg) {
  ctx.save();
  ctx.translate(x, y);
  // Wooden posts & counter
  ctx.fillStyle = '#784824';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.fillRect(8, -h, 14, h); ctx.strokeRect(8, -h, 14, h);
  ctx.fillRect(w - 22, -h, 14, h); ctx.strokeRect(w - 22, -h, 14, h);

  // Counter front
  ctx.fillStyle = '#9a6236';
  ctx.fillRect(0, -78, w, 78); ctx.strokeRect(0, -78, w, 78);
  ctx.fillStyle = '#b97b48';
  ctx.fillRect(-8, -88, w + 16, 16); ctx.strokeRect(-8, -88, w + 16, 16);

  // Goods on counter (bread loaves & amphorae if prosperous, empty if famine)
  if (moodKey !== 'famine') {
    const count = moodKey === 'prosperous' ? 6 : 2;
    for (let i = 0; i < count; i++) {
      const gx = 32 + i * ((w - 64) / Math.max(1, count - 1));
      ctx.fillStyle = i % 2 ? '#e09f3e' : '#c97b36';
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(gx, -96, 18, 12, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Striped fabric awning roof
  const stripes = 6;
  const sw = (w + 28) / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? cfg.awningA : cfg.awningB;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    const sx = -14 + i * sw;
    ctx.beginPath();
    ctx.moveTo(sx + 6, -h - 24);
    ctx.lineTo(sx + sw + 6, -h - 24);
    ctx.lineTo(sx + sw, -h + 26);
    ctx.quadraticCurveTo(sx + sw * 0.5, -h + 40, sx, -h + 26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx, state = {}) {
  const W = state.W || 1920, H = state.H || 1080;
  const t = state.t || 0;
  const progress = clamp(state.progress ?? (t % 5) / 5, 0, 1);
  const p = state.params || {};
  const moodKey = MOODS[p.mood] ? p.mood : 'prosperous';
  const cfg = MOODS[moodKey];
  const crowdN = Math.max(4, Math.min(14, p.crowd_count || 8));

  // Gentle camera truck left -> right
  const panX = lerp(-40, 40, progress);

  // 1. SKY
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.58);
  skyGrad.addColorStop(0, cfg.sky[0]);
  skyGrad.addColorStop(0.6, cfg.sky[1]);
  skyGrad.addColorStop(1, cfg.sky[2]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H * 0.6);

  // Distant Roman Colosseum / Temple dome silhouette
  ctx.save();
  ctx.translate(panX * 0.25, 0);
  ctx.fillStyle = 'rgba(42, 26, 31, 0.22)';
  ctx.beginPath();
  ctx.moveTo(W * 0.52, H * 0.56);
  ctx.lineTo(W * 0.52, H * 0.28);
  ctx.lineTo(W * 0.88, H * 0.28);
  ctx.lineTo(W * 0.88, H * 0.56);
  ctx.closePath();
  ctx.fill();
  // Colosseum arches
  ctx.fillStyle = cfg.sky[1];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 7; col++) {
      ctx.beginPath();
      ctx.arc(W * 0.56 + col * 88, H * 0.36 + row * 72, 22, Math.PI, 0);
      ctx.lineTo(W * 0.56 + col * 88 + 22, H * 0.36 + row * 72 + 24);
      ctx.lineTo(W * 0.56 + col * 88 - 22, H * 0.36 + row * 72 + 24);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. MID-GROUND ROMAN TOWNHOUSES (0.5x parallax)
  const groundY = H * 0.62;
  ctx.save();
  ctx.translate(panX * 0.5, 0);
  const houses = [
    { x: -40, w: 320, h: 310 }, { x: 270, w: 290, h: 260 },
    { x: 550, w: 340, h: 330 }, { x: 1080, w: 310, h: 280 },
    { x: 1380, w: 330, h: 320 }, { x: 1690, w: 310, h: 270 },
  ];
  houses.forEach(b => {
    ctx.fillStyle = cfg.wall; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
    ctx.strokeRect(b.x, groundY - b.h, b.w, b.h);
    // Terracotta sloped roof
    ctx.fillStyle = cfg.roof;
    ctx.beginPath();
    ctx.moveTo(b.x - 18, groundY - b.h);
    ctx.lineTo(b.x + b.w * 0.5, groundY - b.h - 66);
    ctx.lineTo(b.x + b.w + 18, groundY - b.h);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Arched windows
    ctx.fillStyle = '#47362e';
    for (let wx = b.x + 48; wx < b.x + b.w - 50; wx += 90) {
      ctx.beginPath(); ctx.roundRect(wx, groundY - b.h + 55, 42, 62, [21, 21, 4, 4]); ctx.fill(); ctx.stroke();
    }
  });
  ctx.restore();

  // 3. COBBLESTONE PLAZA
  ctx.fillStyle = cfg.ground;
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();

  // Cobblestone lines
  ctx.strokeStyle = 'rgba(42, 26, 31, 0.14)'; ctx.lineWidth = 3;
  for (let y = groundY + 34; y < H; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // 4. MARKET STALLS + FESTIVE BUNTING FLAGS (1.0x parallax)
  ctx.save();
  ctx.translate(panX, 0);
  drawMarketStall(ctx, 110,  groundY + 75, 340, 215, moodKey, cfg);
  drawMarketStall(ctx, 780,  groundY + 62, 360, 220, moodKey, cfg);
  drawMarketStall(ctx, 1460, groundY + 75, 340, 215, moodKey, cfg);

  // Festive overhead bunting string when prosperous
  if (moodKey === 'prosperous') {
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-40, 220); ctx.quadraticCurveTo(W * 0.5, 330, W + 40, 210); ctx.stroke();
    const flagCols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e'];
    for (let i = 0; i < 18; i++) {
      const u = (i + 0.5) / 18;
      const fx = lerp(-40, W + 40, u);
      const fy = (1 - u) * (1 - u) * 220 + 2 * (1 - u) * u * 330 + u * u * 210;
      const sway = Math.sin(t * 5 + i) * 6;
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx - 20, fy); ctx.lineTo(fx + 20, fy); ctx.lineTo(fx + sway, fy + 44);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Overhead banner sign if provided
  if (p.banner_text) {
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 260, 155, 520, 68, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#991b1b';
    ctx.font = '900 34px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.banner_text, W * 0.5, 190);
  }

  // 5. ANIMATED CITIZEN CROWD
  const citizenCols = ['#b45309', '#4d7c0f', '#0369a1', '#9a3412', '#6d28d9'];
  for (let i = 0; i < crowdN; i++) {
    const cx = 190 + i * ((W - 380) / Math.max(1, crowdN - 1));
    const cy = groundY + 125 + (i % 2) * 32;
    ctx.save();
    ctx.translate(cx, cy);
    drawStudioWarrior(ctx, {
      color: citizenCols[i % citizenCols.length],
      style: 'citizen',
      weapon: 'none',
      action: moodKey === 'prosperous' ? 'cheer' : moodKey === 'riot' ? 'fight' : 'idle',
      phase: (t * 1.8 + i * 0.21) % 1,
      face: moodKey === 'prosperous' ? 'delight' : moodKey === 'riot' ? 'angry' : 'terrified',
      dir: i % 2 === 0 ? 1 : -1,
      scale: 0.78,
    });
    ctx.restore();
  }

  // 6. FOREGROUND CHARACTERS (King & Citizen celebrating / inspecting)
  const chars = state.characters || [];
  chars.forEach((ch, idx) => {
    const slotX = ch.slot === 'left' ? W * 0.32 : ch.slot === 'right' ? W * 0.68 : W * (0.36 + idx * 0.28);
    drawHeroOrFallback(ctx, state, ch, slotX, H * 0.80, {
      scale: 1.28,
      dir: ch.dir || (ch.slot === 'right' ? -1 : 1),
      color: ch.who === 'king' ? '#b91c1c' : '#a16207',
      style: ch.who === 'king' ? 'roman' : 'citizen',
      weapon: 'none',
      action: moodKey === 'prosperous' ? 'cheer' : 'idle',
      phase: (t * 1.9 + idx * 0.3) % 1,
    });
  });

  // Falling celebration confetti (prosperous) or riot fire embers
  if (moodKey === 'prosperous') {
    const rng = mulberry32(7711);
    const cols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f472b6'];
    for (let c = 0; c < 42; c++) {
      const cx = rng() * W + Math.sin(t * 3 + c) * 32;
      const cy = ((rng() * H + t * (120 + (c % 4) * 30)) % (H + 40)) - 20;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 4 + c);
      ctx.fillStyle = cols[c % cols.length];
      ctx.fillRect(-7, -4, 14, 8);
      ctx.restore();
    }
  }
  ctx.restore(); // end pan

  if (cfg.tint) {
    ctx.fillStyle = cfg.tint;
    ctx.fillRect(0, 0, W, H);
  }
  if (p.pop_text) {
    drawStampBanner(ctx, W, p.pop_text, progress, { y: 110, bg: '#15803d', fg: '#fef08a' });
  }
}

export default { id, render };
