// Claude: Greek Fire sea battle (#139). The Byzantine dromon sprays liquid fire at Venetian galleys; their sailors throw
// buckets of seawater and every splash makes the fire flare up bigger.
export const W = 1920, H = 1080, INK = '#1f1417', FONT = '"DejaVu Sans", Arial, sans-serif';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = x => 1 - Math.pow(1 - clamp(x), 3);
export const back = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// small round-head sailor
export function sailor(ctx, x, y, s, { body = '#7c3aed', helm = null, face = 'calm', arm = 0, dir = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = body; rr(ctx, -16, -40, 32, 40, 8); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(12, -32); ctx.rotate(-0.6 - arm * 1.6); ctx.fillStyle = body; rr(ctx, -5, 0, 10, 30, 5); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -62, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (helm) { ctx.fillStyle = helm; ctx.beginPath(); ctx.arc(0, -66, 25, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK;
  if (face === 'scream') { ctx.beginPath(); ctx.arc(-8, -62, 4, 0, 7); ctx.arc(8, -62, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(2, -48, 7, 9, 0, 0, 7); ctx.fill(); }
  else if (face === 'grin') { ctx.fillRect(-11, -64, 7, 4); ctx.fillRect(5, -64, 7, 4); ctx.beginPath(); ctx.arc(2, -53, 9, 0.1, Math.PI - 0.1); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-8, -62, 3.5, 0, 7); ctx.arc(8, -62, 3.5, 0, 7); ctx.fill(); ctx.fillRect(-6, -50, 12, 3); }
  ctx.restore();
}

export function flame(ctx, x, y, size, t, seed) {
  if (size <= 0.02) return;
  for (let i = 0; i < 3; i++) {
    const k = [1, 0.7, 0.42][i], col = ['#dc2626', '#f97316', '#fde047'][i];
    ctx.fillStyle = col; ctx.beginPath();
    const w = 60 * size * k, h = 150 * size * k * (1 + 0.12 * Math.sin(t * 17 + seed + i));
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 1.1, y - h * 0.55, x + Math.sin(t * 9 + seed) * w * 0.3, y - h);
    ctx.quadraticCurveTo(x + w * 1.1, y - h * 0.55, x + w, y);
    ctx.closePath(); ctx.fill();
  }
}

export function stamp(ctx, text, x, y, k, bg, fg, rot) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `900 50px ${FONT}`; const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 7; rr(ctx, -w / 2, -42, w, 84, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore();
}

export function bubble(ctx, x, y, text, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `800 34px ${FONT}`;
  const w = ctx.measureText(text).width + 50;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rr(ctx, -w / 2, -80, w, 66, 20); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(4, 14); ctx.lineTo(16, -16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-12, -22, 26, 8);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -46); ctx.restore();
}

export function hull(ctx, x, y, w, col, rock) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rock);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-w / 2 - 40, -60); ctx.lineTo(w / 2 + 50, -70); ctx.quadraticCurveTo(w / 2, 40, w / 2 - 60, 40); ctx.lineTo(-w / 2 + 50, 40); ctx.quadraticCurveTo(-w / 2, 30, -w / 2 - 40, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -30 + i * 30); ctx.lineTo(w / 2 + 10, -36 + i * 30); ctx.stroke(); }
  ctx.fillStyle = '#facc15'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 40 + i * (w - 60) / 5, -10, 7, 0, 7); ctx.fill(); }
  ctx.restore();
}

