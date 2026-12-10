// engine/scenes/packs/naval_siege_pack.mjs
// Empire Studio — Pack 11: Campaign, Armory & Greek Fire Naval Siege (#131–#138)
// Pure deterministic Canvas 2D · Zero external imports · Bottom 130px (y > 950) kept clear

const W = 1920, H = 1080;
const INK = '#2a1a1f';
const FONT = '"DejaVu Sans", Arial, sans-serif';

function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

function lerp(a, b, u) { return a + (b - a) * u; }

function smooth(a, b, x) {
        const u = clamp((x - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      }

function popEase(u) {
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

function drawSkyGround(ctx, skyTop, skyBot, groundCol, horizonY = 720) {
        const g = ctx.createLinearGradient(0, 0, 0, horizonY);
        g.addColorStop(0, skyTop);
        g.addColorStop(1, skyBot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, horizonY);
        ctx.fillStyle = groundCol;
        ctx.fillRect(0, horizonY, W, H - horizonY);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(W, horizonY);
        ctx.stroke();
      }

function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.05) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 44, pad: 72, min: 300, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT}`;
        const bw = Math.max(300, ctx.measureText(text).width + 72);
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

function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 540) {
        if (pop <= 0.01) return;
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 30, pad: 58, min: 210, bh: 78, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pop, pop);
        ctx.font = `900 30px ${FONT}`;
        const bw = Math.min(maxW, Math.max(210, ctx.measureText(text).width + 58));
        const bh = 78;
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
        } else if (tail === 'right') {
          ctx.moveTo(bw / 2 - 2, -12); ctx.lineTo(bw / 2 + 26, 6); ctx.lineTo(bw / 2 - 2, 18);
        } else {
          ctx.moveTo(-16, -bh / 2 + 2); ctx.lineTo(0, -bh / 2 - 26); ctx.lineTo(16, -bh / 2 + 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        if (tail === 'down') ctx.fillRect(-13, bh / 2 - 8, 26, 10);
        else if (tail === 'left') ctx.fillRect(-bw / 2 - 2, -9, 10, 24);
        else if (tail === 'right') ctx.fillRect(bw / 2 - 8, -9, 10, 24);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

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
          ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = face === 'rage' ? '#7f1d1d' : '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          rRect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, face === 'rage' ? R * 0.34 : R * 0.2, R * 0.1);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
        } else if (face === 'terrified' || face === 'jawdrop') {
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.18, R * 0.23, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.18, R * 0.23, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.048, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.048, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.ellipse(0, my + R * 0.12, R * 0.24, R * 0.28, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (face === 'starstruck') {
          const drawStar = (cx, cy, rad) => {
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.07);
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
              const a = -Math.PI / 2 + (i * Math.PI) / 5;
              const rr = i % 2 === 0 ? rad : rad * 0.45;
              if (i === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
              else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
          };
          drawStar(exL, ey, R * 0.24);
          drawStar(exR, ey, R * 0.24);
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.arc(0, my, R * 0.28, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (face === 'money') {
          ctx.font = `900 ${Math.round(R * 0.62)}px ${FONT}`;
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
          ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2);
          ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-R * 0.38, my - R * 0.05);
          ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.38, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.28, my + R * 0.32, 0, my + R * 0.3);
          ctx.quadraticCurveTo(-R * 0.28, my + R * 0.32, -R * 0.38, my - R * 0.05);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'sus') {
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
          ctx.moveTo(-R * 0.2, my + R * 0.08); ctx.lineTo(R * 0.2, my + R * 0.04);
          ctx.stroke();
        } else {
          // delight / proud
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
          ctx.moveTo(R * 0.58, -R * 0.48);
          ctx.quadraticCurveTo(R * 0.74, -R * 0.16, R * 0.58, -R * 0.1);
          ctx.quadraticCurveTo(R * 0.42, -R * 0.16, R * 0.58, -R * 0.48);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'delight', dir = 1, sweat = false }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);
        // Round egg white head with cool shading
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(4, R * 0.115);
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(180,196,222,0.34)';
        ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.stroke();

        drawFace(ctx, face, R, dir, sweat);

        ctx.lineWidth = Math.max(3.2, R * 0.095);
        ctx.lineJoin = 'round';
        if (role === 'king') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-R * 0.82, -R * 0.62); ctx.lineTo(-R * 0.94, -R * 1.42);
          ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.56);
          ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.94, -R * 1.42);
          ctx.lineTo(R * 0.82, -R * 0.62); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.13, 0, Math.PI * 2); ctx.fill();
        }
        } else if (role === 'viking') {
          // Horned Varangian helmet
          ctx.fillStyle = '#f1f5f9';
          ctx.beginPath();
          ctx.moveTo(-R * 0.74, -R * 0.64); ctx.quadraticCurveTo(-R * 1.38, -R * 1.24, -R * 0.9, -R * 1.56);
          ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(R * 0.74, -R * 0.64); ctx.quadraticCurveTo(R * 1.38, -R * 1.24, R * 0.9, -R * 1.56);
          ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.78); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#475569';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.04, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-R * 0.14, -R * 1.24, R * 0.28, R * 0.98);
        } else if (role === 'general' || role === 'soldier') {
          ctx.fillStyle = role === 'general' ? '#f59e0b' : '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'crusader') {
          // Great helm / Venetian knight helmet with red cross plume
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-R * 0.12, -R * 1.15, R * 0.24, R * 0.78);
          ctx.fillRect(-R * 0.42, -R * 0.86, R * 0.84, R * 0.22);
        } else if (role === 'envoy') {
          // Venetian Doge / Envoy cap
          ctx.fillStyle = '#b91c1c';
          ctx.beginPath();
          ctx.moveTo(-R * 0.95, -R * 0.48);
          ctx.quadraticCurveTo(-R * 0.9, -R * 1.35, 0, -R * 1.32);
          ctx.quadraticCurveTo(R * 0.95, -R * 1.25, R * 0.95, -R * 0.48);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          rRect(ctx, -R * 0.98, -R * 0.62, R * 1.96, R * 0.24, 6); ctx.fill(); ctx.stroke();
        } else if (role === 'engineer') {
          // Leather worker bandana / cap + goggles
          ctx.fillStyle = '#b45309';
          ctx.beginPath(); ctx.arc(0, -R * 0.28, R * 1.02, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(-R * 0.3, -R * 0.65, R * 0.2, 0, Math.PI * 2);
          ctx.arc(R * 0.3, -R * 0.65, R * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'delight', sweat = false,
          weapon = 'none', shield = false, cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = 24, torsoH = 46, legLen = 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'hop' || pose === 'run') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'run' ? 16 : 12);
          lean = (pose === 'run' ? 0.16 : 0.08) * dir;
          legA = Math.sin(cyc) * 0.68; legB = -Math.sin(cyc) * 0.68;
          armAng = pose === 'run' ? -1.4 + Math.sin(cyc) * 0.8 : -0.3 + Math.sin(cyc) * 0.35;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 16;
          legA = Math.sin(cyc) * 0.25; legB = -Math.sin(cyc) * 0.25;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.38;
        } else if (pose === 'hammer') {
          bob = Math.sin(cyc * 2) * -3;
          lean = 0.14 * dir;
          legA = 0.3; legB = -0.3;
          armAng = -1.6 + Math.abs(Math.sin(cyc)) * 1.95;
        } else if (pose === 'raiseTorch') {
          bob = Math.sin(cyc) * -2;
          armAng = -2.1;
        } else if (pose === 'dropTorch') {
          bob = -4; lean = 0.14 * dir;
          armAng = 0.25;
        } else if (pose === 'pull') {
          lean = -0.18 * dir;
          armAng = -0.2;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        // Ground shadow
        ctx.fillStyle = 'rgba(15,10,14,0.26)';
        ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 1.0, 7, 0, 0, Math.PI * 2); ctx.fill();

        // Cape
        if (cape) {
          ctx.fillStyle = role === 'king' ? '#7f1d1d' : role === 'general' ? '#991b1b' : '#b45309';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(-dir * torsoW * 0.35, shY);
          ctx.quadraticCurveTo(-dir * 52, shY + 22, -dir * 66, hipY + 26 + Math.sin(cyc) * 8);
          ctx.lineTo(-dir * 24, hipY + 30); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }

        // Legs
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
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'viking') { col = tunicCol || '#1d4ed8'; shade = '#1e3a8a'; }
        else if (role === 'general') { col = '#991b1b'; shade = '#7f1d1d'; }
        else if (role === 'crusader') { col = '#f8fafc'; shade = '#cbd5e1'; }
        else if (role === 'envoy') { col = '#b91c1c'; shade = '#7f1d1d'; }
        else if (role === 'engineer') { col = tunicCol || '#d97706'; shade = '#92400e'; }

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

        // Outfit trim
        if (role === 'king') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'viking' || role === 'general' || role === 'soldier') {
          ctx.fillStyle = '#94a3b8'; rRect(ctx, -torsoW * 0.74, -torsoH * 0.84, torsoW * 1.48, torsoH * 0.5, 7);
          ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        } else if (role === 'crusader') {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-5, -torsoH * 0.85, 10, torsoH * 0.68);
          ctx.fillRect(-15, -torsoH * 0.62, 30, 10);
        } else if (role === 'engineer') {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 9);
        }

        // Head
        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        // Front Arm & Held Item
        const lsY = -torsoH * 0.72;
        const hx = dir * 22 + Math.cos(armAng) * 14 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 18;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.24, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'axe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.7) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5;
          ctx.beginPath(); ctx.moveTo(-dir * 16, 0); ctx.lineTo(dir * 42, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(dir * 26, -4); ctx.quadraticCurveTo(dir * 44, -22, dir * 50, -14);
          ctx.quadraticCurveTo(dir * 54, 0, dir * 50, 14); ctx.quadraticCurveTo(dir * 44, 22, dir * 26, 4);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 26, 0); ctx.lineTo(dir * 48, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 44, -7); ctx.lineTo(dir * 66, 0); ctx.lineTo(dir * 44, 7); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'hammer') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.4) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 32, 0); ctx.stroke();
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, dir * 24, -12, dir * 16, 24, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'torch') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.6) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-dir * 12, 0); ctx.lineTo(dir * 38, 0); ctx.stroke();
          ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(dir * 44, 0, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(dir * 44, 0, 8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (weapon === 'blueprint') {
          ctx.fillStyle = '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, hx - 12, hy - 18, 28, 36, 5); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(hx - 6, hy - 6); ctx.lineTo(hx + 10, hy - 6);
          ctx.moveTo(hx - 6, hy + 4); ctx.lineTo(hx + 10, hy + 4); ctx.stroke();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.75, -torsoH * 0.42);
          ctx.fillStyle = role === 'viking' ? '#2563eb' : '#991b1b';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
          ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

function drawChainLink(ctx, x, y, ang, scale = 1, brokenHalf = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(scale, scale);
        ctx.lineWidth = 10;
        ctx.strokeStyle = INK;
        if (brokenHalf === 0) {
          rRect(ctx, -34, -18, 68, 36, 18);
          ctx.stroke();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#64748b';
          rRect(ctx, -34, -18, 68, 36, 18);
          ctx.stroke();
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(18, -14); ctx.stroke();
        } else {
          // Jagged snapped link end
          ctx.fillStyle = '#475569';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-24, -14); ctx.lineTo(14, -14); ctx.lineTo(4, -2); ctx.lineTo(18, 6);
          ctx.lineTo(10, 14); ctx.lineTo(-24, 14); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

function drawVenetianGalley(ctx, x, y, sc, lt, idx = 0) {
        ctx.save();
        const bob = Math.sin(lt * 5 + idx * 1.7) * 8;
        const pitch = Math.sin(lt * 4 + idx) * 0.03;
        ctx.translate(x, y + bob);
        ctx.rotate(pitch);
        ctx.scale(sc, sc);

        // Oars churning water
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
        for (let k = 0; k < 6; k++) {
          const ox = -110 + k * 38;
          const sw = Math.sin(lt * 10 + k * 0.45 + idx) * 16;
          ctx.beginPath(); ctx.moveTo(ox, 20); ctx.lineTo(ox - 18 + sw, 68); ctx.stroke();
        }

        // Mast & billowing Crusader/Venetian red-cross sail
        ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.fillRect(-10, -230, 20, 235); ctx.strokeRect(-10, -230, 20, 235);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-95, -210);
        ctx.quadraticCurveTo(10, -230, 115, -205);
        ctx.quadraticCurveTo(155, -125, 118, -42);
        ctx.quadraticCurveTo(10, -64, -95, -48);
        ctx.quadraticCurveTo(-60, -128, -95, -210);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Crimson Cross on sail
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-4, -198, 28, 132);
        ctx.fillRect(-52, -148, 124, 28);

        // Armored Hull
        ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-175, -26);
        ctx.lineTo(150, -24);
        ctx.lineTo(205, 8);
        ctx.lineTo(140, 48);
        ctx.lineTo(-145, 48);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Iron armor plating & rivets along hull
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(40, -20); ctx.lineTo(155, -18); ctx.lineTo(192, 8); ctx.lineTo(145, 34); ctx.lineTo(40, 34);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Giant Spiked Bronze Ramming Prow
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.moveTo(155, -8); ctx.lineTo(258, 14); ctx.lineTo(150, 34); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(212, 5); ctx.lineTo(252, 14); ctx.lineTo(210, 21); ctx.closePath(); ctx.fill();

        // White sea foam wake at bow
        ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
        ctx.beginPath(); ctx.ellipse(175, 48, 52 + Math.sin(lt * 12) * 8, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

function drawFireBarge(ctx, x, y, sc, lt, idx = 0) {
        ctx.save();
        const bob = Math.sin(lt * 7 + idx * 1.4) * 7;
        ctx.translate(x, y + bob);
        ctx.scale(sc, sc);

        // Red-Gold Byzantine Sail
        ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-48, -145); ctx.quadraticCurveTo(12, -162, 65, -135);
        ctx.quadraticCurveTo(90, -78, 62, -25); ctx.quadraticCurveTo(8, -42, -48, -30);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(16, -86, 18, 0, Math.PI * 2); ctx.fill();

        // Wooden hull
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-110, -18); ctx.lineTo(105, -18); ctx.lineTo(132, 10);
        ctx.lineTo(92, 36); ctx.lineTo(-95, 36); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Bronze Dragon-Head Siphon Nozzle at Bow
        ctx.fillStyle = '#d97706';
        rRect(ctx, 74, -44, 62, 30, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(118, -34, 5, 0, Math.PI * 2); ctx.fill();

        // Roaring Greek Fire Plume blasting forward!
        const fl = Math.sin(lt * 24 + idx * 2.3) * 14;
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(136, -34);
        ctx.quadraticCurveTo(215, -72 + fl, 290, -32);
        ctx.quadraticCurveTo(225, 16 - fl, 136, -20);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(136, -31);
        ctx.quadraticCurveTo(195, -52 - fl * 0.5, 245, -30);
        ctx.quadraticCurveTo(195, -4 + fl * 0.5, 136, -23);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(74, 222, 128, 0.72)';
        ctx.beginPath();
        ctx.ellipse(210, -28 + fl * 0.3, 36, 10, 0, 0, Math.PI * 2); ctx.fill();

        // Water wake
        ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
        ctx.beginPath(); ctx.ellipse(-105, 34, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

function render_armory_deal_unlock(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const dealText = (p && p.deal_text) || '5% VENICE LOOT';
        const mathText = (p && p.math_text) || '+$$$ PROFIT!';
        const stampText = (p && p.stamp_text) || 'DEAL! ARMORY OPEN!';

        // Stone castle corridor background
        drawSkyGround(ctx, '#292524', '#44403c', '#57534e', 745);
        ctx.strokeStyle = 'rgba(24,20,18,0.45)'; ctx.lineWidth = 4;
        for (let row = 0; row < 8; row++) {
          const y = row * 92;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          for (let col = 0; col < 10; col++) {
            const x = col * 210 + (row % 2) * 105;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 92); ctx.stroke();
          }
        }

        // Wall Torches casting flickering warm light
        [200, 1720].forEach((tx, idx) => {
          const fl = Math.sin(lt * 18 + idx * 2) * 8;
          const rg = ctx.createRadialGradient(tx, 340, 18, tx, 340, 220 + fl);
          rg.addColorStop(0, 'rgba(251,146,60,0.48)'); rg.addColorStop(1, 'rgba(251,146,60,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(tx, 340, 230, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#44403c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, tx - 14, 360, 28, 120, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(tx, 345, 28 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(tx, 350, 14, 0, Math.PI * 2); ctx.fill();
        });

        // Stone archway frame for armory doors
        const dx = 650, dy = 175, dw = 620, dh = 570;
        ctx.fillStyle = '#78716c'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        rRect(ctx, dx - 34, dy - 34, dw + 68, dh + 38, 36); ctx.fill(); ctx.stroke();

        // Golden-lit interior armory vault (visible as doors open after 1.5s)
        const openP = smooth(1.5, 2.35, lt);
        const vg = ctx.createRadialGradient(W / 2, dy + 280, 40, W / 2, dy + 280, 380);
        vg.addColorStop(0, '#fef08a'); vg.addColorStop(0.55, '#d97706'); vg.addColorStop(1, '#451a03');
        ctx.fillStyle = vg; ctx.fillRect(dx, dy, dw, dh);

        // Weapon racks inside the vault (axes, spears, shields, helmets)
        ctx.save();
        ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
        for (let r = 0; r < 3; r++) {
          const ry = dy + 115 + r * 160;
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.fillRect(dx + 20, ry + 70, dw - 40, 18); ctx.strokeRect(dx + 20, ry + 70, dw - 40, 18);
          for (let i = 0; i < 6; i++) {
            const wx = dx + 75 + i * 94;
            if (r === 0) {
              // Gleaming battle axes
              ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
              ctx.beginPath(); ctx.moveTo(wx, ry + 68); ctx.lineTo(wx, ry - 20); ctx.stroke();
              ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(wx + 12, ry + 4, 22, -Math.PI * 0.45, Math.PI * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
            } else if (r === 1) {
              // Round Viking shields
              ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
              ctx.beginPath(); ctx.arc(wx, ry + 26, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(wx, ry + 26, 12, 0, Math.PI * 2); ctx.fill();
            } else {
              // Spears & helmets
              ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.arc(wx, ry + 54, 24, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
          }
        }
        // Sparkles inside open vault
        if (openP > 0.2) {
          for (let s = 0; s < 10; s++) {
            const sx = dx + 60 + hash01(s * 5.3) * (dw - 120);
            const sy = dy + 50 + hash01(s * 9.7) * (dh - 100);
            const sp = 0.5 + 0.5 * Math.sin(lt * 10 + s * 2);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(sx, sy, 8 * sp * openP, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();

        // Heavy double doors swinging open smoothly
        const leafW = (dw / 2) * (1 - openP * 0.84);
        // Left door leaf
        ctx.fillStyle = '#5c3317'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.fillRect(dx, dy, leafW, dh); ctx.strokeRect(dx, dy, leafW, dh);
        ctx.fillStyle = '#334155';
        ctx.fillRect(dx, dy + 115, leafW, 28); ctx.fillRect(dx, dy + 420, leafW, 28);
        // Right door leaf
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(dx + dw - leafW, dy, leafW, dh); ctx.strokeRect(dx + dw - leafW, dy, leafW, dh);
        ctx.fillStyle = '#334155';
        ctx.fillRect(dx + dw - leafW, dy + 115, leafW, 28); ctx.fillRect(dx + dw - leafW, dy + 420, leafW, 28);

        // Giant Iron Padlock snapping open at 1.45s
        if (lt < 1.45) {
          const wob = lt > 1.15 ? Math.sin(lt * 60) * 6 : 0;
          ctx.save(); ctx.translate(W / 2 + wob, dy + 285);
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 14;
          ctx.beginPath(); ctx.arc(0, -32, 30, Math.PI, 0); ctx.stroke();
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -46, -30, 92, 84, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 6, 12, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (lt < 2.2) {
          const ft = lt - 1.45;
          ctx.save();
          ctx.translate(W / 2 + ft * 420, dy + 285 - ft * 520 + ft * ft * 640);
          ctx.rotate(ft * 12);
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -38, -26, 76, 68, 12); ctx.fill(); ctx.stroke();
          ctx.restore();
          if (ft < 0.45) drawStamp(ctx, 'CLICK!', W / 2, dy + 260, popEase(clamp(ft / 0.2, 0, 1)), '#facc15', '#dc2626', 0.08);
        }

        // Two Varangian Viking mercenaries calculating then cheering!
        const faceNow = lt < 0.85 ? 'sus' : lt < 1.55 ? 'money' : 'delight';
        const poseNow = lt < 1.55 ? 'idle' : 'cheer';
        drawChar(ctx, { x: 430, y: 845, scale: 2.35, dir: 1, role: 'viking', face: faceNow, weapon: lt >= 1.55 ? 'axe' : 'none', shield: lt >= 1.55, cape: true, phase: lt * 2.2, pose: poseNow });
        drawChar(ctx, { x: 1490, y: 845, scale: 2.35, dir: -1, role: 'viking', tunicCol: '#0f766e', face: faceNow, weapon: lt >= 1.55 ? 'axe' : 'none', shield: lt >= 1.55, phase: lt * 2.2 + 0.4, pose: poseNow });

        // 0.0–1.5s: Parchment Deal Scroll & Sliding Abacus Math
        if (lt < 1.55) {
          const sp = popEase(clamp(lt / 0.28, 0, 1));
          ctx.save(); ctx.translate(W / 2, 540); ctx.scale(sp, sp);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, -230, -82, 460, 164, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(dealText, 0, -18);
          // Mini Abacus bar with sliding beads
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-165, 36); ctx.lineTo(165, 36); ctx.stroke();
          for (let b = 0; b < 5; b++) {
            const bx = lerp(-135 + b * 45, -35 + b * 45, smooth(0.3, 1.0, lt));
            ctx.fillStyle = b % 2 === 0 ? '#dc2626' : '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(bx, 36, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
          if (lt > 0.55) {
            drawBubble(ctx, 430, 390, mathText, popEase(clamp((lt - 0.55) / 0.25, 0, 1)), 'down', 320);
            drawBubble(ctx, 1490, 390, '5% = HUGE GOLD!', popEase(clamp((lt - 0.78) / 0.25, 0, 1)), 'down', 370);
          }
        }

        // Big celebratory stamp after doors swing wide
        if (lt > 1.9) {
          drawStamp(ctx, stampText, W / 2, 130, popEase(clamp((lt - 1.9) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        }
      }

function render_army_rally_cheer(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const b1 = (p && p.bubble1) || '5% LOOT?!';
        const b2 = (p && p.bubble2) || 'DEAL!';
        const b3 = (p && p.bubble3) || 'WE FIGHT TILL DAWN!';
        const stampText = (p && p.stamp_text) || 'MORALE +100% · FIGHTING!';

        // Golden sunrise hype sky
        drawSkyGround(ctx, '#7c2d12', '#f59e0b', '#574231', 735);

        // Pulsing radial hype speedlines behind crowd
        ctx.save();
        ctx.translate(W / 2, 560);
        ctx.rotate(lt * 0.28);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(254,240,138,0.22)' : 'rgba(234,88,12,0.14)';
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.arc(0, 0, 1350, (i / 24) * Math.PI * 2, ((i + 0.45) / 24) * Math.PI * 2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // Courtyard castle battlements background
        ctx.fillStyle = '#78716c'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(0, 520, W, 220);
        for (let x = 0; x < W; x += 120) {
          ctx.fillRect(x, 465, 68, 58); ctx.strokeRect(x, 465, 68, 58);
        }

        // Waving Red & Gold Byzantine Banners on tall poles
        [170, 520, 1400, 1750].forEach((bx, idx) => {
          const wave = Math.sin(lt * 6 + idx) * 18;
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(bx, 120); ctx.lineTo(bx, 735); ctx.stroke();
          ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(bx, 145);
          ctx.quadraticCurveTo(bx + 75, 130 + wave, bx + 150, 155 + wave * 0.6);
          ctx.lineTo(bx + 128, 220 + wave * 0.4);
          ctx.lineTo(bx + 152, 285 + wave * 0.8);
          ctx.quadraticCurveTo(bx + 75, 265 + wave, bx, 280);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Gold imperial cross on banner (same Byzantine flag as the battle scenes)
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          const ex = bx + 68, ey = 212 + wave * 0.4;
          ctx.fillRect(ex - 8, ey - 34, 16, 68); ctx.strokeRect(ex - 8, ey - 34, 16, 68);
          ctx.fillRect(ex - 30, ey - 8, 60, 16); ctx.strokeRect(ex - 30, ey - 8, 60, 16);
          ctx.fillRect(ex - 7, ey - 7, 14, 14);
        });

        // Back row (7 energetic Viking & Byzantine troops hopping in wave)
        for (let i = 0; i < 7; i++) {
          const sx = 175 + i * 260;
          const isVik = i % 2 === 0;
          drawChar(ctx, {
            x: sx, y: 765, scale: 1.4, dir: i < 3 ? 1 : -1,
            role: isVik ? 'viking' : 'soldier',
            tunicCol: isVik ? '#1d4ed8' : '#b91c1c',
            weapon: isVik ? 'axe' : 'spear',
            shield: true, face: 'delight',
            phase: lt * 2.5 + i * 0.22, pose: 'cheer'
          });
        }

        // Mid row (6 cheering soldiers & Vikings)
        [240, 520, 740, 1180, 1400, 1680].forEach((sx, i) => {
          const isVik = i % 2 === 1;
          drawChar(ctx, {
            x: sx, y: 855, scale: 1.72, dir: i < 3 ? 1 : -1,
            role: isVik ? 'viking' : 'soldier',
            tunicCol: isVik ? '#0f766e' : '#991b1b',
            weapon: isVik ? 'axe' : 'spear',
            shield: true, face: 'proud',
            phase: lt * 2.8 + i * 0.31, pose: 'cheer'
          });
        });

        // Front center hero: Varangian Guard Leader Olaf roaring!
        drawChar(ctx, {
          x: W / 2, y: 920, scale: 2.38, dir: 1,
          role: 'viking', tunicCol: '#1d4ed8',
          weapon: 'axe', shield: true, cape: true,
          face: 'delight', phase: lt * 2.6, pose: 'cheer'
        });

        // Confetti / hype sparks rising
        for (let c = 0; c < 18; c++) {
          const cx = hash01(c * 7.1) * W;
          const cy = (820 - ((lt * 190 + hash01(c * 13.7) * 600) % 720));
          ctx.fillStyle = c % 2 === 0 ? '#facc15' : '#fef08a';
          ctx.fillRect(cx, cy, 14, 14);
        }

        // Sequential comic speech bubbles
        if (lt > 0.3) drawBubble(ctx, 410, 355, b1, popEase(clamp((lt - 0.3) / 0.26, 0, 1)), 'down', 340);
        if (lt > 1.05) drawBubble(ctx, 1510, 355, b2, popEase(clamp((lt - 1.05) / 0.26, 0, 1)), 'down', 300);
        if (lt > 1.75) drawBubble(ctx, W / 2, 300, b3, popEase(clamp((lt - 1.75) / 0.26, 0, 1)), 'down', 520);

        // Top Hype Stamp
        if (lt > 2.3) {
          drawStamp(ctx, stampText, W / 2, 130, popEase(clamp((lt - 2.3) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.03);
        }
      }

function render_shipyard_hackathon(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const noteText = (p && p.note_text) || 'UNPAID HACKATHON · 3 AM';
        const countLabel = (p && p.count_label) || 'FIRE BARGES READY';
        const stampText = (p && p.stamp_text) || '12 FIRE BARGES BUILT!';

        // Night harbor drydock sky & water
        drawSkyGround(ctx, '#060a16', '#1e293b', '#1e3a5f', 640);
        // Stars & Moon
        ctx.fillStyle = '#fef9c3';
        for (let i = 0; i < 40; i++) {
          ctx.beginPath(); ctx.arc(hash01(i * 4.9) * W, hash01(i * 8.3) * 420, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(1710, 175, 52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0e1629'; ctx.beginPath(); ctx.arc(1732, 162, 46, 0, Math.PI * 2); ctx.fill();

        // Stone drydock floor
        ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(0, 740, W, H - 740);
        ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(W, 740); ctx.stroke();

        // Tall Wooden Shipyard Crane (Right)
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(1560, 745); ctx.lineTo(1560, 210); ctx.lineTo(1310, 275); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.strokeRect(1548, 210, 24, 535);

        // Timber scaffolding behind barge
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 12;
        [640, 860, 1080, 1300].forEach(sx => {
          ctx.beginPath(); ctx.moveTo(sx, 380); ctx.lineTo(sx, 745); ctx.stroke();
        });
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(580, 560); ctx.lineTo(1380, 560); ctx.stroke();

        // Center Fire Barge Hull assembling piece-by-piece over lt!
        const pRibs = smooth(0.0, 0.9, lt);
        const pPlanks = smooth(0.85, 2.0, lt);
        const pDragon = smooth(1.95, 2.95, lt);

        // Drydock timber cradles
        ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        [720, 980, 1240].forEach(cx => { ctx.fillRect(cx - 24, 710, 48, 40); ctx.strokeRect(cx - 24, 710, 48, 40); });

        // Stage 1: Curved hull ribs
        if (pRibs > 0.02) {
          ctx.save();
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 14;
          for (let r = 0; r < 7; r++) {
            const rp = clamp((pRibs * 7) - r, 0, 1);
            if (rp <= 0) continue;
            const rx = 640 + r * 115;
            ctx.beginPath();
            ctx.moveTo(rx, 715);
            ctx.quadraticCurveTo(rx - 22, 620, rx - 10, lerp(715, 515, rp));
            ctx.stroke();
          }
          ctx.restore();
        }

        // Stage 2: Hull planks & deck slamming into place
        if (pPlanks > 0.02) {
          ctx.save();
          ctx.translate(0, lerp(-110, 0, popEase(pPlanks)));
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(575, 540); ctx.lineTo(1365, 540); ctx.lineTo(1435, 625);
          ctx.lineTo(1320, 715); ctx.lineTo(635, 715); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Plank stripes
          ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(598, 595); ctx.lineTo(1408, 595);
          ctx.moveTo(618, 655); ctx.lineTo(1375, 655);
          ctx.stroke();
          // Red & gold shield accents on barge side
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(710 + s * 138, 575, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(710 + s * 138, 575, 8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // Stage 3: Bronze Dragon-Head Siphon Nozzle lowered by crane onto the bow!
        const nozY = lerp(330, 488, smooth(1.95, 2.85, lt));
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        if (lt < 2.95) {
          ctx.beginPath(); ctx.moveTo(1395, 255); ctx.lineTo(1395, nozY); ctx.stroke();
        }
        if (pDragon > 0.01) {
          ctx.save(); ctx.translate(1395, nozY);
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -78, -32, 152, 68, 16); ctx.fill(); ctx.stroke();
          // Dragon jaws & glowing eye
          ctx.fillStyle = '#b45309';
          ctx.beginPath(); ctx.moveTo(62, -30); ctx.lineTo(118, -14); ctx.lineTo(118, 22); ctx.lineTo(62, 34); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(54, -10, 9, 0, Math.PI * 2); ctx.fill();
          // Test spark puff when mounted
          if (lt > 2.85) {
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(135, 4, 24 + Math.sin(lt * 25) * 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(135, 4, 11, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // 4 Shipwright Engineers hammering + holding glowing blueprint
        drawChar(ctx, { x: 475, y: 845, scale: 1.85, dir: 1, role: 'engineer', tunicCol: '#0369a1', weapon: 'blueprint', face: 'starstruck', phase: lt * 1.8, pose: 'idle' });
        drawChar(ctx, { x: 755, y: 830, scale: 1.75, dir: 1, role: 'engineer', tunicCol: '#d97706', weapon: 'hammer', face: 'angry', sweat: true, phase: lt * 3.8, pose: 'hammer' });
        drawChar(ctx, { x: 1125, y: 830, scale: 1.75, dir: -1, role: 'engineer', tunicCol: '#b45309', weapon: 'hammer', face: 'angry', sweat: true, phase: lt * 4.1 + 0.5, pose: 'hammer' });
        drawChar(ctx, { x: 1475, y: 845, scale: 1.8, dir: -1, role: 'engineer', tunicCol: '#0f766e', weapon: 'hammer', face: 'delight', phase: lt * 3.5 + 0.2, pose: 'hammer' });

        // Deterministic hammering sparks flying!
        [800, 1080, 1430].forEach((sx, idx) => {
          for (let k = 0; k < 6; k++) {
            const age = (lt * 3.2 + k * 0.17 + idx * 0.4) % 1;
            const ang = -Math.PI * 0.85 + hash01(k * 9 + idx * 3) * Math.PI * 0.7;
            const dist = age * 95;
            ctx.fillStyle = k % 2 === 0 ? '#fef08a' : '#fb923c';
            ctx.beginPath();
            ctx.arc(sx + Math.cos(ang) * dist, 670 + Math.sin(ang) * dist + age * age * 55, 5 * (1 - age), 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Funny Office Desk Corner (Bottom-Left): Stacked Iced Coffees + Sticky Note
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rRect(ctx, 68, 725, 310, 165, 12); ctx.fill(); ctx.stroke();
        // Stacked Iced Coffee Cups
        [120, 185, 250].forEach((cx, i) => {
          ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rRect(ctx, cx - 20, 668, 40, 56, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 16, 682, 32, 38);
          ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(cx, 668); ctx.lineTo(cx + 8, 638); ctx.stroke();
        });
        // Bright yellow sticky note
        ctx.save(); ctx.translate(222, 815); ctx.rotate(-0.04);
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rRect(ctx, -148, -46, 296, 92, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(noteText, 0, 6, 272);
        ctx.restore();

        // Top HUD Progress Bar: 0/12 -> 12/12 FIRE BARGES READY
        const prog = smooth(0.15, 3.1, lt);
        const built = Math.round(prog * 12);
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        rRect(ctx, 430, 54, 1060, 74, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e293b'; rRect(ctx, 448, 68, 1024, 46, 12); ctx.fill();
        ctx.fillStyle = built >= 12 ? '#16a34a' : '#f59e0b';
        rRect(ctx, 448, 68, Math.max(24, 1024 * prog), 46, 12); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 5; ctx.strokeStyle = INK;
        const barTxt = `${built}/12 ${countLabel}`;
        ctx.strokeText(barTxt, W / 2, 92); ctx.fillText(barTxt, W / 2, 92);

        if (lt > 3.1) {
          drawStamp(ctx, stampText, W / 2, 225, popEase(clamp((lt - 3.1) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        }
      }

function render_weapon_test_fire(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const bubbleText = (p && p.bubble_text) || 'WATER MAKES IT BRIGHTER?!';
        const stampText = (p && p.stamp_text) || 'GREEK FIRE: ONLINE!';

        const firing = lt >= 0.8;
        const boosted = lt >= 2.0;

        // Night harbor sky — glows fiery orange once Greek Fire blasts!
        const sg = ctx.createLinearGradient(0, 0, 0, 660);
        sg.addColorStop(0, boosted ? '#2b0909' : '#060a18');
        sg.addColorStop(1, boosted ? '#9a3412' : firing ? '#451a03' : '#1e1b4b');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 660);

        // Crescent moon
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(1650, 165, 54, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = boosted ? '#45110a' : '#0f172a';
        ctx.beginPath(); ctx.arc(1675, 152, 48, 0, Math.PI * 2); ctx.fill();

        // Dark Choppy Ocean on right (x: 640..1920, y: 650..1080)
        ctx.fillStyle = '#0f294a'; ctx.fillRect(620, 650, W - 620, H - 650);
        // Glowing fire reflection on water
        if (firing) {
          const rg = ctx.createRadialGradient(1250, 740, 40, 1250, 740, boosted ? 620 : 420);
          rg.addColorStop(0, boosted ? 'rgba(253,224,71,0.65)' : 'rgba(249,115,22,0.45)');
          rg.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = rg; ctx.fillRect(640, 650, W - 640, 320);
        }
        // Ocean wave crests
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        for (let row = 0; row < 5; row++) {
          const wy = 685 + row * 56;
          ctx.beginPath();
          for (let wx = 660; wx < W; wx += 90) {
            const ox = (wx + lt * (40 + row * 12)) % (W - 660) + 660;
            ctx.moveTo(ox, wy);
            ctx.quadraticCurveTo(ox + 28, wy - 10, ox + 56, wy);
          }
          ctx.stroke();
        }

        // Stone Harbor Pier on left (x: 0..680, y: 635..1080)
        ctx.fillStyle = '#78716c'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.fillRect(0, 635, 680, H - 635);
        ctx.strokeRect(-6, 635, 686, H - 635);
        ctx.fillStyle = '#57534e';
        for (let bx = 30; bx < 640; bx += 130) {
          ctx.strokeRect(bx, 675, 110, 65);
          ctx.strokeRect(bx + 45, 760, 110, 65);
        }

        // Riveted Bronze Siphon Pump + Dragon Nozzle on Pier Edge
        ctx.save(); ctx.translate(560, 560);
        ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rRect(ctx, -90, -45, 155, 120, 20); ctx.fill(); ctx.stroke();
        // Brass pipe & nozzle pointing right
        ctx.fillStyle = '#d97706';
        rRect(ctx, 42, -32, 96, 44, 10); ctx.fill(); ctx.stroke();
        // Rivets
        ctx.fillStyle = '#fef08a';
        [-60, -15, 30].forEach(rx => {
          ctx.beginPath(); ctx.arc(rx, -22, 5, 0, Math.PI * 2); ctx.arc(rx, 52, 5, 0, Math.PI * 2); ctx.fill();
        });
        // Red Mechanical Test Lever
        const levAng = lerp(-0.65, 0.7, smooth(0.25, 0.8, lt));
        ctx.save(); ctx.translate(-78, 25); ctx.rotate(levAng);
        ctx.strokeStyle = INK; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -110); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, -118, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        if (lt >= 0.72 && lt < 1.25) {
          drawStamp(ctx, 'CLANK!', 480, 410, popEase(clamp((lt - 0.72) / 0.2, 0, 1)), '#facc15', '#dc2626', -0.08);
        }

        // Emperor & General Theodoros on pier
        const reactFace = boosted ? 'starstruck' : firing ? 'jawdrop' : 'sus';
        drawChar(ctx, { x: 195, y: 635, scale: 2.15, dir: 1, role: 'king', cape: true, face: boosted ? 'starstruck' : firing ? 'delight' : 'sus', phase: lt * 1.6 });
        drawChar(ctx, { x: 395, y: 635, scale: 2.15, dir: 1, role: 'general', cape: true, face: reactFace, phase: lt * 1.8, pose: lt < 0.85 ? 'pull' : 'cheer' });

        // Pressurized Greek Fire Stream (0.8s..4.0s)
        if (firing) {
          const jetP = smooth(0.8, 1.35, lt);
          const endX = lerp(700, 1740, jetP);
          const fl = Math.sin(lt * 28) * 18;

          // Multi-layered liquid flame jet arcing onto ocean
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 62;
          ctx.beginPath(); ctx.moveTo(696, 548); ctx.quadraticCurveTo(1060, 495 + fl, endX, 680); ctx.stroke();
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 40;
          ctx.beginPath(); ctx.moveTo(696, 548); ctx.quadraticCurveTo(1060, 500 - fl * 0.5, endX, 680); ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 20;
          ctx.beginPath(); ctx.moveTo(696, 548); ctx.quadraticCurveTo(1060, 502 + fl * 0.4, endX, 680); ctx.stroke();
          // Eerie alchemical green streak
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.78)'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(720, 550); ctx.quadraticCurveTo(1050, 515 - fl * 0.6, endX - 60, 678); ctx.stroke();

          // Floating fire tongues burning ON TOP of seawater!
          const hMul = boosted ? 2.15 : 1.0;
          for (let f = 0; f < 9; f++) {
            const fx = 940 + f * 92;
            if (fx > endX + 40) continue;
            const fh = (95 + hash01(f * 5.7) * 85 + Math.sin(lt * 20 + f * 1.9) * 26) * hMul;
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.moveTo(fx - 46, 695); ctx.quadraticCurveTo(fx - 12, 695 - fh, fx, 695 - fh - 32);
            ctx.quadraticCurveTo(fx + 22, 695 - fh * 0.8, fx + 46, 695); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(fx - 26, 695); ctx.quadraticCurveTo(fx, 695 - fh * 0.72, fx + 26, 695); ctx.closePath(); ctx.fill();
            if (boosted && f % 2 === 0) {
              ctx.fillStyle = 'rgba(74, 222, 128, 0.72)';
              ctx.beginPath(); ctx.moveTo(fx - 16, 695); ctx.quadraticCurveTo(fx, 695 - fh * 0.48, fx + 16, 695); ctx.closePath(); ctx.fill();
            }
          }
        }

        // 1.65–2.15s: Seawater Splash Arc hitting flames -> triggers 2x fire explosion!
        if (lt >= 1.65 && lt < 2.35) {
          const sp = clamp((lt - 1.65) / 0.35, 0, 1);
          const wx = lerp(1520, 1290, sp);
          const wy = lerp(690, 675, sp) - Math.sin(sp * Math.PI) * 220;
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          for (let d = 0; d < 7; d++) {
            const ox = (hash01(d * 7.3) - 0.5) * 90;
            const oy = (hash01(d * 11.1) - 0.5) * 60;
            ctx.beginPath(); ctx.arc(wx + ox, wy + oy, 18 * (1 - clamp((lt - 2.0) / 0.35, 0, 1)), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          if (lt >= 1.98 && lt < 2.35) {
            // Blinding flash ring when water supercharges Greek Fire
            ctx.fillStyle = `rgba(254,240,138,${(0.75 * (1 - (lt - 1.98) / 0.37)).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(1300, 560, 260 + (lt - 1.98) * 600, 0, Math.PI * 2); ctx.fill();
          }
        }

        if (boosted) {
          drawBubble(ctx, 430, 285, bubbleText, popEase(clamp((lt - 2.08) / 0.28, 0, 1)), 'down', 520);
        }
        if (lt > 2.55) {
          drawStamp(ctx, stampText, 1340, 145, popEase(clamp((lt - 2.55) / 0.28, 0, 1)), '#ea580c', '#fef08a', -0.04);
        }
      }

