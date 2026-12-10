// engine/scenes/packs/strategy_finale_pack.mjs
// Empire Studio — Pack 12: Strategy, Diplomacy & Finale (#139–#146)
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
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 44, pad: 72, min: 310, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT}`;
        const bw = Math.max(310, ctx.measureText(text).width + 72);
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
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 28, pad: 54, min: 210, bh: 76, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pop, pop);
        ctx.font = `900 28px ${FONT}`;
        const bw = Math.min(maxW, Math.max(210, ctx.measureText(text).width + 54));
        const bh = 76;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        rRect(ctx, -bw / 2, -bh / 2, bw, bh, 20);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        if (tail === 'down') {
          ctx.moveTo(-15, bh / 2 - 2); ctx.lineTo(0, bh / 2 + 24); ctx.lineTo(15, bh / 2 - 2);
        } else if (tail === 'left') {
          ctx.moveTo(-bw / 2 + 2, -12); ctx.lineTo(-bw / 2 - 24, 6); ctx.lineTo(-bw / 2 + 2, 18);
        } else if (tail === 'right') {
          ctx.moveTo(bw / 2 - 2, -12); ctx.lineTo(bw / 2 + 24, 6); ctx.lineTo(bw / 2 - 2, 18);
        } else {
          ctx.moveTo(-15, -bh / 2 + 2); ctx.lineTo(0, -bh / 2 - 24); ctx.lineTo(15, -bh / 2 + 2);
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
        } else if (role === 'general' || role === 'soldier') {
          ctx.fillStyle = role === 'general' ? '#f59e0b' : '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'envoy') {
          ctx.fillStyle = '#b91c1c';
          ctx.beginPath();
          ctx.moveTo(-R * 0.95, -R * 0.48);
          ctx.quadraticCurveTo(-R * 0.9, -R * 1.35, 0, -R * 1.32);
          ctx.quadraticCurveTo(R * 0.95, -R * 1.25, R * 0.95, -R * 0.48);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          rRect(ctx, -R * 0.98, -R * 0.62, R * 1.96, R * 0.24, 6); ctx.fill(); ctx.stroke();
        } else if (role === 'rivalA') {
          // Northern fur-trimmed crown cap
          ctx.fillStyle = '#d97706';
          ctx.beginPath(); ctx.arc(0, -R * 0.34, R * 1.02, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef3c7';
          rRect(ctx, -R * 1.06, -R * 0.56, R * 2.12, R * 0.28, 10); ctx.fill(); ctx.stroke();
        } else if (role === 'rivalB') {
          // Southern crescent turban
          ctx.fillStyle = '#059669';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.15, R * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(0, -R * 0.74, R * 0.18, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'invader') {
          ctx.fillStyle = '#475569';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.02, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.moveTo(-R * 0.18, -R * 1.22); ctx.lineTo(0, -R * 1.62); ctx.lineTo(R * 0.18, -R * 1.22); ctx.closePath(); ctx.fill(); ctx.stroke();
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

        if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 7);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -Math.sin(cyc) * 0.55;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.2; legB = -Math.sin(cyc) * 0.2;
          armAng = -2.25 + Math.sin(cyc * 2) * 0.35;
        } else if (pose === 'point') {
          armAng = -0.25;
        } else if (pose === 'bang') {
          bob = -Math.abs(Math.sin(cyc * 2)) * 8;
          armAng = -1.2 + Math.abs(Math.sin(cyc * 2)) * 1.6;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        ctx.fillStyle = 'rgba(15,10,14,0.22)';
        ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();

        if (cape) {
          ctx.fillStyle = role === 'king' ? '#7f1d1d' : '#991b1b';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(-dir * torsoW * 0.35, shY);
          ctx.quadraticCurveTo(-dir * 52, shY + 22, -dir * 66, hipY + 26 + Math.sin(cyc) * 8);
          ctx.lineTo(-dir * 24, hipY + 30); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }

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

        let col = tunicCol || '#b91c1c', shade = '#7f1d1d';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'rivalA') { col = '#d97706'; shade = '#92400e'; }
        else if (role === 'rivalB') { col = '#059669'; shade = '#065f46'; }
        else if (role === 'invader') { col = '#334155'; shade = '#1e293b'; }
        else if (role === 'citizen') { col = tunicCol || '#2563eb'; shade = '#1e3a8a'; }

        const tg = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
        tg.addColorStop(0, col); tg.addColorStop(0.65, col); tg.addColorStop(1, shade);
        ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-torsoW * 0.85, -torsoH * 0.14);
        ctx.bezierCurveTo(-torsoW * 1.05, -torsoH * 0.56, -torsoW * 0.88, -torsoH, 0, -torsoH);
        ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.05, -torsoH * 0.56, torsoW * 0.85, -torsoH * 0.14);
        ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
        ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.85, -torsoH * 0.14);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        if (role === 'king') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'general' || role === 'soldier') {
          ctx.fillStyle = '#cbd5e1';
          rRect(ctx, -torsoW * 0.74, -torsoH * 0.84, torsoW * 1.48, torsoH * 0.5, 7);
          ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 22 + Math.cos(armAng) * 14 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 18;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.24, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.18 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 26, 0); ctx.lineTo(dir * 52, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 48, -7); ctx.lineTo(dir * 70, 0); ctx.lineTo(dir * 48, 7); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'knife') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.4) * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(dir * 52, -4); ctx.lineTo(dir * 42, 8); ctx.lineTo(0, 6); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'megaphone') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.22 * dir);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(dir * 38, -22); ctx.lineTo(dir * 38, 22); ctx.lineTo(0, 8); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'flag') {
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(hx, hy + 10); ctx.lineTo(hx, hy - 34); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.fillRect(hx, hy - 34, dir * 24, 16); ctx.strokeRect(hx, hy - 34, dir * 24, 16);
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.78, -torsoH * 0.42);
          ctx.fillStyle = role === 'soldier' ? '#dc2626' : '#475569';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
          rRect(ctx, -14, -26, 28, 52, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

function render_treaty_signing_desk(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const title = (p && p.title) || 'PEACE & DEBT TREATY';
        const clause1 = (p && p.clause1) || '200K DEBT: CANCELLED';
        const clause2 = (p && p.clause2) || 'CLEANUP FEE: 320 GOLD';
        const finePrint = (p && p.fine_print) || 'PAGE 99: NO REFUNDS!';
        const stampText = (p && p.stamp_text) || 'SIGNED & SEALED!';

        // Warm mahogany desk background with wood grain lines
        const bg = ctx.createRadialGradient(W / 2, 460, 120, W / 2, 460, 1180);
        bg.addColorStop(0, '#78350f'); bg.addColorStop(1, '#3b1506');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(20, 8, 4, 0.32)'; ctx.lineWidth = 5;
        for (let y = 70; y < 940; y += 85) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(600, y + 14, 1300, y - 14, W, y); ctx.stroke();
        }

        // Desk props: Inkwell (left) & Gold coins (right)
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rRect(ctx, 145, 585, 110, 125, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(200, 585, 36, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let c = 0; c < 6; c++) {
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(1690 + (c % 2) * 58, 725 - c * 14, 42, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // Large cream parchment scroll unrolling in center
        const unroll = smooth(0, 0.45, lt);
        const sw = 1040, sh = lerp(120, 740, unroll);
        const sx = W / 2 - sw / 2, sy = 485 - sh / 2;
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        rRect(ctx, sx, sy, sw, sh, 16); ctx.fill(); ctx.stroke();
        // Top & bottom scroll wooden rollers
        ctx.fillStyle = '#92400e';
        rRect(ctx, sx - 36, sy - 20, sw + 72, 42, 16); ctx.fill(); ctx.stroke();
        rRect(ctx, sx - 36, sy + sh - 22, sw + 72, 42, 16); ctx.fill(); ctx.stroke();

        if (unroll > 0.7) {
          ctx.save();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 50px ${FONT}`;
          if (ctx.measureText(title).width <= sw - 80) ctx.fillText(title, W / 2, 235); else globalThis.EMPIRE_FIT_TEXT(ctx, title, W / 2, 218, sw - 40, 64, { size: 50, color: ctx.fillStyle, pad: 20 });
          ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(560, 268); ctx.lineTo(1360, 268); ctx.stroke();

          ctx.fillStyle = INK; ctx.font = `900 38px ${FONT}`;
          for (const [cl, cy] of [['1. ' + clause1, 355], ['2. ' + clause2, 435]]) { if (ctx.measureText(cl).width <= sw - 80) ctx.fillText(cl, W / 2, cy); else globalThis.EMPIRE_FIT_TEXT(ctx, cl, W / 2, cy - 13, sw - 40, 76, { size: 38, color: ctx.fillStyle, pad: 20 }); }

          // Animated scribbled signature (0..1.2s)
          const sigP = smooth(0.25, 1.2, lt);
          ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath();
          const steps = Math.floor(sigP * 28);
          for (let i = 0; i <= steps; i++) {
            const px = 630 + i * 16;
            const py = 575 + Math.sin(i * 1.45) * 22;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Animated feather quill writing
          if (lt < 1.35) {
            const qx = 630 + sigP * 448;
            const qy = 575 + Math.sin(sigP * 28 * 1.45) * 22;
            ctx.save(); ctx.translate(qx, qy); ctx.rotate(-0.45);
            ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(35, -135, 105, -210);
            ctx.quadraticCurveTo(115, -120, 22, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          }

          // Tiny fine print at bottom-right of scroll
          ctx.fillStyle = '#78716c'; ctx.font = `700 16px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('* ' + finePrint, 980, 765);
          ctx.restore();
        }

        // Glossy Red Wax Seal splat at 1.3s
        if (lt >= 1.28) {
          const sp = popEase(clamp((lt - 1.28) / 0.24, 0, 1));
          ctx.save(); ctx.translate(1280, 575); ctx.scale(sp, sp);
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const r = i % 2 === 0 ? 74 : 58;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('SEAL', 0, 2);
          ctx.restore();
        }

        // Top-left Smug King & Top-right Horrified Envoy Portrait Badges
        const kingBadge = { x: 205, y: 200 };
        ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(kingBadge.x, kingBadge.y, 118, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawHead(ctx, { x: kingBadge.x, y: kingBadge.y + 18, R: 68, role: 'king', face: 'troll', dir: 1 });

        const envoyBadge = { x: 1715, y: 200 };
        const tsar = globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_DRAW_HEAD;   // Napoleonic episode: the other side is the Tsar, in Russian green
        ctx.fillStyle = tsar ? '#14532d' : '#7f1d1d'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(envoyBadge.x, envoyBadge.y, 118, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (tsar) globalThis.EMPIRE_DRAW_HEAD(ctx, { x: envoyBadge.x, y: envoyBadge.y + 18, R: 68, role: 'tsar', face: lt > 2.1 ? 'terrified' : 'sus', dir: -1, sweat: lt > 2.1 });
        else drawHead(ctx, { x: envoyBadge.x, y: envoyBadge.y + 18, R: 68, role: 'envoy', face: lt > 2.1 ? 'terrified' : 'sus', dir: -1, sweat: lt > 2.1 });

        // Comic Magnifying Glass sliding in at 2.0s zooming on fine_print!
        if (lt >= 1.95) {
          const mp = smooth(1.95, 2.45, lt);
          const mx = lerp(1680, 1165, mp), my = lerp(890, 735, mp);
          ctx.save(); ctx.translate(mx, my);
          // Handle
          ctx.strokeStyle = '#451a03'; ctx.lineWidth = 26; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(115, 78); ctx.lineTo(245, 165); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 6;
          // Lens glass
          ctx.fillStyle = 'rgba(224, 242, 254, 0.94)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 12;
          ctx.beginPath(); ctx.ellipse(0, 0, 215, 96, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
          // Zoomed red fine print
          ctx.fillStyle = '#dc2626'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(finePrint, 0, 2);
          ctx.restore();
        }

        if (lt > 2.75) {
          drawStamp(ctx, stampText, W / 2, 112, popEase(clamp((lt - 2.75) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        }
      }

function render_post_battle_field(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const bannerText = (p && p.banner_text) || 'VICTORY';
        const lootText = (p && p.loot_text) || '+320 GOLD LOOTED';
        const stampText = (p && p.stamp_text) || 'SPOILS SECURED!';

        // Dramatic amber-crimson sunset sky
        const sg = ctx.createLinearGradient(0, 0, 0, 620);
        sg.addColorStop(0, '#450a0a');
        sg.addColorStop(0.55, '#c2410c');
        sg.addColorStop(1, '#fde047');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 620);

        // Low sunset orb
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(1380, 560, 125, 0, Math.PI * 2); ctx.fill();

        // Rising slow-drifting dark battlefield smoke columns
        for (let i = 0; i < 6; i++) {
          const sx = 240 + i * 310;
          for (let k = 0; k < 5; k++) {
            const age = (lt * 0.28 + k * 0.2 + i * 0.13) % 1;
            ctx.fillStyle = `rgba(39, 39, 42, ${(0.42 * (1 - age)).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx + Math.sin(age * 5 + i) * 38, 620 - age * 460, 42 + age * 68, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Hilly battlefield ground
        ctx.fillStyle = '#5c4033'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 635); ctx.quadraticCurveTo(480, 565, 960, 640);
        ctx.quadraticCurveTo(1440, 700, W, 610); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Broken enemy shields & stuck spears scattered on field
        [[320, 745], [760, 795], [1480, 755]].forEach(([bx, by], i) => {
          ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(bx, by, 38, 16, i * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(bx + 20, by + 5); ctx.lineTo(bx + 46, by - 72); ctx.stroke();
        });

        // Center-left Hero Knight planting tall waving crimson victory banner on mound
        const plantY = lerp(420, 790, smooth(0.1, 0.75, lt));
        const wave = Math.sin(lt * 7) * 16;
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(525, plantY - 460); ctx.lineTo(525, plantY); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(525, plantY - 445);
        ctx.quadraticCurveTo(680, plantY - 470 + wave, 835, plantY - 435 + wave * 0.6);
        ctx.lineTo(795, plantY - 365 + wave * 0.4);
        ctx.lineTo(840, plantY - 295 + wave * 0.8);
        ctx.quadraticCurveTo(680, plantY - 320 + wave, 525, plantY - 305);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(bannerText, 670, plantY - 360 + wave * 0.5);

        drawChar(ctx, { x: 430, y: 830, scale: 2.15, dir: 1, role: 'general', cape: true, face: 'proud', phase: lt * 2, pose: 'cheer' });

        // Friendly soldiers marching left-to-right hauling overflowing gold chests
        for (let i = 0; i < 3; i++) {
          const mx = 860 + ((i * 340 + lt * 130) % 980);
          const my = 845 + (i % 2) * 32;
          drawChar(ctx, { x: mx - 68, y: my, scale: 1.65, dir: 1, role: 'soldier', face: 'delight', phase: lt * 2.5 + i, pose: 'march' });
          // Open golden treasure chest
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, mx - 24, my - 108, 108, 66, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(mx + 10, my - 108, 22, Math.PI, 0); ctx.arc(mx + 42, my - 112, 26, Math.PI, 0); ctx.fill(); ctx.stroke();
          // Twinkling +GOLD coins rising
          const cy = my - 135 - ((lt * 110 + i * 40) % 120);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(mx + 28, cy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // Top-right Loot Counter Badge
        const lp = popEase(clamp((lt - 0.5) / 0.3, 0, 1));
        ctx.save(); ctx.translate(1545, 130); ctx.scale(lp, lp);
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 7;
        rRect(ctx, -265, -48, 530, 96, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4ade80'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lootText, 0, 2);
        ctx.restore();

        if (lt > 1.8) {
          drawStamp(ctx, stampText, W / 2, 140, popEase(clamp((lt - 1.8) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        }
      }

function render_war_room_sandtable(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const planTitle = (p && p.plan_title) || 'OPERATION: BREAK MERGER';
        const labelA = (p && p.label_a) || 'NORTH 20K';
        const labelB = (p && p.label_b) || 'SOUTH 30K';
        const stampText = (p && p.stamp_text) || 'DIVIDE & CONQUER!';

        // Dark torchlit stone war room
        ctx.fillStyle = '#181316'; ctx.fillRect(0, 0, W, H);
        const fl = Math.sin(lt * 16) * 14;
        [200, 1720].forEach(tx => {
          const rg = ctx.createRadialGradient(tx, 290, 20, tx, 290, 340 + fl);
          rg.addColorStop(0, 'rgba(251,146,60,0.42)'); rg.addColorStop(1, 'rgba(251,146,60,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(tx, 290, 360, 0, Math.PI * 2); ctx.fill();
        });

        // Top Header Ribbon
        ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        rRect(ctx, 430, 46, 1060, 74, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (ctx.measureText(planTitle).width <= 1010) ctx.fillText(planTitle, W / 2, 84); else globalThis.EMPIRE_FIT_TEXT(ctx, planTitle, W / 2, 83, 1060, 74, { size: 38, color: '#fef08a', pad: 20 });

        // King (left) & General (right) leaning over table
        drawChar(ctx, { x: 255, y: 740, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'troll', phase: lt });
        // the general follows the episode's era (Napoleonic: Murat, drawn by napoleon_pack); older episodes keep this general
        if (globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_DRAW_CAST) globalThis.EMPIRE_DRAW_CAST(ctx, { x: 1665, y: 740, scale: 2.25, dir: -1, who: 'general', face: 'proud', phase: lt });
        else drawChar(ctx, { x: 1665, y: 740, scale: 2.25, dir: -1, role: 'general', cape: true, face: 'proud', phase: lt });

        // Perspective Wooden Tactical Sandtable in Center
        ctx.fillStyle = '#5c3317'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(430, 330); ctx.lineTo(1490, 330); ctx.lineTo(1640, 860); ctx.lineTo(280, 860); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Sculpted Relief Sand Surface
        ctx.fillStyle = '#d6b785';
        ctx.beginPath();
        ctx.moveTo(475, 365); ctx.lineTo(1445, 365); ctx.lineTo(1570, 815); ctx.lineTo(350, 815); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Tiny Citadel in center-left of sandtable
        ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(610, 545, 76, 56); ctx.strokeRect(610, 545, 76, 56);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(638, 505, 22, 42);

        // p.column: ONE file of blocks along the arrow, first label in front (nearest the target), sliding slowly forward
        const column = Array.isArray(p && p.column) && p.column.length ? p.column.map(String) : null;
        if (column) {
          const go = smooth(0.2, 4, lt), ap = smooth(0.2, 1.4, lt), GAP = 200, n = column.length;
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 9; ctx.setLineDash([18, 12]);
          ctx.beginPath(); ctx.moveTo(470, 575); ctx.lineTo(lerp(470, 1440, ap), 575); ctx.stroke(); ctx.setLineDash([]);
          if (ap > 0.95) { ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.moveTo(1470, 575); ctx.lineTo(1430, 550); ctx.lineTo(1430, 600); ctx.closePath(); ctx.fill(); }
          const colOf = l => /YOU|EMPEROR|KING/i.test(l) ? '#dc2626' : /FOOD|WAGON|SUPPL|DEPOT|BREAD|GRAIN/i.test(l) ? '#059669' : /ENEM|RUSS|REBEL/i.test(l) ? '#2f6b3a' : '#d97706';
          const front = lerp(1100, 1300, go);
          column.forEach((lab, i) => {
            const x = front - i * GAP, y = 575; ctx.font = `900 ${lab.length > 10 ? 20 : 24}px ${FONT}`;
            const w = Math.max(150, Math.min(190, ctx.measureText(lab).width + 30));
            ctx.fillStyle = colOf(lab); ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, x - w / 2, y - 36, w, 72, 10); ctx.fill(); ctx.stroke();
            globalThis.EMPIRE_FIT_TEXT(ctx, lab, x, y + 2, w, 72, { size: lab.length > 10 ? 20 : 24, color: '#fff', pad: 10 });
          });
          if (lt > 2.3) drawStamp(ctx, stampText, W / 2, 235, popEase(clamp((lt - 2.3) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
          return;
        }
        // Enemy miniature blocks splitting apart as strategy executes
        const splitP = smooth(1.2, 2.7, lt);
        const ax = lerp(1040, 1180, splitP), ay = lerp(495, 420, splitP);
        const bx = lerp(1040, 1180, splitP), by = lerp(655, 735, splitP);

        // North Block (labelA)
        ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rRect(ctx, ax - 95, ay - 36, 190, 72, 10); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; globalThis.EMPIRE_FIT_TEXT(ctx, labelA, ax, ay + 2, 190, 72, { size: 24, color: '#fff', pad: 10 });

        // South Block (labelB)
        ctx.fillStyle = '#059669';
        rRect(ctx, bx - 95, by - 36, 190, 72, 10); ctx.fill(); ctx.stroke();
        globalThis.EMPIRE_FIT_TEXT(ctx, labelB, bx, by + 2, 190, 72, { size: 24, color: '#fff', pad: 10 });

        // Glowing Chalk Tactical Arrows splitting them apart
        const arrowP = smooth(0.4, 1.8, lt);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 9; ctx.setLineDash([18, 12]);
        ctx.beginPath(); ctx.moveTo(695, 575); ctx.lineTo(lerp(695, 1340, arrowP), 575); ctx.stroke();
        ctx.setLineDash([]);

        // Red Friendly Wedge Block pushed straight between them by giant gloved royal hand!
        const handP = smooth(0.9, 2.4, lt);
        const rx = lerp(740, 1050, handP);
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rRect(ctx, rx - 70, 542, 140, 66, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.fillText('YOU', rx, 576);

        // Oversized white cartoon gloved hand sliding the red block
        ctx.save(); ctx.translate(rx - 52, 575);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(-28, 0, 52, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; rRect(ctx, -110, -24, 52, 48, 8); ctx.fill(); ctx.stroke();
        ctx.restore();

        if (lt > 2.3) {
          drawStamp(ctx, stampText, W / 2, 235, popEase(clamp((lt - 2.3) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
        }
      }

function render_peace_partition_cake(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const cakeLabel = (p && p.cake_label) || 'BORDER LANDS';
        const sliceLabel = (p && p.slice_label) || 'FREE TRADE ZONE';
        const bubbleText = (p && p.bubble_text) || 'HEY! WHAT ABOUT US?!';
        const stampText = (p && p.stamp_text) || 'COALITION: BROKEN!';

        // Bright royal dining hall with crimson drapes
        drawSkyGround(ctx, '#fef3c7', '#fde68a', '#b45309', 710);
        [0, 1740].forEach(dx => {
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(dx, 0, 180, 710); ctx.strokeRect(dx, 0, 180, 710);
        });

        const cutDone = lt >= 1.25;
        const slideP = smooth(1.35, 2.35, lt);

        // Three rulers behind the banquet table
        drawChar(ctx, { x: 420, y: 745, scale: 2.2, dir: 1, role: 'rivalA', face: slideP > 0.6 ? 'money' : 'angry', phase: lt * 2, pose: slideP > 0.6 ? 'cheer' : 'idle' });
        drawChar(ctx, { x: W / 2, y: 735, scale: 2.3, dir: -1, role: 'king', cape: true, weapon: 'knife', face: 'troll', phase: lt * 2, pose: lt < 1.25 ? 'bang' : 'idle' });
        drawChar(ctx, { x: 1500, y: 745, scale: 2.2, dir: -1, role: 'rivalB', face: lt > 1.8 ? 'rage' : 'sus', sweat: lt > 1.8, phase: lt * 3, pose: lt > 1.8 ? 'bang' : 'idle' });

        // Long White Banquet Table across center
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        rRect(ctx, 130, 685, 1660, 235, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(138, 760, 1644, 152);

        // Huge Festive Frosted Map-Cake in Center
        ctx.save(); ctx.translate(W / 2, 705);
        ctx.fillStyle = '#fcd34d'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.ellipse(0, 24, 210, 78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath(); ctx.ellipse(0, -14, 210, 76, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Tiny territory flags on cake
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-60, -25); ctx.lineTo(-60, -95); ctx.moveTo(75, -18); ctx.lineTo(75, -88); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-60, -95, 48, 28); ctx.strokeRect(-60, -95, 48, 28);
        ctx.fillStyle = '#059669'; ctx.fillRect(75, -88, 48, 28); ctx.strokeRect(75, -88, 48, 28);
        ctx.fillStyle = INK; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(cakeLabel, 0, 4);
        ctx.restore();

        // Sliced Cake Wedge sliding on a plate to Left Rival!
        if (cutDone) {
          const wx = lerp(W / 2 - 120, 445, slideP);
          ctx.save(); ctx.translate(wx, 755);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(0, 22, 118, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.moveTo(-76, 12); ctx.lineTo(76, 12); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#15803d'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(sliceLabel, 0, 72);
          ctx.restore();
        }

        // Right Rival raging with speech bubble
        if (lt > 1.85) {
          drawBubble(ctx, 1495, 365, bubbleText, popEase(clamp((lt - 1.85) / 0.28, 0, 1)), 'down', 480);
        }
        if (lt > 2.45) {
          drawStamp(ctx, stampText, W / 2, 145, popEase(clamp((lt - 2.45) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
        }
      }

function render_bridge_chokepoint(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const allyLabel = (p && p.ally_label) || '2,600 VETERANS';
        const enemyLabel = (p && p.enemy_label) || '30,000 INVADERS';
        const clashWord = (p && p.clash_word) || 'BONK!';
        const stampText = (p && p.stamp_text) || 'NONE SHALL PASS!';

        // Mountain canyon sky & jagged cliffs
        const sg = ctx.createLinearGradient(0, 0, 0, 620);
        sg.addColorStop(0, '#0c4a6e'); sg.addColorStop(1, '#7dd3fc');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 620);

        // Rushing turquoise canyon river below
        ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 740, W, H - 740);
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 6;
        for (let r = 0; r < 8; r++) {
          const rx = ((r * 280 - lt * 240) % (W + 300) + W + 300) % (W + 300) - 150;
          const ry = 785 + (r % 3) * 44;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 120, ry); ctx.stroke();
        }

        // Rocky Canyon Cliffs Left & Right
        ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(310, 440); ctx.lineTo(380, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W, 300); ctx.lineTo(1610, 440); ctx.lineTo(1540, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();

        // Wide Arched Stone Bridge across the middle
        ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(220, 645); ctx.lineTo(1700, 645); ctx.lineTo(1700, 775);
        ctx.arc(W / 2, 865, 360, 0, Math.PI, true);
        ctx.lineTo(220, 775); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#78716c'; ctx.fillRect(220, 625, 1480, 32); ctx.strokeRect(220, 625, 1480, 32);

        // Left side: Disciplined Phalanx Shield Wall
        for (let i = 0; i < 5; i++) {
          const sx = 390 + i * 96;
          drawChar(ctx, { x: sx, y: 635, scale: 1.55, dir: 1, role: 'soldier', weapon: 'spear', shield: true, face: 'angry', phase: lt * 1.4, pose: 'idle' });
        }

        // Right side: Dense hilarious pile-up of charging invaders slamming into shields!
        const bounce = Math.abs(Math.sin(lt * 7.5)) * 28;
        for (let i = 0; i < 8; i++) {
          const ex = 945 + i * 86 + (i === 0 ? bounce : bounce * 0.45);
          const ey = 635 - (i % 3 === 2 ? 42 : 0);
          drawChar(ctx, { x: ex, y: ey, scale: 1.5, dir: -1, role: 'invader', weapon: 'spear', face: i < 2 ? 'terrified' : 'rage', sweat: i < 2, phase: lt * 3 + i * 0.3, pose: 'hop' });
        }

        // Flying knocked helmet arcing off the clash point!
        const hCycle = (lt * 1.1) % 1;
        ctx.save();
        ctx.translate(lerp(905, 1340, hCycle), 480 - Math.sin(hCycle * Math.PI) * 260);
        ctx.rotate(hCycle * 10);
        ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 26, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Rhythmic comic BONK! clash pops
        const pop = popEase(clamp(((lt * 2.2) % 1) * 2.5, 0, 1));
        drawStamp(ctx, clashWord, 890, 440, pop * 0.85, '#facc15', '#dc2626', -0.1);

        // Ally & Enemy Top Badges
        ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        rRect(ctx, 190, 82, 430, 74, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(allyLabel, 405, 120);

        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#f87171';
        rRect(ctx, 1300, 82, 430, 74, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fecaca'; ctx.fillText(enemyLabel, 1515, 120);

        if (lt > 1.7) {
          drawStamp(ctx, stampText, W / 2, 195, popEase(clamp((lt - 1.7) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.03);
        }
      }

function render_map_frontline_sweep(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const dateStart = (p && p.date_start) || 'SPRING 1203';
        const dateEnd = (p && p.date_end) || 'AUTUMN 1203';
        const frontLabel = (p && p.front_label) || 'COUNTER-OFFENSIVE';
        const stampText = (p && p.stamp_text) || 'BORDERS SECURED!';

        // Aged parchment cartography background
        const bg = ctx.createRadialGradient(W / 2, 490, 100, W / 2, 490, 1200);
        bg.addColorStop(0, '#e7d5b0'); bg.addColorStop(1, '#a68b5b');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Sea wave lines on west
        ctx.strokeStyle = 'rgba(30, 64, 175, 0.24)'; ctx.lineWidth = 4;
        for (let i = 0; i < 9; i++) {
          const wy = 240 + i * 74;
          ctx.beginPath(); ctx.moveTo(85, wy); ctx.quadraticCurveTo(185, wy - 16, 285, wy); ctx.stroke();
        }

        const sweep = smooth(0.35, 3.0, lt);

        // Geometric Map Regions: West Sea, North Enemy, South Enemy, Home Expanding
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        // North Enemy Territory
        ctx.fillStyle = '#d97706';
        rRect(ctx, 430, 145, 1140, 260, 24); ctx.fill(); ctx.stroke();
        // South Enemy Territory
        ctx.fillStyle = '#059669';
        rRect(ctx, 430, 610, 1140, 270, 24); ctx.fill(); ctx.stroke();

        // Expanding Imperial Crimson-Purple Territory sweeping outward North & South!
        const topY = lerp(395, 225, sweep);
        const botY = lerp(625, 805, sweep);
        ctx.fillStyle = '#8b1e3f';
        rRect(ctx, 430, topY, 1140, botY - topY, 22); ctx.fill(); ctx.stroke();

        // Jagged dashed animated frontlines
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 9; ctx.setLineDash([24, 14]); ctx.lineDashOffset = -lt * 90;
        ctx.beginPath(); ctx.moveTo(435, topY); ctx.lineTo(1565, topY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(435, botY); ctx.lineTo(1565, botY); ctx.stroke();
        ctx.setLineDash([]);

        // Curved Golden Offensive Arrows pushing North & South
        [[720, 505, 720, topY + 20], [1220, 505, 1220, topY + 20], [720, 515, 720, botY - 20], [1220, 515, 1220, botY - 20]].forEach(([x0, y0, x1, y1]) => {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          const dirY = y1 < y0 ? -1 : 1;
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(x1, y1 + dirY * 18); ctx.lineTo(x1 - 24, y1 - dirY * 18); ctx.lineTo(x1 + 24, y1 - dirY * 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        });

        // Comic clash starbursts along moving frontline
        if (sweep > 0.1 && sweep < 0.96) {
          [[970, topY], [970, botY]].forEach(([bx, by], i) => {
            const sc = 0.75 + 0.25 * Math.sin(lt * 16 + i * 2);
            ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
            ctx.beginPath();
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * Math.PI * 2;
              const r = k % 2 === 0 ? 44 : 20;
              if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          });
        }

        // Compass Rose (Bottom-Left)
        ctx.save(); ctx.translate(210, 775);
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = INK; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('N', 0, -76);
        ctx.restore();

        // Top-Left Rolling Date Pill
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        rRect(ctx, 56, 48, 360, 76, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lt < 2.0 ? dateStart : dateEnd, 236, 87);

        // Center Banner Label
        ctx.fillStyle = '#ffffff'; ctx.font = `900 44px ${FONT}`; ctx.lineWidth = 8; ctx.strokeStyle = INK;
        ctx.strokeText(frontLabel, 1000, 515); ctx.fillText(frontLabel, 1000, 515);

        if (lt > 2.65) {
          drawStamp(ctx, stampText, 1000, 118, popEase(clamp((lt - 2.65) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.03);
        }
      }

function render_royal_powerpoint(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const slideTitle = (p && p.slide_title) || 'Q4 IMPERIAL EARNINGS';
        const m1 = (p && p.metric1) || 'DEBT: ZERO';
        const m2 = (p && p.metric2) || 'GOLD: +900%';
        const m3 = (p && p.metric3) || 'RIVALS: SPLIT';
        const stampText = (p && p.stamp_text) || 'SYNERGY ACHIEVED!';

        // Dimmed marble boardroom hall + spotlight cone
        ctx.fillStyle = '#141724'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
        ctx.beginPath(); ctx.moveTo(1180, 0); ctx.lineTo(1820, 740); ctx.lineTo(540, 740); ctx.closePath(); ctx.fill();

        // Huge Framed White Projection Screen (Center-Right)
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 12;
        rRect(ctx, 595, 72, 1210, 685, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(601, 78, 1198, 96);
        ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (ctx.measureText(slideTitle).width <= 1150) ctx.fillText(slideTitle, 1200, 126); else globalThis.EMPIRE_FIT_TEXT(ctx, slideTitle, 1200, 126, 1198, 96, { size: 42, color: '#fef08a', pad: 20 });

        // 3 Bold KPI Pills popping in sequentially
        const metrics = [
          [m1, '#16a34a', 0.25],
          [m2, '#d97706', 0.75],
          [m3, '#7c3aed', 1.25]
        ];
        metrics.forEach(([txt, col, t0], i) => {
          const mp = popEase(clamp((lt - t0) / 0.28, 0, 1));
          if (mp <= 0.01) return;
          ctx.save(); ctx.translate(800 + i * 395, 240); ctx.scale(mp, mp);
          ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, -172, -38, 344, 76, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = `900 28px ${FONT}`; if (ctx.measureText(txt).width <= 316) ctx.fillText(txt, 0, 2); else globalThis.EMPIRE_FIT_TEXT(ctx, txt, 0, 1, 344, 76, { size: 28, color: '#fff', pad: 12 });
          ctx.restore();
        });

        // Rising 4-bar green financial chart + soaring arrow
        const barProg = smooth(0.45, 2.2, lt);
        const heights = [95, 165, 245, 340];
        heights.forEach((bh, i) => {
          const curH = bh * barProg;
          const bx = 740 + i * 235;
          ctx.fillStyle = i === 3 ? '#16a34a' : '#22c55e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, bx, 695 - curH, 130, curH, 8); ctx.fill(); ctx.stroke();
        });
        // Soaring red/gold arrow
        if (barProg > 0.25) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 12; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(760, 625); ctx.lineTo(lerp(760, 1530, barProg), lerp(625, 345, barProg)); ctx.stroke();
        }

        // Left: Emperor holding long pointer stick aiming glowing red laser dot onto chart
        drawChar(ctx, { x: 295, y: 785, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'proud', phase: lt, pose: 'point' });
        const dotX = 1480 + Math.sin(lt * 7) * 35;
        const dotY = 390 + Math.cos(lt * 6) * 24;
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(375, 590); ctx.lineTo(665, 520); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(dotX, dotY, 12 + Math.sin(lt * 18) * 3, 0, Math.PI * 2); ctx.fill();

        // Bottom Foreground Silhouettes of Seated Senators (y: 800..938, cleanly above y=950!)
        for (let s = 0; s < 7; s++) {
          const sx = 640 + s * 185;
          ctx.fillStyle = '#090b12';
          ctx.beginPath(); ctx.arc(sx, 835, 38, 0, Math.PI * 2); ctx.fill();
          rRect(ctx, sx - 54, 872, 108, 66, 20); ctx.fill();
          // Raised iced coffee cup on alternating senators
          if (s % 2 === 1) {
            ctx.fillStyle = '#38bdf8'; rRect(ctx, sx + 48, 818, 24, 34, 4); ctx.fill();
            ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(sx + 60, 818); ctx.lineTo(sx + 66, 798); ctx.stroke();
          }
        }

        if (lt > 2.2) {
          drawStamp(ctx, stampText, 1200, 520, popEase(clamp((lt - 2.2) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
        }
      }

function render_all_hands_balcony(ctx, t, p, info) {
        const lt = clamp(t, 0, 4);
        const bannerText = (p && p.banner_text) || 'EMPIRE 2.0';
        const speechText = (p && p.speech_text) || 'NO TAX HIKE! FREE BREAD!';
        const stampText = (p && p.stamp_text) || '99% APPROVAL RATING!';

        // Golden-hour radiant sky
        const sg = ctx.createLinearGradient(0, 0, 0, 680);
        sg.addColorStop(0, '#c2410c'); sg.addColorStop(0.55, '#f59e0b'); sg.addColorStop(1, '#fef08a');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, W, 680);

        // Rotating warm sunbeams
        ctx.save(); ctx.translate(W / 2, 340); ctx.rotate(lt * 0.22);
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = 'rgba(255, 251, 235, 0.2)';
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.arc(0, 0, 1300, (i / 20) * Math.PI * 2, ((i + 0.45) / 20) * Math.PI * 2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // Grand Marble Palace Facade & Balcony
        ctx.fillStyle = '#f5ebe0'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.fillRect(280, 110, 1360, 570); ctx.strokeRect(280, 110, 1360, 570);
        ctx.fillStyle = '#d6ccc2'; ctx.fillRect(250, 95, 1420, 42); ctx.strokeRect(250, 95, 1420, 42);

        // Long Vertical Crimson-Gold Imperial Banners reading bannerText
        [365, 1435].forEach(bx => {
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(bx, 137); ctx.lineTo(bx + 120, 137); ctx.lineTo(bx + 120, 560);
          ctx.lineTo(bx + 60, 620); ctx.lineTo(bx, 560); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center';
          if (ctx.measureText(bannerText).width <= 104) ctx.fillText(bannerText, bx + 60, 355); else globalThis.EMPIRE_FIT_TEXT(ctx, bannerText, bx + 60, 350, 120, 400, { size: 34, color: '#fef08a', pad: 10 });   // (Claude) hanging banner: stacked
        });

        // Emperor on Elevated Balcony Podium with Brass Megaphone
        drawChar(ctx, { x: W / 2, y: 470, scale: 1.95, dir: 1, role: 'king', cape: true, weapon: 'megaphone', face: 'delight', phase: lt * 2, pose: 'cheer' });
        ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        rRect(ctx, 640, 440, 640, 115, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; rRect(ctx, 845, 456, 230, 82, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (ctx.measureText(bannerText).width <= 210) ctx.fillText(bannerText, W / 2, 498); else globalThis.EMPIRE_FIT_TEXT(ctx, bannerText, W / 2, 497, 230, 82, { size: 28, color: '#facc15', pad: 10 });

        // Speech bubble from Emperor
        if (lt > 0.35) {
          drawBubble(ctx, W / 2 + 275, 225, speechText, popEase(clamp((lt - 0.35) / 0.28, 0, 1)), 'left', 520);
        }

        // Plaza Ground
        ctx.fillStyle = '#a8a29e'; ctx.fillRect(0, 650, W, H - 650);
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

        // Lively Sea of 36+ Bobbing Cheering Round-Head Citizens (y: 720..935, clear of y > 950!)
        const tunics = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];
        for (let row = 0; row < 3; row++) {
          const count = 13;
          const baseY = 765 + row * 82;
          const sc = 0.88 + row * 0.14;
          for (let i = 0; i < count; i++) {
            const cx = 115 + i * 140 + (row % 2) * 58;
            drawChar(ctx, {
              x: cx, y: baseY, scale: sc, dir: cx < W / 2 ? 1 : -1,
              role: 'citizen', tunicCol: tunics[(i + row * 3) % tunics.length],
              weapon: (i + row) % 3 === 0 ? 'flag' : 'none',
              face: 'delight', phase: lt * 2.8 + hash01(i * 5 + row * 11), pose: 'cheer'
            });
          }
        }

        // Colorful Confetti drifting downward across the sky
        const cCols = ['#facc15', '#ef4444', '#22c55e', '#38bdf8', '#f472b6'];
        for (let c = 0; c < 42; c++) {
          const cx = (hash01(c * 7.3) * W + Math.sin(lt * 4 + c) * 24 + W) % W;
          const cy = ((hash01(c * 13.1) * 900 + lt * (140 + (c % 4) * 35)) % 920);
          ctx.fillStyle = cCols[c % cCols.length];
          ctx.fillRect(cx, cy, 14, 9);
        }

        if (lt > 1.75) {
          drawStamp(ctx, stampText, W / 2, 118, popEase(clamp((lt - 1.75) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.03);
        }
      }

export default {
  name: "Pack 12 — Strategy, Diplomacy & Finale",
  scenes: [
    {
      id: "treaty_signing_desk",
      name_vi: "Ký Hòa Ước Sáp Đỏ & Điều Khoản Ẩn",
      dur: 4,
      doc: "treaty signing desk with parchment scroll, quill writing, red wax seal splat, and a magnifying glass revealing sneaky fine print",
      params: {"title":"PEACE & DEBT TREATY","clause1":"200K DEBT: CANCELLED","clause2":"CLEANUP FEE: 320 GOLD","fine_print":"PAGE 99: NO REFUNDS!","stamp_text":"SIGNED & SEALED!"},
      render: render_treaty_signing_desk,
    },
    {
      id: "post_battle_field",
      name_vi: "Chiến Trường Sau Trận & Thu Rương Vàng",
      dur: 4,
      doc: "sunset post-battle field with rising smoke, planted victory banner, and cheering soldiers hauling captured gold chests",
      params: {"banner_text":"VICTORY","loot_text":"+320 GOLD LOOTED","stamp_text":"SPOILS SECURED!"},
      render: render_post_battle_field,
    },
    {
      id: "war_room_sandtable",
      name_vi: "Bàn Sa Bàn Chiến Thuật",
      dur: 4,
      doc: "torchlit war room with a giant wooden tactical sandtable, miniature army blocks, chalk arrows, and a royal hand planning a flank. Optional column:['FOOD WAGONS','ARMY','YOU'] = one file of blocks along the arrow, first item in front, sliding forward (replaces label_a/label_b and the YOU block). In a Napoleonic episode the general is Murat.",
      params: {"plan_title":"OPERATION: BREAK MERGER","label_a":"NORTH 20K","label_b":"SOUTH 30K","stamp_text":"DIVIDE & CONQUER!"},
      render: render_war_room_sandtable,
    },
    {
      id: "peace_partition_cake",
      name_vi: "Cắt Bánh Bản Đồ Chia Đất",
      dur: 4,
      doc: "three rulers at a banquet table slicing up a territory map cake to bribe one rival and break an enemy coalition",
      params: {"cake_label":"BORDER LANDS","slice_label":"FREE TRADE ZONE","bubble_text":"HEY! WHAT ABOUT US?!","stamp_text":"COALITION: BROKEN!"},
      render: render_peace_partition_cake,
    },
    {
      id: "bridge_chokepoint",
      name_vi: "Tử Thủ Cầu Đá (Nút Cổ Chai)",
      dur: 4,
      doc: "narrow stone bridge over a canyon river where a disciplined shield wall holds back a massive jammed wave of invaders",
      params: {"ally_label":"2,600 VETERANS","enemy_label":"30,000 INVADERS","clash_word":"BONK!","stamp_text":"NONE SHALL PASS!"},
      render: render_bridge_chokepoint,
    },
    {
      id: "map_frontline_sweep",
      name_vi: "Bản Đồ Đẩy Lùi Chiến Tuyến",
      dur: 4,
      doc: "parchment war map with animated sweeping frontline borders, curved offensive arrows, battle bursts, and rolling date counter",
      params: {"date_start":"SPRING 1203","date_end":"AUTUMN 1203","front_label":"COUNTER-OFFENSIVE","stamp_text":"BORDERS SECURED!"},
      render: render_map_frontline_sweep,
    },
    {
      id: "royal_powerpoint",
      name_vi: "Thuyết Trình Slide Báo Cáo Năm",
      dur: 4,
      doc: "marble senate hall turned corporate boardroom as the emperor presents a glowing Q4 victory slide deck with a pointer stick",
      params: {"slide_title":"Q4 IMPERIAL EARNINGS","metric1":"DEBT: ZERO","metric2":"GOLD: +900%","metric3":"RIVALS: SPLIT","stamp_text":"SYNERGY ACHIEVED!"},
      render: render_royal_powerpoint,
    },
    {
      id: "all_hands_balcony",
      name_vi: "Phát Biểu Ban Công Toàn Đế Chế",
      dur: 4,
      doc: "grand sunset palace balcony where the emperor rallies a massive cheering crowd of citizens with banners and confetti",
      params: {"banner_text":"EMPIRE 2.0","speech_text":"NO TAX HIKE! FREE BREAD!","stamp_text":"99% APPROVAL RATING!"},
      render: render_all_hands_balcony,
    }
  ],
};