export default {
  name: 'Greek Fire naval battle',
  scenes: [
    {
      id: 'greek_fire_naval_battle',
      name_vi: 'Hải Chiến Lửa Hy Lạp',
      dur: 5,
      doc: 'sea battle at night: a Byzantine dromon sprays Greek Fire from a bronze siphon onto Venetian galleys; their sailors throw buckets of seawater and the fire flares up bigger with every splash',
      params: { ally_label: 'BYZANTIUM', enemy_label: 'VENICE', bubble_text: 'STOP THROWING WATER!', splash_text: 'WHOOSH!', stamp_text: 'FLEET ON FIRE!' },
      render(ctx, t, p) {
        // sky, glow of the burning fleet, moon, stars
        const fireK = clamp((t - 0.6) / 3.6);
        const sky = ctx.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#070b1d'); sky.addColorStop(1, '#1e1b4b'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        const glow = ctx.createRadialGradient(1380, 600, 40, 1380, 600, 760); glow.addColorStop(0, `rgba(249,115,22,${0.55 * fireK})`); glow.addColorStop(1, 'rgba(249,115,22,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * hash(i + 3)})`; ctx.fillRect(hash(i) * W, hash(i + 9) * 420, 3, 3); }
        ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(300, 140, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#0b1028'; ctx.beginPath(); ctx.arc(324, 126, 46, 0, 7); ctx.fill();
        // sea
        const sea = ctx.createLinearGradient(0, 620, 0, H); sea.addColorStop(0, '#0c2a5b'); sea.addColorStop(1, '#06122c'); ctx.fillStyle = sea; ctx.fillRect(0, 620, W, H - 620);
        ctx.strokeStyle = 'rgba(125,211,252,.55)'; ctx.lineWidth = 4;
        for (let r = 0; r < 6; r++) for (let i = 0; i < 14; i++) { const x = ((i * 160 + r * 70 + t * 60 * (r % 2 ? 1 : -1)) % (W + 160)) - 80, y = 660 + r * 52;
          ctx.beginPath(); ctx.arc(x, y, 26, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
        // fire reflection on the water
        ctx.fillStyle = `rgba(251,146,60,${0.35 * fireK})`; for (let i = 0; i < 6; i++) ctx.fillRect(1180 + hash(i) * 340, 660 + i * 34, 120 + 80 * Math.sin(t * 6 + i), 8);

        // Venetian galleys (right): back one, then the hit one in front
        const rockR = Math.sin(t * 2.1) * 0.025, rockL = Math.sin(t * 1.8 + 1) * 0.02;
        const bob = Math.sin(t * 2.1) * 6;
        // back galley
        ctx.save(); ctx.translate(1660, 590 + bob * 0.6); ctx.scale(0.62, 0.62); hull(ctx, 0, 0, 380, '#78350f', rockR);
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-8, -330, 16, 270); ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-120, -310, 230, 190); ctx.strokeRect(-120, -310, 230, 190);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-20, -300, 30, 170); ctx.fillRect(-100, -235, 190, 30); ctx.restore();
        flame(ctx, 1640, 520 + bob * 0.6, 0.5 * clamp((t - 2.8) / 1.2), t, 9);
        // front galley (target)
        const gx = 1330, gy = 650 + bob;
        hull(ctx, gx, gy, 460, '#92400e', rockR);
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(rockR);
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-10, -400, 20, 340);
        const sailBurn = clamp((t - 2.2) / 1.6);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-150, -380); ctx.lineTo(150, -380); ctx.lineTo(150 - sailBurn * 60, -150); ctx.lineTo(-150 + sailBurn * 30, -150); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-18, -370, 36, 210); ctx.fillRect(-130, -290, 260, 36);
        if (sailBurn > 0) { ctx.fillStyle = `rgba(17,24,39,${0.7 * sailBurn})`; ctx.beginPath(); ctx.ellipse(60, -170, 120 * sailBurn, 60 * sailBurn, 0, 0, 7); ctx.fill(); }
        ctx.restore();
        // Venetian sailors throwing water (splashes at 1.6 s and 2.7 s)
        const splashes = [1.6, 2.7, 3.6];
        const throwArm = s => clamp(1 - Math.abs(t - s + 0.15) / 0.35);
        sailor(ctx, gx + 175, gy - 60, 1.15, { body: '#b91c1c', helm: '#9ca3af', face: t > 1.5 ? 'scream' : 'calm', arm: Math.max(...splashes.map(throwArm)), dir: -1 });
        sailor(ctx, gx + 255, gy - 64, 1.05, { body: '#b91c1c', helm: '#9ca3af', face: t > 2.4 ? 'scream' : 'calm', arm: throwArm(2.7), dir: -1 });
        // fire on the galley: grows when the stream lands, and jumps after every splash
        let size = clamp((t - 1.1) / 0.6) * 0.8;
        for (const s of splashes) if (t > s) size += 0.45 * (1 + 0.6 * Math.exp(-(t - s) * 4));
        flame(ctx, gx - 170, gy - 50, size * 0.9, t, 1); flame(ctx, gx - 40, gy - 60, size, t, 2); flame(ctx, gx - 100, gy - 40, size * 0.7, t, 3);
        // water buckets: blue arcs flying into the fire, then a burst
        for (const s of splashes) {
          const k = (t - s + 0.35) / 0.35;
          if (k > 0 && k < 1) { const x = gx + 150 - k * 190, y = gy - 150 - Math.sin(k * Math.PI) * 140;
            ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#7dd3fc' : '#0ea5e9'; ctx.beginPath(); ctx.arc(x + i * 18, y + i * 8 + Math.sin(i * 2) * 8, 20 - i * 1.5, 0, 7); ctx.fill(); ctx.stroke(); } }
          const b = t - s; if (b > 0 && b < 0.7) { ctx.save(); ctx.globalAlpha = 1 - b / 0.7; ctx.fillStyle = '#fde047';
            ctx.beginPath(); for (let i = 0; i < 16; i++) { const r = (i % 2 ? 60 : 130) * (0.6 + b), a = i / 16 * Math.PI * 2; ctx.lineTo(gx - 90 + Math.cos(a) * r, gy - 200 + Math.sin(a) * r * 0.7); } ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1; ctx.restore();
            stamp(ctx, p.splash_text || 'WHOOSH!', gx - 330, gy - 300, back(b / 0.25), '#f97316', '#fff', -0.08); }
        }

        // Byzantine dromon (left) with the siphon crew
        const dx = 470, dy = 670 + Math.sin(t * 1.8 + 1) * 6;
        hull(ctx, dx, dy, 520, '#6b3410', rockL);
        ctx.save(); ctx.translate(dx, dy); ctx.rotate(rockL);
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-60, -420, 18, 360);
        ctx.fillStyle = '#6d28d9'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-210, -400); ctx.lineTo(90, -400); ctx.lineTo(70, -170); ctx.lineTo(-190, -170); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(-60, -285, 48, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6d28d9'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✚', -60, -283);
        // siphon on the bow
        ctx.fillStyle = '#b45309'; rr(ctx, 170, -120, 90, 60, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d97706'; ctx.save(); ctx.translate(250, -95); ctx.rotate(-0.25); rr(ctx, 0, -14, 120, 28, 8); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.restore();
        const pump = Math.sin(t * 10) * 0.5 + 0.5;
        sailor(ctx, dx + 120, dy - 64, 1.15, { body: '#991b1b', helm: '#d1d5db', face: 'grin', arm: t > 0.4 ? pump : 0 });
        sailor(ctx, dx - 10, dy - 64, 1.1, { body: '#7c3aed', helm: null, face: t > 1.2 ? 'grin' : 'calm', arm: 0.4 });
        ctx.save(); ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
        const cx0 = dx - 10, cy0 = dy - 64 - 1.1 * 90; ctx.moveTo(cx0 - 22, cy0); ctx.lineTo(cx0 - 22, cy0 - 26); ctx.lineTo(cx0 - 11, cy0 - 12); ctx.lineTo(cx0, cy0 - 30); ctx.lineTo(cx0 + 11, cy0 - 12); ctx.lineTo(cx0 + 22, cy0 - 26); ctx.lineTo(cx0 + 22, cy0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();

        // the stream of Greek Fire: nozzle -> galley deck
        const sx = dx + 360, sy = dy - 125, ex = gx - 110, ey = gy - 80, on = clamp((t - 0.45) / 0.55);
        if (on > 0) {
          const N = 40;
          for (let pass = 0; pass < 3; pass++) {
            ctx.strokeStyle = ['#dc2626', '#f97316', '#fde68a'][pass]; ctx.lineWidth = [44, 28, 12][pass]; ctx.lineCap = 'round'; ctx.beginPath();
            for (let i = 0; i <= N * on; i++) { const k = i / N, x = sx + (ex - sx) * k, y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * 170 + Math.sin(k * 20 - t * 25) * 6 * (1 - pass * 0.3);
              i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
          }
          for (let i = 0; i < 18; i++) { const k = (hash(i) + t * 1.3) % 1; if (k > on) continue; const x = sx + (ex - sx) * k, y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * 170 + (hash(i + 4) - 0.5) * 50;
            ctx.fillStyle = i % 2 ? '#fde047' : '#fb923c'; ctx.beginPath(); ctx.arc(x, y, 6 + hash(i + 7) * 8, 0, 7); ctx.fill(); }
        }

        // labels, bubble, stamp
        const lab = (txt, x, col) => { ctx.font = `900 34px ${FONT}`; const w = ctx.measureText(txt).width + 40; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4; rr(ctx, x - w / 2, 40, w, 56, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, 70); };
        lab(p.ally_label || 'BYZANTIUM', 470, '#6d28d9'); lab(p.enemy_label || 'VENICE', 1430, '#b91c1c');
        bubble(ctx, gx + 250, gy - 190, p.bubble_text || 'STOP THROWING WATER!', back((t - 3.0) / 0.3));
        stamp(ctx, p.stamp_text || 'FLEET ON FIRE!', 960, 200, back((t - 4.0) / 0.3), '#dc2626', '#fef08a', -0.05);
      },
    },
  ],
};
