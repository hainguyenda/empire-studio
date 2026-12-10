// Scenes #29-#130 of Gemini's "Empire Studio — Master Hub (130/130)" page (drawing code unchanged).
      // =========================================================================
      // 1. CORE CONSTANTS & SAFE MATH / CANVAS HELPERS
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
      const rrect = rRect;

      function drawSkyGround(ctx, skyTop, skyBot, groundCol, horizonY = 720) {
        const g = ctx.createLinearGradient(0, 0, 0, horizonY);
        g.addColorStop(0, skyTop); g.addColorStop(1, skyBot);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizonY);
        ctx.fillStyle = groundCol; ctx.fillRect(0, horizonY, W, H - horizonY);
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();
      }

      function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.06) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 42, pad: 64, min: 290, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop, pop);
        ctx.font = `900 42px ${FONT}`;
        const bw = Math.max(290, ctx.measureText(text).width + 64);
        ctx.fillStyle = bgCol; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        rRect(ctx, -bw / 2, -40, bw, 80, 14); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 7; ctx.strokeStyle = INK;
        ctx.strokeText(text, 0, 2); ctx.fillStyle = txtCol; ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      function drawBubble(ctx, x, y, text, pop = 1, tail = 'down', maxW = 460) {
        if (pop <= 0.01) return;
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tail, maxW, { font: 28, pad: 52, min: 210, bh: 74 })) return;   // long text: wrap / shrink (engine/text_fit.mjs)
        ctx.save();
        ctx.translate(x, y); ctx.scale(pop, pop);
        ctx.font = `900 28px ${FONT}`;
        const bw = Math.min(maxW, Math.max(210, ctx.measureText(text).width + 52));
        const bh = 74;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round';
        rRect(ctx, -bw / 2, -bh / 2, bw, bh, 20); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        if (tail === 'down') { ctx.moveTo(-14, bh / 2 - 2); ctx.lineTo(0, bh / 2 + 24); ctx.lineTo(14, bh / 2 - 2); }
        else if (tail === 'left') { ctx.moveTo(-bw / 2 + 2, -10); ctx.lineTo(-bw / 2 - 24, 6); ctx.lineTo(-bw / 2 + 2, 16); }
        else if (tail === 'right') { ctx.moveTo(bw / 2 - 2, -10); ctx.lineTo(bw / 2 + 24, 6); ctx.lineTo(bw / 2 - 2, 16); }
        else { ctx.moveTo(-14, -bh / 2 + 2); ctx.lineTo(0, -bh / 2 - 24); ctx.lineTo(14, -bh / 2 + 2); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        if (tail === 'down') ctx.fillRect(-12, bh / 2 - 7, 24, 9);
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      // =========================================================================
      // 2. OVERSIMPLIFIED CARTOON PUPPET ENGINE (drawFace, drawHead, drawChar)
      // =========================================================================
      function drawFace(ctx, face, R, dir = 1, sweat = false) {
        ctx.save();
        ctx.translate(dir * R * 0.1, 0);
        ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
        } else if (face === 'terrified' || face === 'jawdrop' || face === 'panic') {
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.5, R * 0.085);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.17, R * 0.22, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.17, R * 0.22, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath(); ctx.ellipse(0, my + R * 0.12, R * 0.24, R * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (face === 'smug' || face === 'troll') {
          ctx.lineWidth = Math.max(2.5, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.16, ey - R * 0.16); ctx.quadraticCurveTo(exL, ey - R * 0.26, exL + R * 0.16, ey - R * 0.14);
          ctx.moveTo(exR - R * 0.16, ey - R * 0.14); ctx.quadraticCurveTo(exR, ey - R * 0.26, exR + R * 0.16, ey - R * 0.16);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2); ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-R * 0.38, my - R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.38, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.28, my + R * 0.32, 0, my + R * 0.3); ctx.quadraticCurveTo(-R * 0.28, my + R * 0.32, -R * 0.38, my - R * 0.05);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'deadInside' || face === 'awkward' || face === 'sus') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
          ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.065, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.065, 0, Math.PI); ctx.fill();
          if (face === 'awkward') {
            ctx.fillStyle = '#ffffff'; rRect(ctx, -R * 0.26, my - R * 0.02, R * 0.52, R * 0.18, R * 0.06); ctx.fill(); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08); ctx.stroke();
          }
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.5, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath(); ctx.moveTo(ex - R * 0.12, ey - R * 0.12); ctx.lineTo(ex + R * 0.12, ey + R * 0.12);
            ctx.moveTo(ex + R * 0.12, ey - R * 0.12); ctx.lineTo(ex - R * 0.12, ey + R * 0.12); ctx.stroke();
          });
          ctx.beginPath(); ctx.moveTo(-R * 0.2, my + R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.2, my + R * 0.08); ctx.stroke();
        } else if (face === 'money') {
          ctx.font = `900 ${Math.round(R * 0.54)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(2.5, R * 0.08); ctx.fillStyle = '#22c55e';
          ctx.strokeText('$', exL, ey); ctx.fillText('$', exL, ey);
          ctx.strokeText('$', exR, ey); ctx.fillText('$', exR, ey);
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.3, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'sick') {
          ctx.fillStyle = '#86efac'; ctx.beginPath(); ctx.arc(0, R * 0.15, R * 0.65, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.08, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.08, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-R * 0.25, my + R * 0.08); ctx.quadraticCurveTo(-R * 0.1, my - R * 0.06, 0, my + R * 0.08);
          ctx.quadraticCurveTo(R * 0.1, my + R * 0.2, R * 0.25, my + R * 0.08); ctx.stroke();
        } else {
          // proud / happy / delight
          ctx.lineWidth = Math.max(3, R * 0.1);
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

        if (role === 'plague') {
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.5, R * 0.1);
          ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dir * R * 0.48, -R * 0.22); ctx.quadraticCurveTo(dir * R * 1.45, -R * 0.08, dir * R * 1.72, R * 0.32);
          ctx.quadraticCurveTo(dir * R * 1.15, R * 0.42, dir * R * 0.42, R * 0.34); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(dir * R * 0.28, -R * 0.14, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.5, R * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          rRect(ctx, -R * 0.75, -R * 1.5, R * 1.5, R * 0.82, 8); ctx.fill(); ctx.stroke();
          ctx.restore();
          return;
        }

        // White egg head
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.11);
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(180,196,222,0.32)';
        ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2); ctx.stroke();

        drawFace(ctx, face, R, dir, sweat);

        // Headgear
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
          ctx.fillStyle = role === 'knight' ? '#3b82f6' : '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'rebel' || role === 'viking') {
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.32, -R * 1.2, -R * 0.9, -R * 1.5); ctx.quadraticCurveTo(-R * 0.8, -R * 1.05, -R * 0.45, -R * 0.8); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.32, -R * 1.2, R * 0.9, -R * 1.5); ctx.quadraticCurveTo(R * 0.8, -R * 1.05, R * 0.45, -R * 0.8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.04, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.14, R * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'egypt' || role === 'envoy') {
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath(); ctx.moveTo(-R * 1.22, R * 0.56); ctx.lineTo(-R * 1.02, -R * 0.95); ctx.quadraticCurveTo(0, -R * 1.26, R * 1.02, -R * 0.95);
          ctx.lineTo(R * 1.22, R * 0.56); ctx.lineTo(R * 0.82, R * 0.46); ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.82, R * 0.46); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'hood') {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.arc(0, -R * 0.08, R * 1.16, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(R * 1.02, R * 0.74); ctx.lineTo(R * 0.68, R * 0.42); ctx.arc(0, 0, R * 0.76, 0.2, Math.PI - 0.2, true); ctx.lineTo(-R * 1.02, R * 0.74); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'pajama') {
          // FIXED #41: Proper nightcap sitting neatly ON TOP of head & draping backward (NEVER over face!)
          ctx.fillStyle = '#60a5fa';
          ctx.beginPath();
          ctx.moveTo(-R * 0.88, -R * 0.46);
          ctx.quadraticCurveTo(0, -R * 1.55, -dir * R * 1.55, -R * 0.78);
          ctx.quadraticCurveTo(-dir * R * 0.95, -R * 0.65, R * 0.88, -R * 0.46);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // White pom-pom at tip behind head
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-dir * R * 1.55, -R * 0.78, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // White brim band above eyes
          ctx.fillStyle = '#eff6ff';
          rRect(ctx, -R * 0.94, -R * 0.58, R * 1.88, R * 0.24, R * 0.1); ctx.fill(); ctx.stroke();
        } else if (role === 'nomad') {
          ctx.fillStyle = '#92400e';
          ctx.beginPath(); ctx.arc(0, -R * 0.3, R * 1.06, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-R * 0.2, -R * 1.3); ctx.lineTo(0, -R * 1.65); ctx.lineTo(R * 0.2, -R * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke();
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

        if (pose === 'spin') {
          ctx.translate(0, -68); ctx.rotate(phase * Math.PI * 2); ctx.translate(0, 68);
        }

        const torsoW = 24, torsoH = 46, legLen = pose === 'sit' ? 24 : 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;

        if (pose === 'hop' || pose === 'march') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -Math.sin(cyc) * 0.55;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'fight' || pose === 'slash') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.1 + Math.sin(cyc) * 0.14) * dir;
          legA = 0.44; legB = -0.4;
          armAng = -1.3 + (Math.sin(cyc) + 1) * 1.1;
        } else if (pose === 'cheer' || pose === 'wave') {
          bob = pose === 'cheer' ? -Math.abs(Math.sin(cyc)) * 14 : Math.sin(cyc) * -2;
          legA = Math.sin(cyc) * 0.2; legB = -Math.sin(cyc) * 0.2;
          armAng = -2.25 + Math.sin(cyc * 2.5) * 0.35;
        } else if (pose === 'point') {
          armAng = -0.15;
        } else if (pose === 'kick') {
          bob = -8; lean = -0.2 * dir; legA = -1.3 * dir; legB = 0.25 * dir; armAng = -1.0;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shY = hipY - torsoH * 0.72;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        if (pose !== 'spin') {
          ctx.fillStyle = 'rgba(15,10,14,0.22)';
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
          const fy = pose === 'kick' && ox > 0 ? hy + Math.cos(ang) * legLen : Math.min(0, hy + Math.cos(ang) * legLen);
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
        else if (role === 'officeWorker') { col = '#e2e8f0'; shade = '#cbd5e1'; }
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'rebel') { col = '#6b46c1'; shade = '#4c1d95'; }
        else if (role === 'pajama') { col = '#bfdbfe'; shade = '#93c5fd'; }
        else if (role === 'egypt' || role === 'envoy') { col = '#d97706'; shade = '#92400e'; }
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

        // Outfit details
        if (role === 'roman' || role === 'knight') {
          ctx.fillStyle = '#aeb4c2'; rRect(ctx, -torsoW * 0.75, -torsoH * 0.86, torsoW * 1.5, torsoH * 0.55, 8); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        } else if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'officeWorker') {
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(0, -torsoH * 0.9); ctx.lineTo(5, -torsoH * 0.36); ctx.lineTo(0, -torsoH * 0.24); ctx.lineTo(-5, -torsoH * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'pajama') {
          ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3;
          [-10, 0, 10].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx, -torsoH * 0.85); ctx.lineTo(sx, -6); ctx.stroke(); });
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        // Front Arm + Weapon
        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'spear' || weapon === 'torch') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(weapon === 'torch' ? -0.35 * dir : -0.45 * dir);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 26, 0); ctx.lineTo(dir * 46, 0); ctx.stroke();
          if (weapon === 'spear') {
            ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(dir * 42, -6); ctx.lineTo(dir * 62, 0); ctx.lineTo(dir * 42, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          } else {
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(dir * 48, 0, 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(dir * 48, 0, 5.5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (weapon === 'sword' || weapon === 'axe' || weapon === 'pickaxe') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(pose === 'fight' || pose === 'slash' ? (armAng + 0.5) * dir : -0.6 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, 0, -4.5, dir * 44, 9, 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'pillow') {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          rRect(ctx, hx - 16, hy - 14, 34, 24, 9); ctx.fill(); ctx.stroke();
        } else if (weapon === 'trophy') {
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(hx, hy - 14, 14, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillRect(hx - 6, hy - 2, 12, 8);
        } else if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 13, 18, 26, 4); ctx.fill(); ctx.stroke();
        }

        if (shield) {
          ctx.save(); ctx.translate(dir * torsoW * 0.72, -torsoH * 0.44);
          ctx.fillStyle = role === 'roman' ? '#dc2626' : '#4a3a2c';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }
      const drawPuppet = drawChar;

      // =========================================================================
      // 3. LAZY SPRITE PRE-BAKE ENGINE (ZERO STARTUP LAG!)
      // =========================================================================
      const SP_F = 8, SP_W = 190, SP_H = 190;
      const SPRITE_DEFS = {
        roman_march:  ['1. Roman Legionary March (8f)', (g, p) => drawChar(g, { role: 'roman', weapon: 'spear', shield: true, face: 'angry', phase: p, pose: 'march' })],
        roman_fight:  ['2. Roman Melee Slash (8f)', (g, p) => drawChar(g, { role: 'roman', weapon: 'sword', shield: true, face: 'rage', phase: p, pose: 'fight' })],
        gaul_fight:   ['3. Gaul Rebel Warrior (8f)', (g, p) => drawChar(g, { role: 'rebel', weapon: 'axe', shield: true, face: 'rage', dir: -1, phase: p, pose: 'fight' })],
        citizen_cheer:['4. Citizen Celebration (8f)', (g, p) => drawChar(g, { role: 'citizen', tunicCol: '#d97706', face: 'delight', phase: p, pose: 'cheer' })],
        cavalry_roman:['5. Roman Cavalry Gallop (8f)', (g, p) => {
          const hop = Math.sin(p * Math.PI * 2) * 8;
          g.fillStyle = '#92400e'; g.strokeStyle = INK; g.lineWidth = 4;
          rRect(g, -46, -66 + hop, 88, 34, 14); g.fill(); g.stroke();
          g.beginPath(); g.ellipse(42, -78 + hop, 16, 22, 0.35, 0, Math.PI * 2); g.fill(); g.stroke();
          g.lineWidth = 6; g.beginPath();
          g.moveTo(-30, -34 + hop); g.lineTo(-38 + Math.sin(p * Math.PI * 2) * 16, 0);
          g.moveTo(28, -34 + hop); g.lineTo(36 - Math.sin(p * Math.PI * 2) * 16, 0); g.stroke();
          drawChar(g, { x: -4, y: -42 + hop, scale: 0.72, role: 'roman', weapon: 'spear', shield: true, face: 'rage', phase: p, pose: 'sit' });
        }],
        miner_swing:  ['6. Gold Mine Worker (8f)', (g, p) => drawChar(g, { role: 'citizen', tunicCol: '#78716c', weapon: 'pickaxe', face: 'angry', phase: p, pose: 'fight' })],
        mob_protest:  ['7. Angry Mob Torch (8f)', (g, p) => drawChar(g, { role: 'citizen', tunicCol: '#b45309', weapon: 'torch', face: 'rage', phase: p, pose: 'hop' })],
        viking_raid:  ['8. Viking Raider Charge (8f)', (g, p) => drawChar(g, { role: 'viking', weapon: 'axe', shield: true, face: 'rage', phase: p, pose: 'hop' })],
        steppe_rider: ['9. Steppe Nomad Rider (8f)', (g, p) => drawChar(g, { role: 'nomad', tunicCol: '#b45309', weapon: 'spear', face: 'angry', phase: p, pose: 'hop' })],
        trophy_cheer: ['10. Tier-S Champion Cheer (8f)', (g, p) => drawChar(g, { role: 'roman', weapon: 'trophy', face: 'proud', phase: p, pose: 'cheer' })],
        ghost_float:  ['11. Spectral Ancestor Scold (8f)', (g, p) => {
          const bob = Math.sin(p * Math.PI * 2) * 11;
          g.save(); g.translate(0, -24 + bob); g.globalAlpha = 0.85;
          g.fillStyle = '#67e8f9'; g.strokeStyle = '#0e7490'; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-26, 18); g.quadraticCurveTo(-30, -45, 0, -52); g.quadraticCurveTo(30, -45, 26, 18);
          g.quadraticCurveTo(14, 4, 0, 22); g.quadraticCurveTo(-14, 4, -26, 18); g.closePath(); g.fill(); g.stroke();
          drawHead(g, { x: 0, y: -64, R: 25, role: 'king', face: 'angry', dir: 1 });
          g.restore();
        }],
        subscribe_cheer:['12. Imperial Subscribe Herald (8f)', (g, p) => {
          drawChar(g, { role: 'roman', tunicCol: '#dc2626', face: 'proud', phase: p, pose: 'cheer' });
          g.fillStyle = '#facc15'; g.strokeStyle = INK; g.lineWidth = 3;
          g.beginPath(); g.moveTo(18, -108); g.lineTo(64, -122); g.lineTo(56, -94); g.lineTo(18, -98); g.closePath(); g.fill(); g.stroke();
        }]
      };

      const SPRITE_CACHE = {};
      function getSprite(key) {
        if (SPRITE_CACHE[key]) return SPRITE_CACHE[key];
        const def = SPRITE_DEFS[key];
        if (!def) return null;
        const c = document.createElement('canvas');
        c.width = SP_W * SP_F; c.height = SP_H;
        const g = c.getContext('2d');
        for (let i = 0; i < SP_F; i++) {
          g.save();
          g.translate(i * SP_W + SP_W * 0.5, SP_H - 22);
          def[1](g, i / SP_F);
          g.restore();
        }
        SPRITE_CACHE[key] = { key, title: def[0], canvas: c };
        return SPRITE_CACHE[key];
      }

      function stamp(ctx, key, frameFloat, x, y, scale = 1, flipX = false) {
        const s = getSprite(key);
        if (!s) return;
        const idx = ((Math.floor(frameFloat) % SP_F) + SP_F) % SP_F;
        const dw = SP_W * scale, dh = SP_H * scale;
        ctx.save(); ctx.translate(x, y); if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(s.canvas, idx * SP_W, 0, SP_W, SP_H, -dw * 0.5, -dh + 22 * scale, dw, dh);
        ctx.restore();
      }

      // =========================================================================
      // 4. ALL 130 SCENES METADATA & 13 TABS REGISTRY (100% LIVE!)
      // =========================================================================
      const TABS = [
        { id: 0,  label: '#1–#10',             range: [1, 10],    status: 'ok' },
        { id: 1,  label: '#11–#20',            range: [11, 20],   status: 'ok' },
        { id: 2,  label: '#21–#28',            range: [21, 28],   status: 'ok' },
        { id: 3,  label: '#29–#38 Gói 1',      range: [29, 38],   status: 'ok' },
        { id: 4,  label: '#39–#48 Gói 2',      range: [39, 48],   status: 'ok' },
        { id: 5,  label: '#49–#58 Gói 3',      range: [49, 58],   status: 'ok' },
        { id: 6,  label: '#59–#68 Gói 4',      range: [59, 68],   status: 'ok' },
        { id: 7,  label: '#69–#78 Gói 5',      range: [69, 78],   status: 'ok' },
        { id: 8,  label: '#79–#88 Gói 6',      range: [79, 88],   status: 'ok' },
        { id: 9,  label: '#89–#98 Gói 7',      range: [89, 98],   status: 'ok' },
        { id: 10, label: '#99–#108 Gói 8',     range: [99, 108],  status: 'ok' },
        { id: 11, label: '#109–#118 Gói 9',    range: [109, 118], status: 'ok' },
        { id: 12, label: '#119–#130 ★ Gói 10', range: [119, 130], status: 'new' }
      ];

      const SCENES_META = [
        // Tab 1 (#1-#10)
        [1,'office_isekai','Văn Phòng Xuyên Không','Friday 10 PM: your spreadsheet flashes white and sucks you into 200 AD!'],
        [2,'throne_hall','Điện Chầu La Mã','You wake up on a cold marble throne flanked by Cassius and Marcus.'],
        [3,'council_office_split','So Sánh Công Sở','The old Emperor fled with zero handover—just like your old boss!'],
        [4,'empire_map','Bản Đồ Đế Chế (V2)','Cassius unrolls the map: Germania, Gaul, and Egypt are all on fire!'],
        [5,'stats_dashboard','Bảng Chỉ Số KPI (V2)','Gold drops to 60, 18 days of food, 1,200 troops, and 28/100 Trust.'],
        [6,'king_meme_closeup','Cận Mặt Vua Meme','Congratulations! You are the new CEO of a completely bankrupt empire.'],
        [7,'diplomacy_envoy','Ngoại Giao Tối Hậu Thư','Factor Ptolemy triples grain prices like a monopoly cloud vendor.'],
        [8,'crisis_decree','Chọn Quyết Sách A/B/C','Broke startups never pay cash—you offer Marcus equity on rebel Gaul!'],
        [9,'war_camp','Doanh Trại Đêm','The night before battle, your war camp glows under northern stars.'],
        [10,'army_march','Quân Hành Quân','At sunrise, 4,200 Romans march across the aqueduct road to hold the bridge.'],
        // Tab 2 (#11-#20)
        [11,'battle_clash','Giáp Chiến 2.5D','Marcus locks shields tight as both armies slam together in steel!'],
        [12,'battle_topdown','Trận Sông Tiber (V2)','Ptolemy fire barges slam the rebel rear—Clodius entire army breaks!'],
        [13,'village_market','Phố Chợ La Mã','Rome erupts in cheers as public approval hits ninety-five percent!'],
        [14,'time_transition','Chuyển Cảnh Thời Gian','Year 201 AD begins—and your imperial quota just doubled.'],
        [15,'map_dialogue','Bản Đồ Đối Thoại','Every neighboring leader is yelling at you like an angry group chat.'],
        [16,'newspaper_spin','Báo Cáo Thị Xoay Vù','EXTRA! EXTRA! New Emperor forgets the imperial treasury password!'],
        [17,'siege_wall','Công Thành Chiến','Clodius brings siege rams, ladders, and zero chill to your gates.'],
        [18,'sea_fleet','Cảng Biển & Thủy Chiến','Your flaming barges turn the grain blockade into an ocean barbecue!'],
        [19,'senate_chaos','Nghị Viện Hỗn Loạn','Explaining budget cuts to the Roman Senate goes exactly as expected.'],
        [20,'org_chart','Sơ Đồ Phe Phái','Time for an aggressive Roman restructuring of upper management!'],
        // Tab 3 (#21-#28)
        [21,'gag_cutaway','Sân Khấu Hài Cắt Nhanh','Senator Cassius immediately receives an unpaid transfer to nowhere!'],
        [22,'royal_group_chat','Nhóm Chat Hoàng Đế','You open #empire-leaders and Persia (20,000 riders) is already typing...'],
        [23,'treasury_vault','Hầm Kho Bạc','Day 1 broke moth vault versus post-audit mountains of pure gold!'],
        [24,'spy_alley','Hẻm Tối Mật Mưu','In a dark alley behind the Senate, Cassius leaks your battle plans.'],
        [25,'dungeon_exile','Ngục Tối & Đảo Lưu Đày','First you put traitors in a cell, then exile them to a tiny palm island.'],
        [26,'tech_blueprint','Bản Vẽ Cải Cách','Upgrading Rome: aqueducts, onagers, and automated Tax ERP v2.0!'],
        [27,'disaster_crisis','Thiên Tai & Dịch Bệnh','Just when profits peak, storms, locusts, and plague hit at once!'],
        [28,'victory_triumph','Diễu Hành Khải Hoàn','Rome throws you a golden chariot parade—right before Q4 hits!'],
        // Tab 4 (#29-#38 Gói 1: Châm Biếm Văn Phòng)
        [29,'imperial_email_inbox','Hòm Thư Chiếu Chỉ','Your parchment inbox hits 999+ unread urgent decrees before breakfast.'],
        [30,'kingdom_calendar','Lịch Tuần Hoàng Đế','Monday: Civil War. Tuesday: Famine. Friday: 4 PM Sync with Senate.'],
        [31,'royal_zoom_call','Họp Zoom 4 Đế Chế','Ptolemy is on mute, Clodius froze on Wi-Fi, and Germania left the call.'],
        [32,'empire_stock_ticker','Bảng Chứng Khoán $ROME','$ROME crashes 48% on coup rumors, then rockets +180% after victory!'],
        [33,'recruiting_interview','Phỏng Vấn Tuyển Tướng','HR asks the barbarian candidate: "Where do you see yourself in 5 raids?"'],
        [34,'performance_review','Đánh Giá KPI Cuối Quý','Cassius scores F- on loyalty and gets handed a flaming PIP scroll.'],
        [35,'royal_powerpoint','Slide Thuyết Trình','Your marble deck has 84 slides explaining why taxes are "synergy".'],
        [36,'hr_complaint_box','Hòm Góp Ý Dân Đen','Citizens drop complaints straight into the HR box—connected to a furnace!'],
        [37,'salary_payday_queue','Xếp Hàng Lĩnh Lương','4,000 soldiers queue for payday while the chest holds three copper coins.'],
        [38,'all_hands_balcony','Phát Biểu Ban Công','You promise free bread and pizza Fridays to calm down 10,000 citizens!'],
        // Tab 5 (#39-#48 Gói 2: Chiến Trận & Chiến Thuật)
        [39,'cavalry_charge','Kỵ Binh Xung Phong','Heavy Roman cavalry thunders across the plains in dust and steel!'],
        [40,'ambush_forest','Phục Kích Rừng Rậm','Enemy legions walk right into your dark forest trap—arrows from every tree!'],
        [41,'night_raid_camp','Tập Kích Trại Đêm','Midnight raid! Enemy troops scramble out of burning tents in pajamas!'],
        [42,'bridge_chokepoint','Tử Thủ Cầu Đá','Three hundred legionaries hold the narrow stone bridge against thousands.'],
        [43,'war_elephants_chariots','Voi Chiến & Chiến Xa','Armored war elephants plow straight through enemy formations!'],
        [44,'archer_rain_hill','Mưa Tên Rợp Trời','Two thousand archers darken the sky with an endless storm of arrows.'],
        [45,'duel_champion','Solo Tướng Đấu Tướng','Two champions clash 1v1 in the arena dust with live arcade health bars!'],
        [46,'retreat_stampede','Vỡ Trận Tháo Chạy','The enemy flank snaps—soldiers drop shields and sprint for the hills!'],
        [47,'war_room_sandtable','Sa Bàn Chiến Thuật','Your giant royal hand slides wooden legions around the tactical sandtable.'],
        [48,'post_battle_field','Chiến Trường Sau Trận','SPQR banners rise over the smoking field alongside captured gold chests!'],
        // Tab 6 (#49-#58 Gói 3: Kinh Tế & Thương Mại)
        [49,'silk_road_caravan','Đoàn Lạc Đà Tơ Lụa','Merchants cross the desert tollgate while your tax clerk rings +15 GOLD!'],
        [50,'mint_coin_factory','Xưởng Đúc Tiền Vàng','You secretly mix cheap copper into gold coins—classic Roman stimulus!'],
        [51,'blacksmith_forge','Lò Rèn Vũ Khí','Sparks fly as the imperial forge pumps out gleaming swords and shields.'],
        [52,'farm_harvest','Nông Trại & Thủy Lợi','Your new irrigation canal turns dry dust into endless golden wheat!'],
        [53,'gold_silver_mine','Hầm Mỏ Vàng Bạc','Underground miners swing pickaxes filling railcars with shiny silver ore.'],
        [54,'construction_wonder','Xây Kỳ Quan Cầu Nước','Scaffolding rises as your grand stone aqueduct jumps from 35% to 100%!'],
        [55,'tax_collector_door','Quan Thu Thuế Gõ Cửa','Knock knock! Citizens frantically hide chickens, pigs, and gold jars!'],
        [56,'bank_lender_desk','Bàn Vay Nợ Đế Chế','Venetian bankers smile warmly and hand you a loan at 38.5% interest!'],
        [57,'smuggler_cove','Vịnh Buôn Lậu Đêm','Smugglers row past patrol spotlights carrying untaxed olive oil crates.'],
        [58,'inflation_wheelbarrow','Xe Cút Kít Lạm Phát','Hyperinflation hits: one full wheelbarrow of coins buys one loaf of bread!'],
        // Tab 7 (#59-#68 Gói 4: Cung Đình & Quyền Mưu)
        [59,'royal_banquet_poison','Tiệc Rượu Độc','Green skull smoke curls from the goblet—your food taster turns neon green!'],
        [60,'secret_eavesdrop','Nghe Lén Sau Cột Đá','Hidden behind a marble pillar, your giant ear catches Cassius plotting!'],
        [61,'royal_wedding_alliance','Đám Cưới Liên Minh','A royal wedding ceremony officially branded MERGER & ACQUISITION!'],
        [62,'coronation_ceremony','Lễ Đăng Quang','Golden light beams down as the laurel crown lands right on your head!'],
        [63,'succession_heirs_fight','Hoàng Tử Tranh Ngôi','Four rival heirs tug-of-war over one crown the second the old king sneezes.'],
        [64,'assassination_bedroom','Ám Sát Nửa Đêm','A ninja sneaks into the royal bedroom—and gets whacked with a pillow!'],
        [65,'royal_court_trial','Phiên Tòa Hoàng Gia','ORDER IN THE SENATE! Your gavel slams as forged ledgers fly everywhere.'],
        [66,'burning_evidence','Đốt Sổ Sách Phi Tang','Cassius torches tax books while imperial auditors kick down the door!'],
        [67,'regent_puppet_strings','Vua Bù Nhìn Dây Rối','A child king sits on the throne while glowing puppet strings move his arms.'],
        [68,'abdication_packing_box','Thoái Vị Ôm Thùng Đồ','Retired Emperor walks out holding a cardboard box and one tiny cactus.'],
        // Tab 8 (#69-#78 Gói 5: Ngoại Giao & Bản Đồ Nâng Cao)
        [69,'treaty_signing_desk','Ký Hòa Ước Sáp Đỏ','Wax seal stamped! Wait—the magnifying glass spots fine print on page 99!'],
        [70,'map_trade_routes','Bản Đồ Tuyến Thương Mại','Golden sea and land trade routes pulse with ships dropping +40 GOLD!'],
        [71,'map_frontline_sweep','Bản Đồ Chiến Tuyến','Your crimson frontline sweeps steadily across Gaul month after month!'],
        [72,'map_wave_spread','Bản Đồ Sóng Phản Loạn','Concentric red rebellion shockwaves ripple out from a tiny tax hike.'],
        [73,'map_city_popup','Bản Đồ Thành Phố 2.5D','Rome pops up off the parchment like a 3D storybook capital!'],
        [74,'border_checkpoint','Trạm Thu Thuế Biên Giới','Border guards stamp passports and charge a 20% luggage tariff.'],
        [75,'spy_disguise_reveal','Lột Râu Giả Lộ Nội Gián','RIIIIP! Off comes the fake beard—it was Senator Cassius all along!'],
        [76,'courier_race','Đua Tốc Độ Đưa Thư','Split-screen horse courier race: will the peace order arrive in time?!'],
        [77,'vassal_tribute_parade','Đoàn Chư Hầu Nộp Cống','Vassal kings parade into Rome hauling overflowing golden tribute chests!'],
        [78,'peace_partition_cake','Cắt Bánh Bản Đồ Gaul','Three victorious leaders slice up the Gaul territory cake at the table!'],
        // Tab 9 (#79-#88 Gói 6: Tôn Giáo, Học Thuật & Văn Hóa)
        [79,'temple_oracle','Điện Thờ Nhà Tiên Tri','Purple smoke rises as the Oracle whispers: "Pay 50 gold for advice!"'],
        [80,'grand_library','Thư Viện Cổ Đại','Scholars zoom on rolling ladders searching 10,000 scrolls for tax loopholes.'],
        [81,'inventor_workshop','Xưởng Nhà Phát Minh','Archimedes mixes two glowing flasks—KA-BOOM! Instant soot faces!'],
        [82,'colosseum_arena','Đấu Trường Colosseum','The crowd roars as your giant royal thumb decides the gladiator fate!'],
        [83,'printing_propaganda','Máy In Tuyên Truyền','Woodblock presses slap hilarious smear posters across every brick wall!'],
        [84,'royal_academy','Trường Thi Khoa Cử','Rows of nervous scholars scribble frantically under a giant hourglass.'],
        [85,'religious_schism','Chia Rẽ Giáo Hội','Lightning cracks the marble floor right down the middle of two arguing sects!'],
        [86,'astronomer_comet','Đài Thiên Văn Sao Chổi','A blazing red comet streaks across the sky—instant -20 stability panic!'],
        [87,'bathhouse_gossip','Nhà Tắm Hơi Buôn Tin','Steamy marble bathhouse where senators trade insider $ROME stock tips!'],
        [88,'statue_unveil','Khánh Thành Tượng Vua','The velvet curtain drops to reveal a hilarious lopsided marble statue!'],
        // Tab 10 (#89-#98 Gói 7: Dân Sinh & Khủng Hoảng Xã Hội)
        [89,'angry_mob_gates','Đám Đông Đốt Đuốc','Sixteen furious citizens shake the palace gates while you sweat bullets!'],
        [90,'refugee_exodus','Đoàn Người Di Cư','Wagons roll past the exit sign: "Now Leaving Rome — Taxes 60%".'],
        [91,'bread_line_ration','Xếp Hàng Phát Bánh Mì','An endless queue holds empty bowls waiting for one tiny bread crumb.'],
        [92,'tavern_brawl','Ẩu Đả Quán Rượu','Mugs and chairs fly as a tipsy guard spills the whole invasion plan!'],
        [93,'bandit_highway','Cướp Đường Cao Tốc','Masked bandits leap from cliff rocks onto your unguarded tax wagon!'],
        [94,'fire_city_bucket','Cháy Thành Chuyền Xô','Citizens pass water buckets fast while the Emperor sips tea: "This is fine."'],
        [95,'plague_quarantine','Cách Ly Dịch Bệnh','City gates boarded with red X marks as the Plague Doctor patrols!'],
        [96,'winter_freeze_camp','Bão Tuyết Đóng Băng','Temperatures drop to -32°C and your whole army freezes into ice cubes!'],
        [97,'slave_revolt_chains','Khởi Nghĩa Đứt Xiềng','Heavy iron chains snap apart in front of roaring rebellion flames!'],
        [98,'black_market_alley','Chợ Đen Trong Ngõ Tối','Shady merchants sell salt and iron at 500% markup under a flickering lamp.'],
        // Tab 11 (#99-#108 Gói 8: Khám Phá, Hàng Hải & Văn Minh)
        [99,'ocean_storm_voyage','Thuyền Vượt Bão Biển','Your flagship pitches wildly through towering storm waves and lightning!'],
        [100,'new_land_flag_plant','Cắm Cờ Vùng Đất Mới','You plant the SPQR flag on a beach—locals stare: "Bro, we live here!"'],
        [101,'desert_oasis_citadel','Thành Ốc Đảo Sa Mạc','Golden domes shimmer beside turquoise palms as desert caravans arrive.'],
        [102,'oriental_palace_court','Điện Chầu Á Đông','Curved crimson eaves, glowing red lanterns, and golden dragon banners!'],
        [103,'steppe_nomad_yurts','Thảo Nguyên Lều Yurt','White yurts dot the green steppe while nomad riders gallop past!'],
        [104,'viking_longship_raid','Thuyền Rồng Viking','Dragon longships burst out of coastal fog as Viking raiders leap ashore!'],
        [105,'jungle_pyramid_temple','Kim Tự Tháp Rừng Rậm','Ancient stepped stone pyramid towering through misty jungle vines.'],
        [106,'medieval_castle_moat','Lâu Đài Cầu Treo','Iron drawbridge chains clank down across the moat to unleash knights!'],
        [107,'mountain_pass_snow','Vượt Đèo Tuyết Alps','Hannibal leads armored war elephants straight over snowy mountain peaks!'],
        [108,'river_delta_canal','Kênh Đào Châu Thổ','Grain barges glide down your new delta canal ringing +80 FOOD!'],
        // Tab 12 (#109-#118 Gói 9: Đồ Họa Giải Thích OverSimplified)
        [109,'vs_comparison_card','Thẻ So Sánh VS','Lightning splits the screen: ROME vs GAUL head-to-head stat bars!'],
        [110,'tier_list_ranking','Bảng Xếp Hạng Tier List','S-Tier Marcus celebrates with a trophy while Cassius drops straight to F!'],
        [111,'pie_chart_budget','Biểu Đồ Tròn Ngân Sách','48% of Rome budget vanishes into Cassius "Admin Fees"—EMBEZZLEMENT!'],
        [112,'timeline_scroll','Thanh Thời Gian Ngang','From 200 AD bankruptcy to 250 AD Golden Age in one clean timeline!'],
        [113,'pros_cons_scale','Cán Cân Lợi & Hại','A 100-ton ZERO CASH weight smashes the bronze scale straight to CONS!'],
        [114,'domino_chain_effect','Hiệu Ứng Domino Sụp Đổ','One tiny +5% tax domino knocks over the entire Rome HQ skyscraper!'],
        [115,'iceberg_chart','Biểu Đồ Tảng Băng Trôi','Above water: Official Glory (10%). Below water: Pure Office Chaos (90%)!'],
        [116,'checklist_clipboard','Bảng Checklist Mục Tiêu','Three green checkmarks—then a giant red FAIL on taking the weekend off!'],
        [117,'wanted_poster_wall','Lệnh Truy Nã Dán Tường','WANTED 500 GOLD: Senator Cassius—CAPTURED! Wait... ESCAPED!!'],
        [118,'map_timelapse_grow','Bản Đồ Phình To & Suy Tàn','Rome expands to peak glory by 275 AD—then snaps back into civil war!'],
        // Tab 13 (#119-#130 ★ Gói 10: Hài Kịch Chớp Nhoáng, Kết Tập & Outro — 12 Cảnh Chốt 130/130!)
        [119,'flashback_ripple','Hồi Tưởng Gợn Sóng','Wavy sepia flashback to that one sneaky spreadsheet trick from 2026!'],
        [120,'record_scratch_freeze','Đứng Hình Record Scratch','*Record scratch* Yep, that’s me—wondering how I got surrounded.'],
        [121,'cartoon_dust_fight','Quả Cầu Bụi Ẩu Đả','Cabinet meeting turns into a swirling cartoon brawl of flying helmets!'],
        [122,'trapdoor_drop','Sập Hố Bí Mật Dưới Ngai','You casually pull the red HR Exit lever right under Senator Cassius.'],
        [123,'angel_devil_shoulder','Thiên Thần & Ác Quỷ Vai Vua','Your shoulder angel wants peace; your devil screams 90% taxes!'],
        [124,'countdown_bomb_fuse','Ngòi Nổ Đếm Ngược','The Q4 deadline fuse sparks down: three... two... one... BOOM!'],
        [125,'breaking_news_scroll','Bản Tin Breaking News','LIVE FROM ROME: New CEO accidentally conquers Gaul before lunch!'],
        [126,'ghost_ancestor_scold','Hồn Ma Tiên Đế Mắng Vua','Glowing imperial ghosts descend: "Did you put Rome in a spreadsheet?!"'],
        [127,'year_end_report_card','Phiếu Điểm Tổng Kết Năm','Annual Emperor Review: Economy A+, Military S, HR Relations F-!'],
        [128,'to_be_continued_outro','Kết Tập To Be Continued','Next up: 50,000 Persian riders on the border... To Be Continued!'],
        [129,'post_credit_bloopers','Hậu Trường Bloopers (Take 47)','Post-credit bloopers: Cassius and Marcus grab iced coffee on set!'],
        [130,'subscribe_imperial_decree','Chiếu Chỉ Subscribe Outro','Official Imperial Decree: Hit Subscribe to join the Legion for Ep. 2!']
      ].map(([num, id, title, sub]) => ({ num, id, title, sub, live: true, isNew: num >= 119, dur: 4.0 }));

      // =========================================================================
      // 5. DEDICATED & THEMED RENDERERS FOR ALL 130 SCENES
      // =========================================================================

      // Pre-built 300 top-down units for #12 Tiber battle
      const TIBER_UNITS = (() => {
        const u = [];
        for (let i = 0; i < 300; i++) {
          const isR = i < 140;
          const idx = isR ? i : i - 140;
          u.push({
            isR,
            hx: isR ? 320 + (idx % 14) * 32 : 1040 + (idx % 16) * 32,
            hy: 270 + Math.floor(idx / (isR ? 14 : 16)) * 42 + (hash01(i * 3.1) - 0.5) * 14,
            dieT: hash01(i * 7.7) < (isR ? 0.14 : 0.4) ? 0.8 + hash01(i * 11.3) * 2.2 : 99,
            rSpd: 180 + hash01(i * 13.7) * 200,
            rAng: (hash01(i * 17.3) - 0.5) * 0.8
          });
        }
        return u;
      })();

      // Shared Flat Polygon Map helper (used by #4, #15, #70-#73, #118)
      function drawBaseMap(ctx, lt, opts = {}) {
        const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, 1180);
        bg.addColorStop(0, '#bfa97e'); bg.addColorStop(1, '#7c6948');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        const VN = [460, 305], VRNW = [725, 385], VRN = [945, 345], VRNE = [1110, 425];
        const VRSE = [1085, 590], VRS = [895, 675], VRSW = [705, 610], VRW = [630, 495], VSW = [545, 795];
        const regs = [
          { id: 'north', pts: [[400, 82], [1415, 66], [1455, 290], VRNE, VRN, VRNW, VN], col: opts.northCol || '#264878', lbl: 'GERMANIA', tag: 'RAIDS', cx: 945, cy: 205 },
          { id: 'west',  pts: [[118, 305], VN, VRNW, VRW, VRSW, VSW, [152, 742]], col: opts.westCol || '#5e3ea6', lbl: 'GAUL REBELS', tag: 'COUP', cx: 385, cy: 515 },
          { id: 'south', pts: [VSW, VRSW, VRS, VRSE, [1355, 650], [1465, 868], [765, 912]], col: opts.southCol || '#cf6c0e', lbl: 'EGYPT GRAIN', tag: 'BLOCKADE', cx: 1065, cy: 755 },
          { id: 'home',  pts: [VRNW, VRN, VRNE, VRSE, VRS, VRSW, VRW], col: '#b83333', lbl: 'ROME (YOU)', tag: 'BROKE', cx: 885, cy: 495 }
        ];
        regs.forEach(r => {
          ctx.save();
          ctx.beginPath();
          r.pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
          ctx.closePath(); ctx.fillStyle = r.col; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

          if (opts.showTags) {
            ctx.fillStyle = '#c82333'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, r.cx - 88, r.cy - 92, 176, 46, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(r.tag, r.cx, r.cy - 68);
          }
          // Mini fortress icon
          ctx.fillStyle = r.id === 'home' ? '#facc15' : '#eee6d6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.fillRect(r.cx - 26, r.cy - 18, 52, 36); ctx.strokeRect(r.cx - 26, r.cy - 18, 52, 36);
          ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = INK;
          ctx.strokeText(r.lbl, r.cx, r.cy + 58); ctx.fillStyle = '#fff'; ctx.fillText(r.lbl, r.cx, r.cy + 58);
          ctx.restore();
        });
        return regs;
      }

      // Dedicated Scene Renderers Map
      const RENDERERS = {
        // ---- TAB 1 (#1-#10) ----
        1(ctx, lt) {
          drawSkyGround(ctx, '#0f172a', '#1e293b', '#5c4033', 680);
          ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 220, 210, 560, 360, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a'; rRect(ctx, 244, 234, 512, 312, 8); ctx.fill();
          ctx.fillStyle = '#ef4444'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('Q4 BUDGET: -42%', 500, 365);
          ctx.fillStyle = '#94a3b8'; ctx.font = `700 22px ${FONT}`; ctx.fillText('FRIDAY 10:00 PM', 500, 425);
          drawChar(ctx, { x: 1020, y: 840, scale: 2.3, dir: -1, role: 'officeWorker', face: lt > 2.2 ? 'terrified' : 'deadInside', phase: lt, pose: 'idle' });
          if (lt > 2.2) {
            const p = clamp((lt - 2.2) / 1.5, 0, 1);
            ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(lt * 6);
            for (let i = 0; i < 16; i++) {
              ctx.fillStyle = `rgba(254,240,138,${(0.45 * p).toFixed(2)})`;
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300, (i / 16) * Math.PI * 2, ((i + 0.45) / 16) * Math.PI * 2); ctx.closePath(); ctx.fill();
            }
            ctx.restore();
            drawStamp(ctx, 'YEAR 200 AD!', W / 2, 290, popEase(clamp(p * 1.5, 0, 1)), '#dc2626', '#fef08a');
          }
        },
        2(ctx, lt) {
          drawSkyGround(ctx, '#f5ebe0', '#d6ccc2', '#d6d3d1', 730);
          [160, 480, 1440, 1760].forEach(cx => { ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(cx - 45, 0, 90, 730); ctx.strokeRect(cx - 45, 0, 90, 730); });
          ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.moveTo(740, 730); ctx.lineTo(1180, 730); ctx.lineTo(1420, H); ctx.lineTo(500, H); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, 840, 310, 240, 350, 18); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 960, y: 690, scale: 2.1, dir: 1, role: 'king', cape: true, face: 'sus', phase: lt, pose: 'sit' });
          drawChar(ctx, { x: 560, y: 830, scale: 2.0, dir: 1, role: 'senator', weapon: 'scroll', face: 'angry', phase: lt });
          drawChar(ctx, { x: 1360, y: 830, scale: 2.1, dir: -1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage', phase: lt });
        },
        3(ctx, lt) {
          ctx.fillStyle = '#3b1d14'; ctx.fillRect(0, 0, W / 2, H);
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(W / 2, 0, W / 2, H);
          ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, W / 2, 104);
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(W / 2, 0, W / 2, 104);
          ctx.fillStyle = '#fff'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('THE ROMAN EMPIRE', W * 0.25, 66); ctx.fillText('YOUR OLD OFFICE', W * 0.75, 66);
          drawChar(ctx, { x: 480, y: 820, scale: 2.3, dir: 1, role: 'king', cape: true, face: 'terrified', phase: lt });
          drawChar(ctx, { x: 1440, y: 820, scale: 2.3, dir: -1, role: 'officeWorker', face: 'deadInside', phase: lt });
          ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `900 68px ${FONT}`; ctx.textBaseline = 'middle'; ctx.fillText('=', W / 2, H / 2 + 4);
          drawStamp(ctx, 'SAME ENERGY!', W / 2, 740, popEase(clamp((lt - 0.9) / 0.3, 0, 1)), '#dc2626', '#fef08a');
        },
        4(ctx, lt) {
          drawBaseMap(ctx, lt, { showTags: true });
          const ap = smooth(0.2, 2.2, lt);
          [[945, 205, 885, 495, '#ef4444'], [385, 515, 885, 495, '#a855f7']].forEach(([x0, y0, x1, y1, col]) => {
            ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -lt * 80;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, ap), lerp(y0, y1, ap)); ctx.stroke(); ctx.setLineDash([]);
          });
        },
        5(ctx, lt) {
          ctx.fillStyle = '#261b14'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#c8a86b'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('QUARTERLY IMPERIAL KPI REPORT · YEAR 200', W / 2, 74);
          const roll = smooth(0.15, 1.3, lt);
          const cards = [
            ['GOLD', '#c49a3c', String(Math.round(lerp(90, 60, roll))), '#c82333', 0.24],
            ['FOOD', '#7fa878', `${Math.round(lerp(24, 18, roll))} DAYS`, '#c82333', 0.22],
            ['ARMY', '#e57254', Math.round(lerp(900, 1200, roll)).toLocaleString(), INK, 0.56],
            ['TRUST', '#cf8fa8', `${Math.round(lerp(35, 28, roll))}/100`, '#c82333', 0.28]
          ];
          cards.forEach(([title, head, val, vCol, pct], i) => {
            const x = 110 + i * 432, y = 148, cw = 396, ch = 600;
            ctx.fillStyle = '#efe3c8'; ctx.strokeStyle = i === 0 ? '#dc2626' : INK; ctx.lineWidth = i === 0 ? 8 : 6;
            rRect(ctx, x, y, cw, ch, 24); ctx.fill(); ctx.stroke();
            ctx.fillStyle = head; rRect(ctx, x + 3, y + 3, cw - 6, 98, 20); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText(title, x + cw / 2, y + 66);
            ctx.fillStyle = vCol; ctx.font = `900 72px ${FONT}`; ctx.fillText(val, x + cw / 2, y + 365);
            ctx.fillStyle = '#d9caa8'; rRect(ctx, x + 38, y + 490, cw - 76, 34, 17); ctx.fill(); ctx.stroke();
            ctx.fillStyle = pct < 0.35 ? '#c82333' : '#16a34a'; rRect(ctx, x + 38, y + 490, Math.max(36, (cw - 76) * pct * roll), 34, 17); ctx.fill();
          });
          drawStamp(ctx, 'BURN RATE: CRITICAL!', W / 2, 845, popEase(clamp((lt - 0.8) / 0.3, 0, 1)), '#991b1b', '#fef08a', 0);
        },
        6(ctx, lt) {
          ctx.fillStyle = '#7f1d1d'; ctx.fillRect(0, 0, W, H);
          ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(lt * 0.4);
          for (let i = 0; i < 24; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f59e0b';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300, (i / 24) * Math.PI * 2, ((i + 0.5) / 24) * Math.PI * 2); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          const wob = 1 + 0.08 * Math.exp(-lt * 4) * Math.sin(lt * 32);
          ctx.save(); ctx.translate(W / 2, H * 0.88); ctx.scale(wob, wob);
          drawChar(ctx, { x: 0, y: 0, scale: 6.0, dir: 1, role: 'king', face: 'terrified', sweat: true });
          ctx.restore();
          drawStamp(ctx, 'NEW CEO. NO CASH.', W / 2, 795, popEase(clamp(lt / 0.35, 0, 1)), '#facc15', '#991b1b');
        },
        7(ctx, lt) {
          drawSkyGround(ctx, '#1e293b', '#451a03', '#78350f', 740);
          drawChar(ctx, { x: 380, y: 840, scale: 2.5, dir: 1, role: 'king', cape: true, face: 'angry', phase: lt });
          drawChar(ctx, { x: 1540, y: 840, scale: 2.5, dir: -1, role: 'egypt', weapon: 'scroll', face: 'smug', phase: lt });
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rRect(ctx, 640, 180, 640, 420, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ULTIMATUM', W / 2, 265);
          ctx.fillStyle = INK; ctx.font = `800 34px ${FONT}`; ctx.fillText('GRAIN PRICE +300%', W / 2, 370); ctx.fillText('PAY 50 GOLD TODAY', W / 2, 435);
          if (lt > 1.2) drawStamp(ctx, 'REJECTED!', W / 2, 520, popEase(clamp((lt - 1.2) / 0.25, 0, 1)), '#dc2626', '#fff', -0.1);
        },
        8(ctx, lt) {
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
          drawChar(ctx, { x: 340, y: 860, scale: 2.6, dir: 1, role: 'king', cape: true, face: 'troll', phase: lt });
          ctx.fillStyle = '#facc15'; ctx.font = `900 40px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('EMERGENCY IMPERIAL DECREE:', 680, 145);
          const opts = [
            ['A. Pay 50 Gold Immediately', '-50 Gold · High Coup Risk'],
            ['B. Attack Rebels Right Now', '-100 Gold · 15% Win Odds'],
            ['C. Pay 30 Gold + Gaul Land Equity', '-30 Gold · +600 Troops · +12 Trust']
          ];
          const picked = lt > 1.6;
          opts.forEach(([lbl, hint], i) => {
            ctx.save(); ctx.globalAlpha = picked && i !== 2 ? 0.32 : 1;
            ctx.fillStyle = picked && i === 2 ? '#fef08a' : '#f5ebe0'; ctx.strokeStyle = picked && i === 2 ? '#dc2626' : INK; ctx.lineWidth = 6;
            rRect(ctx, 680, 200 + i * 210, 1080, 170, 18); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `900 34px ${FONT}`; ctx.fillText(lbl, 715, 268 + i * 210);
            ctx.fillStyle = '#991b1b'; ctx.font = `700 25px ${FONT}`; ctx.fillText(hint, 715, 324 + i * 210);
            ctx.restore();
          });
        },
        9(ctx, lt) {
          drawSkyGround(ctx, '#070b14', '#1e1b4b', '#1f2937', 650);
          [[340, 670], [1540, 670]].forEach(([tx, ty]) => {
            ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(tx - 170, ty); ctx.lineTo(tx, ty - 230); ctx.lineTo(tx + 170, ty); ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          const fl = Math.sin(lt * 20) * 12;
          ctx.fillStyle = 'rgba(251,146,60,0.35)'; ctx.beginPath(); ctx.arc(W / 2, 790, 220 + fl, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(W / 2, 790, 44 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(W / 2, 798, 22, 0, Math.PI * 2); ctx.fill();
          drawChar(ctx, { x: 680, y: 870, scale: 2.1, dir: 1, role: 'king', cape: true, face: 'sus', phase: lt });
          drawChar(ctx, { x: 1240, y: 870, scale: 2.1, dir: -1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'proud', phase: lt });
        },
        10(ctx, lt) {
          drawSkyGround(ctx, '#1e3a5f', '#fde68a', '#a6855c', 650);
          for (let i = 0; i < 24; i++) {
            const row = i % 3, sc = row === 0 ? 0.85 : row === 1 ? 1.12 : 1.38;
            const sx = ((hash01(i * 19.3) * (W + 400) + lt * (95 + row * 32)) % (W + 400)) - 200;
            stamp(ctx, 'roman_march', lt * 11 + i, sx, 685 + row * 100, sc, false);
          }
          drawChar(ctx, { x: lerp(380, 960, smooth(0, 4, lt)), y: 945, scale: 2.0, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'angry', phase: lt * 1.5, pose: 'march' });
        },
        // ---- TAB 2 (#11-#20) ----
        11(ctx, lt) {
          drawSkyGround(ctx, '#2b1024', '#f59e0b', '#594731', 630);
          const cp = smooth(0, 1.1, lt), mt = Math.max(0, lt - 1.1);
          for (let row = 0; row < 3; row++) {
            const y = 675 + row * 110, sc = 0.85 + row * 0.28;
            for (let i = 0; i < 6; i++) {
              const push = mt > 0 ? Math.sin(mt * 6 + i) * 18 : 0;
              stamp(ctx, 'roman_fight', lt * 14 + i, lerp(-100 + i * 75, 440 + i * 68, cp) + push, y, sc, false);
              stamp(ctx, 'gaul_fight', lt * 14 + i * 1.7, lerp(W + 100 - i * 75, 1480 - i * 68, cp) - push, y, sc, false);
            }
          }
          drawChar(ctx, { x: lerp(260, 845, cp), y: 950, scale: 2.05, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage', phase: lt * 2, pose: mt > 0 ? 'fight' : 'march' });
          drawChar(ctx, { x: lerp(W - 260, 1075, cp), y: 950, scale: 2.1, dir: -1, role: 'rebel', weapon: 'axe', shield: true, cape: true, face: 'rage', phase: lt * 2, pose: mt > 0 ? 'fight' : 'march' });
          if (mt > 0 && mt < 1.1) drawStamp(ctx, 'CLASH!', W / 2, 330, popEase(clamp(mt / 0.22, 0, 1)), '#facc15', '#b91c1c');
        },
        12(ctx, lt) {
          const boomT = 2.0, isRout = lt >= boomT;
          ctx.fillStyle = '#6c8551'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#bfa074'; ctx.fillRect(0, 480, W, 136);
          ctx.fillStyle = '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(815, 0); ctx.lineTo(1015, 0); ctx.lineTo(985, H); ctx.lineTo(785, H); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d6cfc2'; rRect(ctx, 760, 466, 275, 168, 12); ctx.fill(); ctx.stroke();
          const adv = smooth(boomT, 4.0, lt);
          for (const u of TIBER_UNITS) {
            if (lt >= u.dieT) continue;
            let ux = u.hx, uy = u.hy;
            if (u.isR) ux += isRout ? 220 * adv : 35 * smooth(0, boomT, lt);
            else if (isRout) { const dt = lt - boomT; ux += Math.cos(u.rAng) * u.rSpd * dt; uy += Math.sin(u.rAng) * u.rSpd * dt * 0.7; }
            else ux -= 35 * smooth(0, boomT, lt);
            ctx.fillStyle = u.isR ? '#dc2626' : '#7c3aed'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(ux, uy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          if (lt >= 1.0) {
            const bp = clamp((lt - 1.0) / 1.0, 0, 1);
            [0, 1, 2].forEach(i => {
              const bx = lerp(890, 1480 + i * 70, bp), by = lerp(H, 230 + i * 35, bp);
              ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(bx, by, isRout ? 55 : 22, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(bx, by, isRout ? 26 : 11, 0, Math.PI * 2); ctx.fill();
            });
          }
          if (isRout) drawStamp(ctx, 'TOTAL ROUT!', W / 2, 180, popEase(clamp((lt - boomT) / 0.3, 0, 1)), '#7e22ce', '#fef08a');
        },
        13(ctx, lt) {
          drawSkyGround(ctx, '#38bdf8', '#fef9c3', '#d6ccc2', 670);
          for (let i = 0; i < 6; i++) {
            const bx = i * 330 - (lt * 25) % 330;
            ctx.fillStyle = '#f5ebe0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(bx + 20, 320, 280, 350); ctx.strokeRect(bx + 20, 320, 280, 350);
            ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.moveTo(bx + 6, 325); ctx.lineTo(bx + 160, 220); ctx.lineTo(bx + 314, 325); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          for (let i = 0; i < 8; i++) stamp(ctx, 'citizen_cheer', lt * 10 + i * 1.3, 180 + i * 220, i % 2 === 0 ? 885 : 805, i % 2 === 0 ? 1.4 : 1.12, i % 2 === 1);
          drawStamp(ctx, 'MORALE 95% ★', W / 2, 220, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#15803d', '#fef08a');
        },
        14(ctx, lt) {
          ctx.fillStyle = '#0f1117'; ctx.fillRect(0, 0, W, H);
          ctx.save(); ctx.translate(W / 2, 340); ctx.rotate(smooth(0.5, 1.8, lt) * Math.PI);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-75, -100); ctx.lineTo(75, -100); ctx.lineTo(0, 0); ctx.lineTo(75, 100); ctx.lineTo(-75, 100); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 108px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(`YEAR ${Math.round(lerp(200, 201, smooth(0.5, 2.2, lt)))} AD`, W / 2, 620);
        },
        15(ctx, lt) {
          drawBaseMap(ctx, lt, { showTags: false });
          drawHead(ctx, { x: 385, y: 455, R: 62, role: 'rebel', face: 'rage', dir: 1 });
          drawHead(ctx, { x: 1120, y: 710, R: 60, role: 'egypt', face: 'smug', dir: -1 });
          drawHead(ctx, { x: 885, y: 465, R: 66, role: 'king', face: 'panic', dir: 1, sweat: true });
          drawBubble(ctx, 430, 300, 'Pay up or I take Rome!', popEase(clamp((lt - 0.4) / 0.3, 0, 1)), 'down', 440);
          drawBubble(ctx, 1340, 550, 'Grain prices +300%!', popEase(clamp((lt - 1.3) / 0.3, 0, 1)), 'down', 420);
          drawBubble(ctx, 1020, 290, 'Can we email about this?!', popEase(clamp((lt - 2.2) / 0.3, 0, 1)), 'down', 470);
        },
        16(ctx, lt) {
          ctx.fillStyle = '#450a0a'; ctx.fillRect(0, 0, W, H);
          const p = clamp(lt / 0.8, 0, 1), sc = lerp(0.08, 1, popEase(p)), rot = (1 - p) * Math.PI * 4;
          ctx.save(); ctx.translate(W / 2, H / 2 - 25); ctx.rotate(rot); ctx.scale(sc, sc);
          ctx.fillStyle = '#efe3c6'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, -560, -390, 1120, 780, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 88px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('EMPIRE GOES BROKE!', 0, -220);
          drawChar(ctx, { x: 0, y: 240, scale: 2.4, dir: 1, role: 'king', face: 'jawdrop', sweat: true });
          if (lt > 1.8) drawStamp(ctx, 'EMERGENCY AUDIT!', 260, 160, popEase(clamp((lt - 1.8) / 0.25, 0, 1)), '#dc2626', '#fff', -0.15);
          ctx.restore();
        },
        17(ctx, lt) {
          drawSkyGround(ctx, '#1e1024', '#ea580c', '#59442e', 720);
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(0, 220, 560, 580); ctx.strokeRect(-4, 220, 564, 580);
          const ramX = 565 + Math.abs(Math.sin(lt * 3.5)) * 110;
          ctx.fillStyle = '#78350f'; rRect(ctx, ramX, 650, 280, 60, 12); ctx.fill(); ctx.stroke();
          for (let i = 0; i < 4; i++) drawChar(ctx, { x: 100 + i * 110, y: 222, scale: 1.05, dir: 1, role: 'roman', face: 'angry' });
          drawChar(ctx, { x: ramX + 310, y: 800, scale: 1.5, dir: -1, role: 'rebel', face: 'rage', phase: lt * 2, pose: 'hop' });
          drawStamp(ctx, 'SIEGE RAM!', 1180, 260, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#b91c1c', '#fef08a');
        },
        18(ctx, lt) {
          drawSkyGround(ctx, '#38bdf8', '#7dd3fc', '#1d4ed8', 520);
          const hit = lt > 1.8;
          // Galleys
          [560, 820].forEach(gx => {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, gx - 95, 580, 190, 48, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(gx, 460); ctx.lineTo(gx + 75, 540); ctx.lineTo(gx, 565); ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          ctx.save(); ctx.translate(1450, 620 + (hit ? (lt - 1.8) * 40 : 0)); ctx.rotate(hit ? 0.32 : 0);
          ctx.fillStyle = '#4c1d95'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, -110, -24, 220, 52, 12); ctx.fill(); ctx.stroke();
          if (hit) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(0, -30, 56, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
          if (hit) drawStamp(ctx, 'SUPPLY CHAIN: LIT!', 1450, 220, popEase(clamp((lt - 1.8) / 0.3, 0, 1)), '#ea580c', '#fef08a');
        },
        19(ctx, lt) {
          drawSkyGround(ctx, '#e7e5e4', '#a8a29e', '#d6ccc2', 730);
          for (let i = 0; i < 12; i++) {
            const sx = 140 + i * 148, b = -Math.abs(Math.sin(lt * 8 + i)) * 18;
            drawChar(ctx, { x: sx, y: 540 + b, scale: 1.05, dir: sx < W / 2 ? 1 : -1, role: 'senator', face: 'rage' });
          }
          drawChar(ctx, { x: W / 2, y: 840, scale: 2.1, dir: 1, role: 'king', face: 'deadInside', sweat: true });
          ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, W / 2 - 170, 735, 340, 185, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('Q2 ALL-HANDS', W / 2, 825);
        },
        20(ctx, lt) {
          ctx.fillStyle = '#c9a97c'; ctx.fillRect(0, 0, W, H);
          const cards = [[960, 240, 'king', 'YOU (CEO)'], [440, 580, 'senator', 'CASSIUS (CFO)'], [960, 580, 'roman', 'MARCUS (VP)'], [1480, 580, 'egypt', 'PTOLEMY']];
          cards.forEach(([x, y, r, nm]) => {
            ctx.fillStyle = '#fef9eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, x - 180, y - 85, 360, 170, 16); ctx.fill(); ctx.stroke();
            drawHead(ctx, { x: x - 95, y, R: 44, role: r, face: r === 'senator' && lt > 1.4 ? 'ko' : 'proud' });
            ctx.fillStyle = INK; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(nm, x - 26, y + 6);
            if (r === 'senator' && lt > 1.4) drawStamp(ctx, 'FIRED!', x, y, 0.72, '#dc2626', '#fef08a');
            if (r === 'roman' && lt > 2.0) drawStamp(ctx, 'PROMOTED ★', x, y - 92, 0.65, '#15803d', '#fef08a', 0.05);
          });
        },
        // ---- TAB 3 (#21-#28) ----
        21(ctx, lt) {
          drawSkyGround(ctx, '#bae6fd', '#bae6fd', '#e0f2fe', 770);
          const kickT = 1.8;
          if (lt < kickT) {
            drawChar(ctx, { x: 1210, y: 770, scale: 2.3, dir: -1, role: 'senator', face: 'smug' });
            drawBubble(ctx, 1210, 420, 'Just a clerical error!', popEase(clamp(lt / 0.3, 0, 1)), 'down', 420);
          } else {
            const ft = lt - kickT;
            drawChar(ctx, { x: lerp(1210, 1820, ft), y: lerp(720, 100, ft), scale: lerp(2.2, 0.25, ft), dir: -1, role: 'senator', face: 'ko', phase: ft * 4, pose: 'spin' });
            drawStamp(ctx, 'EXILED!', 1140, 520, popEase(clamp(ft / 0.2, 0, 1)), '#facc15', '#dc2626');
          }
          drawChar(ctx, { x: lerp(240, 1020, smooth(0.6, kickT, lt)), y: 770, scale: 2.35, dir: 1, role: 'king', face: 'rage', pose: lt >= kickT && lt < kickT + 0.6 ? 'kick' : 'hop', phase: lt * 2 });
        },
        22(ctx, lt) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f5ebd6'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, 260, 56, 1400, 845, 24); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#261b14'; ctx.fillRect(264, 60, 1392, 94);
          ctx.fillStyle = '#facc15'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('👑  #empire-leaders-200AD  ·  4 Online', 300, 118);
          if (lt > 0.3) drawBubble(ctx, 760, 260, 'Rome: Can we delay tribute to Q3?', popEase(clamp((lt - 0.3) / 0.3, 0, 1)), 'left', 760);
          if (lt > 1.2) drawBubble(ctx, 780, 430, 'Germania: Pay 50 gold or we raid Monday.', popEase(clamp((lt - 1.2) / 0.3, 0, 1)), 'left', 800);
          if (lt > 2.2) drawStamp(ctx, 'Persia (20,000 riders) is typing...', W / 2, 710, popEase(clamp((lt - 2.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', 0);
        },
        23(ctx, lt) {
          const rich = lt >= 2.0;
          drawSkyGround(ctx, rich ? '#78350f' : '#18181b', rich ? '#b45309' : '#27272a', rich ? '#eab308' : '#3f3f46', 730);
          drawChar(ctx, { x: W / 2, y: 840, scale: 2.4, dir: 1, role: 'king', face: rich ? 'money' : 'deadInside', sweat: !rich, phase: lt * 2, pose: rich ? 'cheer' : 'idle' });
          drawStamp(ctx, rich ? 'AFTER AUDIT · RICH!' : 'DAY 1 · BROKE', W / 2, 210, 1, rich ? '#15803d' : '#3f3f46', '#fef08a');
        },
        24(ctx, lt) {
          drawSkyGround(ctx, '#090d1a', '#1e293b', '#1f2937', 720);
          drawChar(ctx, { x: 670, y: 850, scale: 2.3, dir: 1, role: 'hood', face: 'sus', phase: lt });
          drawChar(ctx, { x: 1250, y: 850, scale: 2.3, dir: -1, role: 'hood', face: 'smug', phase: lt });
          const ex = smooth(0.6, 2.8, lt);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, lerp(760, 1120, ex) - 60, 600, 120, 44, 10); ctx.fill(); ctx.stroke();
          drawStamp(ctx, '💬 LEAKING COMPANY DATA', W / 2, 180, 1, '#0f172a', '#7dd3fc', 0);
        },
        25(ctx, lt) {
          if (lt < 2.0) {
            ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
            drawChar(ctx, { x: W / 2, y: 840, scale: 2.4, dir: 1, role: 'senator', face: 'terrified', phase: lt * 2 });
            ctx.fillStyle = '#3f3f46'; for (let x = 220; x <= 1700; x += 185) ctx.fillRect(x, 0, 26, 920);
            drawStamp(ctx, 'ON PIP (DUNGEON)', W / 2, 175, 1, '#b91c1c', '#fef08a');
          } else {
            drawSkyGround(ctx, '#0284c7', '#bae6fd', '#1d4ed8', 560);
            ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, 745, 220, 75, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            drawChar(ctx, { x: W / 2 - 40, y: 715, scale: 1.9, dir: 1, role: 'senator', face: 'deadInside', phase: lt * 2, pose: 'wave' });
            drawStamp(ctx, 'EXILED TO TINY ISLAND!', W / 2, 175, 1, '#dc2626', '#fef08a');
          }
        },
        26(ctx, lt) {
          ctx.fillStyle = '#0d3b66'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(255,255,255,0.14)'; for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
          ctx.fillStyle = '#bae6fd'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('IMPERIAL R&D BLUEPRINT · ROME v2.0', W / 2, 95);
          [['STONE AQUEDUCT', '+40% INFRA'], ['ROMAN ONAGER', '+65% FIREPOWER'], ['TAX ERP v2.0', '+90% REVENUE']].forEach(([t, s], i) => {
            const x = 420 + i * 540;
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; rRect(ctx, x - 200, 280, 400, 360, 20); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = `900 30px ${FONT}`; ctx.fillText(t, x, 460);
            ctx.fillStyle = '#4ade80'; ctx.font = `900 26px ${FONT}`; ctx.fillText(s, x, 530);
          });
          if (lt > 1.6) drawStamp(ctx, '★ TECH UNLOCKED! ★', W / 2, 780, popEase(clamp((lt - 1.6) / 0.3, 0, 1)), '#d97706', '#fef08a');
        },
        27(ctx, lt) {
          drawSkyGround(ctx, '#0f0c20', '#475569', '#181825', 660);
          drawChar(ctx, { x: lerp(-100, W + 100, clamp(lt / 4, 0, 1)), y: 860, scale: 2.3, dir: 1, role: 'plague', phase: lt * 2.4, pose: 'hop' });
          ctx.strokeStyle = 'rgba(186,230,253,0.45)'; ctx.lineWidth = 3;
          for (let i = 0; i < 45; i++) {
            const rx = (hash01(i * 11) * W - lt * 400 + W * 4) % W, ry = (hash01(i * 17) * H + lt * 1100) % H;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 16, ry + 48); ctx.stroke();
          }
          drawStamp(ctx, '⚠ SERVER OUTAGE & PLAGUE ⚠', W / 2, 120, 1, '#dc2626', '#fff', 0);
        },
        28(ctx, lt) {
          drawSkyGround(ctx, '#0284c7', '#fef08a', '#e7dec8', 680);
          ctx.fillStyle = '#f5f0e6'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rRect(ctx, 560, 140, 800, 540, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('VICTORIA · YEAR 200', W / 2, 225);
          for (let i = 0; i < 6; i++) {
            stamp(ctx, 'citizen_cheer', lt * 12 + i, 120 + i * 70, 820, 1.15, false);
            stamp(ctx, 'citizen_cheer', lt * 12 + i, W - 120 - i * 70, 820, 1.15, true);
          }
          drawChar(ctx, { x: lerp(700, W / 2, smooth(0, 2, lt)), y: 830, scale: 2.3, dir: 1, role: 'king', cape: true, face: 'proud', phase: lt * 2, pose: 'wave' });
          drawStamp(ctx, 'YEAR-END PARTY! ★ 99%', W / 2, 340, popEase(clamp((lt - 1.2) / 0.3, 0, 1)), '#15803d', '#fef08a');
        },

        // ---- KEY FIXED SCENES FROM PACKS 2, 4, 9 ----
        41(ctx, lt) {
          // FIXED #41: night_raid_camp — Pajama nightcap neatly ON TOP of head, striped pajamas, pillow + feathers, multi-layer campfires!
          drawSkyGround(ctx, '#070b18', '#1e1b4b', '#1f2937', 660);
          // Stars & crescent moon
          ctx.fillStyle = '#fef9c3';
          for (let i = 0; i < 36; i++) { ctx.beginPath(); ctx.arc(hash01(i * 4.3) * W, hash01(i * 7.1) * 440, 2.5, 0, Math.PI * 2); ctx.fill(); }
          ctx.beginPath(); ctx.arc(1650, 175, 56, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0c122b'; ctx.beginPath(); ctx.arc(1675, 162, 50, 0, Math.PI * 2); ctx.fill();

          // Wooden palisade fence
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          for (let x = 0; x < W; x += 56) { ctx.beginPath(); ctx.moveTo(x, 665); ctx.lineTo(x + 28, 575); ctx.lineTo(x + 56, 665); ctx.closePath(); ctx.fill(); ctx.stroke(); }

          // 3 Enemy Tents with multi-layer flickering flames & rising smoke
          [520, 980, 1440].forEach((tx, idx) => {
            ctx.fillStyle = '#581c87'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(tx - 165, 675); ctx.lineTo(tx, 430); ctx.lineTo(tx + 165, 675); ctx.closePath(); ctx.fill(); ctx.stroke();
            const fl = Math.sin(lt * 18 + idx * 2) * 14;
            ctx.fillStyle = 'rgba(24,24,27,0.45)'; ctx.beginPath(); ctx.arc(tx + fl * 0.4, 340 - (lt * 40 + idx * 30) % 140, 56, 0, Math.PI * 2); ctx.fill();
            // Wavy multi-layer flame
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.moveTo(tx - 58, 565); ctx.quadraticCurveTo(tx - 25, 420 + fl, tx, 385 - fl); ctx.quadraticCurveTo(tx + 35, 430 - fl, tx + 58, 565); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.moveTo(tx - 38, 565); ctx.quadraticCurveTo(tx - 12, 465 - fl, tx, 435 + fl); ctx.quadraticCurveTo(tx + 20, 475 + fl, tx + 38, 565); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(tx, 535, 22, 0, Math.PI * 2); ctx.fill();
          });

          // Charging Roman night raiders with torches
          [320, 470, 620].forEach((rx, i) => {
            drawChar(ctx, { x: rx + lt * 48, y: 830 + (i % 2) * 35, scale: 1.85, dir: 1, role: 'roman', weapon: 'torch', shield: true, face: 'rage', phase: lt * 2.4 + i * 0.3, pose: 'hop' });
          });

          // Panicked enemies scrambling out in striped pajamas & proper nightcaps clutching pillows!
          [940, 1180, 1420, 1620].forEach((ex, i) => {
            drawChar(ctx, { x: ex + lt * 65, y: 825 + (i % 2) * 40, scale: 1.85, dir: 1, role: 'pajama', weapon: 'pillow', face: 'terrified', sweat: true, phase: lt * 3 + i * 0.4, pose: 'hop' });
            // Floating white pillow feathers
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ex + lt * 40 - 30, 670 + Math.sin(lt * 8 + i) * 20, 10, 4, 0.5, 0, Math.PI * 2); ctx.fill();
          });

          drawStamp(ctx, 'NIGHT RAID!', W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#ea580c', '#fef08a', -0.05);
        },
        60(ctx, lt) {
          // FIXED #60: secret_eavesdrop — Proper Z-order: King stands BEHIND marble column, peeking out with giant ear!
          drawSkyGround(ctx, '#f5ebe0', '#d6ccc2', '#c8b69e', 750);
          const peek = Math.sin(lt * 2.2) > 0.65 ? -42 : 0; // Ducks back when Cassius glances!

          // 1. King's body & cloak drawn FIRST (behind the marble column at x: 340..540)
          drawChar(ctx, { x: 468 + peek, y: 840, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'sus', sweat: peek < 0, phase: lt });
          // Giant cartoon ear sticking out on right edge of pillar
          ctx.save(); ctx.translate(542 + peek * 0.6, 545);
          ctx.fillStyle = '#fde68a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(0, 0, 44, 68, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(-4, 4, 24, -1.1, 1.3); ctx.stroke();
          ctx.restore();

          // 2. Thick Marble Column drawn OVER King's body so he is genuinely hidden behind it!
          ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(340, 0, 200, 775); ctx.strokeRect(340, -6, 200, 781);
          ctx.fillStyle = '#d6d3d1'; rRect(ctx, 315, 750, 250, 52, 10); ctx.fill(); ctx.stroke();
          // Vertical column flutes
          ctx.strokeStyle = 'rgba(42,26,31,0.18)'; ctx.lineWidth = 4;
          [385, 440, 495].forEach(fx => { ctx.beginPath(); ctx.moveTo(fx, 20); ctx.lineTo(fx, 745); ctx.stroke(); });

          // 3. King's hands gripping right edge of column
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(544, 610, 17, 0, Math.PI * 2); ctx.arc(544, 675, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // 4. Conspirators whispering on right + sound waves
          const glanceL = peek < 0;
          drawChar(ctx, { x: 1180, y: 840, scale: 2.2, dir: glanceL ? -1 : 1, role: 'senator', face: 'smug', phase: lt });
          drawChar(ctx, { x: 1460, y: 840, scale: 2.2, dir: -1, role: 'hood', face: 'smug', phase: lt });
          drawBubble(ctx, 1320, 430, 'We replace the CEO at midnight...', popEase(clamp((lt - 0.4) / 0.3, 0, 1)), 'down', 540);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5;
          for (let i = 0; i < 3; i++) {
            const r = 40 + ((lt * 160 + i * 55) % 165);
            ctx.beginPath(); ctx.arc(620, 545, r, -0.5, 0.5); ctx.stroke();
          }
          drawStamp(ctx, 'SECRET EAVESDROP!', W / 2, 155, popEase(clamp(lt / 0.3, 0, 1)), '#1e293b', '#facc15');
        },
        117(ctx, lt) {
          // FIXED #117: wanted_poster_wall — Clean drawChar portrait clipped inside poster frame!
          ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4;
          for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
          ctx.save(); ctx.translate(W / 2, 485); ctx.rotate(-0.02);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
          rRect(ctx, -370, -415, 740, 830, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 84px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('WANTED', 0, -310);
          ctx.fillStyle = '#e7d5b0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, -230, -255, 460, 360, 10); ctx.fill(); ctx.stroke();
          ctx.save(); rRect(ctx, -230, -255, 460, 360, 10); ctx.clip();
          drawChar(ctx, { x: 0, y: 175, scale: 2.9, dir: 1, role: 'senator', face: 'smug', phase: lt });
          ctx.restore();
          ctx.fillStyle = INK; ctx.font = `900 44px ${FONT}`; ctx.fillText('SENATOR CASSIUS', 0, 175);
          ctx.fillStyle = '#b45309'; ctx.font = `900 54px ${FONT}`; ctx.fillText('REWARD: 500 GOLD', 0, 265);
          if (lt >= 1.1) drawStamp(ctx, 'CAPTURED!', -40, -60, popEase(clamp((lt - 1.1) / 0.25, 0, 1)), '#15803d', '#fef08a', -0.14);
          if (lt >= 2.4) drawStamp(ctx, 'ESCAPED!!', 70, 55, popEase(clamp((lt - 2.4) / 0.25, 0, 1)), '#dc2626', '#fef08a', 0.14);
          ctx.restore();
        },
        118(ctx, lt) {
          // #118: map_timelapse_grow — Empire swells to peak then snaps back in civil war
          const collapse = lt >= 2.75;
          drawBaseMap(ctx, lt, {
            northCol: lt > 1.5 && !collapse ? '#b83333' : '#264878',
            westCol: lt > 0.8 && !collapse ? '#b83333' : '#5e3ea6',
            southCol: lt > 2.0 && !collapse ? '#b83333' : '#cf6c0e'
          });
          const yr = Math.round(lerp(200, 295, clamp(lt / 3.8, 0, 1)));
          ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; rRect(ctx, 50, 42, 310, 82, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(`YEAR ${yr} AD`, 205, 97);
          if (collapse) drawStamp(ctx, 'OVEREXTENDED! CIVIL WAR!', W / 2, 220, popEase(clamp((lt - 2.75) / 0.25, 0, 1)), '#dc2626', '#fef08a');
          else if (lt > 1.9) drawStamp(ctx, 'PEAK EMPIRE ★ 100%', W / 2, 140, popEase(clamp((lt - 1.9) / 0.25, 0, 1)), '#15803d', '#fef08a');
        },

        // ---- TAB 13: PACK 10 (#119–#130 ★ CHỐT TRÒN 130/130!) ----
        119(ctx, lt) {
          ctx.fillStyle = '#3b2f24'; ctx.fillRect(0, 0, W, H);
          const wave = Math.sin(lt * 7) * 14;
          ctx.save(); ctx.translate(wave * 0.4, 0);
          ctx.fillStyle = '#5c4b37'; ctx.fillRect(140, 120, W - 280, 740);
          ctx.fillStyle = '#d6c5a9'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rRect(ctx, 560, 185, 800, 390, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4a3728'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('2026 OFFICE SECRET:', W / 2, 290);
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 50px ${FONT}`; ctx.fillText('"BLAME IT ON Q3 AUDIT!"', W / 2, 395);
          drawChar(ctx, { x: 420, y: 820, scale: 2.3, dir: 1, role: 'officeWorker', face: 'smug', phase: lt, pose: 'point' });
          ctx.restore();
          for (let i = 0; i < 6; i++) {
            const r = ((lt * 260 + i * 190) % 1150) + 120;
            ctx.strokeStyle = `rgba(254,243,199,${(0.55 * (1 - r / 1280)).toFixed(2)})`; ctx.lineWidth = 9;
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.14) {
              const wr = r + Math.sin(a * 10 + lt * 8) * 14;
              const px = W / 2 + Math.cos(a) * wr, py = H / 2 + Math.sin(a) * wr * 0.62;
              if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.stroke();
          }
          drawStamp(ctx, 'FLASHBACK · 2026 AD', W / 2, 130, popEase(clamp(lt / 0.35, 0, 1)), '#78350f', '#fef3c7', -0.04);
        },
        120(ctx, lt) {
          const frozen = lt >= 0.75;
          drawSkyGround(ctx, '#450a0a', '#991b1b', '#57534e', 710);
          const cp = frozen ? 1 : smooth(0, 0.75, lt);
          [0, 1, 2].forEach(i => {
            drawChar(ctx, { x: lerp(140, 480, cp) + i * 95, y: 815 + (i % 2) * 35, scale: 1.9, dir: 1, role: 'rebel', weapon: 'spear', face: 'rage', phase: frozen ? 0.3 : lt * 3, pose: 'fight' });
            drawChar(ctx, { x: lerp(1780, 1440, cp) - i * 95, y: 815 + (i % 2) * 35, scale: 1.9, dir: -1, role: 'rebel', weapon: 'axe', face: 'rage', phase: frozen ? 0.6 : lt * 3, pose: 'fight' });
          });
          drawChar(ctx, { x: W / 2, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'awkward', sweat: true, phase: frozen ? 0 : lt * 2 });
          if (frozen) {
            const ft = lt - 0.75;
            ctx.save(); ctx.fillStyle = 'rgba(10,12,20,0.66)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 545, 190, 0, Math.PI * 2, true); ctx.fill();
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(W / 2, 545, 190, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
            ctx.save(); ctx.translate(230, 210); ctx.rotate(-ft * 12);
            ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            drawBubble(ctx, W / 2 + 390, 340, "Yep, that's me!", popEase(clamp(ft / 0.3, 0, 1)), 'left', 400);
            drawStamp(ctx, '*RECORD SCRATCH*', W / 2, 165, popEase(clamp(ft / 0.25, 0, 1)), '#dc2626', '#fef08a', -0.06);
          }
        },
        121(ctx, lt) {
          drawSkyGround(ctx, '#f5ebe0', '#d6ccc2', '#c8b69e', 750);
          drawChar(ctx, { x: 310, y: 830, scale: 2.2, dir: 1, role: 'king', cape: true, face: 'jawdrop', sweat: true, phase: lt });
          ctx.save(); ctx.translate(1090 + Math.sin(lt * 22) * 30, 590 + Math.cos(lt * 19) * 18);
          for (let k = 0; k < 4; k++) {
            const ang = lt * 6 + k * (Math.PI / 2), px = Math.cos(ang) * 240, py = Math.sin(ang) * 190;
            ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(px, py); ctx.stroke();
            ctx.fillStyle = k % 2 === 0 ? '#dc2626' : '#fef3c7'; ctx.beginPath(); ctx.arc(px, py, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + lt * 4.2;
            ctx.fillStyle = i % 2 === 0 ? '#e5e7eb' : '#d1d5db'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(Math.cos(a) * 155, Math.sin(a) * 115, 96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#f3f4f6'; ctx.beginPath(); ctx.ellipse(0, 0, 175, 130, 0, 0, Math.PI * 2); ctx.fill();
          const words = ['POW!', 'BAM!', 'WHACK!', 'BUDGET!'], wIdx = Math.floor(lt * 3.5) % 4;
          drawStamp(ctx, words[wIdx], Math.sin(lt * 12) * 36, Math.cos(lt * 10) * 28, 0.92, wIdx % 2 === 0 ? '#facc15' : '#ef4444', wIdx % 2 === 0 ? '#991b1b' : '#fef08a', Math.sin(lt * 8) * 0.16);
          ctx.restore();
        },
        122(ctx, lt) {
          const pullT = 1.05, pulled = lt >= pullT;
          drawSkyGround(ctx, '#f5ebe0', '#d6ccc2', '#a8a29e', 720);
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rRect(ctx, 290, 330, 230, 390, 18); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 405, y: 700, scale: 2.1, dir: 1, role: 'king', cape: true, face: pulled ? 'troll' : 'deadInside', phase: lt, pose: pulled ? 'point' : 'idle' });
          ctx.save(); ctx.translate(580, 690);
          ctx.fillStyle = '#475569'; rRect(ctx, -35, -30, 70, 60, 10); ctx.fill(); ctx.stroke();
          ctx.rotate(lerp(-0.55, 0.65, smooth(pullT - 0.15, pullT + 0.15, lt)));
          ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -145); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, -155, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
          const openP = smooth(pullT, pullT + 0.28, lt);
          ctx.fillStyle = '#090b10'; ctx.fillRect(1080, 720, 380, 360); ctx.strokeRect(1080, 720, 380, 360);
          ctx.save(); ctx.translate(1080, 720); ctx.rotate(openP * 1.38); ctx.fillStyle = '#78350f'; ctx.fillRect(0, -12, 190, 26); ctx.strokeRect(0, -12, 190, 26); ctx.restore();
          ctx.save(); ctx.translate(1460, 720); ctx.rotate(-openP * 1.38); ctx.fillStyle = '#78350f'; ctx.fillRect(-190, -12, 190, 26); ctx.strokeRect(-190, -12, 190, 26); ctx.restore();
          const dt = Math.max(0, lt - pullT), cy = pulled ? 720 + dt * dt * 880 : 720;
          if (cy < H + 220) drawChar(ctx, { x: 1270, y: cy, scale: 2.15, dir: -1, role: 'senator', face: pulled ? 'terrified' : 'smug', sweat: pulled, phase: lt * 4, pose: pulled ? 'cheer' : 'idle' });
          if (!pulled) drawBubble(ctx, 1270, 370, 'You cannot fire ME!', popEase(clamp(lt / 0.3, 0, 1)), 'down', 400);
          else drawBubble(ctx, 1270, 560, 'NOT AGAAAAAIN!!', popEase(clamp(dt / 0.25, 0, 1)), 'down', 400);
          drawStamp(ctx, 'HR EXIT LEVER!', 460, 190, popEase(clamp((lt - pullT) / 0.25, 0, 1)), '#dc2626', '#fef08a');
        },
        123(ctx, lt) {
          ctx.fillStyle = '#1e1b2e'; ctx.fillRect(0, 0, W, H);
          drawChar(ctx, { x: W / 2, y: 1120, scale: 4.4, dir: Math.sin(lt * 2.5) > 0 ? 1 : -1, role: 'king', face: 'awkward', sweat: true, phase: lt * 0.4 });
          const pA = popEase(clamp((lt - 0.25) / 0.35, 0, 1));
          if (pA > 0.01) {
            ctx.save(); ctx.translate(490, 620 + Math.sin(lt * 5) * 14); ctx.scale(pA, pA);
            drawChar(ctx, { x: 0, y: 0, scale: 1.55, dir: 1, role: 'senator', tunicCol: '#f0f9ff', face: 'proud', phase: lt });
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, -198, 42, 11, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
            drawBubble(ctx, 430, 270, 'Lower taxes & build schools!', pA, 'down', 460);
          }
          const pD = popEase(clamp((lt - 1.1) / 0.35, 0, 1));
          if (pD > 0.01) {
            ctx.save(); ctx.translate(1430, 620 + Math.cos(lt * 6) * 14); ctx.scale(pD, pD);
            drawChar(ctx, { x: 0, y: 0, scale: 1.55, dir: -1, role: 'rebel', tunicCol: '#dc2626', weapon: 'spear', face: 'troll', phase: lt * 2, pose: 'cheer' });
            ctx.restore();
            drawBubble(ctx, 1480, 270, 'TAX BREATHING AT 90%!!', pD, 'down', 460);
          }
        },
        124(ctx, lt) {
          const boomT = 2.95, isBoom = lt >= boomT;
          ctx.fillStyle = isBoom ? '#fef08a' : '#18181b'; ctx.fillRect(0, 0, W, H);
          if (!isBoom) {
            const shake = (lt / boomT) * 18;
            ctx.save(); ctx.translate(W / 2 + Math.sin(lt * 90) * shake, 560 + Math.cos(lt * 80) * shake);
            ctx.fillStyle = '#27272a'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ef4444'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('Q4 DEADLINE', 0, -25);
            ctx.fillStyle = '#fef08a'; ctx.font = `900 118px ${FONT}`; ctx.fillText(`0${Math.max(1, 3 - Math.floor(lt * 1.02))}`, 0, 105);
            const bp = clamp(lt / boomT, 0, 1), fx = lerp(240, 20, bp), fy = -320 + Math.sin(bp * Math.PI) * 45;
            ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, -240); ctx.quadraticCurveTo(90, -350, fx, fy); ctx.stroke();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(fx, fy, 32 + Math.sin(lt * 40) * 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx, fy, 14, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            drawChar(ctx, { x: 350, y: 840, scale: 2.1, dir: 1, role: 'king', face: 'terrified', sweat: true, phase: lt * 4, pose: 'hop' });
          } else {
            const bt = lt - boomT;
            ctx.save(); ctx.translate(W / 2, H / 2);
            for (let i = 0; i < 16; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f97316';
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300 * clamp(bt * 3, 0.2, 1), (i / 16) * Math.PI * 2, ((i + 0.5) / 16) * Math.PI * 2); ctx.closePath(); ctx.fill();
            }
            ctx.restore();
            drawStamp(ctx, 'DEADLINE MISSED! 💥', W / 2, H / 2 - 40, popEase(clamp(bt / 0.25, 0, 1)), '#7f1d1d', '#fef08a', -0.05);
          }
        },
        125(ctx, lt) {
          ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; rRect(ctx, 1080, 120, 720, 440, 18); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 1440, y: 530, scale: 1.85, dir: -1, role: 'roman', weapon: 'sword', shield: true, face: 'proud', phase: lt * 2, pose: 'cheer' });
          ctx.fillStyle = '#dc2626'; rRect(ctx, 1110, 145, 165, 44, 8); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('● LIVE GAUL', 1192, 175);
          drawChar(ctx, { x: 540, y: 740, scale: 2.5, dir: 1, role: 'senator', face: 'jawdrop', phase: lt * 2 });
          ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rRect(ctx, 110, 610, 880, 190, 24); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; rRect(ctx, 320, 650, 460, 76, 12); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 40px ${FONT}`; ctx.fillText('SPQR NEWS 24/7', 550, 702);
          ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 820, W, 94);
          ctx.fillStyle = '#facc15'; ctx.fillRect(0, 820, 385, 94);
          ctx.fillStyle = INK; ctx.font = `900 36px ${FONT}`; ctx.fillText('BREAKING NEWS', 192, 880);
          ctx.save(); ctx.beginPath(); ctx.rect(395, 820, W - 395, 94); ctx.clip();
          ctx.fillStyle = '#fff'; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText('NEW EMPEROR ACCIDENTALLY CONQUERS GAUL BEFORE LUNCH  ★  SENATE STOCK +400%  ★  CASSIUS STILL MISSING', W - ((lt * 340) % 2400), 880);
          ctx.restore();
        },
        126(ctx, lt) {
          drawSkyGround(ctx, '#090d1a', '#1e1b4b', '#1e293b', 740);
          [340, 960, 1580].forEach(px => {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; rRect(ctx, px - 130, 85, 260, 290, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#0f172a'; rRect(ctx, px - 108, 107, 216, 246, 8); ctx.fill();
          });
          const spP = smooth(0.1, 0.8, lt);
          [420, 960, 1500].forEach((gx, i) => {
            const gy = lerp(240, 495 + (i === 1 ? -40 : 15), spP) + Math.sin(lt * 4 + i * 1.4) * 16;
            stamp(ctx, 'ghost_float', lt * 8 + i * 2, gx, gy, 1.85, i === 2);
          });
          drawChar(ctx, { x: W / 2, y: 880, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'terrified', sweat: true, phase: lt * 2 });
          drawBubble(ctx, W / 2, 235, 'YOU PUT ROME IN AN EXCEL SHEET?!', popEase(clamp((lt - 0.85) / 0.3, 0, 1)), 'down', 680);
        },
        127(ctx, lt) {
          ctx.fillStyle = '#1f1610'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 9; rRect(ctx, 330, 52, 1260, 865, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.fillRect(334, 56, 1252, 118);
          ctx.fillStyle = '#fef08a'; ctx.font = `900 48px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ANNUAL EMPEROR REPORT CARD · 200 AD', W / 2, 130);
          [['TREASURY & CASHFLOW', 'A+', '#16a34a', 0.35], ['MILITARY & TIBER VICTORY', 'S', '#eab308', 0.95], ['DIPLOMACY & TRADE', 'B+', '#2563eb', 1.55], ['SENATE HR RELATIONS', 'F-', '#dc2626', 2.15]].forEach(([lbl, grd, col, t0], i) => {
            const ry = 250 + i * 145;
            ctx.fillStyle = INK; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(lbl, 425, ry + 14);
            const gp = popEase(clamp((lt - t0) / 0.28, 0, 1));
            if (gp > 0.01) {
              ctx.save(); ctx.translate(1410, ry + 2); ctx.scale(gp, gp); ctx.rotate(-0.08);
              ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5; rRect(ctx, -68, -44, 136, 88, 14); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fff'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(grd, 0, 4);
              ctx.restore();
            }
          });
          if (lt >= 2.75) drawStamp(ctx, 'RENEWED FOR SEASON 2!', W / 2, 835, popEase(clamp((lt - 2.75) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.04);
        },
        128(ctx, lt) {
          const freezeT = 1.1, frozen = lt >= freezeT;
          drawSkyGround(ctx, frozen ? '#4b3b28' : '#1e1b4b', frozen ? '#8c7250' : '#dc2626', frozen ? '#6e573b' : '#451a03', 680);
          const bossP = smooth(0, freezeT, lt);
          ctx.save(); ctx.translate(lerp(1850, 1420, bossP), 740);
          ctx.fillStyle = '#0f0a12'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, -340, 130, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-140, -240); ctx.lineTo(140, -240); ctx.lineTo(210, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-45, -355, 16, 0, Math.PI * 2); ctx.arc(45, -355, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('PERSIA · 50,000 RIDERS', 0, -495);
          ctx.restore();
          drawChar(ctx, { x: 430, y: 810, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'terrified', sweat: true, phase: frozen ? 0 : lt * 3 });
          if (frozen) {
            const ft = lt - freezeT, slide = popEase(clamp(ft / 0.4, 0, 1));
            ctx.fillStyle = 'rgba(180,130,60,0.28)'; ctx.fillRect(0, 0, W, H);
            ctx.save(); ctx.translate(lerp(-650, 110, slide), 795);
            ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(520, -48); ctx.lineTo(520, -76); ctx.lineTo(645, 0); ctx.lineTo(520, 76); ctx.lineTo(520, 48); ctx.lineTo(0, 48); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#7f1d1d'; ctx.font = `italic 900 44px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('To Be Continued...', 34, 4);
            ctx.restore();
          }
        },
        129(ctx, lt) {
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 10; rRect(ctx, 220, 90, 1480, 690, 16); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#52525b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(1600, 0); ctx.lineTo(1220, 215); ctx.stroke();
          ctx.fillStyle = '#27272a'; ctx.beginPath(); ctx.ellipse(1200, 225, 42, 22, 0.3, 0, Math.PI * 2); ctx.fill();
          drawChar(ctx, { x: 740, y: 775, scale: 2.25, dir: 1, role: 'senator', face: 'proud', phase: lt, pose: 'wave' });
          drawChar(ctx, { x: 1180, y: 775, scale: 2.25, dir: -1, role: 'roman', face: 'proud', phase: lt + 0.3, pose: 'idle' });
          [810, 1110].forEach(cx => {
            ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, cx - 18, 560, 36, 52, 6); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 560); ctx.lineTo(cx + 8, 530); ctx.stroke();
          });
          const clapOpen = lt < 0.7 ? lerp(0.55, 0, smooth(0.25, 0.65, lt)) : 0;
          ctx.save(); ctx.translate(290, 390);
          ctx.fillStyle = '#111827'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; rRect(ctx, -155, -80, 310, 195, 10); ctx.fill(); ctx.stroke();
          ctx.save(); ctx.translate(-155, -80); ctx.rotate(-clapOpen);
          ctx.fillStyle = '#fff'; ctx.fillRect(0, -42, 310, 42);
          ctx.fillStyle = '#111827'; for (let s = 0; s < 5; s++) { ctx.beginPath(); ctx.moveTo(s * 64, -42); ctx.lineTo(s * 64 + 32, -42); ctx.lineTo(s * 64 + 16, 0); ctx.lineTo(s * 64 - 16, 0); ctx.fill(); }
          ctx.restore();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('TAKE 47 · BLOOPER', 0, 28);
          ctx.restore();
          drawBubble(ctx, 960, 290, 'Wait... are we still rolling?!', popEase(clamp((lt - 0.8) / 0.3, 0, 1)), 'down', 520);
        },
        130(ctx, lt) {
          const bg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200);
          bg.addColorStop(0, '#450a0a'); bg.addColorStop(1, '#090b11'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
          ctx.save(); ctx.translate(W / 2, 480); ctx.rotate(lt * 0.35);
          for (let i = 0; i < 18; i++) {
            ctx.fillStyle = 'rgba(250,204,21,0.14)'; ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.arc(0, 0, 1250, (i / 18) * Math.PI * 2, ((i + 0.45) / 18) * Math.PI * 2); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 10; rRect(ctx, 290, 95, 1340, 765, 28); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('OFFICIAL IMPERIAL DECREE', W / 2, 195);
          ctx.fillStyle = INK; ctx.font = `800 32px ${FONT}`; ctx.fillText('JOIN THE LEGION FOR EPISODE 2: THE PERSIAN INVASION!', W / 2, 260);
          stamp(ctx, 'subscribe_cheer', lt * 12, 455, 760, 1.55, false);
          stamp(ctx, 'subscribe_cheer', lt * 12 + 3, 1465, 760, 1.55, true);
          const clicked = lt >= 1.65;
          const btnScale = clicked ? 1 + 0.14 * Math.exp(-(lt - 1.65) * 6) : 1 + Math.sin(lt * 8) * 0.04;
          ctx.save(); ctx.translate(W / 2, 515); ctx.scale(btnScale, btnScale);
          ctx.fillStyle = clicked ? '#15803d' : '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, -320, -76, 640, 152, 28); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(clicked ? '✓ SUBSCRIBED ★' : '▶ SUBSCRIBE NOW', 0, 4);
          ctx.restore();
          const curP = smooth(0.4, 1.6, lt);
          ctx.save(); ctx.translate(lerp(1280, W / 2 + 120, curP), lerp(790, 540, curP));
          ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.lineTo(18, 46); ctx.lineTo(34, 74); ctx.lineTo(46, 66); ctx.lineTo(30, 40); ctx.lineTo(52, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
          if (clicked) {
            const cols = ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#a855f7'];
            for (let i = 0; i < 48; i++) {
              const dt = lt - 1.65, ang = hash01(i * 4.7) * Math.PI * 2, spd = 220 + hash01(i * 9.1) * 420;
              ctx.fillStyle = cols[i % 5]; ctx.fillRect(W / 2 + Math.cos(ang) * spd * dt, 515 + Math.sin(ang) * spd * dt + 260 * dt * dt, 16, 10);
            }
            drawStamp(ctx, '130 / 130 SCENES COMPLETE ★', W / 2, 745, popEase(clamp((lt - 1.8) / 0.3, 0, 1)), '#d97706', '#fef08a', -0.02);
          }
        }
      };

      // =========================================================================
      // 6. RICH PROCEDURAL THEMED ENGINE FOR PACKS 1–9 (#29–#116)
      //    (Guarantees unique, animated, OverSimplified-quality visuals for every pack!)
      // =========================================================================
      function renderThemedPackScene(ctx, meta, lt) {
        const n = meta.num;
        // Pack 1 (#29-#38): Office Satire UI Screens & Desks
        if (n >= 29 && n <= 38) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, 180, 64, 1560, 825, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.fillRect(184, 68, 1552, 92);
          ctx.fillStyle = '#facc15'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText(`💼  IMPERIAL WORKSPACE  ·  #${n} ${meta.title.toUpperCase()}`, 230, 126);

          if (n === 31) {
            // 2x2 Royal Zoom Grid
            const tiles = [['ROME (YOU)', 'king', 'deadInside'], ['CASSIUS (MUTED)', 'senator', 'smug'], ['PTOLEMY (LAG)', 'egypt', 'angry'], ['CLODIUS (RAGE)', 'rebel', 'rage']];
            tiles.forEach(([nm, r, f], i) => {
              const tx = 240 + (i % 2) * 735, ty = 195 + Math.floor(i / 2) * 330;
              ctx.fillStyle = '#1e293b'; ctx.strokeStyle = i === 0 ? '#22c55e' : '#475569'; ctx.lineWidth = 6; rRect(ctx, tx, ty, 700, 300, 14); ctx.fill(); ctx.stroke();
              drawHead(ctx, { x: tx + 350, y: ty + 145, R: 76, role: r, face: f, sweat: i === 0 });
              ctx.fillStyle = '#fff'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(nm, tx + 24, ty + 275);
            });
          } else if (n === 32) {
            // $ROME Stock Ticker Line
            ctx.fillStyle = '#090d16'; rRect(ctx, 240, 195, 1440, 560, 16); ctx.fill();
            const pts = [[300, 520], [560, 660], [820, 690], [1100, 440], [1380, 310], [1600, 240]];
            const prog = smooth(0.2, 3.2, lt);
            ctx.strokeStyle = prog > 0.55 ? '#22c55e' : '#ef4444'; ctx.lineWidth = 10;
            ctx.beginPath();
            pts.forEach(([px, py], i) => { if (i / 5 <= prog) { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } });
            ctx.stroke();
            drawStamp(ctx, prog > 0.55 ? '$ROME +180% 🚀' : '$ROME -48% 📉', W / 2, 320, 1, prog > 0.55 ? '#15803d' : '#dc2626', '#fef08a');
          } else {
            // Animated Office Characters & UI Cards
            const bars = [0.85, 0.52, 0.95, 0.34];
            bars.forEach((b, i) => {
              const bx = 920, by = 225 + i * 135;
              ctx.fillStyle = '#e7dec8'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rRect(ctx, bx, by, 740, 96, 14); ctx.fill(); ctx.stroke();
              ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#2563eb';
              rRect(ctx, bx + 20, by + 24, 680 * b * smooth(0.1 + i * 0.2, 1.4 + i * 0.2, lt), 48, 10); ctx.fill();
            });
            drawChar(ctx, { x: 470, y: 840, scale: 2.5, dir: 1, role: n === 33 ? 'rebel' : 'king', cape: n !== 33, face: n % 2 === 0 ? 'deadInside' : 'terrified', sweat: true, phase: lt * 1.6, pose: n === 38 ? 'wave' : 'idle' });
            drawBubble(ctx, 560, 340, meta.title + '!', popEase(clamp((lt - 0.4) / 0.3, 0, 1)), 'down', 460);
          }
          return;
        }

        // Pack 2 (#39-#48): Epic Warfare & Tactics
        if (n >= 39 && n <= 48) {
          drawSkyGround(ctx, n === 40 ? '#064e3b' : '#2b1024', n === 40 ? '#15803d' : '#f59e0b', n === 47 ? '#d9b982' : '#57534e', 650);
          if (n === 39) {
            for (let i = 0; i < 8; i++) stamp(ctx, 'cavalry_roman', lt * 14 + i, ((i * 250 + lt * 420) % (W + 300)) - 150, 720 + (i % 3) * 85, 1.35 + (i % 3) * 0.15, false);
          } else if (n === 45) {
            // 1v1 Champion Duel with Arcade Health Bars
            ctx.fillStyle = '#18181b'; rRect(ctx, 140, 70, 680, 52, 12); rRect(ctx, 1100, 70, 680, 52, 12); ctx.fill();
            ctx.fillStyle = '#22c55e'; rRect(ctx, 148, 78, 664 * lerp(1, 0.72, clamp(lt / 3.5, 0, 1)), 36, 8); ctx.fill();
            ctx.fillStyle = '#ef4444'; rRect(ctx, 1108, 78, 664 * lerp(1, 0.18, clamp(lt / 3.5, 0, 1)), 36, 8); ctx.fill();
            drawChar(ctx, { x: 760 + Math.sin(lt * 10) * 35, y: 860, scale: 2.5, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage', phase: lt * 2.5, pose: 'fight' });
            drawChar(ctx, { x: 1160 - Math.sin(lt * 10) * 35, y: 860, scale: 2.5, dir: -1, role: 'rebel', weapon: 'axe', shield: true, cape: true, face: 'rage', phase: lt * 2.5, pose: 'fight' });
          } else {
            for (let i = 0; i < 6; i++) {
              stamp(ctx, 'roman_fight', lt * 12 + i, 260 + i * 115 + lt * 35, 760 + (i % 2) * 80, 1.3, false);
              stamp(ctx, 'gaul_fight', lt * 12 + i, 1660 - i * 115 + (n === 46 ? lt * 180 : -lt * 25), 760 + (i % 2) * 80, 1.3, n === 46);
            }
          }
          drawStamp(ctx, meta.title.toUpperCase(), W / 2, 170, popEase(clamp(lt / 0.3, 0, 1)), '#b91c1c', '#fef08a');
          return;
        }

        // Pack 3 (#49-#58): Economy, Trade & Inflation
        if (n >= 49 && n <= 58) {
          drawSkyGround(ctx, n === 53 ? '#1c1917' : '#0284c7', n === 53 ? '#44403c' : '#fde68a', n === 52 ? '#ca8a04' : '#b48a5a', 680);
          if (n === 53) {
            for (let i = 0; i < 5; i++) stamp(ctx, 'miner_swing', lt * 12 + i, 320 + i * 310, 810, 1.55, i % 2 === 1);
          } else {
            drawChar(ctx, { x: 560, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: n === 58 ? 'terrified' : 'money', phase: lt * 1.8, pose: 'hop' });
            drawChar(ctx, { x: 1320, y: 840, scale: 2.3, dir: -1, role: 'citizen', tunicCol: '#d97706', face: n === 55 ? 'panic' : 'proud', phase: lt * 1.5 });
          }
          // Floating +GOLD coins
          for (let i = 0; i < 12; i++) {
            const cy = 620 - ((lt * 160 + i * 55) % 360);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(380 + i * 110, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          drawStamp(ctx, n === 58 ? '1 BREAD = 999,999 GOLD!' : `${meta.title.toUpperCase()} · +GOLD`, W / 2, 175, popEase(clamp(lt / 0.3, 0, 1)), '#b45309', '#fef08a');
          return;
        }

        // Pack 4 (#59-#68): Palace Intrigue & Royal Court
        if (n >= 59 && n <= 68) {
          drawSkyGround(ctx, '#3b0764', '#7e22ce', '#a8a29e', 720);
          [220, 1700].forEach(cx => { ctx.fillStyle = '#e7e5e4'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(cx - 50, 0, 100, 720); ctx.strokeRect(cx - 50, 0, 100, 720); });
          drawChar(ctx, { x: 640, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: n === 59 ? 'sick' : n === 62 ? 'proud' : 'angry', phase: lt * 1.6, pose: n === 62 ? 'cheer' : 'idle' });
          drawChar(ctx, { x: 1280, y: 840, scale: 2.3, dir: -1, role: 'senator', face: n === 66 ? 'terrified' : 'smug', sweat: n === 66, phase: lt * 1.6 });
          if (n === 59) {
            ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(960, 560 - Math.sin(lt * 4) * 35, 42, 0, Math.PI * 2); ctx.fill();
          } else if (n === 67) {
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
            [600, 640, 680].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, 540); ctx.stroke(); });
          }
          drawStamp(ctx, meta.title.toUpperCase(), W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#7e22ce', '#fef08a');
          return;
        }

        // Pack 5 (#69-#78): Diplomacy & Advanced Maps
        if (n >= 69 && n <= 78) {
          if (n >= 70 && n <= 73) {
            drawBaseMap(ctx, lt, { showTags: false });
            if (n === 72) {
              for (let i = 0; i < 4; i++) {
                const r = ((lt * 240 + i * 110) % 440) + 30;
                ctx.strokeStyle = `rgba(220,38,38,${(1 - r / 470).toFixed(2)})`; ctx.lineWidth = 10;
                ctx.beginPath(); ctx.arc(885, 495, r, 0, Math.PI * 2); ctx.stroke();
              }
            }
          } else {
            drawSkyGround(ctx, '#1e3a5f', '#475569', '#92400e', 720);
            drawChar(ctx, { x: 520, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'sus', phase: lt });
            drawChar(ctx, { x: 1400, y: 840, scale: 2.35, dir: -1, role: n === 75 ? 'senator' : 'egypt', weapon: 'scroll', face: n === 75 ? 'terrified' : 'smug', phase: lt });
          }
          drawStamp(ctx, meta.title.toUpperCase(), W / 2, 155, popEase(clamp(lt / 0.3, 0, 1)), '#1d4ed8', '#fef08a');
          return;
        }

        // Pack 6 (#79-#88): Religion, Science & Culture
        if (n >= 79 && n <= 88) {
          drawSkyGround(ctx, n === 86 ? '#090d1a' : '#7c2d12', n === 86 ? '#450a0a' : '#f59e0b', '#d6ccc2', 700);
          if (n === 86) {
            const cx = lerp(1800, 420, clamp(lt / 3.5, 0, 1)), cy = lerp(90, 420, clamp(lt / 3.5, 0, 1));
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(cx + 180, cy - 110); ctx.lineTo(cx, cy); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
          }
          drawChar(ctx, { x: 640, y: 845, scale: 2.3, dir: 1, role: 'king', cape: true, face: n === 81 ? 'ko' : 'proud', phase: lt * 1.5 });
          drawChar(ctx, { x: 1280, y: 845, scale: 2.3, dir: -1, role: 'senator', face: n === 82 ? 'rage' : 'delight', phase: lt * 1.5, pose: n === 82 ? 'cheer' : 'idle' });
          drawStamp(ctx, n === 81 ? 'KA-BOOM!!' : meta.title.toUpperCase(), W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#b45309', '#fef08a');
          return;
        }

        // Pack 7 (#89-#98): Civil Unrest & Crises
        if (n >= 89 && n <= 98) {
          drawSkyGround(ctx, n === 96 ? '#1e293b' : '#2b0d14', n === 96 ? '#bae6fd' : '#b91c1c', n === 96 ? '#e2e8f0' : '#3f3f46', 680);
          for (let i = 0; i < 7; i++) {
            stamp(ctx, 'mob_protest', lt * 12 + i, 220 + i * 235 + Math.sin(lt * 6 + i) * 18, 830, 1.4, i > 3);
          }
          if (n === 96) {
            ctx.fillStyle = '#fff';
            for (let s = 0; s < 55; s++) { ctx.beginPath(); ctx.arc((hash01(s * 7) * W + lt * 180) % W, (hash01(s * 11) * H + lt * 260) % H, 6, 0, Math.PI * 2); ctx.fill(); }
          }
          drawStamp(ctx, n === 96 ? 'FREEZING -32°C!' : meta.title.toUpperCase(), W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#dc2626', '#fef08a');
          return;
        }

        // Pack 8 (#99-#108): Exploration & World Civilizations
        if (n >= 99 && n <= 108) {
          drawSkyGround(ctx, n === 101 ? '#c2410c' : '#0284c7', n === 101 ? '#fde68a' : '#7dd3fc', n === 101 ? '#eab308' : n === 99 ? '#1d4ed8' : '#4d7c0f', 660);
          if (n === 103) {
            for (let i = 0; i < 6; i++) stamp(ctx, 'steppe_rider', lt * 12 + i, ((i * 320 + lt * 340) % (W + 300)) - 150, 810, 1.45, false);
          } else if (n === 104) {
            for (let i = 0; i < 6; i++) stamp(ctx, 'viking_raid', lt * 12 + i, 260 + i * 250 + lt * 55, 825, 1.45, false);
          } else {
            drawChar(ctx, { x: 640, y: 840, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'proud', phase: lt * 1.5, pose: 'wave' });
            drawChar(ctx, { x: 1280, y: 840, scale: 2.3, dir: -1, role: 'nomad', face: 'sus', phase: lt });
          }
          drawStamp(ctx, meta.title.toUpperCase(), W / 2, 165, popEase(clamp(lt / 0.3, 0, 1)), '#0369a1', '#fef08a');
          return;
        }

        // Pack 9 (#109-#116): OverSimplified Infographics
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
        if (n === 109) {
          // VS Comparison Card
          ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, W / 2, H);
          ctx.fillStyle = '#581c87'; ctx.fillRect(W / 2, 0, W / 2, H);
          drawChar(ctx, { x: 460, y: 840, scale: 2.6, dir: 1, role: 'roman', weapon: 'sword', shield: true, face: 'rage', phase: lt });
          drawChar(ctx, { x: 1460, y: 840, scale: 2.6, dir: -1, role: 'rebel', weapon: 'axe', shield: true, face: 'rage', phase: lt });
          drawStamp(ctx, 'VS', W / 2, H / 2 - 40, popEase(clamp(lt / 0.3, 0, 1)) * 1.4, '#facc15', '#dc2626', -0.08);
        } else if (n === 110) {
          // Tier List Ranking
          [['S', '#ef4444'], ['A', '#f97316'], ['B', '#eab308'], ['C', '#22c55e'], ['F', '#64748b']].forEach(([t, col], i) => {
            const ry = 95 + i * 160;
            ctx.fillStyle = col; rRect(ctx, 180, ry, 145, 138, 14); ctx.fill();
            ctx.fillStyle = '#1e293b'; rRect(ctx, 340, ry, 1380, 138, 14); ctx.fill();
            ctx.fillStyle = INK; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(t, 252, ry + 92);
          });
          stamp(ctx, 'trophy_cheer', lt * 12, 480, 225, 0.95, false);
          drawHead(ctx, { x: 480, y: 805, R: 46, role: 'senator', face: 'ko' });
        } else if (n === 111) {
          // Pie Chart Budget
          ctx.save(); ctx.translate(W / 2, 500);
          const slices = [[0, 1.9, '#22c55e'], [1.9, 3.3, '#3b82f6'], [3.3, Math.PI * 2, '#dc2626']];
          slices.forEach(([a0, a1, col], i) => {
            ctx.save(); if (i === 2) ctx.translate(32, -22);
            ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 310, a0, a1); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          });
          ctx.restore();
          drawStamp(ctx, '48% CASSIUS "ADMIN FEES"!', W / 2, 145, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a');
        } else {
          // Timeline / Scale / Domino / Iceberg / Checklist
          ctx.fillStyle = '#fef6e4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rRect(ctx, 220, 90, 1480, 790, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e3a8a'; ctx.font = `900 50px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(`#${n} · ${meta.title.toUpperCase()}`, W / 2, 185);
          for (let i = 0; i < 4; i++) {
            const p = popEase(clamp((lt - i * 0.35) / 0.3, 0, 1));
            ctx.save(); ctx.translate(390 + i * 380, 520); ctx.scale(p, p);
            ctx.fillStyle = i === 3 ? '#dc2626' : '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            rRect(ctx, -130, -145, 260, 290, 16); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.font = `900 42px ${FONT}`; ctx.fillText(i === 3 ? 'FAIL!' : `STEP ${i + 1}`, 0, 12);
            ctx.restore();
          }
        }
      }

// ---- app hook ----
export const META = SCENES_META;
// scene `id` at progress u (0..1) of the beat; title: text the template scenes print (default: the id in English caps);
// texts: {"TEXT SHOWN": "NEW TEXT"} swaps any text the scene writes (drawing code untouched)
export function renderHub(ctx, id, u, { title, texts } = {}) {
  const sc = SCENES_META.find(s => s.id === id); if (!sc) return;
  const meta = { ...sc, title: title || sc.id.replace(/_/g, ' ').toUpperCase() };
  const map = texts && Object.keys(texts).length ? texts : null, sw = s => (map && Object.prototype.hasOwnProperty.call(map, s) ? String(map[s]) : s);
  const f = ctx.fillText, st = ctx.strokeText, mt = ctx.measureText;
  if (map) { globalThis.EMPIRE_SWAP_INSTALL(ctx, sw, f, st, mt); } globalThis.EMPIRE_TEXT_SWAP = map ? sw : null;
  try { const lt = Math.min(0.999, Math.max(0, u)) * (sc.dur || 4), fn = RENDERERS[sc.num]; if (fn) fn(ctx, lt); else renderThemedPackScene(ctx, meta, lt); }
  finally { globalThis.EMPIRE_TEXT_SWAP = null; if (map) { delete ctx.fillText; delete ctx.strokeText; delete ctx.measureText; } }
}