function render_enemy_camp_panic(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const scrollText = (p && p.scroll_text) || 'RUMOR: FLOATING FLAMETHROWERS';
        const b1 = (p && p.bubble1) || 'BURNS ON WATER?!';
        const b2 = (p && p.bubble2) || "I DIDN'T SIGN UP FOR THIS!";
        const b3 = (p && p.bubble3) || 'CANCEL THE CRUSADE!';
        const stampText = (p && p.stamp_text) || 'ENEMY MORALE: PANIC!';

        // Eerie red moonlit coastal camp
        drawSkyGround(ctx, '#1a060b', '#450a0a', '#292524', 655);
        ctx.fillStyle = '#fca5a5';
        ctx.beginPath(); ctx.arc(1630, 165, 62, 0, Math.PI * 2); ctx.fill();

        // Silhouetted Venetian warship masts in distant bay
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 555, W, 105);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 7;
        [240, 560, 1360, 1690].forEach(mx => {
          ctx.beginPath(); ctx.moveTo(mx, 565); ctx.lineTo(mx, 360); ctx.moveTo(mx - 58, 435); ctx.lineTo(mx + 58, 435); ctx.stroke();
        });
        const embers = !!(p && p.embers && p.embers !== 'off');
        if (embers) {
          // Burning fleet in the bay: orange glow + flames on every mast
          const gl = ctx.createLinearGradient(0, 330, 0, 660);
          gl.addColorStop(0, 'rgba(249,115,22,0)'); gl.addColorStop(1, 'rgba(249,115,22,0.45)');
          ctx.fillStyle = gl; ctx.fillRect(0, 330, W, 330);
          [240, 560, 1360, 1690].forEach((mx, i) => {
            for (let k = 0; k < 3; k++) {
              const fx = mx + (k - 1) * 34, fh = 70 + 30 * Math.sin(lt * 9 + i * 2 + k * 1.7);
              ctx.fillStyle = k === 1 ? '#fde047' : '#f97316';
              ctx.beginPath(); ctx.moveTo(fx - 26, 565); ctx.quadraticCurveTo(fx - 18, 565 - fh * 0.6, fx, 565 - fh);
              ctx.quadraticCurveTo(fx + 18, 565 - fh * 0.6, fx + 26, 565); ctx.closePath(); ctx.fill();
            }
            ctx.fillStyle = '#fb923c';
            ctx.beginPath(); ctx.moveTo(mx - 20, 440); ctx.quadraticCurveTo(mx, 380 - 20 * Math.sin(lt * 11 + i), mx + 20, 440); ctx.fill();
          });
        }

        // 3 Crimson-and-White Striped Crusader/Venetian Tents
        [520, 1020, 1520].forEach((tx) => {
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(tx - 165, 670); ctx.lineTo(tx, 420); ctx.lineTo(tx + 165, 670); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Red stripes
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(tx - 82, 670); ctx.lineTo(tx, 420); ctx.lineTo(tx + 12, 670); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(tx + 82, 670); ctx.lineTo(tx, 420); ctx.lineTo(tx + 165, 670); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(tx - 165, 670); ctx.lineTo(tx, 420); ctx.lineTo(tx + 165, 670); ctx.closePath(); ctx.stroke();
        });

        // Left: Venetian Commander Enrico trembling over leaked spy scroll
        drawChar(ctx, { x: 280, y: 860, scale: 2.35, dir: 1, role: 'envoy', face: 'terrified', sweat: true, phase: lt * 2.5 });
        const shX = Math.sin(lt * 55) * 6;
        ctx.save(); ctx.translate(465 + shX, 650); ctx.rotate(-0.04);
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rRect(ctx, -180, -64, 360, 128, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('LEAKED INTEL:', 0, -18);
        ctx.fillStyle = INK; ctx.font = `900 18px ${FONT}`;
        ctx.fillText(scrollText, 0, 22, 330);
        ctx.restore();

        // Center & Right: 4 Panicking Venetian/Crusader soldiers sprinting chaotically!
        const runners = [
          { x0: 760, amp: 145, spd: 3.1, y: 805, sc: 1.75 },
          { x0: 1090, amp: 195, spd: -3.7, y: 865, sc: 1.9 },
          { x0: 1360, amp: 155, spd: 4.1, y: 795, sc: 1.65 },
          { x0: 930, amp: 160, spd: -2.9, y: 895, sc: 1.85 }
        ];
        runners.forEach((r, i) => {
          const rx = r.x0 + Math.sin(lt * r.spd + i * 1.4) * r.amp;
          const dir = Math.cos(lt * r.spd + i * 1.4) * r.spd >= 0 ? 1 : -1;
          drawChar(ctx, {
            x: rx, y: r.y, scale: r.sc, dir,
            role: 'crusader', face: 'terrified', sweat: true,
            phase: lt * 3.8 + i * 0.4, pose: 'run'
          });
        });

        // Dropped swords & shields scattered on ground
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        rRect(ctx, 840, 880, 74, 14, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(1220, 895, 36, 16, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Far right: One terrified Crusader diving head-first into a wooden barrel!
        ctx.save(); ctx.translate(1735, 845);
        // Kicking legs sticking out the top of the barrel
        const kick = Math.sin(lt * 20) * 18;
        ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, -75); ctx.lineTo(-42 + kick, -145); ctx.lineTo(-24 + kick, -152);
        ctx.moveTo(22, -75); ctx.lineTo(42 - kick, -145); ctx.lineTo(60 - kick, -152);
        ctx.stroke();
        // Wooden barrel
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rRect(ctx, -64, -90, 128, 125, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.fillRect(-64, -64, 128, 14); ctx.fillRect(-64, -8, 128, 14);
        ctx.restore();

        if (embers) {
          // Ember rain falling over the whole camp
          for (let i = 0; i < 70; i++) {
            const sx = (i * 137.5) % W, sp = 260 + (i * 53) % 220;
            const ey = ((i * 97) % 1100 + lt * sp) % 1150 - 60;
            const ex = sx + Math.sin(lt * 2 + i) * 30 - (ey * 0.12);
            const r = 4 + (i % 4) * 2;
            ctx.fillStyle = 'rgba(253,186,116,0.35)'; ctx.beginPath(); ctx.arc(ex, ey, r * 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = i % 3 ? '#fb923c' : '#fde047'; ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(249,115,22,0.5)'; ctx.lineWidth = r * 0.8;
            ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 6, ey - r * 5); ctx.stroke();
          }
        }

        // Sequential panic bubbles
        if (lt > 0.4) drawBubble(ctx, 830, 390, b1, popEase(clamp((lt - 0.4) / 0.25, 0, 1)), 'down', 380);
        if (lt > 1.15) drawBubble(ctx, 1340, 345, b2, popEase(clamp((lt - 1.15) / 0.25, 0, 1)), 'down', 500);
        if (lt > 1.9) drawBubble(ctx, 355, 345, b3, popEase(clamp((lt - 1.9) / 0.25, 0, 1)), 'down', 440);

        if (lt > 2.45) {
          drawStamp(ctx, stampText, W / 2, 132, popEase(clamp((lt - 2.45) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
        }
      }

function render_harbor_iron_chain(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const shieldLabel = (p && p.shield_label) || 'HARBOR FIREWALL';
        const stampText = (p && p.stamp_text) || 'HARBOR FIREWALL: LOCKED!';

        // Dramatic purple-orange twilight sky over the Golden Horn strait
        const sg = ctx.createLinearGradient(0, 0, 0, 565);
        sg.addColorStop(0, '#2e1065');
        sg.addColorStop(0.55, '#9a3412');
        sg.addColorStop(1, '#fb923c');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 565);

        // Setting sun glowing on the horizon
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(W / 2, 565, 135, Math.PI, 0); ctx.fill();

        // Dark shimmering strait water
        const wg = ctx.createLinearGradient(0, 565, 0, H);
        wg.addColorStop(0, '#1e3a5f'); wg.addColorStop(1, '#0b172a');
        ctx.fillStyle = wg; ctx.fillRect(0, 565, W, H - 565);
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 565); ctx.lineTo(W, 565); ctx.stroke();

        // Golden sunset reflections on water
        ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
        for (let i = 0; i < 6; i++) {
          const rw = 240 - i * 28 + Math.sin(lt * 5 + i) * 20;
          rRect(ctx, W / 2 - rw / 2, 588 + i * 44, rw, 14, 7); ctx.fill();
        }

        // Giant Rising Iron Chain across the entire strait (0.0 -> 2.4s)
        const liftP = smooth(0.0, 2.4, lt);
        const locked = lt >= 2.4;
        const sag = lerp(320, 24, liftP);
        const lockVib = locked ? Math.exp(-(lt - 2.4) * 7) * Math.sin((lt - 2.4) * 55) * 16 : 0;

        const links = 19;
        for (let i = 0; i < links; i++) {
          const u = i / (links - 1);
          const lx = lerp(265, 1655, u);
          const ly = 568 + Math.sin(u * Math.PI) * (sag + lockVib);
          const uNext = Math.min(1, u + 0.04);
          const ny = 568 + Math.sin(uNext * Math.PI) * (sag + lockVib);
          const ang = Math.atan2(ny - ly, (1655 - 265) * 0.04);
          drawChainLink(ctx, lx, ly, ang, 1.08, 0);

          // Water droplets & white foam splashing off rising links
          if (!locked && ly > 560 && ly < 740) {
            ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
            const dropY = ly + 22 + ((lt * 220 + i * 37) % 85);
            ctx.beginPath(); ctx.arc(lx, dropY, 6, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(lx, 595, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
          }
        }

        // Left & Right Stone Fortress Towers with Rotating Wooden Winch Gears
        const gearAng = smooth(0, 2.4, lt) * Math.PI * 5;
        [[0, 285, 1], [1635, 285, -1]].forEach(([tx, tw, side]) => {
          ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(tx, 145, tw, H - 145); ctx.strokeRect(tx, 145, tw, H - 145);
          // Battlements
          for (let c = 0; c < 4; c++) {
            ctx.fillRect(tx + c * 74, 100, 48, 48); ctx.strokeRect(tx + c * 74, 100, 48, 48);
          }
          // Glowing tower window
          ctx.fillStyle = '#fef08a';
          rRect(ctx, tx + tw / 2 - 28, 255, 56, 86, 28); ctx.fill(); ctx.stroke();

          // Rotating Wooden Winch Gear anchored at chain exit
          const gx = side === 1 ? tx + tw - 20 : tx + 20;
          const gy = 568;
          ctx.save(); ctx.translate(gx, gy); ctx.rotate(gearAng * side);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let sp = 0; sp < 8; sp++) {
            const a = (sp / 8) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.lineTo(Math.cos(a) * 82, Math.sin(a) * 82); ctx.stroke();
          }
          ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        });

        // At 2.4s: Metallic CLANG shockwave + Glowing Cyan Hexagonal FIREWALL Shield
        if (locked) {
          const dt = lt - 2.4;
          const pulse = 1 + Math.sin(dt * 8) * 0.06;
          // Expanding shockwave ring
          if (dt < 0.7) {
            ctx.strokeStyle = `rgba(103, 232, 249, ${(1 - dt / 0.7).toFixed(2)})`;
            ctx.lineWidth = 10;
            ctx.beginPath(); ctx.arc(W / 2, 590, 40 + dt * 560, 0, Math.PI * 2); ctx.stroke();
          }
          if (dt < 0.55) {
            drawStamp(ctx, 'CLANG!', W / 2, 430, popEase(clamp(dt / 0.18, 0, 1)), '#facc15', '#0f172a', 0.06);
          }

          // Glowing Cyan Hexagonal Firewall Shield Icon over center of chain
          ctx.save();
          ctx.translate(W / 2, 592);
          ctx.scale(popEase(clamp(dt / 0.3, 0, 1)) * pulse, popEase(clamp(dt / 0.3, 0, 1)) * pulse);
          ctx.fillStyle = 'rgba(6, 182, 212, 0.25)';
          ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0891b2'; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 8;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 3;
            const hx = Math.cos(a) * 92, hy = Math.sin(a) * 98;
            if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('LOCKED', 0, -12);
          ctx.fillStyle = '#fef08a'; ctx.font = `900 18px ${FONT}`;
          ctx.fillText(shieldLabel, 0, 18, 120);
          ctx.restore();

          drawStamp(ctx, stampText, W / 2, 145, popEase(clamp((dt - 0.15) / 0.28, 0, 1)), '#0369a1', '#fef08a', -0.03);
        }
      }

function render_naval_chain_breach(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const breakText = (p && p.break_text) || 'SNAP!';
        const stampText = (p && p.stamp_text) || 'CHAIN BREACHED! TRAP SPRUNG!';

        const snapT = 1.9;
        const snapped = lt >= snapT;
        const dtSnap = Math.max(0, lt - snapT);

        // Deterministic screen shake on impact
        const shakeAmp = snapped ? Math.exp(-dtSnap * 5.5) * 28 : 0;
        ctx.save();
        ctx.translate(Math.sin(lt * 95) * shakeAmp, Math.cos(lt * 82) * shakeAmp);

        // Stormy dark night sea + heavy mist banks
        drawSkyGround(ctx, '#060a14', '#1e3a5f', '#0c2340', 490);
        // Mist clouds
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        for (let m = 0; m < 6; m++) {
          const mx = ((m * 380 + lt * 35) % (W + 400)) - 200;
          ctx.beginPath(); ctx.ellipse(mx, 445 + (m % 2) * 35, 250, 56, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Flanking Byzantine watchtower silhouettes
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(0, 180, 165, 580); ctx.strokeRect(-4, 180, 169, 580);
        ctx.fillRect(W - 165, 180, 165, 580); ctx.strokeRect(W - 165, 180, 169, 580);

        // Flaming Byzantine arrows arcing from walls across night sky
        for (let a = 0; a < 14; a++) {
          const prog = (lt * 0.85 + hash01(a * 6.3)) % 1;
          const fromL = a % 2 === 0;
          const ax = fromL ? lerp(155, 1180, prog) : lerp(W - 155, 760, prog);
          const ay = lerp(250, 640, prog) - Math.sin(prog * Math.PI) * 220;
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (fromL ? -32 : 32), ay - 10); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, Math.PI * 2); ctx.fill();
        }

        // Background flanking Venetian galleys surging forward
        const surgeP = smooth(0, 4.0, lt);
        drawVenetianGalley(ctx, lerp(110, 960, surgeP), lerp(535, 620, surgeP), 0.72, lt, 1);
        drawVenetianGalley(ctx, lerp(280, 1280, surgeP), lerp(520, 595, surgeP), 0.65, lt, 2);

        // Lead Flagship Armored Venetian Galley ramming straight into center chain!
        const ramX = snapped ? lerp(735, 1480, smooth(snapT, 4.0, lt)) : lerp(220, 735, smooth(0, snapT, lt));
        const ramY = snapped ? lerp(665, 765, smooth(snapT, 4.0, lt)) : lerp(605, 665, smooth(0, snapT, lt));
        drawVenetianGalley(ctx, ramX, ramY, 1.16, lt, 0);

        // Massive Iron Harbor Chain across foreground bay (y=680)
        if (!snapped) {
          const bend = smooth(1.3, snapT, lt) * 65;
          const nLinks = 17;
          for (let i = 0; i < nLinks; i++) {
            const u = i / (nLinks - 1);
            const lx = lerp(150, 1770, u);
            const ly = 675 + Math.sin(u * Math.PI) * (24 + bend);
            drawChainLink(ctx, lx, ly, Math.cos(u * Math.PI) * 0.14, 1.05, 0);
          }
        } else {
          // Two jagged snapped chain halves whipping violently outward!
          const whip = smooth(snapT, snapT + 0.55, lt);
          // Left snapped segment whipping left
          for (let i = 0; i < 7; i++) {
            const u = i / 6;
            const lx = lerp(150, lerp(920, 470, whip), u);
            const ly = lerp(675, 790 + Math.sin(lt * 18 + i) * 18, u * whip);
            drawChainLink(ctx, lx, ly, u * 0.65, 1.05, i === 6 ? 1 : 0);
          }
          // Right snapped segment whipping right
          for (let i = 0; i < 7; i++) {
            const u = i / 6;
            const lx = lerp(1770, lerp(1000, 1450, whip), u);
            const ly = lerp(675, 790 + Math.cos(lt * 18 + i) * 18, u * whip);
            drawChainLink(ctx, lx, ly, -u * 0.65, 1.05, i === 6 ? 1 : 0);
          }

          // Blinding yellow-white impact burst + flying metal sparks at snap moment!
          if (dtSnap < 0.65) {
            const bp = clamp(dtSnap / 0.65, 0, 1);
            ctx.save(); ctx.translate(960, 690);
            ctx.fillStyle = `rgba(254, 240, 138, ${(1 - bp).toFixed(2)})`;
            ctx.beginPath();
            for (let k = 0; k < 16; k++) {
              const a = (k / 16) * Math.PI * 2;
              const r = k % 2 === 0 ? 180 + bp * 160 : 65 + bp * 50;
              if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath(); ctx.fill();
            ctx.restore();
            drawStamp(ctx, breakText, 960, 520, popEase(clamp(dtSnap / 0.2, 0, 1)), '#facc15', '#dc2626', -0.08);
          }

          // Flying orange metal sparks
          for (let sp = 0; sp < 16; sp++) {
            if (dtSnap > 1.2) break;
            const ang = hash01(sp * 7.7) * Math.PI * 2;
            const spd = 220 + hash01(sp * 13.1) * 440;
            const sx = 960 + Math.cos(ang) * spd * dtSnap;
            const sy = 690 + Math.sin(ang) * spd * dtSnap + 300 * dtSnap * dtSnap;
            ctx.fillStyle = sp % 2 === 0 ? '#fef08a' : '#f97316';
            ctx.beginPath(); ctx.arc(sx, sy, 7 * (1 - dtSnap / 1.2), 0, Math.PI * 2); ctx.fill();
          }

          if (dtSnap > 0.45) {
            drawStamp(ctx, stampText, W / 2, 145, popEase(clamp((dtSnap - 0.45) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
          }
        }
        ctx.restore();
      }

function render_fire_barge_launch(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const orderText = (p && p.order_text) || 'FIRE!';
        const stampText = (p && p.stamp_text) || 'CANCEL THE INVOICE!';

        // Fiery dramatic night harbor sky
        const sg = ctx.createLinearGradient(0, 0, 0, 560);
        sg.addColorStop(0, '#140505');
        sg.addColorStop(0.55, '#7f1d1d');
        sg.addColorStop(1, '#ea580c');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 560);

        // Dark glowing bay water
        const wg = ctx.createLinearGradient(0, 560, 0, H);
        wg.addColorStop(0, '#451a03'); wg.addColorStop(1, '#0c0a09');
        ctx.fillStyle = wg; ctx.fillRect(0, 560, W, H - 560);
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(W, 560); ctx.stroke();

        // Silhouetted Venetian enemy fleet in the distant right bay
        ctx.fillStyle = '#18181b';
        [1460, 1620, 1780].forEach((ex, i) => {
          const ey = 548 + (i % 2) * 16;
          ctx.beginPath(); ctx.moveTo(ex - 58, ey); ctx.lineTo(ex + 58, ey); ctx.lineTo(ex + 42, ey + 24); ctx.lineTo(ex - 42, ey + 24); ctx.closePath(); ctx.fill();
          ctx.fillRect(ex - 4, ey - 85, 8, 85);
          ctx.beginPath(); ctx.moveTo(ex - 36, ey - 74); ctx.lineTo(ex + 38, ey - 70); ctx.lineTo(ex + 34, ey - 18); ctx.lineTo(ex - 34, ey - 22); ctx.closePath(); ctx.fill();
        });

        // Massive Stone Sea-Gate Arch framing the launch channel
        ctx.fillStyle = '#44403c'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        ctx.fillRect(520, 150, 95, 580); ctx.strokeRect(520, 150, 95, 580);
        ctx.fillRect(1140, 150, 95, 420); ctx.strokeRect(1140, 150, 95, 420);
        ctx.fillRect(510, 120, 735, 90); ctx.strokeRect(510, 120, 735, 90);

        // Heavy wooden sea-gate doors bursting open (0.65..1.25s)
        const gateP = smooth(0.65, 1.25, lt);
        const gw = 262 * (1 - gateP * 0.88);
        ctx.fillStyle = '#5c3317'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(615, 210, gw, 390); ctx.strokeRect(615, 210, gw, 390);
        ctx.fillRect(1140 - gw, 210, gw, 390); ctx.strokeRect(1140 - gw, 210, gw, 390);

        // Wedge formation of 5 Byzantine Fire Barges surging forward with roaring Greek Fire!
        const launchP = smooth(0.95, 3.85, lt);
        if (lt >= 0.9) {
          const barges = [
            { x0: 660, y0: 575, x1: 1180, y1: 605, sc: 0.74, delay: 0.25 },
            { x0: 690, y0: 625, x1: 1290, y1: 655, sc: 0.86, delay: 0.16 },
            { x0: 710, y0: 685, x1: 1410, y1: 715, sc: 1.02, delay: 0.0 },
            { x0: 675, y0: 745, x1: 1320, y1: 785, sc: 1.12, delay: 0.12 },
            { x0: 640, y0: 810, x1: 1210, y1: 860, sc: 1.24, delay: 0.22 }
          ];
          barges.forEach((b, idx) => {
            const bp = smooth(0.95 + b.delay, 3.85, lt);
            if (bp <= 0.01) return;
            drawFireBarge(ctx, lerp(b.x0, b.x1, bp), lerp(b.y0, b.y1, bp), b.sc, lt, idx);
          });
        }

        // Foreground Stone Balustrade on Left for Emperor closeup
        ctx.fillStyle = '#292524'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.fillRect(0, 740, 540, H - 740); ctx.strokeRect(-6, 740, 546, H - 740);

        // Emperor Dramatic Foreground Closeup dropping flaming torch at 0.85s!
        const dropped = lt >= 0.85;
        drawChar(ctx, {
          x: 265, y: 905, scale: 2.85, dir: 1,
          role: 'king', cape: true,
          weapon: 'torch',
          face: dropped ? 'rage' : 'troll',
          phase: lt * 2,
          pose: dropped ? 'dropTorch' : 'raiseTorch'
        });

        // Order bubble: "FIRE!"
        if (dropped) {
          drawBubble(ctx, 415, 365, orderText, popEase(clamp((lt - 0.85) / 0.22, 0, 1)), 'down', 240);
        }

        // Blazing Embers drifting upward across whole scene
        for (let e = 0; e < 28; e++) {
          const ex = (hash01(e * 8.1) * W + lt * 85) % W;
          const ey = 920 - ((lt * (150 + hash01(e * 4.3) * 140) + hash01(e * 11.7) * 900) % 920);
          ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
          ctx.beginPath(); ctx.arc(ex, ey, 4 + (e % 3) * 2, 0, Math.PI * 2); ctx.fill();
        }

        // Cliffhanger Comic Stamp slamming at top
        if (lt > 1.9) {
          drawStamp(ctx, stampText, W / 2 + 120, 145, popEase(clamp((lt - 1.9) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
        }
      }

export default {
  name: 'Pack 11: Naval Siege & Campaign',
  scenes: [
    {
      id: "armory_deal_unlock",
      name_vi: "Chốt Kèo Cổ Phần & Mở Kho Vũ Khí",
      dur: 4,
      doc: "mercenary guards calculate 5% loot equity, grin with money eyes, snap the padlock and open the gleaming armory",
      params: {"deal_text":"5% VENICE LOOT","math_text":"+$$$ PROFIT!","stamp_text":"DEAL! ARMORY OPEN!"},
      render: render_armory_deal_unlock,
    },
    {
      id: "army_rally_cheer",
      name_vi: "Đoàn Quân Hô Hào Sĩ Khí (Fighting!)",
      dur: 4,
      doc: "crowds of Vikings and soldiers hop, pump axes and roar in hype waves under waving imperial banners",
      params: {"bubble1":"5% LOOT?!","bubble2":"DEAL!","bubble3":"WE FIGHT TILL DAWN!","stamp_text":"MORALE +100% · FIGHTING!"},
      render: render_army_rally_cheer,
    },
    {
      id: "shipyard_hackathon",
      name_vi: "Xưởng Đóng Hỏa Thuyền Đêm (Hackathon)",
      dur: 4,
      doc: "engineers pull a 3 AM unpaid hackathon in a night drydock assembling 12 fire barges with iced coffee and sparks",
      params: {"note_text":"UNPAID HACKATHON · 3 AM","count_label":"FIRE BARGES READY","stamp_text":"12 FIRE BARGES BUILT!"},
      render: render_shipyard_hackathon,
    },
    {
      id: "weapon_test_fire",
      name_vi: "Thử Nghiệm Lửa Hy Lạp Trên Mặt Biển",
      dur: 4,
      doc: "general pulls a bronze siphon lever blasting Greek Fire across night waves that burns twice as bright when hit by seawater",
      params: {"bubble_text":"WATER MAKES IT BRIGHTER?!","stamp_text":"GREEK FIRE: ONLINE!"},
      render: render_weapon_test_fire,
    },
    {
      id: "enemy_camp_panic",
      name_vi: "Doanh Trại Địch Hỗn Loạn Vì Tin Đồn",
      dur: 4,
      doc: "rival Venetian camp erupts into chaos over leaked flamethrower rumors as soldiers run in circles and dive into barrels; burning ships in the bay and embers raining down (params embers:true only when the fleet is already burning)",
      params: {"scroll_text":"RUMOR: FLOATING FLAMETHROWERS","bubble1":"BURNS ON WATER?!","bubble2":"I DIDN'T SIGN UP FOR THIS!","bubble3":"CANCEL THE CRUSADE!","stamp_text":"ENEMY MORALE: PANIC!","embers":false},
      render: render_enemy_camp_panic,
    },
    {
      id: "harbor_iron_chain",
      name_vi: "Kéo Xích Sắt Khổng Lồ Chắn Cảng",
      dur: 4,
      doc: "winch towers hoist a colossal iron chain dripping out of the twilight strait and lock a glowing harbor firewall shield",
      params: {"shield_label":"HARBOR FIREWALL","stamp_text":"HARBOR FIREWALL: LOCKED!"},
      render: render_harbor_iron_chain,
    },
    {
      id: "naval_chain_breach",
      name_vi: "Hạm Đội Địch Húc Đứt Xích Chắn Cảng",
      dur: 4,
      doc: "armored Venetian war galleys ram under flaming arrows and snap the harbor iron chain apart with sparks and screen shake",
      params: {"break_text":"SNAP!","stamp_text":"CHAIN BREACHED! TRAP SPRUNG!"},
      render: render_naval_chain_breach,
    },
    {
      id: "fire_barge_launch",
      name_vi: "Phóng Hỏa Thuyền Xuất Kích (Bật Bẫy)",
      dur: 4,
      doc: "emperor drops a blazing torch as sea-gates burst open and five Greek Fire barges surge out in wedge formation",
      params: {"order_text":"FIRE!","stamp_text":"CANCEL THE INVOICE!"},
      render: render_fire_barge_launch,
    }
  ],
};
