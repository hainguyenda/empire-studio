// engine/scenes/packs/office_ui_pack.mjs
// Empire Studio — from Gemini's "Tập 3 (Cảnh #21–#30)" page: its #29 and #30 are real redraws of two hidden
// template scenes (imperial_email_inbox, kingdom_calendar). Drawing code below is the page's code, unchanged.
// Built-in texts can be replaced per line with params.texts { "TEXT SHOWN": "NEW TEXT" }.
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
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 28, pad: 54, min: 210, bh: 74, shrink: true })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y); ctx.scale(pop, pop);
        ctx.font = `900 28px ${FONT}`;
        const bw = Math.min(maxW, Math.max(210, ctx.measureText(text).width + 54));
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
      function drawFace(ctx, face, R, dir = 1, opts = {}) {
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
        } else if (face === 'terrified' || face === 'panic' || face === 'wail') {
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.6, R * 0.085);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.ellipse(0, my + R * 0.13, R * 0.24, R * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (face === 'wail') {
            ctx.fillStyle = '#60a5fa';
            ctx.fillRect(exL - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.38);
            ctx.fillRect(exR - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.38);
          }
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
        } else if (face === 'darting') {
          const d = opts.dart || 0;
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.ellipse(exL, ey, R * 0.19, R * 0.14, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey, R * 0.19, R * 0.14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL + d * R * 0.09, ey, R * 0.065, 0, Math.PI * 2); ctx.arc(exR + d * R * 0.09, ey, R * 0.065, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-R * 0.18, my + R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.22, my); ctx.stroke();
        } else if (face === 'deadInside') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08); ctx.stroke();
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13);
            ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13);
            ctx.stroke();
          });
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.22, my + R * 0.08); ctx.stroke();
        } else {
          // proud / delight
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        if (opts.glasses) {
          ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, R * 0.08);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.38)';
          rRect(ctx, exL - R * 0.2, ey - R * 0.15, R * 0.4, R * 0.3, 6); ctx.fill(); ctx.stroke();
          rRect(ctx, exR - R * 0.2, ey - R * 0.15, R * 0.4, R * 0.3, 6); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(exL + R * 0.2, ey); ctx.lineTo(exR - R * 0.2, ey); ctx.stroke();
        }

        if (opts.sweat) {
          ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.06);
          ctx.beginPath(); ctx.moveTo(R * 0.56, -R * 0.48);
          ctx.quadraticCurveTo(R * 0.72, -R * 0.18, R * 0.56, -R * 0.12);
          ctx.quadraticCurveTo(R * 0.4, -R * 0.18, R * 0.56, -R * 0.48);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false, glasses = false, dart = 0 }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);

        if (role === 'plague') {
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.1);
          ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(dir * R * 0.48, -R * 0.22);
          ctx.quadraticCurveTo(dir * R * 1.45, -R * 0.08, dir * R * 1.75, R * 0.32);
          ctx.quadraticCurveTo(dir * R * 1.15, R * 0.42, dir * R * 0.42, R * 0.35);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(dir * R * 0.3, -R * 0.14, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(dir * R * 0.24, -R * 0.21, R * 0.07, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.55, R * 0.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          rRect(ctx, -R * 0.78, -R * 1.52, R * 1.56, R * 0.84, 9); ctx.fill(); ctx.stroke();
          ctx.restore();
          return;
        }

        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.11);
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(180, 196, 222, 0.32)';
        ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.stroke();

        drawFace(ctx, face, R, dir, { sweat, glasses, dart });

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
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'german') {
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'hood') {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(0, -R * 0.08, R * 1.18, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(R * 1.05, R * 0.78); ctx.lineTo(R * 0.68, R * 0.45);
          ctx.arc(0, 0, R * 0.78, 0.2, Math.PI - 0.2, true);
          ctx.lineTo(-R * 1.05, R * 0.78); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, glasses = false, dart = 0,
          prop = 'none', phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        if (pose === 'spin') {
          ctx.translate(0, -68);
          ctx.rotate(phase * Math.PI * 2);
          ctx.translate(0, 68);
        }

        const torsoW = 24, torsoH = 46, legLen = 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * 15;
          lean = Math.sin(cyc) * 0.1;
          legA = Math.sin(cyc) * 0.55; legB = -Math.sin(cyc) * 0.55;
          armAng = -0.25 + Math.sin(cyc) * 0.35;
        } else if (pose === 'kick') {
          bob = -8; lean = -0.22 * dir; legA = -1.35 * dir; legB = 0.25 * dir; armAng = -1.1;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.22; legB = -Math.sin(cyc) * 0.22;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'wave') {
          bob = Math.sin(cyc) * -2;
          armAng = -2.1 + Math.sin(cyc * 2.5) * 0.45;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        if (pose !== 'spin') {
          ctx.fillStyle = 'rgba(15, 10, 14, 0.22)';
          ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        const drawLeg = (ang, ox, giantBoot = false) => {
          const hx = ox, hy = hipY + 2;
          const fx = hx + Math.sin(ang) * (giantBoot ? legLen * 1.45 : legLen);
          const fy = giantBoot ? hy + Math.cos(ang) * legLen * 1.15 : Math.min(0, hy + Math.cos(ang) * legLen);
          ctx.strokeStyle = INK; ctx.lineWidth = giantBoot ? 10 : 7.4;
          ctx.beginPath(); ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.sin(ang) * legLen * 0.55 + dir * 3, hy + Math.cos(ang) * legLen * 0.55);
          ctx.lineTo(fx, fy);
          if (!giantBoot) ctx.lineTo(fx + dir * 11, fy);
          ctx.stroke();
          if (giantBoot) {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(fx + dir * 12, fy, 20, 14, -0.2 * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        };
        drawLeg(legB, -dir * 6, false);
        drawLeg(legA, dir * 6, pose === 'kick');

        ctx.save();
        ctx.translate(0, hipY); ctx.rotate(lean);

        let col = tunicCol || '#b91c1c', shade = '#7f1d1d';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'plague' || role === 'hood') { col = '#1e293b'; shade = '#0f172a'; }
        else if (role === 'citizen') { col = tunicCol || '#d97706'; shade = '#92400e'; }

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

        if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'citizen') {
          ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.58, -torsoH * 0.86); ctx.lineTo(torsoW * 0.58, -torsoH * 0.22); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, glasses, dart });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (prop === 'sack') {
          ctx.save(); ctx.translate(hx + dir * 10, hy + 6);
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.ellipse(0, 12, 22, 24, 0.15 * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('$', 0, 14);
          ctx.restore();
        } else if (role === 'plague') {
          ctx.save(); ctx.translate(hx + dir * 10, hy + 14);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.36)';
          ctx.beginPath(); ctx.arc(0, 6, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, -10, -8, 20, 26, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 3 (3 SHEETS × 10 FRAMES = 30 FRAMES)
      // =========================================================================
      const SP_F = 10, SP_W = 190, SP_H = 190;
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
        bakeSprite('citizen_gold', '1. Triumph Citizen Gold Tunic (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#d97706', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
        );
        bakeSprite('citizen_blue', '2. Triumph Citizen Blue Tunic (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#2563eb', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
        );
        bakeSprite('plague_walk', '3. Plague Doctor Lantern Hop-Walk (10 frames)', (g, p) =>
          drawChar(g, { role: 'plague', dir: 1, phase: p, pose: 'hop' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#21 TO #30)
      // =========================================================================
      const SCENES = [
        {
          num: 21, id: 'gag_cutaway', title: 'Sân Khấu Hài Cắt Nhanh', isNew: false, dur: 4.5, col: '#15803d',
          en: 'Senator Cassius immediately receives a complimentary one-way boot to nowhere!',
          vi: 'Nghị sĩ Cassius lập tức nhận ngay một cú đá "điều chuyển công tác" bay thẳng lên trời!'
        },
        {
          num: 22, id: 'royal_group_chat', title: 'Nhóm Chat Hoàng Đế', isNew: false, dur: 4.5, col: '#2563eb',
          en: 'You open the imperial group chat, and Persia (20,000 riders) is already typing...',
          vi: 'Bạn vừa mở nhóm chat các hoàng đế, Ba Tư (2 vạn kỵ binh) đã hiện "đang soạn tin..."!'
        },
        {
          num: 23, id: 'treasury_vault', title: 'Hầm Kho Bạc', isNew: false, dur: 4.5, col: '#b45309',
          en: 'Day 1 broke moth vault versus post-audit mountains of gleaming Roman gold!',
          vi: 'Kho bạc ngày đầu chỉ có bướm đêm bay ra—và sau khi kiểm toán thì núi vàng ngập trần!'
        },
        {
          num: 24, id: 'spy_alley', title: 'Hẻm Tối Mật Mưu', isNew: false, dur: 4.0, col: '#4338ca',
          en: 'In a dark alley behind the Senate, Cassius secretly leaks your war plans.',
          vi: 'Trong con hẻm tối sau Nghị viện, Cassius lén tuồn mật kế hoạch tác chiến lấy túi vàng.'
        },
        {
          num: 25, id: 'dungeon_exile', title: 'Ngục Tối & Đảo Lưu Đày', isNew: false, dur: 4.5, col: '#0f766e',
          en: 'First you put traitors in a cell on PIP, then exile them to a tiny palm island.',
          vi: 'Đầu tiên nhốt kẻ phản bội vào ngục theo dõi KPI, rồi lưu đày luôn ra đảo dừa tí hon.'
        },
        {
          num: 26, id: 'tech_blueprint', title: 'Bản Vẽ Cải Cách', isNew: false, dur: 4.5, col: '#0369a1',
          en: 'Time to upgrade Rome: stone aqueducts, onagers, and automated Tax ERP v2.0!',
          vi: 'Đến lúc nâng cấp La Mã: cầu dẫn nước, máy bắn đá và hệ thống phần mềm thu thuế ERP v2.0!'
        },
        {
          num: 27, id: 'disaster_crisis', title: 'Thiên Tai & Dịch Bệnh', isNew: false, dur: 4.5, col: '#7e22ce',
          en: 'Just when profits peak, storms, locusts, and plague trigger total server outage!',
          vi: 'Đúng lúc doanh thu lập đỉnh thì bão lớn, châu chấu và dịch bệnh ập tới làm sập toàn hệ thống!'
        },
        {
          num: 28, id: 'victory_triumph', title: 'Diễu Hành Khải Hoàn', isNew: false, dur: 4.5, col: '#b91c1c',
          en: "Rome throws a golden triumph parade—right before next quarter's quota drops!",
          vi: 'Cả thành La Mã tổ chức diễu hành khải hoàn xe ngựa vàng—ngay trước khi chỉ tiêu quý mới ập về!'
        },
        {
          num: 29, id: 'imperial_email_inbox', title: 'Hòm Thư Chiếu Chỉ (Gmail)', isNew: true, dur: 4.5, col: '#dc2626',
          en: 'Your parchment inbox hits 999+ urgent war decrees before your morning coffee!',
          vi: 'Chưa kịp uống xong ngụm cà phê sáng, hòm thư chiếu chỉ đã nhảy 999+ thông báo khẩn cấp!'
        },
        {
          num: 30, id: 'kingdom_calendar', title: 'Lịch Tuần Hoàng Đế', isNew: true, dur: 4.5, col: '#1d4ed8',
          en: 'Monday: Civil War. Tuesday: Plague Sync. Friday 4:59 PM: Quick Senate Chat!',
          vi: 'Thứ Hai: Nội chiến. Thứ Ba: Họp dịch bệnh. 4:59 chiều thứ Sáu: "Họp nhanh 5 phút" với Nghị viện!'
        }
      ];

      const RENDERERS = {
        // #21: gag_cutaway
        21(ctx, lt) {
          const kickT = 2.1;
          let sx = 0, sy = 0;
          if (lt >= kickT && lt < kickT + 0.35) {
            const a = 22 * (1 - (lt - kickT) / 0.35);
            sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 80) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          ctx.fillStyle = '#bae6fd'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 770, W, 310);
          ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 770); ctx.lineTo(W, 770); ctx.stroke();

          if (lt >= 2.4) {
            const cp = popEase(clamp((lt - 2.4) / 0.32, 0, 1));
            ctx.save(); ctx.translate(470, 385); ctx.scale(cp, cp);
            ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 14;
            rRect(ctx, -350, -160, 700, 320, 16); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef9c3'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText('OFFICE RULE #1:', 0, -45);
            ctx.fillStyle = '#ffffff'; ctx.font = `900 44px ${FONT}`;
            ctx.fillText('NEVER TOUCH THE GOLD', 0, 38);
            ctx.restore();
          }

          if (lt < kickT) {
            const cx = lerp(1580, 1210, smooth(0, 1.25, lt));
            drawChar(ctx, { x: cx, y: 770, scale: 2.35, dir: -1, role: 'senator', face: 'smug', prop: 'sack', phase: lt < 1.25 ? lt * 2.2 : 0, pose: lt < 1.25 ? 'hop' : 'idle' });
            drawBubble(ctx, cx - 30, 410, 'Just a clerical error, boss!', popEase(clamp((lt - 0.35) / 0.25, 0, 1)), 'down', 480);
          } else {
            const ft = lt - kickT;
            if (ft < 1.15) {
              const u = ft / 1.15;
              drawChar(ctx, { x: lerp(1210, 1740, u), y: lerp(720, 130, u), scale: lerp(2.3, 0.2, u), dir: -1, role: 'senator', face: 'ko', phase: ft * 4, pose: 'spin' });
            } else {
              const st = ft - 1.15, sr = 42 * Math.exp(-st * 2.2) + 12;
              ctx.save(); ctx.translate(1740, 130); ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              ctx.beginPath();
              for (let k = 0; k < 8; k++) {
                const rad = k % 2 === 0 ? sr : sr * 0.32, ang = (k / 8) * Math.PI * 2;
                if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
                else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
              }
              ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.fillStyle = INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('DING!', 0, 68);
              ctx.restore();
            }
          }

          if (lt >= 0.95) {
            const kx = lerp(220, 1020, smooth(0.95, kickT, lt));
            const isKick = lt >= kickT && lt < kickT + 0.65;
            drawChar(ctx, { x: kx, y: 770, scale: 2.4, dir: 1, role: 'king', face: lt >= kickT + 0.7 ? 'proud' : 'rage', phase: lt < kickT ? (lt - 0.95) * 3 : 0, pose: isKick ? 'kick' : (lt < kickT ? 'hop' : 'idle') });
          }

          if (lt >= kickT && lt < kickT + 0.9) {
            const pop = popEase(clamp((lt - kickT) / 0.18, 0, 1));
            ctx.save(); ctx.translate(1150, 550); ctx.scale(pop, pop);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath();
            for (let i = 0; i < 24; i++) {
              const rad = i % 2 === 0 ? 165 : 105, ang = (i / 24) * Math.PI * 2;
              if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.7);
              else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.7);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.font = `900 56px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('EXILED!', 0, 4); ctx.fillText('EXILED!', 0, 4);
            ctx.restore();
          }
          ctx.restore();
        },

        // #22: royal_group_chat
        22(ctx, lt) {
          const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1200);
          bg.addColorStop(0, '#1e2436'); bg.addColorStop(1, '#0b0e17');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          const wx = 260, wy = 48, ww = 1400, wh = 855;
          ctx.fillStyle = '#f5ebd6'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, wx, wy, ww, wh, 26); ctx.fill(); ctx.stroke();

          ctx.save(); rRect(ctx, wx, wy, ww, wh, 26); ctx.clip();
          ctx.fillStyle = '#261b14'; ctx.fillRect(wx, wy, ww, 100);
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(wx, wy + 100); ctx.lineTo(wx + ww, wy + 100); ctx.stroke();

          ctx.fillStyle = '#facc15'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('👑  #empire-leaders-200AD', wx + 42, wy + 52);
          ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(wx + ww - 235, wy + 52, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e5e7eb'; ctx.font = `700 24px ${FONT}`; ctx.fillText('4 Emperors Online', wx + ww - 210, wy + 53, 194);

          const p1 = popEase(clamp((lt - 0.3) / 0.32, 0, 1));
          if (p1 > 0.01) {
            ctx.save(); ctx.translate(wx + 70, wy + 148); ctx.scale(p1, p1);
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(44, 44, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 44, y: 52, R: 24, role: 'king', face: 'deadInside', dir: 1 });
            ctx.fillStyle = '#ffffff'; rRect(ctx, 110, 0, 820, 114, 18); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#b91c1c'; ctx.font = `900 24px ${FONT}`; ctx.fillText('Rome (You) · 9:01 PM', 138, 34);
            ctx.fillStyle = INK; ctx.font = `700 30px ${FONT}`; ctx.fillText('Hey guys, can we delay tribute to Q3?', 138, 76);
            ctx.fillStyle = '#fef3c7'; rRect(ctx, 138, 100, 104, 38, 19); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `800 22px ${FONT}`; ctx.fillText('😂  4', 162, 120);
            ctx.restore();
          }

          const p2 = popEase(clamp((lt - 1.35) / 0.32, 0, 1));
          if (p2 > 0.01) {
            ctx.save(); ctx.translate(wx + 70, wy + 322); ctx.scale(p2, p2);
            ctx.fillStyle = '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(44, 44, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 44, y: 50, R: 24, role: 'german', face: 'angry', dir: 1 });
            ctx.fillStyle = '#dbeafe'; rRect(ctx, 110, 0, 770, 114, 18); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#1d4ed8'; ctx.font = `900 24px ${FONT}`; ctx.fillText('Germania · 9:02 PM', 138, 34);
            ctx.fillStyle = INK; ctx.font = `700 30px ${FONT}`; ctx.fillText('Pay 50 gold or we raid Monday.', 138, 76);
            ctx.fillStyle = '#fee2e2'; rRect(ctx, 138, 100, 104, 38, 19); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `800 22px ${FONT}`; ctx.fillText('💀  3', 162, 120);
            ctx.restore();
          }

          const p3 = popEase(clamp((lt - 2.35) / 0.3, 0, 1));
          if (p3 > 0.01) {
            ctx.save(); ctx.translate(W / 2, wy + 540); ctx.scale(p3, p3);
            ctx.fillStyle = '#fee2e2'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
            rRect(ctx, -580, -40, 1160, 80, 16); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('⚠  Senator Cassius was removed from #empire-leaders', -45, 2);
            drawStamp(ctx, 'BANNED!', 470, 0, 0.56, '#dc2626', '#fef08a', -0.14);
            ctx.restore();
          }

          if (lt >= 3.15) {
            const p4 = clamp((lt - 3.15) / 0.25, 0, 1);
            ctx.save(); ctx.globalAlpha = p4;
            ctx.fillStyle = '#e5dcc5'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, wx + 46, wy + 662, 860, 96, 18); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#991b1b'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText('Persia (20,000 riders) is typing', wx + 82, wy + 710);
            for (let d = 0; d < 3; d++) {
              const dy = Math.sin(lt * 10 - d * 0.9) * 8;
              ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(wx + 600 + d * 24, wy + 715 + dy, 7, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            const ep = popEase(clamp((lt - 3.2) / 0.3, 0, 1));
            ctx.save(); ctx.translate(wx + ww - 135, wy + wh - 115); ctx.scale(ep, ep);
            ctx.fillStyle = '#fecaca'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 0, y: 12, R: 46, role: 'king', face: 'panic', dir: -1, sweat: true });
            ctx.restore();
          }
        },

        // #23: treasury_vault
        23(ctx, lt) {
          const isRich = lt >= 2.2;
          const doorOpen = smooth(0.0, 0.72, lt);

          ctx.fillStyle = isRich ? '#451a03' : '#18181b';
          ctx.fillRect(0, 0, W, H);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(280, 920); ctx.lineTo(280, 380);
          ctx.arc(W / 2, 380, 680, Math.PI, 0);
          ctx.lineTo(1640, 920); ctx.closePath();
          ctx.fillStyle = isRich ? '#78350f' : '#27272a';
          ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
          ctx.clip();

          if (!isRich) {
            ctx.fillStyle = '#3f3f46'; ctx.fillRect(280, 740, 1360, 200);
            ctx.strokeStyle = 'rgba(228, 228, 231, 0.45)'; ctx.lineWidth = 3;
            for (let i = 0; i < 6; i++) {
              ctx.beginPath(); ctx.moveTo(300, 220); ctx.lineTo(300 + i * 55, 420 - i * 25); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(1620, 220); ctx.lineTo(1620 - i * 55, 420 - i * 25); ctx.stroke();
            }
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, 840, 680, 240, 130, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#18181b'; rRect(ctx, 860, 695, 200, 48, 4); ctx.fill();

            // Cute moth fluttering out
            const mx = 960 + Math.sin(lt * 4.5) * 90 + lt * 70, my = 670 - lt * 120 + Math.cos(lt * 8) * 18;
            const flap = Math.abs(Math.sin(lt * 24));
            ctx.save(); ctx.translate(mx, my);
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(-12, 0, 16, 10 * flap + 3, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(12, 0, 16, 10 * flap + 3, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            drawChar(ctx, { x: 640, y: 830, scale: 2.35, dir: 1, role: 'king', face: 'deadInside', sweat: true, phase: lt });
            drawStamp(ctx, 'DAY 1 · BROKE', W / 2, 210, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#3f3f46', '#fca5a5', -0.04);
          } else {
            const rt = lt - 2.2;
            ctx.save(); ctx.translate(W / 2, 540); ctx.rotate(rt * 0.5);
            for (let i = 0; i < 20; i++) {
              ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.28)' : 'rgba(254, 240, 138, 0.12)';
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, (i / 20) * Math.PI * 2, ((i + 0.5) / 20) * Math.PI * 2); ctx.closePath(); ctx.fill();
            }
            ctx.restore();

            ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(260, 920); ctx.quadraticCurveTo(640, 320, 1020, 680); ctx.quadraticCurveTo(1360, 260, 1660, 920); ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#facc15';
            for (let b = 0; b < 9; b++) { rRect(ctx, 520 + (b % 5) * 185, 740 + Math.floor(b / 5) * 58, 135, 42, 8); ctx.fill(); ctx.stroke(); }

            for (let c = 0; c < 36; c++) {
              const cx = 340 + hash01(c * 7.3) * 1240, cy = ((hash01(c * 13.1) * 700 + rt * 380) % 780) + 120;
              ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }

            drawChar(ctx, { x: W / 2, y: 840, scale: 2.5, dir: 1, role: 'king', face: 'money', phase: rt * 2, pose: 'cheer' });
            drawStamp(ctx, 'CASH FLOW FIXED!', W / 2, 220, popEase(clamp(rt / 0.3, 0, 1)), '#15803d', '#fef08a', -0.05);
          }
          ctx.restore();

          if (doorOpen < 0.99) {
            const dw = 680 * (1 - doorOpen);
            ctx.fillStyle = '#5c3a21'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
            ctx.fillRect(280, 140, dw, 780); ctx.strokeRect(280, 140, dw, 780);
            ctx.fillRect(1640 - dw, 140, dw, 780); ctx.strokeRect(1640 - dw, 140, dw, 780);
          }
          if (Math.abs(lt - 2.2) < 0.16) {
            ctx.fillStyle = `rgba(254, 240, 138, ${(1 - Math.abs(lt - 2.2) / 0.16).toFixed(2)})`;
            ctx.fillRect(0, 0, W, H);
          }
        },

        // #24: spy_alley
        24(ctx, lt) {
          ctx.fillStyle = '#090d1a'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(740, 260); ctx.lineTo(740, 720); ctx.lineTo(0, 920); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1180, 260); ctx.lineTo(1180, 720); ctx.lineTo(W, 920); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 720, W, 360);
          ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(740, 260); ctx.lineTo(740, 720); ctx.moveTo(1180, 260); ctx.lineTo(1180, 720); ctx.stroke();

          const fl = Math.sin(lt * 24) * 14;
          [[420, 420], [1500, 420]].forEach(([tx, ty]) => {
            const g = ctx.createRadialGradient(tx, ty, 15, tx, ty, 280 + fl);
            g.addColorStop(0, 'rgba(251, 146, 60, 0.52)'); g.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 300, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(tx, ty, 22 + fl * 0.25, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(tx, ty, 10, 0, Math.PI * 2); ctx.fill();
          });

          const dart = Math.sin(lt * 5.2);
          drawChar(ctx, { x: 670, y: 855, scale: 2.35, dir: 1, role: 'hood', face: 'darting', dart, phase: lt * 0.4 });
          drawChar(ctx, { x: 1250, y: 855, scale: 2.35, dir: -1, role: 'hood', face: 'darting', dart: -dart, phase: lt * 0.4 });

          const exP = smooth(0.55, 2.8, lt);
          const sx = lerp(760, 1140, exP), sy = 640 - Math.sin(exP * Math.PI) * 55;
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.18);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
          rRect(ctx, -64, -22, 128, 44, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; { const tw = Math.min(250, ctx.measureText('TOP SECRET').width) + 18; ctx.fillStyle = 'rgba(15,10,14,0.72)'; rRect(ctx, -tw / 2, -47, tw, 26, 8); ctx.fill(); }   // (Claude) dark pill so a longer label stays readable
          ctx.fillStyle = '#fca5a5'; ctx.fillText('TOP SECRET', 0, -34, 250);
          ctx.restore();

          const px = lerp(1140, 760, exP), py = 720 + Math.sin(exP * Math.PI) * 35;
          ctx.save(); ctx.translate(px, py);
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 3);
          ctx.restore();

          const tp = popEase(clamp((lt - 0.35) / 0.35, 0, 1));
          ctx.save(); ctx.translate(W / 2, 175); ctx.scale(tp, tp);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
          rRect(ctx, -370, -44, 740, 88, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7dd3fc'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('💬 DM: LEAKING COMPANY DATA', 0, 2);
          ctx.restore();
        },

        // #25: dungeon_exile
        25(ctx, lt) {
          if (lt < 2.0) {
            ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3;
            for (let y = 80; y < 860; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
            ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, 1320, 120, 240, 200, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(1460, 200, 34, 0, Math.PI * 2); ctx.fill();

            const clang = Math.sin(lt * 18);
            drawChar(ctx, { x: W / 2, y: 840, scale: 2.5, dir: 1, role: 'senator', face: 'wail', phase: lt * 2 });
            ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, W / 2 + 110 + clang * 18, 560, 44, 52, 6); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#3f3f46'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            for (let x = 220; x <= 1700; x += 185) { ctx.fillRect(x, 0, 28, 920); ctx.strokeRect(x, 0, 28, 920); }

            if (Math.abs(clang) > 0.7) {
              ctx.fillStyle = '#facc15'; ctx.font = `900 48px ${FONT}`; ctx.textAlign = 'center'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
              ctx.strokeText('CLANG!', W / 2 + 210, 480); ctx.fillText('CLANG!', W / 2 + 210, 480);
            }
            drawStamp(ctx, 'ON PIP (PERFORMANCE PLAN)', W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.04);
          } else {
            const it = lt - 2.0;
            const sky = ctx.createLinearGradient(0, 0, 0, 560);
            sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd');
            ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);

            const shipX = 1280 + it * 110;
            ctx.save(); ctx.translate(shipX, 535 + Math.sin(it * 4) * 4);
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 18); ctx.lineTo(-28, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(28, -6); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();

            ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 540, W, 540);
            const wave = (yb, sp, col) => {
              ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
              for (let x = 0; x <= W; x += 48) ctx.lineTo(x, yb + Math.sin(x * 0.012 + it * sp) * 14);
              ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
            };
            wave(610, 2.8, '#2563eb');

            ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.ellipse(W / 2, 745, 220, 75, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

            // Single palm tree + coconuts
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 22; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(W / 2 + 45, 700); ctx.quadraticCurveTo(W / 2 + 85, 530, W / 2 + 125, 420); ctx.stroke();
            ctx.fillStyle = '#16a34a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            [-2.6, -1.7, -0.5, 0.3, 1.1].forEach(ang => {
              ctx.save(); ctx.translate(W / 2 + 125, 420); ctx.rotate(ang + Math.sin(it * 3) * 0.06);
              ctx.beginPath(); ctx.ellipse(55, 0, 62, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
            });
            ctx.fillStyle = '#78350f';
            ctx.beginPath(); ctx.arc(W / 2 + 112, 435, 13, 0, Math.PI * 2); ctx.arc(W / 2 + 136, 438, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            drawChar(ctx, { x: W / 2 - 48, y: 715, scale: 1.85, dir: 1, role: 'senator', face: 'deadInside', phase: it * 2, pose: 'wave' });
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.fillRect(W / 2 + 14 + Math.sin(it * 10) * 14, 520, 34, 28); ctx.strokeRect(W / 2 + 14 + Math.sin(it * 10) * 14, 520, 34, 28);

            wave(745, 4.0, 'rgba(30, 64, 175, 0.85)');
            drawStamp(ctx, 'EXILED! (UNPAID LEAVE)', W / 2, 175, popEase(clamp(it / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
          }
        },

        // #26: tech_blueprint
        26(ctx, lt) {
          ctx.fillStyle = '#0d3b66'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'; ctx.lineWidth = 1.5;
          for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
          for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 3; ctx.strokeRect(44, 44, W - 88, 865);
          ctx.fillStyle = '#bae6fd'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('IMPERIAL R&D BLUEPRINT · ROME v2.0', 78, 96);

          const connP = smooth(0.5, 2.0, lt);
          ctx.save(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.setLineDash([1200]); ctx.lineDashOffset = 1200 * (1 - connP);
          ctx.beginPath(); ctx.moveTo(420, 470); ctx.lineTo(960, 470); ctx.lineTo(1500, 470); ctx.stroke(); ctx.restore();

          [
            { x: 420,  t0: 0.15, title: 'STONE AQUEDUCT', stat: 'INFRASTRUCTURE +40%', icon: 'arch' },
            { x: 960,  t0: 0.85, title: 'ROMAN ONAGER',   stat: 'FIREPOWER +65%',      icon: 'catapult' },
            { x: 1500, t0: 1.55, title: 'TAX LEDGER ERP', stat: 'TAX ERP v2.0',        icon: 'abacus' }
          ].forEach(n => {
            const drawP = smooth(n.t0, n.t0 + 0.75, lt);
            if (drawP <= 0.01) return;
            ctx.save(); ctx.translate(n.x, 470);
            ctx.fillStyle = 'rgba(13, 59, 102, 0.92)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
            ctx.setLineDash([1200]); ctx.lineDashOffset = 1200 * (1 - drawP);
            rRect(ctx, -205, -205, 410, 410, 22); ctx.fill(); ctx.stroke();

            ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 6;
            if (n.icon === 'arch') {
              ctx.strokeRect(-120, -100, 240, 26);
              for (let a = -90; a <= 60; a += 75) {
                ctx.beginPath(); ctx.arc(a + 20, -25, 32, Math.PI, 0); ctx.lineTo(a + 52, 45); ctx.moveTo(a - 12, -25); ctx.lineTo(a - 12, 45); ctx.stroke();
              }
            } else if (n.icon === 'catapult') {
              ctx.strokeRect(-105, 10, 210, 32);
              ctx.beginPath(); ctx.moveTo(-20, 10); ctx.lineTo(65, -105); ctx.stroke();
              ctx.beginPath(); ctx.arc(72, -112, 22, 0, Math.PI * 2); ctx.stroke();
            } else {
              ctx.strokeRect(-110, -95, 220, 140);
              [-55, -20, 15].forEach(ry => {
                ctx.beginPath(); ctx.moveTo(-110, ry); ctx.lineTo(110, ry); ctx.stroke();
                ctx.beginPath(); ctx.arc(-40 + ry, ry, 11, 0, Math.PI * 2); ctx.arc(35 - ry * 0.5, ry, 11, 0, Math.PI * 2); ctx.stroke();
              });
            }
            ctx.setLineDash([]);
            ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(n.title, 0, 115);
            ctx.fillStyle = '#4ade80'; ctx.font = `900 24px ${FONT}`; ctx.fillText(n.stat, 0, 158);
            ctx.restore();
          });

          if (lt >= 2.3) {
            const up = popEase(clamp((lt - 2.3) / 0.3, 0, 1));
            drawStamp(ctx, '★ TECH UNLOCKED! ★', W / 2, 185, up, '#d97706', '#fef08a', -0.05);
            ctx.save(); ctx.translate(W - 190, 775); ctx.scale(up, up);
            ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 0, y: 12, R: 58, role: 'king', face: 'proud', dir: -1, glasses: true });
            ctx.restore();
          }
        },

        // #27: disaster_crisis
        27(ctx, lt) {
          const strike1 = lt >= 0.7 && lt < 0.92, strike2 = lt >= 2.4 && lt < 2.62;
          const isFlash = (lt >= 0.7 && lt < 0.78) || (lt >= 2.4 && lt < 2.48);
          let sx = 0, sy = 0;
          if (strike1 || strike2) { sx = Math.sin(lt * 110) * 20; sy = Math.cos(lt * 95) * 20; }
          ctx.save(); ctx.translate(sx, sy);

          const sky = ctx.createLinearGradient(0, 0, 0, 700);
          sky.addColorStop(0, '#0f0c20'); sky.addColorStop(0.6, '#2e1d3f'); sky.addColorStop(1, '#475569');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          ctx.fillStyle = '#181825'; ctx.fillRect(0, 560, W, 520);
          [[140, 390, 220, 220], [520, 350, 280, 260], [1160, 370, 260, 240], [1540, 410, 240, 200]].forEach(([bx, by, bw, bh]) => ctx.fillRect(bx, by, bw, bh));

          // Boarded wooden stall
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.fillRect(220, 580, 340, 220); ctx.strokeRect(220, 580, 340, 220);
          ctx.fillStyle = '#a16207';
          ctx.save(); ctx.translate(390, 690); ctx.rotate(0.2); ctx.fillRect(-165, -16, 330, 32); ctx.strokeRect(-165, -16, 330, 32); ctx.restore();
          ctx.save(); ctx.translate(390, 690); ctx.rotate(-0.2); ctx.fillRect(-165, -16, 330, 32); ctx.strokeRect(-165, -16, 330, 32); ctx.restore();

          if (strike1 || strike2) {
            const lx = strike1 ? 760 : 1280;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.lineJoin = 'miter';
            ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx - 65, 190); ctx.lineTo(lx + 45, 260); ctx.lineTo(lx - 85, 470); ctx.lineTo(lx + 20, 620); ctx.stroke();
          }

          // Swirling locust swarm
          ctx.fillStyle = '#18181b';
          for (let i = 0; i < 42; i++) {
            const lx = ((W + 200 - (lt * 460 + hash01(i * 5.3) * 2100)) % (W + 240) + (W + 240)) % (W + 240) - 120;
            const ly = 210 + hash01(i * 9.7) * 320 + Math.sin(lt * 12 + i) * 24;
            ctx.beginPath(); ctx.ellipse(lx, ly, 12, 5, -0.2, 0, Math.PI * 2); ctx.fill();
          }

          // Pre-baked Plague Doctor hop-walking across street!
          stamp(ctx, 'plague_walk', lt * 14, lerp(-120, W + 120, clamp(lt / 4.3, 0, 1)), 865, 2.35, false);

          ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)'; ctx.lineWidth = 3;
          for (let r = 0; r < 65; r++) {
            const rx = ((hash01(r * 11.1) * W - lt * 420) % W + W) % W, ry = ((hash01(r * 17.3) * H + lt * 1200) % H);
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 18, ry + 52); ctx.stroke();
          }

          const blink = Math.sin(lt * 14) > -0.3;
          ctx.fillStyle = blink ? '#dc2626' : '#7f1d1d'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          ctx.fillRect(0, 24, W, 74); ctx.strokeRect(-4, 24, W + 8, 74);
          ctx.fillStyle = '#ffffff'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⚠  SERVER OUTAGE  ·  CROP FAILURE -50%  ·  PANIC MODE  ⚠', W / 2, 62);

          if (isFlash) { ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'; ctx.fillRect(0, 0, W, H); }
          ctx.restore();
        },

        // #28: victory_triumph
        28(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(0.6, '#7dd3fc'); sky.addColorStop(1, '#fef08a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          // Marble Triumphal Arch
          ctx.fillStyle = '#f5f0e6'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 560, 140, 800, 560, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath(); ctx.moveTo(760, 700); ctx.lineTo(760, 440); ctx.arc(W / 2, 440, 200, Math.PI, 0); ctx.lineTo(1160, 700); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('VICTORIA · YEAR 200', W / 2, 225);

          ctx.fillStyle = '#e7dec8'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // 20 Pre-baked cheering citizens lining avenue
          for (let i = 0; i < 10; i++) {
            const k = i % 2 === 0 ? 'citizen_gold' : 'citizen_blue';
            stamp(ctx, k, lt * 12 + i * 1.1, 80 + i * 54, 760 + (i % 3) * 48, 0.95 + (i % 3) * 0.14, false);
            stamp(ctx, k, lt * 12 + i * 1.3, W - 80 - i * 54, 760 + (i % 3) * 48, 0.95 + (i % 3) * 0.14, true);
          }

          // Golden Roman Chariot + White Horse
          const cx = lerp(650, 960, smooth(0, 2.2, lt)), bob = Math.sin(lt * 16) * 5;
          ctx.save(); ctx.translate(cx, 815 + bob);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rRect(ctx, 110, -110, 165, 76, 30); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(265, -135, 34, 46, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const legS = Math.sin(lt * 18) * 18; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(135, -40); ctx.lineTo(125 - legS, 28); ctx.moveTo(245, -40); ctx.lineTo(255 + legS, 28); ctx.stroke();

          drawChar(ctx, { x: -35, y: -30, scale: 2.1, dir: 1, role: 'king', face: 'proud', phase: lt * 2, pose: 'wave' });

          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-140, -12); ctx.lineTo(75, -12); ctx.lineTo(50, -120); ctx.lineTo(-125, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.save(); ctx.translate(-35, 0); ctx.rotate(lt * 10);
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let sp = 0; sp < 4; sp++) {
            ctx.beginPath(); ctx.moveTo(Math.cos(sp * Math.PI / 4) * -52, Math.sin(sp * Math.PI / 4) * -52);
            ctx.lineTo(Math.cos(sp * Math.PI / 4) * 52, Math.sin(sp * Math.PI / 4) * 52); ctx.stroke();
          }
          ctx.restore(); ctx.restore();

          // Top corner golden trumpets
          [[80, 110, 1], [W - 80, 110, -1]].forEach(([tx, ty, d]) => {
            ctx.save(); ctx.translate(tx, ty); ctx.scale(d, 1);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(130, -34); ctx.lineTo(130, 34); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.fillRect(55, 16, 48, 54); ctx.strokeRect(55, 16, 48, 54);
            ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`; ctx.fillText('♪ ♫', 155 + Math.sin(lt * 8) * 14, -10 + Math.cos(lt * 8) * 12);
            ctx.restore();
          });

          const cols = ['#facc15', '#ef4444', '#f472b6', '#22c55e', '#ffffff', '#38bdf8'];
          for (let i = 0; i < 75; i++) {
            const px = ((hash01(i * 11.3) * W + Math.sin(lt * 4 + i) * 40) % W + W) % W;
            const py = ((hash01(i * 19.7) * H + lt * (200 + (i % 4) * 45)) % (H + 40)) - 20;
            ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(px, py, 14, 8);
          }

          if (lt >= 1.7) drawStamp(ctx, 'YEAR-END PARTY! ★ 99%', W / 2, 340, popEase(clamp((lt - 1.7) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
        },

        // #29: imperial_email_inbox (Detailed Parchment Gmail UI + 999+ Unread Counter + Mark All Read Gag)
        29(ctx, lt, P = {}) {
          // optional params: inbox_title, subject (top mail, highlighted), button_text (the big button the cursor clicks, it flashes), stamp_text
          const BTN = P.button_text || null, CT = P._click_t ?? 3.1;   // CT: when the cursor clicks (the line's anchor word, e.g. "reply")
          const NAPO = globalThis.EMPIRE_ERA === 'napoleonic';
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

          // Main Browser Window
          const wx = 120, wy = 46, ww = 1680, wh = 860;
          ctx.fillStyle = '#faf3e0'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, wx, wy, ww, wh, 22); ctx.fill(); ctx.stroke();

          // Top Crimson Gmail Bar
          ctx.save(); rRect(ctx, wx, wy, ww, wh, 22); ctx.clip();
          ctx.fillStyle = '#991b1b'; ctx.fillRect(wx, wy, ww, 96);
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(wx, wy + 96); ctx.lineTo(wx + ww, wy + 96); ctx.stroke();

          ctx.fillStyle = '#fef08a'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('✉  ' + (P.inbox_title || 'IMPERIAL MAIL (SPQR-MAIL)'), wx + 38, wy + 49);

          // Search bar pill
          ctx.fillStyle = 'rgba(255,255,255,0.22)'; rRect(ctx, wx + 660, wy + 20, 620, 56, 28); ctx.fill();
          ctx.fillStyle = '#fef3c7'; ctx.font = `600 22px ${FONT}`; ctx.fillText('🔍  Search scrolls, rebellions, unpaid taxes...', wx + 695, wy + 49);

          // Left Sidebar
          ctx.fillStyle = '#ede0c8'; ctx.fillRect(wx + 4, wy + 100, 340, wh - 104);
          ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(wx + 344, wy + 96); ctx.lineTo(wx + 344, wy + wh); ctx.stroke();

          // Compose Button
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rRect(ctx, wx + 34, wy + 128, 272, 64, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('✎  NEW DECREE', wx + 170, wy + 162);

          // Unread Counter ticking up -> resets on Mark All Read at 3.1s!
          const clicked = lt >= CT, cleared = clicked && !BTN;
          const unreadCount = cleared ? 0 : Math.min(999, Math.round(lerp(14, 999, smooth(0.1, 2.2, lt))));
          ctx.fillStyle = '#fee2e2'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
          rRect(ctx, wx + 24, wy + 220, 294, 62, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('📥  Inbox', wx + 42, wy + 252);
          ctx.fillStyle = cleared ? '#16a34a' : '#dc2626';
          rRect(ctx, wx + 222, wy + 232, 84, 38, 19); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(cleared ? '0' : `${unreadCount}+`, wx + 264, wy + 252);

          (globalThis.EMPIRE_ERA === 'napoleonic' ? ['⭐  Starred (0)', '📤  Sent Orders (42)', '🗑  Complaints (8k)', '🔥  Spam: Britain (99)'] : ['⭐  Starred (0)', '📤  Sent Bribes (42)', '🗑  HR Complaints (8k)', '🔥  Spam: Gaul (99)']).forEach((lbl, i) => {
            ctx.fillStyle = '#4b5563'; ctx.font = `700 22px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText(lbl, wx + 42, wy + 332 + i * 56);
          });

          // Mark All Read button in toolbar
          const btnX = wx + 1260, btnY = wy + 124;
          if (BTN && clicked) { const fl = clamp(1 - (lt - CT) / 0.5, 0, 1); ctx.fillStyle = `rgba(254,240,138,${(0.85 * fl).toFixed(2)})`; ctx.beginPath(); ctx.arc(btnX + 185, btnY + 28, 120 + 140 * (1 - fl), 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = BTN ? (clicked ? '#fef08a' : '#facc15') : cleared ? '#16a34a' : '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rRect(ctx, btnX, btnY, 370, 56, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = cleared ? '#ffffff' : INK; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(BTN ? String(BTN).toUpperCase() : cleared ? '✓ ALL MARKED AS READ!' : '✓ MARK ALL AS READ', btnX + 185, btnY + 30);

          // 5 Incoming Urgent Email Rows
          const mails = [
            { t0: 0.15, from: 'GAUL REBELS', subj: '[URGENT] We declared war — reply by 5 PM!', tag: 'WAR', col: '#dc2626' },
            { t0: 0.55, from: 'IMPERIAL HR', subj: 'Payroll bounced! 4,000 legionaries outside!', tag: 'HR', col: '#ea580c' },
            { t0: 0.95, from: 'PTOLEMY INC', subj: 'INVOICE OVERDUE: Grain +300% late fee', tag: 'BILL', col: '#d97706' },
            { t0: 1.35, from: 'SENATE CFO', subj: 'Who deleted the Rome_Budget_FINAL_v9.xls?', tag: 'AUDIT', col: '#7e22ce' },
            { t0: 1.75, from: 'CASSIUS (AUTO)', subj: 'Out of Office: Currently stuck on palm island', tag: 'OOO', col: '#0f766e' }
          ];
          if (NAPO) [['TSAR ALEXANDER', 'Your peace offer? Seen. No reply.', 'TSAR'], ['DARU (SUPPLY)', 'Depot #7 needs 40 more wagons', 'FOOD'], ['PARIS TREASURY', 'Russia project: over budget again', 'BILL'], ['MURAT (AUTO)', 'Out of Office: chasing a flag', 'OOO']]
            .forEach(([f, sj, tg], k) => Object.assign(mails[k + 1], { from: f, subj: sj, tag: tg }));
          if (P.subject) { mails[0].subj = String(P.subject); mails[0].from = String(P.from || 'IMPORTANT'); mails[0].tag = '!'; mails[0].hot = true; }
          mails.forEach((m, i) => {
            const p = popEase(clamp((lt - m.t0) / 0.28, 0, 1));
            if (p <= 0.01) return;
            const ry = wy + 206 + i * 114;
            ctx.save(); ctx.globalAlpha = cleared ? 0.45 : 1;
            ctx.translate(wx + 375 + (1 - p) * 140, ry);
            ctx.fillStyle = cleared ? '#e7e5e4' : m.hot ? '#fef9c3' : '#ffffff'; ctx.strokeStyle = m.hot ? '#dc2626' : INK; ctx.lineWidth = m.hot ? 7 : 4;
            rRect(ctx, 0, 0, 1265, 96, 14); ctx.fill(); ctx.stroke();

            ctx.fillStyle = m.col; rRect(ctx, 18, 24, 96, 48, 10); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(m.tag, 66, 50);

            ctx.fillStyle = INK; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(m.from, 138, 36);
            ctx.fillStyle = m.hot ? '#991b1b' : '#374151'; ctx.font = `${m.hot ? 900 : 700} 24px ${FONT}`; ctx.fillText(m.subj, 138, 72);
            ctx.restore();
          });

          // Animated Mouse Cursor clicking "MARK ALL AS READ" at 3.1s
          const curP = smooth(CT - 0.9, CT - 0.05, lt);
          if (lt >= CT - 1.0) {
            ctx.save(); ctx.translate(lerp(980, btnX + 190, curP), lerp(760, btnY + 34, curP));
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 52); ctx.lineTo(16, 38); ctx.lineTo(28, 62); ctx.lineTo(38, 56); ctx.lineTo(25, 34); ctx.lineTo(44, 34); ctx.closePath();
            ctx.fill(); ctx.stroke(); ctx.restore();
          }

          // Emperor corner portrait
          ctx.save(); ctx.translate(wx + 170, wy + wh - 118);
          ctx.fillStyle = cleared ? '#bbf7d0' : '#fecaca'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawHead(ctx, { x: 0, y: 10, R: 46, role: 'king', face: cleared ? 'troll' : 'deadInside', dir: 1, sweat: !cleared });
          ctx.restore();

          if (P.stamp_text) { if (lt >= CT + 0.1) drawStamp(ctx, String(P.stamp_text), W / 2 + 120, 540, popEase(clamp((lt - CT - 0.1) / 0.28, 0, 1)), '#b91c1c', '#fef08a', -0.05); }
          else if (cleared) drawStamp(ctx, 'INBOX ZERO! (PROBLEMS IGNORED)', W / 2 + 120, 540, popEase(clamp((lt - 3.15) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
        },

        // #30: kingdom_calendar (Weekly Imperial Google Calendar Grid + Overbooked Crises)
        30(ctx, lt) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

          const wx = 110, wy = 46, ww = 1700, wh = 860;
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, wx, wy, ww, wh, 22); ctx.fill(); ctx.stroke();

          // Top Calendar Header
          ctx.save(); rRect(ctx, wx, wy, ww, wh, 22); ctx.clip();
          ctx.fillStyle = '#1e3a8a'; ctx.fillRect(wx, wy, ww, 96);
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(wx, wy + 96); ctx.lineTo(wx + ww, wy + 96); ctx.stroke();

          ctx.fillStyle = '#fef08a'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('📅  IMPERIAL CALENDAR  ·  WEEK 42 (YEAR 200 AD)', wx + 38, wy + 49);

          // Day Headers (MON - FRI)
          const colW = 308, leftX = wx + 130, headY = wy + 96;
          const days = ['MON 12', 'TUE 13', 'WED 14', 'THU 15', 'FRI 16'];
          days.forEach((d, i) => {
            const dx = leftX + i * colW;
            ctx.fillStyle = '#f1f5f9'; ctx.fillRect(dx, headY, colW, 56);
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(dx, headY); ctx.lineTo(dx, wy + wh); ctx.stroke();
            ctx.fillStyle = i === 4 ? '#dc2626' : '#1e293b'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText(d, dx + colW / 2, headY + 30);
          });

          // Time Rows (9 AM - 5 PM)
          const rowH = 140, gridY = headY + 56;
          ['09:00', '11:00', '13:00', '15:00', '17:00'].forEach((hr, r) => {
            const ry = gridY + r * rowH;
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(wx + 6, ry); ctx.lineTo(wx + ww - 6, ry); ctx.stroke();
            ctx.fillStyle = '#64748b'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText(hr, wx + 66, ry + 34);
          });

          // Crisis Calendar Blocks slamming in sequentially!
          const events = [
            { day: 0, r0: 0, rows: 3.4, col: '#dc2626', title: '⚔ CIVIL WAR', sub: 'All Day · Mandatory', t0: 0.2 },
            { day: 1, r0: 0.2, rows: 2.0, col: '#7e22ce', title: '☣ PLAGUE SYNC', sub: 'With Plague Doctor', t0: 0.65 },
            { day: 1, r0: 2.4, rows: 1.8, col: '#b45309', title: '🍞 BREAD RIOT', sub: 'Palace Courtyard', t0: 1.0 },
            { day: 2, r0: 0.0, rows: 2.6, col: '#0369a1', title: '📊 TAX AUDIT', sub: 'Missing 500 Gold', t0: 1.35 },
            { day: 2, r0: 2.8, rows: 1.5, col: '#be123c', title: '🗡 COUP REVIEW', sub: 'Cassius Invited', t0: 1.7 },
            { day: 3, r0: 0.4, rows: 3.6, col: '#15803d', title: '🐎 PERSIA CALL', sub: '20,000 Riders Dial-In', t0: 2.05 },
            { day: 4, r0: 0.2, rows: 1.6, col: '#d97706', title: '🔥 CITY FIRE', sub: 'Bring Water Buckets', t0: 2.4 },
            { day: 4, r0: 2.1, rows: 2.4, col: '#991b1b', title: '💬 QUICK 5-MIN CHAT', sub: 'Fri 4:59 PM · Senate', t0: 2.85 }
          ];
          events.forEach(ev => {
            const p = popEase(clamp((lt - ev.t0) / 0.28, 0, 1));
            if (p <= 0.01) return;
            const ex = leftX + ev.day * colW + 10;
            const ey = gridY + ev.r0 * rowH + 6;
            const ew = colW - 20, eh = ev.rows * rowH - 12;
            ctx.save(); ctx.translate(ex + ew / 2, ey + eh / 2); ctx.scale(p, p);
            ctx.fillStyle = ev.col; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, -ew / 2, -eh / 2, ew, eh, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText(ev.title, 0, -14);
            ctx.fillStyle = '#fef08a'; ctx.font = `700 18px ${FONT}`;
            ctx.fillText(ev.sub, 0, 22);
            ctx.restore();
          });

          // Sweeping Red Live-Time Indicator Line
          const lineY = gridY + smooth(0, 4.2, lt) * (rowH * 4.4);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(leftX, lineY); ctx.lineTo(wx + ww - 10, lineY); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(leftX, lineY, 10, 0, Math.PI * 2); ctx.fill();

          // Screaming Emperor Corner Badge + Stamp
          if (lt >= 3.1) {
            const sp = popEase(clamp((lt - 3.1) / 0.28, 0, 1));
            drawStamp(ctx, 'ZERO FREE SLOTS! 😱', W / 2, 480, sp, '#dc2626', '#fef08a', -0.06);
            ctx.save(); ctx.translate(wx + ww - 130, wy + 135); ctx.scale(sp, sp);
            ctx.fillStyle = '#fecaca'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 0, y: 12, R: 46, role: 'king', face: 'terrified', dir: -1, sweat: true });
            ctx.restore();
          }
        }
      };



export default {
  name: 'Office UI parodies (Tập 3 #29–#30)',
  scenes: [
    { id: 'imperial_email_inbox', name_vi: 'Hòm Thư Chiếu Chỉ (Gmail)', dur: 4.5,
      doc: 'a parchment "SPQR-MAIL" inbox with 999+ unread urgent messages (war, payroll, invoices, audit, out-of-office) and a "MARK ALL AS READ" gag. Optional params: inbox_title (replaces SPQR-MAIL), subject (the top mail, highlighted), button_text (e.g. "REPLY ALL": the cursor clicks it and it flashes), stamp_text (stamp at the end)',
      params: {}, render: (ctx, t, p, info) => { p = { ...(p || {}) };
        if (p.button_text) { const ev = (info?.events || []).filter(e => !e.missing), hit = ev.find(e => /reply|click|send|hit|press/i.test(e.at?.[0] || '')) || ev[0]; if (hit) p._click_t = Math.min(3.9, Math.max(1.0, hit.t)); }
        RENDERERS[29](ctx, t, p); } },
    { id: 'kingdom_calendar', name_vi: 'Lịch Tuần Hoàng Đế', dur: 4.5,
      doc: 'a weekly imperial calendar grid overbooked with crises (civil war, plague sync, tax audit, Persia call, city fire, bread riot, coup review)',
      params: {}, render: (ctx, t) => RENDERERS[30](ctx, t) },
  ],
};
