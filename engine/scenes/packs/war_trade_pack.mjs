// engine/scenes/packs/war_trade_pack.mjs
// Empire Studio — from Gemini's "Tập 5 (Cảnh #41–#50)" page: real redraws of hidden template scenes (#43, #44, #46, #49, #50).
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

      function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 500) {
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

        if (face === 'money') {
          ctx.font = `900 ${Math.round(R * 0.56)}px ${FONT}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, R * 0.09); ctx.strokeStyle = INK; ctx.fillStyle = '#22c55e';
          ctx.strokeText('$', exL, ey); ctx.fillText('$', exL, ey);
          ctx.strokeText('$', exR, ey); ctx.fillText('$', exR, ey);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.05, R * 0.34, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'angry' || face === 'rage') {
          ctx.lineWidth = Math.max(3, R * 0.12);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.18, ey - R * 0.24); ctx.lineTo(exL + R * 0.14, ey - R * 0.06);
          ctx.moveTo(exR + R * 0.18, ey - R * 0.24); ctx.lineTo(exR - R * 0.14, ey - R * 0.06);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = face === 'rage' ? '#7f1d1d' : '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          rRect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, face === 'rage' ? R * 0.34 : R * 0.2, R * 0.1);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
        } else if (face === 'terrified' || face === 'panic') {
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.6, R * 0.085);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.ellipse(0, my + R * 0.13, R * 0.24, R * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (face === 'smug' || face === 'troll') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.17, ey - R * 0.16); ctx.quadraticCurveTo(exL, ey - R * 0.28, exL + R * 0.16, ey - R * 0.14);
          ctx.moveTo(exR - R * 0.16, ey - R * 0.14); ctx.quadraticCurveTo(exR, ey - R * 0.28, exR + R * 0.17, ey - R * 0.16);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.052, 0, Math.PI * 2); ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.052, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-R * 0.4, my - R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.4, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.3, my + R * 0.33, 0, my + R * 0.31); ctx.quadraticCurveTo(-R * 0.3, my + R * 0.33, -R * 0.4, my - R * 0.05);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13);
            ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13);
            ctx.stroke();
          });
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.22, my + R * 0.08); ctx.stroke();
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

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'roman', face = 'angry', dir = 1, sweat = false }) {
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
          ctx.fillStyle = '#eab308';
          rRect(ctx, -R * 1.02, -R * 0.33, R * 2.04, R * 0.18, 4); ctx.fill(); ctx.stroke();
        } else if (role === 'rebel') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath();
          ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.32, -R * 1.22, -R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.32, -R * 1.22, R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'pajama') {
          // FIXED #41: Proper striped nightcap sitting ON TOP of head and draping backward (never blocking face!)
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath();
          ctx.moveTo(-R * 0.88, -R * 0.48);
          ctx.quadraticCurveTo(0, -R * 1.55, -dir * R * 1.58, -R * 0.75);
          ctx.quadraticCurveTo(-dir * R * 0.95, -R * 0.66, R * 0.88, -R * 0.48);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // White pom-pom behind head
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-dir * R * 1.58, -R * 0.75, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // White nightcap cuff neatly above forehead
          ctx.fillStyle = '#eff6ff';
          rRect(ctx, -R * 0.94, -R * 0.62, R * 1.88, R * 0.24, R * 0.1); ctx.fill(); ctx.stroke();
        } else if (role === 'merchant') {
          // Silk Road turban with gold jewel
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.62, R * 1.15, R * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(dir * R * 0.2, -R * 0.68, R * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'roman', face = 'angry', sweat = false,
          weapon = 'none', shield = false, cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        if (pose === 'spin') {
          ctx.translate(0, -68); ctx.rotate(phase * Math.PI * 2); ctx.translate(0, 68);
        }

        const torsoW = role === 'rebel' ? 27 : 24;
        const torsoH = 46, legLen = 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'march' || pose === 'hop' || pose === 'flee') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'march' ? 6 : 14);
          lean = (pose === 'flee' ? 0.22 : 0.08) * dir;
          legA = Math.sin(cyc) * (pose === 'flee' ? 0.85 : 0.55);
          legB = -legA;
          armAng = pose === 'flee' ? -2.2 + Math.sin(cyc * 2) * 0.45 : -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'slash') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.14 + Math.sin(cyc) * 0.16) * dir;
          legA = 0.46; legB = -0.42;
          armAng = -1.35 + (Math.sin(cyc) + 1) * 1.15;
        } else if (pose === 'bow') {
          bob = Math.sin(cyc) * -2;
          lean = -0.06 * dir;
          armAng = -0.72;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.22; legB = -Math.sin(cyc) * 0.22;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        if (pose !== 'spin') {
          ctx.fillStyle = 'rgba(15, 10, 14, 0.22)';
          ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        }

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
        else if (role === 'rebel') { col = '#6b46c1'; shade = '#4c1d95'; }
        else if (role === 'pajama') { col = '#dbeafe'; shade = '#93c5fd'; }
        else if (role === 'merchant') { col = '#d97706'; shade = '#92400e'; }
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }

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
          ctx.fillStyle = '#eab308'; ctx.fillRect(-torsoW * 0.8, -torsoH * 0.34, torsoW * 1.6, 7); ctx.strokeRect(-torsoW * 0.8, -torsoH * 0.34, torsoW * 1.6, 7);
        } else if (role === 'rebel') {
          ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88); ctx.lineTo(torsoW * 0.62, -torsoH * 0.22); ctx.stroke();
        } else if (role === 'pajama') {
          ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3.2;
          [-12, -4, 4, 12].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx, -torsoH * 0.88); ctx.lineTo(sx, -4); ctx.stroke(); });
        } else if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'torch') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.4 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(-dir * 12, 0); ctx.lineTo(dir * 38, 0); ctx.stroke();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(dir * 42, 0, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(dir * 42, 0, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (weapon === 'pillow') {
          ctx.save(); ctx.translate(hx + dir * 2, hy + 2);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          rRect(ctx, -20, -14, 40, 26, 10); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.08 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 32, 0); ctx.lineTo(dir * 58, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 52, -6); ctx.lineTo(dir * 72, 0); ctx.lineTo(dir * 52, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'sword') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'slash' ? (armAng + 0.5) * dir : -0.6 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, 0, -4.5, dir * 48, 9, 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308'; rRect(ctx, -3, -11, 7, 22, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'axe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'slash' ? (armAng + 0.5) * dir : -0.55 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 40, 0); ctx.stroke();
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(dir * 26, -3); ctx.quadraticCurveTo(dir * 46, -22, dir * 50, 0); ctx.quadraticCurveTo(dir * 46, 22, dir * 26, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'bow') {
          const pull = Math.max(0, Math.sin(cyc)) * 12;
          ctx.save(); ctx.translate(hx + dir * 10, hy - 8); ctx.rotate(-0.55 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 26, -Math.PI * 0.48, Math.PI * 0.48, dir < 0); ctx.stroke();
          ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-dir * pull, 0); ctx.lineTo(0, 26); ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-dir * pull, 0); ctx.lineTo(dir * (34 - pull * 0.5), 0); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'bucket') {
          ctx.save(); ctx.translate(hx + dir * 10, hy + 8); ctx.rotate(0.65 * dir);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          rRect(ctx, -16, -14, 32, 30, 5); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = role === 'roman' ? '#dc2626' : '#4a3a2c';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.ellipse(0, 0, 16, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'roman') {
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 5 (3 SHEETS × 10 FRAMES = 30 FRAMES)
      // =========================================================================
      const SP_F = 10, SP_W = 240, SP_H = 210;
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
        // Sheet 1: Roman Archer Volley (10 frames)
        bakeSprite('archer_volley', '1. Roman Archer Firing Skyward Volley (10 frames)', (g, p) =>
          drawChar(g, { role: 'roman', weapon: 'bow', shield: false, face: 'angry', dir: 1, phase: p, pose: 'bow' })
        );

        // Sheet 2: Panicked Rebel Fleeing Stampede (10 frames)
        bakeSprite('rebel_flee', '2. Panicked Gaul Rebel Fleeing Stampede (10 frames)', (g, p) =>
          drawChar(g, { role: 'rebel', weapon: 'none', shield: false, face: 'terrified', sweat: true, dir: 1, phase: p, pose: 'flee' })
        );

        // Sheet 3: Silk Road Merchant Camel Stroll (10 frames)
        bakeSprite('camel_walk', '3. Silk Road Loaded Caravan Camel (10 frames)', (g, p) => {
          const cyc = p * Math.PI * 2;
          const bob = Math.sin(cyc * 2) * 3.5;
          g.save(); g.translate(0, bob);
          g.fillStyle = 'rgba(15, 10, 14, 0.22)';
          g.beginPath(); g.ellipse(0, -bob, 62, 8, 0, 0, Math.PI * 2); g.fill();

          // Camel legs
          const s1 = Math.sin(cyc) * 16, s2 = -s1;
          g.strokeStyle = '#92400e'; g.lineWidth = 9; g.lineCap = 'round';
          g.beginPath();
          g.moveTo(-36, -54); g.lineTo(-36 + s1, -4);
          g.moveTo(-18, -54); g.lineTo(-18 + s2, -4);
          g.moveTo(22, -54);  g.lineTo(22 + s2, -4);
          g.moveTo(38, -54);  g.lineTo(38 + s1, -4);
          g.stroke();

          // Body + Hump
          g.fillStyle = '#d99b43'; g.strokeStyle = INK; g.lineWidth = 4.5;
          rRect(g, -54, -96, 102, 48, 22); g.fill(); g.stroke();
          g.beginPath(); g.arc(-6, -94, 30, Math.PI, 0); g.closePath(); g.fill(); g.stroke();

          // Long curved neck & smiling camel head
          g.fillStyle = '#d99b43';
          g.beginPath(); g.moveTo(34, -84); g.quadraticCurveTo(56, -78, 66, -126); g.lineTo(82, -122); g.quadraticCurveTo(72, -66, 46, -56); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.ellipse(82, -124, 18, 12, 0.15, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = INK; g.beginPath(); g.arc(82, -127, 3.2, 0, Math.PI * 2); g.fill();

          // Colorful Silk Road saddle carpet + overflowing gold bags
          g.fillStyle = '#dc2626'; rRect(g, -34, -108, 56, 36, 8); g.fill(); g.stroke();
          g.fillStyle = '#facc15'; g.fillRect(-30, -86, 48, 8);
          g.fillStyle = '#f59e0b'; rRect(g, -28, -128, 44, 24, 8); g.fill(); g.stroke();
          g.fillStyle = '#fef08a'; g.font = `900 16px ${FONT}`; g.textAlign = 'center'; g.fillText('SILK', -6, -110);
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
      // 4. TEN DETAILED SCENE RENDERERS (#41 TO #50)
      // =========================================================================
      const SCENES = [
        {
          num: 41, id: 'night_raid_camp', title: 'Tập Kích Trại Đêm', tag: 'war', dur: 4.5, col: '#1e1b4b',
          en: 'Midnight raid! Enemy soldiers scramble out of burning tents in striped pajamas!',
          vi: 'Tập kích nửa đêm! Quân địch mặc đồ ngủ ôm gối cuống cuồng tháo chạy khỏi những chiếc lều đang cháy!'
        },
        {
          num: 42, id: 'bridge_chokepoint', title: 'Tử Thủ Cầu Đá', tag: 'war', dur: 4.5, col: '#b91c1c',
          en: 'Three hundred Romans lock shields on the narrow stone bridge, stopping thousands cold!',
          vi: 'Ba trăm quân La Mã ghép khiên kín mặt cầu đá hẹp, chặn đứng hàng nghìn quân phản loạn!'
        },
        {
          num: 43, id: 'war_elephants_chariots', title: 'Voi Chiến & Chiến Xa', tag: 'war', dur: 4.5, col: '#7c2d12',
          en: 'Armored war elephants plow straight through the enemy ranks—tossing rebels sky-high!',
          vi: 'Đàn voi chiến bọc giáp lao thẳng vào đội hình địch—hất văng quân phản loạn bay lên trời!'
        },
        {
          num: 44, id: 'archer_rain_hill', title: 'Mưa Tên Rợp Trời', tag: 'war', dur: 4.5, col: '#b45309',
          en: 'Two thousand archers on the sunlit ridge fire a volley so dense it blots out the sun!',
          vi: 'Hai nghìn cung thủ trên đồi đồng loạt giương cung bắn mưa tên dày đặc che kín cả mặt trời!'
        },
        {
          num: 45, id: 'duel_champion', title: 'Solo Tướng Đấu Tướng', tag: 'war', dur: 4.5, col: '#dc2626',
          en: 'Two champions clash 1v1 in the arena dust with live arcade health bars and combos!',
          vi: 'Hai đại tướng lao vào solo 1v1 giữa bụi chiến trường với thanh máu arcade nảy lửa!'
        },
        {
          num: 46, id: 'retreat_stampede', title: 'Vỡ Trận Tháo Chạy', tag: 'war', dur: 4.5, col: '#7e22ce',
          en: 'Their flank snaps—enemy troops drop shields and sprint for the hills in pure panic!',
          vi: 'Cánh quân địch vỡ trận—binh lính vứt sạch khiên mũ, vắt chân lên cổ bỏ chạy tán loạn!'
        },
        {
          num: 47, id: 'war_room_sandtable', title: 'Sa Bàn Chiến Thuật', tag: 'war', dur: 4.5, col: '#92400e',
          en: 'Your giant royal hand slides wooden legions around the sandtable to encircle Gaul!',
          vi: 'Bàn tay hoàng đế khổng lồ đẩy từng khối quân gỗ trên sa bàn bao vây gọn quân phản loạn Gaul!'
        },
        {
          num: 48, id: 'post_battle_field', title: 'Chiến Trường Sau Trận', tag: 'war', dur: 4.5, col: '#15803d',
          en: 'Crimson SPQR banners rise over the smoking field alongside captured golden war chests!',
          vi: 'Lá cờ SPQR đỏ thắm cắm xuống chiến trường đang bốc khói bên cạnh rương chiến lợi phẩm đầy vàng!'
        },
        {
          num: 49, id: 'silk_road_caravan', title: 'Đoàn Lạc Đà Tơ Lụa', tag: 'eco', dur: 4.5, col: '#d97706',
          en: 'Silk Road caravans cross your desert tollgate while the tax clerk rings +15 GOLD!',
          vi: 'Đoàn lạc đà con đường Tơ Lụa đi qua trạm thu phí sa mạc, quan thuế cứ đều tay bấm +15 VÀNG!'
        },
        {
          num: 50, id: 'mint_coin_factory', title: 'Xưởng Đúc Tiền Vàng', tag: 'eco', dur: 4.5, col: '#ca8a04',
          en: 'Secret Roman stimulus: you dump cheap copper into the gold vat to mint triple coins!',
          vi: 'Gói kích cầu kiểu La Mã: vua lén đổ đồng giá rẻ vào vạc vàng để đúc gấp ba lượng tiền!'
        }
      ];

      const RENDERERS = {
        // #41: night_raid_camp (FIXED clean nightcap on top of head + striped pajamas + pillow feathers + multi-layer fires)
        41(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#060a17'); sky.addColorStop(1, '#1e1b4b');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650);
          ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 650, W, 430);

          // Twinkling stars & crescent moon
          ctx.fillStyle = '#fef9c3';
          for (let i = 0; i < 42; i++) {
            ctx.beginPath(); ctx.arc(hash01(i * 4.3) * W, hash01(i * 7.1) * 440, 2.4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.beginPath(); ctx.arc(1660, 165, 58, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0c122b'; ctx.beginPath(); ctx.arc(1686, 152, 52, 0, Math.PI * 2); ctx.fill();

          // Wooden palisade camp fence behind tents
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          for (let x = 0; x < W; x += 56) {
            ctx.beginPath(); ctx.moveTo(x, 655); ctx.lineTo(x + 28, 565); ctx.lineTo(x + 56, 655); ctx.closePath(); ctx.fill(); ctx.stroke();
          }

          // 3 Burning Enemy Tents with multi-layer undulating flames & rising smoke
          [540, 990, 1440].forEach((tx, idx) => {
            ctx.fillStyle = '#581c87'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(tx - 165, 675); ctx.lineTo(tx, 430); ctx.lineTo(tx + 165, 675); ctx.closePath(); ctx.fill(); ctx.stroke();

            const fl = Math.sin(lt * 18 + idx * 2) * 14;
            ctx.fillStyle = 'rgba(24, 24, 27, 0.48)';
            ctx.beginPath(); ctx.arc(tx + fl * 0.4, 340 - ((lt * 48 + idx * 40) % 150), 58, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.moveTo(tx - 60, 565); ctx.quadraticCurveTo(tx - 26, 415 + fl, tx, 380 - fl); ctx.quadraticCurveTo(tx + 34, 425 - fl, tx + 60, 565); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.moveTo(tx - 38, 565); ctx.quadraticCurveTo(tx - 12, 465 - fl, tx, 432 + fl); ctx.quadraticCurveTo(tx + 20, 475 + fl, tx + 38, 565); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(tx, 535, 22, 0, Math.PI * 2); ctx.fill();
          });

          // Charging Roman night raiders carrying torches
          [240, 400, 560].forEach((rx, i) => {
            drawChar(ctx, { x: rx + lt * 58, y: 830 + (i % 2) * 34, scale: 1.9, dir: 1, role: 'roman', weapon: 'torch', shield: true, face: 'rage', phase: lt * 2.4 + i * 0.3, pose: 'hop' });
          });

          // Panicked enemies in striped pajamas & clean nightcaps clutching pillows!
          [920, 1160, 1400, 1620].forEach((ex, i) => {
            const px = ex + lt * 72;
            drawChar(ctx, { x: px, y: 825 + (i % 2) * 38, scale: 1.9, dir: 1, role: 'pajama', weapon: 'pillow', face: 'terrified', sweat: true, phase: lt * 3 + i * 0.4, pose: 'flee' });
            // Floating white pillow feathers
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(px - 45, 675 + Math.sin(lt * 9 + i) * 22, 12, 5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });

          drawStamp(ctx, 'NIGHT RAID! 🔥', W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#ea580c', '#fef08a', -0.05);
        },

        // #42: bridge_chokepoint (300 Spartans-style Roman Shield Wall on Narrow Stone Bridge)
        42(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 520);
          sky.addColorStop(0, '#1e3a5f'); sky.addColorStop(1, '#93c5fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 520);

          // Raging blue river below bridge
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 520, W, 560);
          ctx.strokeStyle = 'rgba(219, 234, 254, 0.55)'; ctx.lineWidth = 5;
          for (let i = 0; i < 20; i++) {
            const wx = ((hash01(i * 6.3) * W - lt * 180) % W + W) % W;
            const wy = 770 + (i % 5) * 44;
            ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 65, wy); ctx.stroke();
          }

          // Massive Arched Stone Bridge spanning entire frame
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(0, 620, W, 130); ctx.strokeRect(-4, 620, W + 8, 130);
          // Stone arches underneath
          for (let ax = 120; ax < W; ax += 420) {
            ctx.fillStyle = '#78716c';
            ctx.fillRect(ax - 45, 750, 90, 330); ctx.strokeRect(ax - 45, 750, 90, 330);
          }

          // Roman Shield Wall Locked Tight on Left Half (with forward-bristling spears!)
          const shove = Math.sin(lt * 10) * 8;
          for (let i = 0; i < 5; i++) {
            drawChar(ctx, { x: 240 + i * 130 + shove * 0.4, y: 690 + (i % 2) * 18, scale: 1.95, dir: 1, role: 'roman', weapon: 'spear', shield: true, face: 'rage', phase: lt * 2 + i * 0.2, pose: 'idle' });
          }

          // Endless Purple Rebel Wave slamming into the shield wall & bouncing off!
          for (let i = 0; i < 6; i++) {
            drawChar(ctx, { x: 1020 + i * 138 + shove, y: 690 + (i % 2) * 18, scale: 1.95, dir: -1, role: 'rebel', weapon: 'axe', shield: true, face: 'rage', phase: lt * 2.5 + i * 0.3, pose: 'slash' });
          }

          // One rebel bouncing backward into the river below!
          const spl = (lt * 0.85) % 1;
          if (spl < 0.72) {
            const u = spl / 0.72;
            drawChar(ctx, { x: lerp(960, 1280, u), y: 640 - Math.sin(u * Math.PI) * 260 + u * 280, scale: 1.4, dir: -1, role: 'rebel', face: 'ko', phase: u * 3, pose: 'spin' });
          } else {
            // Water splash!
            const sp = (spl - 0.72) / 0.28;
            ctx.fillStyle = `rgba(219, 234, 254, ${(1 - sp).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(1280, 880 - sp * 45, 35 + sp * 75, Math.PI, 0); ctx.fill();
          }

          // Clash sparks at bottleneck center x=910
          for (let s = 0; s < 6; s++) {
            const sc = (lt * 3.5 + s * 0.2) % 1;
            if (sc < 0.35) {
              ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(915, 580); ctx.lineTo(915 + Math.cos(s * 1.1) * 55, 580 + Math.sin(s * 1.1) * 55); ctx.stroke();
            }
          }

          drawStamp(ctx, 'HOLD THE BRIDGE! (300 vs 6,000)', W / 2, 165, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.04);
        },

        // #43: war_elephants_chariots (Armored War Elephants plowing through & launching rebels!)
        43(ctx, lt) {
          const rumble = Math.sin(lt * 32) * 7;
          ctx.save(); ctx.translate(0, rumble);

          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#7c2d12'); sky.addColorStop(0.55, '#ea580c'); sky.addColorStop(1, '#fde047');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);
          ctx.fillStyle = '#a17c50'; ctx.fillRect(0, 620, W, 460);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(W, 620); ctx.stroke();

          // Helper: Giant Armored War Elephant with Wooden Howdah Tower
          const drawElephant = (ex, ey, sc, ph) => {
            const step = Math.sin(ph * 10) * 14;
            ctx.save(); ctx.translate(ex, ey + Math.abs(step) * -0.4); ctx.scale(sc, sc);

            // Shadow
            ctx.fillStyle = 'rgba(20, 12, 16, 0.28)';
            ctx.beginPath(); ctx.ellipse(0, 0, 130, 18, 0, 0, Math.PI * 2); ctx.fill();

            // Thick legs
            ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -95 + step * 0.5, -85, 42, 85, 12); ctx.fill(); ctx.stroke();
            rRect(ctx, 42 - step * 0.5, -85, 42, 85, 12); ctx.fill(); ctx.stroke();

            // Massive armored body
            ctx.fillStyle = '#788496';
            rRect(ctx, -125, -215, 235, 150, 56); ctx.fill(); ctx.stroke();
            // Crimson & gold war blanket
            ctx.fillStyle = '#b91c1c'; rRect(ctx, -78, -212, 136, 95, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.fillRect(-74, -142, 128, 16);

            // Wooden Battle Tower (Howdah) on back with Roman archer
            ctx.fillStyle = '#78350f'; rRect(ctx, -64, -295, 112, 86, 10); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: -8, y: -315, R: 22, role: 'roman', face: 'rage', dir: 1 });

            // Head, flapping ear, fierce eye, trunk & giant ivory tusks!
            ctx.fillStyle = '#788496';
            ctx.beginPath(); ctx.arc(105, -172, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Ear
            ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.ellipse(66, -168, 28, 46, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Swinging trunk
            ctx.strokeStyle = '#788496'; ctx.lineWidth = 28; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(155, -155); ctx.quadraticCurveTo(195, -110, 175 + Math.sin(ph * 12) * 18, -68); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
            // Giant ivory tusk
            ctx.fillStyle = '#fef9c3';
            ctx.beginPath(); ctx.moveTo(132, -142); ctx.quadraticCurveTo(215, -118, 248, -168); ctx.quadraticCurveTo(205, -94, 128, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Angry eye
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(124, -186, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(127, -186, 5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          };

          // Two Charging War Elephants stomping left -> right
          const e1X = lerp(220, 980, smooth(0, 4.2, lt));
          const e2X = lerp(-120, 620, smooth(0, 4.2, lt));
          drawElephant(e2X, 745, 0.92, lt + 0.5);
          drawElephant(e1X, 865, 1.25, lt);

          // Rebels getting tossed spinning sky-high by elephant tusks!
          [0, 1, 2].forEach(i => {
            const u = ((lt * 0.9 + i * 0.33) % 1);
            const rx = e1X + 260 + u * 540;
            const ry = 740 - Math.sin(u * Math.PI) * 420;
            drawChar(ctx, { x: rx, y: ry, scale: 1.55, dir: -1, role: 'rebel', face: 'ko', phase: u * 4, pose: 'spin' });
          });

          // Surviving rebels on far right screaming in terror
          drawChar(ctx, { x: 1620, y: 845, scale: 1.9, dir: 1, role: 'rebel', face: 'terrified', sweat: true, phase: lt * 3, pose: 'flee' });
          drawBubble(ctx, 1580, 490, 'THEY HAVE ELEPHANTS?!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 450);

          drawStamp(ctx, 'WAR ELEPHANTS! 🐘', W / 2, 165, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.05);
          ctx.restore();
        },

        // #44: archer_rain_hill (Sunlit Hilltop Archers -> Sky Literally Darkens with 80+ Arrows!)
        44(ctx, lt) {
          const skyDark = smooth(1.2, 2.8, lt);
          const sky = ctx.createLinearGradient(0, 0, 0, 740);
          sky.addColorStop(0, skyDark > 0.5 ? '#1e293b' : '#0284c7');
          sky.addColorStop(1, skyDark > 0.5 ? '#475569' : '#fef08a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          // Sun getting eclipsed by arrow storm!
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1460, 210, 115, 0, Math.PI * 2); ctx.fill();

          // Sloping green Roman archer hillside on left
          ctx.fillStyle = '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 480); ctx.quadraticCurveTo(560, 460, 1120, 880); ctx.lineTo(1120, H); ctx.lineTo(0, H); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // 10 Pre-baked Roman Archers arrayed along hilltop firing in unison!
          for (let i = 0; i < 10; i++) {
            const ax = 120 + (i % 5) * 165 + Math.floor(i / 5) * 80;
            const ay = 560 + Math.floor(i / 5) * 120 + (i % 5) * 42;
            stamp(ctx, 'archer_volley', lt * 12 + (i % 3) * 0.8, ax, ay, 1.32, false);
          }

          // MASSIVE PARABOLIC ARROW SWARM (75 arrows arching across entire sky!)
          for (let a = 0; a < 75; a++) {
            const u = (lt * 0.85 + hash01(a * 5.7)) % 1;
            const x0 = 140 + hash01(a * 3.1) * 680;
            const y0 = 490 + hash01(a * 4.3) * 240;
            const x1 = 1240 + hash01(a * 8.3) * 820;
            const y1 = 860 + hash01(a * 9.1) * 200;
            const ax = lerp(x0, x1, u), ay = lerp(y0, y1, u) - Math.sin(u * Math.PI) * (360 + hash01(a * 2.7) * 180);
            const pu = Math.max(0, u - 0.08);
            const px = lerp(x0, x1, pu), py = lerp(y0, y1, pu) - Math.sin(pu * Math.PI) * (360 + hash01(a * 2.7) * 180);

            ctx.strokeStyle = '#18181b'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ay); ctx.stroke();
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ay); ctx.stroke();
          }

          drawStamp(ctx, 'BLOT OUT THE SUN! 🏹', W / 2 + 120, 210, popEase(clamp((lt - 0.8) / 0.3, 0, 1)), '#b45309', '#fef08a', -0.05);
        },

        // #45: duel_champion (Arcade 1v1 Fighting Game HUD + Marcus vs Clodius + K.O.!)
        45(ctx, lt) {
          const koT = 3.25, isKO = lt >= koT;
          let sx = 0, sy = 0;
          if ((lt >= 1.1 && lt < 1.35) || (lt >= 2.1 && lt < 2.35) || (isKO && lt < koT + 0.45)) {
            sx = Math.sin(lt * 95) * 16; sy = Math.cos(lt * 85) * 16;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Dramatic Arena Sunset Background
          const sky = ctx.createLinearGradient(0, 0, 0, 680);
          sky.addColorStop(0, '#311026'); sky.addColorStop(0.55, '#b91c1c'); sky.addColorStop(1, '#facc15');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 680);
          ctx.fillStyle = '#c2a278'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // Live Arcade Fighting Game Health Bars!
          const hpRome = lt < 1.1 ? 1.0 : lt < 2.2 ? 0.82 : 0.74;
          const hpGaul = lt < 1.1 ? 1.0 : lt < 2.1 ? 0.62 : lt < koT ? 0.25 : 0.0;

          // Left Bar (Marcus)
          ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 110, 56, 720, 64, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#22c55e'; rRect(ctx, 118, 64, 704 * hpRome, 48, 10); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('GENERAL MARCUS (LVL 99)', 136, 98);

          // Right Bar (Clodius)
          ctx.fillStyle = '#18181b'; rRect(ctx, 1090, 56, 720, 64, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; rRect(ctx, 1098 + 704 * (1 - hpGaul), 64, 704 * hpGaul, 48, 10); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.fillText('WARLORD CLODIUS', 1790, 98);

          // Center VS Timer
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(W / 2, 88, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(Math.max(0, 99 - Math.floor(lt * 10))), W / 2, 90);

          // Dueling Champions
          const lunge = isKO ? 85 : Math.sin(lt * 9) * 55;
          drawChar(ctx, { x: 745 + lunge, y: 865, scale: 2.65, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: isKO ? 'proud' : 'rage', phase: lt * 2.5, pose: isKO ? 'cheer' : 'slash' });

          if (!isKO) {
            drawChar(ctx, { x: 1175 - lunge, y: 865, scale: 2.7, dir: -1, role: 'rebel', weapon: 'axe', shield: true, cape: true, face: 'rage', phase: lt * 2.5 + 0.4, pose: 'slash' });
          } else {
            const dt = lt - koT;
            drawChar(ctx, { x: 1180 + dt * 520, y: 800 - dt * 420 + 620 * dt * dt, scale: 2.5, dir: -1, role: 'rebel', face: 'ko', phase: dt * 4, pose: 'spin' });
          }

          // Sparks & Floating Combo / KO Stamp
          if (!isKO && Math.abs(lunge) > 32) {
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 6;
            for (let k = 0; k < 7; k++) {
              const ang = (k / 7) * Math.PI * 2 + lt * 4;
              ctx.beginPath(); ctx.moveTo(W / 2, 650); ctx.lineTo(W / 2 + Math.cos(ang) * 75, 650 + Math.sin(ang) * 75); ctx.stroke();
            }
          }
          if (lt >= 1.1 && !isKO) {
            drawStamp(ctx, lt > 2.1 ? '12 HIT COMBO!!' : '5 HIT COMBO!', 350, 245, 0.85, '#ea580c', '#fef08a', -0.06);
          }
          if (isKO) {
            drawStamp(ctx, 'K.O.!! ROME WINS! 🏆', W / 2, 360, popEase(clamp((lt - koT) / 0.25, 0, 1)) * 1.25, '#dc2626', '#fef08a', -0.05);
          }
          ctx.restore();
        },

        // #46: retreat_stampede (Pre-baked Panicked Rebels Dropping Shields & Sprinting Away!)
        46(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);
          ctx.fillStyle = '#84a955'; ctx.fillRect(0, 620, W, 460);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(W, 620); ctx.stroke();

          // Dropped wooden shields & horned helmets scattered on grass
          [[380, 740], [640, 810], [890, 725], [1220, 835], [1480, 765]].forEach(([dx, dy]) => {
            ctx.fillStyle = '#4a3a2c'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(dx, dy, 34, 14, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });

          // 12 Pre-baked Panicked Rebels Sprinting Left -> Right with Dust Clouds!
          const span = W + 420;
          for (let i = 0; i < 12; i++) {
            const row = i % 3;
            const sx = ((i * 210 + lt * (380 + row * 95)) % span) - 180;
            const sy = 710 + row * 92;
            const sc = 1.05 + row * 0.24;
            // Dust puffs behind feet
            ctx.fillStyle = 'rgba(235, 220, 195, 0.45)';
            ctx.beginPath(); ctx.arc(sx - 55, sy - 8, 22 * sc, 0, Math.PI * 2); ctx.fill();
            stamp(ctx, 'rebel_flee', lt * 16 + i * 1.4, sx, sy, sc, false);
          }

          // Two victorious Romans cheering on left
          drawChar(ctx, { x: 185, y: 840, scale: 1.95, dir: 1, role: 'roman', weapon: 'sword', shield: true, face: 'proud', phase: lt * 2, pose: 'cheer' });
          drawBubble(ctx, 1340, 380, 'RUN FOR THE HILLS!!', popEase(clamp((lt - 0.4) / 0.3, 0, 1)), 'down', 460);
          drawStamp(ctx, 'TOTAL STAMPEDE! 🏃💨', W / 2, 165, popEase(clamp((lt - 0.6) / 0.3, 0, 1)), '#7e22ce', '#fef08a', -0.05);
        },

        // #47: war_room_sandtable (Top-Angled Tactical Sandtable + Giant Royal Hand Sliding Wooden Legions!)
        47(ctx, lt) {
          // Dark war-tent room background
          ctx.fillStyle = '#261b14'; ctx.fillRect(0, 0, W, H);

          // Giant Wooden Tactical Sandtable
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
          rRect(ctx, 150, 105, 1620, 775, 28); ctx.fill(); ctx.stroke();
          // Sand surface
          ctx.fillStyle = '#d9be8c'; rRect(ctx, 200, 155, 1520, 675, 16); ctx.fill(); ctx.stroke();

          // Blue painted river & contour hills on sandtable
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 36; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(960, 165); ctx.bezierCurveTo(890, 420, 1020, 580, 930, 820); ctx.stroke();

          // Purple Enemy Wooden Blocks on Right
          [[1220, 350], [1260, 480], [1220, 610]].forEach(([bx, by]) => {
            ctx.fillStyle = '#6b46c1'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, bx - 68, by - 36, 136, 72, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('GAUL', bx, by + 8);
          });

          // Red Roman Wooden Blocks being pushed forward by Royal Hand!
          const p1 = smooth(0.4, 2.0, lt), p2 = smooth(1.9, 3.5, lt);
          const r1x = lerp(520, 1060, p1), r1y = lerp(310, 290, p1);
          const r2x = lerp(520, 1060, p2), r2y = lerp(650, 660, p2);
          [[r1x, r1y], [640, 480], [r2x, r2y]].forEach(([bx, by]) => {
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, bx - 72, by - 36, 144, 72, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('LEGION', bx, by + 8);
          });

          // Dashed red pincer arrows drawn on sand
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 8; ctx.setLineDash([18, 12]);
          ctx.beginPath(); ctx.moveTo(520, 310); ctx.quadraticCurveTo(960, 190, 1220, 350); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(520, 650); ctx.quadraticCurveTo(960, 770, 1220, 610); ctx.stroke();
          ctx.setLineDash([]);

          // Giant Cartoon Royal Hand holding Wooden Pusher Stick sliding the pieces!
          const hx = lt < 2.0 ? r1x - 135 : r2x - 135;
          const hy = lt < 2.0 ? r1y : r2y;
          ctx.save(); ctx.translate(hx, hy);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(55, 0); ctx.stroke();
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(-260, 0, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7e22ce'; rRect(ctx, -420, -40, 130, 80, 14); ctx.fill(); ctx.stroke();
          ctx.restore();

          if (lt >= 2.8) drawStamp(ctx, 'DOUBLE ENVELOPMENT! 🎯', W / 2, 175, popEase(clamp((lt - 2.8) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #48: post_battle_field (Smoking Sunset Field + Rising SPQR Banner + Overflowing Loot Chests!)
        48(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#1e1b4b'); sky.addColorStop(0.5, '#c2410c'); sky.addColorStop(1, '#fde047');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650);
          ctx.fillStyle = '#5c4b37'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Rising smoke plumes across distant field
          for (let i = 0; i < 7; i++) {
            ctx.fillStyle = 'rgba(30, 27, 36, 0.35)';
            ctx.beginPath(); ctx.arc(240 + i * 260, 560 - ((lt * 35 + i * 50) % 240), 75, 0, Math.PI * 2); ctx.fill();
          }

          // Heroic SPQR Victory Flag being planted into center mound!
          const plantY = lerp(520, 665, smooth(0.15, 0.85, lt));
          ctx.save(); ctx.translate(W / 2, plantY);
          ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(0, -340); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-26, -345); ctx.lineTo(0, -372); ctx.lineTo(26, -345); ctx.closePath(); ctx.fill(); ctx.stroke();
          const w1 = Math.sin(lt * 7) * 14;
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, -325); ctx.quadraticCurveTo(135, -345 + w1, 270, -320 - w1); ctx.lineTo(255, -185 - w1); ctx.quadraticCurveTo(130, -205 + w1, 0, -185); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR', 130, -238 + w1 * 0.4);
          ctx.restore();

          // Two Overflowing Captured Gold War Chests
          [560, 1360].forEach(cx => {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, cx - 105, 725, 210, 125, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15';
            for (let g = 0; g < 6; g++) { ctx.beginPath(); ctx.arc(cx - 65 + g * 26, 720 - (g % 2) * 14, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          });

          // Emperor & Marcus celebrating beside loot!
          drawChar(ctx, { x: 760, y: 850, scale: 2.2, dir: 1, role: 'king', cape: true, face: 'money', phase: lt * 2, pose: 'cheer' });
          drawChar(ctx, { x: 1160, y: 850, scale: 2.2, dir: -1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'proud', phase: lt * 2 + 0.3, pose: 'cheer' });

          drawStamp(ctx, 'VICTORY! +850 GOLD LOOT ★', W / 2, 165, popEase(clamp((lt - 0.9) / 0.3, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #49: silk_road_caravan (Opening of Economy Pack! Pre-baked Camels + Desert Tollgate + Floating +15 GOLD!)
        49(ctx, lt) {
          // Warm Golden Desert Sunset
          const sky = ctx.createLinearGradient(0, 0, 0, 560);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(0.55, '#fbbf24'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(360, 230, 95, 0, Math.PI * 2); ctx.fill();

          // Rolling golden desert dunes
          ctx.fillStyle = '#d97706';
          ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(480, 410, 960, 520); ctx.quadraticCurveTo(1480, 400, W, 540); ctx.lineTo(W, 680); ctx.lineTo(0, 680); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Roman Desert Tollgate Booth on right-center (x = 1320)
          ctx.fillStyle = '#f5ebe0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1340, 390, 290, 280, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b91c1c'; rRect(ctx, 1315, 340, 340, 68, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR TOLLGATE', 1485, 384);

          // Striped Toll Barrier Arm lifting smoothly when camels pass!
          const gateOpen = Math.sin(lt * 2.5) > -0.2;
          ctx.save(); ctx.translate(1340, 585); ctx.rotate(gateOpen ? 0.9 : 0);
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, -220, -12, 220, 24, 6); ctx.fill(); ctx.stroke();
          ctx.restore();

          // 5 Pre-baked Loaded Silk Road Camels strolling smoothly across desert!
          const span = W + 460;
          for (let i = 0; i < 5; i++) {
            const cx = ((i * 440 + lt * 185) % span) - 220;
            stamp(ctx, 'camel_walk', lt * 10 + i * 1.8, cx, 845 + (i % 2) * 26, 1.38, false);
          }

          // Smiling Roman Tax Clerk ringing cash at tollgate + floating +15 GOLD!
          drawChar(ctx, { x: 1485, y: 840, scale: 2.05, dir: -1, role: 'senator', face: 'money', phase: lt * 2, pose: 'cheer' });
          for (let g = 0; g < 3; g++) {
            const u = (lt * 0.9 + g * 0.33) % 1;
            ctx.save(); ctx.globalAlpha = 1 - u;
            ctx.fillStyle = '#22c55e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeText('+15 GOLD!', 1260 + g * 45, 520 - u * 180); ctx.fillText('+15 GOLD!', 1260 + g * 45, 520 - u * 180);
            ctx.restore();
          }

          drawStamp(ctx, 'SILK ROAD TARIFFS: +15% 🐪', W / 2 - 120, 165, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), '#b45309', '#fef08a', -0.04);
        },

        // #50: mint_coin_factory (Emperor Secretly Dumping Cheap Copper into Gold Coin Vat!)
        50(ctx, lt) {
          // Industrial Imperial Mint Stone Workshop
          ctx.fillStyle = '#29201b'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#44403c'; ctx.fillRect(0, 720, W, 360);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(W, 720); ctx.stroke();

          // Giant Glowing Molten Metal Vat in center
          ctx.fillStyle = '#52525b'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 730, 440, 460, 320, 28); ctx.fill(); ctx.stroke();
          // Bubbling liquid gold turning slightly coppery-orange!
          const mix = smooth(0.8, 3.0, lt);
          ctx.fillStyle = mix > 0.5 ? '#ea580c' : '#facc15';
          ctx.beginPath(); ctx.ellipse(W / 2, 445, 210, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Smug Emperor standing on wooden stool pouring "100% CHEAP COPPER" bucket into vat!
          ctx.fillStyle = '#78350f'; rRect(ctx, 410, 620, 210, 140, 10); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 520, y: 625, scale: 2.15, dir: 1, role: 'king', cape: true, weapon: 'bucket', face: 'troll', phase: lt * 2 });
          // Pouring copper pellets stream!
          for (let c = 0; c < 12; c++) {
            const u = (lt * 1.8 + c * 0.09) % 1;
            ctx.fillStyle = '#c2410c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(lerp(620, 860, u), lerp(455, 445, u) + u * u * 55, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          // Label on bucket
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, 215, 270, 320, 68, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#c2410c'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('90% CHEAP COPPER', 375, 314);

          // Conveyor Belt on right outputting shiny "PURE GOLD*" coins!
          ctx.fillStyle = '#334155'; rRect(ctx, 1190, 665, 650, 56, 18); ctx.fill(); ctx.stroke();
          for (let k = 0; k < 6; k++) {
            const cx = 1230 + ((k * 110 + lt * 220) % 600);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx, 640, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#92400e'; ctx.font = `900 22px ${FONT}`; ctx.fillText('Au*', cx, 648);
          }

          // Stamping Press hammering rhythmically on right
          const pressY = 470 + Math.abs(Math.sin(lt * 7)) * 110;
          ctx.fillStyle = '#64748b'; ctx.fillRect(1420, 210, 75, pressY - 210); ctx.strokeRect(1420, 210, 75, pressY - 210);
          ctx.fillStyle = '#94a3b8'; rRect(ctx, 1360, pressY, 195, 56, 8); ctx.fill(); ctx.stroke();

          drawStamp(ctx, 'ROMAN QUANTITATIVE EASING! 🪙', W / 2, 145, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#ca8a04', '#fef08a', -0.04);
          if (lt >= 2.1) drawBubble(ctx, 640, 200, 'Nobody will notice!', popEase(clamp((lt - 2.1) / 0.28, 0, 1)), 'down', 360);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'War & trade (Tập 5)',
  scenes: [
    { id: 'night_raid_camp', name_vi: 'Tập Kích Trại Đêm', dur: 4.5,
      doc: 'Midnight raid! Enemy soldiers scramble out of burning tents in striped pajamas!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[41](ctx, t); } },
    { id: 'duel_champion', name_vi: 'Solo Tướng Đấu Tướng', dur: 4.5,
      doc: 'Two champions clash 1v1 in the arena dust with live arcade health bars and combos! Napoleonic mode with left_who (cast key): that cast member (e.g. Murat) fights with a bucket against a Cossack leader (right_look "cossack"|"russian", long lance), health bars named left_name / right_name, the finisher finisher_text (e.g. "BUCKET BONK!") puts the bucket on the enemy\'s head and he spins and falls, stamp_text; weather "snow" = a snowy field. No Roman arena in this mode.',
      params: {}, render: (ctx, t, p) => { if (p && p.left_who && globalThis.EMPIRE_DUEL_NAPOLEON) return globalThis.EMPIRE_DUEL_NAPOLEON(ctx, t, p); ready(); RENDERERS[45](ctx, t); } },
    { id: 'war_elephants_chariots', name_vi: 'Voi Chiến & Chiến Xa', dur: 4.5,
      doc: 'Armored war elephants plow straight through the enemy ranks—tossing rebels sky-high!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[43](ctx, t); } },
    { id: 'archer_rain_hill', name_vi: 'Mưa Tên Rợp Trời', dur: 4.5,
      doc: 'Two thousand archers on the sunlit ridge fire a volley so dense it blots out the sun!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[44](ctx, t); } },
    { id: 'retreat_stampede', name_vi: 'Vỡ Trận Tháo Chạy', dur: 4.5,
      doc: 'Their flank snaps—enemy troops drop shields and sprint for the hills in pure panic!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[46](ctx, t); } },
    { id: 'silk_road_caravan', name_vi: 'Đoàn Lạc Đà Tơ Lụa', dur: 4.5,
      doc: 'Silk Road caravans cross your desert tollgate while the tax clerk rings +15 GOLD!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[49](ctx, t); } },
    { id: 'mint_coin_factory', name_vi: 'Xưởng Đúc Tiền Vàng', dur: 4.5,
      doc: 'Secret Roman stimulus: you dump cheap copper into the gold vat to mint triple coins!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[50](ctx, t); } }
  ],
};
