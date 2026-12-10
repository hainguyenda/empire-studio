// engine/scenes/packs/culture_unrest_pack.mjs
// Empire Studio — from Gemini's "Tập 9 (Cảnh #81–#90)" page: real redraws of hidden template scenes (#81, #82, #83, #84, #85, #86, #87, #88, #89, #90).
// Drawing code below is the page's code, unchanged, except three layout fixes by Claude (marked "(Claude)"): torches
// are held out to the side instead of over the face, the exam bubble sits beside the king, the protest stamp is moved off him. Built-in texts can be replaced with params.texts.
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
      function drawFace(ctx, face, R, dir = 1, sweat = false, soot = false) {
        ctx.save();
        ctx.translate(dir * R * 0.1, 0);
        ctx.strokeStyle = soot ? '#f8fafc' : INK;
        ctx.fillStyle = soot ? '#f8fafc' : INK;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.26;

        if (face === 'soot' || soot) {
          // Giant blinking white eyes on black soot-covered face!
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.ellipse(exL, ey, R * 0.19, R * 0.22, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey, R * 0.19, R * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL, ey, R * 0.06, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.06, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2.6, R * 0.085);
          ctx.beginPath(); ctx.moveTo(-R * 0.2, my + R * 0.08); ctx.lineTo(R * 0.2, my + R * 0.08); ctx.stroke();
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
        } else if (face === 'deadInside' || face === 'sus' || face === 'sad') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.fill();
          if (face === 'sad') {
            ctx.beginPath(); ctx.arc(0, my + R * 0.24, R * 0.22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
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

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false, soot = false }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = soot ? '#27272a' : '#ffffff';
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.11);
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
        if (!soot) {
          ctx.save(); ctx.clip();
          ctx.fillStyle = 'rgba(180, 196, 222, 0.32)';
          ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.stroke();

        drawFace(ctx, face, R, dir, sweat, soot);

        // Cartoon frizzy exploded hair if soot!
        if (soot) {
          ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          for (let h = -3; h <= 3; h++) {
            const ang = -Math.PI / 2 + h * 0.32;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * R * 1.05, Math.sin(ang) * R * 1.02, R * 0.34, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
          }
          ctx.restore();
          return;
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
        } else if (role === 'roman' || role === 'gladiator') {
          ctx.fillStyle = role === 'gladiator' ? '#facc15' : '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = role === 'gladiator' ? '#d97706' : '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'inventor' || role === 'scholar' || role === 'senator') {
          // Wild Albert Einstein / Archimedes white hair puffs
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.arc(-R * 0.98, -R * 0.18, R * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.98, -R * 0.18, R * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'inventor') {
            ctx.beginPath(); ctx.arc(-R * 0.72, -R * 0.76, R * 0.28, 0, Math.PI * 2); ctx.arc(R * 0.72, -R * 0.76, R * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          if (role === 'scholar' || role === 'inventor') {
            ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.075);
            ctx.beginPath(); ctx.arc(-R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.arc(R * 0.26, -R * 0.08, R * 0.22, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (role === 'priest_red' || role === 'priest_blue') {
          ctx.fillStyle = role === 'priest_red' ? '#dc2626' : '#2563eb';
          ctx.beginPath(); ctx.moveTo(-R * 0.76, -R * 0.68); ctx.lineTo(0, -R * 1.75); ctx.lineTo(R * 0.76, -R * 0.68); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-R * 0.65, -R * 0.85, R * 1.3, R * 0.18);
        } else if (role === 'astronomer') {
          // Pointed starry blue wizard/astronomer hat!
          ctx.fillStyle = '#1e3a8a';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.58, R * 1.45, R * 0.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-R * 0.88, -R * 0.64); ctx.lineTo(0, -R * 2.1); ctx.lineTo(R * 0.88, -R * 0.64); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -R * 1.25, R * 0.16, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'towel') {
          // Bathhouse head towel wrap!
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.12, R * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, soot = false,
          weapon = 'none', shield = false, cape = false,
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
        } else if (pose === 'cheer' || pose === 'protest') {
          bob = -Math.abs(Math.sin(cyc)) * 13;
          legA = Math.sin(cyc) * 0.22; legB = -legA;
          armAng = -2.25 + Math.sin(cyc * 2) * 0.35;
        } else if (pose === 'write') {
          lean = 0.18 * dir;
          armAng = -0.15 + Math.sin(cyc * 4) * 0.28;
        } else if (pose === 'slash') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.12 + Math.sin(cyc) * 0.15) * dir;
          legA = 0.45; legB = -0.4;
          armAng = -1.3 + (Math.sin(cyc) + 1) * 1.1;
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

        let col = tunicCol || '#b91c1c', shade = '#7f1d1d';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'senator' || role === 'scholar' || role === 'inventor') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'priest_red') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'priest_blue') { col = '#2563eb'; shade = '#1e3a8a'; }
        else if (role === 'astronomer') { col = '#1e3a8a'; shade = '#0f172a'; }
        else if (role === 'towel') { col = '#ffffff'; shade = '#e2e8f0'; }
        else if (role === 'gladiator') { col = '#d97706'; shade = '#92400e'; }
        else if (role === 'citizen') { col = tunicCol || '#b45309'; shade = '#78350f'; }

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
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, soot });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'flag') {
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(hx, hy + 10); ctx.lineTo(hx + dir * 8, hy - 42); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(hx + dir * 8, hy - 42); ctx.lineTo(hx + dir * 40, hy - 32); ctx.lineTo(hx + dir * 8, hy - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (weapon === 'quill') {
          ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(hx, hy + 4); ctx.quadraticCurveTo(hx + dir * 14, hy - 22, hx + dir * 22, hy - 38); ctx.quadraticCurveTo(hx + dir * 4, hy - 24, hx, hy + 4); ctx.fill(); ctx.stroke();
        } else if (weapon === 'torch') {
          ctx.save(); ctx.translate(hx + dir * 24, hy + 6); ctx.rotate(0.3 * dir);   // (Claude) held out to the side, not in front of the face
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -34); ctx.stroke();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(0, -40, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -40, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (weapon === 'sword') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'slash' ? (armAng + 0.5) * dir : -0.6 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, 0, -4.5, dir * 48, 9, 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'flask') {
          ctx.fillStyle = '#22c55e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(hx + dir * 8, hy - 8, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 9 (3 SHEETS × 10 FRAMES = 30 FRAMES)
      // =========================================================================
      const SP_F = 10, SP_W = 210, SP_H = 210;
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
        bakeSprite('arena_crowd', '1. Colosseum Spectator Waving Flag (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#d97706', weapon: 'flag', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
        );
        bakeSprite('scholar_write', '2. Imperial Exam Scholar Scribbling Fast (10 frames)', (g, p) =>
          drawChar(g, { role: 'scholar', weapon: 'quill', face: 'panic', sweat: true, dir: 1, phase: p, pose: 'write' })
        );
        bakeSprite('mob_protest', '3. Furious Angry Mob Torch Protester (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#991b1b', weapon: 'torch', face: 'rage', dir: 1, phase: p, pose: 'protest' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#81 TO #90)
      // =========================================================================
      const SCENES = [
        {
          num: 81, id: 'inventor_workshop', title: 'Xưởng Nhà Phát Minh', tag: 'cul', dur: 4.5, col: '#7c3aed',
          en: 'Archimedes mixes two glowing potions to build a laser—KA-BOOM! Instant soot faces!',
          vi: 'Nhà phát minh trộn hai lọ hóa chất phát sáng định chế vũ khí—BÙM! Đen thui cả mặt lẫn tóc!'
        },
        {
          num: 82, id: 'colosseum_arena', title: 'Đấu Trường Colosseum', tag: 'cul', dur: 4.5, col: '#b45309',
          en: 'Twenty thousand roaring fans watch your giant royal thumb decide the gladiator fate!',
          vi: 'Hai vạn khán giả hò reo dõi theo bàn tay khổng lồ của Vua giơ ngón cái định đoạt đấu sĩ!'
        },
        {
          num: 83, id: 'printing_propaganda', title: 'Máy In Tuyên Truyền', tag: 'cul', dur: 4.5, col: '#991b1b',
          en: 'Your woodblock press cranks out viral smear posters across every brick wall in Rome!',
          vi: 'Máy in mộc bản chạy hết công suất, dán ngập áp phích dìm hàng Cassius lên khắp tường gạch!'
        },
        {
          num: 84, id: 'royal_academy', title: 'Trường Thi Khoa Cử', tag: 'cul', dur: 4.5, col: '#0369a1',
          en: 'Rows of sweating scholars scribble furiously before the giant imperial hourglass runs out!',
          vi: 'Từng hàng sĩ tử toát mồ hôi cắm cúi viết bài thi tốc độ trước khi đồng hồ cát khổng lồ cạn sạch!'
        },
        {
          num: 85, id: 'religious_schism', title: 'Chia Rẽ Giáo Hội', tag: 'cul', dur: 4.5, col: '#6d28d9',
          en: 'Two religious sects argue over hat colors—and lightning literally splits the marble floor!',
          vi: 'Hai phe giáo hội cãi nhau xem mũ đỏ hay mũ xanh mới chuẩn—và sét đánh nứt đôi cả sàn điện!'
        },
        {
          num: 86, id: 'astronomer_comet', title: 'Đài Thiên Văn Sao Chổi', tag: 'cul', dur: 4.5, col: '#1e1b4b',
          en: 'A blazing red comet streaks across the sky—instant -20 stability panic in the streets!',
          vi: 'Một ngôi sao chổi đỏ rực quét ngang bầu trời—lập tức tụt -20 ổn định vì dân hoảng loạn!'
        },
        {
          num: 87, id: 'bathhouse_gossip', title: 'Nhà Tắm Hơi Buôn Tin', tag: 'cul', dur: 4.5, col: '#0f766e',
          en: 'Inside the steamy Roman bathhouse, senators in towels quietly trade insider $ROME tips!',
          vi: 'Trong nhà tắm hơi La Mã bốc khói nghi ngút, các nghị sĩ quấn khăn lén phím kèo cổ phiếu $ROME!'
        },
        {
          num: 88, id: 'statue_unveil', title: 'Khánh Thành Tượng Vua', tag: 'cul', dur: 4.5, col: '#ca8a04',
          en: 'The crimson velvet curtain drops—revealing a hilariously lopsided marble statue of you!',
          vi: 'Tấm màn nhung đỏ kéo xuống đầy trang trọng—để lộ bức tượng vua tạc mặt lệch cực kỳ hài hước!'
        },
        {
          num: 89, id: 'angry_mob_gates', title: 'Đám Đông Đốt Đuốc', tag: 'civ', dur: 4.5, col: '#dc2626',
          en: 'Furious citizens wave torches and rattle your palace gates while you sweat on the balcony!',
          vi: 'Đám đông giận dữ giơ đuốc rung bần bật cổng hoàng cung trong khi Vua toát mồ hôi trên ban công!'
        },
        {
          num: 90, id: 'refugee_exodus', title: 'Đoàn Người Di Cư', tag: 'civ', dur: 4.5, col: '#b91c1c',
          en: 'Wagons roll out past the highway exit sign: "Now Leaving Rome — Taxes 60%!"',
          vi: 'Từng đoàn xe bò lặng lẽ rời đi ngang tấm biển báo đường cao tốc: "Rời Khỏi La Mã — Thuế 60%!"'
        }
      ];

      const RENDERERS = {
        // #81: inventor_workshop (Archimedes Mixing Glowing Potions -> KA-BOOM! -> Soot Faces & Frizzy Hair!)
        81(ctx, lt) {
          const boomT = 1.75, exploded = lt >= boomT;
          let sx = 0, sy = 0;
          if (exploded && lt < boomT + 0.45) {
            const a = 24 * (1 - (lt - boomT) / 0.45);
            sx = Math.sin(lt * 105) * a; sy = Math.cos(lt * 95) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Stone Workshop Interior + Chalkboard Formulas
          ctx.fillStyle = '#29201b'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#44403c'; ctx.fillRect(0, 720, W, 360);
          ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 10;
          rRect(ctx, 520, 75, 880, 295, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('E = MC²  ·  GREEK FIRE v3.0', W / 2, 185);
          ctx.fillStyle = '#4ade80'; ctx.font = `700 28px ${FONT}`;
          ctx.fillText('NOTE: DO NOT MIX GREEN + PURPLE!', W / 2, 265);

          // Inventor & Curious King behind Alchemy Workbench!
          drawChar(ctx, { x: 640, y: 765, scale: 2.3, dir: 1, role: 'king', cape: true, face: exploded ? 'soot' : 'sus', soot: exploded, phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 1280, y: 765, scale: 2.3, dir: -1, role: 'inventor', weapon: exploded ? 'none' : 'flask', face: exploded ? 'soot' : 'delight', soot: exploded, phase: lt * 2, pose: 'sit' });

          // Heavy Wooden Alchemy Bench
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 280, 645, 1360, 210, 16); ctx.fill(); ctx.stroke();

          if (!exploded) {
            // Two bubbling glowing flasks tilting toward center!
            const pour = smooth(0.4, boomT, lt);
            ctx.fillStyle = '#22c55e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(lerp(820, 935, pour), 585, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#a855f7';
            ctx.beginPath(); ctx.arc(lerp(1100, 985, pour), 585, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawBubble(ctx, 1340, 390, 'Watch this, 100% totally safe!', popEase(clamp((lt - 0.3) / 0.28, 0, 1)), 'down', 460);
          } else {
            const bt = lt - boomT;
            if (bt < 0.7) {
              // Giant Comic Explosion Starburst!
              const ep = popEase(clamp(bt / 0.2, 0, 1));
              ctx.save(); ctx.translate(W / 2, 540); ctx.scale(ep, ep);
              ctx.fillStyle = '#f97316'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
              ctx.beginPath();
              for (let i = 0; i < 24; i++) {
                const rad = i % 2 === 0 ? 440 : 255, ang = (i / 24) * Math.PI * 2;
                if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.72);
                else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.72);
              }
              ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fef08a'; ctx.font = `900 96px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText('KA-BOOM!!', 0, 0); ctx.fillText('KA-BOOM!!', 0, 0);
              ctx.restore();
            } else {
              // Rising dark smoke puffs from their frizzy soot heads!
              for (let s = 0; s < 6; s++) {
                const sy2 = 430 - ((bt * 95 + s * 45) % 210);
                ctx.fillStyle = 'rgba(24, 24, 27, 0.45)';
                ctx.beginPath(); ctx.arc((s % 2 === 0 ? 640 : 1280) + Math.sin(lt * 5 + s) * 20, sy2, 28, 0, Math.PI * 2); ctx.fill();
              }
              drawBubble(ctx, 640, 385, 'R&D budget is officially $0.', popEase(clamp((bt - 0.7) / 0.28, 0, 1)), 'down', 440);
            }
          }
          ctx.restore();
        },

        // #82: colosseum_arena (20 Pre-baked Cheering Fans + Gladiator Fight + Giant Royal Thumb UP/DOWN!)
        82(ctx, lt) {
          // Sunlit Roman Colosseum Sky & Arched Stone Tiers
          const sky = ctx.createLinearGradient(0, 0, 0, 420);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#fef08a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 420);

          // Colosseum Curved Stone Amphitheater Walls
          ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.fillRect(0, 210, W, 375); ctx.strokeRect(-4, 210, W + 8, 375);
          for (let a = 0; a < 14; a++) {
            ctx.fillStyle = '#57534e'; rRect(ctx, 35 + a * 138, 240, 86, 115, 42); ctx.fill(); ctx.stroke();
          }

          // 18 Pre-baked Roaring Colosseum Spectators waving crimson flags in 2 tiered rows!
          for (let i = 0; i < 18; i++) {
            const row = i < 9 ? 0 : 1;
            const sx = 120 + (i % 9) * 210 + (row === 1 ? 65 : 0);
            stamp(ctx, 'arena_crowd', lt * 14 + i * 1.4, sx, row === 0 ? 465 : 565, row === 0 ? 0.85 : 1.02, i > 4 && i < 9);
          }

          // Golden Sandy Arena Floor
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 580, W, 500);
          ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();

          // Two Gladiators clashing in arena sand!
          const lunge = Math.sin(lt * 8) * 35;
          drawChar(ctx, { x: 640 + lunge, y: 845, scale: 2.25, dir: 1, role: 'gladiator', weapon: 'sword', shield: true, face: 'rage', phase: lt * 2.5, pose: 'slash' });
          drawChar(ctx, { x: 1020 - lunge, y: 845, scale: 2.25, dir: -1, role: 'roman', weapon: 'sword', shield: true, face: 'angry', phase: lt * 2.5 + 0.4, pose: 'slash' });

          // GIANT ROYAL THUMB IN FOREGROUND RIGHT deciding UP -> DOWN! (Clean rRect!)
          const thumbsDown = lt >= 2.25;
          const rot = smooth(2.05, 2.45, lt) * Math.PI;
          ctx.save(); ctx.translate(1590, 580); ctx.rotate(rot);
          // Royal purple sleeve
          ctx.fillStyle = '#7e22ce'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 90, -74, 240, 148, 22); ctx.fill(); ctx.stroke();
          // Gold cuff
          ctx.fillStyle = '#facc15'; rRect(ctx, 64, -80, 42, 160, 10); ctx.fill(); ctx.stroke();
          // Giant cartoon fist + sticking-up thumb!
          ctx.fillStyle = '#ffffff';
          rRect(ctx, -105, -75, 175, 150, 36); ctx.fill(); ctx.stroke();
          // Thumb!
          rRect(ctx, -45, -185, 68, 130, 32); ctx.fill(); ctx.stroke();
          ctx.restore();

          drawStamp(ctx, thumbsDown ? 'THUMBS DOWN!! 👎🔥' : 'ARE YOU NOT ENTERTAINED?! 👍', W / 2 - 120, 150, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), thumbsDown ? '#dc2626' : '#15803d', '#fef08a', -0.04);
        },

        // #83: printing_propaganda (Woodblock Printing Press + Viral Smear Posters Slapping Brick Wall!)
        83(ctx, lt) {
          // Roman Brick Wall Alley Background
          ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, W, 740);
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)'; ctx.lineWidth = 4;
          for (let y = 0; y < 740; y += 64) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            for (let x = (y % 128 === 0 ? 0 : 60); x < W; x += 120) {
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
            }
          }
          ctx.fillStyle = '#57534e'; ctx.fillRect(0, 740, W, 340);

          // Wooden Printing Press on Left cranking furiously!
          const pressDown = Math.abs(Math.sin(lt * 7)) * 42;
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 90, 480, 340, 320, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#52525b'; ctx.fillRect(235, 290, 48, 220 + pressDown); ctx.strokeRect(235, 290, 48, 220 + pressDown);
          ctx.fillStyle = '#92400e'; rRect(ctx, 135, 490 + pressDown, 250, 42, 8); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 465, y: 825, scale: 1.95, dir: -1, role: 'king', cape: true, face: 'troll', phase: lt * 2 });

          // 4 Hilarious Propaganda Smear Posters slapping onto the brick wall sequentially!
          const posters = [
            { x: 760,  y: 265, rot: -0.05, t0: 0.35, head: 'CASSIUS EATS',   sub: 'PINEAPPLE PIZZA!' },
            { x: 1180, y: 245, rot: 0.06,  t0: 1.05, head: 'GAUL ARMY:',     sub: '0% WI-FI, 100% RATS' },
            { x: 1580, y: 280, rot: -0.04, t0: 1.75, head: 'EMPEROR APPROVED',sub: '10/10 BEST CEO EVER' },
            { x: 1140, y: 585, rot: 0.03,  t0: 2.45, head: 'PAY YOUR TAXES', sub: 'OR ELSE!! ★ SPQR' }
          ];
          posters.forEach(ps => {
            const p = popEase(clamp((lt - ps.t0) / 0.25, 0, 1));
            if (p <= 0.01) return;
            ctx.save(); ctx.translate(ps.x, ps.y); ctx.rotate(ps.rot); ctx.scale(p, p);
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -180, -115, 360, 230, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(ps.head, 0, -45);
            ctx.fillStyle = INK; ctx.font = `900 28px ${FONT}`; ctx.fillText(ps.sub, 0, 12);
            ctx.fillStyle = '#b45309'; ctx.font = `800 18px ${FONT}`; ctx.fillText('— PAID BY IMPERIAL PR DEPT —', 0, 72);
            ctx.restore();
          });

          drawStamp(ctx, 'IMPERIAL PROPAGANDA GOING VIRAL! 🗞️', W / 2, 115, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.03);
        },

        // #84: royal_academy (Civil Service Exam Hall + Pre-baked Scribbling Scholars + Giant Hourglass!)
        84(ctx, lt) {
          ctx.fillStyle = '#f5ebe0'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#c8b69e'; ctx.fillRect(0, 720, W, 360);

          // Top Banner: "IMPERIAL CIVIL SERVICE EXAM"
          ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          rRect(ctx, 430, 42, 1060, 86, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL CIVIL SERVICE EXAM · NO CHEATING!', W / 2, 98);

          // Giant Draining Hourglass in upper right corner!
          const sandLeft = clamp(1 - lt / 4.2, 0.05, 1);
          ctx.save(); ctx.translate(1690, 265);
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, -78, -110, 156, 20, 6); ctx.fill(); ctx.stroke();
          rRect(ctx, -78, 90, 156, 20, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath(); ctx.moveTo(-62, -90); ctx.lineTo(62, -90); ctx.lineTo(0, 0); ctx.lineTo(62, 90); ctx.lineTo(-62, 90); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308';
          ctx.beginPath(); ctx.moveTo(-55 * sandLeft, -90 * sandLeft); ctx.lineTo(55 * sandLeft, -90 * sandLeft); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-55 * (1 - sandLeft), 90); ctx.lineTo(55 * (1 - sandLeft), 90); ctx.lineTo(0, 90 - 80 * (1 - sandLeft)); ctx.closePath(); ctx.fill();
          ctx.restore();

          // 2 Rows of 8 Pre-baked Sweating Scholars furiously scribbling at wooden desks!
          for (let row = 0; row < 2; row++) {
            const dy = row === 0 ? 545 : 790;
            for (let col = 0; col < 4; col++) {
              const dx = 270 + col * 380;
              stamp(ctx, 'scholar_write', lt * 18 + (row * 4 + col) * 1.7, dx, dy, 1.25 + row * 0.22, false);
              // Wooden exam desk & scroll in front
              ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
              rRect(ctx, dx - 95, dy - 65, 220, 80, 10); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fef9c3'; rRect(ctx, dx - 40, dy - 75, 110, 22, 4); ctx.fill(); ctx.stroke();
            }
          }

          // Strict Emperor Proctor pacing across room!
          const procX = 320 + Math.sin(lt * 1.5) * 580 + 580;
          drawChar(ctx, { x: procX, y: 390, scale: 1.55, dir: Math.cos(lt * 1.5) > 0 ? 1 : -1, role: 'king', cape: true, face: 'sus', phase: lt * 1.8, pose: 'march' });
          drawBubble(ctx, procX + 300, 250, '2 minutes left!! Put quills down!', popEase(clamp((lt - 1.4) / 0.3, 0, 1)), 'left', 480);   // (Claude) beside the king, not over his face
        },

        // #85: religious_schism (Two Arguing Cleric Sects -> Giant Lightning Bolt Splits Marble Floor in Half!)
        85(ctx, lt) {
          const splitT = 1.6, split = lt >= splitT;
          let sx = 0, sy = 0;
          if (split && lt < splitT + 0.4) {
            const a = 22 * (1 - (lt - splitT) / 0.4);
            sx = Math.sin(lt * 105) * a; sy = Math.cos(lt * 95) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Split Temple Background: Warm Red Left vs Deep Blue Right!
          const sep = smooth(splitT, splitT + 0.7, lt) * 95;
          ctx.fillStyle = '#450a0a'; ctx.fillRect(0, 0, W / 2, 710);
          ctx.fillStyle = '#172554'; ctx.fillRect(W / 2, 0, W / 2, 710);

          // Marble Floor splitting apart into a glowing chasm!
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 710, W, 370);
          ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(0, 710, W / 2 - sep * 0.6, 370); ctx.strokeRect(-6, 710, W / 2 - sep * 0.6 + 6, 370);
          ctx.fillRect(W / 2 + sep * 0.6, 710, W / 2 - sep * 0.6, 370); ctx.strokeRect(W / 2 + sep * 0.6, 710, W / 2 - sep * 0.6 + 6, 370);

          // Left Red-Hat Priests vs Right Blue-Hat Priests yelling over silly dogma!
          [420, 660].forEach((px, i) => {
            drawChar(ctx, { x: px - sep, y: 830, scale: 2.15, dir: 1, role: 'priest_red', face: 'rage', phase: lt * 2.5 + i, pose: 'hop' });
          });
          [1260, 1500].forEach((px, i) => {
            drawChar(ctx, { x: px + sep, y: 830, scale: 2.15, dir: -1, role: 'priest_blue', face: 'rage', phase: lt * 2.5 + i, pose: 'hop' });
          });

          drawBubble(ctx, 540 - sep * 0.5, 430, 'THE SACRED HAT MUST BE RED!!', popEase(clamp((lt - 0.25) / 0.28, 0, 1)), 'down', 500);
          drawBubble(ctx, 1380 + sep * 0.5, 430, 'HERESY!! IT IS CLEARLY BLUE!!', popEase(clamp((lt - 0.85) / 0.28, 0, 1)), 'down', 500);

          // Giant Jagged Lightning Bolt cracking down the exact center at 1.6s!
          if (split && lt < splitT + 0.55) {
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18; ctx.lineJoin = 'miter';
            ctx.beginPath();
            ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2 - 55, 220); ctx.lineTo(W / 2 + 45, 360);
            ctx.lineTo(W / 2 - 48, 560); ctx.lineTo(W / 2 + 30, 740); ctx.lineTo(W / 2, 920);
            ctx.stroke();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 7; ctx.stroke();
          }

          if (split) drawStamp(ctx, 'THE GREAT SCHISM! ⚡ (-15 TRUST)', W / 2, 165, popEase(clamp((lt - splitT) / 0.25, 0, 1)), '#7e22ce', '#fef08a', -0.04);
          ctx.restore();
        },

        // #86: astronomer_comet (Starry Observatory + Blazing Red Comet + Panicking Peasants -20 STABILITY!)
        86(ctx, lt) {
          // Deep Night Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 700);
          sky.addColorStop(0, '#040612'); sky.addColorStop(0.65, '#1e1b4b'); sky.addColorStop(1, '#450a0a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 700);

          // Stars
          ctx.fillStyle = '#fef9c3';
          for (let i = 0; i < 65; i++) {
            ctx.beginPath(); ctx.arc(hash01(i * 3.7) * W, hash01(i * 8.1) * 520, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
          }

          // BLAZING CRIMSON COMET streaking dramatically across the night sky!
          const cp = smooth(0.15, 3.8, lt);
          const cx = lerp(1860, 320, cp), cy = lerp(90, 440, cp);
          const tailGrad = ctx.createLinearGradient(cx, cy, cx + 480, cy - 190);
          tailGrad.addColorStop(0, 'rgba(239, 68, 68, 0.95)'); tailGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)'); tailGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.strokeStyle = tailGrad; ctx.lineWidth = 68; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 460, cy - 180); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Hilltop Stone Observatory Tower & Brass Telescope on Left
          ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(90, 520, 380, 360); ctx.strokeRect(90, 520, 380, 360);
          // Brass Telescope aimed straight at comet!
          ctx.save(); ctx.translate(370, 520); ctx.rotate(-0.42);
          ctx.fillStyle = '#d97706'; rRect(ctx, -60, -24, 210, 48, 12); ctx.fill(); ctx.stroke();
          ctx.restore();
          drawChar(ctx, { x: 255, y: 555, scale: 1.85, dir: 1, role: 'astronomer', face: 'jawdrop', sweat: true, phase: lt });

          // City Street Below with Panicking Citizens running around!
          ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 700, W, 380);
          [780, 1120, 1460].forEach((px, i) => {
            drawChar(ctx, { x: px + Math.sin(lt * 8 + i * 2) * 95, y: 855, scale: 1.85, dir: i % 2 === 0 ? 1 : -1, role: 'citizen', tunicCol: '#b45309', face: 'panic', sweat: true, phase: lt * 3, pose: 'hop' });
          });

          drawBubble(ctx, 1140, 520, 'IT IS AN OMEN! SELL EVERYTHING!!', popEase(clamp((lt - 0.8) / 0.3, 0, 1)), 'down', 540);
          drawStamp(ctx, 'COMET SIGHTED! -20 STABILITY ☄️', W / 2 + 120, 165, popEase(clamp((lt - 0.45) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #87: bathhouse_gossip (Steamy Roman Marble Bathhouse + Senators in Towels Trading Insider $ROME Tips!)
        87(ctx, lt) {
          // Warm Marble Roman Bathhouse Interior
          ctx.fillStyle = '#e7dec8'; ctx.fillRect(0, 0, W, 620);
          [180, 560, 1360, 1740].forEach(cx => {
            ctx.fillStyle = '#f5f0e6'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.fillRect(cx - 42, 0, 84, 620); ctx.strokeRect(cx - 42, -4, 84, 624);
          });

          // Turquoise Heated Thermal Pool filling lower screen!
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(0, 580, W, 500);
          ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();

          // 3 Senators wearing white head towels soaking neck-deep in the steaming bath!
          drawChar(ctx, { x: 580, y: 785, scale: 2.25, dir: 1, role: 'towel', face: 'smug', phase: lt });
          drawChar(ctx, { x: 1020, y: 785, scale: 2.25, dir: -1, role: 'towel', face: 'troll', phase: lt + 0.3 });
          drawChar(ctx, { x: 1460, y: 785, scale: 2.25, dir: -1, role: 'king', face: 'sus', phase: lt + 0.6 });

          // Animated turquoise water surface covering chests + rubber ducky!
          ctx.fillStyle = 'rgba(8, 145, 178, 0.84)';
          ctx.beginPath(); ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 48) ctx.lineTo(x, 685 + Math.sin(x * 0.015 + lt * 4) * 10);
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

          // Cute Yellow Rubber Ducky bobbing on the bathwater!
          ctx.save(); ctx.translate(810, 725 + Math.sin(lt * 5) * 8);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(0, 0, 32, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(22, -16, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(35, -18); ctx.lineTo(50, -14); ctx.lineTo(35, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Billowing White Steam Clouds drifting upward!
          for (let i = 0; i < 12; i++) {
            const u = (lt * 0.35 + i * 0.11) % 1;
            ctx.save(); ctx.globalAlpha = (1 - u) * 0.38;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(160 + i * 160 + Math.sin(lt * 2 + i) * 28, 720 - u * 480, 48 + u * 55, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }

          drawBubble(ctx, 560, 355, 'Psst... buy $ROME calls before Friday!', popEase(clamp((lt - 0.35) / 0.3, 0, 1)), 'down', 520);
          drawBubble(ctx, 1080, 260, 'Heard Gaul is getting annexed!', popEase(clamp((lt - 1.55) / 0.3, 0, 1)), 'down', 480);
          drawStamp(ctx, 'BATHHOUSE INSIDER TRADING! 🛁📈', W / 2, 130, popEase(clamp((lt - 2.3) / 0.3, 0, 1)), '#0f766e', '#fef08a', -0.04);
        },

        // #88: statue_unveil (Crimson Velvet Curtain Drops -> Reveals Hilariously Derpy Lopsided Emperor Statue!)
        88(ctx, lt, p = {}) {
          const unveilT = 1.35, unveiled = lt >= unveilT, who = p.who || 'king', held = p.held_item || 'none';
          const sky = ctx.createLinearGradient(0, 0, 0, 660);
          sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 660);
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 660, W, 420);

          // Marble Pedestal in Center
          ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 770, 610, 380, 225, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#92400e'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center';
          { const pt = p.plaque_text ? String(p.plaque_text) : 'OUR GLORIOUS CEO'; if (ctx.measureText(pt).width <= 350) ctx.fillText(pt, W / 2, 725, 350); else globalThis.EMPIRE_FIT_TEXT(ctx, pt, W / 2, 722, 380, 150, { size: 30, color: '#92400e', pad: 18 }); }

          // Napoleonic episode + who "general": a proud white-marble Murat (plumed bicorne, one arm straight up holding a laundry bucket like a sword)
          const grand = who === 'general' && globalThis.EMPIRE_ERA === 'napoleonic';
          if (grand) {
            const M = '#ece9e6', SH = '#c9c4bf', CARVE = '#78716c';
            const limb = (pts, w) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [c, lw] of [[INK, w + 8], [M, w]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } };
            ctx.save(); ctx.translate(W / 2, 612); ctx.scale(1.08, 0.93); ctx.strokeStyle = INK; ctx.lineWidth = 6;
            limb([[-52, -220], [-108, -172], [-62, -128]], 24);                                   // hand on hip
            ctx.fillStyle = M; rRect(ctx, -44, -104, 32, 104, 8); ctx.fill(); ctx.stroke(); rRect(ctx, 12, -104, 32, 104, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = SH; rRect(ctx, -48, -34, 40, 34, 6); ctx.fill(); ctx.stroke(); rRect(ctx, 8, -34, 40, 34, 6); ctx.fill(); ctx.stroke();   // boots
            ctx.fillStyle = M; ctx.beginPath(); ctx.moveTo(-60, -235); ctx.lineTo(60, -235); ctx.lineTo(72, -84); ctx.lineTo(-72, -84); ctx.closePath(); ctx.fill(); ctx.stroke();   // coat
            ctx.strokeStyle = SH; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-50, -226); ctx.lineTo(52, -112); ctx.stroke();   // carved sash
            ctx.fillStyle = SH; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-64, -122, 128, 14); ctx.strokeRect(-64, -122, 128, 14);
            for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 58, -230, 22, 11, sx * 0.3, 0, Math.PI * 2); ctx.fillStyle = SH; ctx.fill(); ctx.stroke(); }   // epaulettes
            ctx.fillStyle = CARVE; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(-24, -210 + k * 24, 4, 0, Math.PI * 2); ctx.fill(); }
            // head, chin up, proud carved face
            ctx.fillStyle = M; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -284, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = CARVE; ctx.lineWidth = 5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-28, -306); ctx.lineTo(-8, -300); ctx.moveTo(8, -300); ctx.lineTo(28, -306); ctx.stroke();      // stern brows
            ctx.beginPath(); ctx.arc(-18, -290, 8, Math.PI * 1.05, Math.PI * 1.95); ctx.moveTo(26, -290); ctx.arc(18, -290, 8, Math.PI * 1.05, Math.PI * 1.95, false); ctx.stroke();   // eyes half shut, proud
            ctx.beginPath(); ctx.moveTo(-18, -258); ctx.quadraticCurveTo(0, -248, 20, -262); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-26, -270); ctx.quadraticCurveTo(-6, -276, 0, -268); ctx.quadraticCurveTo(6, -276, 26, -270); ctx.stroke();   // moustache
            // big carved plume, then the bicorne over its base
            ctx.lineWidth = 5; ctx.strokeStyle = INK;
            [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].forEach((ang, k) => { ctx.save(); ctx.translate(0, -352); ctx.rotate(ang); const L = 74 - Math.abs(ang) * 12;
              ctx.fillStyle = k % 2 ? SH : M; ctx.beginPath(); ctx.ellipse(0, -L, 17, L, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.strokeStyle = CARVE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -L * 1.8); ctx.lineTo(0, -6); ctx.stroke(); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 5; });
            ctx.fillStyle = M; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(-104, -304); ctx.quadraticCurveTo(-64, -392, 0, -372); ctx.quadraticCurveTo(64, -392, 104, -304); ctx.quadraticCurveTo(0, -336, -104, -304); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = SH; ctx.beginPath(); ctx.arc(0, -338, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // the raised arm, straight up, and the laundry bucket held high
            limb([[52, -222], [66, -330], [72, -428]], 24);
            ctx.save(); ctx.translate(72, -436); ctx.rotate(0.06);
            ctx.fillStyle = M; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(-72, -104); ctx.lineTo(72, -104); ctx.lineTo(54, 0); ctx.lineTo(-54, 0); ctx.closePath(); ctx.fill(); ctx.stroke();   // bucket body
            ctx.strokeStyle = SH; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-66, -74); ctx.lineTo(66, -74); ctx.moveTo(-60, -30); ctx.lineTo(60, -30); ctx.stroke();   // hoops
            ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-68, -78); ctx.lineTo(68, -78); ctx.moveTo(-62, -26); ctx.lineTo(62, -26); ctx.stroke();
            ctx.fillStyle = '#a8a29e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -104, 72, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // open mouth
            ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(0, -100, 56, 12, 0, 0, Math.PI); ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.beginPath(); ctx.ellipse(0, -104, 74, 70, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();   // handle
            ctx.strokeStyle = M; ctx.lineWidth = 6; ctx.stroke();
            for (const sx of [-74, 74]) { ctx.fillStyle = SH; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx * 0.98, -106, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
            ctx.fillStyle = M; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, -26, -8, 52, 26, 10); ctx.fill(); ctx.stroke();   // fist under the bucket
            ctx.strokeStyle = CARVE; ctx.lineWidth = 3; for (const fx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(fx, -6); ctx.lineTo(fx, 6); ctx.stroke(); }
            ctx.restore();
            ctx.restore();
          } else {
          // HILARIOUSLY DERPY LOPSIDED MARBLE STATUE OF THE EMPEROR!
          ctx.save(); ctx.translate(W / 2, 610);
          // Wonky tilted marble body
          ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(-75, 0); ctx.lineTo(-95, -210); ctx.lineTo(85, -195); ctx.lineTo(75, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Tiny mismatched arms
          ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-82, -165); ctx.lineTo(-145, -245); ctx.moveTo(78, -155); ctx.lineTo(135, -95); ctx.stroke();
          // Lumpy potato-shaped head!
          ctx.fillStyle = '#f5f5f4'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.ellipse(-8, -285, 88, 102, 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Goofy cross-eyed derp face!
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-42, -310, 22, 0, Math.PI * 2); ctx.arc(28, -268, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-32, -310, 7, 0, Math.PI * 2); ctx.arc(20, -268, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-36, -230); ctx.quadraticCurveTo(10, -205, 42, -238); ctx.stroke();
          if ((who === 'king' || who === 'you') && globalThis.EMPIRE_ERA === 'napoleonic') {
            // marble bicorne, slightly crooked
            ctx.fillStyle = '#d6d3d1'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(-115, -335); ctx.quadraticCurveTo(-70, -440, -8, -410); ctx.quadraticCurveTo(55, -440, 105, -335); ctx.quadraticCurveTo(-8, -365, -115, -335); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f5f5f4'; ctx.beginPath(); ctx.arc(-8, -395, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else if (who === 'king' || who === 'you') {
            // Crooked tiny crown slipping off side!
            ctx.fillStyle = '#e7e5e4';
            ctx.beginPath(); ctx.moveTo(15, -365); ctx.lineTo(40, -425); ctx.lineTo(78, -380); ctx.lineTo(105, -415); ctx.lineTo(95, -345); ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (who === 'general') {
            // marble bicorne buried under a ridiculous plume of feathers (the show-off marshal)
            ctx.fillStyle = '#e7e5e4'; ctx.lineWidth = 6;
            for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-40 + i * 22, -372); ctx.rotate(-0.6 + i * 0.3);
              ctx.beginPath(); ctx.ellipse(0, -34, 15, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
            ctx.fillStyle = '#d6d3d1';
            ctx.beginPath(); ctx.moveTo(-110, -330); ctx.quadraticCurveTo(-60, -430, -8, -402); ctx.quadraticCurveTo(50, -430, 100, -330); ctx.quadraticCurveTo(-8, -360, -110, -330); ctx.closePath(); ctx.fill(); ctx.stroke();
          } else {
            // plain bald marble head with a laurel band
            ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 9;
            ctx.beginPath(); ctx.ellipse(-8, -330, 74, 30, 0.22, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 7;
          }
          if (held === 'bucket') {
            // proudly raised marble laundry bucket
            ctx.save(); ctx.translate(-150, -262); ctx.rotate(-0.12); ctx.lineWidth = 6;
            ctx.fillStyle = '#e7e5e4';
            ctx.beginPath(); ctx.moveTo(-48, -70); ctx.lineTo(48, -70); ctx.lineTo(36, 10); ctx.lineTo(-36, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, -44); ctx.lineTo(44, -44); ctx.moveTo(-40, -16); ctx.lineTo(40, -16); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -70, 48, 12, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, -70, 52, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
            ctx.restore();
          } else if (held === 'sword') {
            ctx.save(); ctx.translate(-150, -250); ctx.rotate(-0.5); ctx.fillStyle = '#e7e5e4'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-8, -170); ctx.lineTo(0, -196); ctx.lineTo(8, -170); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            rRect(ctx, -34, -6, 68, 14, 5); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
          }

          // Giant Crimson Velvet Curtain dropping cleanly down when rope is pulled at 1.35s!
          const drop = smooth(unveilT, unveilT + 0.55, lt), cTop = grand ? 40 : 165;
          if (drop < 0.99) {
            ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            rRect(ctx, 735, lerp(cTop, 625, drop), 450, (grand ? 625 - cTop : 465) * (1 - drop), 28); ctx.fill(); ctx.stroke();
          }

          // Emperor on Left pulling velvet rope -> DEAD INSIDE at the statue!
          drawChar(ctx, { x: 480, y: 840, scale: 2.25, dir: 1, role: 'king', cape: true, face: unveiled ? 'deadInside' : 'proud', sweat: unveiled, phase: lt });
          // Nervous Sculptor on Right sweating bullets! (params.beside: a cast member stands at the statue's foot instead, looking up at it)
          const beside = p.beside && p.beside !== 'none' && globalThis.EMPIRE_DRAW_CAST ? p.beside : null;
          if (beside) { ctx.save(); ctx.translate(1300, 850); ctx.rotate(0.07); globalThis.EMPIRE_DRAW_CAST(ctx, { who: beside, x: 0, y: 0, scale: 2.15, dir: -1, face: p.beside_face || (unveiled ? 'proud' : 'sus'), phase: lt * 0.8, ...(unveiled ? { pose: 'pointup', weapon: 'none' } : {}) }); ctx.restore(); }
          else drawChar(ctx, { x: 1440, y: 840, scale: 2.1, dir: -1, role: 'citizen', tunicCol: '#78716c', face: 'panic', sweat: true, phase: lt * 2 });

          // Cheering crowd on edges
          stamp(ctx, 'arena_crowd', lt * 12, 165, 855, 1.3, false);
          stamp(ctx, 'arena_crowd', lt * 12 + 3, 1755, 855, 1.3, true);

          if (unveiled) {
            const bub = beside ? p.bubble : (p.bubble || 'Nailed the likeness, right boss?!');
            if (bub) drawBubble(ctx, beside ? 1330 : 1460, beside ? 420 : 460, String(bub), popEase(clamp((lt - unveilT - 0.35) / 0.28, 0, 1)), 'down', 480);
            drawStamp(ctx, p.stamp_text || 'WE PAID 500 GOLD FOR THIS?! 🗿', grand ? 470 : W / 2, grand ? 170 : 130, popEase(clamp((lt - unveilT - 0.5) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
          }
        },

        // #89: angry_mob_gates (Opening of Civil Crisis Pack! 14 Pre-baked Torch Protesters Rattling Palace Gates!)
        89(ctx, lt) {
          const rattle = Math.sin(lt * 26) * 6;
          // Stormy Fiery Dusk Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#1c0a0e'); sky.addColorStop(0.55, '#7f1d1d'); sky.addColorStop(1, '#ea580c');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

          // Grand Palace Wall + Upper Balcony where Emperor sweats bullets!
          ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(280, 95, 1360, 560); ctx.strokeRect(280, 95, 1360, 560);
          // Emperor peeking nervously over high balcony
          drawChar(ctx, { x: W / 2, y: 315, scale: 1.7, dir: 1, role: 'king', cape: true, face: 'terrified', sweat: true, phase: lt * 2 });
          ctx.fillStyle = '#e7e5e4'; rRect(ctx, 730, 295, 460, 86, 10); ctx.fill(); ctx.stroke();

          // Rattling Iron Palace Gates in center!
          ctx.save(); ctx.translate(rattle, 0);
          ctx.fillStyle = '#18181b'; ctx.fillRect(670, 415, 580, 290);
          ctx.fillStyle = '#52525b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          for (let gx = 690; gx <= 1220; gx += 48) { ctx.fillRect(gx, 415, 16, 290); ctx.strokeRect(gx, 415, 16, 290); }
          ctx.restore();

          // Cobblestone Plaza + 14 Pre-baked Furious Torch-Wielding Mob Protesters!
          ctx.fillStyle = '#3f3f46'; ctx.fillRect(0, 665, W, 415);
          for (let i = 0; i < 14; i++) {
            const row = i < 7 ? 0 : 1;
            const mx = 160 + (i % 7) * 265 + (row === 1 ? 85 : 0) + Math.sin(lt * 8 + i) * 14;
            stamp(ctx, 'mob_protest', lt * 14 + i * 1.3, mx, row === 0 ? 795 : 895, row === 0 ? 1.25 : 1.48, i % 7 >= 4);
          }

          // Angry protest signs rising from mob
          drawBubble(ctx, 480, 480, 'LOWER BREAD TAXES NOW!!', popEase(clamp((lt - 0.3) / 0.28, 0, 1)), 'down', 460);
          drawBubble(ctx, 1440, 480, 'WE WANT OUR BONUS!!', popEase(clamp((lt - 1.1) / 0.28, 0, 1)), 'down', 440);
          drawStamp(ctx, 'PALACE UNDER PROTEST! 🔥', 560, 150,   // (Claude) moved off the king on the balcony
            popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #90: refugee_exodus (Gray Cloudy Highway + Packed Wagons Rolling Past "NOW LEAVING ROME — TAXES 60%"!)
        90(ctx, lt) {
          // Overcast Gray-Blue Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 630);
          sky.addColorStop(0, '#334155'); sky.addColorStop(1, '#94a3b8');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 630);
          ctx.fillStyle = '#57534e'; ctx.fillRect(0, 630, W, 450);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 630); ctx.lineTo(W, 630); ctx.stroke();

          // Giant Wooden Highway Exit Signpost on Right!
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(1450, 310, 32, 370); ctx.strokeRect(1450, 310, 32, 370);
          ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
          rRect(ctx, 1140, 130, 650, 230, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('NOW LEAVING ROME ➔', 1465, 210);
          ctx.fillStyle = '#fef08a'; ctx.font = `900 36px ${FONT}`;
          ctx.fillText('REASON: TAXES 60%!', 1465, 285);

          // 3 Loaded Wooden Carts & Sad Citizen Families trekking left -> right out of Rome!
          const span = W + 620;
          [0, 1, 2].forEach(i => {
            const wx = ((i * 780 + lt * 155) % span) - 280;
            // Wooden Wagon piled with furniture & crates
            ctx.save(); ctx.translate(wx, 805 + Math.sin(lt * 10 + i) * 3);
            ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, -140, -145, 230, 88, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#d97706'; rRect(ctx, -110, -205, 145, 65, 8); ctx.fill(); ctx.stroke();
            // Wagon wheels spinning
            [-90, 50].forEach(ox => {
              ctx.save(); ctx.translate(ox, -42); ctx.rotate(lt * 5);
              ctx.fillStyle = '#5c4033'; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(38, 0); ctx.moveTo(0, -38); ctx.lineTo(0, 38); ctx.stroke();
              ctx.restore();
            });
            ctx.restore();
            // Sad citizen pulling wagon
            drawChar(ctx, { x: wx + 175, y: 840, scale: 1.85, dir: 1, role: 'citizen', tunicCol: i === 1 ? '#475569' : '#92400e', face: 'sad', phase: lt * 1.4 + i * 0.4, pose: 'march' });
          });

          // Live Population Dropping HUD Top-Left!
          const pop = Math.round(lerp(120000, 74500, smooth(0.1, 4.0, lt)));
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          rRect(ctx, 64, 54, 480, 118, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('ROME POPULATION', 98, 92);
          ctx.fillStyle = '#f87171'; ctx.font = `900 46px ${FONT}`; ctx.fillText(`${pop.toLocaleString()} ▼`, 98, 144);

          drawStamp(ctx, 'MASS TAX EXODUS! 🚶‍♂️📦', W / 2 - 140, 295, popEase(clamp((lt - 0.6) / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.04);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Culture & unrest (Tập 9)',
  scenes: [
    { id: 'inventor_workshop', name_vi: 'Xưởng Nhà Phát Minh', dur: 4.5,
      doc: 'Archimedes mixes two glowing potions to build a laser—KA-BOOM! Instant soot faces!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[81](ctx, t); } },
    { id: 'colosseum_arena', name_vi: 'Đấu Trường Colosseum', dur: 4.5,
      doc: 'Twenty thousand roaring fans watch your giant royal thumb decide the gladiator fate!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[82](ctx, t); } },
    { id: 'printing_propaganda', name_vi: 'Máy In Tuyên Truyền', dur: 4.5,
      doc: 'Your woodblock press cranks out viral smear posters across every brick wall in Rome!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[83](ctx, t); } },
    { id: 'royal_academy', name_vi: 'Trường Thi Khoa Cử', dur: 4.5,
      doc: 'Rows of sweating scholars scribble furiously before the giant imperial hourglass runs out!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[84](ctx, t); } },
    { id: 'religious_schism', name_vi: 'Chia Rẽ Giáo Hội', dur: 4.5,
      doc: 'Two religious sects argue over hat colors—and lightning literally splits the marble floor!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[85](ctx, t); } },
    { id: 'astronomer_comet', name_vi: 'Đài Thiên Văn Sao Chổi', dur: 4.5,
      doc: 'A blazing red comet streaks across the sky—instant -20 stability panic in the streets!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[86](ctx, t); } },
    { id: 'bathhouse_gossip', name_vi: 'Nhà Tắm Hơi Buôn Tin', dur: 4.5,
      doc: 'Inside the steamy Roman bathhouse, senators in towels quietly trade insider $ROME tips!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[87](ctx, t); } },
    { id: 'statue_unveil', name_vi: 'Khánh Thành Tượng Vua', dur: 4.5,
      doc: 'The crimson velvet curtain drops, revealing a hilariously lopsided marble statue; params: who (king|you = crown, or a marble bicorne in a Napoleonic episode; general = feathered bicorne, anyone else = laurel band), held_item (none|bucket|sword) in the raised arm, beside (a cast key, e.g. "general" = Murat: that person stands at the statue\'s foot looking up and pointing at it instead of the sculptor), beside_face, bubble (said by the person beside, or by the sculptor), plaque_text (carved on the pedestal), stamp_text. In a Napoleonic episode who "general" = a proud white-marble Murat with a big carved plume on his bicorne, one arm straight up holding a laundry bucket.',
      params: { who: 'king', held_item: 'none' }, render: (ctx, t, p) => { ready(); RENDERERS[88](ctx, t, p || {}); } },
    { id: 'angry_mob_gates', name_vi: 'Đám Đông Đốt Đuốc', dur: 4.5,
      doc: 'Furious citizens wave torches and rattle your palace gates while you sweat on the balcony!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[89](ctx, t); } },
    { id: 'refugee_exodus', name_vi: 'Đoàn Người Di Cư', dur: 4.5,
      doc: 'Wagons roll out past the highway exit sign: "Now Leaving Rome — Taxes 60%!"',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[90](ctx, t); } }
  ],
};
