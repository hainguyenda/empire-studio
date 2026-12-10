// engine/scenes/packs/office_hr_pack.mjs
// Empire Studio — from Gemini's "Tập 4 (Cảnh #31–#40)" page: real redraws of 5 hidden template scenes
// (#33 recruiting_interview, #34 performance_review, #36 hr_complaint_box, #37 salary_payday_queue, #40 ambush_forest).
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

      function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 520) {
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
        } else if (face === 'sleep') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.14, 0.1 * Math.PI, 0.9 * Math.PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exR, ey, R * 0.14, 0.1 * Math.PI, 0.9 * Math.PI);
          ctx.stroke();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.arc(0, my + R * 0.08, R * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
            ctx.fillRect(exL - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.36);
            ctx.fillRect(exR - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.36);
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
        } else if (face === 'deadInside' || face === 'awkward') {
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

        if (opts.sweat) {
          ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.06);
          ctx.beginPath(); ctx.moveTo(R * 0.56, -R * 0.48);
          ctx.quadraticCurveTo(R * 0.72, -R * 0.18, R * 0.56, -R * 0.12);
          ctx.quadraticCurveTo(R * 0.4, -R * 0.18, R * 0.56, -R * 0.48);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false, dart = 0 }) {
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

        drawFace(ctx, face, R, dir, { sweat, dart });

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
        } else if (role === 'rebel' || role === 'barbarian') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath();
          ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.32, -R * 1.22, -R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.32, -R * 1.22, R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'french') {
          // shako: flared black cylinder, gold plate, red pompom
          ctx.fillStyle = '#1f1720';
          ctx.beginPath(); ctx.moveTo(-R * 0.8, -R * 0.52); ctx.lineTo(-R * 0.92, -R * 1.66); ctx.lineTo(R * 0.92, -R * 1.66); ctx.lineTo(R * 0.8, -R * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-R * 0.9, -R * 1.62, R * 1.8, R * 0.14);
          ctx.beginPath(); ctx.moveTo(0, -R * 1.34); ctx.lineTo(R * 0.26, -R * 1.05); ctx.lineTo(0, -R * 0.76); ctx.lineTo(-R * 0.26, -R * 1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(dir * R * 0.3, -R * 0.52, R * 0.78, R * 0.15, dir * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, -R * 1.92, R * 0.2, R * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'russian' || role === 'cossack') {
          const k = role === 'cossack' ? 0.86 : 1;
          ctx.fillStyle = role === 'cossack' ? '#3f2a1d' : '#2b1d16';
          ctx.beginPath(); ctx.moveTo(-R * 0.92 * k, -R * 0.5); ctx.lineTo(-R * 0.98 * k, -R * 1.5 * k);
          for (let i = 0; i < 6; i++) { const x0 = -R * 0.98 * k + i * R * 0.392 * k; ctx.quadraticCurveTo(x0 + R * 0.196 * k, -R * 1.78 * k, x0 + R * 0.392 * k, -R * 1.5 * k); }
          ctx.lineTo(R * 0.92 * k, -R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = role === 'cossack' ? '#dc2626' : '#facc15';
          if (role === 'cossack') { ctx.beginPath(); ctx.ellipse(0, -R * 1.32 * k, R * 0.6, R * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          else { ctx.beginPath(); ctx.arc(0, -R * 1.0, R * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'egypt') {
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.moveTo(-R * 1.24, R * 0.58); ctx.lineTo(-R * 1.02, -R * 0.96); ctx.quadraticCurveTo(0, -R * 1.28, R * 1.02, -R * 0.96);
          ctx.lineTo(R * 1.24, R * 0.58); ctx.lineTo(R * 0.82, R * 0.48); ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.82, R * 0.48); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.74); ctx.lineTo(R * 0.9, -R * 0.74); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, dart = 0,
          weapon = 'none', shield = false, cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = role === 'barbarian' || role === 'rebel' ? 28 : 24;
        const torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -Math.sin(cyc) * 0.55;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.22; legB = -Math.sin(cyc) * 0.22;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'point') {
          armAng = -0.2;
        } else if (pose === 'tap') {
          bob = Math.sin(cyc * 2) * -1.5;
          legA = Math.max(0, Math.sin(cyc * 3)) * 0.24;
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
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'rebel' || role === 'barbarian') { col = '#6b46c1'; shade = '#4c1d95'; }
        else if (role === 'citizen') { col = tunicCol || '#d97706'; shade = '#92400e'; }
        else if (role === 'french') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'russian' || role === 'cossack') { col = '#166534'; shade = '#14532d'; }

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
        } else if (role === 'rebel' || role === 'barbarian') {
          ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88); ctx.lineTo(torsoW * 0.62, -torsoH * 0.22); ctx.stroke();
        } else if (role === 'french' || role === 'russian') {
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(torsoW * 0.6, -torsoH * 0.16); ctx.moveTo(torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(-torsoW * 0.6, -torsoH * 0.16); ctx.stroke();
        } else if (role === 'cossack') {
          ctx.fillStyle = '#dc2626'; ctx.fillRect(-torsoW * 0.84, -torsoH * 0.36, torsoW * 1.68, 9);
        } else if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, dart });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'spear' || weapon === 'lance') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(weapon === 'lance' ? -0.14 * dir : -0.45 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 32, 0); ctx.lineTo(dir * (weapon === 'lance' ? 78 : 54), 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          const tip = weapon === 'lance' ? 74 : 48;
          ctx.beginPath(); ctx.moveTo(dir * tip, -6); ctx.lineTo(dir * (tip + 22), 0); ctx.lineTo(dir * tip, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (weapon === 'lance') {
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(dir * 52, 2); ctx.lineTo(dir * 26, 16); ctx.lineTo(dir * 34, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
        } else if (weapon === 'axe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.55 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5.5;
          ctx.beginPath(); ctx.moveTo(-dir * 10, 0); ctx.lineTo(dir * 42, 0); ctx.stroke();
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(dir * 28, -3); ctx.quadraticCurveTo(dir * 48, -22, dir * 52, 0); ctx.quadraticCurveTo(dir * 48, 22, dir * 28, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'megaphone') {
          ctx.save(); ctx.translate(hx, hy);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(dir * 34, -18); ctx.lineTo(dir * 34, 18); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'laser') {
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          rRect(ctx, hx - 4, hy - 4, dir * 24, 8, 3); ctx.fill(); ctx.stroke();
        } else if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 14, 18, 28, 4); ctx.fill(); ctx.stroke();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = role === 'roman' ? '#dc2626' : '#4a3a2c';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'roman') {
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.ellipse(0, 0, 11, 18, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 4 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        // Sheet 1: Roman Heavy Cavalry Gallop (Horse + Armored Rider + Pennant Lance)
        const cavalrySheet = (role, blanket, shield) => (g, p) => {
          const cyc = p * Math.PI * 2;
          const hop = Math.sin(cyc) * 9;
          const tilt = Math.cos(cyc) * 0.08;
          g.save();
          g.translate(0, hop);
          g.rotate(tilt);

          // Horse ground shadow
          g.fillStyle = 'rgba(15, 10, 14, 0.25)';
          g.beginPath(); g.ellipse(0, -hop, 64, 9, 0, 0, Math.PI * 2); g.fill();

          // Back legs
          g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round';
          const f1 = Math.sin(cyc) * 28, f2 = Math.cos(cyc) * 28;
          g.beginPath(); g.moveTo(-36, -44); g.lineTo(-46 - f1, -4); g.moveTo(34, -44); g.lineTo(44 + f2, -4); g.stroke();

          // Flowing tail
          g.strokeStyle = '#3f230e'; g.lineWidth = 11;
          g.beginPath(); g.moveTo(-54, -68); g.quadraticCurveTo(-82, -62 + Math.sin(cyc * 2) * 8, -94, -42); g.stroke();

          // Horse body + saddle blanket
          g.fillStyle = '#92400e'; g.strokeStyle = INK; g.lineWidth = 4.5;
          rRect(g, -56, -84, 108, 44, 20); g.fill(); g.stroke();
          g.fillStyle = blanket; rRect(g, -22, -84, 42, 24, 6); g.fill(); g.stroke();

          // Neck & Head
          g.fillStyle = '#92400e';
          g.beginPath(); g.moveTo(34, -76); g.lineTo(62, -112); g.lineTo(78, -98); g.lineTo(54, -56); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.ellipse(72, -104, 18, 12, 0.45, 0, Math.PI * 2); g.fill(); g.stroke();
          // Eye & bridle
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(68, -107, 4, 0, Math.PI * 2); g.fill();
          g.fillStyle = INK; g.beginPath(); g.arc(69, -107, 2, 0, Math.PI * 2); g.fill();

          // Front legs
          g.strokeStyle = '#78350f'; g.lineWidth = 10;
          g.beginPath(); g.moveTo(-26, -44); g.lineTo(-34 + f2, -2); g.moveTo(42, -44); g.lineTo(54 - f1, -2); g.stroke();

          // Armored Roman Rider with lance & cape
          drawChar(g, { x: -4, y: -56, scale: 0.78, dir: 1, role, weapon: 'lance', shield, cape: true, face: 'rage', phase: p, pose: 'sit' });
          g.restore();
        };
        bakeSprite('cavalry_gallop', '1. Roman Heavy Cavalry Gallop (10 frames)', cavalrySheet('roman', '#dc2626', true));
        bakeSprite('cavalry_gallop_french', '1b. French Lancer Gallop (10 frames)', cavalrySheet('french', '#dc2626', false));
        bakeSprite('cavalry_gallop_cossack', '1c. Cossack Gallop (10 frames)', cavalrySheet('cossack', '#166534', false));

        // Sheet 2: Impatient Roman Legionary waiting in Payday Queue
        bakeSprite('legion_wait', '2. Impatient Legionary in Payday Queue (10 frames)', (g, p) =>
          drawChar(g, { role: 'roman', weapon: 'spear', shield: true, face: 'deadInside', dir: 1, phase: p, pose: 'tap' })
        );

        // Sheet 3: Forum Crowd Citizen (Cheering / Hopping)
        bakeSprite('crowd_react', '3. Forum Citizen Crowd Cheer (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#d97706', face: 'delight', dir: 1, phase: p, pose: 'cheer' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#31 TO #40)
      // =========================================================================
      const SCENES = [
        {
          num: 31, id: 'royal_zoom_call', title: 'Họp Zoom 4 Đế Chế', tag: 'office', dur: 4.5, col: '#2563eb',
          en: 'Cassius is ranting on mute, Ptolemy froze on Wi-Fi, and Clodius just raged off the call!',
          vi: 'Cassius quên bật mic mà cứ chửi hăng, Ptolemy đơ mạng quay vòng, còn Clodius thoát luôn phòng họp!'
        },
        {
          num: 32, id: 'empire_stock_ticker', title: 'Bảng Chứng Khoán $ROME', tag: 'office', dur: 4.5, col: '#15803d',
          en: '$ROME crashes 48% on coup rumors—then rockets +180% the second you win the Tiber!',
          vi: 'Cổ phiếu $ROME lao dốc -48% vì tin đồn đảo chính—rồi bay thẳng +180% ngay lúc thắng trận sông Tiber!'
        },
        {
          num: 33, id: 'recruiting_interview', title: 'Phỏng Vấn Tuyển Tướng', tag: 'office', dur: 4.5, col: '#7c3aed',
          en: 'HR asks the barbarian candidate: "Where do you see yourself in five raids?"',
          vi: 'HR hỏi ứng viên chiến binh rìu: "Anh thấy bản thân mình ở vị trí nào sau 5 trận cướp?"'
        },
        {
          num: 34, id: 'performance_review', title: 'Đánh Giá KPI Cuối Quý', tag: 'office', dur: 4.5, col: '#b91c1c',
          en: 'Senator Cassius scores F- on loyalty and receives an official flaming PIP scroll!',
          vi: 'Nghị sĩ Cassius nhận điểm F- mục trung thành và lập tức lãnh chiếu chỉ theo dõi KPI bốc lửa!'
        },
        {
          num: 35, id: 'royal_powerpoint', title: 'Slide Thuyết Trình Đế Chế', tag: 'office', dur: 4.5, col: '#0369a1',
          en: 'Slide 84 of 120 explains how 60% taxes are actually "patriotic crowdfunding synergy".',
          vi: 'Slide thứ 84/120 giải thích rằng thu thuế 60% thực ra là "gọi vốn cộng đồng yêu nước"!'
        },
        {
          num: 36, id: 'hr_complaint_box', title: 'Hòm Góp Ý Dân Đen', tag: 'office', dur: 4.5, col: '#c2410c',
          en: 'Citizens drop feedback into the golden HR box—plumbed straight into the palace furnace!',
          vi: 'Dân chúng hớn hở bỏ đơn góp ý vào hòm vàng HR—nối thẳng ống xuống lò đốt rác hoàng cung!'
        },
        {
          num: 37, id: 'salary_payday_queue', title: 'Xếp Hàng Lĩnh Lương', tag: 'office', dur: 4.5, col: '#b45309',
          en: 'Four thousand legionaries line up for payday while the chest holds three copper coins.',
          vi: 'Bốn nghìn quân La Mã xếp hàng lĩnh lương trong khi cả rương kho bạc còn đúng ba đồng xu lẻ.'
        },
        {
          num: 38, id: 'all_hands_balcony', title: 'Phát Biểu Ban Công Toàn Dân', tag: 'office', dur: 4.5, col: '#0f766e',
          en: 'Ten thousand angry citizens outside—time to deploy emergency Free Pizza Fridays!',
          vi: 'Một vạn dân đang gào ngoài cổng—đến lúc tung tuyệt chiêu "Thứ Sáu Pizza Miễn Phí"!'
        },
        {
          num: 39, id: 'cavalry_charge', title: 'Kỵ Binh Xung Phong', tag: 'war', dur: 4.5, col: '#dc2626',
          en: 'Heavy Roman cavalry thunders across the golden plain in a storm of lances and dust!',
          vi: 'Đội kỵ binh thiết giáp La Mã gầm vang lao qua thảo nguyên hoàng hôn mù mịt cát bụi!'
        },
        {
          num: 40, id: 'ambush_forest', title: 'Phục Kích Rừng Rậm', tag: 'war', dur: 4.5, col: '#166534',
          en: 'Enemy legions march straight into the dark pine forest—and arrows rain from every tree!',
          vi: 'Quân địch hiên ngang tiến sâu vào rừng thông tối—và mưa tên từ mọi tán cây ập xuống tứ phía!'
        }
      ];

      // Pre-built cavalry wave for #39
      const CAVALRY_WAVE = [
        { row: 0, baseX: -140, y: 690, sc: 0.92, spd: 320, ph: 0.1 },
        { row: 0, baseX: 280,  y: 695, sc: 0.94, spd: 335, ph: 0.5 },
        { row: 0, baseX: 720,  y: 688, sc: 0.90, spd: 315, ph: 0.8 },
        { row: 0, baseX: 1180, y: 694, sc: 0.92, spd: 330, ph: 0.3 },
        { row: 1, baseX: -220, y: 785, sc: 1.24, spd: 420, ph: 0.2 },
        { row: 1, baseX: 260,  y: 795, sc: 1.28, spd: 435, ph: 0.6 },
        { row: 1, baseX: 780,  y: 782, sc: 1.22, spd: 410, ph: 0.9 },
        { row: 1, baseX: 1290, y: 792, sc: 1.26, spd: 430, ph: 0.4 },
        { row: 2, baseX: -120, y: 905, sc: 1.62, spd: 540, ph: 0.0 },
        { row: 2, baseX: 520,  y: 912, sc: 1.66, spd: 560, ph: 0.45 },
        { row: 2, baseX: 1160, y: 902, sc: 1.58, spd: 530, ph: 0.75 }
      ];

      const RENDERERS = {
        // #31: royal_zoom_call (2x2 Video Conference Grid + Muted Cassius + Buffering Ptolemy + Rage-Quit Clodius)
        31(ctx, lt) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);

          // Top Zoom Bar
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, W, 62);
          ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(42, 31, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e2e8f0'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('IMPERIAL ZOOM  ·  WEEKLY BORDER SYNC  (ENCRYPTED)', 64, 32);
          ctx.fillStyle = '#f87171'; ctx.textAlign = 'right';
          ctx.fillText(`● REC  00:${String(Math.floor(lt * 10)).padStart(2, '0')}`, W - 36, 32);

          const tiles = [
            { x: 56,  y: 82,  w: 890, h: 375, name: 'ROME (YOU · HOST)', role: 'king',    bg: '#7f1d1d', border: '#22c55e' },
            { x: 974, y: 82,  w: 890, h: 375, name: 'SENATOR CASSIUS',   role: 'senator', bg: '#3f2e21', border: '#ef4444' },
            { x: 56,  y: 478, w: 890, h: 375, name: 'FACTOR PTOLEMY',    role: 'egypt',   bg: '#1e3a5f', border: '#f59e0b' },
            { x: 974, y: 478, w: 890, h: 375, name: 'CLODIUS (GAUL)',    role: 'rebel',   bg: '#3b0764', border: '#64748b' }
          ];

          const clodiusLeft = lt >= 2.6;
          tiles.forEach((tl, idx) => {
            ctx.save();
            ctx.fillStyle = idx === 3 && clodiusLeft ? '#090d16' : tl.bg;
            ctx.strokeStyle = tl.border; ctx.lineWidth = idx === 0 ? 6 : 4;
            rRect(ctx, tl.x, tl.y, tl.w, tl.h, 18); ctx.fill(); ctx.stroke();

            ctx.save(); rRect(ctx, tl.x, tl.y, tl.w, tl.h, 18); ctx.clip();
            const cx = tl.x + tl.w / 2, cy = tl.y + tl.h + 15;

            if (idx === 0) {
              // Rome sipping coffee deadInside
              drawChar(ctx, { x: cx, y: cy, scale: 2.35, dir: 1, role: 'king', face: 'deadInside', sweat: true, phase: lt });
            } else if (idx === 1) {
              // Cassius yelling furiously while MUTED!
              const shake = Math.sin(lt * 28) * 5;
              drawChar(ctx, { x: cx + shake, y: cy, scale: 2.35, dir: -1, role: 'senator', face: Math.sin(lt * 14) > 0 ? 'rage' : 'angry', phase: lt * 3 });
              // Big red muted badge
              ctx.fillStyle = 'rgba(220,38,38,0.92)'; rRect(ctx, tl.x + tl.w - 255, tl.y + 18, 235, 48, 12); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center';
              ctx.fillText('🔇 MIC MUTED', tl.x + tl.w - 138, tl.y + 43);
            } else if (idx === 2) {
              // Ptolemy completely frozen mid-blink with spinning Wi-Fi loader!
              drawChar(ctx, { x: cx, y: cy, scale: 2.35, dir: 1, role: 'egypt', face: 'awkward', phase: 0 });
              ctx.fillStyle = 'rgba(15, 23, 42, 0.45)'; ctx.fillRect(tl.x, tl.y, tl.w, tl.h);
              ctx.save(); ctx.translate(cx, tl.y + 175); ctx.rotate(lt * 6);
              ctx.strokeStyle = '#facc15'; ctx.lineWidth = 9; ctx.lineCap = 'round';
              ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 1.35); ctx.stroke();
              ctx.restore();
              ctx.fillStyle = '#fef08a'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
              ctx.fillText('RECONNECTING... (1 BAR)', cx, tl.y + 255);
            } else {
              if (!clodiusLeft) {
                drawChar(ctx, { x: cx + Math.sin(lt * 32) * 8, y: cy, scale: 2.35, dir: -1, role: 'rebel', face: 'rage', weapon: 'axe', phase: lt * 2 });
              } else {
                ctx.fillStyle = '#94a3b8'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center';
                ctx.fillText('CLODIUS LEFT THE MEETING', cx, tl.y + 175);
                ctx.fillStyle = '#f87171'; ctx.font = `700 22px ${FONT}`;
                ctx.fillText('Status: Marching 6,000 troops to Rome', cx, tl.y + 225);
              }
            }

            // Bottom-left name tag inside tile
            ctx.fillStyle = 'rgba(9, 13, 22, 0.82)'; rRect(ctx, tl.x + 16, tl.y + tl.h - 48, 310, 34, 8); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = `800 18px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText(tl.name, tl.x + 28, tl.y + tl.h - 30);
            ctx.restore();
            ctx.restore();
          });

          // Bottom Zoom Toolbar
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 868, W, 68);
          ['🎙 Mute', '📹 Video', '👥 4', '💬 Chat (99)', '📺 Share Map'].forEach((b, i) => {
            ctx.fillStyle = '#27272a'; rRect(ctx, 420 + i * 190, 880, 168, 44, 10); ctx.fill();
            ctx.fillStyle = '#e4e4e7'; ctx.font = `700 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(b, 504 + i * 190, 903);
          });
          ctx.fillStyle = '#dc2626'; rRect(ctx, 1410, 880, 150, 44, 10); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = `900 19px ${FONT}`; ctx.fillText('END CALL', 1485, 903);

          if (lt >= 1.2) drawStamp(ctx, 'CASSIUS, YOU ARE ON MUTE!!', W / 2, 466, popEase(clamp((lt - 1.2) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #32: empire_stock_ticker ($ROME Crash -48% -> Victory Moonshot +180%!)
        32(ctx, lt) {
          ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, W, H);
          // Grid lines
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)'; ctx.lineWidth = 2;
          for (let x = 100; x < W - 80; x += 120) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 790); ctx.stroke(); }
          for (let y = 140; y <= 780; y += 80) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(W - 90, y); ctx.stroke(); }

          // Top Ticker Tape
          ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, 86);
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(W, 86); ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 86); ctx.clip();
          const tx = W - ((lt * 290) % 2600);
          ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          const items = [
            ['$ROME  ', lt > 2.2 ? '+180.4% ▲' : '-48.2% ▼', lt > 2.2 ? '#4ade80' : '#f87171'],
            ['   |   $EGYPT_GRAIN  ', '+300.0% ▲', '#facc15'],
            ['   |   $GAUL_REBELS  ', '-99.1% ▼', '#f87171'],
            ['   |   $SPQR_GOLD  ', '+64.5% ▲', '#4ade80']
          ];
          let cx = tx;
          items.forEach(([k, v, col]) => {
            ctx.fillStyle = '#e2e8f0'; ctx.fillText(k, cx, 44); cx += ctx.measureText(k).width;
            ctx.fillStyle = col; ctx.fillText(v, cx, 44); cx += ctx.measureText(v).width;
          });
          ctx.restore();

          // Live Chart Path (Crash -> Dip -> Moonshot!)
          const pts = [
            [140, 380], [290, 420], [450, 560], [620, 690], [790, 720],
            [960, 680], [1120, 490], [1290, 360], [1460, 260], [1640, 175]
          ];
          const prog = smooth(0.15, 3.6, lt);
          const maxSeg = prog * (pts.length - 1);
          const isMoon = prog > 0.52;

          // Area fill under chart
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pts[0][0], 780);
          for (let i = 0; i < pts.length; i++) {
            if (i <= maxSeg) ctx.lineTo(pts[i][0], pts[i][1]);
            else {
              const prev = pts[i - 1], curr = pts[i], frac = maxSeg - (i - 1);
              ctx.lineTo(lerp(prev[0], curr[0], frac), lerp(prev[1], curr[1], frac));
              ctx.lineTo(lerp(prev[0], curr[0], frac), 780);
              break;
            }
          }
          if (maxSeg >= pts.length - 1) ctx.lineTo(pts[pts.length - 1][0], 780);
          ctx.closePath();
          const ag = ctx.createLinearGradient(0, 170, 0, 780);
          ag.addColorStop(0, isMoon ? 'rgba(34, 197, 94, 0.36)' : 'rgba(239, 68, 68, 0.36)');
          ag.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = ag; ctx.fill();

          // Glowing main line
          ctx.strokeStyle = isMoon ? '#22c55e' : '#ef4444'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          let tipX = pts[0][0], tipY = pts[0][1];
          for (let i = 0; i < pts.length; i++) {
            if (i <= maxSeg) {
              if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]); else ctx.lineTo(pts[i][0], pts[i][1]);
              tipX = pts[i][0]; tipY = pts[i][1];
            } else {
              const prev = pts[i - 1], curr = pts[i], frac = maxSeg - (i - 1);
              tipX = lerp(prev[0], curr[0], frac); tipY = lerp(prev[1], curr[1], frac);
              ctx.lineTo(tipX, tipY);
              break;
            }
          }
          ctx.stroke();
          ctx.restore();

          // Glowing dot or Rocket at tip
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(tipX, tipY, 14, 0, Math.PI * 2); ctx.fill();
          if (isMoon) {
            ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('🚀', tipX + 34, tipY - 24);
          }

          // Live Big Price Badge Top-Left
          const price = isMoon ? lerp(52, 280, (prog - 0.52) / 0.48) : lerp(100, 52, prog / 0.52);
          ctx.fillStyle = '#111827'; ctx.strokeStyle = isMoon ? '#22c55e' : '#ef4444'; ctx.lineWidth = 5;
          rRect(ctx, 130, 125, 430, 140, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('$ROME IMPERIAL INDEX', 162, 165);
          ctx.fillStyle = isMoon ? '#4ade80' : '#f87171'; ctx.font = `900 58px ${FONT}`;
          ctx.fillText(`${price.toFixed(1)} GOLD`, 162, 232);

          // Reaction Characters
          drawChar(ctx, { x: 1690, y: 845, scale: 2.1, dir: -1, role: 'king', face: isMoon ? 'money' : 'panic', sweat: !isMoon, phase: lt * 2, pose: isMoon ? 'cheer' : 'idle' });
          drawChar(ctx, { x: 310, y: 845, scale: 1.95, dir: 1, role: 'senator', face: isMoon ? 'wail' : 'smug', phase: lt * 2 });

          if (isMoon) drawStamp(ctx, 'TO THE MOON! +180% 📈', W / 2, 310, popEase(clamp((lt - 2.3) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
          else if (lt > 0.8) drawStamp(ctx, 'COUP RUMORS: -48% 📉', W / 2, 310, popEase(clamp((lt - 0.8) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #33: recruiting_interview (HR Desk interviewing Giant Horned Barbarian!)
        33(ctx, lt) {
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, W, 680);
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 680, W, 400);
          // Motivational corporate poster on wall
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, 740, 90, 440, 220, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('IMPERIAL HR DEPT', 960, 170);
          ctx.fillStyle = '#94a3b8'; ctx.font = `700 24px ${FONT}`; ctx.fillText('"WE ARE ONE BIG LEGION"', 960, 230);

          // Characters behind/across interview table
          drawChar(ctx, { x: 420, y: 760, scale: 2.3, dir: 1, role: 'king', cape: true, face: lt > 2.2 ? 'terrified' : 'awkward', sweat: lt > 2.0, phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 1460, y: 790, scale: 2.65, dir: -1, role: 'barbarian', weapon: 'axe', face: 'rage', phase: lt * 1.4, pose: 'sit' });

          // Interview wooden desk
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 210, 650, 1500, 195, 16); ctx.fill(); ctx.stroke();

          // Resume paper on desk
          ctx.save(); ctx.translate(930, 740); ctx.rotate(-0.04);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -180, -70, 360, 140, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('CV: THORGRIM THE LOOTER', -158, -32);
          ctx.fillStyle = '#dc2626'; ctx.font = `700 19px ${FONT}`;
          ctx.fillText('• 10 yrs Burning Villages', -158, 4);
          ctx.fillText('• Excel: Basic (Smashes PC)', -158, 36);
          ctx.restore();

          drawBubble(ctx, 480, 340, 'Where do you see yourself in 5 raids?', popEase(clamp((lt - 0.35) / 0.3, 0, 1)), 'down', 560);
          drawBubble(ctx, 1420, 340, 'SITTING IN YOUR CHAIR!!', popEase(clamp((lt - 1.65) / 0.3, 0, 1)), 'down', 480);

          if (lt >= 3.0) drawStamp(ctx, 'HIRED! (NEEDS ONBOARDING)', W / 2, 540, popEase(clamp((lt - 3.0) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.06);
        },

        // #34: performance_review (F- Loyalty Scorecard + Flaming PIP Scroll for Cassius!)
        34(ctx, lt, p = {}) {
          ctx.fillStyle = '#29201b'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#452c1e'; ctx.fillRect(0, 700, W, 380);
          ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(W, 700); ctx.stroke();

          // Giant Scorecard Clipboard in center-back
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 640, 75, 640, 560, 20); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#475569'; rRect(ctx, 845, 50, 230, 56, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('Q3 REVIEW: CASSIUS', W / 2, 155);

          const rows = [
            ['LOYALTY', 'F-', '#dc2626', 0.4],
            ['TAX ACCURACY', 'D', '#ea580c', 0.95],
            ['COUP ATTEMPTS', 'A+', '#16a34a', 1.5]
          ];
          rows.forEach(([k, g, col, t0], i) => {
            const ry = 255 + i * 115;
            ctx.fillStyle = INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(k, 700, ry);
            const p = popEase(clamp((lt - t0) / 0.28, 0, 1));
            if (p > 0.01) {
              ctx.save(); ctx.translate(1170, ry - 8); ctx.scale(p, p);
              ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -56, -34, 112, 68, 12); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fff'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(g, 0, 2);
              ctx.restore();
            }
          });

          // Emperor on left handing flaming PIP scroll to panicked Cassius on right
          // p.to_king: the right-hand official hands the bad review to the panicking king instead
          const toKing = !!p.to_king;
          drawChar(ctx, { x: 350, y: 845, scale: 2.35, dir: 1, role: 'king', cape: true, face: toKing ? (lt > 1.8 ? 'panic' : 'awkward') : 'troll', sweat: toKing, phase: toKing ? lt * 2 : lt, pose: toKing ? undefined : 'point' });
          drawChar(ctx, { x: 1560, y: 845, scale: 2.35, dir: -1, role: 'senator', face: toKing ? 'troll' : (lt > 1.8 ? 'panic' : 'awkward'), sweat: !toKing, phase: toKing ? lt : lt * 2, pose: toKing ? 'point' : undefined });

          // Literally Flaming PIP Scroll sliding across desk
          if (lt >= 1.9) {
            const sp = smooth(1.9, 2.9, lt), sx = toKing ? lerp(1340, 580, sp) : lerp(580, 1340, sp), sy = 690;
            const fl = Math.sin(lt * 24) * 10;
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(sx, sy - 25, 48 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(sx, sy - 20, 26, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, sx - 86, sy - 24, 172, 48, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('PIP NOTICE', sx, sy + 8);
          }

          if (lt >= 2.6) drawStamp(ctx, 'ON PERFORMANCE PLAN!', W / 2, 775, popEase(clamp((lt - 2.6) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #35: royal_powerpoint (Marble Auditorium + Slide 84/120 + Laser Pointer + Sleeping Senators!)
        35(ctx, lt) {
          ctx.fillStyle = '#1e2436'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 720, W, 360);

          // Giant Projection Screen
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10;
          rRect(ctx, 430, 58, 1350, 560, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(435, 63, 1340, 96);
          ctx.fillStyle = '#ffffff'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('Q3 IMPERIAL SYNERGY & TAX STRATEGY', 480, 126);
          ctx.fillStyle = '#fef08a'; ctx.textAlign = 'right'; ctx.font = `800 28px ${FONT}`;
          ctx.fillText('SLIDE 84 / 120', 1735, 124);

          // Absurd corporate bullet points popping in
          const bullets = [
            ['• 60% Tax Hike  =  "Patriotic Crowdfunding"', 0.3],
            ['• Unpaid Legions  =  "Lean Startup Culture"', 1.1],
            ['• Barbarian Raids  =  "Disruptive Competitors"', 1.9],
            ['• Next Steps: Circle Back in 201 AD', 2.7]
          ];
          bullets.forEach(([txt, t0], i) => {
            const a = clamp((lt - t0) / 0.3, 0, 1);
            if (a <= 0.01) return;
            ctx.save(); ctx.globalAlpha = a;
            ctx.fillStyle = i === 3 ? '#dc2626' : '#0f172a'; ctx.font = `800 36px ${FONT}`; ctx.textAlign = 'left';
            ctx.fillText(txt, 495, 240 + i * 95);
            ctx.restore();
          });

          // Emperor proudly presenting with red laser pointer beam
          drawChar(ctx, { x: 240, y: 810, scale: 2.25, dir: 1, role: 'king', cape: true, weapon: 'laser', face: 'proud', phase: lt, pose: 'point' });
          const dotX = 880 + Math.sin(lt * 4.5) * 340, dotY = 330 + Math.cos(lt * 3.2) * 120;
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(325, 635); ctx.lineTo(dotX, dotY); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(dotX, dotY, 12, 0, Math.PI * 2); ctx.fill();

          // 4 Sleeping Senators in foreground row with floating Zzz!
          [660, 960, 1260, 1560].forEach((sx, i) => {
            drawChar(ctx, { x: sx, y: 920, scale: 1.75, dir: -1, role: 'senator', face: 'sleep', phase: lt * 0.4 + i, pose: 'sit' });
            const zy = 685 - ((lt * 55 + i * 35) % 95);
            ctx.fillStyle = '#93c5fd'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText('Zzz', sx + 45, zy);
          });
        },

        // #36: hr_complaint_box (Cross-Section Cutaway: Golden HR Box -> Pipe -> Roaring Furnace!)
        36(ctx, lt) {
          // Left Room (Citizen Lobby) vs Right Room (Secret Furnace Room)
          ctx.fillStyle = '#f5ebe0'; ctx.fillRect(0, 0, W / 2, 740);
          ctx.fillStyle = '#291713'; ctx.fillRect(W / 2, 0, W / 2, 740);
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 740, W / 2, 340);
          ctx.fillStyle = '#1c1917'; ctx.fillRect(W / 2, 740, W / 2, 340);

          // Thick cutaway brick wall down center
          ctx.fillStyle = '#78716c'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          ctx.fillRect(W / 2 - 36, 0, 72, H); ctx.strokeRect(W / 2 - 36, -6, 72, H + 12);

          // Left side: Citizens dropping complaints into Golden HR Suggestion Box
          stamp(ctx, 'crowd_react', lt * 8, 220, 825, 1.35, false);
          drawChar(ctx, { x: 560, y: 830, scale: 2.15, dir: 1, role: 'citizen', tunicCol: '#2563eb', weapon: 'scroll', face: 'angry', phase: lt * 1.4, pose: 'point' });
          drawBubble(ctx, 480, 440, 'Lower the bread tax please!', popEase(clamp((lt - 0.3) / 0.3, 0, 1)), 'down', 460);

          // Golden HR Box on Left wall
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 735, 420, 190, 210, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; rRect(ctx, 765, 455, 130, 18, 6); ctx.fill();
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL', 830, 520); ctx.fillText('HR BOX', 830, 555);

          // Secret Metal Chute Pipe cutting right through the wall into a roaring brick furnace!
          ctx.fillStyle = '#475569'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(920, 490); ctx.lineTo(1320, 560); ctx.lineTo(1320, 640); ctx.lineTo(920, 570); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Scrolls sliding down chute into furnace continuously!
          for (let i = 0; i < 4; i++) {
            const u = (lt * 0.75 + i * 0.25) % 1;
            const px = lerp(830, 1390, u), py = lerp(520, 650, u);
            ctx.save(); ctx.translate(px, py); ctx.rotate(u * 4);
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -26, -12, 52, 24, 5); ctx.fill(); ctx.stroke();
            ctx.restore();
          }

          // Brick Furnace on right with flickering flames
          ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 1280, 490, 340, 320, 22); ctx.fill(); ctx.stroke();
          const fl = Math.sin(lt * 22) * 14;
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(1450, 725, 105 + fl * 0.4, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(1450, 725, 76 - fl * 0.3, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1450, 725, 42, Math.PI, 0); ctx.closePath(); ctx.fill();

          // Smug Emperor warming hands next to furnace
          drawChar(ctx, { x: 1740, y: 830, scale: 2.1, dir: -1, role: 'king', cape: true, face: 'troll', phase: lt });
          drawStamp(ctx, '"WE VALUE YOUR FEEDBACK!"', W / 2, 165, popEase(clamp((lt - 0.9) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.03);
        },

        // #37: salary_payday_queue (Pre-baked Impatient Soldiers Queue + 3 Copper Coins in Chest!)
        37(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650);
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Queue Sign "PAYDAY LINE: 4,000 TROOPS"
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 110, 120, 660, 84, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('PAYDAY QUEUE: 4,000 LEGIONARIES', 440, 174);

          // 8 Pre-baked Impatient Roman Soldiers tapping feet in queue!
          for (let i = 0; i < 8; i++) {
            stamp(ctx, 'legion_wait', lt * 10 + i * 1.4, 120 + i * 138, 835 + (i % 2) * 18, 1.38, false);
          }

          // Payday Wooden Table & Giant Open Chest on right
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1290, 670, 520, 175, 14); ctx.fill(); ctx.stroke();
          // Open chest
          ctx.fillStyle = '#92400e'; rRect(ctx, 1340, 540, 230, 135, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b'; rRect(ctx, 1358, 560, 194, 54, 6); ctx.fill();

          // Zoomed Callout Bubble showing literally 3 tiny copper coins + IOU!
          const zp = popEase(clamp((lt - 0.5) / 0.35, 0, 1));
          ctx.save(); ctx.translate(1455, 310); ctx.scale(zp, zp);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(0, 0, 148, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // 3 tiny copper coins
          [[-46, 20], [0, 32], [44, 18]].forEach(([cx, cy]) => {
            ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -78, -82, 156, 62, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('I.O.U.', 0, -40);
          ctx.fillStyle = INK; ctx.font = `800 22px ${FONT}`; ctx.fillText('TOTAL: 3 COINS', 0, 92);
          ctx.restore();

          // Sweating Emperor behind payday desk
          drawChar(ctx, { x: 1695, y: 805, scale: 2.1, dir: -1, role: 'king', cape: true, face: 'awkward', sweat: true, phase: lt });
          if (lt >= 1.8) drawStamp(ctx, 'PAYDAY MOVED TO Q5!', W / 2, 225, popEase(clamp((lt - 1.8) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.06);
        },

        // #38: all_hands_balcony (Palace Balcony Speech -> Angry Crowd -> "FREE PIZZA FRIDAYS!" Flip!)
        38(ctx, lt) {
          const pizzaDrop = lt >= 1.9;
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#fef08a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          // Grand Marble Palace Facade & Balcony (Upper half)
          ctx.fillStyle = '#f5ebe0'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(340, 60, 1240, 440); ctx.strokeRect(340, 60, 1240, 440);

          // Emperor on Balcony with megaphone
          drawChar(ctx, { x: W / 2, y: 410, scale: 1.95, dir: 1, role: 'king', cape: true, weapon: 'megaphone', face: pizzaDrop ? 'troll' : 'panic', sweat: !pizzaDrop, phase: lt * 2 });

          // Balcony Stone Balustrade
          ctx.fillStyle = '#e7e5e4'; rRect(ctx, 560, 395, 800, 110, 12); ctx.fill(); ctx.stroke();

          // Giant Unrolling Banner "FREE PIZZA FRIDAYS!" at 1.9s
          if (pizzaDrop) {
            const bp = smooth(1.9, 2.5, lt);
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
            rRect(ctx, 595, 500, 730, 160 * bp, 14); ctx.fill(); ctx.stroke();
            if (bp > 0.65) {
              ctx.fillStyle = '#fef08a'; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center';
              ctx.fillText('🍕 FREE PIZZA FRIDAYS! 🍕', W / 2, 595);
            }
          }

          // Massive Forum Crowd below (16 Pre-baked citizens)
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 680, W, 400);
          for (let i = 0; i < 16; i++) {
            const cx = 90 + i * 116;
            const cy = i % 2 === 0 ? 895 : 815;
            if (!pizzaDrop) {
              // Angry bobbing before pizza announcement
              const b = -Math.abs(Math.sin(lt * 10 + i)) * 14;
              drawChar(ctx, { x: cx, y: cy + b, scale: 1.15, dir: cx < W / 2 ? 1 : -1, role: 'citizen', tunicCol: i % 2 === 0 ? '#b45309' : '#475569', face: 'rage' });
            } else {
              stamp(ctx, 'crowd_react', lt * 14 + i * 1.2, cx, cy, 1.15, i % 2 === 1);
            }
          }

          drawBubble(ctx, W / 2 + 270, 210, pizzaDrop ? 'Problem solved!!' : 'Wait—hear me out!!', popEase(clamp((lt - 0.35) / 0.3, 0, 1)), 'left', 400);
          if (pizzaDrop) drawStamp(ctx, 'MORALE +5% (BARELY)', W / 2, 745, popEase(clamp((lt - 2.35) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #39: cavalry_charge (Epic 3-Layer Pre-Baked Heavy Roman Cavalry Thunder!)
        39(ctx, lt, p = {}) {
          const cavKey = p.ally_look === 'french' ? 'cavalry_gallop_french' : p.ally_look === 'cossack' || p.ally_look === 'russian' ? 'cavalry_gallop_cossack' : 'cavalry_gallop';
          const scoutRole = p.enemy_look === 'russian' || p.enemy_look === 'cossack' ? p.enemy_look : p.enemy_look === 'french' ? 'french' : 'rebel';
          // Camera hoofbeat rumble
          const rumbleY = Math.sin(lt * 42) * 5.5;
          ctx.save(); ctx.translate(0, rumbleY);

          // Dramatic Golden-Crimson Sunset Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 650);
          sky.addColorStop(0, '#1e1024'); sky.addColorStop(0.45, '#b45309'); sky.addColorStop(1, '#fde047');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          // Giant low sun
          ctx.fillStyle = 'rgba(254, 240, 138, 0.32)'; ctx.beginPath(); ctx.arc(1540, 440, 210, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1540, 440, 118, 0, Math.PI * 2); ctx.fill();

          // Parallax Distant Hills
          const p1 = (lt * 85) % 960;
          ctx.fillStyle = '#5c4033';
          ctx.beginPath(); ctx.moveTo(0, 645);
          for (let x = -960; x <= W + 960; x += 480) ctx.quadraticCurveTo(x - p1 + 240, 440, x - p1 + 480, 575);
          ctx.lineTo(W, 665); ctx.lineTo(0, 665); ctx.closePath(); ctx.fill();

          // Golden Dusty Battlefield Plain
          const gnd = ctx.createLinearGradient(0, 640, 0, H);
          gnd.addColorStop(0, '#b48a5a'); gnd.addColorStop(1, '#6b4c2e');
          ctx.fillStyle = gnd; ctx.fillRect(0, 640, W, H - 640);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(W, 640); ctx.stroke();

          // Horizontal Comic Speed Lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = 4;
          for (let s = 0; s < 16; s++) {
            const sx = ((W - lt * 1400 + hash01(s * 9.1) * W) % (W + 300) + (W + 300)) % (W + 300) - 150;
            const sy = 160 + hash01(s * 5.7) * 700;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 180, sy); ctx.stroke();
          }

          // 3 Depth Rows of Pre-baked Galloping Cavalry + Dust Plumes!
          const span = W + 520;
          for (let row = 0; row < 3; row++) {
            for (const c of CAVALRY_WAVE) {
              if (c.row !== row) continue;
              const cx = ((c.baseX + lt * c.spd) % span + span) % span - 260;
              // Swirling dust cloud behind hooves
              for (let d = 0; d < 3; d++) {
                ctx.fillStyle = `rgba(235, 210, 175, ${(0.34 - d * 0.08).toFixed(2)})`;
                ctx.beginPath(); ctx.arc(cx - 85 - d * 42, c.y - 12 - d * 10, (24 + d * 14) * c.sc, 0, Math.PI * 2); ctx.fill();
              }
              stamp(ctx, cavKey, lt * 16 + c.ph * SP_F, cx, c.y, c.sc, false);
            }
          }

          // Panicked enemy scouts sprinting ahead on far right!
          const scoutX = 1680 + lt * 75;
          if (scoutX < W + 120) {
            drawChar(ctx, { x: scoutX, y: 880, scale: 1.9, dir: 1, role: scoutRole, face: 'panic', sweat: true, phase: lt * 3.5, pose: 'hop' });
          }

          drawStamp(ctx, p.stamp_text || 'CAVALRY CHARGE!! 🐎', W / 2, 185, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.05);
          ctx.restore();
        },

        // #40: ambush_forest (Dark Pine Forest -> Glowing Eyes in Bushes -> Arrow Storm Trap!)
        40(ctx, lt) {
          const trapT = 1.45, trapped = lt >= trapT;

          // Deep atmospheric misty forest sky
          const sky = ctx.createLinearGradient(0, 0, 0, 720);
          sky.addColorStop(0, '#05140d'); sky.addColorStop(1, '#143322');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

          // Distant Tall Pine Trees
          for (let i = 0; i < 15; i++) {
            const tx = i * 145 - 20;
            ctx.fillStyle = '#0a2216';
            ctx.beginPath(); ctx.moveTo(tx, 140 + (i % 3) * 40); ctx.lineTo(tx - 95, 720); ctx.lineTo(tx + 95, 720); ctx.closePath(); ctx.fill();
          }

          // Narrow Muddy Forest Trail
          ctx.fillStyle = '#4a3b2c'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // Marching Purple Enemy Column along trail (nervous darting eyes -> total panic!)
          const dart = Math.sin(lt * 7);
          for (let i = 0; i < 5; i++) {
            const ex = 430 + i * 245 + (trapped ? Math.sin(lt * 18 + i) * 18 : lt * 36);
            drawChar(ctx, {
              x: ex, y: 840 + (i % 2) * 24, scale: 1.95,
              dir: trapped && i % 2 === 0 ? -1 : 1,
              role: 'rebel', shield: true, weapon: 'axe',
              face: trapped ? 'terrified' : 'darting',
              dart, sweat: trapped,
              phase: lt * (trapped ? 3.5 : 1.5),
              pose: trapped ? 'hop' : 'march'
            });
          }

          if (!trapped) {
            drawBubble(ctx, 960, 500, 'Huh... why did the birds stop singing?', popEase(clamp((lt - 0.25) / 0.3, 0, 1)), 'down', 560);
          }

          // Dense Foreground Bushes on Left & Right with GLOWING YELLOW AMBUSH EYES!
          const bushSpots = [[140, 760], [320, 790], [1600, 790], [1780, 760], [210, 460], [1710, 460]];
          bushSpots.forEach(([bx, by], i) => {
            ctx.fillStyle = '#064e3b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(bx, by, 125, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(bx - 75, by + 30, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(bx + 75, by + 30, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Glowing Roman Ambush Eyes appearing at t >= 0.7s!
            if (lt >= 0.65) {
              const ep = clamp((lt - 0.65) / 0.35, 0, 1);
              ctx.save(); ctx.globalAlpha = ep;
              ctx.fillStyle = '#facc15';
              ctx.beginPath(); ctx.ellipse(bx - 18, by - 12, 11, 6, 0.2, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.ellipse(bx + 18, by - 12, 11, 6, -0.2, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          });

          // 1.45s: MASSIVE ARROW VOLLEY FROM EVERY DIRECTION!
          if (trapped) {
            const at = lt - trapT;
            for (let a = 0; a < 36; a++) {
              const fromL = a % 2 === 0;
              const u = (at * 1.45 + hash01(a * 5.7)) % 1;
              const x0 = fromL ? 80 + hash01(a * 3.1) * 260 : W - 80 - hash01(a * 3.1) * 260;
              const y0 = 260 + hash01(a * 4.3) * 320;
              const x1 = 440 + hash01(a * 8.1) * 1040;
              const y1 = 680 + hash01(a * 9.3) * 190;
              const ax = lerp(x0, x1, u), ay = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 110;
              const px = lerp(x0, x1, Math.max(0, u - 0.14)), py = lerp(y0, y1, Math.max(0, u - 0.14)) - Math.sin(Math.max(0, u - 0.14) * Math.PI) * 110;
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)'; ctx.lineWidth = 4.5;
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, ay); ctx.stroke();
            }
            drawStamp(ctx, "IT'S A TRAP!! 🏹", W / 2, 225, popEase(clamp(at / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.06);
          }
        }
      };



let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Office HR & ambush (Tập 4)',
  scenes: [
    { id: 'royal_zoom_call', name_vi: 'Họp Zoom 4 Đế Chế', dur: 4.5,
      doc: 'Cassius is ranting on mute, Ptolemy froze on Wi-Fi, and Clodius just raged off the call!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[31](ctx, t); } },
    { id: 'empire_stock_ticker', name_vi: 'Bảng Chứng Khoán $ROME', dur: 4.5,
      doc: '$ROME crashes 48% on coup rumors—then rockets +180% the second you win the Tiber!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[32](ctx, t); } },
    { id: 'cavalry_charge', name_vi: 'Kỵ Binh Xung Phong', dur: 4.5,
      doc: 'Heavy cavalry thunders across the golden plain in a storm of lances and dust while an enemy scout flees; params: ally_look (roman|french|cossack), enemy_look (rebel|russian|cossack|french) for the fleeing scout, stamp_text.',
      params: { ally_look: 'roman', enemy_look: 'rebel', stamp_text: '' }, render: (ctx, t, p) => { ready(); RENDERERS[39](ctx, t, p || {}); } },
    { id: 'recruiting_interview', name_vi: 'Phỏng Vấn Tuyển Tướng', dur: 4.5,
      doc: 'HR asks the barbarian candidate: "Where do you see yourself in five raids?"',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[33](ctx, t); } },
    { id: 'performance_review', name_vi: 'Đánh Giá KPI Cuối Quý', dur: 4.5,
      doc: 'Senator Cassius scores F- on loyalty and receives an official flaming PIP scroll! to_king:true reverses it: the official hands the bad report to the panicking king.',
      params: { to_king: false }, render: (ctx, t, p) => { ready(); RENDERERS[34](ctx, t, p || {}); } },
    { id: 'hr_complaint_box', name_vi: 'Hòm Góp Ý Dân Đen', dur: 4.5,
      doc: 'Citizens drop feedback into the golden HR box—plumbed straight into the palace furnace!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[36](ctx, t); } },
    { id: 'salary_payday_queue', name_vi: 'Xếp Hàng Lĩnh Lương', dur: 4.5,
      doc: 'Four thousand legionaries line up for payday while the chest holds three copper coins.',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[37](ctx, t); } },
    { id: 'ambush_forest', name_vi: 'Phục Kích Rừng Rậm', dur: 4.5,
      doc: 'Enemy legions march straight into the dark pine forest—and arrows rain from every tree!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[40](ctx, t); } }
  ],
};
