// engine/scenes/packs/court_trade_pack.mjs
// Empire Studio — from Gemini's "Tập 7 (Cảnh #61–#70)" page: real redraws of hidden template scenes (#61, #62, #63, #64, #65, #66, #67, #68, #70).
// Drawing code below is the page's code, unchanged, except #70 map_trade_routes: its 4 square floating land quads were
// redrawn by Claude as 4 separate islands with rounded natural coasts (sea lanes for the ships), names from the episode map. Built-in texts can be replaced with params.texts.
      // 1. CONSTANTS & SAFE MATH / CANVAS HELPERS
      let MAP_LBL = {};   // region names for #70, set by the app from the episode map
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
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13);
            ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13);
            ctx.stroke();
          });
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.22, my + R * 0.08); ctx.stroke();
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

      function drawHead(ctx, { x = 0, y = 0, R = 27, role = 'king', face = 'proud', dir = 1, sweat = false, noCrown = false }) {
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
        if (role === 'king' && !noCrown) { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-R * 0.82, -R * 0.62); ctx.lineTo(-R * 0.94, -R * 1.42);
          ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.56);
          ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.94, -R * 1.42);
          ctx.lineTo(R * 0.82, -R * 0.62); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.12, 0, Math.PI * 2); ctx.fill();
        }
        } else if (role === 'queen') {
          // Royal tiara + flowing dark hair + wedding veil
          ctx.fillStyle = '#451a03';
          ctx.beginPath(); ctx.arc(0, -R * 0.12, R * 1.12, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-R * 0.64, -R * 0.78); ctx.lineTo(-R * 0.35, -R * 1.28); ctx.lineTo(0, -R * 1.45);
          ctx.lineTo(R * 0.35, -R * 1.28); ctx.lineTo(R * 0.64, -R * 0.78); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ec4899'; ctx.beginPath(); ctx.arc(0, -R * 1.04, R * 0.12, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'roman') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308'; rRect(ctx, -R * 1.02, -R * 0.33, R * 2.04, R * 0.18, 4); ctx.fill(); ctx.stroke();
        } else if (role === 'senator' || role === 'priest') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (role === 'priest') {
            ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.moveTo(-R * 0.75, -R * 0.7); ctx.lineTo(0, -R * 1.75); ctx.lineTo(R * 0.75, -R * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -R * 1.45); ctx.lineTo(0, -R * 0.82); ctx.moveTo(-R * 0.24, -R * 1.15); ctx.lineTo(R * 0.24, -R * 1.15); ctx.stroke();
          }
        } else if (role === 'judge') {
          // Fluffy powdered judicial wig!
          ctx.fillStyle = '#f8fafc';
          [[-R * 0.95, -R * 0.15], [-R * 0.92, R * 0.3], [R * 0.95, -R * 0.15], [R * 0.92, R * 0.3], [-R * 0.45, -R * 0.92], [R * 0.45, -R * 0.92], [0, -R * 1.0]].forEach(([wx, wy]) => {
            ctx.beginPath(); ctx.arc(wx, wy, R * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
        } else if (role === 'pajama') {
          // Clean nightcap sitting neatly ON TOP of head & draping backward
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath();
          ctx.moveTo(-R * 0.88, -R * 0.48);
          ctx.quadraticCurveTo(0, -R * 1.55, -dir * R * 1.55, -R * 0.76);
          ctx.quadraticCurveTo(-dir * R * 0.95, -R * 0.65, R * 0.88, -R * 0.48);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-dir * R * 1.55, -R * 0.76, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eff6ff'; rRect(ctx, -R * 0.94, -R * 0.62, R * 1.88, R * 0.24, R * 0.1); ctx.fill(); ctx.stroke();
        } else if (role === 'hood' || role === 'ninja') {
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Eye slit
          ctx.fillStyle = '#fef3c7'; rRect(ctx, -R * 0.62 + dir * 4, -R * 0.26, R * 1.24, R * 0.34, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-R * 0.22 + dir * 6, -R * 0.08, R * 0.08, 0, Math.PI * 2); ctx.arc(R * 0.26 + dir * 6, -R * 0.08, R * 0.08, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'egypt') {
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.moveTo(-R * 1.22, R * 0.56); ctx.lineTo(-R * 1.02, -R * 0.95); ctx.quadraticCurveTo(0, -R * 1.26, R * 1.02, -R * 0.95);
          ctx.lineTo(R * 1.22, R * 0.56); ctx.lineTo(R * 0.82, R * 0.46); ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.82, R * 0.46); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.74); ctx.lineTo(R * 0.9, -R * 0.74); ctx.stroke();
        } else if (role === 'noble') {
          ctx.fillStyle = '#991b1b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.74, R * 1.22, R * 0.42, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dir * R * 0.32, -R * 0.74, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawChar(ctx, opts = {}) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, noCrown = false,
          weapon = 'none', shield = false, cape = false,
          phase = 0, pose = 'idle', tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        if (pose === 'spin') {
          ctx.translate(0, -68); ctx.rotate(phase * Math.PI * 2); ctx.translate(0, 68);
        }

        const torsoW = 24, torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -legA;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'cheer' || pose === 'clap') {
          bob = pose === 'cheer' ? -Math.abs(Math.sin(cyc)) * 12 : Math.sin(cyc * 2) * -3;
          legA = Math.sin(cyc) * 0.16; legB = -legA;
          armAng = pose === 'clap' ? -0.45 + Math.sin(cyc * 3) * 0.45 : -2.3 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'slam') {
          bob = Math.sin(cyc) * -3;
          armAng = -1.6 + (Math.sin(cyc) + 1) * 1.1;
        } else if (pose === 'pull') {
          lean = -0.26 * dir;
          legA = 0.45; legB = -0.35;
          armAng = -0.15 + Math.sin(cyc * 4) * 0.14;
        } else if (pose === 'puppet') {
          bob = Math.sin(cyc) * -8;
          legA = Math.sin(cyc * 2) * 0.35; legB = -legA;
          armAng = -1.65 + Math.sin(cyc * 2) * 0.6;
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
          ctx.fillStyle = role === 'queen' ? '#fdf2f8' : '#991b1b';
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
        else if (role === 'queen') { col = '#fbcfe8'; shade = '#f472b6'; }
        else if (role === 'senator' || role === 'priest') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'judge') { col = '#1e293b'; shade = '#0f172a'; }
        else if (role === 'pajama') { col = '#dbeafe'; shade = '#93c5fd'; }
        else if (role === 'ninja' || role === 'hood') { col = '#18181b'; shade = '#09090b'; }
        else if (role === 'egypt') { col = '#d97706'; shade = '#92400e'; }
        else if (role === 'noble') { col = tunicCol || '#0369a1'; shade = '#0c4a6e'; }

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
        } else if (role === 'king' || role === 'senator' || role === 'noble') {
          ctx.strokeStyle = role === 'senator' ? '#991b1b' : '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'pajama') {
          ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3.2;
          [-11, -3, 5, 12].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx, -torsoH * 0.86); ctx.lineTo(sx, -4); ctx.stroke(); });
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, noCrown });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'gavel') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate((armAng + 0.5) * dir);
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 6, 0); ctx.lineTo(dir * 38, 0); ctx.stroke();
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, dir > 0 ? 28 : -48, -14, 20, 28, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'pillow') {
          ctx.save(); ctx.translate(hx + dir * 18, hy - 8); ctx.rotate((armAng + 0.4) * dir);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
          rRect(ctx, -28, -18, 56, 36, 12); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'spear') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.18 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-dir * 28, 0); ctx.lineTo(dir * 54, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 48, -6); ctx.lineTo(dir * 68, 0); ctx.lineTo(dir * 48, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'quill') {
          ctx.save(); ctx.translate(hx, hy);
          ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(dir * 16, -24, dir * 24, -44); ctx.quadraticCurveTo(dir * 4, -28, 0, 6); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'dagger') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.2 * dir);
          ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(dir * 32, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 14, 18, 28, 4); ctx.fill(); ctx.stroke();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(0, 0, 11, 18, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 7 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        bakeSprite('noble_clap', '1. Imperial Court Noble Clapping & Cheering (10 frames)', (g, p) =>
          drawChar(g, { role: 'noble', tunicCol: '#0369a1', face: 'delight', dir: 1, phase: p, pose: 'clap' })
        );
        bakeSprite('guard_breach', '2. Imperial Audit Guard Charging Room (10 frames)', (g, p) =>
          drawChar(g, { role: 'roman', weapon: 'spear', shield: true, face: 'rage', dir: 1, phase: p, pose: 'hop' })
        );
        bakeSprite('cargo_ship', '3. Golden Mediterranean Trade Galley (10 frames)', (g, p) => {
          const bob = Math.sin(p * Math.PI * 2) * 5;
          g.save(); g.translate(0, -45 + bob);
          // Hull
          g.fillStyle = '#92400e'; g.strokeStyle = INK; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-48, -10); g.lineTo(52, -10); g.lineTo(38, 16); g.lineTo(-34, 16); g.closePath(); g.fill(); g.stroke();
          // Golden Sail
          g.fillStyle = '#facc15';
          g.beginPath(); g.moveTo(-4, -66); g.quadraticCurveTo(38, -42, 24, -14); g.lineTo(-4, -16); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#dc2626'; g.fillRect(-10, -72, 6, 64);
          // Water foam
          g.strokeStyle = '#bae6fd'; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-54, 18); g.quadraticCurveTo(0, 24 + bob * 0.4, 54, 18); g.stroke();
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
      // 4. TEN DETAILED SCENE RENDERERS (#61 TO #70)
      // =========================================================================
      const SCENES = [
        {
          num: 61, id: 'royal_wedding_alliance', title: 'Đám Cưới Liên Minh (M&A)', tag: 'court', dur: 4.5, col: '#db2777',
          en: 'A romantic royal wedding officially branded as a strategic Merger & Acquisition!',
          vi: 'Một đám cưới hoàng gia lãng mạn mang thương hiệu chính thức: "Sáp Nhập & Mua Lại (M&A)"!'
        },
        {
          num: 62, id: 'coronation_ceremony', title: 'Lễ Đăng Quang Hoàng Đế', tag: 'court', dur: 4.5, col: '#ca8a04',
          en: 'Heavenly gold light shines down as the imperial crown lands squarely on your head!',
          vi: 'Tia sáng vàng rực rỡ chiếu xuống khi chiếc vương miện đế chế đáp gọn lên đỉnh đầu bạn!'
        },
        {
          num: 63, id: 'succession_heirs_fight', title: 'Hoàng Tử Tranh Ngôi', tag: 'court', dur: 4.5, col: '#b91c1c',
          en: 'The old king sneezes once—and four rival heirs immediately play tug-of-war with the crown!',
          vi: 'Vua già vừa hắt hơi đúng một cái—bốn hoàng tử lập tức lao vào kéo co giành chiếc vương miện!'
        },
        {
          num: 64, id: 'assassination_bedroom', title: 'Ám Sát Nửa Đêm', tag: 'court', dur: 4.5, col: '#1e1b4b',
          en: 'A ninja sneaks into the royal bedroom—and gets launched into orbit by a giant pillow!',
          vi: 'Sát thủ rón rén lẻn vào phòng ngủ hoàng cung—và bị Vua đập gối bông văng thẳng lên trời!'
        },
        {
          num: 65, id: 'royal_court_trial', title: 'Phiên Tòa Hoàng Gia', tag: 'court', dur: 4.5, col: '#991b1b',
          en: 'ORDER IN THE SENATE! Your gavel slams as Cassius forged tax ledgers fly everywhere!',
          vi: 'TRẬT TỰ TRONG NGHỊ VIỆN! Búa quan tòa đập xuống giữa cơn mưa sổ sách giả mạo của Cassius!'
        },
        {
          num: 66, id: 'burning_evidence', title: 'Đốt Sổ Sách Phi Tang', tag: 'court', dur: 4.5, col: '#c2410c',
          en: 'Cassius frantically torches bribe ledgers right as Imperial Auditors kick down the door!',
          vi: 'Cassius cuống cuồng đốt sổ sách hối lộ đúng khoảnh khắc đội Kiểm Toán Hoàng Gia đạp tung cửa!'
        },
        {
          num: 67, id: 'regent_puppet_strings', title: 'Vua Bù Nhìn Dây Rối', tag: 'court', dur: 4.5, col: '#581c87',
          en: 'A clueless puppet king waves from the throne while golden strings pull every single limb!',
          vi: 'Ông vua bù nhìn ngồi vẫy tay ngơ ngác trên ngai trong khi dây rối vàng giật từng cánh tay từ phía sau!'
        },
        {
          num: 68, id: 'abdication_packing_box', title: 'Thoái Vị Ôm Thùng Đồ', tag: 'court', dur: 4.5, col: '#475569',
          en: 'Retired Emperor walks down the palace steps carrying a cardboard box and one tiny cactus.',
          vi: 'Cựu Hoàng đế lủi thủi rời bậc thềm cung điện, ôm thùng carton văn phòng và một chậu xương rồng nhỏ.'
        },
        {
          num: 69, id: 'treaty_signing_desk', title: 'Ký Hòa Ước Sáp Đỏ', tag: 'dip', dur: 4.5, col: '#1d4ed8',
          en: 'Wax seal stamped! Wait—the magnifying glass spots sneaky fine print on page 99!',
          vi: 'Đóng dấu sáp đỏ xong xuôi! Khoan đã—kính lúp vừa soi ra dòng chữ siêu nhỏ gài bẫy ở cuối trang!'
        },
        {
          num: 70, id: 'map_trade_routes', title: 'Bản Đồ Tuyến Thương Mại', tag: 'dip', dur: 4.5, col: '#0369a1',
          en: 'Golden sea and land trade routes pulse across the map dropping +40 GOLD every second!',
          vi: 'Các tuyến giao thương vàng rực trên bản đồ tấp nập tàu buôn chạy qua, nhảy +40 VÀNG liên tục!'
        }
      ];

      const RENDERERS = {
        // #61: royal_wedding_alliance (Floral Arch + "MERGER & ACQUISITION" + Clapping Court Nobles!)
        61(ctx, lt) {
          const bg = ctx.createLinearGradient(0, 0, 0, 720);
          bg.addColorStop(0, '#fdf2f8'); bg.addColorStop(1, '#fce7f3');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#e7e5e4'; ctx.fillRect(0, 720, W, 360);

          // Red wedding carpet
          ctx.fillStyle = '#be123c'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(740, 720); ctx.lineTo(1180, 720); ctx.lineTo(1420, H); ctx.lineTo(500, H); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Floral Wedding Arch behind couple
          ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 28;
          ctx.beginPath(); ctx.arc(W / 2, 720, 355, Math.PI, 0); ctx.stroke();
          for (let a = 0; a <= 12; a++) {
            const ang = Math.PI + (a / 12) * Math.PI;
            const fx = W / 2 + Math.cos(ang) * 355, fy = 720 + Math.sin(ang) * 355;
            ctx.fillStyle = a % 2 === 0 ? '#f43f5e' : '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(fx, fy, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }

          // Corporate Banner across top of arch: "MERGER & ACQUISITION"
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
          rRect(ctx, 520, 62, 880, 96, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('💍 MERGER & ACQUISITION 💍', W / 2, 124);

          // Pre-baked Clapping Court Nobles lining left & right!
          [190, 390, 1530, 1730].forEach((nx, i) => {
            stamp(ctx, 'noble_clap', lt * 12 + i * 2, nx, 845, 1.45, i >= 2);
          });

          // Priest reading contract scroll in center + Groom King + Bride Queen
          drawChar(ctx, { x: W / 2, y: 745, scale: 1.95, dir: 1, role: 'priest', weapon: 'scroll', face: 'proud', phase: lt });
          drawChar(ctx, { x: 760, y: 830, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'money', phase: lt * 1.4 });
          drawChar(ctx, { x: 1160, y: 830, scale: 2.25, dir: -1, role: 'queen', cape: true, face: 'proud', phase: lt * 1.4 });

          // Floating rose petals & hearts
          for (let i = 0; i < 36; i++) {
            const px = ((hash01(i * 7.3) * W + Math.sin(lt * 3 + i) * 45) % W + W) % W;
            const py = ((hash01(i * 11.7) * H + lt * 140) % H);
            ctx.fillStyle = i % 3 === 0 ? '#facc15' : '#f43f5e';
            ctx.beginPath(); ctx.ellipse(px, py, 12, 7, lt + i, 0, Math.PI * 2); ctx.fill();
          }

          drawBubble(ctx, W / 2, 345, 'Do you accept 49% of Gaul equity?', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 560);
          if (lt >= 2.2) drawStamp(ctx, 'SYNERGY LOCKED! +2 ALLIES', W / 2, 240, popEase(clamp((lt - 2.2) / 0.28, 0, 1)), '#be123c', '#fef08a', -0.04);
        },

        // #62: coronation_ceremony (Heavenly Gold Beam + Descending Crown + Clapping Nobles!)
        62(ctx, lt) {
          const crowned = lt >= 1.75;
          const bg = ctx.createRadialGradient(W / 2, 280, 120, W / 2, 540, 1200);
          if (globalThis.EMPIRE_ERA === 'napoleonic') { bg.addColorStop(0, '#991b1b'); bg.addColorStop(1, '#1c0a0a'); } else { bg.addColorStop(0, '#4c1d95'); bg.addColorStop(1, '#0f0720'); }   // Napoleonic: red hall, not purple
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Volumetric Heavenly Golden Spotlight Beam pouring down center!
          const beam = ctx.createLinearGradient(0, 0, 0, 880);
          beam.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
          beam.addColorStop(1, 'rgba(250, 204, 21, 0.08)');
          ctx.fillStyle = beam;
          ctx.beginPath(); ctx.moveTo(760, 0); ctx.lineTo(1160, 0); ctx.lineTo(1440, 880); ctx.lineTo(480, 880); ctx.closePath(); ctx.fill();

          // Stepped Marble Dais
          ctx.fillStyle = '#d6d3d1'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 560, 760, 800, 140, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; rRect(ctx, 640, 760, 640, 140, 6); ctx.fill();

          // 6 Pre-baked Clapping Nobles cheering on both sides!
          [160, 340, 510, 1410, 1580, 1760].forEach((nx, i) => {
            stamp(ctx, 'noble_clap', lt * 14 + i * 1.4, nx, 865 - (i % 2) * 28, 1.38, i >= 3);
          });

          // Emperor on Dais (starts without crown until crown descends onto head at 1.75s!)
          drawChar(ctx, { x: W / 2, y: 785, scale: 2.55, dir: 1, role: 'king', noCrown: !crowned, cape: true, face: crowned ? 'proud' : 'sus', phase: lt * 2, pose: crowned ? 'cheer' : 'idle' });

          // Descending Glowing Imperial Crown (0.2s -> 1.75s)
          if (!crowned) {
            const cy = lerp(110, 448, smooth(0.2, 1.75, lt));
            ctx.save(); ctx.translate(W / 2, cy);
            if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) { ctx.translate(0, 70); globalThis.EMPIRE_DRAW_BICORNE(ctx, 69, 1); }   // the hat that lands is the one he will wear
            else {
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(-64, 32); ctx.lineTo(-74, -36); ctx.lineTo(-28, 0); ctx.lineTo(0, -48);
            ctx.lineTo(28, 0); ctx.lineTo(74, -36); ctx.lineTo(64, 32); ctx.closePath();
            ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          } else {
            // Golden Celebration Sparkles bursting around crowned Emperor!
            const ct = lt - 1.75;
            for (let s = 0; s < 16; s++) {
              const ang = (s / 16) * Math.PI * 2 + ct * 1.4;
              const rad = 180 + Math.sin(ct * 8 + s) * 45;
              ctx.fillStyle = '#fef08a';
              ctx.beginPath(); ctx.arc(W / 2 + Math.cos(ang) * rad, 495 + Math.sin(ang) * rad * 0.65, 11, 0, Math.PI * 2); ctx.fill();
            }
            drawStamp(ctx, 'ALL HAIL THE NEW CEO! 👑', W / 2, 185, popEase(clamp(ct / 0.28, 0, 1)), '#ca8a04', '#fef08a', -0.04);
          }
        },

        // #63: succession_heirs_fight (4 Rival Heirs Playing Tug-of-War over One Stretched Crown!)
        63(ctx, lt) {
          const bg = ctx.createLinearGradient(0, 0, 0, 740);
          bg.addColorStop(0, '#f5ebe0'); bg.addColorStop(1, '#d6ccc2');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 740);
          ctx.fillStyle = '#b49b7d'; ctx.fillRect(0, 740, W, 340);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(W, 740); ctx.stroke();

          // Tug-of-war oscillation!
          const tug = Math.sin(lt * 11) * 48;
          const stretch = 1 + Math.abs(Math.sin(lt * 11)) * 0.25;

          // Left pair of rival heirs pulling crown left
          drawChar(ctx, { x: 430 + tug, y: 845, scale: 2.1, dir: 1, role: 'noble', tunicCol: '#dc2626', face: 'rage', phase: lt * 2, pose: 'pull' });
          drawChar(ctx, { x: 645 + tug, y: 845, scale: 2.1, dir: 1, role: 'roman', face: 'angry', phase: lt * 2 + 0.4, pose: 'pull' });

          // Right pair of rival heirs pulling crown right
          drawChar(ctx, { x: 1275 + tug, y: 845, scale: 2.1, dir: -1, role: 'noble', tunicCol: '#7e22ce', face: 'rage', phase: lt * 2 + 0.2, pose: 'pull' });
          drawChar(ctx, { x: 1490 + tug, y: 845, scale: 2.1, dir: -1, role: 'senator', face: 'angry', phase: lt * 2 + 0.6, pose: 'pull' });

          // Giant Golden Crown stretched violently in center!
          ctx.save(); ctx.translate(W / 2 + tug, 645); ctx.scale(stretch, 1 / Math.sqrt(stretch));
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(-120, 48); ctx.lineTo(-140, -56); ctx.lineTo(-48, 0); ctx.lineTo(0, -78);
          ctx.lineTo(48, 0); ctx.lineTo(140, -56); ctx.lineTo(120, 48); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 12, 16, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Speech bubbles yelling over each other
          drawBubble(ctx, 520, 410, 'DAD PROMISED IT TO ME!!', popEase(clamp((lt - 0.3) / 0.28, 0, 1)), 'down', 460);
          drawBubble(ctx, 1400, 410, 'NO! I HAVE SENIORITY!!', popEase(clamp((lt - 1.1) / 0.28, 0, 1)), 'down', 460);

          drawStamp(ctx, 'SUCCESSION CRISIS!! 👑⚡', W / 2, 165, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
        },

        // #64: assassination_bedroom (Moonlit Bedroom + Sneaky Ninja + King Pillow-BONK Launch!)
        64(ctx, lt) {
          const bonkT = 1.85, bonked = lt >= bonkT;
          let sx = 0, sy = 0;
          if (bonked && lt < bonkT + 0.35) {
            const a = 20 * (1 - (lt - bonkT) / 0.35);
            sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 80) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Dark Moonlit Royal Bedroom
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 720, W, 360);

          // Moonlit Gothic Window on Left
          ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 180, 120, 290, 390, 140); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(335, 235, 52, 0, Math.PI * 2); ctx.fill();

          // Giant Four-Poster Royal Canopy Bed on Right
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(1080, 260, 32, 540); ctx.strokeRect(1080, 260, 32, 540);
          ctx.fillRect(1710, 260, 32, 540); ctx.strokeRect(1710, 260, 32, 540);
          ctx.fillStyle = '#991b1b'; rRect(ctx, 1060, 220, 700, 68, 12); ctx.fill(); ctx.stroke();
          // Bed mattress & crimson blanket
          ctx.fillStyle = '#f8fafc'; rRect(ctx, 1085, 625, 650, 95, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; rRect(ctx, 1185, 610, 545, 115, 18); ctx.fill(); ctx.stroke();

          // King in striped pajamas & clean nightcap popping up to WHACK assassin with giant pillow!
          const kingRise = smooth(1.4, 1.85, lt);
          drawChar(ctx, {
            x: 1320, y: lerp(725, 665, kingRise), scale: 2.15, dir: -1,
            role: 'pajama', weapon: kingRise > 0.2 ? 'pillow' : 'none',
            face: bonked ? 'rage' : 'sus', phase: bonked ? 0.55 : lt,
            pose: bonked ? 'slam' : 'idle'
          });

          // Sneaky Ninja tiptoeing in -> launched spinning out the window on BONK!
          if (!bonked) {
            const nx = lerp(420, 1050, smooth(0.1, bonkT, lt));
            drawChar(ctx, { x: nx, y: 825, scale: 2.05, dir: 1, role: 'ninja', weapon: 'dagger', phase: lt * 2.2, pose: 'march' });
          } else {
            const bt = lt - bonkT;
            drawChar(ctx, { x: 1050 - bt * 820, y: 740 - bt * 520 + 620 * bt * bt, scale: 2.0, dir: 1, role: 'ninja', face: 'ko', phase: bt * 4, pose: 'spin' });
            // Bursting white pillow feathers!
            for (let f = 0; f < 18; f++) {
              const ang = (f / 18) * Math.PI * 2;
              const dist = 40 + bt * (240 + (f % 4) * 90);
              ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.ellipse(1060 + Math.cos(ang) * dist, 560 + Math.sin(ang) * dist * 0.7, 16, 7, ang, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            drawStamp(ctx, 'PILLOW BONK!! 💥', 1020, 345, popEase(clamp(bt / 0.22, 0, 1)), '#facc15', '#dc2626', -0.08);
          }
          ctx.restore();
        },

        // #65: royal_court_trial (Judge King Slamming Gavel + Flying Forged Ledgers + Sweating Cassius!)
        65(ctx, lt) {
          const slam = (lt % 1.2) > 0.65 && (lt % 1.2) < 0.85;
          let sx = 0, sy = 0;
          if (slam) { sx = Math.sin(lt * 95) * 14; sy = Math.cos(lt * 85) * 14; }
          ctx.save(); ctx.translate(sx, sy);

          // Grand Mahogany Courtroom
          ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#78350f'; ctx.fillRect(0, 720, W, 360);
          // Golden Scales of Justice emblem on back wall
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(W / 2, 110); ctx.lineTo(W / 2, 260); ctx.moveTo(W / 2 - 120, 155); ctx.lineTo(W / 2 + 120, 155); ctx.stroke();

          // King in Powdered Judge Wig behind High Bench slamming giant gavel!
          drawChar(ctx, { x: W / 2, y: 545, scale: 2.25, dir: 1, role: 'judge', weapon: 'gavel', face: 'rage', phase: lt * 2.5, pose: 'slam' });
          ctx.fillStyle = '#5c2c16'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 640, 485, 640, 275, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL SUPREME COURT', W / 2, 625);

          // Sweating Cassius trapped in wooden defendant dock on right
          drawChar(ctx, { x: 1540, y: 800, scale: 2.2, dir: -1, role: 'senator', face: 'panic', sweat: true, phase: lt * 3 });
          ctx.fillStyle = '#78350f'; rRect(ctx, 1380, 665, 320, 195, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 24px ${FONT}`; ctx.fillText('DEFENDANT', 1540, 755);

          // Prosecutor Marcus on left throwing forged tax ledgers into air!
          drawChar(ctx, { x: 350, y: 840, scale: 2.2, dir: 1, role: 'roman', weapon: 'scroll', face: 'angry', phase: lt * 2 });
          for (let p = 0; p < 10; p++) {
            const u = (lt * 0.75 + p * 0.14) % 1;
            const px = lerp(420, 1480, u), py = 540 - Math.sin(u * Math.PI) * 280 + (p % 3) * 40;
            ctx.save(); ctx.translate(px, py); ctx.rotate(u * 6 + p);
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -34, -22, 68, 44, 4); ctx.fill(); ctx.stroke();
            ctx.restore();
          }

          if (slam) {
            ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.font = `900 58px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeText('BANG!!', W / 2 + 165, 420); ctx.fillText('BANG!!', W / 2 + 165, 420);
          }

          if (lt >= 1.9) drawStamp(ctx, 'GUILTY AS CHARGED! ⚖️', W / 2, 235, popEase(clamp((lt - 1.9) / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
          ctx.restore();
        },

        // #66: burning_evidence (Cassius Torching Tax Books as Pre-baked Audit Guards Kick Door In!)
        66(ctx, lt) {
          const breachT = 1.45, breached = lt >= breachT;
          let sx = 0, sy = 0;
          if (breached && lt < breachT + 0.35) {
            const a = 22 * (1 - (lt - breachT) / 0.35);
            sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 85) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Dim Archive Basement
          ctx.fillStyle = '#1c1917'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#44403c'; ctx.fillRect(0, 720, W, 360);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(W, 720); ctx.stroke();

          // Left Wooden Doorway -> Blown right off hinges at 1.45s!
          ctx.fillStyle = '#090b10'; ctx.fillRect(110, 310, 260, 420); ctx.strokeRect(110, 310, 260, 420);
          if (!breached) {
            ctx.fillStyle = '#78350f'; ctx.fillRect(110, 310, 260, 420); ctx.strokeRect(110, 310, 260, 420);
          } else {
            // Door flying sideways!
            const bt = lt - breachT;
            ctx.save(); ctx.translate(240 + bt * 520, 520 - Math.sin(clamp(bt * 2, 0, 1) * Math.PI) * 140); ctx.rotate(bt * 3.5);
            ctx.fillStyle = '#78350f'; rRect(ctx, -120, -200, 240, 400, 8); ctx.fill(); ctx.stroke();
            ctx.restore();
            // 3 Pre-baked Imperial Audit Guards storming in!
            [0, 1, 2].forEach(i => {
              const gx = lerp(160, 740 - i * 165, smooth(0, 0.9, bt));
              stamp(ctx, 'guard_breach', lt * 14 + i * 2, gx, 830 + (i % 2) * 28, 1.55, false);
            });
          }

          // Roaring Fire Brazier on Right where Cassius is burning BRIBE LEDGERS!
          const fl = Math.sin(lt * 22) * 14;
          ctx.fillStyle = '#52525b'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(1080, 680); ctx.lineTo(1360, 680); ctx.lineTo(1310, 825); ctx.lineTo(1130, 825); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(1220, 650, 95 + fl * 0.4, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(1220, 650, 65 - fl * 0.3, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1220, 650, 35, Math.PI, 0); ctx.closePath(); ctx.fill();

          // Burning "BRIBE LEDGER" scrolls tossing into fire
          for (let s = 0; s < 3; s++) {
            const u = (lt * 1.4 + s * 0.33) % 1;
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            rRect(ctx, lerp(1460, 1210, u) - 32, lerp(610, 620, u) - Math.sin(u * Math.PI) * 120, 64, 34, 5); ctx.fill(); ctx.stroke();
          }

          // Panicked Cassius next to brazier
          drawChar(ctx, { x: 1520, y: 840, scale: 2.25, dir: -1, role: 'senator', weapon: 'scroll', face: breached ? 'terrified' : 'panic', sweat: true, phase: lt * 3, pose: 'hop' });

          if (!breached) drawBubble(ctx, 1460, 440, 'Burn ALL the receipts!!', popEase(clamp((lt - 0.25) / 0.28, 0, 1)), 'down', 420);
          else drawStamp(ctx, 'AUDITORS! DROP THE MATCHES! 🔥', W / 2, 175, popEase(clamp((lt - breachT) / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.05);
          ctx.restore();
        },

        // #67: regent_puppet_strings (Shadowy Puppetmaster Pulling Golden Strings on Clueless Throne King!)
        67(ctx, lt) {
          const bg = ctx.createRadialGradient(W / 2, 320, 100, W / 2, 540, 1180);
          bg.addColorStop(0, '#3b0764'); bg.addColorStop(1, '#090512');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Giant Looming Shadowy Regent Silhouette behind/above the throne!
          ctx.save();
          ctx.fillStyle = 'rgba(15, 7, 28, 0.92)'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(W / 2, 230, 110, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(640, 620); ctx.quadraticCurveTo(W / 2, 280, 1280, 620); ctx.closePath(); ctx.fill();
          // Glowing purple scheming eyes on silhouette
          ctx.fillStyle = '#e879f9';
          ctx.beginPath(); ctx.moveTo(W / 2 - 54, 210); ctx.lineTo(W / 2 - 18, 224); ctx.lineTo(W / 2 - 48, 232); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(W / 2 + 54, 210); ctx.lineTo(W / 2 + 18, 224); ctx.lineTo(W / 2 + 48, 232); ctx.closePath(); ctx.fill();
          ctx.restore();

          // Wooden Marionette Crossbar tilting back and forth at top!
          const tilt = Math.sin(lt * 3.8) * 0.22;
          const barY = 390;
          ctx.save(); ctx.translate(W / 2, barY); ctx.rotate(tilt);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 18; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(210, 0); ctx.stroke();
          ctx.restore();

          // Glowing Golden Puppet Strings dropping straight onto Puppet King's arms & head!
          const leftEndX = W / 2 - Math.cos(tilt) * 185, leftEndY = barY - Math.sin(tilt) * 185;
          const rightEndX = W / 2 + Math.cos(tilt) * 185, rightEndY = barY + Math.sin(tilt) * 185;
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(W / 2, barY); ctx.lineTo(W / 2, 575);
          ctx.moveTo(leftEndX, leftEndY); ctx.lineTo(W / 2 - 90, 690 + Math.sin(lt * 3.8) * 35);
          ctx.moveTo(rightEndX, rightEndY); ctx.lineTo(W / 2 + 90, 690 - Math.sin(lt * 3.8) * 35);
          ctx.stroke();

          // Giant Golden Throne in center
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 795, 515, 330, 355, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; rRect(ctx, 830, 550, 260, 240, 14); ctx.fill();

          // Tiny deadInside Puppet King mechanically waving on throne!
          drawChar(ctx, { x: W / 2, y: 845, scale: 2.0, dir: 1, role: 'king', face: 'deadInside', phase: lt * 1.4, pose: 'puppet' });

          drawBubble(ctx, W / 2 + 390, 625, 'I totally made this decision myself!', popEase(clamp((lt - 0.6) / 0.3, 0, 1)), 'left', 480);
          drawStamp(ctx, 'PUPPET REGIME! 🎭', W / 2, 125, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#7e22ce', '#fef08a', -0.04);
        },

        // #68: abdication_packing_box (Sunset Palace Steps + Retired Emperor Holding Cardboard Box & Cactus!)
        68(ctx, lt) {
          // Melancholic Golden-Orange Sunset Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 640);
          sky.addColorStop(0, '#312e81'); sky.addColorStop(0.5, '#c2410c'); sky.addColorStop(1, '#fde68a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 640);

          // Palace Facade on Left
          ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(0, 110, 560, 610); ctx.strokeRect(-4, 110, 564, 610);
          ctx.fillStyle = '#991b1b'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('IMPERIAL PALACE HQ', 280, 215);

          // Wide Marble Steps leading down to street
          ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 720, W, 360);
          for (let s = 0; s < 4; s++) {
            ctx.fillStyle = '#e7e5e4'; ctx.fillRect(460 + s * 65, 580 + s * 36, 120, 140 - s * 36);
            ctx.strokeRect(460 + s * 65, 580 + s * 36, 120, 140 - s * 36);
          }

          // Retired Emperor (NO crown!) trudging sadly left -> right holding Cardboard Banker's Box!
          const ex = lerp(680, 1240, smooth(0, 4.4, lt));
          drawChar(ctx, { x: ex, y: 845, scale: 2.25, dir: 1, role: 'king', noCrown: true, face: 'sad', phase: lt * 1.1, pose: 'march' });

          // Brown Cardboard Office Box held in front of chest + Tiny Potted Cactus & Desk Lamp sticking out!
          ctx.save(); ctx.translate(ex + 92, 695 + Math.abs(Math.sin(lt * 1.1 * Math.PI * 2)) * -10);
          // Cute potted cactus sticking out of box
          ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, -56, -86, 44, 40, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#16a34a'; rRect(ctx, -46, -152, 24, 70, 12); ctx.fill(); ctx.stroke();
          rRect(ctx, -64, -126, 20, 14, 7); ctx.fill(); ctx.stroke();
          rRect(ctx, -24, -134, 20, 14, 7); ctx.fill(); ctx.stroke();
          // Coffee mug sticking out
          ctx.fillStyle = '#f8fafc'; rRect(ctx, 14, -92, 38, 44, 6); ctx.fill(); ctx.stroke();
          // Cardboard Box
          ctx.fillStyle = '#b48a5a'; rRect(ctx, -78, -50, 156, 108, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#5c4033'; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('EX-CEO STUFF', 0, 14);
          ctx.restore();

          // Security Guard waving awkwardly at palace gate
          drawChar(ctx, { x: 420, y: 745, scale: 1.9, dir: 1, role: 'roman', weapon: 'spear', face: 'deadInside', phase: lt });
          drawBubble(ctx, 430, 420, 'Please leave your crown badge!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 460);

          drawStamp(ctx, 'EARLY RETIREMENT 📦🌵', W / 2 + 120, 175, popEase(clamp((lt - 0.9) / 0.3, 0, 1)), '#475569', '#fef08a', -0.04);
        },

        // #69: treaty_signing_desk (Opening of Diplomacy Pack! Wax Seal + Magnifying Glass Revealing Sneaky Fine Print!)
        69(ctx, lt) {
          const sealed = lt >= 1.35, zoomGlass = lt >= 2.25;
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, W, 680);
          ctx.fillStyle = '#5c2c16'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // King on Left (signing proudly -> jawdrop!) & Smug Rival Envoy on Right
          drawChar(ctx, { x: 350, y: 775, scale: 2.3, dir: 1, role: 'king', cape: true, weapon: 'quill', face: zoomGlass ? 'jawdrop' : 'proud', sweat: zoomGlass, phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 1570, y: 775, scale: 2.3, dir: -1, role: 'egypt', face: 'troll', phase: lt, pose: 'sit' });

          // Giant Parchment Peace Treaty spread across mahogany desk
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          rRect(ctx, 560, 140, 800, 590, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d4ed8'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('ETERNAL PEACE TREATY', W / 2, 232);
          ctx.fillStyle = INK; ctx.font = `700 28px ${FONT}`;
          ctx.fillText('1. Zero Raids on Roman Borders', W / 2, 330);
          ctx.fillText('2. Free Grain Shipping Forever*', W / 2, 395);
          ctx.fillText('3. Total Best Friends Forever', W / 2, 460);

          // Tiny sneaky asterisk line at bottom of treaty
          ctx.fillStyle = '#9ca3af'; ctx.font = `600 13px ${FONT}`;
          ctx.fillText('*Clause 99b: Valid only until Tuesday at 2 PM. Egypt keeps Sicily.', W / 2, 665);

          // Red Wax Seal slamming down at 1.35s!
          if (sealed) {
            const sp = popEase(clamp((lt - 1.35) / 0.25, 0, 1));
            ctx.save(); ctx.translate(1195, 575); ctx.scale(sp, sp);
            ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 26px ${FONT}`; ctx.fillText('SPQR', 0, 10);
            ctx.restore();
          }

          // 2.25s: Giant Magnifying Glass sweeps over fine print & enlarges the trap!
          if (zoomGlass) {
            const gp = popEase(clamp((lt - 2.25) / 0.32, 0, 1));
            ctx.save(); ctx.translate(W / 2, 665); ctx.scale(gp, gp);
            // Wooden handle
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 24; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(155, 110); ctx.lineTo(285, 225); ctx.stroke();
            // Magnified glass lens
            ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14;
            ctx.beginPath(); ctx.arc(0, 0, 195, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText('*CLAUSE 99b:', 0, -48);
            ctx.fillStyle = INK; ctx.font = `900 26px ${FONT}`;
            ctx.fillText('VALID ONLY UNTIL', 0, 0);
            ctx.fillText('TUESDAY 2 PM!', 0, 42);
            ctx.fillStyle = '#b91c1c'; ctx.font = `900 22px ${FONT}`;
            ctx.fillText('(WE KEEP SICILY)', 0, 88);
            ctx.restore();

            drawStamp(ctx, 'READ THE FINE PRINT!! 🔍', W / 2, 115, gp, '#dc2626', '#fef08a', -0.04);
          }
        },

        // #70: map_trade_routes (Clean Geometric Polygon Map + Golden Trade Splines + Pre-baked Cargo Ships + +40 GOLD!)
        70(ctx, lt) {
          // Warm parchment sea background
          const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, 1180);
          bg.addColorStop(0, '#0284c7'); bg.addColorStop(0.7, '#0369a1'); bg.addColorStop(1, '#0c4a6e');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Decorative nautical compass rose lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'; ctx.lineWidth = 2;
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + Math.cos(ang) * 1200, H / 2 + Math.sin(ang) * 1200); ctx.stroke();
          }

          // 4 islands (redrawn by Claude): the page's 4 square floating quads looked broken. Each region of the app's
          // empire_map outline is shrunk toward its centre and its corners rounded into a natural coastline, so the trade
          // ships sail on real sea lanes between them. Region names come from the episode (MAP_LBL).
          const dx = 200, dy = 0, T = ([x, y]) => [x + dx, y + dy];
          const NW = [460, 305], RNW = [725, 385], RN = [945, 345], RNE = [1110, 425], RSE = [1085, 590], RS = [895, 675], RSW = [705, 610], RW = [630, 495], SWB = [545, 795];
          const regs = [
            { pts: [[118, 305], NW, RNW, RW, RSW, SWB, [152, 742]], col: '#5e3ea6', lbl: MAP_LBL.west || 'GAUL', cx: 385, cy: 515 },
            { pts: [[400, 82], [1415, 66], [1455, 290], RNE, RN, RNW, NW], col: '#264878', lbl: MAP_LBL.north || 'GERMANIA', cx: 945, cy: 205 },
            { pts: [SWB, RSW, RS, RSE, [1355, 650], [1465, 868], [765, 912]], col: '#d97706', lbl: MAP_LBL.south || 'EGYPT PORT', cx: 1055, cy: 770 },
            { pts: [RNW, RN, RNE, RSE, RS, RSW, RW], col: '#b83333', lbl: MAP_LBL.home || 'ROME (HUB)', cx: 885, cy: 530 }
          ].map((r, ri) => {
            const P = r.pts.map(T), mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length;
            const ox = ri === 3 ? 0 : (mx - (885 + dx)) * 0.16, oy = ri === 3 || ri === 1 ? 0 : (my - (520 + dy)) * 0.16;   // outer islands drift away from the capital
            const k = ri === 3 ? 0.82 : 0.76;
            let q = P.map(([x, y]) => [mx + ox + (x - mx) * k, my + oy + (y - my) * k]);           // pull in: sea lanes between islands
            for (let it = 0; it < 3; it++) q = q.flatMap((p, i) => { const n = q[(i + 1) % q.length];   // Chaikin: round the corners
              return [[p[0] * 0.75 + n[0] * 0.25, p[1] * 0.75 + n[1] * 0.25], [p[0] * 0.25 + n[0] * 0.75, p[1] * 0.25 + n[1] * 0.75]]; });
            q = q.map(([x, y], i) => { const a = Math.atan2(y - my, x - mx), w = Math.sin(i * 0.9 + ri * 2.3) * 6 + Math.sin(i * 0.37 + ri) * 5;   // gentle wiggly coast
              return [x + Math.cos(a) * w, y + Math.sin(a) * w]; });
            return { ...r, pts: q, cx: r.cx + dx + ox, cy: r.cy + dy + oy };
          });
          const path = r => { ctx.beginPath(); r.pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)); ctx.closePath(); };
          // shallow water + sandy beach around each island
          ctx.lineJoin = 'round';
          regs.forEach(r => { path(r); ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)'; ctx.lineWidth = 58; ctx.stroke(); });
          regs.forEach(r => { path(r); ctx.strokeStyle = '#e9d8a6'; ctx.lineWidth = 22; ctx.stroke(); });
          regs.forEach(r => { path(r); ctx.fillStyle = r.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); });
          regs.forEach(r => {
            ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = INK;
            ctx.strokeText(r.lbl, r.cx, r.cy); ctx.fillStyle = '#ffffff'; ctx.fillText(r.lbl, r.cx, r.cy);
          });
          const [W_, N_, S_, H_] = regs;

          // 3 Glowing Golden Dashed Trade Route Splines connecting the regions to the capital
          const routes = [
            { x0: S_.cx, y0: S_.cy - 30, mx: S_.cx + 40, my: H_.cy + 70, x1: H_.cx + 20, y1: H_.cy + 20, gold: '+40 GOLD' },
            { x0: W_.cx, y0: W_.cy + 20, mx: W_.cx + 230, my: W_.cy + 110, x1: H_.cx - 30, y1: H_.cy + 10, gold: '+25 IRON' },
            { x0: N_.cx, y0: N_.cy + 30, mx: N_.cx + 90, my: N_.cy + 170, x1: H_.cx + 10, y1: H_.cy - 40, gold: '+30 AMBER' }
          ];
          routes.forEach((rt, i) => {
            ctx.save();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -lt * 95;
            ctx.beginPath(); ctx.moveTo(rt.x0, rt.y0); ctx.quadraticCurveTo(rt.mx, rt.my, rt.x1, rt.y1); ctx.stroke();
            ctx.setLineDash([]); ctx.restore();

            // Pre-baked Golden Cargo Ship gliding along trade spline!
            const u = (lt * 0.45 + i * 0.33) % 1;
            const sx = (1 - u) * (1 - u) * rt.x0 + 2 * (1 - u) * u * rt.mx + u * u * rt.x1;
            const sy = (1 - u) * (1 - u) * rt.y0 + 2 * (1 - u) * u * rt.my + u * u * rt.y1;
            stamp(ctx, 'cargo_ship', lt * 10 + i * 3, sx, sy + 20, 0.92, rt.x1 < rt.x0);

            // Floating Profit Badge popping at Rome Hub
            const popU = (lt * 0.8 + i * 0.33) % 1;
            ctx.save(); ctx.globalAlpha = 1 - popU;
            ctx.fillStyle = '#4ade80'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeText(rt.gold, H_.cx + (i - 1) * 145, H_.cy - 175 - popU * 90);
            ctx.fillText(rt.gold, H_.cx + (i - 1) * 145, H_.cy - 175 - popU * 90);
            ctx.restore();
          });

          // Live Trade Income HUD Top-Left
          const income = Math.round(lerp(45, 185, smooth(0.2, 3.6, lt)));
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 56, 48, 430, 118, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = `800 22px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('IMPERIAL TRADE INCOME', 88, 86);
          ctx.fillStyle = '#4ade80'; ctx.font = `900 46px ${FONT}`; ctx.fillText(`+${income} GOLD / MO`, 88, 140);

          drawStamp(ctx, 'TRADE NETWORK BOOM! ⛵💰', W / 2 + 160, 125, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#15803d', '#fef08a', -0.04);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Court intrigue & trade map (Tập 7)',
  scenes: [
    { id: 'royal_wedding_alliance', name_vi: 'Đám Cưới Liên Minh (M&A)', dur: 4.5,
      doc: 'A romantic royal wedding officially branded as a strategic Merger & Acquisition!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[61](ctx, t); } },
    { id: 'coronation_ceremony', name_vi: 'Lễ Đăng Quang Hoàng Đế', dur: 4.5,
      doc: 'Heavenly gold light shines down as the imperial crown lands squarely on your head!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[62](ctx, t); } },
    { id: 'succession_heirs_fight', name_vi: 'Hoàng Tử Tranh Ngôi', dur: 4.5,
      doc: 'The old king sneezes once—and four rival heirs immediately play tug-of-war with the crown!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[63](ctx, t); } },
    { id: 'assassination_bedroom', name_vi: 'Ám Sát Nửa Đêm', dur: 4.5,
      doc: 'A ninja sneaks into the royal bedroom—and gets launched into orbit by a giant pillow!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[64](ctx, t); } },
    { id: 'royal_court_trial', name_vi: 'Phiên Tòa Hoàng Gia', dur: 4.5,
      doc: 'ORDER IN THE SENATE! Your gavel slams as Cassius forged tax ledgers fly everywhere!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[65](ctx, t); } },
    { id: 'burning_evidence', name_vi: 'Đốt Sổ Sách Phi Tang', dur: 4.5,
      doc: 'Cassius frantically torches bribe ledgers right as Imperial Auditors kick down the door!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[66](ctx, t); } },
    { id: 'regent_puppet_strings', name_vi: 'Vua Bù Nhìn Dây Rối', dur: 4.5,
      doc: 'A clueless puppet king waves from the throne while golden strings pull every single limb!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[67](ctx, t); } },
    { id: 'abdication_packing_box', name_vi: 'Thoái Vị Ôm Thùng Đồ', dur: 4.5,
      doc: 'Retired Emperor walks down the palace steps carrying a cardboard box and one tiny cactus.',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[68](ctx, t); } },
    { id: 'map_trade_routes', name_vi: 'Bản Đồ Tuyến Thương Mại', dur: 4.5,
      doc: 'Golden sea and land trade routes pulse across the map dropping +40 GOLD every second!',
      params: {}, render: (ctx, t, p, info) => { ready(); const R = (info && info.map && info.map.regions) || {}; MAP_LBL = Object.fromEntries(['home', 'north', 'west', 'south'].filter(k => R[k] && R[k].label && R[k].label !== k.toUpperCase()).map(k => [k, R[k].label])); RENDERERS[70](ctx, t); } }
  ],
};
