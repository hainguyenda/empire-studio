// engine/scenes/packs/world_tour_pack.mjs
// Empire Studio — from Gemini's "Tập 11 (Cảnh #101–#110)" page: real redraws of hidden template scenes (#101, #102, #103, #104, #105, #106, #107, #108).
// Drawing code below is the page's code, unchanged, except #106 medieval_castle_moat, whose side view Claude fixed
// (meadow level with the castle foot, the moat as a water trench under the drawbridge, knights marching out in a line). Built-in texts can be replaced with params.texts.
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
        } else if (face === 'terrified' || face === 'panic') {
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
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath(); ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13);
            ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13); ctx.stroke();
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
        } else if (role === 'roman' || role === 'knight') {
          ctx.fillStyle = role === 'knight' ? '#2563eb' : '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'viking' || role === 'rebel') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.38, -R * 1.25, -R * 0.92, -R * 1.56); ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.38, -R * 1.25, R * 0.92, -R * 1.56); ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'sultan' || role === 'merchant') {
          ctx.fillStyle = role === 'sultan' ? '#f8fafc' : '#d97706';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.68, R * 1.18, R * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(dir * R * 0.22, -R * 0.72, R * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'emperor_east') {
          // Imperial Eastern flat mortarboard crown (Mianguan) with golden bead tassels!
          ctx.fillStyle = '#18181b';
          rRect(ctx, -R * 1.35, -R * 1.12, R * 2.7, R * 0.26, 4); ctx.fill(); ctx.stroke();
          rRect(ctx, -R * 0.72, -R * 0.86, R * 1.44, R * 0.34, 6); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
          [-0.9, -0.45, 0, 0.45, 0.9].forEach(ox => {
            ctx.beginPath(); ctx.moveTo(ox * R, -R * 0.86); ctx.lineTo(ox * R, -R * 0.44); ctx.stroke();
          });
        } else if (role === 'nomad') {
          // Pointed fur-trimmed Mongol steppe helmet!
          ctx.fillStyle = '#78350f';
          rRect(ctx, -R * 1.08, -R * 0.62, R * 2.16, R * 0.34, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath(); ctx.moveTo(-R * 0.82, -R * 0.62); ctx.lineTo(0, -R * 1.68); ctx.lineTo(R * 0.82, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, -R * 1.65, R * 0.16, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'maya') {
          // Giant colorful Mayan/Aztec feathered headdress!
          ['#ef4444', '#22c55e', '#facc15', '#38bdf8', '#22c55e', '#ef4444'].forEach((col, i) => {
            const ang = -1.15 + i * 0.46;
            ctx.save(); ctx.rotate(ang);
            ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -R * 1.35, R * 0.18, R * 0.68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
          });
          ctx.fillStyle = '#eab308'; rRect(ctx, -R * 0.96, -R * 0.72, R * 1.92, R * 0.3, 6); ctx.fill(); ctx.stroke();
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'egypt') {
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.moveTo(-R * 1.22, R * 0.56); ctx.lineTo(-R * 1.02, -R * 0.95); ctx.quadraticCurveTo(0, -R * 1.26, R * 1.02, -R * 0.95);
          ctx.lineTo(R * 1.22, R * 0.56); ctx.lineTo(R * 0.82, R * 0.46); ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.82, R * 0.46); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'roman', face = 'proud', sweat = false,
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
        } else if (pose === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 13;
          legA = Math.sin(cyc) * 0.2; legB = -legA;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'slash') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.12 + Math.sin(cyc) * 0.14) * dir;
          legA = 0.45; legB = -0.4;
          armAng = -1.35 + (Math.sin(cyc) + 1) * 1.1;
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
          ctx.fillStyle = role === 'rebel' ? '#4c1d95' : role === 'knight' ? '#1d4ed8' : '#991b1b';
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
        else if (role === 'emperor_east') { col = '#eab308'; shade = '#a16207'; }
        else if (role === 'sultan') { col = '#0d9488'; shade = '#115e59'; }
        else if (role === 'nomad') { col = '#92400e'; shade = '#451a03'; }
        else if (role === 'viking') { col = '#334155'; shade = '#1e293b'; }
        else if (role === 'maya') { col = '#059669'; shade = '#065f46'; }
        else if (role === 'knight') { col = '#94a3b8'; shade = '#475569'; }
        else if (role === 'rebel') { col = '#6b46c1'; shade = '#4c1d95'; }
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

        if (role === 'roman' || role === 'knight') {
          ctx.fillStyle = '#aeb4c2'; rRect(ctx, -torsoW * 0.75, -torsoH * 0.86, torsoW * 1.5, torsoH * 0.55, 8); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        } else if (role === 'king' || role === 'emperor_east' || role === 'sultan') {
          ctx.strokeStyle = role === 'emperor_east' ? '#dc2626' : '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'axe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'slash' ? (armAng + 0.5) * dir : -0.55 * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 40, 0); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(dir * 26, -3); ctx.quadraticCurveTo(dir * 46, -22, dir * 50, 0); ctx.quadraticCurveTo(dir * 46, 22, dir * 26, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'sword') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.6 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, 0, -4.5, dir * 48, 9, 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308'; rRect(ctx, -3, -11, 7, 22, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'bow') {
          ctx.save(); ctx.translate(hx + dir * 10, hy - 4);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.arc(0, 0, 22, -Math.PI * 0.45, Math.PI * 0.45, dir < 0); ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-dir * 8, 0); ctx.lineTo(dir * 28, 0); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'trophy') {
          ctx.save(); ctx.translate(hx, hy - 14);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(16, -18); ctx.lineTo(10, 4); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillRect(-4, 4, 8, 12); ctx.fillRect(-14, 15, 28, 6); ctx.strokeRect(-14, 15, 28, 6);
          ctx.restore();
        } else if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.28 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 30, 0); ctx.lineTo(dir * 54, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 48, -6); ctx.lineTo(dir * 68, 0); ctx.lineTo(dir * 48, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = role === 'viking' ? '#2563eb' : role === 'roman' ? '#dc2626' : '#4a3a2c';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 17, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 11 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        // Sheet 1: Steppe Nomad Horse Archer Galloping (#103)
        bakeSprite('steppe_rider', '1. Steppe Nomad Horse Archer Gallop (10 frames)', (g, p) => {
          const cyc = p * Math.PI * 2, hop = Math.sin(cyc) * 9;
          g.save(); g.translate(0, hop); g.rotate(Math.cos(cyc) * 0.08);
          g.fillStyle = 'rgba(15,10,14,0.22)'; g.beginPath(); g.ellipse(0, -hop, 62, 8, 0, 0, Math.PI * 2); g.fill();
          const f1 = Math.sin(cyc) * 28, f2 = Math.cos(cyc) * 28;
          g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
          g.beginPath(); g.moveTo(-34, -42); g.lineTo(-44 - f1, -2); g.moveTo(32, -42); g.lineTo(42 + f2, -2); g.stroke();
          g.fillStyle = '#a16207'; g.strokeStyle = INK; g.lineWidth = 4.5;
          rRect(g, -54, -80, 102, 40, 18); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(32, -72); g.lineTo(58, -108); g.lineTo(74, -95); g.lineTo(50, -56); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.ellipse(68, -100, 16, 11, 0.4, 0, Math.PI * 2); g.fill(); g.stroke();
          g.strokeStyle = '#713f12'; g.lineWidth = 9;
          g.beginPath(); g.moveTo(-22, -42); g.lineTo(-30 + f2, -2); g.moveTo(38, -42); g.lineTo(50 - f1, -2); g.stroke();
          drawChar(g, { x: -4, y: -54, scale: 0.76, dir: 1, role: 'nomad', weapon: 'bow', face: 'rage', phase: p, pose: 'sit' });
          g.restore();
        });

        // Sheet 2: Viking Raider Charging with Axe & Round Shield (#104)
        bakeSprite('viking_raider', '2. Viking Raider Charging Ashore (10 frames)', (g, p) =>
          drawChar(g, { role: 'viking', weapon: 'axe', shield: true, face: 'rage', dir: 1, phase: p, pose: 'hop' })
        );

        // Sheet 3: S-Tier Champion Marcus Cheering with Golden Trophy (#110)
        bakeSprite('trophy_cheer', '3. S-Tier Champion Marcus Holding Trophy (10 frames)', (g, p) =>
          drawChar(g, { role: 'roman', weapon: 'trophy', cape: true, face: 'proud', dir: 1, phase: p, pose: 'cheer' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#101 TO #110)
      // =========================================================================
      const SCENES = [
        {
          num: 101, id: 'desert_oasis_citadel', title: 'Thành Ốc Đảo Sa Mạc', tag: 'world', dur: 4.5, col: '#d97706',
          en: 'Golden domes shimmer beside a turquoise oasis as desert sultans welcome your envoy!',
          vi: 'Những mái vòm vàng lấp lánh bên ốc đảo xanh ngọc khi quốc vương sa mạc đón sứ giả!'
        },
        {
          num: 102, id: 'oriental_palace_court', title: 'Điện Chầu Á Đông', tag: 'world', dur: 4.5, col: '#b91c1c',
          en: 'Beneath curved crimson eaves and glowing red lanterns sits the Dragon Throne of the East!',
          vi: 'Dưới mái ngói cong đỏ rực và đèn lồng treo cao là Long Ỷ uy nghiêm của Hoàng đế Á Đông!'
        },
        {
          num: 103, id: 'steppe_nomad_yurts', title: 'Thảo Nguyên Lều Yurt', tag: 'world', dur: 4.5, col: '#15803d',
          en: 'White felt yurts dot the endless green steppe as nomad horse archers thunder past!',
          vi: 'Lều yurt trắng trải dài trên thảo nguyên xanh bát ngát khi kỵ cung du mục phóng ngựa qua!'
        },
        {
          num: 104, id: 'viking_longship_raid', title: 'Thuyền Rồng Viking', tag: 'world', dur: 4.5, col: '#1e3a8a',
          en: 'Dragon-headed longships burst from icy coastal fog as Viking raiders leap onto the shore!',
          vi: 'Chiến thuyền đầu rồng rẽ sương mù lạnh giá lao vào bờ khi chiến binh Viking đồng loạt đổ bộ!'
        },
        {
          num: 105, id: 'jungle_pyramid_temple', title: 'Kim Tự Tháp Rừng Rậm', tag: 'world', dur: 4.5, col: '#047857',
          en: 'Deep inside misty jungle vines rises an ancient stepped stone temple guarded by colorful parrots!',
          vi: 'Giữa rừng rậm mù sương hiện ra kim tự tháp bậc thang cổ đại cùng đàn vẹt nhiệt đới sặc sỡ!'
        },
        {
          num: 106, id: 'medieval_castle_moat', title: 'Lâu Đài Cầu Treo', tag: 'world', dur: 4.5, col: '#475569',
          en: 'Heavy iron chains clank as the medieval drawbridge slams down across the moat to unleash knights!',
          vi: 'Xích sắt kéo rầm rập hạ cầu treo qua hào nước sâu thẳm, thả đội kỵ sĩ áo giáp xung trận!'
        },
        {
          num: 107, id: 'mountain_pass_snow', title: 'Vượt Đèo Tuyết Alps', tag: 'world', dur: 4.5, col: '#0369a1',
          en: 'Hannibal leads armored war elephants straight over freezing Alpine snow peaks toward Rome!',
          vi: 'Hannibal đưa cả đàn voi chiến bọc giáp vượt thẳng qua những đỉnh đèo tuyết dãy Alps tiến về La Mã!'
        },
        {
          num: 108, id: 'river_delta_canal', title: 'Kênh Đào Châu Thổ', tag: 'world', dur: 4.5, col: '#0d9488',
          en: 'Golden grain barges glide effortlessly down your new delta canal ringing +80 FOOD nonstop!',
          vi: 'Từng đoàn thuyền lúa mì vàng ươm xuôi dòng kênh đào châu thổ mới, nhảy +80 LƯƠNG liên tục!'
        },
        {
          num: 109, id: 'vs_comparison_card', title: 'Thẻ So Sánh VS', tag: 'info', dur: 4.5, col: '#dc2626',
          en: 'Lightning splits the screen: ROME vs GAUL head-to-head stats in classic OverSimplified style!',
          vi: 'Tia sét xé đôi màn hình: so kè trực tiếp 3 chỉ số giữa La Mã và Gaul theo phong cách OverSimplified!'
        },
        {
          num: 110, id: 'tier_list_ranking', title: 'Bảng Xếp Hạng Tier List', tag: 'info', dur: 4.5, col: '#ea580c',
          en: 'S-Tier General Marcus lifts the golden trophy while Senator Cassius drops straight to F-Tier!',
          vi: 'Đại tướng Marcus hạng S ăn mừng nâng cúp vàng trong khi Nghị sĩ Cassius rớt thẳng xuống hạng F!'
        }
      ];

      const RENDERERS = {
        // #101: desert_oasis_citadel (Golden Onion Domes + Turquoise Oasis Pool + Swaying Palms + Sultan!)
        101(ctx, lt) {
          const sky = ctx.createLinearGradient(0, 0, 0, 560);
          sky.addColorStop(0, '#c2410c'); sky.addColorStop(0.55, '#f59e0b'); sky.addColorStop(1, '#fef3c7');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1540, 210, 96, 0, Math.PI * 2); ctx.fill();

          // Desert Citadel with Gleaming Golden Domes & Minarets in Midground!
          ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(460, 390, 980, 260); ctx.strokeRect(460, 390, 980, 260);
          // 3 Golden Domes
          [[680, 390, 95], [950, 390, 145], [1220, 390, 95]].forEach(([dx, dy, dr]) => {
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(dx, dy, dr, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(dx, dy - dr); ctx.lineTo(dx, dy - dr - 38); ctx.stroke();
          });
          // Tall Minarets on flanks
          [495, 1395].forEach(mx => {
            ctx.fillStyle = '#f5ebe0'; ctx.fillRect(mx - 26, 220, 52, 430); ctx.strokeRect(mx - 26, 220, 52, 430);
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(mx, 220, 26, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          });

          // Golden Sand Dunes + Sparkling Turquoise Oasis Pond!
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 620, W, 460);
          ctx.fillStyle = '#06b6d4'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(W / 2, 790, 440, 95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Shimmering water highlights
          ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4;
          for (let w = 0; w < 5; w++) {
            const wx = 720 + w * 125 + Math.sin(lt * 4 + w) * 16;
            ctx.beginPath(); ctx.moveTo(wx - 36, 780 + (w % 2) * 28); ctx.lineTo(wx + 36, 780 + (w % 2) * 28); ctx.stroke();
          }

          // Swaying Oasis Palm Trees framing left & right
          [240, 1680].forEach((px, i) => {
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 22; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(px, 760); ctx.quadraticCurveTo(px + (i === 0 ? 40 : -40), 540, px + (i === 0 ? 70 : -70), 390); ctx.stroke();
            const tx = px + (i === 0 ? 70 : -70), ty = 390;
            ctx.fillStyle = '#16a34a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            [-2.5, -1.6, -0.4, 0.4, 1.2].forEach(ang => {
              ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang + Math.sin(lt * 3 + i) * 0.06);
              ctx.beginPath(); ctx.ellipse(54, 0, 62, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
            });
          });

          // Desert Sultan welcoming Roman Envoy with trade chest!
          drawChar(ctx, { x: 640, y: 840, scale: 2.15, dir: 1, role: 'sultan', cape: true, face: 'proud', phase: lt });
          drawChar(ctx, { x: 1280, y: 840, scale: 2.15, dir: -1, role: 'roman', cape: true, face: 'delight', phase: lt });
          drawBubble(ctx, 640, 480, 'Welcome to the Golden Oasis!', popEase(clamp((lt - 0.45) / 0.3, 0, 1)), 'down', 460);

          drawStamp(ctx, 'DESERT OASIS CITADEL 🕌', W / 2, 145, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), '#d97706', '#fef08a', -0.04);
        },

        // #102: oriental_palace_court (Curved Crimson Roof Eaves + Glowing Red Lanterns + Golden Dragon Banner!)
        102(ctx, lt) {
          // Imperial Crimson & Gold Palace Interior
          const bg = ctx.createLinearGradient(0, 0, 0, 720);
          bg.addColorStop(0, '#450a0a'); bg.addColorStop(1, '#7f1d1d');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#e7dec8'; ctx.fillRect(0, 720, W, 360);

          // Red Lacquer Columns + Curved Golden Pagoda Roof Trim at Top!
          [180, 520, 1400, 1740].forEach(cx => {
            ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.fillRect(cx - 42, 120, 84, 620); ctx.strokeRect(cx - 42, 120, 84, 620);
            ctx.fillStyle = '#facc15'; ctx.fillRect(cx - 48, 120, 96, 36); ctx.strokeRect(cx - 48, 120, 96, 36);
          });
          // Curved Crimson & Gold Imperial Eave Beam
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(40, 145); ctx.quadraticCurveTo(W / 2, 185, W - 40, 145); ctx.lineTo(W - 90, 55); ctx.quadraticCurveTo(W / 2, 95, 90, 55); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Swaying Glowing Red Paper Lanterns!
          [350, 700, 1220, 1570].forEach((lx, i) => {
            const sw = Math.sin(lt * 3 + i * 1.4) * 0.08;
            ctx.save(); ctx.translate(lx, 155); ctx.rotate(sw);
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 55); ctx.stroke();
            ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(0, 102, 42, 52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.fillRect(-20, 48, 40, 12); ctx.fillRect(-20, 148, 40, 12);
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(0, 198); ctx.stroke();
            ctx.restore();
          });

          // Giant Golden Dragon Screen ("龍") behind Dragon Throne!
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 730, 265, 460, 460, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 185px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('龍', W / 2, 475);

          // Stepped Imperial Jade Dais + Eastern Emperor + Roman Ambassador!
          ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          rRect(ctx, 640, 680, 640, 90, 10); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: W / 2, y: 715, scale: 2.35, dir: 1, role: 'emperor_east', face: 'proud', phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 460, y: 845, scale: 2.05, dir: 1, role: 'roman', face: 'delight', phase: lt });
          drawChar(ctx, { x: 1460, y: 845, scale: 2.05, dir: -1, role: 'senator', face: 'sus', phase: lt });

          drawBubble(ctx, W / 2, 235, 'You want to trade silk for... copper?!', popEase(clamp((lt - 0.6) / 0.3, 0, 1)), 'down', 560);
          drawStamp(ctx, 'DRAGON THRONE OF THE EAST 🏮', W / 2, 115, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), '#991b1b', '#fef08a', -0.02);
        },

        // #103: steppe_nomad_yurts (Endless Green Steppe + White Yurts + 10 Pre-baked Galloping Nomad Horse Archers!)
        103(ctx, lt) {
          // Vast Blue Sky & Endless Rolling Emerald Steppe
          const sky = ctx.createLinearGradient(0, 0, 0, 520);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#e0f2fe');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 520);

          // Distant Steppe Hills & Fluffy White Clouds
          ctx.fillStyle = '#ffffff';
          [[310, 165], [960, 130], [1560, 185]].forEach(([cx, cy], i) => {
            const x = ((cx + lt * 22) % (W + 300)) - 150;
            ctx.beginPath(); ctx.arc(x, cy, 48, 0, Math.PI * 2); ctx.arc(x + 44, cy - 14, 56, 0, Math.PI * 2); ctx.arc(x + 92, cy, 44, 0, Math.PI * 2); ctx.fill();
          });

          ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, 500, W, 580);
          ctx.fillStyle = '#65a30d'; ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(640, 520, 1280, 610); ctx.quadraticCurveTo(1640, 540, W, 620); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

          // 4 Traditional White Felt Nomad Yurts with Red Wood Doors & Chimney Smoke!
          [[310, 640, 1.0], [740, 610, 0.85], [1220, 625, 0.92], [1640, 645, 1.05]].forEach(([yx, yy, sc], i) => {
            ctx.save(); ctx.translate(yx, yy); ctx.scale(sc, sc);
            // Smoke curling up
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath(); ctx.arc(Math.sin(lt * 3 + i) * 18, -165 - ((lt * 35 + i * 25) % 65), 24, 0, Math.PI * 2); ctx.fill();
            // White yurt dome + circular walls
            ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -115, -80, 230, 82, 10); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-125, -76); ctx.lineTo(0, -145); ctx.lineTo(125, -76); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Crimson & gold decorative trim + door
            ctx.fillStyle = '#dc2626'; rRect(ctx, -28, -62, 56, 62, 6); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-115, -45); ctx.lineTo(115, -45); ctx.stroke();
            ctx.restore();
          });

          // 10 Pre-baked Steppe Nomad Horse Archers Thundering Left -> Right Across Steppe!
          const span = W + 480;
          for (let i = 0; i < 10; i++) {
            const row = i % 3;
            const rx = ((i * 255 + lt * (360 + row * 85)) % span) - 240;
            const ry = 715 + row * 82;
            const sc = 1.0 + row * 0.24;
            ctx.fillStyle = 'rgba(235, 220, 185, 0.38)';
            ctx.beginPath(); ctx.arc(rx - 70, ry - 10, 22 * sc, 0, Math.PI * 2); ctx.fill();
            stamp(ctx, 'steppe_rider', lt * 16 + i * 1.4, rx, ry, sc, false);
          }

          drawStamp(ctx, 'STEPPE NOMAD HORDE! 🐎🏹', W / 2, 165, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#15803d', '#fef08a', -0.04);
        },

        // #104: viking_longship_raid (Misty Nordic Fjord + Dragon Longships + 8 Pre-baked Viking Raiders Leaping Ashore!)
        104(ctx, lt) {
          // Moody Misty Nordic Blue-Gray Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 560);
          sky.addColorStop(0, '#0f172a'); sky.addColorStop(1, '#475569');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);

          // Icy Fjord Mountains in mist
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(280, 240); ctx.lineTo(620, 480); ctx.lineTo(1060, 210); ctx.lineTo(1480, 460); ctx.lineTo(1760, 280); ctx.lineTo(W, 560); ctx.closePath(); ctx.fill();

          // Dark Choppy North Sea + Sandy Rocky Beach on Right Half!
          ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 540, W, 540);
          ctx.fillStyle = '#9ca3af'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(960, 620); ctx.quadraticCurveTo(1060, 820, 880, H); ctx.lineTo(W, H); ctx.lineTo(W, 580); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Dragon-Headed Viking Longship with Red-White Striped Sail surging into shore!
          const shipX = lerp(280, 690, smooth(0, 2.2, lt));
          ctx.save(); ctx.translate(shipX, 745 + Math.sin(lt * 5) * 9);
          // Mast & Striped Square Sail
          ctx.fillStyle = '#451a03'; ctx.fillRect(-12, -310, 24, 290);
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.fillRect(-145 + s * 58, -280, 58, 175); ctx.strokeRect(-145 + s * 58, -280, 58, 175);
          }
          // Longship Hull + Fierce Carved Dragon Prow!
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-260, -20); ctx.lineTo(260, -20); ctx.quadraticCurveTo(325, -45, 315, -135);
          ctx.lineTo(355, -155); ctx.lineTo(315, -110); ctx.quadraticCurveTo(335, 35, 220, 65); ctx.lineTo(-220, 65); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Row of colorful round Viking shields hanging along gunwale!
          for (let sh = 0; sh < 7; sh++) {
            ctx.fillStyle = sh % 2 === 0 ? '#2563eb' : '#facc15';
            ctx.beginPath(); ctx.arc(-165 + sh * 56, 10, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.restore();

          // 8 Pre-baked Horned Viking Raiders Leaping Ashore & Charging Right!
          for (let i = 0; i < 8; i++) {
            const vx = lerp(680, 1140, smooth(0.3, 2.8, lt)) + (i % 4) * 165 + (i >= 4 ? 70 : 0);
            const vy = i < 4 ? 765 : 875;
            stamp(ctx, 'viking_raider', lt * 16 + i * 1.3, vx, vy, i < 4 ? 1.25 : 1.48, false);
          }

          // Drifting Coastal Fog Bands
          for (let f = 0; f < 5; f++) {
            const fx = ((f * 450 + lt * 65) % (W + 400)) - 200;
            ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
            ctx.beginPath(); ctx.ellipse(fx, 560 + (f % 2) * 80, 320, 55, 0, 0, Math.PI * 2); ctx.fill();
          }

          drawStamp(ctx, 'VIKING LONGSHIP RAID!! 🪓⛵', W / 2, 165, popEase(clamp((lt - 0.4) / 0.3, 0, 1)), '#1e3a8a', '#fef08a', -0.04);
        },

        // #105: jungle_pyramid_temple (Misty Jungle + Ancient Stepped Mayan Pyramid + Flying Tropical Parrots!)
        105(ctx, lt) {
          // Lush Tropical Emerald Jungle Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 640);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(0.55, '#34d399'); sky.addColorStop(1, '#fef08a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 640);

          // Giant Ancient Stepped Mayan Stone Pyramid in Center!
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          for (let tier = 0; tier < 5; tier++) {
            const tw = 960 - tier * 155, ty = 640 - tier * 88;
            rRect(ctx, W / 2 - tw / 2, ty, tw, 92, 6); ctx.fill(); ctx.stroke();
          }
          // Top Temple Sanctuary + Golden Sun Disk!
          ctx.fillStyle = '#d6d3d1'; rRect(ctx, W / 2 - 125, 165, 250, 125, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b'; rRect(ctx, W / 2 - 48, 215, 96, 75, 6); ctx.fill();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(W / 2, 125, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Central Steep Stone Staircase climbing pyramid
          ctx.fillStyle = '#d6cfc2';
          ctx.beginPath(); ctx.moveTo(W / 2 - 130, 730); ctx.lineTo(W / 2 - 72, 285); ctx.lineTo(W / 2 + 72, 285); ctx.lineTo(W / 2 + 130, 730); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Lush Jungle Floor & Foreground Hanging Vines
          ctx.fillStyle = '#14532d'; ctx.fillRect(0, 710, W, 370);
          ctx.strokeStyle = '#15803d'; ctx.lineWidth = 10;
          [140, 320, 1600, 1780].forEach((vx, i) => {
            ctx.beginPath(); ctx.moveTo(vx, 0); ctx.quadraticCurveTo(vx + Math.sin(lt * 2 + i) * 35, 260, vx - 20, 480); ctx.stroke();
          });

          // Colorful Tropical Macaw Parrots flapping across jungle canopy!
          [0, 1, 2].forEach(i => {
            const px = ((i * 580 + lt * 260) % (W + 240)) - 120;
            const py = 210 + i * 95 + Math.sin(lt * 8 + i) * 24;
            const wing = Math.sin(lt * 22 + i * 2) * 18;
            ctx.fillStyle = i === 1 ? '#38bdf8' : '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(px, py, 24, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(px - 10, py); ctx.lineTo(px - 22, py - 24 + wing); ctx.lineTo(px + 12, py); ctx.closePath(); ctx.fill(); ctx.stroke();
          });

          // Feathered Mayan Chief greeting amazed Roman Explorer!
          drawChar(ctx, { x: 640, y: 845, scale: 2.25, dir: 1, role: 'maya', face: 'proud', phase: lt });
          drawChar(ctx, { x: 1280, y: 845, scale: 2.2, dir: -1, role: 'roman', face: 'delight', phase: lt });
          drawBubble(ctx, 640, 460, 'Our calendar ends in 2012. Good luck!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 560);

          drawStamp(ctx, 'ANCIENT JUNGLE PYRAMID 🦜🏛️', W / 2, 96, popEase(clamp((lt - 0.3) / 0.3, 0, 1)), '#047857', '#fef08a', -0.02);
        },

        // #106: medieval_castle_moat (Stone Castle + Clanking Iron Chains Lowering Drawbridge + Knights!)
        106(ctx, lt) {
          const bridgeP = smooth(0.3, 1.7, lt);
          // (Claude) side view fixed: the meadow is level with the castle foot and the moat is a water trench in front of
          // the gate (the page drew the grass above the castle base and the moat as a tall square block).
          const GY = 760, MX0 = 715, MX1 = 1215;
          const sky = ctx.createLinearGradient(0, 0, 0, GY);
          sky.addColorStop(0, '#1e3a8a'); sky.addColorStop(1, '#93c5fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GY);
          ctx.fillStyle = '#3f6212'; ctx.beginPath(); ctx.moveTo(MX1, GY);
          for (let x = MX1; x <= W; x += 40) ctx.lineTo(x, GY - Math.min(1, (x - MX1) / 260) * (70 + Math.sin(x * 0.006) * 40));
          ctx.lineTo(W, GY); ctx.closePath(); ctx.fill();                                   // far hills
          ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, GY, W, H - GY);                        // meadow
          ctx.fillStyle = '#5b3a1e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;              // trench banks
          ctx.beginPath(); ctx.moveTo(MX0, GY); ctx.lineTo(MX0 + 30, H); ctx.lineTo(MX1 - 30, H); ctx.lineTo(MX1, GY); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.moveTo(MX0 + 8, GY + 40);          // water with a wavy surface
          for (let x = MX0 + 8; x <= MX1 - 8; x += 20) ctx.lineTo(x, GY + 40 + Math.sin(x * 0.05 + lt * 4) * 5);
          ctx.lineTo(MX1 - 26, H); ctx.lineTo(MX0 + 26, H); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
          for (let k = 0; k < 4; k++) { const wx = MX0 + 70 + k * 110 + Math.sin(lt * 2 + k) * 12; ctx.beginPath(); ctx.moveTo(wx, GY + 90 + k * 22); ctx.lineTo(wx + 46, GY + 90 + k * 22); ctx.stroke(); }

          // Towering Stone Medieval Castle on Left Half with Blue Pennants!
          ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(60, 240, 680, 520); ctx.strokeRect(60, 240, 680, 520);
          // Corner towers
          [110, 630].forEach(tx => {
            ctx.fillStyle = '#64748b'; ctx.fillRect(tx - 68, 120, 136, 640); ctx.strokeRect(tx - 68, 120, 136, 640);
            ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.moveTo(tx - 82, 125); ctx.lineTo(tx, 25); ctx.lineTo(tx + 82, 125); ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          // Dark arched portcullis gateway
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.moveTo(460, 740); ctx.lineTo(460, 540); ctx.arc(580, 540, 120, Math.PI, 0); ctx.lineTo(700, 740); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Massive Wooden Drawbridge Lowering Down across Moat on Iron Chains!
          const ang = lerp(-1.45, 0, bridgeP);
          ctx.save(); ctx.translate(715, 762); ctx.rotate(ang);
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 0, -28, 495, 36, 6); ctx.fill(); ctx.stroke();
          ctx.restore();
          // Iron chains connecting castle top to bridge tip
          const tipX = 715 + Math.cos(ang) * 470, tipY = 750 + Math.sin(ang) * 470;
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 8; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.moveTo(710, 390); ctx.lineTo(tipX, tipY); ctx.stroke(); ctx.setLineDash([]);

          // Armored Medieval Knights marching out across lowered drawbridge!
          if (bridgeP >= 0.88) {
            const kt = lt - 1.55;
            [0, 1, 2, 3].forEach(i => {
              const kx = lerp(560 - i * 40, 1560 - i * 190, smooth(i * 0.25, 2.2 + i * 0.25, kt));   // (Claude) one after another, not in a clump
              drawChar(ctx, { x: kx, y: 742, scale: 1.95, dir: 1, role: 'knight', weapon: 'spear', shield: true, cape: true, face: 'angry', phase: lt * 2.4 + i * 0.3, pose: 'march' });
            });
          }

          drawStamp(ctx, 'LOWER THE DRAWBRIDGE! 🏰⚔️', W / 2 + 120, 165, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#1d4ed8', '#fef08a', -0.04);
        },

        // #107: mountain_pass_snow (Hannibal Crossing Snowy Alpine Peaks with Armored War Elephants!)
        107(ctx, lt) {
          // Freezing Alpine Blue-White Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#0f172a'); sky.addColorStop(0.55, '#1d4ed8'); sky.addColorStop(1, '#e0f2fe');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

          // Jagged Snow-Capped Alps Peaks!
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-40, 740); ctx.lineTo(360, 160); ctx.lineTo(740, 520); ctx.lineTo(1180, 120); ctx.lineTo(1580, 480); ctx.lineTo(1960, 190); ctx.lineTo(1960, 740); ctx.closePath(); ctx.fill(); ctx.stroke();
          // White snow caps
          ctx.fillStyle = '#ffffff';
          [[360, 160, 130], [1180, 120, 155]].forEach(([px, py, pw]) => {
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - pw, py + pw * 1.15); ctx.lineTo(px - pw * 0.3, py + pw * 0.9); ctx.lineTo(px, py + pw * 1.2); ctx.lineTo(px + pw * 0.4, py + pw * 0.9); ctx.lineTo(px + pw, py + pw * 1.15); ctx.closePath(); ctx.fill();
          });

          // Steep Diagonal Snowy Mountain Pass Trail rising left -> right!
          ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 860); ctx.lineTo(W, 600); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Armored Carthaginian War Elephant trudging heroically up the steep snowy pass!
          const p = smooth(0, 4.3, lt);
          const ex = lerp(340, 1180, p), ey = lerp(855, 740, p);
          ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.13);
          const step = Math.sin(lt * 10) * 12;
          ctx.fillStyle = '#64748b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -95 + step * 0.5, -85, 42, 85, 12); ctx.fill(); ctx.stroke();
          rRect(ctx, 42 - step * 0.5, -85, 42, 85, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#788496'; rRect(ctx, -125, -215, 235, 150, 56); ctx.fill(); ctx.stroke();
          // Snow-dusted purple Carthage blanket + Warm Scarf around elephant neck!
          ctx.fillStyle = '#7e22ce'; rRect(ctx, -78, -212, 136, 95, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; rRect(ctx, 56, -182, 34, 88, 12); ctx.fill(); ctx.stroke();
          // Head & ivory tusk
          ctx.fillStyle = '#788496'; ctx.beginPath(); ctx.arc(105, -172, 60, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.moveTo(132, -142); ctx.quadraticCurveTo(210, -118, 240, -165); ctx.quadraticCurveTo(200, -96, 128, -122); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Hannibal & Marching Soldiers trekking ahead of elephant!
          drawChar(ctx, { x: ex + 260, y: ey - 26, scale: 1.9, dir: 1, role: 'rebel', weapon: 'sword', cape: true, face: 'rage', phase: lt * 2, pose: 'march' });
          drawBubble(ctx, ex + 270, ey - 310, 'Nobody expects Alpine elephants!!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 500);

          // Driving Falling Snowflakes
          ctx.fillStyle = '#ffffff';
          for (let s = 0; s < 75; s++) {
            const fx = ((hash01(s * 7.3) * W - lt * 320) % W + W) % W, fy = ((hash01(s * 13.1) * H + lt * 260) % H);
            ctx.beginPath(); ctx.arc(fx, fy, 4 + (s % 4), 0, Math.PI * 2); ctx.fill();
          }

          drawStamp(ctx, 'CROSSING THE ALPS! 🐘❄️', W / 2 - 120, 145, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#0369a1', '#fef08a', -0.04);
        },

        // #108: river_delta_canal (Sunlit Green River Delta Canal + Golden Grain Barges Gliding + +80 FOOD!)
        108(ctx, lt) {
          // Bright Sunlit Farming Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 440);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#fef9c3');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 440);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1620, 155, 76, 0, Math.PI * 2); ctx.fill();

          // Lush Terraced Green & Gold Delta Farmlands flanking central blue canal!
          ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 430, W, 650);
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 465, 580, 160); ctx.fillRect(1340, 465, 580, 160);

          // Wide Sparkling Blue Irrigation Canal cutting cleanly from horizon to foreground!
          ctx.fillStyle = '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(760, 430); ctx.lineTo(1160, 430); ctx.lineTo(1540, H); ctx.lineTo(380, H); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Animated water flow chevrons
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)'; ctx.lineWidth = 5;
          for (let w = 0; w < 6; w++) {
            const wy = 470 + ((lt * 160 + w * 110) % 580);
            ctx.beginPath(); ctx.moveTo(W / 2 - 80, wy); ctx.lineTo(W / 2, wy + 24); ctx.lineTo(W / 2 + 80, wy); ctx.stroke();
          }

          // 3 Loaded Golden Grain Barges gliding smoothly down the delta canal!
          [0, 1, 2].forEach(i => {
            const u = (lt * 0.36 + i * 0.33) % 1;
            const by = lerp(490, 920, u);
            const sc = lerp(0.62, 1.38, u);
            const bx = W / 2 + (i - 1) * 145 * u;
            ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
            // Piled Golden Grain Sacks
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            for (let g = 0; g < 5; g++) { ctx.beginPath(); ctx.ellipse(-52 + g * 26, -24 - (g % 2) * 14, 24, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
            // Wooden Barge Hull
            ctx.fillStyle = '#92400e'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(-110, -14); ctx.lineTo(110, -14); ctx.lineTo(82, 26); ctx.lineTo(-82, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();

            // Floating +80 FOOD popups!
            ctx.save(); ctx.globalAlpha = 1 - u;
            ctx.fillStyle = '#4ade80'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeText('+80 FOOD!', bx, by - 75 - u * 65); ctx.fillText('+80 FOOD!', bx, by - 75 - u * 65);
            ctx.restore();
          });

          // Proud Emperor inspecting canal on left bank!
          drawChar(ctx, { x: 265, y: 840, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'proud', phase: lt * 2, pose: 'cheer' });
          drawStamp(ctx, 'DELTA CANAL BOOM! +80 FOOD 🌾⛵', W / 2, 155, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#0d9488', '#fef08a', -0.04);
        },

        // #109: vs_comparison_card (Opening of Infographics Pack! Diagonal Split + Lightning Bolt + Fiery VS + 3 Stat Bars!)
        109(ctx, lt) {
          // Dramatic Diagonal Split Screen: Crimson Rome (Left) vs Purple Gaul (Right)!
          ctx.fillStyle = '#991b1b';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W / 2 + 120, 0); ctx.lineTo(W / 2 - 120, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#581c87';
          ctx.beginPath(); ctx.moveTo(W / 2 + 120, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W / 2 - 120, H); ctx.closePath(); ctx.fill();

          // Diagonal Crackling Golden Lightning Divider!
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14; ctx.lineJoin = 'miter';
          ctx.beginPath();
          ctx.moveTo(W / 2 + 120, 0); ctx.lineTo(W / 2 + 30, 260); ctx.lineTo(W / 2 + 75, 420);
          ctx.lineTo(W / 2 - 65, 680); ctx.lineTo(W / 2 - 20, 820); ctx.lineTo(W / 2 - 120, H);
          ctx.stroke();

          // Left Champion (Rome) & Right Champion (Gaul) facing off!
          drawChar(ctx, { x: 430, y: 600, scale: 2.6, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage', phase: lt * 2 });
          drawChar(ctx, { x: 1490, y: 600, scale: 2.6, dir: -1, role: 'rebel', weapon: 'axe', shield: true, cape: true, face: 'rage', phase: lt * 2 });

          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.font = `900 58px ${FONT}`; ctx.textAlign = 'center';
          ctx.strokeText('ROME (YOU)', 430, 130); ctx.fillText('ROME (YOU)', 430, 130);
          ctx.strokeText('GAUL REBELS', 1490, 130); ctx.fillText('GAUL REBELS', 1490, 130);

          // Giant Blazing "VS" Starburst Badge in Exact Center!
          const vPop = popEase(clamp(lt / 0.32, 0, 1)) * (1 + Math.sin(lt * 10) * 0.04);
          ctx.save(); ctx.translate(W / 2, 345); ctx.scale(vPop, vPop);
          ctx.fillStyle = '#f97316'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath();
          for (let i = 0; i < 18; i++) {
            const rad = i % 2 === 0 ? 135 : 88, ang = (i / 18) * Math.PI * 2;
            if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText('VS', 0, 6); ctx.fillText('VS', 0, 6);
          ctx.restore();

          // 3 Animated Head-to-Head Comparison Stat Bars at Bottom!
          const stats = [
            { lbl: 'ARMY SIZE',   lVal: '4,200', rVal: '6,000', lPct: 0.65, rPct: 0.92, t0: 0.45 },
            { lbl: 'TREASURY',    lVal: '60 G',  rVal: '450 G', lPct: 0.18, rPct: 0.78, t0: 1.05 },
            { lbl: 'STRATEGY IQ', lVal: '999 ★', rVal: '12',    lPct: 0.98, rPct: 0.14, t0: 1.65 }
          ];
          stats.forEach((st, i) => {
            const p = smooth(st.t0, st.t0 + 0.6, lt);
            const ry = 635 + i * 95;
            ctx.fillStyle = 'rgba(11, 13, 20, 0.86)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
            rRect(ctx, 180, ry, W - 360, 74, 14); ctx.fill(); ctx.stroke();

            // Center stat label
            ctx.fillStyle = '#fef08a'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(st.lbl, W / 2, ry + 38);

            // Left Rome Bar (grows left from center)
            const barW = 540;
            ctx.fillStyle = '#dc2626'; rRect(ctx, W / 2 - 145 - barW * st.lPct * p, ry + 16, barW * st.lPct * p, 42, 8); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(st.lVal, 210, ry + 38);

            // Right Gaul Bar (grows right from center)
            ctx.fillStyle = '#a855f7'; rRect(ctx, W / 2 + 145, ry + 16, barW * st.rPct * p, 42, 8); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.fillText(st.rVal, W - 210, ry + 38);
          });
        },

        // #110: tier_list_ranking (Classic S/A/B/C/F Tier List Dropping Portraits + Pre-baked Trophy Champion Marcus!)
        110(ctx, lt, P = {}, info = {}) {
          if (['title', 'top_name', 'top_tier', 'top_who', 'bottom_name', 'bottom_tier', 'bottom_who'].some(k => P[k] !== undefined)) return tierParams(ctx, lt, P, info);
          ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, H);

          // Header Bar
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 140, 26, W - 280, 76, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('🏆  IMPERIAL CABINET TIER LIST (YEAR 200 AD)  🏆', W / 2, 65);

          // 5 Classic Tier Rows: S, A, B, C, F
          const tiers = [
            { k: 'S', col: '#ef4444', y: 122 },
            { k: 'A', col: '#f97316', y: 282 },
            { k: 'B', col: '#eab308', y: 442 },
            { k: 'C', col: '#22c55e', y: 602 },
            { k: 'F', col: '#64748b', y: 762 }
          ];
          tiers.forEach(tr => {
            ctx.fillStyle = tr.col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, 140, tr.y, 155, 144, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#1f2937'; rRect(ctx, 310, tr.y, 1470, 144, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `900 72px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(tr.k, 218, tr.y + 74);
          });

          // Ranked Character Portrait Cards snapping cleanly into their Tiers!
          const ranked = [
            { x: 430, y: 194, role: 'roman',   face: 'proud',   name: 'MARCUS',  t0: 0.35, bg: '#fef08a' }, // S-Tier!
            { x: 650, y: 194, role: 'king',    face: 'troll',   name: 'YOU',     t0: 0.85, bg: '#fde047' }, // S-Tier!
            { x: 430, y: 354, role: 'sultan',  face: 'proud',   name: 'SULTAN',  t0: 1.35, bg: '#fed7aa' }, // A-Tier
            { x: 430, y: 514, role: 'egypt',   face: 'smug',    name: 'PTOLEMY', t0: 1.85, bg: '#fef9c3' }, // B-Tier
            { x: 430, y: 674, role: 'rebel',   face: 'angry',   name: 'CLODIUS', t0: 2.35, bg: '#bbf7d0' }, // C-Tier
            { x: 430, y: 834, role: 'senator', face: 'ko',      name: 'CASSIUS', t0: 2.85, bg: '#fecaca' }  // F-Tier!!
          ];
          ranked.forEach(c => {
            const p = popEase(clamp((lt - c.t0) / 0.28, 0, 1));
            if (p <= 0.01) return;
            ctx.save(); ctx.translate(c.x, c.y); ctx.scale(p, p);
            ctx.fillStyle = c.bg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, -88, -60, 176, 120, 14); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: 0, y: -6, R: 34, role: c.role, face: c.face, dir: 1 });
            ctx.fillStyle = INK; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText(c.name, 0, 48);
            ctx.restore();
          });

          // Pre-baked S-Tier Champion Marcus cheering with Golden Trophy on the S-Tier row!
          if (lt >= 0.6) {
            stamp(ctx, 'trophy_cheer', lt * 12, 1620, 255, 1.05, true);
          }

          // Giant F-Tier Laughing Stamp next to Cassius!
          if (lt >= 3.0) {
            drawStamp(ctx, 'STRAIGHT TO F-TIER!! 🗑️', 1120, 834, popEase(clamp((lt - 3.0) / 0.26, 0, 1)), '#dc2626', '#fef08a', -0.04);
          }
        }
      };


// tier_list_ranking with params: title, top_name + top_tier (promoted to the top row, holds a trophy), bottom_name + bottom_tier (dropped to the bottom row; long tier text shrinks to fit)
function tierParams(ctx, lt, P, info) {
  const cast = info.cast || {}, up = v => String(v || '').toUpperCase();
  const whoOf = name => { const n = up(name); if (!n) return null; if (/\bYOU\b|NAPOLEON|EMPEROR/.test(n)) return 'king';
    for (const [k, c] of Object.entries(cast)) { const w = up(c.name).split(/[^A-Z]+/).filter(x => x.length > 2); if (w.some(x => n.includes(x))) return k; } return null; };
  const fit = (txt, x, y, w, h, max) => { const words = up(txt).split(/\s+/); let fs = max, lines;
    for (; fs > 12; fs -= 2) { ctx.font = `900 ${fs}px ${FONT}`; lines = []; let ln = ''; for (const wd of words) { const t2 = ln ? ln + ' ' + wd : wd; if (ctx.measureText(t2).width > w && ln) { lines.push(ln); ln = wd; } else ln = t2; } lines.push(ln);
      if (lines.length * fs * 1.1 <= h && lines.every(l => ctx.measureText(l).width <= w)) break; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * fs * 1.1)); };
  ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rRect(ctx, 140, 26, W - 280, 76, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a'; fit(P.title || 'TIER LIST', W / 2, 65, W - 340, 66, 38);
  const rows = [['S', '#ef4444', 122], ['A', '#f97316', 282], ['B', '#eab308', 442], ['C', '#22c55e', 602], ['F', '#64748b', 762]];
  rows.forEach(([k, col, y], i) => {
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, 140, y, 155, 144, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f2937'; rRect(ctx, 310, y, 1470, 144, 14); ctx.fill(); ctx.stroke();
    const lab = i === 0 && P.top_tier ? P.top_tier : i === 4 && P.bottom_tier ? P.bottom_tier : k;
    ctx.fillStyle = INK; fit(lab, 218, y + 72, 135, 128, 72);
  });
  const card = (name, x, y, s, face, key) => {
    const who = key || whoOf(name);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, -100, -66, 200, 132, 14); ctx.fill(); ctx.stroke();
    ctx.save(); rRect(ctx, -100, -66, 200, 104, 14); ctx.clip();
    if (who && who !== 'king' && globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_DRAW_CAST) globalThis.EMPIRE_DRAW_CAST(ctx, { x: 0, y: 120, scale: 0.95, dir: 1, who, face, phase: lt });
    else drawHead(ctx, { x: 0, y: -8, R: 34, role: who === 'king' ? 'king' : who === 'general' ? 'roman' : 'senator', face, dir: 1 });
    ctx.restore();
    ctx.fillStyle = INK; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(up(name), 0, 52);
    ctx.restore();
  };
  if (P.top_name || P.top_who) {   // promoted: rises from the B row to the top row, then lifts a trophy
    const u = clamp((lt - 0.4) / 1.1, 0, 1), e = 1 - Math.pow(1 - u, 3), y = 514 + (194 - 514) * e, x = 520;
    card(P.top_name || P.top_who, x, y, 1, lt > 1.5 ? 'proud' : 'nervous', P.top_who);
    if (lt > 1.5) { const k = popEase(clamp((lt - 1.5) / 0.3, 0, 1)); ctx.save(); ctx.translate(x + 150, 194); ctx.scale(k, k); ctx.rotate(Math.sin(lt * 6) * 0.08);
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-36, -50); ctx.lineTo(36, -50); ctx.quadraticCurveTo(34, 6, 0, 10); ctx.quadraticCurveTo(-34, 6, -36, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-40, -30, 14, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(40, -30, 14, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
      ctx.fillRect(-8, 10, 16, 22); ctx.strokeRect(-8, 10, 16, 22); rRect(ctx, -30, 32, 60, 16, 4); ctx.fill(); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + lt, r = 80 + Math.sin(lt * 5 + i) * 10; ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x + 150 + Math.cos(a) * r, 180 + Math.sin(a) * r * 0.6, 5, 0, Math.PI * 2); ctx.fill(); } }
  }
  if (P.bottom_name || P.bottom_who) {   // demoted: drops from the A row to the bottom row with a thud
    const u = clamp((lt - 2.0) / 0.7, 0, 1), y = 354 + (834 - 354) * u * u, x = 520 + (P.top_name ? 0 : 0), land = lt > 2.7;
    ctx.save(); if (land && lt < 3.0) ctx.translate(Math.sin(lt * 90) * 8, 0);
    card(P.bottom_name || P.bottom_who, P.top_name || P.top_who ? 820 : x, lt < 2.0 ? 354 : y, 1, land ? 'ko' : 'terrified', P.bottom_who); ctx.restore();
  }
}

let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'World tour (Tập 11)',
  scenes: [
    { id: 'vs_comparison_card', name_vi: 'Thẻ So Sánh VS', dur: 4.5,
      doc: 'Lightning splits the screen: ROME vs GAUL head-to-head stats in classic OverSimplified style!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[109](ctx, t); } },
    { id: 'tier_list_ranking', name_vi: 'Bảng Xếp Hạng Tier List', dur: 4.5,
      doc: 'S-Tier General Marcus lifts the golden trophy while Senator Cassius drops straight to F-Tier! Optional params: title, top_name + top_tier (promoted to the top row, lifts a trophy; top_who = cast key to draw), bottom_who + bottom_name + bottom_tier (dropped to the bottom row; long text like "NEEDS SUPERVISION" shrinks to fit). Names matching the cast are drawn in the episode look.',
      params: {}, render: (ctx, t, p, info) => { ready(); RENDERERS[110](ctx, t, p || {}, info || {}); } },
    { id: 'desert_oasis_citadel', name_vi: 'Thành Ốc Đảo Sa Mạc', dur: 4.5,
      doc: 'Golden domes shimmer beside a turquoise oasis as desert sultans welcome your envoy!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[101](ctx, t); } },
    { id: 'oriental_palace_court', name_vi: 'Điện Chầu Á Đông', dur: 4.5,
      doc: 'Beneath curved crimson eaves and glowing red lanterns sits the Dragon Throne of the East!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[102](ctx, t); } },
    { id: 'steppe_nomad_yurts', name_vi: 'Thảo Nguyên Lều Yurt', dur: 4.5,
      doc: 'White felt yurts dot the endless green steppe as nomad horse archers thunder past!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[103](ctx, t); } },
    { id: 'viking_longship_raid', name_vi: 'Thuyền Rồng Viking', dur: 4.5,
      doc: 'Dragon-headed longships burst from icy coastal fog as Viking raiders leap onto the shore!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[104](ctx, t); } },
    { id: 'jungle_pyramid_temple', name_vi: 'Kim Tự Tháp Rừng Rậm', dur: 4.5,
      doc: 'Deep inside misty jungle vines rises an ancient stepped stone temple guarded by colorful parrots!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[105](ctx, t); } },
    { id: 'medieval_castle_moat', name_vi: 'Lâu Đài Cầu Treo', dur: 4.5,
      doc: 'Heavy iron chains clank as the medieval drawbridge slams down across the moat to unleash knights!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[106](ctx, t); } },
    { id: 'mountain_pass_snow', name_vi: 'Vượt Đèo Tuyết Alps', dur: 4.5,
      doc: 'Hannibal leads armored war elephants straight over freezing Alpine snow peaks toward Rome!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[107](ctx, t); } },
    { id: 'river_delta_canal', name_vi: 'Kênh Đào Châu Thổ', dur: 4.5,
      doc: 'Golden grain barges glide effortlessly down your new delta canal ringing +80 FOOD nonstop!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[108](ctx, t); } }
  ],
};
