// engine/scenes/packs/economy_court_pack.mjs
// Empire Studio — from Gemini's "Tập 6 (Cảnh #51–#60)" page: real redraws of hidden template scenes (#51, #52, #53, #54, #55, #56, #57, #58, #59).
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

        if (face === 'money') {
          ctx.font = `900 ${Math.round(R * 0.56)}px ${FONT}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, R * 0.09); ctx.strokeStyle = INK; ctx.fillStyle = '#22c55e';
          ctx.strokeText('$', exL, ey); ctx.fillText('$', exL, ey);
          ctx.strokeText('$', exR, ey); ctx.fillText('$', exR, ey);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.05, R * 0.34, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'sick') {
          // Greenish poisoned face!
          ctx.fillStyle = 'rgba(74, 222, 128, 0.72)';
          ctx.beginPath(); ctx.arc(0, R * 0.08, R * 0.82, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath(); ctx.moveTo(ex - R * 0.12, ey - R * 0.12); ctx.lineTo(ex + R * 0.12, ey + R * 0.12);
            ctx.moveTo(ex + R * 0.12, ey - R * 0.12); ctx.lineTo(ex - R * 0.12, ey + R * 0.12); ctx.stroke();
          });
          ctx.beginPath();
          ctx.moveTo(-R * 0.28, my + R * 0.08);
          ctx.quadraticCurveTo(-R * 0.12, my - R * 0.1, 0, my + R * 0.08);
          ctx.quadraticCurveTo(R * 0.12, my + R * 0.24, R * 0.28, my + R * 0.08);
          ctx.stroke();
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
        } else if (face === 'deadInside' || face === 'sus' || face === 'awkward') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.fill();
          if (face === 'awkward') {
            ctx.fillStyle = '#ffffff'; rRect(ctx, -R * 0.26, my - R * 0.02, R * 0.52, R * 0.18, R * 0.06); ctx.fill(); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08); ctx.stroke();
          }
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

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'citizen', face = 'proud', dir = 1, sweat = false }) {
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
          ctx.fillStyle = '#eab308'; rRect(ctx, -R * 1.02, -R * 0.33, R * 2.04, R * 0.18, 4); ctx.fill(); ctx.stroke();
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'miner') {
          // Miner hard cap with glowing candle lamp
          ctx.fillStyle = '#eab308';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.06, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(dir * R * 0.72, -R * 0.68, R * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'farmer') {
          // Wide straw sun hat
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.56, R * 1.55, R * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -R * 0.62, R * 0.82, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'banker') {
          // Venetian merchant velvet beret
          ctx.fillStyle = '#991b1b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.24, R * 0.44, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dir * R * 0.3, -R * 0.72, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'hood') {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.arc(0, -R * 0.08, R * 1.18, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(R * 1.05, R * 0.78); ctx.lineTo(R * 0.68, R * 0.45);
          ctx.arc(0, 0, R * 0.78, 0.2, Math.PI - 0.2, true);
          ctx.lineTo(-R * 1.05, R * 0.78); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'citizen', face = 'proud', sweat = false,
          weapon = 'none', cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = 24, torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'swing') {
          bob = Math.sin(cyc * 2) * -3;
          lean = (0.12 + Math.sin(cyc) * 0.16) * dir;
          legA = 0.38; legB = -0.36;
          armAng = -1.6 + (Math.sin(cyc) + 1) * 1.1;
        } else if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -legA;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.2; legB = -legA;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'faint') {
          ctx.rotate(1.38 * dir);
          bob = 20;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        if (pose !== 'faint') {
          ctx.fillStyle = 'rgba(15, 10, 14, 0.22)';
          ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        if (cape) {
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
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

        let col = tunicCol || '#d97706', shade = '#92400e';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'roman') { col = '#b91c1c'; shade = '#7f1d1d'; }
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'miner') { col = '#57534e'; shade = '#292524'; }
        else if (role === 'farmer') { col = '#15803d'; shade = '#14532d'; }
        else if (role === 'banker') { col = '#7f1d1d'; shade = '#450a0a'; }
        else if (role === 'hood') { col = '#1e293b'; shade = '#0f172a'; }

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
        } else if (role === 'king' || role === 'senator' || role === 'banker') {
          ctx.strokeStyle = role === 'senator' ? '#991b1b' : '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'hammer') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 38, 0); ctx.stroke();
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, dir > 0 ? 28 : -48, -14, 20, 28, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'pickaxe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 10, 0); ctx.lineTo(dir * 42, 0); ctx.stroke();
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(dir * 34, 0, 22, -1.1, 1.1, dir < 0); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'goblet') {
          ctx.save(); ctx.translate(hx + dir * 6, hy - 8);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(12, -12); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillRect(-3, 4, 6, 12); ctx.fillRect(-10, 15, 20, 4);
          ctx.restore();
        } else if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 14, 18, 28, 4); ctx.fill(); ctx.stroke();
        } else if (weapon === 'wheat') {
          ctx.strokeStyle = '#eab308'; ctx.lineWidth = 5;
          [-8, 0, 8].forEach(ox => { ctx.beginPath(); ctx.moveTo(hx, hy + 10); ctx.lineTo(hx + ox, hy - 34); ctx.stroke(); });
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 6 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        bakeSprite('smith_hammer', '1. Imperial Blacksmith Hammering Steel (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#78350f', weapon: 'hammer', face: 'angry', dir: 1, phase: p, pose: 'swing' })
        );
        bakeSprite('miner_swing', '2. Underground Gold Miner Swinging Pickaxe (10 frames)', (g, p) =>
          drawChar(g, { role: 'miner', weapon: 'pickaxe', face: 'angry', dir: 1, phase: p, pose: 'swing' })
        );
        bakeSprite('farmer_cheer', '3. Roman Farmer Celebrating Harvest (10 frames)', (g, p) =>
          drawChar(g, { role: 'farmer', weapon: 'wheat', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
        );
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
      // 4. TEN DETAILED SCENE RENDERERS (#51 TO #60)
      // =========================================================================
      const SCENES = [
        {
          num: 51, id: 'blacksmith_forge', title: 'Lò Rèn Vũ Khí Đế Chế', tag: 'eco', dur: 4.5, col: '#c2410c',
          en: 'Glowing sparks fly as your imperial smithies mass-produce shields and swords!',
          vi: 'Tia lửa rực sáng khi các lò rèn đế chế sản xuất hàng loạt khiên mũ và kiếm sắt!'
        },
        {
          num: 52, id: 'farm_harvest', title: 'Nông Trại & Kênh Thủy Lợi', tag: 'eco', dur: 4.5, col: '#15803d',
          en: 'Opening your new irrigation canal turns cracked dust into endless golden wheat!',
          vi: 'Khơi thông kênh thủy lợi mới biến đồng khô nứt nẻ thành biển lúa mì vàng ươm!'
        },
        {
          num: 53, id: 'gold_silver_mine', title: 'Hầm Mỏ Vàng Bạc', tag: 'eco', dur: 4.5, col: '#b45309',
          en: 'Deep underground, miners swing pickaxes filling railcars with gleaming gold ore!',
          vi: 'Sâu dưới lòng đất, thợ mỏ vung cuốc chất đầy từng toa xe goòng quặng vàng lấp lánh!'
        },
        {
          num: 54, id: 'construction_wonder', title: 'Xây Kỳ Quan Cầu Dẫn Nước', tag: 'eco', dur: 4.5, col: '#0369a1',
          en: 'Wooden cranes hoist stone blocks as your grand aqueduct jumps from 35% to 100%!',
          vi: 'Cần cẩu gỗ kéo từng khối đá lên cao khi kỳ quan cầu dẫn nước tăng tốc từ 35% lên 100%!'
        },
        {
          num: 55, id: 'tax_collector_door', title: 'Quan Thu Thuế Gõ Cửa', tag: 'eco', dur: 4.5, col: '#dc2626',
          en: 'Knock knock! Imperial tax audit—peasants frantically hide chickens, pigs, and gold!',
          vi: 'Cốc cốc! Quan thu thuế tới nhà—dân làng cuống cuồng giấu gà, giấu heo và hũ vàng!'
        },
        {
          num: 56, id: 'bank_lender_desk', title: 'Bàn Vay Nợ Lãi Cao', tag: 'eco', dur: 4.5, col: '#991b1b',
          en: 'Venetian bankers smile warmly and slide over an emergency loan at 38.5% APR!',
          vi: 'Chủ ngân hàng cười tươi rói đẩy sang hợp đồng vay cứu nguy với lãi suất... 38.5%/năm!'
        },
        {
          num: 57, id: 'smuggler_cove', title: 'Vịnh Buôn Lậu Đêm', tag: 'eco', dur: 4.5, col: '#1e3a8a',
          en: 'Under moonlight, smugglers paddle untaxed olive oil crates right past patrol spotlights!',
          vi: 'Dưới ánh trăng đêm, tàu buôn lậu chở dầu ô-liu trốn thuế né gọn đèn pha tàu tuần tra!'
        },
        {
          num: 58, id: 'inflation_wheelbarrow', title: 'Xe Cút Kít Lạm Phát', tag: 'eco', dur: 4.5, col: '#ca8a04',
          en: 'Hyperinflation strikes: one overflowing wheelbarrow of coins buys one loaf of bread!',
          vi: 'Siêu lạm phát ập tới: đẩy nguyên một xe cút kít đầy ắp tiền chỉ đổi được đúng... 1 ổ bánh mì!'
        },
        {
          num: 59, id: 'royal_banquet_poison', title: 'Tiệc Rượu Độc Cung Đình', tag: 'court', dur: 4.5, col: '#7e22ce',
          en: 'Green skull smoke curls from the goblet—your royal taster turns neon green and drops!',
          vi: 'Khói đầu lâu xanh bốc lên từ ly rượu—người thử rượu hoàng gia xanh lè mặt rồi xỉu ngay!'
        },
        {
          num: 60, id: 'secret_eavesdrop', title: 'Nghe Lén Sau Cột Đá', tag: 'court', dur: 4.5, col: '#4338ca',
          en: 'Hidden cleanly behind a marble pillar, your giant ear catches Cassius plotting a coup!',
          vi: 'Nấp gọn sau cột đá cẩm thạch, chiếc tai khổng lồ của Vua bắt sống âm mưu đảo chính của Cassius!'
        }
      ];

      const RENDERERS = {
        // #51: blacksmith_forge (Glowing Furnace + Pre-baked Smiths + Anvil Sparks + Shield Conveyor)
        51(ctx, lt) {
          ctx.fillStyle = '#1c120e'; ctx.fillRect(0, 0, W, 710);
          ctx.fillStyle = '#3f3632'; ctx.fillRect(0, 710, W, 370);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 710); ctx.lineTo(W, 710); ctx.stroke();

          // Roaring Brick Hearth Furnace on Left
          ctx.fillStyle = '#57534e'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 90, 210, 420, 520, 22); ctx.fill(); ctx.stroke();
          const fl = Math.sin(lt * 22) * 14;
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(300, 620, 145 + fl * 0.4, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(300, 620, 105 - fl * 0.3, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(300, 620, 62, Math.PI, 0); ctx.closePath(); ctx.fill();

          // Two Pre-baked Blacksmiths hammering steel on iron anvils!
          [740, 1140].forEach((sx, idx) => {
            stamp(ctx, 'smith_hammer', lt * 14 + idx * 4, sx, 835, 1.55, false);
            // Iron Anvil
            ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(sx + 55, 760); ctx.lineTo(sx + 175, 760); ctx.lineTo(sx + 150, 795); ctx.lineTo(sx + 165, 835); ctx.lineTo(sx + 75, 835); ctx.lineTo(sx + 90, 795); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Red-hot glowing sword blade on anvil
            ctx.fillStyle = '#fb923c'; rRect(ctx, sx + 78, 746, 86, 14, 4); ctx.fill();

            // Spark burst timed to hammer swing!
            const sp = (lt * 2.2 + idx * 0.4) % 1;
            if (sp < 0.35) {
              for (let k = 0; k < 7; k++) {
                const ang = -Math.PI * 0.85 + (k / 6) * Math.PI * 0.7;
                const r = 18 + (sp / 0.35) * 95;
                ctx.fillStyle = k % 2 === 0 ? '#fef08a' : '#f97316';
                ctx.beginPath(); ctx.arc(sx + 120 + Math.cos(ang) * r, 745 + Math.sin(ang) * r, 6, 0, Math.PI * 2); ctx.fill();
              }
            }
          });

          // Output Conveyor Belt on Far Right carrying gleaming SPQR Shields & Helmets!
          ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1420, 650, 480, 64, 18); ctx.fill(); ctx.stroke();
          for (let i = 0; i < 4; i++) {
            const bx = 1440 + ((i * 125 + lt * 170) % 440);
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(bx, 610, 26, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, 610, 18, 26, 0, 0, Math.PI * 2); ctx.stroke();
          }

          drawStamp(ctx, 'WAR PRODUCTION: +200% ⚒️', W / 2, 160, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#c2410c', '#fef08a', -0.04);
        },

        // #52: farm_harvest (Blue Irrigation Water Wave Turning Dry Brown Soil into Lush Golden Wheat!)
        52(ctx, lt) {
          const waveX = lerp(-120, W + 220, smooth(0.2, 3.2, lt));

          // Bright sunny farm sky
          const sky = ctx.createLinearGradient(0, 0, 0, 560);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#fef9c3');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1620, 180, 82, 0, Math.PI * 2); ctx.fill();

          // Left half (behind wave): Rich Green Valley; Right half (ahead of wave): Dry Cracked Drought!
          ctx.fillStyle = '#927049'; ctx.fillRect(0, 540, W, 540);
          ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, 540, Math.max(0, waveX), 540);

          // Cracks on dry ground
          ctx.strokeStyle = '#5c4033'; ctx.lineWidth = 4;
          for (let x = Math.max(120, waveX + 40); x < W - 80; x += 210) {
            ctx.beginPath(); ctx.moveTo(x, 650); ctx.lineTo(x + 35, 710); ctx.lineTo(x + 15, 780); ctx.stroke();
          }

          // Stone Irrigation Canal horizontally across center (y: 575..640)
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.fillRect(0, 565, W, 80); ctx.strokeRect(-4, 565, W + 8, 80);
          // Rushing sparkling blue water inside canal!
          ctx.fillStyle = '#2563eb'; ctx.fillRect(0, 577, Math.max(0, waveX), 56);
          ctx.fillStyle = '#93c5fd';
          if (waveX > 0 && waveX < W + 60) {
            ctx.beginPath(); ctx.arc(waveX, 605, 42, 0, Math.PI * 2); ctx.fill();
          }

          // Swaying Golden Wheat Stalks sprouting behind the irrigation wave!
          for (let i = 0; i < 42; i++) {
            const wx = 40 + i * 46;
            if (wx > waveX - 40) continue;
            const grow = clamp((waveX - 40 - wx) / 180, 0, 1);
            const sway = Math.sin(lt * 5 + i * 0.6) * 10;
            const wy = 880 - (i % 3) * 65;
            ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + sway * 0.5, wy - 65 * grow, wx + sway, wy - 125 * grow); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.ellipse(wx + sway, wy - 125 * grow, 11, 24 * grow, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }

          // Pre-baked Farmers cheering as fields turn golden!
          [340, 880, 1420].forEach((fx, i) => {
            if (fx < waveX - 60) {
              stamp(ctx, 'farmer_cheer', lt * 12 + i * 2, fx, 860, 1.45, i === 2);
            } else {
              drawChar(ctx, { x: fx, y: 860, scale: 1.45, dir: -1, role: 'farmer', face: 'deadInside', sweat: true, phase: lt });
            }
          });

          drawStamp(ctx, 'BUMPER HARVEST! +450 FOOD 🌾', W / 2, 165, popEase(clamp((lt - 1.4) / 0.3, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #53: gold_silver_mine (Underground Cross-Section Mine + Pre-baked Miners + Rolling Gold Cart!)
        53(ctx, lt) {
          // Deep Earth Cross-Section Background
          ctx.fillStyle = '#291c15'; ctx.fillRect(0, 0, W, H);
          // Rock layers & sparkling gold veins embedded in cavern walls
          ctx.fillStyle = '#3f2e24';
          ctx.beginPath(); ctx.moveTo(0, 220); ctx.lineTo(W, 220); ctx.lineTo(W, 880); ctx.lineTo(0, 880); ctx.closePath(); ctx.fill();

          // Timber Mine Support Beams & Overhead Hanging Lanterns
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(0, 200, W, 42); ctx.strokeRect(-4, 200, W + 8, 42);
          [260, 740, 1220, 1700].forEach((bx, i) => {
            ctx.fillStyle = '#78350f'; ctx.fillRect(bx, 242, 46, 620); ctx.strokeRect(bx, 242, 46, 620);
            // Warm glowing cave lantern
            const lx = bx + 240;
            if (lx < W - 120) {
              const g = ctx.createRadialGradient(lx, 290, 10, lx, 290, 210);
              g.addColorStop(0, 'rgba(253, 224, 71, 0.38)'); g.addColorStop(1, 'rgba(253, 224, 71, 0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, 290, 210, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(lx, 285, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
          });

          // Sparkling Gold & Silver Ore Veins on rock faces
          [[430, 560], [920, 520], [1420, 580], [640, 410], [1160, 420]].forEach(([vx, vy], i) => {
            ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(vx - 34, vy + 22); ctx.lineTo(vx - 12, vy - 28); ctx.lineTo(vx + 28, vy - 18); ctx.lineTo(vx + 38, vy + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
          });

          // Iron Minecart Track across bottom
          ctx.fillStyle = '#475569'; ctx.fillRect(0, 845, W, 22); ctx.strokeRect(-4, 845, W + 8, 22);

          // 4 Pre-baked Miners swinging pickaxes at ore veins!
          [380, 860, 1340, 1620].forEach((mx, i) => {
            stamp(ctx, 'miner_swing', lt * 14 + i * 2.2, mx, 815, 1.5, i === 3);
          });

          // Overflowing Gold Minecart rolling smoothly left -> right along rail!
          const cartX = ((lt * 340) % (W + 380)) - 190;
          ctx.save(); ctx.translate(cartX, 825);
          // Piled glowing gold nuggets
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          for (let g = 0; g < 6; g++) { ctx.beginPath(); ctx.arc(-62 + g * 25, -75 - (g % 2) * 16, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          // Iron cart trapezoid
          ctx.fillStyle = '#334155'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-105, -72); ctx.lineTo(105, -72); ctx.lineTo(82, 8); ctx.lineTo(-82, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Spinning iron wheels
          [-54, 54].forEach(wx => {
            ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(wx, 18, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.restore();

          drawStamp(ctx, 'GOLD & SILVER RUSH! +300 GOLD ⛏️', W / 2, 130, popEase(clamp((lt - 0.4) / 0.3, 0, 1)), '#b45309', '#fef08a', -0.04);
        },

        // #54: construction_wonder (Roman Grand Aqueduct Rising from 35% to 100% + Swinging Crane!)
        54(ctx, lt, p = {}) {
          const fort = p.structure === 'fortress_walls';
          const pct = Math.round(lerp(35, 100, smooth(0.25, 3.4, lt)));
          const done = pct >= 100;

          const sky = ctx.createLinearGradient(0, 0, 0, 680);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#e0f2fe');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 680);
          ctx.fillStyle = '#658354'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // Grand 2-Tier Roman Stone Aqueduct assembling block by block!
          const buildH = smooth(0.25, 3.4, lt);
          if (fort) {
            // Stone fortress: curtain wall + 3 towers rising course by course, battlements and red flags at 100%
            const top = lerp(560, 300, buildH);
            ctx.save(); ctx.beginPath(); ctx.rect(0, top - 140, W, 700); ctx.clip();
            ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.fillRect(150, 330, 1440, 360); ctx.strokeRect(150, 330, 1440, 360);
            ctx.strokeStyle = 'rgba(42,26,31,0.35)'; ctx.lineWidth = 3;
            for (let r = 0; r < 9; r++) { const yy = 350 + r * 38; ctx.beginPath(); ctx.moveTo(150, yy); ctx.lineTo(1590, yy); ctx.stroke();
              for (let c = 0; c < 24; c++) { const xx = 150 + c * 60 + (r % 2) * 30; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 38); ctx.stroke(); } }
            ctx.strokeStyle = INK; ctx.lineWidth = 6;
            for (let c = 0; c < 24; c++) { ctx.fillStyle = '#a8a29e'; ctx.fillRect(150 + c * 60, 300, 36, 32); ctx.strokeRect(150 + c * 60, 300, 36, 32); }
            // gate
            ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.moveTo(800, 690); ctx.lineTo(800, 520); ctx.arc(870, 520, 70, Math.PI, 0); ctx.lineTo(940, 690); ctx.closePath(); ctx.fill(); ctx.stroke();
            for (const tx of [150, 870, 1590]) {
              ctx.fillStyle = '#d6d3d1'; ctx.fillRect(tx - 95, 220, 190, 470); ctx.strokeRect(tx - 95, 220, 190, 470);
              for (let c = 0; c < 4; c++) { ctx.fillRect(tx - 95 + c * 52, 188, 34, 34); ctx.strokeRect(tx - 95 + c * 52, 188, 34, 34); }
              ctx.fillStyle = '#1f2937'; rRect(ctx, tx - 16, 300, 32, 60, 14); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
            // scaffolding on the unfinished top
            if (!done) { ctx.strokeStyle = '#92400e'; ctx.lineWidth = 8;
              for (const sx of [360, 620, 1120, 1380]) { ctx.beginPath(); ctx.moveTo(sx, 690); ctx.lineTo(sx, top - 40); ctx.moveTo(sx - 60, top - 10); ctx.lineTo(sx + 60, top - 10); ctx.stroke(); } }
            else for (const tx of [150, 870, 1590]) {
              ctx.strokeStyle = '#5c3317'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(tx, 190); ctx.lineTo(tx, 80); ctx.stroke();
              const wv = Math.sin(lt * 6 + tx) * 6; ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(tx, 84); ctx.quadraticCurveTo(tx + 40, 76 + wv, tx + 80, 88 + wv); ctx.lineTo(tx + 80, 132 + wv); ctx.quadraticCurveTo(tx + 40, 122 + wv, tx, 128); ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#facc15'; ctx.fillRect(tx + 36, 94 + wv * 0.5, 8, 30); ctx.fillRect(tx + 26, 104 + wv * 0.5, 28, 8); }
          } else {
          ctx.save();
          // Lower tier (always built)
          ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          for (let i = 0; i < 5; i++) {
            const ax = 210 + i * 310;
            ctx.fillRect(ax, 455, 76, 235); ctx.strokeRect(ax, 455, 76, 235);
            if (i < 4) {
              ctx.beginPath(); ctx.moveTo(ax + 76, 520); ctx.arc(ax + 193, 520, 117, Math.PI, 0, false);
              ctx.lineTo(ax + 310, 455); ctx.lineTo(ax + 76, 455); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
          }
          ctx.fillRect(190, 425, 1340, 44); ctx.strokeRect(190, 425, 1340, 44);

          // Upper tier rising smoothly as buildH goes 0 -> 1!
          ctx.save();
          ctx.beginPath(); ctx.rect(180, lerp(425, 220, buildH), 1400, 220); ctx.clip();
          for (let i = 0; i < 6; i++) {
            const ax = 210 + i * 255;
            ctx.fillStyle = '#e7dec8'; ctx.fillRect(ax, 255, 58, 175); ctx.strokeRect(ax, 255, 58, 175);
          }
          ctx.fillStyle = '#e7dec8'; ctx.fillRect(190, 235, 1340, 38); ctx.strokeRect(190, 235, 1340, 38);
          ctx.restore();
          ctx.restore();
          }

          // Wooden Construction Crane hoisting stone block into top right!
          if (!done) {
            ctx.save(); ctx.translate(1660, 690);
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 14;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -490); ctx.lineTo(-270, -410); ctx.stroke();
            // Rope & hanging stone block
            const blockY = lerp(-120, -350, (lt * 0.7) % 1);
            ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(-250, -415); ctx.lineTo(-250, blockY); ctx.stroke();
            ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, -310, blockY, 120, 64, 8); ctx.fill(); ctx.stroke();
            ctx.restore();
          }

          // Top Progress Bar HUD (35% -> 100%)
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = done ? '#22c55e' : '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 510, 44, 900, 96, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'left';
          if (fort) ctx.fillText('FORTRESS WALLS', 548, 80); else ctx.fillText('GREAT ROMAN AQUEDUCT', 548, 80);
          ctx.textAlign = 'right'; ctx.fillStyle = done ? '#4ade80' : '#facc15';
          ctx.fillText(`${pct}%`, 1372, 80);
          ctx.fillStyle = '#1e293b'; rRect(ctx, 548, 98, 824, 24, 12); ctx.fill();
          ctx.fillStyle = done ? '#22c55e' : '#38bdf8'; rRect(ctx, 548, 98, 824 * (pct / 100), 24, 12); ctx.fill();

          // Cheering builders on ground
          if (globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_DRAW_SOLDIER) [340, 720, 1140].forEach((bx, i) => globalThis.EMPIRE_DRAW_SOLDIER(ctx, { x: bx, y: 900, scale: 1.45, dir: i === 2 ? -1 : 1, role: 'french', weapon: 'none', face: 'delight', pose: 'cheer', phase: lt + i * 0.3 }));   // Napoleonic: red sappers, not green builders
          else [340, 720, 1140].forEach((bx, i) => stamp(ctx, 'farmer_cheer', lt * 10 + i * 2, bx, 855, 1.38, i === 2));

          if (done) drawStamp(ctx, 'WONDER COMPLETE! ★ 100%', W / 2, 345, popEase(clamp((lt - 3.4) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #55: tax_collector_door (Cutaway Cottage: Tax Collector Knocking Outside vs Peasant Family Hiding Animals Inside!)
        55(ctx, lt) {
          // Left: Sunny street outside cottage | Right: Interior cutaway of peasant house
          ctx.fillStyle = '#7dd3fc'; ctx.fillRect(0, 0, 760, 720);
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 720, 760, 360);
          ctx.fillStyle = '#f5ebe0'; ctx.fillRect(760, 0, W - 760, 720);
          ctx.fillStyle = '#92400e'; ctx.fillRect(760, 720, W - 760, 360);

          // Cottage Wall + Heavy Wooden Door rattling from knocks!
          const knock = Math.sin(lt * 20) > 0.55;
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(735, 0, 50, 340); ctx.strokeRect(735, -4, 50, 344);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(730 + (knock ? 7 : 0), 340, 60, 390); ctx.strokeRect(730 + (knock ? 7 : 0), 340, 60, 390);

          // Outside Left: Imperial Tax Collector + Roman Guard knocking!
          drawChar(ctx, { x: 520, y: 825, scale: 2.2, dir: 1, role: 'senator', weapon: 'scroll', face: 'smug', phase: lt * 2 });
          drawChar(ctx, { x: 265, y: 825, scale: 2.1, dir: 1, role: 'roman', face: 'angry', phase: lt });
          drawBubble(ctx, 470, 440, 'OPEN UP! TAX AUDIT!!', popEase(clamp((lt - 0.25) / 0.3, 0, 1)), 'down', 430);
          if (knock) {
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeText('KNOCK! KNOCK!', 760, 315); ctx.fillText('KNOCK! KNOCK!', 760, 315);
          }

          // Inside Right: Panicked Peasant stuffing pig, chicken & gold jar under bed / rug!
          const panicX = Math.sin(lt * 18) * 14;
          drawChar(ctx, { x: 1120 + panicX, y: 825, scale: 2.15, dir: 1, role: 'farmer', face: 'panic', sweat: true, phase: lt * 3, pose: 'hop' });
          drawBubble(ctx, 1340, 440, 'HIDE THE PIG AND THE GOLD!!', popEase(clamp((lt - 0.9) / 0.3, 0, 1)), 'down', 520);

          // Wooden Bed with cute Pink Pig + Gold Jar peeking out underneath!
          ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1320, 625, 480, 110, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; rRect(ctx, 1345, 595, 430, 56, 12); ctx.fill(); ctx.stroke();
          // Cute pink pig peeking under bed!
          ctx.fillStyle = '#f9a8d4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(1470, 775, 56, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(1415, 770, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Gold Jar peeking beside pig!
          ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.ellipse(1660, 775, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('$', 1660, 784);

          drawStamp(ctx, 'TAX COLLECTION DAY! 📋', W / 2, 155, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #56: bank_lender_desk (Venetian Money-Lender Smiling Warmly at 38.5% Interest Contract!)
        56(ctx, lt) {
          // Rich Crimson Velvet Bank Interior
          const bg = ctx.createRadialGradient(W / 2, 420, 80, W / 2, 540, 1180);
          bg.addColorStop(0, '#581c2c'); bg.addColorStop(1, '#1c0a10');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Banker on Right & Sweating Emperor on Left across mahogany desk
          drawChar(ctx, { x: 430, y: 760, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'terrified', sweat: true, phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 1490, y: 760, scale: 2.4, dir: -1, role: 'banker', face: 'money', phase: lt, pose: 'sit' });

          // Polished Mahogany Bank Desk
          ctx.fillStyle = '#5c2c16'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 180, 645, 1560, 215, 18); ctx.fill(); ctx.stroke();

          // Stacks of shiny gold coins on banker's side
          for (let s = 0; s < 4; s++) {
            for (let c = 0; c < 5; c++) {
              ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.ellipse(1220 + s * 62, 635 - c * 14, 26, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
          }

          // Giant Loan Contract Paper sliding toward Emperor!
          const sp = smooth(0.3, 1.3, lt);
          ctx.save(); ctx.translate(lerp(1140, 900, sp), 415); ctx.rotate(-0.03);
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, -260, -210, 520, 420, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL LOAN', 0, -140);
          ctx.fillStyle = '#dc2626'; ctx.font = `900 84px ${FONT}`;
          ctx.fillText('38.5%', 0, -25);
          ctx.fillStyle = INK; ctx.font = `800 24px ${FONT}`;
          ctx.fillText('INTEREST RATE (COMPOUNDED DAILY)', 0, 42);
          ctx.fillStyle = '#64748b'; ctx.font = `700 18px ${FONT}`;
          ctx.fillText('*Collateral: Rome, Gaul, & Your Crown', 0, 105);
          ctx.restore();

          drawBubble(ctx, 1460, 250, 'Just sign on the dotted line, friend!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 500);
          if (lt >= 1.8) drawStamp(ctx, 'DEBT TRAP ACTIVATED! 💸', W / 2, 745, popEase(clamp((lt - 1.8) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #57: smuggler_cove (Moonlit Rocky Cove + Sweeping Patrol Spotlight + Sneaky Smugglers!)
        57(ctx, lt) {
          // Moonlit Midnight Sea & Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 540);
          sky.addColorStop(0, '#040814'); sky.addColorStop(1, '#0f172a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 540);
          ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(340, 175, 58, 0, Math.PI * 2); ctx.fill();

          // Rocky cliff silhouettes framing cove
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(0, 260); ctx.lineTo(290, 390); ctx.lineTo(440, 560); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(W, 560); ctx.lineTo(W, 210); ctx.lineTo(1560, 320); ctx.lineTo(1420, 560); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Dark Midnight Water
          ctx.fillStyle = '#0c244a'; ctx.fillRect(0, 540, W, 540);

          // Roman Patrol Ship on Far Right shining a Giant Sweeping Yellow Spotlight!
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(1510, 545); ctx.lineTo(1860, 545); ctx.lineTo(1810, 610); ctx.lineTo(1555, 610); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.fillRect(1660, 410, 120, 95); ctx.strokeRect(1660, 410, 120, 95);
          ctx.fillStyle = '#fef08a'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR', 1720, 466);

          // Sweeping Spotlight Cone scanning across cove!
          const beamAng = Math.sin(lt * 1.9) * 0.24 - 0.12;
          ctx.save(); ctx.translate(1525, 530); ctx.rotate(beamAng);
          const bg = ctx.createLinearGradient(0, 0, -1100, 0);
          bg.addColorStop(0, 'rgba(254, 240, 138, 0.52)'); bg.addColorStop(1, 'rgba(254, 240, 138, 0.04)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1150, -170); ctx.lineTo(-1150, 170); ctx.closePath(); ctx.fill();
          ctx.restore();

          // Sneaky Smuggler Rowboat paddling smoothly left -> right below spotlight!
          const boatX = lerp(240, 1180, smooth(0, 4.4, lt));
          const boatY = 765 + Math.sin(lt * 4.5) * 10;
          ctx.save(); ctx.translate(boatX, boatY);
          // Smuggler ducking down when beam sweeps low!
          const duck = beamAng < -0.14 ? 32 : 0;
          drawChar(ctx, { x: -45, y: -6 + duck, scale: 1.55, dir: 1, role: 'hood', face: 'sus', sweat: duck > 0, phase: lt * 2 });
          // Untaxed Olive Oil Crates
          ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rRect(ctx, 25, -62, 105, 56, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('NO TAX!', 78, -28);
          // Boat hull
          ctx.fillStyle = '#5c3a21'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-155, -18); ctx.lineTo(165, -18); ctx.lineTo(125, 36); ctx.lineTo(-115, 36); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Foreground dark wave crest
          ctx.fillStyle = '#081a38'; ctx.beginPath(); ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 48) ctx.lineTo(x, 835 + Math.sin(x * 0.012 + lt * 3.5) * 14);
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

          drawStamp(ctx, 'TAX-FREE SMUGGLING! ⛵', W / 2, 160, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#1e3a8a', '#fef08a', -0.04);
        },

        // #58: inflation_wheelbarrow (Giant Wheelbarrow of 999,999 Coins -> Buys ONE Loaf of Bread!)
        58(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef9c3');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650);
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Bakery Stall on Right with Giant Price Sign: "1 LOAF = 1,000,000 COINS"
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1340, 560, 440, 270, 14); ctx.fill(); ctx.stroke();
          for (let s = 0; s < 6; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#fef3c7';
            ctx.fillRect(1320 + s * 80, 445, 80, 46); ctx.strokeRect(1320 + s * 80, 445, 80, 46);
          }
          // Price board
          ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 1290, 225, 535, 165, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('TODAY BREAD PRICE:', 1558, 276);
          const price = Math.round(lerp(500000, 999999, smooth(0.2, 3.0, lt)));
          ctx.fillStyle = '#ef4444'; ctx.font = `900 44px ${FONT}`; ctx.fillText(`${price.toLocaleString()} COINS`, 1558, 344);

          // Literally ONE tiny golden bread loaf on the counter!
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(1460, 545, 52, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 1620, y: 740, scale: 2.0, dir: -1, role: 'citizen', tunicCol: '#f5f0e6', face: 'deadInside', phase: lt });

          // Sweating Peasant pushing an ABSURDLY MASSIVE Wheelbarrow overflowing with coins!
          const px = lerp(180, 740, smooth(0, 2.8, lt));
          drawChar(ctx, { x: px, y: 845, scale: 2.1, dir: 1, role: 'farmer', face: 'panic', sweat: true, phase: lt * 2.5, pose: 'march' });

          ctx.save(); ctx.translate(px + 255, 815);
          // Mountain of debased coins stacked sky-high in wheelbarrow!
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-160, -110); ctx.quadraticCurveTo(0, -340, 160, -110); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Coin circles texture
          for (let c = 0; c < 14; c++) {
            ctx.beginPath(); ctx.arc(-90 + (c % 5) * 45, -140 - Math.floor(c / 5) * 38, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          // Wheelbarrow wooden handles, metal tray & spinning wheel
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 12;
          ctx.beginPath(); ctx.moveTo(-225, -80); ctx.lineTo(135, -30); ctx.stroke();
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-175, -115); ctx.lineTo(175, -115); ctx.lineTo(125, -15); ctx.lineTo(-125, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(135, 10, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();

          drawStamp(ctx, 'HYPERINFLATION! 🍞💸', W / 2 - 140, 155, popEase(clamp((lt - 0.6) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #59: royal_banquet_poison (Opening of Palace Intrigue! Poison Skull Smoke + Green Taster Fainting!)
        59(ctx, lt) {
          const sipT = 1.65, poisoned = lt >= sipT;

          // Candlelit Purple Royal Banquet Hall
          const bg = ctx.createRadialGradient(W / 2, 340, 120, W / 2, 540, 1180);
          bg.addColorStop(0, '#4c1d95'); bg.addColorStop(1, '#140826');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Royal Feast Table spanning bottom
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 130, 625, 1660, 260, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.fillRect(150, 632, 1620, 64);

          // Emperor on left watching anxiously, Scheming Cassius on far right smirking!
          drawChar(ctx, { x: 420, y: 740, scale: 2.35, dir: 1, role: 'king', cape: true, face: poisoned ? 'terrified' : 'sus', sweat: true, phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 1520, y: 740, scale: 2.3, dir: -1, role: 'senator', face: 'troll', phase: lt, pose: 'sit' });

          // Royal Food Taster in center sipping from the golden goblet -> turns NEON GREEN and faints!
          const faintP = lt >= 2.35;
          drawChar(ctx, {
            x: 960, y: faintP ? 760 : 740, scale: 2.25, dir: -1, role: 'citizen', tunicCol: '#2563eb',
            weapon: faintP ? 'none' : 'goblet',
            face: poisoned ? 'sick' : 'proud',
            phase: lt,
            pose: faintP ? 'faint' : 'sit'
          });

          // Glowing Neon-Green Poison Skull Smoke rising from the goblet!
          for (let i = 0; i < 4; i++) {
            const u = (lt * 0.75 + i * 0.25) % 1;
            const sy = 560 - u * 310;
            const sx = 960 + Math.sin(lt * 5 + i * 2) * 32;
            ctx.save(); ctx.globalAlpha = (1 - u) * 0.85;
            ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(sx, sy, 28 + u * 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (i === 0 && u < 0.75) {
              ctx.fillStyle = '#052e16'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('☠', sx, sy + 12);
            }
            ctx.restore();
          }

          if (!poisoned) {
            drawBubble(ctx, 1480, 320, 'Drink up, Your Majesty! Vintage 199!', popEase(clamp((lt - 0.25) / 0.3, 0, 1)), 'down', 520);
          } else {
            drawBubble(ctx, 430, 320, 'NOTE TO SELF: HIRE NEW CATERER!', popEase(clamp((lt - sipT) / 0.28, 0, 1)), 'down', 520);
            drawStamp(ctx, 'POISON DETECTED! ☠️', W / 2, 165, popEase(clamp((lt - sipT) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
          }
        },

        // #60: secret_eavesdrop (FIXED Z-ORDER: King genuinely hidden BEHIND marble column, peeking with giant ear!)
        60(ctx, lt) {
          const bg = ctx.createLinearGradient(0, 0, 0, 750);
          bg.addColorStop(0, '#f5ebe0'); bg.addColorStop(1, '#d6ccc2');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 750);
          ctx.fillStyle = '#c8b69e'; ctx.fillRect(0, 750, W, 330);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 750); ctx.lineTo(W, 750); ctx.stroke();

          // Cassius glances left briefly around t = 2.0s -> King ducks safely back behind pillar!
          const cassiusGlance = lt >= 1.9 && lt <= 2.9;
          const duckOffset = cassiusGlance ? -58 : 0;

          // LAYER 1 (BEHIND PILLAR): King's full body & royal cloak drawn FIRST so pillar covers him cleanly!
          drawChar(ctx, { x: 468 + duckOffset, y: 840, scale: 2.3, dir: 1, role: 'king', cape: true, face: 'sus', sweat: cassiusGlance, phase: lt });

          // Giant cartoon listening ear poking out right edge of pillar (retracts when ducking!)
          ctx.save(); ctx.translate(544 + duckOffset * 0.85, 540);
          ctx.fillStyle = '#fde68a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(0, 0, 44, 68, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(-4, 4, 24, -1.1, 1.3); ctx.stroke();
          ctx.restore();

          // LAYER 2 (MARBLE COLUMN IN FRONT OF KING): Completely conceals King's torso & legs!
          ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(330, 0, 210, 775); ctx.strokeRect(330, -6, 210, 781);
          // Column carved pedestal base
          ctx.fillStyle = '#d6d3d1'; rRect(ctx, 305, 748, 260, 56, 10); ctx.fill(); ctx.stroke();
          // Vertical classical flutes
          ctx.strokeStyle = 'rgba(42, 26, 31, 0.18)'; ctx.lineWidth = 4;
          [378, 435, 492].forEach(fx => { ctx.beginPath(); ctx.moveTo(fx, 20); ctx.lineTo(fx, 744); ctx.stroke(); });

          // LAYER 3 (KING'S FINGERS GRIPPING RIGHT EDGE OF COLUMN): Sells the 2.5D hiding illusion!
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(544, 610, 17, 0, Math.PI * 2); ctx.arc(544, 675, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // LAYER 4 (CONSPIRATORS ON RIGHT + ANIMATED RED SOUND WAVES)
          drawChar(ctx, { x: 1180, y: 840, scale: 2.25, dir: cassiusGlance ? -1 : 1, role: 'senator', face: cassiusGlance ? 'sus' : 'smug', phase: lt });
          drawChar(ctx, { x: 1470, y: 840, scale: 2.25, dir: -1, role: 'hood', face: 'smug', phase: lt });

          if (!cassiusGlance) {
            drawBubble(ctx, 1320, 420, 'We replace the CEO at midnight...', popEase(clamp((lt - 0.35) / 0.3, 0, 1)), 'down', 540);
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5.5;
            for (let i = 0; i < 3; i++) {
              const r = 42 + ((lt * 175 + i * 58) % 175);
              ctx.beginPath(); ctx.arc(625, 540, r, -0.5, 0.5); ctx.stroke();
            }
          } else {
            drawBubble(ctx, 1180, 420, 'Wait... did that pillar just sneeze?!', popEase(clamp((lt - 1.9) / 0.25, 0, 1)), 'down', 540);
          }

          drawStamp(ctx, 'SECRET EAVESDROP! 👂', W / 2, 155, popEase(clamp(lt / 0.3, 0, 1)), '#1e293b', '#facc15', -0.04);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Economy & court (Tập 6)',
  scenes: [
    { id: 'secret_eavesdrop', name_vi: 'Nghe Lén Sau Cột Đá', dur: 4.5,
      doc: 'Hidden cleanly behind a marble pillar, your giant ear catches Cassius plotting a coup!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[60](ctx, t); } },
    { id: 'blacksmith_forge', name_vi: 'Lò Rèn Vũ Khí Đế Chế', dur: 4.5,
      doc: 'Glowing sparks fly as your imperial smithies mass-produce shields and swords! Optional item "horseshoe": the smith hammers spiked winter horseshoes that pile up, a patient horse waits, no shields/swords; with sign_text, counter_label, counter_to, stamp_text.',
      params: {}, render: (ctx, t, p) => { if (p && p.item === 'horseshoe' && globalThis.EMPIRE_HORSESHOE_FORGE) return globalThis.EMPIRE_HORSESHOE_FORGE(ctx, t, p); ready(); RENDERERS[51](ctx, t); } },
    { id: 'farm_harvest', name_vi: 'Nông Trại & Kênh Thủy Lợi', dur: 4.5,
      doc: 'Opening your new irrigation canal turns cracked dust into endless golden wheat!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[52](ctx, t); } },
    { id: 'gold_silver_mine', name_vi: 'Hầm Mỏ Vàng Bạc', dur: 4.5,
      doc: 'Deep underground, miners swing pickaxes filling railcars with gleaming gold ore!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[53](ctx, t); } },
    { id: 'construction_wonder', name_vi: 'Xây Kỳ Quan Cầu Dẫn Nước', dur: 4.5,
      doc: 'Wooden cranes hoist stone blocks as a great structure jumps from 35% to 100%; params: structure (aqueduct = two-tier Roman aqueduct | fortress_walls = stone curtain wall with three towers, red flags at 100%).',
      params: { structure: 'aqueduct' }, render: (ctx, t, p) => { ready(); RENDERERS[54](ctx, t, p || {}); } },
    { id: 'tax_collector_door', name_vi: 'Quan Thu Thuế Gõ Cửa', dur: 4.5,
      doc: 'Knock knock! Imperial tax audit—peasants frantically hide chickens, pigs, and gold!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[55](ctx, t); } },
    { id: 'bank_lender_desk', name_vi: 'Bàn Vay Nợ Lãi Cao', dur: 4.5,
      doc: 'Venetian bankers smile warmly and slide over an emergency loan at 38.5% APR!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[56](ctx, t); } },
    { id: 'smuggler_cove', name_vi: 'Vịnh Buôn Lậu Đêm', dur: 4.5,
      doc: 'Under moonlight, smugglers paddle untaxed olive oil crates right past patrol spotlights!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[57](ctx, t); } },
    { id: 'inflation_wheelbarrow', name_vi: 'Xe Cút Kít Lạm Phát', dur: 4.5,
      doc: 'Hyperinflation strikes: one overflowing wheelbarrow of coins buys one loaf of bread!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[58](ctx, t); } },
    { id: 'royal_banquet_poison', name_vi: 'Tiệc Rượu Độc Cung Đình', dur: 4.5,
      doc: 'Green skull smoke curls from the goblet—your royal taster turns neon green and drops!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[59](ctx, t); } }
  ],
};
