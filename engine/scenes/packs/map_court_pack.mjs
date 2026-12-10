// engine/scenes/packs/map_court_pack.mjs
// Empire Studio — from Gemini's "Tập 8 (Cảnh #71–#80)" page: real redraws of hidden template scenes (#72, #73, #74, #75, #76, #77, #79, #80).
// Drawing code below is the page's code, unchanged, except two fixes by Claude: speech bubbles shrink their font to
// fit (a long line spilled out in #75), and #72's provinces are rounded natural shapes instead of hard hexagons. Built-in texts can be replaced with params.texts.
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
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 27, pad: 52, min: 1, bh: 74, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y); ctx.scale(pop, pop);
        ctx.font = `900 27px ${FONT}`;
        // (Claude) a line longer than the bubble shrinks its font instead of spilling out
        const fit = Math.max(15, Math.min(27, Math.floor(27 * (maxW - 52) / Math.max(1, ctx.measureText(text).width))));
        ctx.font = `900 ${fit}px ${FONT}`;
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
        } else if (face === 'mystic') {
          // Glowing purple oracle eyes!
          ctx.fillStyle = '#c084fc'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.ellipse(exL, ey, R * 0.16, R * 0.12, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey, R * 0.16, R * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(exL, ey, R * 0.05, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, my + R * 0.02, R * 0.16, 0, Math.PI * 2); ctx.stroke();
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
        } else if (face === 'terrified' || face === 'panic' || face === 'jawdrop') {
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

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false, fakeBeard = false }) {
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

        // Optional ridiculous fake disguise mustache + giant beard (#75)!
        if (fakeBeard) {
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, R * 0.08);
          ctx.beginPath();
          ctx.moveTo(-R * 0.82, R * 0.15);
          ctx.quadraticCurveTo(-R * 0.95, R * 1.15, 0, R * 1.38);
          ctx.quadraticCurveTo(R * 0.95, R * 1.15, R * 0.82, R * 0.15);
          ctx.quadraticCurveTo(0, R * 0.42, -R * 0.82, R * 0.15);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Fake glasses too!
          ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
          rRect(ctx, -R * 0.68, -R * 0.25, R * 0.56, R * 0.32, 6); ctx.fill(); ctx.stroke();
          rRect(ctx, R * 0.12, -R * 0.25, R * 0.56, R * 0.32, 6); ctx.fill(); ctx.stroke();
        }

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
        } else if (role === 'rebel') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath();
          ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.32, -R * 1.22, -R * 0.9, -R * 1.54); ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.32, -R * 1.22, R * 0.9, -R * 1.54); ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563'; ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'senator' || role === 'scholar') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'scholar') {
            ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.07);
            ctx.beginPath(); ctx.arc(-R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.arc(R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (role === 'egypt') {
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.moveTo(-R * 1.22, R * 0.56); ctx.lineTo(-R * 1.02, -R * 0.95); ctx.quadraticCurveTo(0, -R * 1.26, R * 1.02, -R * 0.95);
          ctx.lineTo(R * 1.22, R * 0.56); ctx.lineTo(R * 0.82, R * 0.46); ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.82, R * 0.46); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.74); ctx.lineTo(R * 0.9, -R * 0.74); ctx.stroke();
        } else if (role === 'oracle') {
          // Hooded mystical purple veil + golden crescent
          ctx.fillStyle = '#581c87';
          ctx.beginPath(); ctx.arc(0, -R * 0.12, R * 1.24, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(R * 1.05, R * 0.85); ctx.lineTo(-R * 1.05, R * 0.85); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Re-draw glowing face inside hood
          ctx.fillStyle = '#f3e8ff'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.85, R * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawFace(ctx, 'mystic', R * 0.85, dir, false);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.16, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'vassal' || role === 'merchant') {
          ctx.fillStyle = role === 'vassal' ? '#0d9488' : '#b45309';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.65, R * 1.15, R * 0.48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dir * R * 0.25, -R * 0.65, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, fakeBeard = false,
          weapon = 'none', cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = 24, torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -legA;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'carry') {
          bob = -Math.abs(Math.sin(cyc)) * 5;
          lean = -0.05 * dir;
          legA = Math.sin(cyc) * 0.45; legB = -legA;
          armAng = -0.35;
        } else if (pose === 'float') {
          bob = -22 + Math.sin(cyc) * 14;
          armAng = -1.6 + Math.sin(cyc * 2) * 0.35;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 12;
          armAng = -2.25 + Math.sin(cyc * 2) * 0.28;
        } else if (pose === 'slice') {
          bob = Math.sin(cyc * 2) * -3;
          armAng = -1.35 + (Math.sin(cyc * 2) + 1) * 0.9;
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
          const fy = pose === 'float' ? hy + legLen : Math.min(0, hy + Math.cos(ang) * legLen);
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
        else if (role === 'senator' || role === 'scholar') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'rebel') { col = '#6b46c1'; shade = '#4c1d95'; }
        else if (role === 'egypt' || role === 'merchant') { col = '#d97706'; shade = '#92400e'; }
        else if (role === 'vassal') { col = '#0d9488'; shade = '#115e59'; }
        else if (role === 'oracle') { col = '#581c87'; shade = '#3b0764'; }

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
        } else if (role === 'king' || role === 'senator' || role === 'vassal') {
          ctx.strokeStyle = role === 'senator' ? '#991b1b' : '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, fakeBeard });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 14, 18, 28, 4); ctx.fill(); ctx.stroke();
        } else if (weapon === 'sword') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, 0, -4.5, dir * 48, 9, 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308'; rRect(ctx, -3, -11, 7, 22, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'stamp') {
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, hx - 12, hy - 12, 24, 18, 5); ctx.fill(); ctx.stroke();
        } else if (weapon === 'chest') {
          // Overflowing Gold Tribute Chest carried in front!
          ctx.save(); ctx.translate(hx + dir * 16, hy + 4);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          [-14, 0, 14].forEach(cx => { ctx.beginPath(); ctx.arc(cx, -16, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
          ctx.fillStyle = '#78350f'; rRect(ctx, -28, -14, 56, 36, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-26, 0, 52, 7);
          ctx.restore();
        } else if (weapon === 'staff') {
          ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(hx, hy + 38); ctx.lineTo(hx, hy - 48); ctx.stroke();
          ctx.fillStyle = '#e879f9'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(hx, hy - 54, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 8 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        // Sheet 1: High-Speed Horse Courier Galloping with Scroll (#76)
        bakeSprite('courier_gallop', '1. High-Speed Imperial Horse Courier (10 frames)', (g, p) => {
          const cyc = p * Math.PI * 2;
          const hop = Math.sin(cyc) * 10;
          g.save(); g.translate(0, hop); g.rotate(Math.cos(cyc) * 0.08);
          g.fillStyle = 'rgba(15,10,14,0.22)'; g.beginPath(); g.ellipse(0, -hop, 62, 8, 0, 0, Math.PI * 2); g.fill();
          const f1 = Math.sin(cyc) * 30, f2 = Math.cos(cyc) * 30;
          g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-34, -44); g.lineTo(-46 - f1, -2); g.moveTo(32, -44); g.lineTo(44 + f2, -2); g.stroke();
          g.fillStyle = '#b45309'; g.strokeStyle = INK; g.lineWidth = 4.5;
          rRect(g, -54, -82, 104, 42, 18); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(32, -74); g.lineTo(60, -110); g.lineTo(76, -96); g.lineTo(52, -56); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.ellipse(70, -102, 17, 11, 0.4, 0, Math.PI * 2); g.fill(); g.stroke();
          g.strokeStyle = '#78350f'; g.lineWidth = 9;
          g.beginPath(); g.moveTo(-24, -44); g.lineTo(-32 + f2, -2); g.moveTo(40, -44); g.lineTo(52 - f1, -2); g.stroke();
          drawChar(g, { x: -4, y: -56, scale: 0.76, dir: 1, role: 'roman', weapon: 'scroll', cape: true, face: 'panic', sweat: true, phase: p, pose: 'sit' });
          g.restore();
        });

        // Sheet 2: Vassal Tribute Envoy Carrying Overflowing Gold Chest (#77)
        bakeSprite('vassal_tribute', '2. Vassal Envoy Hauling Gold Tribute Chest (10 frames)', (g, p) =>
          drawChar(g, { role: 'vassal', weapon: 'chest', face: 'proud', dir: 1, phase: p, pose: 'carry' })
        );

        // Sheet 3: Excited Great Library Scholar Reading & Cheering (#80)
        bakeSprite('scholar_read', '3. Grand Library Scholar Reading Scrolls (10 frames)', (g, p) =>
          drawChar(g, { role: 'scholar', weapon: 'scroll', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#71 TO #80)
      // =========================================================================
      const SCENES = [
        {
          num: 71, id: 'map_frontline_sweep', title: 'Bản Đồ Chiến Tuyến', tag: 'dip', dur: 4.5, col: '#b91c1c',
          en: 'Your crimson frontline sweeps steadily across Gaul month after month—100% annexed!',
          vi: 'Chiến tuyến đỏ rực của La Mã quét gọn toàn bộ xứ Gaul qua từng tháng—sáp nhập 100%!'
        },
        {
          num: 72, id: 'map_wave_spread', title: 'Bản Đồ Sóng Phản Loạn', tag: 'dip', dur: 4.5, col: '#dc2626',
          en: 'You raise salt tax by 2%—and red rebellion shockwaves ripple across every province!',
          vi: 'Bạn chỉ vừa tăng thuế muối thêm 2%—sóng phản loạn đỏ lập tức lan rộng khắp các tỉnh!'
        },
        {
          num: 73, id: 'map_city_popup', title: 'Bản Đồ Thành Phố 2.5D', tag: 'dip', dur: 4.5, col: '#ca8a04',
          en: 'Rome unfolds off the flat parchment like a 3D pop-up book of marble wonders!',
          vi: 'Thủ đô La Mã bật nổi lên khỏi tấm bản đồ giấy da như một cuốn sách 3D đầy kỳ quan!'
        },
        {
          num: 74, id: 'border_checkpoint', title: 'Trạm Thu Thuế Biên Giới', tag: 'dip', dur: 4.5, col: '#0369a1',
          en: 'Welcome to Rome! Border guards stamp passports and slap a 20% luggage tariff!',
          vi: 'Chào mừng tới La Mã! Lính biên phòng đóng dấu hộ chiếu và thu ngay 20% thuế hành lý!'
        },
        {
          num: 75, id: 'spy_disguise_reveal', title: 'Lột Râu Giả Lộ Nội Gián', tag: 'dip', dur: 4.5, col: '#1e3a8a',
          en: 'RIIIIP! Off comes the giant fake beard—it was Senator Cassius spying all along!',
          vi: 'XOẸT! Lột phăng bộ râu giả khổng lồ—hóa ra gã nội gián lại chính là Nghị sĩ Cassius!'
        },
        {
          num: 76, id: 'courier_race', title: 'Đua Tốc Độ Đưa Thư', tag: 'dip', dur: 4.5, col: '#ea580c',
          en: 'Split-screen horse courier race: will the Peace Order beat the Attack Order in time?!',
          vi: 'Màn hình chia đôi cuộc đua ngựa đưa thư: Lệnh Hòa Bình có kịp cán đích trước Lệnh Tấn Công?!'
        },
        {
          num: 77, id: 'vassal_tribute_parade', title: 'Đoàn Chư Hầu Nộp Cống', tag: 'dip', dur: 4.5, col: '#0d9488',
          en: 'Vassal kings parade into your throne hall hauling overflowing golden tribute chests!',
          vi: 'Đoàn sứ giả các nước chư hầu nối đuôi nhau bê rương vàng đầy ắp vào điện nộp cống!'
        },
        {
          num: 78, id: 'peace_partition_cake', title: 'Cắt Bánh Bản Đồ Gaul', tag: 'dip', dur: 4.5, col: '#be123c',
          en: 'Three victorious powers happily slice up the Gaul territory cake right at the table!',
          vi: 'Ba phe chiến thắng hớn hở vung kiếm chia nhau từng miếng bánh kem bản đồ xứ Gaul!'
        },
        {
          num: 79, id: 'temple_oracle', title: 'Điện Thờ Nhà Tiên Tri', tag: 'cul', dur: 4.5, col: '#7e22ce',
          en: 'Purple smoke swirls as the Oracle whispers: "Pay 50 gold for vague consulting advice!"',
          vi: 'Khói tím bốc nghi ngút, Nhà Tiên Tri phán lời huyền bí: "Nộp 50 vàng để nhận tư vấn mập mờ!"'
        },
        {
          num: 80, id: 'grand_library', title: 'Thư Viện Cổ Đại', tag: 'cul', dur: 4.5, col: '#9333ea',
          en: 'Scholars zoom across rolling ladders searching 10,000 scrolls for one legal tax loophole!',
          vi: 'Các học giả trượt thang vù vù lục tung 10.000 cuộn giấy cổ để tìm đúng một kẽ hở thuế!'
        }
      ];

      const RENDERERS = {
        // #71: map_frontline_sweep (Animated Crimson Frontline Sweeping Across Gaul Month by Month!)
        71(ctx, lt) {
          // Warm parchment sea backdrop
          const bg = ctx.createRadialGradient(W / 2, H / 2, 140, W / 2, H / 2, 1200);
          bg.addColorStop(0, '#c2ad83'); bg.addColorStop(1, '#7a6746');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          const sweep = smooth(0.2, 3.6, lt);
          const frontX = lerp(1140, 290, sweep);

          // Giant Gaul + Roman Heartland Polygon
          const territoryPts = [[240, 240], [1160, 175], [1640, 280], [1680, 770], [1080, 860], [260, 795]];
          ctx.save();
          ctx.beginPath();
          territoryPts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
          ctx.closePath();
          ctx.fillStyle = '#5e3ea6'; ctx.fill();

          // Clipped Animated Red Roman Annexation Sweep sliding Westward!
          ctx.save(); ctx.clip();
          ctx.fillStyle = '#b83333';
          ctx.beginPath();
          ctx.moveTo(frontX, 140);
          for (let y = 140; y <= 900; y += 35) {
            ctx.lineTo(frontX + Math.sin(y * 0.03 + lt * 6) * 28, y);
          }
          ctx.lineTo(W, 900); ctx.lineTo(W, 140); ctx.closePath();
          ctx.fill();

          // Diagonal stripe texture over conquered zone
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.16)'; ctx.lineWidth = 4;
          for (let d = frontX; d < W + 400; d += 36) {
            ctx.beginPath(); ctx.moveTo(d, 140); ctx.lineTo(d - 220, 900); ctx.stroke();
          }

          // Glowing Yellow-White Jagged Frontline Border!
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
          ctx.beginPath();
          for (let y = 140; y <= 900; y += 35) {
            const fx = frontX + Math.sin(y * 0.03 + lt * 6) * 28;
            if (y === 140) ctx.moveTo(fx, y); else ctx.lineTo(fx, y);
          }
          ctx.stroke();
          ctx.restore();

          // Thick outer border
          ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
          ctx.restore();

          // Combat Sparks & Mini Roman Spear Arrows pushing along the moving front!
          for (let i = 0; i < 4; i++) {
            const sy = 310 + i * 145;
            const fx = frontX + Math.sin(sy * 0.03 + lt * 6) * 24;
            ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(fx + 64, sy - 14); ctx.lineTo(fx + 64, sy + 14); ctx.lineTo(fx + 10, sy + 14); ctx.lineTo(fx + 10, sy + 28); ctx.lineTo(fx - 22, sy); ctx.lineTo(fx + 10, sy - 28); ctx.lineTo(fx + 10, sy - 14); ctx.closePath();
            ctx.fill(); ctx.stroke();
          }

          // Region Labels
          ctx.font = `900 48px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = INK;
          ctx.strokeText('ROME', 1410, 520); ctx.fillStyle = '#fef08a'; ctx.fillText('ROME', 1410, 520);
          if (sweep < 0.85) {
            ctx.strokeText('GAUL', 450, 520); ctx.fillStyle = '#e9d5ff'; ctx.fillText('GAUL', 450, 520);
          }

          // Top Calendar & Conquest Progress HUD
          const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
          const mIdx = Math.min(5, Math.floor(sweep * 6));
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 510, 44, 900, 96, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText(`MONTH: ${months[mIdx]} 201 AD`, 548, 86);
          ctx.textAlign = 'right'; ctx.fillStyle = '#4ade80';
          ctx.fillText(`GAUL ANNEXED: ${Math.round(sweep * 100)}%`, 1372, 86);
          ctx.fillStyle = '#1e293b'; rRect(ctx, 548, 102, 824, 20, 10); ctx.fill();
          ctx.fillStyle = '#dc2626'; rRect(ctx, 548, 102, 824 * sweep, 20, 10); ctx.fill();

          if (sweep >= 0.96) drawStamp(ctx, '100% GAUL CONQUERED! 🚩', W / 2, 520, popEase(clamp((lt - 3.55) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
        },

        // #72: map_wave_spread (Tiny "+2% SALT TAX" Spark -> Concentric Red Rebellion Shockwaves Across Provinces!)
        72(ctx, lt) {
          const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1200);
          bg.addColorStop(0, '#c2ad83'); bg.addColorStop(1, '#7a6746');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // 5 Provincial Polygons around central epicenter
          const provs = [
            { x: 960,  y: 520, r: 190, name: 'CAPUA',     tHit: 0.4 },
            { x: 540,  y: 350, r: 175, name: 'NORTH GAUL',tHit: 1.3 },
            { x: 1380, y: 340, r: 175, name: 'ILLYRIA',   tHit: 1.5 },
            { x: 520,  y: 720, r: 175, name: 'HISPANIA',  tHit: 2.1 },
            { x: 1410, y: 720, r: 175, name: 'SICILIA',   tHit: 2.3 }
          ];
          provs.forEach((p, i) => {
            const riot = lt >= p.tHit;
            // (Claude) rounded, natural province shapes with a sandy coast instead of hard hexagons
            const blob = () => { ctx.beginPath();
              for (let k = 0; k <= 48; k++) {
                const ang = (k / 48) * Math.PI * 2, rr = p.r * (1 + 0.1 * Math.sin(ang * 3 + i * 1.7) + 0.06 * Math.sin(ang * 7 + i * 2.9));
                const px = p.x + Math.cos(ang) * rr, py = p.y + Math.sin(ang) * rr * 0.72;
                if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              }
              ctx.closePath(); };
            ctx.lineJoin = 'round';
            blob(); ctx.strokeStyle = 'rgba(255, 248, 225, 0.55)'; ctx.lineWidth = 22; ctx.stroke();
            blob(); ctx.fillStyle = riot ? '#b91c1c' : '#4d7c0f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();

            ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = INK;
            ctx.strokeText(p.name, p.x, p.y + 42); ctx.fillStyle = '#ffffff'; ctx.fillText(p.name, p.x, p.y + 42);

            if (riot) {
              const rp = popEase(clamp((lt - p.tHit) / 0.25, 0, 1));
              ctx.save(); ctx.translate(p.x, p.y - 24); ctx.scale(rp, rp);
              ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              rRect(ctx, -96, -28, 192, 56, 12); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#dc2626'; ctx.font = `900 26px ${FONT}`; ctx.fillText('🔥 RIOT!!', 0, 10);
              ctx.restore();
            }
          });

          // Concentric Expanding Red Rebellion Shockwaves pulsing from Center!
          for (let w = 0; w < 5; w++) {
            const r = ((lt * 340 + w * 185) % 920) + 30;
            const alpha = clamp(1 - r / 950, 0, 1);
            ctx.strokeStyle = `rgba(220, 38, 38, ${(alpha * 0.85).toFixed(2)})`;
            ctx.lineWidth = 14 * alpha + 3;
            ctx.beginPath(); ctx.arc(960, 520, r, 0, Math.PI * 2); ctx.stroke();
          }

          // Top Banner: "SALT TAX +2%" -> "REBELLION VIRAL!"
          drawStamp(ctx, lt < 1.6 ? 'NEW POLICY: SALT TAX +2%' : 'UNREST GOING VIRAL!! 🔥', W / 2, 125, popEase(clamp(lt / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.03);
        },

        // #73: map_city_popup (Flat Map Perspective Tilted Plane -> 2.5D Pop-Up Storybook Rome Capital!)
        73(ctx, lt) {
          // Warm golden storybook parchment background
          const bg = ctx.createRadialGradient(W / 2, 460, 120, W / 2, 540, 1200);
          bg.addColorStop(0, '#fef3c7'); bg.addColorStop(1, '#a1865e');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Perspective-foreshortened Map Base Board (Trapezoid)
          ctx.fillStyle = '#c2ad83'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(290, 560); ctx.lineTo(1630, 560); ctx.lineTo(1820, 880); ctx.lineTo(100, 880); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Red Roman Province Patch on flat map
          ctx.fillStyle = '#b83333';
          ctx.beginPath(); ctx.ellipse(W / 2, 715, 480, 115, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // 3 Iconic 2.5D Pop-Up Buildings Folding UP from 0 -> 1 smoothly!
          const pCol = popEase(clamp((lt - 0.3) / 0.55, 0, 1));
          const pTem = popEase(clamp((lt - 0.9) / 0.55, 0, 1));
          const pAqu = popEase(clamp((lt - 1.5) / 0.55, 0, 1));

          // 1. Center-Back: Grand Colosseum Pop-Up!
          if (pCol > 0.01) {
            ctx.save(); ctx.translate(W / 2, 685); ctx.scale(1, pCol);
            ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            rRect(ctx, -235, -310, 470, 310, 36); ctx.fill(); ctx.stroke();
            // Arched tiers
            for (let row = 0; row < 3; row++) {
              for (let col = 0; col < 6; col++) {
                ctx.fillStyle = '#57534e';
                rRect(ctx, -195 + col * 68, -270 + row * 85, 42, 62, 20); ctx.fill(); ctx.stroke();
              }
            }
            ctx.restore();
          }

          // 2. Left: Marble Pantheon Temple Pop-Up!
          if (pTem > 0.01) {
            ctx.save(); ctx.translate(580, 730); ctx.scale(1, pTem);
            ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.fillRect(-135, -210, 270, 210); ctx.strokeRect(-135, -210, 270, 210);
            ctx.fillStyle = '#c2410c';
            ctx.beginPath(); ctx.moveTo(-160, -210); ctx.lineTo(0, -315); ctx.lineTo(160, -210); ctx.closePath(); ctx.fill(); ctx.stroke();
            for (let c = 0; c < 4; c++) { ctx.fillStyle = '#e7e5e4'; ctx.fillRect(-105 + c * 64, -205, 24, 200); ctx.strokeRect(-105 + c * 64, -205, 24, 200); }
            ctx.restore();
          }

          // 3. Right: Stone Aqueduct Pop-Up!
          if (pAqu > 0.01) {
            ctx.save(); ctx.translate(1340, 730); ctx.scale(1, pAqu);
            ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -155, -230, 310, 230, 10); ctx.fill(); ctx.stroke();
            for (let a = 0; a < 3; a++) {
              ctx.fillStyle = '#38bdf8'; rRect(ctx, -125 + a * 92, -165, 58, 165, 28); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }

          // Sparkles & Floating Capital Label Banner
          for (let s = 0; s < 14; s++) {
            const sy = 360 - ((lt * 80 + s * 45) % 240);
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(460 + s * 78, sy, 8 + Math.sin(lt * 8 + s) * 3, 0, Math.PI * 2); ctx.fill();
          }
          drawStamp(ctx, '★ ROME: CAPITAL LEVEL 5 ★', W / 2, 165, popEase(clamp((lt - 1.9) / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.03);
        },

        // #74: border_checkpoint (Roman Border Booth + Striped Gate + Guard Stamping Passport + Towering Luggage!)
        74(ctx, lt) {
          const stamped = lt >= 1.9;
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650);
          ctx.fillStyle = '#c2a278'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Border Welcome Signpost
          ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          rRect(ctx, 110, 115, 580, 145, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ROMAN BORDER CUSTOMS', 400, 175);
          ctx.fillStyle = '#fef08a'; ctx.font = `800 24px ${FONT}`; ctx.fillText('ALL LUGGAGE TAXED AT 20%', 400, 224);

          // Stone Customs Booth on Right
          ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 1340, 290, 380, 450, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; rRect(ctx, 1315, 240, 430, 66, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 30px ${FONT}`; ctx.fillText('PASSPORT CHECK', 1530, 282);

          // Red-White Striped Barrier Arm (lifts up after stamped!)
          ctx.save(); ctx.translate(1340, 560); ctx.rotate(stamped ? smooth(1.9, 2.5, lt) * 0.95 : 0);
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, -460, -14, 460, 28, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          for (let s = 0; s < 5; s++) ctx.fillRect(-420 + s * 88, -11, 40, 22);
          ctx.restore();

          // Sweating Merchant holding giant passport next to ridiculously tall pile of luggage!
          drawChar(ctx, { x: 650, y: 845, scale: 2.2, dir: 1, role: 'merchant', face: stamped ? 'panic' : 'sus', sweat: true, phase: lt });
          // Towering luggage pile behind merchant
          [[310, 745, 190, 95, '#92400e'], [330, 650, 160, 95, '#b45309'], [345, 565, 130, 85, '#d97706']].forEach(([lx, ly, lw, lh, col]) => {
            ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, lx, ly, lw, lh, 10); ctx.fill(); ctx.stroke();
          });

          // Border Guard stamping passport!
          drawChar(ctx, { x: 1180, y: 845, scale: 2.25, dir: -1, role: 'roman', weapon: 'stamp', face: 'troll', phase: lt * 2 });

          // Enlarged Parchment Passport floating in center
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 790, 260, 340, 220, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d4ed8'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('GAUL PASSPORT', 960, 315);
          ctx.fillStyle = INK; ctx.font = `700 22px ${FONT}`; ctx.fillText('Reason: "Just Visiting"', 960, 370);

          if (stamped) drawStamp(ctx, '20% TARIFF PAID! ✓', 960, 415, popEase(clamp((lt - 1.9) / 0.25, 0, 1)) * 0.85, '#dc2626', '#fef08a', -0.1);
          drawBubble(ctx, 1220, 470, 'That olive oil counts as carry-on!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 490);
        },

        // #75: spy_disguise_reveal (Shady Disguised Spy -> King Rips Off Giant Fake Beard -> SENATOR CASSIUS!)
        75(ctx, lt) {
          const ripT = 1.85, ripped = lt >= ripT;
          let sx = 0, sy = 0;
          if (ripped && lt < ripT + 0.3) {
            const a = 18 * (1 - (lt - ripT) / 0.3);
            sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 85) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Dramatic Spotlight Interrogation Hall
          const bg = ctx.createRadialGradient(W / 2, 420, 100, W / 2, 540, 1180);
          bg.addColorStop(0, '#334155'); bg.addColorStop(1, '#090d16');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#475569'; ctx.fillRect(0, 740, W, 340);

          // Bright Overhead Spotlight Cone on Suspect
          const cone = ctx.createLinearGradient(0, 0, 0, 820);
          cone.addColorStop(0, 'rgba(254, 240, 138, 0.38)'); cone.addColorStop(1, 'rgba(254, 240, 138, 0.04)');
          ctx.fillStyle = cone;
          ctx.beginPath(); ctx.moveTo(1060, 0); ctx.lineTo(1460, 0); ctx.lineTo(1640, 840); ctx.lineTo(880, 840); ctx.closePath(); ctx.fill();

          // Suspicious Emperor on Left leaning in -> yanking off fake beard!
          drawChar(ctx, { x: 640, y: 845, scale: 2.4, dir: 1, role: 'king', cape: true, face: ripped ? 'rage' : 'sus', phase: lt });

          // Suspect on Right: wearing giant fake beard -> REVEALS SENATOR CASSIUS!
          drawChar(ctx, {
            x: 1240, y: 845, scale: 2.4, dir: -1,
            role: 'senator',
            fakeBeard: !ripped,
            face: ripped ? 'terrified' : 'smug',
            sweat: ripped,
            phase: lt * 2,
            pose: ripped ? 'hop' : 'idle'
          });

          if (!ripped) {
            drawBubble(ctx, 1260, 390, 'Hello, I am totally normal Guy Incognito!', popEase(clamp((lt - 0.3) / 0.3, 0, 1)), 'down', 560);
          } else {
            const rt = lt - ripT;
            // Fake beard + sunglasses flying sideways through the air!
            ctx.save(); ctx.translate(1160 - rt * 420, 560 - rt * 220 + 480 * rt * rt); ctx.rotate(-rt * 7);
            ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();

            drawStamp(ctx, 'RIIIIP!! IT WAS CASSIUS!! 🕵️‍♂️', W / 2, 185, popEase(clamp(rt / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.05);
            drawBubble(ctx, 1260, 390, 'AND I WOULD HAVE GOTTEN AWAY WITH IT!!', popEase(clamp((rt - 0.3) / 0.25, 0, 1)), 'down', 580);
          }
          ctx.restore();
        },

        // #76: courier_race (Split-Screen Horse Courier Race! Top: Peace Order vs Bottom: Attack Order!)
        76(ctx, lt) {
          // Top Half: Roman Peace Courier (Sunlit Golden Road)
          const topSky = ctx.createLinearGradient(0, 0, 0, 320);
          topSky.addColorStop(0, '#0284c7'); topSky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = topSky; ctx.fillRect(0, 0, W, 320);
          ctx.fillStyle = '#c2a278'; ctx.fillRect(0, 320, W, 220);

          // Bottom Half: Rebel War Courier (Stormy Purple Dusk Road)
          const botSky = ctx.createLinearGradient(0, 540, 0, 820);
          botSky.addColorStop(0, '#3b0764'); botSky.addColorStop(1, '#9a3412');
          ctx.fillStyle = botSky; ctx.fillRect(0, 540, W, 280);
          ctx.fillStyle = '#57534e'; ctx.fillRect(0, 820, W, 260);

          // Horizontal Speed Lines in both lanes!
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 4;
          for (let i = 0; i < 16; i++) {
            const sx = ((W - lt * 1600 + hash01(i * 7.1) * W) % (W + 240) + (W + 240)) % (W + 240) - 120;
            const sy = i < 8 ? 90 + i * 50 : 610 + (i - 8) * 50;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 160, sy); ctx.stroke();
          }

          // Checkered Finish Line on Far Right of both lanes (x = 1690)
          for (let y = 0; y < H; y += 36) {
            ctx.fillStyle = (y / 36) % 2 === 0 ? '#ffffff' : '#18181b';
            ctx.fillRect(1690, y, 36, 36);
            ctx.fillStyle = (y / 36) % 2 === 1 ? '#ffffff' : '#18181b';
            ctx.fillRect(1726, y, 36, 36);
          }

          // Racing Progress (Neck-and-neck -> Roman Peace Courier pulls ahead at the photo finish!)
          const pRome = smooth(0, 3.6, lt);
          const pRebel = smooth(0, 3.6, lt) * 0.94 + Math.sin(lt * 3) * 0.03;

          const rx1 = lerp(240, 1680, pRome);
          const rx2 = lerp(240, 1630, pRebel);

          // Top Lane: Pre-baked Roman Courier Galloping
          stamp(ctx, 'courier_gallop', lt * 18, rx1, 475, 1.38, false);
          // Bottom Lane: Pre-baked Rival Courier Galloping
          stamp(ctx, 'courier_gallop', lt * 18 + 4, rx2, 925, 1.38, false);

          // Lane Labels Top-Left & Bottom-Left
          ctx.fillStyle = '#15803d'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, 42, 34, 480, 68, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('🕊️ ROME: "STOP WAR!"', 282, 78);

          ctx.fillStyle = '#7e22ce';
          rRect(ctx, 42, 574, 480, 68, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.fillText('⚔️ GAUL: "ATTACK NOW!"', 282, 618);

          // Thick Split-Screen Divider Bar
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(0, 528, W, 24); ctx.strokeRect(-4, 528, W + 8, 24);

          if (lt >= 3.3) drawStamp(ctx, 'PHOTO FINISH! PEACE ARRIVED FIRST! 🏁', W / 2, 540, popEase(clamp((lt - 3.3) / 0.25, 0, 1)), '#15803d', '#fef08a', -0.03);
        },

        // #77: vassal_tribute_parade (Pre-baked Vassals Hauling Gold Chests into Imperial Throne Hall!)
        77(ctx, lt) {
          const bg = ctx.createLinearGradient(0, 0, 0, 720);
          bg.addColorStop(0, '#f5ebe0'); bg.addColorStop(1, '#d6ccc2');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#a8a29e'; ctx.fillRect(0, 720, W, 360);

          // Grand red carpet running left -> right toward throne!
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          ctx.fillRect(0, 760, W, 160); ctx.strokeRect(-4, 760, W + 8, 160);

          // Golden Throne on Far Right with Money-Eyed Emperor tallying gold!
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 1510, 385, 250, 395, 22); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 1635, y: 745, scale: 2.25, dir: -1, role: 'king', cape: true, face: 'money', phase: lt * 1.5, pose: 'sit' });

          // Growing Mountain of Gold Tribute Chests stacked in front of throne!
          const pileCount = Math.min(6, 2 + Math.floor(lt * 1.1));
          for (let p = 0; p < pileCount; p++) {
            const px = 1260 + (p % 3) * 90, py = 745 - Math.floor(p / 3) * 58;
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, px - 42, py - 24, 84, 48, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(px, py - 24, 24, Math.PI, 0); ctx.fill(); ctx.stroke();
          }

          // 5 Pre-baked Vassal Envoys marching smoothly left -> right carrying overflowing gold chests!
          for (let i = 0; i < 5; i++) {
            const vx = ((i * 290 + lt * 165) % 1320) - 110;
            stamp(ctx, 'vassal_tribute', lt * 11 + i * 2, vx, 845 + (i % 2) * 20, 1.48, false);
          }

          // Floating +100 TRIBUTE badges!
          const totalGold = Math.round(lerp(150, 750, smooth(0.1, 4.0, lt)));
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 74, 52, 480, 114, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('ANNUAL VASSAL TRIBUTE', 108, 90);
          ctx.fillStyle = '#4ade80'; ctx.font = `900 48px ${FONT}`; ctx.fillText(`+${totalGold} GOLD`, 108, 142);

          drawStamp(ctx, 'PASSIVE INCOME UNLOCKED! 👑💰', W / 2 + 120, 165, popEase(clamp((lt - 0.6) / 0.3, 0, 1)), '#0d9488', '#fef08a', -0.04);
        },

        // #78: peace_partition_cake (3 Victorious Leaders Slicing Giant Frosting Map Cake of Gaul!)
        78(ctx, lt) {
          const sliced = lt >= 1.5;
          ctx.fillStyle = '#291713'; ctx.fillRect(0, 0, W, H);

          // Three Victorious Leaders standing around the banquet table wielding swords as cake knives!
          drawChar(ctx, { x: 420, y: 690, scale: 2.25, dir: 1, role: 'king', cape: true, weapon: 'sword', face: 'troll', phase: lt * 2, pose: 'slice' });
          drawChar(ctx, { x: W / 2, y: 625, scale: 2.15, dir: 1, role: 'roman', weapon: 'sword', face: 'proud', phase: lt * 2 + 0.3, pose: 'slice' });
          drawChar(ctx, { x: 1500, y: 690, scale: 2.25, dir: -1, role: 'egypt', weapon: 'sword', face: 'money', phase: lt * 2 + 0.6, pose: 'slice' });

          // Grand Banquet Table
          ctx.fillStyle = '#f5f0e6'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 210, 625, 1500, 265, 22); ctx.fill(); ctx.stroke();

          // GIANT FROSTED MAP CAKE OF GAUL splitting cleanly into 3 wedges at 1.5s!
          const sep = smooth(1.5, 2.3, lt) * 68;
          const slices = [
            { a0: -Math.PI * 0.85, a1: -Math.PI * 0.15, dx: 0, dy: -sep, col: '#dc2626', lbl: 'ROME 50%' },
            { a0: -Math.PI * 0.15, a1: Math.PI * 0.55,  dx: sep, dy: sep * 0.4, col: '#d97706', lbl: 'EGYPT 25%' },
            { a0: Math.PI * 0.55,  a1: Math.PI * 1.15,  dx: -sep, dy: sep * 0.4, col: '#2563eb', lbl: 'MARCUS 25%' }
          ];
          slices.forEach(sl => {
            ctx.save(); ctx.translate(W / 2 + sl.dx, 695 + sl.dy);
            // 3D cake sponge thickness
            ctx.fillStyle = '#fde68a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(0, 28); ctx.arc(0, 28, 225, sl.a0, sl.a1); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Colored territory frosting top
            ctx.fillStyle = sl.col;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 225, sl.a0, sl.a1); ctx.closePath(); ctx.fill(); ctx.stroke();
            const midA = (sl.a0 + sl.a1) / 2;
            ctx.fillStyle = '#ffffff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
            ctx.strokeText(sl.lbl, Math.cos(midA) * 125, Math.sin(midA) * 95); ctx.fillText(sl.lbl, Math.cos(midA) * 125, Math.sin(midA) * 95);
            ctx.restore();
          });

          // Tiny terrified Gaul rebel peeking from under the tablecloth!
          drawHead(ctx, { x: 460, y: 865, R: 38, role: 'rebel', face: 'panic', dir: 1, sweat: true });
          drawBubble(ctx, 510, 770, 'Hey!! That is MY country!!', popEase(clamp((lt - 2.0) / 0.3, 0, 1)), 'down', 420);

          drawStamp(ctx, 'PARTITION OF GAUL! 🍰🗺️', W / 2, 165, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#be123c', '#fef08a', -0.04);
        },

        // #79: temple_oracle (Opening of Culture Pack! Swirling Purple Smoke + Floating Oracle Consulting Fee!)
        79(ctx, lt) {
          // Mystical Starry Purple Temple of Delphi
          const bg = ctx.createRadialGradient(W / 2, 420, 90, W / 2, 540, 1200);
          bg.addColorStop(0, '#581c87'); bg.addColorStop(1, '#090514');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Glowing Marble Temple Pillars
          [220, 520, 1400, 1700].forEach(cx => {
            ctx.fillStyle = '#4c1d95'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 5;
            ctx.fillRect(cx - 44, 0, 88, 760); ctx.strokeRect(cx - 44, -6, 88, 766);
          });
          ctx.fillStyle = '#2e1065'; ctx.fillRect(0, 750, W, 330);

          // Bronze Incense Tripod Brazier emitting swirling neon-purple smoke!
          ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(850, 680); ctx.lineTo(1070, 680); ctx.lineTo(1020, 775); ctx.lineTo(900, 775); ctx.closePath(); ctx.fill(); ctx.stroke();

          for (let i = 0; i < 8; i++) {
            const u = (lt * 0.55 + i * 0.125) % 1;
            const sx = W / 2 + Math.sin(lt * 4 + i * 1.4) * (40 + u * 80);
            const sy = 670 - u * 440;
            ctx.save(); ctx.globalAlpha = (1 - u) * 0.58;
            ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#e879f9';
            ctx.beginPath(); ctx.arc(sx, sy, 36 + u * 55, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }

          // Floating Hooded Mystic Oracle hovering dramatically above the smoke!
          drawChar(ctx, { x: W / 2, y: 585, scale: 2.35, dir: -1, role: 'oracle', weapon: 'staff', phase: lt * 1.4, pose: 'float' });

          // Emperor on Left looking deadInside at the Oracle's consulting bill!
          drawChar(ctx, { x: 460, y: 845, scale: 2.25, dir: 1, role: 'king', cape: true, face: lt > 2.0 ? 'deadInside' : 'sus', sweat: lt > 2.0, phase: lt });

          if (lt < 2.0) {
            drawBubble(ctx, W / 2 + 240, 240, 'The stars say: "A great empire will fall..."', popEase(clamp((lt - 0.3) / 0.3, 0, 1)), 'left', 560);
          } else {
            drawBubble(ctx, W / 2 + 240, 240, 'That will be 50 GOLD consulting fee!', popEase(clamp((lt - 2.0) / 0.28, 0, 1)), 'left', 540);
            drawStamp(ctx, 'ORACLE CONSULTING: 50 GOLD 🔮', W / 2, 135, popEase(clamp((lt - 2.2) / 0.28, 0, 1)), '#7e22ce', '#fef08a', -0.04);
          }
        },

        // #80: grand_library (Towering Scroll Shelves + Zooming Rolling Ladders + Golden "TAX LOOPHOLE" Scroll!)
        80(ctx, lt) {
          // Warm Sunlit Great Library of Alexandria / Rome
          ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 0, W, 740);
          ctx.fillStyle = '#78350f'; ctx.fillRect(0, 740, W, 340);

          // 4 Towering Floor-to-Ceiling Wooden Bookshelves packed with 10,000 colored scrolls!
          const scrollCols = ['#fef3c7', '#fde68a', '#fed7aa', '#bae6fd', '#fbcfe8'];
          for (let row = 0; row < 5; row++) {
            const sy = 105 + row * 124;
            ctx.fillStyle = '#5c2c16'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.fillRect(60, sy + 72, W - 120, 24); ctx.strokeRect(60, sy + 72, W - 120, 24);
            for (let col = 0; col < 24; col++) {
              const sx = 88 + col * 74;
              ctx.fillStyle = scrollCols[(row * 7 + col) % scrollCols.length];
              ctx.strokeStyle = INK; ctx.lineWidth = 3;
              rRect(ctx, sx, sy + 14, 52, 56, 8); ctx.fill(); ctx.stroke();
            }
          }

          // Two Rolling Wooden Library Ladders zooming smoothly left <-> right!
          const l1X = 360 + Math.sin(lt * 2.2) * 210;
          const l2X = 1480 - Math.sin(lt * 1.9) * 220;
          [l1X, l2X].forEach((lx, idx) => {
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 10;
            ctx.beginPath(); ctx.moveTo(lx - 38, 760); ctx.lineTo(lx - 18, 95); ctx.moveTo(lx + 38, 760); ctx.lineTo(lx + 58, 95); ctx.stroke();
            ctx.lineWidth = 5;
            for (let r = 0; r < 8; r++) {
              const ry = 150 + r * 78;
              ctx.beginPath(); ctx.moveTo(lx - 36 + (7 - r) * 2.5, ry); ctx.lineTo(lx + 40 + (7 - r) * 2.5, ry); ctx.stroke();
            }
            // Pre-baked excited scholars perched on rolling ladders!
            stamp(ctx, 'scholar_read', lt * 12 + idx * 3, lx + 12, 465 + idx * 80, 1.25, idx === 1);
          });

          // Center Foreground: Scholar & Emperor holding up the GLOWING GOLDEN "TAX LOOPHOLE v1.0" Scroll!
          const found = lt >= 1.6;
          drawChar(ctx, { x: 760, y: 865, scale: 2.2, dir: 1, role: 'king', cape: true, face: found ? 'money' : 'sus', phase: lt * 2, pose: found ? 'cheer' : 'idle' });
          drawChar(ctx, { x: 1160, y: 865, scale: 2.15, dir: -1, role: 'scholar', weapon: 'scroll', face: 'delight', phase: lt * 2, pose: found ? 'cheer' : 'idle' });

          if (found) {
            const gp = popEase(clamp((lt - 1.6) / 0.32, 0, 1));
            ctx.save(); ctx.translate(W / 2, 420); ctx.scale(gp, gp);
            // Golden glow aura
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)'; ctx.beginPath(); ctx.arc(0, 0, 240, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
            rRect(ctx, -290, -88, 580, 176, 20); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText('📜 TAX LOOPHOLE FOUND!', 0, -14);
            ctx.fillStyle = '#15803d'; ctx.font = `900 32px ${FONT}`;
            ctx.fillText('RESEARCH +100%  ·  GOLD +250', 0, 44);
            ctx.restore();
          }

          drawStamp(ctx, 'GRAND IMPERIAL LIBRARY 📚', W / 2, 130, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#7e22ce', '#fef08a', -0.03);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Maps, borders & temples (Tập 8)',
  scenes: [
    { id: 'map_wave_spread', name_vi: 'Bản Đồ Sóng Phản Loạn', dur: 4.5,
      doc: 'You raise salt tax by 2%—and red rebellion shockwaves ripple across every province!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[72](ctx, t); } },
    { id: 'map_city_popup', name_vi: 'Bản Đồ Thành Phố 2.5D', dur: 4.5,
      doc: 'Rome unfolds off the flat parchment like a 3D pop-up book of marble wonders!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[73](ctx, t); } },
    { id: 'border_checkpoint', name_vi: 'Trạm Thu Thuế Biên Giới', dur: 4.5,
      doc: 'Welcome to Rome! Border guards stamp passports and slap a 20% luggage tariff!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[74](ctx, t); } },
    { id: 'spy_disguise_reveal', name_vi: 'Lột Râu Giả Lộ Nội Gián', dur: 4.5,
      doc: 'RIIIIP! Off comes the giant fake beard—it was Senator Cassius spying all along!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[75](ctx, t); } },
    { id: 'courier_race', name_vi: 'Đua Tốc Độ Đưa Thư', dur: 4.5,
      doc: 'Split-screen horse courier race: will the Peace Order beat the Attack Order in time?!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[76](ctx, t); } },
    { id: 'vassal_tribute_parade', name_vi: 'Đoàn Chư Hầu Nộp Cống', dur: 4.5,
      doc: 'Vassal kings parade into your throne hall hauling overflowing golden tribute chests!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[77](ctx, t); } },
    { id: 'temple_oracle', name_vi: 'Điện Thờ Nhà Tiên Tri', dur: 4.5,
      doc: 'Purple smoke swirls as the Oracle whispers: "Pay 50 gold for vague consulting advice!"',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[79](ctx, t); } },
    { id: 'grand_library', name_vi: 'Thư Viện Cổ Đại', dur: 4.5,
      doc: 'Scholars zoom across rolling ladders searching 10,000 scrolls for one legal tax loophole!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[80](ctx, t); } }
  ],
};
