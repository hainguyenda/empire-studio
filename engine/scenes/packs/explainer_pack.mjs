// engine/scenes/packs/explainer_pack.mjs
// Empire Studio — from Gemini's "Tập 12 (Cảnh #111–#120)" page: real redraws of hidden template scenes (#112, #113, #114, #115, #116).
// Drawing code below is the page's code, unchanged. Built-in texts can be replaced with params.texts.
      // 1. CONSTANTS & SAFE MATH / CANVAS HELPERS
      // =========================================================================
      const W = 1920, H = 1080;
      const INK = '#2a1a1f';
      const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

      const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
      const lerp = (a, b, u) => a + (b - a) * u;
      const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
      const popEase = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
      const hash01 = (s) => { const v = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
      const fmtClock = (s) => {
        const c = Math.max(0, s), m = Math.floor(c / 60), r = c - m * 60;
        return `${String(m).padStart(2, '0')}:${r < 10 ? '0' : ''}${r.toFixed(1)}`;
      };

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

      function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.06) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 44, pad: 68, min: 300, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT}`;
        const bw = Math.max(300, ctx.measureText(text).width + 68);
        ctx.fillStyle = bgCol; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        rRect(ctx, -bw / 2, -42, bw, 84, 15); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = INK;
        ctx.strokeText(text, 0, 2); ctx.fillStyle = txtCol; ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 540) {
        if (pop <= 0.01) return;
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 27, pad: 52, min: 210, bh: 74, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y); ctx.scale(pop, pop);
        ctx.font = `900 27px ${FONT}`;
        const bw = Math.min(maxW, Math.max(210, ctx.measureText(text).width + 52));
        const bh = 74;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round';
        rRect(ctx, -bw / 2, -bh / 2, bw, bh, 20); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        if (tail === 'down') { ctx.moveTo(-14, bh / 2 - 2); ctx.lineTo(0, bh / 2 + 24); ctx.lineTo(14, bh / 2 - 2); }
        else if (tail === 'left') { ctx.moveTo(-bw / 2 + 2, -10); ctx.lineTo(-bw / 2 - 24, 6); ctx.lineTo(-bw / 2 + 2, 16); }
        else if (tail === 'right') { ctx.moveTo(bw / 2 - 2, -10); ctx.lineTo(bw / 2 + 24, 6); ctx.lineTo(bw / 2 - 2, 16); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        if (tail === 'down') ctx.fillRect(-12, bh / 2 - 7, 24, 9);
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      // =========================================================================
      // 2. OVERSIMPLIFIED CARTOON PUPPET ENGINE
      // =========================================================================
      function drawFace(ctx, face, R, dir = 1, sweat = false) {
        ctx.save();
        ctx.translate(dir * R * 0.1, 0);
        ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.26;

        if (face === 'angry' || face === 'rage') {
          ctx.lineWidth = Math.max(3, R * 0.12);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.18, ey - R * 0.24); ctx.lineTo(exL + R * 0.14, ey - R * 0.06);
          ctx.moveTo(exR + R * 0.18, ey - R * 0.24); ctx.lineTo(exR - R * 0.14, ey - R * 0.06);
          ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, Math.PI * 2); ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = face === 'rage' ? '#7f1d1d' : '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          rRect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, face === 'rage' ? R * 0.34 : R * 0.2, R * 0.1); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
        } else if (face === 'terrified' || face === 'panic' || face === 'jawdrop') {
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.6, R * 0.085);
          ctx.beginPath(); ctx.ellipse(exL, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(0, my + R * 0.13, R * 0.24, R * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (face === 'smug' || face === 'troll') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.17, ey - R * 0.16); ctx.quadraticCurveTo(exL, ey - R * 0.28, exL + R * 0.16, ey - R * 0.14);
          ctx.moveTo(exR - R * 0.16, ey - R * 0.14); ctx.quadraticCurveTo(exR, ey - R * 0.28, exR + R * 0.17, ey - R * 0.16);
          ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.052, 0, Math.PI * 2); ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.052, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-R * 0.4, my - R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.4, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.3, my + R * 0.33, 0, my + R * 0.31); ctx.quadraticCurveTo(-R * 0.3, my + R * 0.33, -R * 0.4, my - R * 0.05);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'awkward') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.095, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.095, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; rRect(ctx, -R * 0.32, my - R * 0.04, R * 0.64, R * 0.22, R * 0.08); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-R * 0.12, my - R * 0.04); ctx.lineTo(-R * 0.12, my + R * 0.18); ctx.moveTo(R * 0.12, my - R * 0.04); ctx.lineTo(R * 0.12, my + R * 0.18); ctx.stroke();
        } else if (face === 'deadInside' || face === 'sus') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08); ctx.stroke();
        } else {
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        if (sweat) {
          ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.06);
          ctx.beginPath(); ctx.moveTo(R * 0.56, -R * 0.48);
          ctx.quadraticCurveTo(R * 0.72, -R * 0.18, R * 0.56, -R * 0.12);
          ctx.quadraticCurveTo(R * 0.4, -R * 0.18, R * 0.56, -R * 0.48);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.11);
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(180, 196, 222, 0.32)';
        ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.stroke();

        drawFace(ctx, face, R, dir, sweat);

        ctx.lineWidth = Math.max(3, R * 0.09); ctx.lineJoin = 'round';
        if (role === 'king') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-R * 0.82, -R * 0.62); ctx.lineTo(-R * 0.94, -R * 1.42);
          ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.56);
          ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.94, -R * 1.42);
          ctx.lineTo(R * 0.82, -R * 0.62); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.12, 0, Math.PI * 2); ctx.fill();
        }
        } else if (role === 'roman') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'rebel') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.38, -R * 1.25, -R * 0.92, -R * 1.56); ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.38, -R * 1.25, R * 0.92, -R * 1.56); ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'senator' || role === 'auditor') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'auditor') {
            // Glasses for busy auditor
            ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.075);
            ctx.beginPath(); ctx.arc(-R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.arc(R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (role === 'officeWorker') {
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.04, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false,
          weapon = 'none', shield = false, cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = 24, torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'march' || pose === 'hop' || pose === 'sprint') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'march' ? 6 : 14);
          lean = (pose === 'sprint' ? 0.2 : 0.08) * dir;
          legA = Math.sin(cyc) * (pose === 'sprint' ? 0.8 : 0.55); legB = -legA;
          armAng = -0.25 + Math.sin(cyc) * 0.45;
        } else if (pose === 'fight') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.12 + Math.sin(cyc) * 0.14) * dir;
          legA = 0.45; legB = -0.4;
          armAng = -1.35 + (Math.sin(cyc) + 1) * 1.1;
        } else if (pose === 'point') {
          armAng = -0.18;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 13;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        ctx.fillStyle = 'rgba(15, 10, 14, 0.22)';
        ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();

        if (cape) {
          ctx.fillStyle = role === 'rebel' ? '#4c1d95' : '#991b1b';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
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
        else if (role === 'senator' || role === 'auditor') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'rebel') { col = '#6b46c1'; shade = '#4c1d95'; }
        else if (role === 'officeWorker') { col = '#e2e8f0'; shade = '#cbd5e1'; }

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

        if (role === 'roman') {
          ctx.fillStyle = '#aeb4c2'; rRect(ctx, -torsoW * 0.75, -torsoH * 0.86, torsoW * 1.5, torsoH * 0.55, 8); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        } else if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'officeWorker' || role === 'auditor') {
          ctx.fillStyle = role === 'auditor' ? '#2563eb' : '#dc2626';
          ctx.beginPath(); ctx.moveTo(0, -torsoH * 0.9); ctx.lineTo(5, -torsoH * 0.36); ctx.lineTo(0, -torsoH * 0.24); ctx.lineTo(-5, -torsoH * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'clipboard') {
          ctx.save(); ctx.translate(hx + dir * 8, hy - 2);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, -12, -16, 24, 32, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-8, -11, 16, 22);
          ctx.restore();
        } else if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.12 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 28, 0); ctx.lineTo(dir * 54, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 48, -6); ctx.lineTo(dir * 68, 0); ctx.lineTo(dir * 48, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'axe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'fight' ? (armAng + 0.5) * dir : -0.55 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 40, 0); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(dir * 26, -3); ctx.quadraticCurveTo(dir * 46, -22, dir * 50, 0); ctx.quadraticCurveTo(dir * 46, 22, dir * 26, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = '#4a3a2c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 16, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 12 (3 SHEETS × 10 FRAMES = 30 FRAMES)
      // =========================================================================
      const SP_F = 10, SP_W = 210, SP_H = 200;
      const SPRITES = {};

      function bakeSprite(key, title, drawFn) {
        const c = document.createElement('canvas');
        c.width = SP_W * SP_F; c.height = SP_H;
        const g = c.getContext('2d');
        for (let i = 0; i < SP_F; i++) {
          g.save();
          g.translate(i * SP_W + SP_W * 0.5, SP_H - 22);
          drawFn(g, i / SP_F);
          g.restore();
        }
        SPRITES[key] = { key, title, canvas: c };
      }

      function initSprites() {
        // Sheet 1: Imperial Timeline Auditor Sprinting with Clipboard (#112)
        bakeSprite('audit_runner', '1. Imperial Timeline Auditor Sprinting (10 frames)', (g, p) =>
          drawChar(g, { role: 'auditor', weapon: 'clipboard', face: 'panic', sweat: true, dir: 1, phase: p, pose: 'sprint' })
        );

        // Sheet 2: Fierce Rebel Surrounding King (#120)
        bakeSprite('rebel_surround', '2. Gaul Rebel Warrior Ambush Stance (10 frames)', (g, p) =>
          drawChar(g, { role: 'rebel', weapon: 'axe', shield: true, face: 'rage', dir: 1, phase: p, pose: 'fight' })
        );

        // Sheet 3: Cartoon Deep-Sea Shark Swimming Past Iceberg Bottom (#115)
        bakeSprite('shark_swim', '3. Deep-Sea Iceberg Cartoon Shark (10 frames)', (g, p) => {
          const sw = Math.sin(p * Math.PI * 2) * 14;
          g.save(); g.translate(0, -68 + Math.cos(p * Math.PI * 2) * 4);
          // Tail fin wagging
          g.fillStyle = '#475569'; g.strokeStyle = INK; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-48, 0); g.lineTo(-82, -26 + sw); g.lineTo(-68, sw * 0.4); g.lineTo(-82, 26 + sw); g.closePath(); g.fill(); g.stroke();
          // Dorsal fin
          g.beginPath(); g.moveTo(-12, -20); g.lineTo(-26, -50); g.lineTo(14, -20); g.closePath(); g.fill(); g.stroke();
          // Shark body
          g.fillStyle = '#64748b';
          g.beginPath(); g.ellipse(0, 0, 56, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          // White belly
          g.fillStyle = '#e2e8f0';
          g.beginPath(); g.ellipse(6, 10, 40, 12, 0, 0, Math.PI); g.fill();
          // Eye & toothy grin
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, -6, 7, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = INK; g.beginPath(); g.arc(34, -6, 3, 0, Math.PI * 2); g.fill();
          g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 8); g.lineTo(48, 6); g.stroke();
          g.restore();
        });
      }

      function stamp(ctx, key, frameFloat, x, y, scale = 1, flipX = false) {
        const s = SPRITES[key];
        if (!s) return;
        const idx = ((Math.floor(frameFloat) % SP_F) + SP_F) % SP_F;
        const dw = SP_W * scale, dh = SP_H * scale;
        ctx.save(); ctx.translate(x, y);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(s.canvas, idx * SP_W, 0, SP_W, SP_H, -dw * 0.5, -dh + 22 * scale, dw, dh);
        ctx.restore();
      }

      // =========================================================================
      // 4. TEN DETAILED SCENE RENDERERS (#111 TO #120)
      // =========================================================================
      const SCENES = [
        {
          num: 111, id: 'pie_chart_budget', title: 'Biểu Đồ Tròn Ngân Sách', tag: 'info', dur: 4.5, col: '#dc2626',
          en: '48% of Rome’s budget mysteriously vanishes into Cassius "Admin Fees"—EMBEZZLEMENT!',
          vi: '48% ngân sách La Mã bỗng bốc hơi vào mục "Phí quản lý" của Cassius—PHÁT HIỆN THAM Ô!'
        },
        {
          num: 112, id: 'timeline_scroll', title: 'Thanh Thời Gian Ngang', tag: 'info', dur: 4.5, col: '#0369a1',
          en: 'From 200 AD bankruptcy to 250 AD Golden Age in one crisp OverSimplified timeline!',
          vi: 'Từ phá sản năm 200 đến Thời Hoàng Kim năm 250 gói gọn trong một thanh thời gian cực nét!'
        },
        {
          num: 113, id: 'pros_cons_scale', title: 'Cán Cân Lợi & Hại', tag: 'info', dur: 4.5, col: '#b45309',
          en: 'Your pros look great—until a 100-ton ZERO CASH anvil slams straight onto the CONS side!',
          vi: 'Bên Lợi nghe rất bùi tai—cho đến khi quả cân 100 tấn HẾT SẠCH TIỀN rơi thẳng xuống bên Hại!'
        },
        {
          num: 114, id: 'domino_chain_effect', title: 'Hiệu Ứng Domino Sụp Đổ', tag: 'info', dur: 4.5, col: '#7c3aed',
          en: 'One tiny +5% tax domino triggers a chain reaction smashing the entire Rome HQ tower!',
          vi: 'Một quân domino tăng thuế +5% bé xíu tạo chuỗi sụp đổ đập tan luôn tòa tháp trụ sở Rome HQ!'
        },
        {
          num: 115, id: 'iceberg_chart', title: 'Biểu Đồ Tảng Băng Trôi', tag: 'info', dur: 4.5, col: '#0284c7',
          en: 'Above water: Official Glory (10%). Below water: Pure Office Chaos & Bribes (90%)!',
          vi: 'Trên mặt nước: Vinh quang chính thức (10%). Dưới đáy biển: Sự thật ngầm đầy hỗn loạn (90%)!'
        },
        {
          num: 116, id: 'checklist_clipboard', title: 'Bảng Checklist Mục Tiêu', tag: 'info', dur: 4.5, col: '#15803d',
          en: 'Three green checkmarks—then a giant red FAIL on finally taking a peaceful weekend off!',
          vi: 'Tích xanh ngọt lịm ba mục đầu—rồi ăn ngay dấu đỏ THẤT BẠI ở mục xin nghỉ cuối tuần!'
        },
        {
          num: 117, id: 'wanted_poster_wall', title: 'Lệnh Truy Nã Dán Tường', tag: 'info', dur: 4.5, col: '#b91c1c',
          en: 'WANTED 500 GOLD: Senator Cassius—CAPTURED! Wait... ESCAPED!! (Check the bottom!)',
          vi: 'TRUY NÃ 500 VÀNG: Nghị sĩ Cassius—ĐÃ TÓM GỌN! Khoan đã... VƯỢT NGỤC RỒI!!'
        },
        {
          num: 118, id: 'map_timelapse_grow', title: 'Bản Đồ Phình To & Suy Tàn', tag: 'info', dur: 4.5, col: '#991b1b',
          en: 'Rome swells to 100% peak glory by 275 AD—then snaps straight back into civil war!',
          vi: 'Đế chế La Mã phình to đạt đỉnh năm 275—rồi đột ngột co rúm vỡ nát vì nội chiến năm 295!'
        },
        {
          num: 119, id: 'flashback_ripple', title: 'Hồi Tưởng Gợn Sóng', tag: 'gag', dur: 4.5, col: '#92400e',
          en: 'Wavy sepia flashback to that one sneaky spreadsheet trick you learned back in 2026!',
          vi: 'Gợn sóng hồi tưởng màu sepia đưa bạn về tuyệt chiêu bảng tính lắt léo học được năm 2026!'
        },
        {
          num: 120, id: 'record_scratch_freeze', title: 'Đứng Hình Record Scratch', tag: 'gag', dur: 4.5, col: '#dc2626',
          en: '*Record scratch* Yep, that’s me—probably wondering how I got surrounded by rebels.',
          vi: '*Tiếng đĩa than cào xước* Đúng rồi, đó là tôi—đang tự hỏi sao mình bị quân địch vây kín!'
        }
      ];

      const RENDERERS = {
        // #111: pie_chart_budget (Spinning Pie Chart + Exploding 48% Red Slice "CASSIUS ADMIN FEES" + Embezzlement Stamp!)
        111(ctx, lt) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

          // Top Title
          ctx.fillStyle = '#fef08a'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL ANNUAL BUDGET BREAKDOWN · 200 AD', W / 2, 92);

          // Rotating & Expanding Pie Chart on Left-Center (x = 760, y = 515)
          const grow = popEase(clamp(lt / 0.65, 0, 1));
          const popSlice = smooth(1.25, 1.85, lt) * 52;

          const slices = [
            { a0: -Math.PI * 0.5, a1: Math.PI * 0.06, col: '#22c55e', lbl: '28% ARMY',    pop: 0 },
            { a0: Math.PI * 0.06, a1: Math.PI * 0.42, col: '#3b82f6', lbl: '18% ROADS',   pop: 0 },
            { a0: Math.PI * 0.42, a1: Math.PI * 0.54, col: '#eab308', lbl: '6% BREAD',    pop: 0 },
            { a0: Math.PI * 0.54, a1: Math.PI * 1.5,  col: '#dc2626', lbl: '48% CASSIUS', pop: popSlice }
          ];

          ctx.save(); ctx.translate(740, 520); ctx.scale(grow, grow);
          slices.forEach(sl => {
            const mid = (sl.a0 + sl.a1) / 2;
            ctx.save(); ctx.translate(Math.cos(mid) * sl.pop, Math.sin(mid) * sl.pop);
            ctx.fillStyle = sl.col; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 315, sl.a0, sl.a1); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
            let lr = 185;
            { const limAt = r => Math.min(300, sl.a1 - sl.a0 >= 2.4 ? 1e9 : 2 * r * Math.sin(Math.min(Math.PI, sl.a1 - sl.a0) / 2), 2 * (300 - r * Math.abs(Math.cos(mid)))) - 16, w = ctx.measureText(sl.lbl).width;   // (Claude) long labels stay inside their slice
              if (w > limAt(185) && sl.a1 - sl.a0 > 1.6) lr = 105;   // a big slice: move the label in toward the centre, where it is wide
              const lim = limAt(lr); if (w > lim) ctx.font = `900 ${Math.max(16, Math.floor(28 * lim / w))}px ${FONT}`; }
            ctx.strokeText(sl.lbl, Math.cos(mid) * lr, Math.sin(mid) * lr);
            ctx.fillText(sl.lbl, Math.cos(mid) * lr, Math.sin(mid) * lr);
            ctx.restore();
          });
          ctx.restore();

          // Right Legend Panel
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 1185, 210, 620, 445, 20); ctx.fill(); ctx.stroke();
          [
            ['#22c55e', '28% — Roman Legions'],
            ['#3b82f6', '18% — Roads & Aqueducts'],
            ['#eab308', '06% — Public Grain Dole'],
            ['#dc2626', '48% — Cassius "Admin Fees"']
          ].forEach(([c, txt], i) => {
            const ry = 275 + i * 95;
            ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, 1225, ry - 24, 48, 48, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = i === 3 ? '#fca5a5' : '#f8fafc'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText(txt, 1295, ry + 10);
          });

          // Reactions: Horrified King + Smug Cassius!
          drawChar(ctx, { x: 255, y: 840, scale: 2.15, dir: 1, role: 'king', cape: true, face: 'jawdrop', sweat: true, phase: lt * 2 });
          drawChar(ctx, { x: 1650, y: 865, scale: 2.0, dir: -1, role: 'senator', face: 'troll', phase: lt });

          if (lt >= 1.75) {
            drawStamp(ctx, 'EMBEZZLEMENT DETECTED! 🚨', W / 2, 810, popEase(clamp((lt - 1.75) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
          }
        },

        // #112: timeline_scroll (Horizontal 200-250 AD Timeline + 4 Pop-up Milestone Cards + Pre-baked Sprinting Auditor!)
        112(ctx, lt) {
          ctx.fillStyle = '#f5ebd6'; ctx.fillRect(0, 0, W, H);
          // Subtle drafting grid
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.1)'; ctx.lineWidth = 2;
          for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

          // Top Banner
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          rRect(ctx, 430, 44, 1060, 86, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL HISTORY TIMELINE · 200 – 250 AD', W / 2, 100);

          const prog = smooth(0.15, 3.8, lt);
          const barX0 = 160, barW = 1600, barY = 560;

          // Base track + Animated crimson fill progress bar!
          ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, barX0, barY - 18, barW, 36, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          rRect(ctx, barX0, barY - 18, Math.max(36, barW * prog), 36, 18); ctx.fill(); ctx.stroke();

          // 4 Historical Milestone Cards popping alternately above & below timeline!
          const marks = [
            { u: 0.08, yr: '200 AD', title: 'TOTAL BANKRUPTCY', sub: 'Gold: 60 · Panic!', col: '#dc2626', above: true },
            { u: 0.36, yr: '212 AD', title: 'TIBER VICTORY',    sub: 'Fire Barges Win!', col: '#ea580c', above: false },
            { u: 0.65, yr: '228 AD', title: 'TAX ERP v2.0',     sub: 'Cassius Exiled!',  col: '#2563eb', above: true },
            { u: 0.92, yr: '250 AD', title: 'GOLDEN AGE ★',     sub: '99% Approval!',    col: '#15803d', above: false }
          ];
          marks.forEach(m => {
            const mx = barX0 + barW * m.u;
            const hit = prog >= m.u;
            // Node circle on timeline
            ctx.fillStyle = hit ? '#facc15' : '#94a3b8'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(mx, barY, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            if (hit) {
              const p = popEase(clamp((prog - m.u) / 0.14, 0, 1));
              const cy = m.above ? 315 : 755;
              // Connector stem
              ctx.strokeStyle = INK; ctx.lineWidth = 5;
              ctx.beginPath(); ctx.moveTo(mx, barY + (m.above ? -26 : 26)); ctx.lineTo(mx, m.above ? cy + 95 : cy - 95); ctx.stroke();

              ctx.save(); ctx.translate(mx, cy); ctx.scale(p, p);
              ctx.fillStyle = '#ffffff'; ctx.strokeStyle = m.col; ctx.lineWidth = 7;
              rRect(ctx, -185, -95, 370, 190, 18); ctx.fill(); ctx.stroke();
              ctx.fillStyle = m.col; rRect(ctx, -182, -92, 364, 54, 14); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(m.yr, 0, -54);
              ctx.fillStyle = INK; ctx.font = `900 28px ${FONT}`; ctx.fillText(m.title, 0, 14);
              ctx.fillStyle = '#475569'; ctx.font = `700 23px ${FONT}`; ctx.fillText(m.sub, 0, 58);
              ctx.restore();
            }
          });

          // Pre-baked Sprinting Imperial Auditor running along the tip of the progress bar!
          stamp(ctx, 'audit_runner', lt * 18, barX0 + barW * prog, barY - 20, 1.05, false);
        },

        // #113: pros_cons_scale (Ancient Bronze Scale -> Giant 100-Ton Red Weight "ZERO CASH!" Slams CONS Side!)
        113(ctx, lt) {
          const dropT = 1.45, dropped = lt >= dropT;
          let sx = 0, sy = 0;
          if (dropped && lt < dropT + 0.4) {
            const a = 22 * (1 - (lt - dropT) / 0.4);
            sx = Math.sin(lt * 105) * a; sy = Math.cos(lt * 95) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#27272a'; ctx.fillRect(0, 820, W, 260);

          // Headers PROS vs CONS
          ctx.fillStyle = '#4ade80'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('✔ PROS (WHY INVADE)', 460, 120);
          ctx.fillStyle = '#f87171'; ctx.fillText('✖ CONS (REALITY)', 1460, 120);

          // Bronze Fulcrum Pillar in Center
          ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(W / 2 - 120, 845); ctx.lineTo(W / 2 - 42, 420); ctx.lineTo(W / 2 + 42, 420); ctx.lineTo(W / 2 + 120, 845); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Tilting Scale Beam! Starts slightly tilted left (PROS winning) -> SLAMS hard right when 100-ton anvil hits!
          const tilt = !dropped ? -0.1 : lerp(-0.1, 0.36, popEase(clamp((lt - dropT) / 0.35, 0, 1)));
          const beamLen = 490;
          const pivX = W / 2, pivY = 435;
          const lx = pivX - Math.cos(tilt) * beamLen, ly = pivY - Math.sin(tilt) * beamLen;
          const rx = pivX + Math.cos(tilt) * beamLen, ry = pivY + Math.sin(tilt) * beamLen;

          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 22; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(pivX, pivY, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Left Pan (PROS: "Glory", "Cool Map Color")
          const drawPan = (px, py, col, items) => {
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 155, py + 175); ctx.moveTo(px, py); ctx.lineTo(px + 155, py + 175); ctx.stroke();
            ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(px, py + 175, 165, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
            items.forEach(([txt, oy]) => {
              ctx.fillStyle = '#fef3c7'; rRect(ctx, px - 130, py + oy, 260, 52, 10); ctx.fill(); ctx.stroke();
              ctx.fillStyle = INK; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(txt, px, py + oy + 34);
            });
          };
          drawPan(lx, ly, '#15803d', [['★ GLORY!', 115], ['🎨 NICE MAP COLOR', 55]]);
          drawPan(rx, ry, '#991b1b', []);

          // GIANT 100-TON RED ANVIL WEIGHT "ZERO CASH!" plunging from sky onto Right CONS Pan!
          const anvilY = lt < dropT ? lerp(-160, ry + 45, smooth(0.85, dropT, lt)) : ry + 45;
          if (lt >= 0.85) {
            ctx.save(); ctx.translate(rx, anvilY);
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(-135, 125); ctx.lineTo(-105, -65); ctx.lineTo(105, -65); ctx.lineTo(135, 125); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, -85, 36, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('100 TONS', 0, 15);
            ctx.fillStyle = '#ffffff'; ctx.font = `900 34px ${FONT}`; ctx.fillText('ZERO CASH!', 0, 72);
            ctx.restore();
          }

          if (dropped) {
            drawStamp(ctx, 'CONS WIN BY LANDSLIDE!! ⚖️💥', W / 2, 235, popEase(clamp((lt - dropT) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
          }
          ctx.restore();
        },

        // #114: domino_chain_effect (5 Labeled Event Dominoes Falling in Sequence -> Smashing "ROME HQ" Tower!)
        114(ctx, lt, P = {}) {
          if (Array.isArray(P.chain) && P.chain.length && globalThis.EMPIRE_DOMINO_CHAIN) return globalThis.EMPIRE_DOMINO_CHAIN(ctx, lt, P);   // labelled chain on a snowy road (napoleon_pack)
          ctx.fillStyle = '#1e1b2e'; ctx.fillRect(0, 0, W, 740);
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 740, W, 340);
          ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(W, 740); ctx.stroke();

          ctx.fillStyle = '#fef08a'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('THE IMPERIAL DOMINO CHAIN REACTION', W / 2, 105);

          // Tiny Emperor finger flicking the very first domino on far left!
          drawChar(ctx, { x: 145, y: 740, scale: 1.65, dir: 1, role: 'king', face: 'awkward', sweat: true, phase: lt, pose: 'point' });

          // 5 Progressive Dominoes growing in size & tipping sequentially!
          const doms = [
            { x: 310,  h: 175, w: 66, t0: 0.35, lbl: 'TAX +5%',  col: '#38bdf8' },
            { x: 525,  h: 225, w: 76, t0: 0.85, lbl: 'RIOT!',    col: '#facc15' },
            { x: 775,  h: 280, w: 86, t0: 1.35, lbl: 'NO PAY!',  col: '#f97316' },
            { x: 1065, h: 340, w: 96, t0: 1.85, lbl: 'MUTINY!',  col: '#ef4444' },
            { x: 1385, h: 410, w: 108,t0: 2.35, lbl: 'COUP!!',   col: '#991b1b' }
          ];
          doms.forEach(d => {
            const fallP = smooth(d.t0, d.t0 + 0.55, lt);
            const ang = fallP * 1.18;
            ctx.save(); ctx.translate(d.x, 740); ctx.rotate(ang);
            ctx.fillStyle = d.col; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -d.w / 2, -d.h, d.w, d.h, 10); ctx.fill(); ctx.stroke();
            ctx.save(); ctx.translate(0, -d.h / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(d.lbl, 0, 0); ctx.fillText(d.lbl, 0, 0);
            ctx.restore();
            ctx.restore();
          });

          // Right Side: Miniature Marble "ROME HQ" Tower -> Smashes to Rubble at t = 2.85s!
          const smashT = 2.85, smashed = lt >= smashT;
          ctx.save(); ctx.translate(1690, 740);
          if (!smashed) {
            ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            rRect(ctx, -110, -440, 220, 440, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b'; rRect(ctx, -125, -485, 250, 56, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ROME HQ', 0, -446);
            for (let wy = -380; wy < -60; wy += 75) {
              ctx.fillStyle = '#38bdf8'; ctx.fillRect(-75, wy, 48, 44); ctx.fillRect(27, wy, 48, 44);
            }
          } else {
            const st = lt - smashT;
            // Flying marble bricks & dust cloud!
            for (let b = 0; b < 12; b++) {
              const bx = (hash01(b * 4.7) - 0.3) * 340 * st;
              const by = -220 + (hash01(b * 8.3) - 0.7) * 380 * st + 460 * st * st;
              ctx.save(); ctx.translate(bx, Math.min(-18, by)); ctx.rotate(st * 5 + b);
              ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -28, -18, 56, 36, 4); ctx.fill(); ctx.stroke();
              ctx.restore();
            }
            ctx.fillStyle = 'rgba(214, 211, 209, 0.75)';
            ctx.beginPath(); ctx.arc(0, -60, 115 + Math.sin(st * 12) * 14, 0, Math.PI * 2); ctx.fill();
            drawStamp(ctx, 'CRASH!! TOTAL COLLAPSE!', -320, -490, popEase(clamp(st / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.05);
          }
          ctx.restore();
        },

        // #115: iceberg_chart (Ocean Cross-Section: Sunny 10% Tip Above vs Massive 90% Deep Secrets + Swimming Shark!)
        115(ctx, lt, P = {}) {
          // optional params: above_label, above_items (lines in the top box), below_label (the stamp), below_items (lines under water, one after another)
          // Bright Sunny Sky Above Waterline (y: 0..335)
          const sky = ctx.createLinearGradient(0, 0, 0, 335);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 335);

          // Deep Darkening Ocean Below Waterline (y: 335..1080)
          const sea = ctx.createLinearGradient(0, 335, 0, H);
          sea.addColorStop(0, '#0369a1'); sea.addColorStop(0.45, '#1e3a8a'); sea.addColorStop(1, '#05091a');
          ctx.fillStyle = sea; ctx.fillRect(0, 335, W, H - 335);

          // Pre-baked Cartoon Shark swimming leisurely past the dark bottom of the iceberg!
          const sharkX = ((lt * 210) % (W + 320)) - 160;
          stamp(ctx, 'shark_swim', lt * 12, sharkX, 865, 1.3, false);

          // MASSIVE ICEBERG POLYGON (Small bright tip above water, HUGE jagged mass underwater!)
          // Underwater submerged ice mass
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(640, 335); ctx.lineTo(1280, 335); ctx.lineTo(1460, 560); ctx.lineTo(1320, 815);
          ctx.lineTo(940, 915); ctx.lineTo(540, 775); ctx.lineTo(445, 520); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Cool facet shading on underwater ice
          ctx.fillStyle = 'rgba(14, 116, 144, 0.35)';
          ctx.beginPath(); ctx.moveTo(960, 335); ctx.lineTo(1280, 335); ctx.lineTo(1460, 560); ctx.lineTo(1320, 815); ctx.lineTo(940, 915); ctx.closePath(); ctx.fill();

          // Small Sunny Ice Tip above water!
          ctx.fillStyle = '#f0f9ff';
          ctx.beginPath(); ctx.moveTo(740, 335); ctx.lineTo(860, 145); ctx.lineTo(990, 95); ctx.lineTo(1160, 210); ctx.lineTo(1220, 335); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Animated Sparkling Ocean Waterline Wave
          ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 8;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 40) {
            const wy = 335 + Math.sin(x * 0.015 + lt * 4) * 8;
            if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
          }
          ctx.stroke();

          // Above-Water Label (10% Official History)
          const pTop = popEase(clamp((lt - 0.25) / 0.32, 0, 1));
          ctx.save(); ctx.translate(360, 195); ctx.scale(pTop, pTop);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 6; rRect(ctx, -280, -85, 560, 170, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0369a1'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(P.above_label || 'OFFICIAL HISTORY (10%)', 0, -24, 520);
          ctx.fillStyle = INK; ctx.font = `700 26px ${FONT}`;
          const ab = Array.isArray(P.above_items) && P.above_items.length ? P.above_items.slice(0, 2).map(String) : ['"Glorious Genius Roman Strategy"'];
          ab.forEach((l, i) => ctx.fillText(l, 0, (ab.length > 1 ? 18 : 32) + i * 34, 520));
          ctx.restore();

          // Below-Water Labels (90% Real Office Secrets revealing sequentially!)
          const secrets = Array.isArray(P.below_items) && P.below_items.length ? P.below_items.slice(0, 4).map((x, i) => ['• ' + String(x).replace(/^•\s*/, ''), 0.9 + i * 0.6, 445 + i * 100]) : [
            ['• Paid 300 Gold in Secret Bribes', 0.9, 445],
            ['• Unpaid Interns Built the Aqueduct', 1.5, 545],
            ['• Deleted the Treasury Spreadsheet', 2.1, 645],
            ['• Pure Blind Luck & Pizza Fridays', 2.7, 745]
          ];
          secrets.forEach(([txt, t0, sy]) => {
            const p = popEase(clamp((lt - t0) / 0.28, 0, 1));
            if (p <= 0.01) return;
            ctx.save(); ctx.translate(W / 2, sy); ctx.scale(p, p);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
            rRect(ctx, -370, -34, 740, 68, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(txt, 0, 2);
            ctx.restore();
          });

          drawStamp(ctx, P.below_label || 'THE REAL STORY (90%) 🧊', 1550, 445, popEase(clamp((lt - 1.0) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #116: checklist_clipboard (Wooden Clipboard Ticking 3 Green Checkboxes -> Giant Red FAIL on Weekend Off!)
        116(ctx, lt, P = {}) {
          // optional params: title, items [{text, mark: "check"|"cross"}] (marked one after another; cross = red X + strike-through), stamp_text
          const custom = Array.isArray(P.items) && P.items.length;
          ctx.fillStyle = '#1e2436'; ctx.fillRect(0, 0, W, H);

          // Giant Wooden Clipboard centered
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
          rRect(ctx, 410, 56, 1100, 865, 28); ctx.fill(); ctx.stroke();
          // White checklist paper
          ctx.fillStyle = '#fef9eb'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 455, 118, 1010, 765, 14); ctx.fill(); ctx.stroke();
          // Brass metal clip at top
          ctx.fillStyle = '#eab308'; rRect(ctx, 780, 32, 360, 110, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e2436'; ctx.beginPath(); ctx.arc(W / 2, 72, 22, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#1e3a8a'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(P.title || 'EMPEROR ANNUAL GOALS · 200 AD', W / 2, 208, 960);

          const tasks = custom ? P.items.slice(0, 5).map((it, i, a) => ({ txt: String(it.text || it), t0: 0.45 + i * (2.4 / a.length), pass: it.mark !== 'cross', strike: it.mark === 'cross' })) : [
            { txt: '1. Fix Imperial Cashflow',       t0: 0.45, pass: true },
            { txt: '2. Defeat Gaul Rebellion',       t0: 1.15, pass: true },
            { txt: '3. Exile Senator Cassius',       t0: 1.85, pass: true },
            { txt: '4. Take ONE Peaceful Weekend Off', t0: 2.65, pass: false }
          ];
          const gap = tasks.length > 4 ? 118 : 145;
          tasks.forEach((tk, i) => {
            const ry = 315 + i * gap;
            // Checkbox square
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, 520, ry - 36, 72, 72, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText(tk.txt, 625, ry + 14, 800);
            if (tk.strike && lt >= tk.t0 + 0.15) { const w = Math.min(800, ctx.measureText(tk.txt).width), k = clamp((lt - tk.t0 - 0.15) / 0.3, 0, 1);
              ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(620, ry + 2); ctx.lineTo(620 + (w + 10) * k, ry + 2); ctx.stroke(); }

            const p = popEase(clamp((lt - tk.t0) / 0.28, 0, 1));
            if (p > 0.01) {
              ctx.save(); ctx.translate(556, ry); ctx.scale(p, p);
              if (tk.pass) {
                ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-4, 22); ctx.lineTo(28, -24); ctx.stroke();
              } else {
                ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 14; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); ctx.stroke();
              }
              ctx.restore();
            }
          });

          // Emperor peeking nervously on left side
          if (custom) {
            drawChar(ctx, { x: 220, y: 845, scale: 2.15, dir: 1, role: 'king', cape: true, face: 'proud', phase: lt });
            if (P.stamp_text && lt >= 3.1) drawStamp(ctx, String(P.stamp_text), W / 2 + 120, 790, popEase(clamp((lt - 3.1) / 0.26, 0, 1)), '#15803d', '#fef08a', -0.06);
            return;
          }
          drawChar(ctx, { x: 220, y: 845, scale: 2.15, dir: 1, role: 'king', cape: true, face: lt >= 2.65 ? 'deadInside' : 'proud', sweat: lt >= 2.65, phase: lt });

          if (lt >= 2.75) {
            drawStamp(ctx, 'FAIL! (NEW PERSIAN INVASION!) ❌', W / 2 + 120, 760, popEase(clamp((lt - 2.75) / 0.26, 0, 1)), '#dc2626', '#fef08a', -0.06);
          }
        },

        // #117: wanted_poster_wall (100% BUG-FREE drawChar Clipped Portrait + CAPTURED! -> ESCAPED!! + Sneaking Cassius!)
        117(ctx, lt) {
          // Aged Roman Red Brick Wall
          ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)'; ctx.lineWidth = 4;
          for (let y = 0; y < H; y += 64) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            for (let x = (y % 128 === 0 ? 0 : 64); x < W; x += 128) {
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
            }
          }

          // Pinned Parchment WANTED Poster centered cleanly!
          ctx.save(); ctx.translate(W / 2, 475); ctx.rotate(-0.02);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
          rRect(ctx, -370, -405, 740, 810, 14); ctx.fill(); ctx.stroke();

          // 4 Iron Nail Heads in corners
          [[-335, -370], [335, -370], [-335, 370], [335, 370]].forEach(([nx, ny]) => {
            ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(nx, ny, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });

          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('WANTED', 0, -295);

          // Portrait Frame with Clipped Smug Cassius drawn via drawChar!
          ctx.fillStyle = '#e7d5b0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -230, -245, 460, 355, 10); ctx.fill(); ctx.stroke();
          ctx.save();
          rRect(ctx, -230, -245, 460, 355, 10); ctx.clip();
          drawChar(ctx, { x: 0, y: 175, scale: 2.85, dir: 1, role: 'senator', face: 'smug', phase: lt });
          ctx.restore();

          ctx.fillStyle = INK; ctx.font = `900 44px ${FONT}`; ctx.fillText('SENATOR CASSIUS', 0, 175);
          ctx.fillStyle = '#991b1b'; ctx.font = `800 26px ${FONT}`; ctx.fillText('CRIMES: EMBEZZLEMENT & BAD JOKES', 0, 224);
          ctx.fillStyle = '#b45309'; ctx.font = `900 54px ${FONT}`; ctx.fillText('REWARD: 500 GOLD', 0, 305);

          // Stamp 1 at 1.1s: CAPTURED! (Green)
          if (lt >= 1.1) {
            drawStamp(ctx, 'CAPTURED! ✓', -55, -75, popEase(clamp((lt - 1.1) / 0.25, 0, 1)), '#15803d', '#fef08a', -0.14);
          }
          // Stamp 2 at 2.45s: ESCAPED!! (Red Slammed Over It!)
          if (lt >= 2.45) {
            drawStamp(ctx, 'ESCAPED!! 🚨', 75, 50, popEase(clamp((lt - 2.45) / 0.25, 0, 1)), '#dc2626', '#fef08a', 0.14);
          }
          ctx.restore();

          // Visual Comedy Gag: Real Cassius tiptoeing right past the bottom of his own poster at 2.5s!
          if (lt >= 2.4) {
            const cx = lerp(-90, W + 120, smooth(2.4, 4.45, lt));
            drawChar(ctx, { x: cx, y: 925, scale: 1.75, dir: 1, role: 'senator', face: 'troll', phase: lt * 3, pose: 'hop' });
          }
        },

        // #118: map_timelapse_grow (Empire Map Expands 200->275 AD to PEAK 100%, Then Snaps Into Civil War 295 AD!)
        118(ctx, lt) {
          const collapse = lt >= 2.85;
          const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, 1180);
          bg.addColorStop(0, '#c2ad83'); bg.addColorStop(1, '#7a6746');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          const VN = [460, 305], VRNW = [725, 385], VRN = [945, 345], VRNE = [1110, 425];
          const VRSE = [1085, 590], VRS = [895, 675], VRSW = [705, 610], VRW = [630, 495], VSW = [545, 795];
          const regs = [
            { pts: [[400, 82], [1415, 66], [1455, 290], VRNE, VRN, VRNW, VN], col: lt > 1.45 && !collapse ? '#b83333' : '#264878', lbl: 'GERMANIA', cx: 945, cy: 205 },
            { pts: [[118, 305], VN, VRNW, VRW, VRSW, VSW, [152, 742]], col: lt > 0.75 && !collapse ? '#b83333' : '#5e3ea6', lbl: 'GAUL', cx: 385, cy: 515 },
            { pts: [VSW, VRSW, VRS, VRSE, [1355, 650], [1465, 868], [765, 912]], col: lt > 2.05 && !collapse ? '#b83333' : '#cf6c0e', lbl: 'EGYPT', cx: 1065, cy: 755 },
            { pts: [VRNW, VRN, VRNE, VRSE, VRS, VRSW, VRW], col: '#b83333', lbl: 'ROME (CORE)', cx: 885, cy: 495 }
          ];

          regs.forEach(r => {
            ctx.beginPath();
            r.pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
            ctx.closePath(); ctx.fillStyle = r.col; ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
            ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = INK;
            ctx.strokeText(r.lbl, r.cx, r.cy); ctx.fillStyle = '#ffffff'; ctx.fillText(r.lbl, r.cx, r.cy);
          });

          // Fracture Lightning Cracks across borders during 295 AD Collapse!
          if (collapse) {
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
            ctx.beginPath(); ctx.moveTo(460, 305); ctx.lineTo(725, 385); ctx.lineTo(1110, 425); ctx.moveTo(705, 610); ctx.lineTo(1085, 590); ctx.stroke();
          }

          // Top-Left Year Odometer & Territory % HUD!
          const yr = Math.round(lerp(200, 295, clamp(lt / 3.9, 0, 1)));
          const sizePct = collapse ? 25 : (lt > 2.05 ? 100 : lt > 1.45 ? 75 : lt > 0.75 ? 50 : 25);
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = collapse ? '#ef4444' : '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 56, 48, 410, 128, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(`YEAR ${yr} AD`, 88, 102);
          ctx.fillStyle = collapse ? '#f87171' : '#4ade80'; ctx.font = `800 28px ${FONT}`; ctx.fillText(`EMPIRE SIZE: ${sizePct}%`, 88, 152);

          if (collapse) {
            drawStamp(ctx, 'OVEREXTENDED! CIVIL WAR! 💥', W / 2, 220, popEase(clamp((lt - 2.85) / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.04);
          } else if (lt > 2.05) {
            drawStamp(ctx, 'PEAK EMPIRE GLORY! ★ 100%', W / 2, 145, popEase(clamp((lt - 2.05) / 0.25, 0, 1)), '#15803d', '#fef08a', -0.03);
          }
        },

        // #119: flashback_ripple (Opening of Comedy & Finale Pack! Wavy Sepia Flashback Rings + 2026 Office Trick!)
        119(ctx, lt) {
          // Warm Vintage Sepia Flashback Palette
          ctx.fillStyle = '#3b2f24'; ctx.fillRect(0, 0, W, H);

          const sway = Math.sin(lt * 6.5) * 18;
          ctx.save(); ctx.translate(sway * 0.5, Math.cos(lt * 5) * 6);
          ctx.fillStyle = '#5c4b37'; ctx.strokeStyle = '#d6c5a9'; ctx.lineWidth = 8;
          rRect(ctx, 160, 110, W - 320, 745, 24); ctx.fill(); ctx.stroke();

          // Vintage 2026 Office Monitor / Whiteboard showing the sneaky trick!
          ctx.fillStyle = '#e7dac2'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 590, 185, 840, 395, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4a3728'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('2026 CORPORATE HANDBOOK:', 1010, 285);
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 50px ${FONT}`;
          ctx.fillText('"BLAME IT ON Q3 AUDIT!"', 1010, 395);
          ctx.fillStyle = '#5c4b37'; ctx.font = `700 28px ${FONT}`;
          ctx.fillText('(Works 100% of the time in Rome too)', 1010, 480);

          // 2026 Office-Worker Self smugly pointing at whiteboard!
          drawChar(ctx, { x: 410, y: 825, scale: 2.35, dir: 1, role: 'officeWorker', face: 'smug', phase: lt, pose: 'point' });
          ctx.restore();

          // Expanding Wavy Sepia Dream-Ripple Rings across screen!
          for (let i = 0; i < 6; i++) {
            const r = ((lt * 260 + i * 195) % 1180) + 110;
            const alpha = clamp(0.55 * (1 - r / 1290), 0, 0.55);
            ctx.strokeStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`; ctx.lineWidth = 10;
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.14) {
              const wr = r + Math.sin(a * 10 + lt * 8) * 16;
              const px = W / 2 + Math.cos(a) * wr, py = H / 2 + Math.sin(a) * wr * 0.6;
              if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.stroke();
          }

          drawStamp(ctx, 'FLASHBACK · YEAR 2026 AD 🌀', W / 2, 130, popEase(clamp(lt / 0.35, 0, 1)), '#78350f', '#fef3c7', -0.04);
        },

        // #120: record_scratch_freeze (Chaos Ambush -> Sudden Freeze-Frame + Spinning Vinyl + Spotlight "Yep, that's me!")
        120(ctx, lt) {
          const freezeT = 0.85, frozen = lt >= freezeT;

          // Dramatic Red Battlefield Sky & Ground
          const sky = ctx.createLinearGradient(0, 0, 0, 710);
          sky.addColorStop(0, '#450a0a'); sky.addColorStop(1, '#991b1b');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 710);
          ctx.fillStyle = '#57534e'; ctx.fillRect(0, 710, W, 370);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 710); ctx.lineTo(W, 710); ctx.stroke();

          // Pre-baked Fierce Rebels rushing in from BOTH sides -> INSTANT FREEZE at 0.85s!
          const cp = frozen ? 1 : smooth(0, freezeT, lt);
          const animF = frozen ? 4 : lt * 16;
          [0, 1, 2].forEach(i => {
            if (globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_DRAW_SOLDIER) {   // Napoleonic episode: Russian musketeers instead of the horned rebels
              globalThis.EMPIRE_DRAW_SOLDIER(ctx, { x: lerp(120, 440, cp) + i * 115, y: 880 + (i % 2) * 45, scale: 1.6, dir: 1, role: 'russian', face: 'rage', phase: animF / 8 + i, pose: frozen ? 'idle' : 'run' });
              globalThis.EMPIRE_DRAW_SOLDIER(ctx, { x: lerp(1800, 1480, cp) - i * 115, y: 880 + (i % 2) * 45, scale: 1.6, dir: -1, role: 'russian', face: 'rage', phase: animF / 8 + i + 0.5, pose: frozen ? 'idle' : 'run' });
            } else {
            stamp(ctx, 'rebel_surround', animF + i * 2, lerp(120, 440, cp) + i * 115, 810 + (i % 2) * 45, 1.55, false);
            stamp(ctx, 'rebel_surround', animF + i * 2 + 1, lerp(1800, 1480, cp) - i * 115, 810 + (i % 2) * 45, 1.55, true);
            }
          });

          // Awkward Sweating Emperor completely surrounded dead center!
          drawChar(ctx, { x: W / 2, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'awkward', sweat: true, phase: frozen ? 0 : lt * 2 });

          // 0.85s: FREEZE FRAME! Dim vignette + Red Spotlight Circle + Spinning Vinyl Record + "Yep, that's me!"
          if (frozen) {
            const ft = lt - freezeT;
            ctx.save();
            ctx.fillStyle = 'rgba(10, 12, 20, 0.7)';
            ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 545, 195, 0, Math.PI * 2, true); ctx.fill();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(W / 2, 545, 195, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();

            // Spinning Vinyl Record top-left with needle!
            ctx.save(); ctx.translate(230, 215); ctx.rotate(-ft * 12);
            ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(0, 0, 114, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            drawBubble(ctx, W / 2 + 410, 345, "Yep, that's me!", popEase(clamp(ft / 0.28, 0, 1)), 'left', 400);
            drawBubble(ctx, W / 2 + 445, 455, "You're probably wondering how I got here...", popEase(clamp((ft - 0.85) / 0.3, 0, 1)), 'left', 560);
            drawStamp(ctx, '*RECORD SCRATCH* 💿', W / 2, 165, popEase(clamp(ft / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.06);
          }
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Explainer graphics (Tập 12)',
  scenes: [
    { id: 'pie_chart_budget', name_vi: 'Biểu Đồ Tròn Ngân Sách', dur: 4.5,
      doc: '48% of Rome’s budget mysteriously vanishes into Cassius "Admin Fees"—EMBEZZLEMENT!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[111](ctx, t); } },
    { id: 'wanted_poster_wall', name_vi: 'Lệnh Truy Nã Dán Tường', dur: 4.5,
      doc: 'WANTED 500 GOLD: Senator Cassius—CAPTURED! Wait... ESCAPED!! (Check the bottom!)',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[117](ctx, t); } },
    { id: 'map_timelapse_grow', name_vi: 'Bản Đồ Phình To & Suy Tàn', dur: 4.5,
      doc: 'Rome swells to 100% peak glory by 275 AD—then snaps straight back into civil war!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[118](ctx, t); } },
    { id: 'flashback_ripple', name_vi: 'Hồi Tưởng Gợn Sóng', dur: 4.5,
      doc: 'Wavy sepia flashback to that one sneaky spreadsheet trick you learned back in 2026!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[119](ctx, t); } },
    { id: 'record_scratch_freeze', name_vi: 'Đứng Hình Record Scratch', dur: 4.5,
      doc: '*Record scratch* Yep, that’s me—probably wondering how I got surrounded by rebels.',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[120](ctx, t); } },
    { id: 'timeline_scroll', name_vi: 'Thanh Thời Gian Ngang', dur: 4.5,
      doc: 'From 200 AD bankruptcy to 250 AD Golden Age in one crisp OverSimplified timeline!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[112](ctx, t); } },
    { id: 'pros_cons_scale', name_vi: 'Cán Cân Lợi & Hại', dur: 4.5,
      doc: 'Your pros look great—until a 100-ton ZERO CASH anvil slams straight onto the CONS side!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[113](ctx, t); } },
    { id: 'domino_chain_effect', name_vi: 'Hiệu Ứng Domino Sụp Đổ', dur: 4.5,
      doc: 'One tiny +5% tax domino triggers a chain reaction smashing the entire Rome HQ tower! Optional params: chain (3-5 labels; a row of dominoes on a snowy road, the first with a horse, the last a red army block, no tower), phase "setup" (standing, slow push-in, first one wobbles) | "chain" (they fall one by one, each label pops up with a shake, stamp_text when the last falls), title (strip at the top).',
      params: {}, render: (ctx, t, p) => { ready(); RENDERERS[114](ctx, t, p || {}); } },
    { id: 'iceberg_chart', name_vi: 'Biểu Đồ Tảng Băng Trôi', dur: 4.5,
      doc: 'Above water: Official Glory (10%). Below water: Pure Office Chaos & Bribes (90%)! Optional params: above_label, above_items (1-2 lines), below_label (the stamp), below_items (up to 4 lines, shown one after another).',
      params: {}, render: (ctx, t, p) => { ready(); RENDERERS[115](ctx, t, p || {}); } },
    { id: 'checklist_clipboard', name_vi: 'Bảng Checklist Mục Tiêu', dur: 4.5,
      doc: 'Three green checkmarks—then a giant red FAIL on finally taking a peaceful weekend off! Optional params: title, items [{text, mark:"check"|"cross"}] (ticked one by one; cross = red X and the line struck through), stamp_text.',
      params: {}, render: (ctx, t, p) => { ready(); RENDERERS[116](ctx, t, p || {}); } }
  ],
};
