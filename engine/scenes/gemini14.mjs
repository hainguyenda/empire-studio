// 14 scenes from the Gemini page "Empire Studio — All 14 Scenes V2" (drawing code unchanged).
'use strict';
      const W = 1920;
      const H = 1080;
      const INK = '#2a1a1f';
      const INK_DARK = '#1f1417';
      const FONT_UI = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

      function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
      function lerp(a, b, u) { return a + (b - a) * u; }
      function smoothstep(a, b, x) {
        const u = clamp((x - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      }
      function easeOutBack(u) {
        const c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      }
      function hash01(seed) {
        const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
        return s - Math.floor(s);
      }
      // Safe rounded-rectangle path (never uses ctx.roundRect)
      function rrect(ctx, x, y, w, h, r) {
        const rr = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.arcTo(x + w, y, x + w, y + h, rr);
        ctx.arcTo(x + w, y + h, x, y + h, rr);
        ctx.arcTo(x, y + h, x, y, rr);
        ctx.arcTo(x, y, x + w, y, rr);
        ctx.closePath();
      }
      function fmtTime(sec) {
        const s = Math.max(0, sec);
        const m = Math.floor(s / 60);
        const r = s - m * 60;
        return `${String(m).padStart(2, '0')}:${r < 10 ? '0' : ''}${r.toFixed(1)}`;
      }

      // =========================================================================
      // 2. SHARED 2D CARTOON PUPPET & MEME FACE ENGINE
      // =========================================================================
      function drawMemeFace(ctx, face, cx, cy, R, dir = 1) {
        ctx.save();
        ctx.translate(cx + dir * R * 0.12, cy);
        ctx.strokeStyle = INK;
        ctx.fillStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.27;

        if (face === 'angry' || face === 'rage') {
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
          ctx.lineWidth = Math.max(2.5, R * 0.08);
          rrect(ctx, -R * 0.33, my - R * 0.08, R * 0.66, face === 'rage' ? R * 0.34 : R * 0.22, R * 0.1);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-R * 0.26, my - R * 0.06, R * 0.52, R * 0.09);
        } else if (face === 'terrified' || face === 'scream') {
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.6, R * 0.08);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.17, R * 0.22, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.17, R * 0.22, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.ellipse(0, my + R * 0.12, R * 0.22, R * 0.24, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (face === 'troll') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.18, ey - R * 0.16); ctx.quadraticCurveTo(exL, ey - R * 0.28, exL + R * 0.16, ey - R * 0.14);
          ctx.moveTo(exR - R * 0.16, ey - R * 0.14); ctx.quadraticCurveTo(exR, ey - R * 0.28, exR + R * 0.18, ey - R * 0.16);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2);
          ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-R * 0.42, my - R * 0.06);
          ctx.quadraticCurveTo(0, my + R * 0.1, R * 0.42, my - R * 0.1);
          ctx.quadraticCurveTo(R * 0.32, my + R * 0.34, 0, my + R * 0.32);
          ctx.quadraticCurveTo(-R * 0.32, my + R * 0.34, -R * 0.42, my - R * 0.06);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (face === 'deadInside' || face === 'tired') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.14, ey); ctx.lineTo(exL + R * 0.14, ey);
          ctx.moveTo(exR - R * 0.14, ey); ctx.lineTo(exR + R * 0.14, ey);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.06, R * 0.065, 0, Math.PI);
          ctx.arc(exR, ey + R * 0.06, R * 0.065, 0, Math.PI);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08);
          ctx.stroke();
        } else if (face === 'proud' || face === 'delight') {
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
          ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
          ctx.beginPath();
          ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.4, R * 0.08);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(ex - R * 0.12, ey - R * 0.12); ctx.lineTo(ex + R * 0.12, ey + R * 0.12);
            ctx.moveTo(ex + R * 0.12, ey - R * 0.12); ctx.lineTo(ex - R * 0.12, ey + R * 0.12);
            ctx.stroke();
          });
          ctx.beginPath();
          ctx.moveTo(-R * 0.2, my + R * 0.06); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.2, my + R * 0.06);
          ctx.stroke();
        } else if (face === 'money') {
          // $ eyes + huge toothy grin
          ctx.lineWidth = Math.max(2.6, R * 0.07);
          [exL, exR].forEach(ex => {
            ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(ex, ey, R * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = `900 ${R * 0.32}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', ex, ey + R * 0.02);
          });
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.6, R * 0.08);
          ctx.beginPath(); ctx.moveTo(-R * 0.44, my - R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.02, R * 0.44, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.36, my + R * 0.36, 0, my + R * 0.36); ctx.quadraticCurveTo(-R * 0.36, my + R * 0.36, -R * 0.44, my - R * 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.lineWidth = Math.max(1.5, R * 0.04); ctx.beginPath();
          for (let i = -3; i <= 3; i++) { ctx.moveTo(i * R * 0.11, my - R * 0.05); ctx.lineTo(i * R * 0.1, my + R * 0.32); }
          ctx.moveTo(-R * 0.4, my + R * 0.12); ctx.quadraticCurveTo(0, my + R * 0.18, R * 0.4, my + R * 0.12); ctx.stroke();
        } else if (face === 'starstruck') {
          ctx.lineWidth = Math.max(2.4, R * 0.06); ctx.fillStyle = '#facc15';
          [exL, exR].forEach(ex => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.09 : R * 0.22; ctx.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); });
          ctx.fillStyle = '#7f1d1d'; ctx.lineWidth = Math.max(2.6, R * 0.08);
          ctx.beginPath(); ctx.arc(0, my - R * 0.06, R * 0.3, 0.02 * Math.PI, 0.98 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f87171'; ctx.beginPath(); ctx.ellipse(0, my + R * 0.16, R * 0.14, R * 0.07, 0, 0, Math.PI * 2); ctx.fill();
        } else if (face === 'crying') {
          ctx.lineWidth = Math.max(3, R * 0.1);
          ctx.beginPath(); ctx.arc(exL, ey - R * 0.02, R * 0.13, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(exR, ey - R * 0.02, R * 0.13, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
          ctx.fillStyle = '#60a5fa'; ctx.lineWidth = Math.max(2, R * 0.05);
          [exL, exR].forEach(ex => { ctx.beginPath(); ctx.moveTo(ex - R * 0.08, ey + R * 0.12); ctx.lineTo(ex - R * 0.12, ey + R * 0.75); ctx.lineTo(ex + R * 0.06, ey + R * 0.75); ctx.lineTo(ex + R * 0.06, ey + R * 0.12); ctx.closePath(); ctx.fill(); });
          ctx.fillStyle = '#7f1d1d'; ctx.lineWidth = Math.max(2.6, R * 0.08);
          ctx.beginPath(); ctx.moveTo(-R * 0.26, my + R * 0.2); ctx.quadraticCurveTo(-R * 0.13, my - R * 0.06, 0, my + R * 0.04); ctx.quadraticCurveTo(R * 0.13, my - R * 0.06, R * 0.26, my + R * 0.2); ctx.quadraticCurveTo(0, my + R * 0.12, -R * 0.26, my + R * 0.2); ctx.fill(); ctx.stroke();
        } else if (face === 'smug') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, R * 0.13, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + R * 0.05, ey + R * 0.05, R * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(ex - R * 0.16, ey); ctx.lineTo(ex + R * 0.16, ey); ctx.stroke(); });
          ctx.beginPath(); ctx.moveTo(exR + R * 0.2, ey - R * 0.28); ctx.quadraticCurveTo(exR, ey - R * 0.36, exR - R * 0.18, ey - R * 0.22); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.1); ctx.quadraticCurveTo(R * 0.1, my + R * 0.16, R * 0.3, my - R * 0.06); ctx.stroke();
        } else if (face === 'nervous') {
          ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2.4, R * 0.07);
          [exL, exR].forEach(ex => { ctx.beginPath(); ctx.arc(ex, ey, R * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL - R * 0.06, ey, R * 0.05, 0, Math.PI * 2); ctx.arc(exR - R * 0.06, ey, R * 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = Math.max(2.4, R * 0.08); ctx.beginPath(); ctx.moveTo(-R * 0.3, my + R * 0.08);
          for (let i = 1; i <= 6; i++) ctx.lineTo(-R * 0.3 + i * R * 0.1, my + R * 0.08 + (i % 2 ? -R * 0.07 : 0)); ctx.stroke();
          ctx.fillStyle = '#7dd3fc'; ctx.lineWidth = Math.max(1.8, R * 0.05);
          ctx.beginPath(); ctx.moveTo(R * 0.62, -R * 0.5); ctx.quadraticCurveTo(R * 0.78, -R * 0.2, R * 0.62, -R * 0.12); ctx.quadraticCurveTo(R * 0.46, -R * 0.2, R * 0.62, -R * 0.5); ctx.fill(); ctx.stroke();
        } else if (face === 'dizzy') {
          ctx.lineWidth = Math.max(2.2, R * 0.06);
          [exL, exR].forEach(ex => { ctx.beginPath(); for (let a = 0; a < Math.PI * 4; a += 0.25) ctx.lineTo(ex + Math.cos(a) * a * R * 0.016, ey + Math.sin(a) * a * R * 0.016); ctx.stroke(); });
          ctx.fillStyle = '#7f1d1d'; ctx.lineWidth = Math.max(2.6, R * 0.08); ctx.beginPath(); ctx.ellipse(R * 0.04, my + R * 0.1, R * 0.12, R * 0.16, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (face === 'cool') {
          ctx.fillStyle = '#111827'; ctx.lineWidth = Math.max(2.4, R * 0.07);
          rrect(ctx, exL - R * 0.22, ey - R * 0.14, R * 0.42, R * 0.26, R * 0.08); ctx.fill(); ctx.stroke();
          rrect(ctx, exR - R * 0.2, ey - R * 0.14, R * 0.42, R * 0.26, R * 0.08); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(exL + R * 0.2, ey - R * 0.06); ctx.lineTo(exR - R * 0.2, ey - R * 0.06); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(exL - R * 0.12, ey - R * 0.06); ctx.lineTo(exL, ey - R * 0.06); ctx.moveTo(exR - R * 0.1, ey - R * 0.06); ctx.lineTo(exR + R * 0.02, ey - R * 0.06); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.6, R * 0.09); ctx.beginPath(); ctx.moveTo(-R * 0.2, my + R * 0.1); ctx.quadraticCurveTo(R * 0.08, my + R * 0.18, R * 0.28, my); ctx.stroke();
        } else {
          // neutral / sus
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.09, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.09, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          ctx.beginPath();
          ctx.moveTo(-R * 0.18, my + R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.2, my + R * 0.02);
          ctx.stroke();
        }
        ctx.restore();
      }


      // round office glasses (cast accessory "glasses"), over the eyes
      function drawGlasses(ctx, R, dir) {
        ctx.save(); ctx.translate(dir * R * 0.06, R * 0.02); ctx.strokeStyle = '#2a1a1f'; ctx.lineWidth = Math.max(2.6, R * 0.09); ctx.fillStyle = 'rgba(186,230,253,0.35)';
        for (const sx of [-0.36, 0.36]) { ctx.beginPath(); ctx.arc(sx * R, -R * 0.06, R * 0.27, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-R * 0.09, -R * 0.08); ctx.lineTo(R * 0.09, -R * 0.08); ctx.stroke(); ctx.restore();
      }
      function drawPuppet(ctx, opts) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'roman', // 'king' | 'office' | 'senator' | 'roman' | 'gaul' | 'envoy' | 'citizen'
          weapon = 'none', // 'spear' | 'sword' | 'axe' | 'scroll' | 'none'
          shield = false,
          cape = false,
          face = 'angry',
          phase = 0,
          mode = 'idle', // 'idle' | 'march' | 'slash' | 'cheer' | 'tumble' | 'sit'
          tintColor = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        if (mode === 'tumble') {
          ctx.translate(0, -68);
          ctx.rotate(phase * Math.PI * 2 * (dir > 0 ? 1 : -1));
          ctx.translate(0, 68);
        }

        const torsoW = role === 'gaul' ? 28 : 24;
        const torsoH = 46;
        const legLen = mode === 'sit' ? 24 : 36;
        const headR = 27;
        const cyc = phase * Math.PI * 2;

        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.25;
        if (mode === 'march') {
          bob = Math.abs(Math.sin(cyc)) * -5.5;
          lean = 0.07 * dir;
          legA = Math.sin(cyc) * 0.55;
          legB = -Math.sin(cyc) * 0.55;
          armAng = -0.2 + Math.sin(cyc) * 0.16;
        } else if (mode === 'slash') {
          bob = Math.sin(cyc * 2) * -4;
          lean = (0.1 + Math.sin(cyc) * 0.14) * dir;
          legA = 0.45; legB = -0.4;
          armAng = -1.3 + (Math.sin(cyc) + 1) * 1.1;
        } else if (mode === 'cheer') {
          bob = Math.abs(Math.sin(cyc)) * -14;
          legA = Math.sin(cyc) * 0.2; legB = -Math.sin(cyc) * 0.2;
          armAng = -2.3 + Math.sin(cyc * 2) * 0.22;
        } else if (mode === 'idle') {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const shoulderY = hipY - torsoH * 0.74;
        const headY = hipY - torsoH - headR * 0.72;
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, 0, headY, headR);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Ground shadow
        if (mode !== 'tumble') {
          ctx.fillStyle = 'rgba(15, 10, 14, 0.26)';
          ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Cape
        if (cape) {
          const w1 = Math.sin(cyc) * 9;
          ctx.fillStyle = role === 'gaul' ? (opts.viking ? '#78350f' : '#4c1d95') : role === 'king' ? '#7f1d1d' : '#991b1b';
          ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.moveTo(-dir * torsoW * 0.35, shoulderY);
          ctx.quadraticCurveTo(-dir * (torsoW * 1.5 + 16), shoulderY + 22, -dir * (torsoW * 1.8 + 24), hipY + 26 + w1);
          ctx.lineTo(-dir * (torsoW * 0.7 + 8), hipY + 30);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }

        // Legs
        const drawLeg = (ang, ox) => {
          const hx = ox, hy = hipY + 2;
          const fx = hx + Math.sin(ang) * legLen;
          const fy = Math.min(0, hy + Math.cos(ang) * legLen);
          ctx.strokeStyle = INK; ctx.lineWidth = 7.2;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.sin(ang) * legLen * 0.55 + dir * 3, hy + Math.cos(ang) * legLen * 0.55);
          ctx.lineTo(fx, fy);
          ctx.lineTo(fx + dir * 11, fy);
          ctx.stroke();
        };
        drawLeg(legB, -dir * 6);
        drawLeg(legA, dir * 6);

        // Torso
        ctx.save();
        ctx.translate(0, hipY);
        ctx.rotate(lean);

        let bodyCol = '#b91c1c';
        if (role === 'king') bodyCol = '#dc2626';
        else if (role === 'office') bodyCol = '#e2e8f0';
        else if (role === 'senator') bodyCol = '#f5ebe0';
        else if (role === 'gaul') bodyCol = opts.viking ? '#92400e' : '#5e3ea6';
        else if (role === 'envoy') bodyCol = '#d97706';
        else if (role === 'citizen') bodyCol = tintColor || '#d97706';
        else if (role === 'marshal' || role === 'french' || role === 'davout') bodyCol = '#dc2626';
        else if (role === 'russian' || role === 'tsar_envoy') bodyCol = '#166534';

        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-torsoW * 0.84, -torsoH * 0.14);
        ctx.bezierCurveTo(-torsoW * 1.05, -torsoH * 0.55, -torsoW * 0.88, -torsoH, 0, -torsoH);
        ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.05, -torsoH * 0.55, torsoW * 0.84, -torsoH * 0.14);
        ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
        ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.84, -torsoH * 0.14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Outfit details
        if (role === 'roman') {
          ctx.fillStyle = '#aeb4c2';
          rrect(ctx, -torsoW * 0.76, -torsoH * 0.88, torsoW * 1.52, torsoH * 0.56, 8);
          ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#f0c249';
          ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
          ctx.strokeRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
        } else if (role === 'office') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(0, -torsoH * 0.92); ctx.lineTo(5, -torsoH * 0.38); ctx.lineTo(0, -torsoH * 0.25); ctx.lineTo(-5, -torsoH * 0.38);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'king' || role === 'senator') {
          ctx.strokeStyle = role === 'king' ? '#facc15' : '#991b1b';
          ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.22); ctx.stroke();
        } else if (role === 'gaul') {
          ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.86); ctx.lineTo(torsoW * 0.6, -torsoH * 0.24); ctx.stroke();
        } else if (role === 'french' || role === 'russian') {   // white crossbelts
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(torsoW * 0.6, -torsoH * 0.16);
          ctx.moveTo(torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(-torsoW * 0.6, -torsoH * 0.16); ctx.stroke();
        } else if (role === 'marshal' || role === 'tsar_envoy' || role === 'davout') {
          if (role === 'davout') { /* plain red coat */ } else if (role === 'marshal') { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5; for (const k of [-0.8, -0.66, -0.52, -0.38]) { ctx.beginPath(); ctx.moveTo(-torsoW * 0.55, torsoH * k); ctx.lineTo(torsoW * 0.55, torsoH * k); ctx.stroke(); } }
          else { ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.22); ctx.stroke(); }
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * torsoW * 0.72, -torsoH * 0.9, 11, 6, s2 * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        }

        // Head
        ctx.save();
        ctx.translate(0, headY - hipY);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
        ctx.beginPath(); ctx.ellipse(0, 0, headR * 1.04, headR * 0.97, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawMemeFace(ctx, face, 0, 2, headR, dir);
        if (opts.glasses) drawGlasses(ctx, headR, dir);

        // Headgear
        if (role === 'king') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, headR, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15'; ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(-headR * 0.8, -headR * 0.62); ctx.lineTo(-headR * 0.92, -headR * 1.4);
          ctx.lineTo(-headR * 0.34, -headR * 1.0); ctx.lineTo(0, -headR * 1.54);
          ctx.lineTo(headR * 0.34, -headR * 1.0); ctx.lineTo(headR * 0.92, -headR * 1.4);
          ctx.lineTo(headR * 0.8, -headR * 0.62); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        } else if (role === 'roman') {
          ctx.fillStyle = '#dc2626'; ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(-dir * headR * 0.85, -headR * 0.62);
          ctx.quadraticCurveTo(0, -headR * 1.85, dir * headR * 0.9, -headR * 0.92);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -headR * 0.22, headR * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'gaul') {
          ctx.fillStyle = '#e5e7eb'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-headR * 0.72, -headR * 0.66); ctx.quadraticCurveTo(-headR * 1.32, -headR * 1.2, -headR * 0.9, -headR * 1.5);
          ctx.quadraticCurveTo(-headR * 0.8, -headR * 1.05, -headR * 0.45, -headR * 0.8); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(headR * 0.72, -headR * 0.66); ctx.quadraticCurveTo(headR * 1.32, -headR * 1.2, headR * 0.9, -headR * 1.5);
          ctx.quadraticCurveTo(headR * 0.8, -headR * 1.05, headR * 0.45, -headR * 0.8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -headR * 0.24, headR * 1.04, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'french') {   // shako
          ctx.lineWidth = 3.2; ctx.fillStyle = '#1f1720';
          ctx.beginPath(); ctx.moveTo(-headR * 0.8, -headR * 0.52); ctx.lineTo(-headR * 0.92, -headR * 1.66); ctx.lineTo(headR * 0.92, -headR * 1.66); ctx.lineTo(headR * 0.8, -headR * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-headR * 0.9, -headR * 1.62, headR * 1.8, headR * 0.14);
          ctx.beginPath(); ctx.moveTo(0, -headR * 1.34); ctx.lineTo(headR * 0.26, -headR * 1.05); ctx.lineTo(0, -headR * 0.76); ctx.lineTo(-headR * 0.26, -headR * 1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(dir * headR * 0.3, -headR * 0.52, headR * 0.78, headR * 0.15, dir * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, -headR * 1.92, headR * 0.2, headR * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'russian') {   // tall fur hat
          ctx.lineWidth = 3.2; ctx.fillStyle = '#2b1d16';
          ctx.beginPath(); ctx.moveTo(-headR * 0.92, -headR * 0.5); ctx.lineTo(-headR * 0.98, -headR * 1.5);
          for (let i = 0; i < 6; i++) { const x0 = -headR * 0.98 + i * headR * 0.392; ctx.quadraticCurveTo(x0 + headR * 0.196, -headR * 1.78, x0 + headR * 0.392, -headR * 1.5); }
          ctx.lineTo(headR * 0.92, -headR * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -headR * 1.0, headR * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'marshal' || role === 'tsar_envoy' || role === 'davout') {   // bicorne: Murat's with a big multicolour plume, the Tsar's envoy's with a white one
          ctx.lineWidth = 3.2;
          const plume = role === 'davout' ? [] : role === 'marshal' ? ['#f8fafc', '#dc2626', '#facc15', '#38bdf8', '#f8fafc'] : ['#f8fafc', '#f8fafc', '#e2e8f0'];
          plume.forEach((c, i) => { ctx.fillStyle = c; ctx.save(); ctx.translate(-headR * 0.3 + i * headR * (role === 'marshal' ? 0.16 : 0.24), -headR * 1.35); ctx.rotate(-0.7 + i * (role === 'marshal' ? 0.34 : 0.5));
            ctx.beginPath(); ctx.ellipse(0, -headR * 0.42, headR * 0.17, headR * (role === 'marshal' ? 0.56 : 0.4), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); });
          ctx.fillStyle = '#111014';
          ctx.beginPath(); ctx.moveTo(-headR * 1.5, -headR * 0.56); ctx.quadraticCurveTo(-headR * 0.7, -headR * 1.85, 0, -headR * 1.55); ctx.quadraticCurveTo(headR * 0.7, -headR * 1.85, headR * 1.5, -headR * 0.56); ctx.quadraticCurveTo(0, -headR * 0.9, -headR * 1.5, -headR * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-headR * 1.36, -headR * 0.64); ctx.quadraticCurveTo(-headR * 0.7, -headR * 1.72, 0, -headR * 1.45); ctx.quadraticCurveTo(headR * 0.7, -headR * 1.72, headR * 1.36, -headR * 0.64); ctx.stroke();
          ctx.strokeStyle = INK;
        } else if (role === 'envoy') {
          ctx.fillStyle = '#2563eb'; ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(-headR * 1.25, headR * 0.55); ctx.lineTo(-headR * 1.05, -headR * 0.95);
          ctx.quadraticCurveTo(0, -headR * 1.28, headR * 1.05, -headR * 0.95);
          ctx.lineTo(headR * 1.25, headR * 0.55); ctx.lineTo(headR * 0.85, headR * 0.45);
          ctx.lineTo(headR * 0.72, -headR * 0.5); ctx.lineTo(-headR * 0.72, -headR * 0.5);
          ctx.lineTo(-headR * 0.85, headR * 0.45); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();

        // Front Arm + Weapon
        const shY = -torsoH * 0.72;
        const handX = dir * 22 + Math.cos(armAng) * 14 * dir;
        const handY = shY + 14 + Math.sin(armAng) * 18;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, shY); ctx.lineTo(handX, handY); ctx.stroke();

        if (weapon === 'spear') {
          ctx.save(); ctx.translate(handX, handY); ctx.rotate(mode === 'march' ? -0.48 * dir : 0.05 * dir);
          ctx.strokeStyle = '#a8683a'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(-dir * 32, 0); ctx.lineTo(dir * 50, 0); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(dir * 45, -6); ctx.lineTo(dir * 66, 0); ctx.lineTo(dir * 45, 6); ctx.closePath();
          ctx.fill(); ctx.stroke(); ctx.restore();
        } else if (weapon === 'sword' || weapon === 'axe') {
          ctx.save(); ctx.translate(handX, handY); ctx.rotate(mode === 'slash' ? (armAng + 0.5) * dir : -0.6 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rrect(ctx, 0, -4.5, dir * 46, 9, 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'saber') {   // curved cavalry sabre
          ctx.save(); ctx.translate(handX, handY); ctx.rotate(mode === 'slash' ? (armAng + 0.2) * dir : -0.9 * dir);
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(dir * 34, -10, dir * 64, -24); ctx.quadraticCurveTo(dir * 40, 2, 0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; rrect(ctx, dir > 0 ? -5 : -3, -9, 8, 18, 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'musket') {   // musket with fixed bayonet, shouldered when idle
          ctx.save(); ctx.translate(handX, handY); ctx.rotate(mode === 'slash' ? 0.1 * dir : -1.15 * dir);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(-dir * 34, -5); ctx.lineTo(dir * 60, -3); ctx.lineTo(dir * 60, 3); ctx.lineTo(-dir * 14, 4); ctx.lineTo(-dir * 36, 12); ctx.lineTo(-dir * 42, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-dir * 6, -6); ctx.lineTo(dir * 86, -6); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dir * 82, -9); ctx.lineTo(dir * 118, -6); ctx.lineTo(dir * 82, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'scroll') {
          ctx.save(); ctx.translate(handX, handY);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rrect(ctx, -10, -14, 20, 28, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        // Shield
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
      // 3. SPRITE PRE-BAKING ENGINE (4 SHEETS × 8 FRAMES = 32 FRAMES)
      // =========================================================================
      const SPRITES = {};
      const SP_FRAMES = 8, SP_FW = 190, SP_FH = 190;

      function bakeSheet(key, title, drawFn) {
        const c = document.createElement('canvas');
        c.width = SP_FW * SP_FRAMES;
        c.height = SP_FH;
        const g = c.getContext('2d');
        for (let i = 0; i < SP_FRAMES; i++) {
          g.save();
          g.translate(i * SP_FW + SP_FW * 0.5, SP_FH - 24);
          drawFn(g, i / SP_FRAMES);
          g.restore();
        }
        SPRITES[key] = { key, title, canvas: c, fw: SP_FW, fh: SP_FH, frames: SP_FRAMES };
      }

      function prebakeAll() {
        bakeSheet('roman_march', '1. Roman Legionary March (8 frames)', (g, p) =>
          drawPuppet(g, { role: 'roman', weapon: 'spear', shield: true, face: 'angry', dir: 1, phase: p, mode: 'march' })
        );
        bakeSheet('roman_fight', '2. Roman Legionary Melee Slash (8 frames)', (g, p) =>
          drawPuppet(g, { role: 'roman', weapon: 'sword', shield: true, face: 'rage', dir: 1, phase: p, mode: 'slash' })
        );
        bakeSheet('gaul_fight', '3. Gaul Rebel Warrior Swing (8 frames)', (g, p) =>
          drawPuppet(g, { role: 'gaul', weapon: 'axe', shield: true, face: 'rage', dir: -1, phase: p, mode: 'slash' })
        );
        bakeSheet('citizen_cheer', '4. Roman Citizen Cheer (8 frames)', (g, p) =>
          drawPuppet(g, { role: 'citizen', tintColor: '#d97706', weapon: 'none', shield: false, face: 'delight', dir: 1, phase: p, mode: 'cheer' })
        );
      }

      function stamp(ctx, key, frameFloat, x, y, scale = 1, flipX = false) {
        const s = SPRITES[key];
        if (!s) return;
        const idx = ((Math.floor(frameFloat) % s.frames) + s.frames) % s.frames;
        const dw = s.fw * scale, dh = s.fh * scale;
        ctx.save();
        ctx.translate(x, y);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(s.canvas, idx * s.fw, 0, s.fw, s.fh, -dw * 0.5, -dh + 24 * scale, dw, dh);
        ctx.restore();
      }

      function drawStampBanner(ctx, text, cx, cy, pop, bgCol, txtCol, rot = -0.07) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, cx, cy, { font: 44, pad: 72, min: 360, h: 88 }); if (_fx) { cx = _fx.x; cy = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT_UI}`;
        const bw = Math.max(360, ctx.measureText(text).width + 72);
        ctx.fillStyle = bgCol;
        ctx.strokeStyle = INK_DARK;
        ctx.lineWidth = 7;
        rrect(ctx, -bw / 2, -44, bw, 88, 16);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = INK_DARK;
        ctx.strokeText(text, 0, 2);
        ctx.fillStyle = txtCol;
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      function drawCornerPortrait(ctx, role, face, label, t) {
        ctx.save();
        ctx.translate(W - 150, 150);
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = INK_DARK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.clip();
        drawPuppet(ctx, { x: 0, y: 170, scale: 2.0, dir: -1, role, face, phase: (t * 0.5) % 1, mode: 'idle' });
        ctx.restore();
        ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = INK_DARK;
        rrect(ctx, -98, 72, 196, 36, 9); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.font = `800 16px ${FONT_UI}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 90);
        ctx.restore();
      }

      // =========================================================================
      // 4. ALL 14 SCENE RENDERERS (1920x1080)
      // =========================================================================

      // 1. office_isekai
      function renderOfficeIsekai(ctx, p, t) {
        // p.flash_t (scene seconds, 4 s scale): flash starts there (player sets it from the line's "flash" anchor); phase "desk" never flashes
        const ft = p.flash_t ?? 2.4, isFlash = p.flash_t !== undefined ? (p.phase === 'flash' && t >= ft) : (p.phase === 'flash' || (p.phase !== 'desk' && t > 2.4));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, W, H);
        // Night window
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rrect(ctx, 1180, 90, 620, 420, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(1660, 190, 46, 0, Math.PI * 2); ctx.fill();
        // Desk
        ctx.fillStyle = '#5c4033'; ctx.fillRect(0, 670, W, 410);
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 670); ctx.lineTo(W, 670); ctx.stroke();
        // Monitor
        ctx.fillStyle = '#334155'; rrect(ctx, 210, 210, 580, 380, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; rrect(ctx, 236, 236, 528, 328, 8); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.font = `900 44px ${FONT_UI}`; ctx.textAlign = 'center';
        { const kt = p.kpi_text || 'Q4 BUDGET: -42%', kw = ctx.measureText(kt).width; if (kw <= 490) ctx.fillText(kt, 500, 365); else globalThis.EMPIRE_FIT_TEXT(ctx, kt, 500, 350, 528, 130, { size: 44, color: '#ef4444', family: FONT_UI, pad: 18 }); }   // (Claude) fit the screen
        ctx.fillStyle = '#94a3b8'; ctx.font = `700 22px ${FONT_UI}`;
        ctx.fillText('10:00 PM · FRIDAY NIGHT', 500, 430);
        // Tired worker
        drawPuppet(ctx, { x: 960, y: 840, scale: 2.3, dir: -1, role: 'office', face: isFlash ? 'terrified' : 'deadInside', phase: (t * 2) % 1, mode: 'idle' });
        // Vortex Flash
        if (isFlash) {
          const fp = clamp((t - ft) / 1.4, 0, 1);
          ctx.save();
          ctx.translate(W / 2, H / 2);
          ctx.rotate(t * 6);
          for (let i = 0; i < 16; i++) {
            ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${(0.45 * fp).toFixed(2)})` : `rgba(255, 255, 255, ${(0.55 * fp).toFixed(2)})`;
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.arc(0, 0, 1300, (i / 16) * Math.PI * 2, ((i + 0.5) / 16) * Math.PI * 2);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          drawStampBanner(ctx, p.year_text || 'YEAR 200 AD!', W / 2, 300, easeOutBack(clamp(fp * 1.4, 0, 1)), '#b91c1c', '#fef08a', -0.05);
        }
      }

      // 2. throne_hall
      // params: light morning|night|torch|sunset · king_face · left / right = who stands there (chancellor, envoy, general,
      // soldier, guard, viking, citizen, rebel, queen, senator, none) · left_face / right_face · left_mode / right_mode
      // (idle|cheer|march|slash|tumble) · enter = 'left' | 'right' (that one walks in) · door = 'left' | 'right' (kicks the door open, BAM!, door_text) · bubble + bubble_from (king|left|right)
      const THRONE_ROLES = {
        chancellor: { role: 'senator', weapon: 'scroll', face: 'troll' }, senator: { role: 'senator', weapon: 'scroll', face: 'angry' },
        envoy: { role: 'envoy', weapon: 'scroll', face: 'troll' }, general: { role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage' },
        soldier: { role: 'roman', weapon: 'spear', shield: true, face: 'terrified' }, guard: { role: 'roman', weapon: 'spear', face: 'scream' },
        viking: { role: 'gaul', viking: true, weapon: 'axe', shield: true, face: 'angry' }, rebel: { role: 'gaul', weapon: 'spear', face: 'rage' },
        citizen: { role: 'citizen', face: 'delight' }, queen: { role: 'citizen', cape: true, face: 'proud', tintColor: '#a21caf' },
        office: { role: 'office', face: 'tired' },
        knight: { role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage' },   // the old helmeted general, kept for any episode
      };
      // the episode's era (player sets globalThis.EMPIRE_ERA): in a Napoleonic episode the cast codes look Napoleonic
      const NAPO_ROLES = {
        general: { role: 'marshal', weapon: 'saber', face: 'rage' }, soldier: { role: 'french', weapon: 'musket', face: 'terrified' },
        guard: { role: 'french', weapon: 'musket', face: 'scream' }, envoy: { role: 'tsar_envoy', weapon: 'scroll', face: 'troll' },
      };
      // any other key of the episode's cast (e.g. "davout"): looked up by its cast role; a second general is a plain marshal (no plume), glasses if accessory "glasses"
      const castFromEpisode = who => { const c = (globalThis.EMPIRE_CAST || {})[who]; if (!c) return null; const napo = globalThis.EMPIRE_ERA === 'napoleonic', g = c.accessory === 'glasses';
        const r = c.role === 'general' ? (napo ? { role: 'davout', weapon: 'saber', face: 'proud' } : THRONE_ROLES.general) : c.role === 'minister' ? THRONE_ROLES.chancellor : c.role === 'soldier' ? (napo ? NAPO_ROLES.soldier : THRONE_ROLES.soldier) : c.role === 'envoy' ? (napo ? NAPO_ROLES.envoy : THRONE_ROLES.envoy) : THRONE_ROLES.citizen;
        return g ? { ...r, glasses: true } : r; };
      const castLook = who => (globalThis.EMPIRE_ERA === 'napoleonic' && NAPO_ROLES[who]) || THRONE_ROLES[who] || castFromEpisode(who) || THRONE_ROLES.senator;
      function throneBubble(ctx, x, y, text, k) {
        if (!text || k <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        ctx.font = `800 34px ${FONT_UI}`; const words = String(text).split(' '), lines = []; let ln = '';
        for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (ctx.measureText(tt).width > 520 && ln) { lines.push(ln); ln = w; } else ln = tt; } lines.push(ln);
        const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 56, bh = lines.length * 42 + 34;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, -bw / 2, -bh, bw, bh, 22); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(0, 30); ctx.lineTo(18, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(-16, -8, 32, 8);
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        lines.forEach((l, i) => ctx.fillText(l, 0, -bh + 17 + 21 + i * 42));
        ctx.restore();
      }
      function renderThroneHall(ctx, p, t) {
        const light = p.light || 'morning';
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        if (light === 'night') { bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e293b'); }
        else if (light === 'torch') { bg.addColorStop(0, '#3b1d14'); bg.addColorStop(1, '#7c2d12'); }
        else if (light === 'sunset') { bg.addColorStop(0, '#fb923c'); bg.addColorStop(1, '#9a3412'); }
        else { bg.addColorStop(0, '#f5ebe0'); bg.addColorStop(1, '#d6ccc2'); }
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        const dark = light === 'night' || light === 'torch';
        // door kick: p.door = 'left' | 'right' — the door bursts open at 0.35 s, BAM!, the screen shakes, someone storms in
        const door = p.door === 'left' || p.door === 'right' ? p.door : null, DX = door === 'left' ? 290 : 1630, KT = 0.35;
        const kick = door ? t - KT : -1;
        ctx.save();
        if (kick >= 0 && kick < 0.45) { const a = (1 - kick / 0.45) * 18; ctx.translate(Math.sin(kick * 90) * a, Math.cos(kick * 70) * a * 0.6); }

        // Marble columns
        [140, 440, 1480, 1780].forEach(cx => {
          ctx.fillStyle = light === 'night' ? '#475569' : light === 'torch' ? '#a8a29e' : '#e7e5e4';
          ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.fillRect(cx - 46, 0, 92, 740); ctx.strokeRect(cx - 46, 0, 92, 740);
        });
        if (light === 'torch') [290, 1630].filter(cx => !door || cx !== DX).forEach((cx, i) => {   // wall torches
          ctx.fillStyle = '#57534e'; ctx.fillRect(cx - 8, 330, 16, 70);
          const fl = 1 + Math.sin(t * 14 + i * 2) * 0.12; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(cx, 312, 22 * fl, 38 * fl, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(cx, 320, 10, 20 * fl, 0, 0, Math.PI * 2); ctx.fill();
        });
        if (light === 'night') { ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(960, 130, 46, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(982, 118, 42, 0, Math.PI * 2); ctx.fill(); }
        // Floor + Red Carpet
        ctx.fillStyle = light === 'night' ? '#334155' : dark ? '#78716c' : '#d6d3d1';
        ctx.fillRect(0, 740, W, 340);
        ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(740, 740); ctx.lineTo(1180, 740); ctx.lineTo(1400, H); ctx.lineTo(520, H); ctx.closePath();
        ctx.fill(); ctx.stroke();

        if (door) {   // the door in the back wall
          ctx.fillStyle = '#1c1917'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(DX - 110, 740); ctx.lineTo(DX - 110, 400); ctx.arc(DX, 400, 110, Math.PI, 0); ctx.lineTo(DX + 110, 740); ctx.closePath(); ctx.fill(); ctx.stroke();
          const open = kick < 0 ? 0 : Math.min(1, kick / 0.12), sx = 1 - open * 1.25 + (open >= 1 ? Math.sin(kick * 30) * 0.06 * Math.exp(-kick * 5) : 0);
          const hinge = door === 'left' ? DX - 104 : DX + 104, dirw = door === 'left' ? 1 : -1;
          ctx.save(); ctx.translate(hinge, 0); ctx.scale(sx * dirw, 1);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5 / Math.max(0.2, Math.abs(sx));
          ctx.beginPath(); ctx.moveTo(0, 740); ctx.lineTo(0, 400); ctx.arc(104, 400, 104, Math.PI, 0, false); ctx.lineTo(208, 740); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4 / Math.max(0.2, Math.abs(sx)); [52, 104, 156].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 340); ctx.lineTo(x, 735); ctx.stroke(); });
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(176, 570, 10, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          if (kick >= 0 && kick < 0.9) {   // dust + BAM!
            for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8), r = 40 + kick * 260;
              ctx.fillStyle = `rgba(214,211,209,${0.8 * (1 - kick / 0.9)})`; ctx.beginPath(); ctx.arc(DX + Math.cos(a) * r, 720 + Math.sin(a) * r * 0.5, 26 + kick * 30, 0, Math.PI * 2); ctx.fill(); }
            const k = Math.min(1, kick / 0.1), sc = k * (1.25 - 0.25 * Math.min(1, kick / 0.3));
            ctx.save(); ctx.translate(door === 'left' ? DX + 120 : DX - 120, 330); ctx.rotate(door === 'left' ? -0.18 : 0.18); ctx.scale(sc, sc);
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath();
            for (let i = 0; i < 24; i++) { const r = i % 2 ? 70 : 125, a = i / 24 * Math.PI * 2; ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.8); }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#b91c1c'; ctx.font = `900 64px ${FONT_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.door_text || 'BAM!', 0, 4);
            ctx.restore();
          }
        }

        // Throne
        ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rrect(ctx, 840, 320, 240, 340, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; rrect(ctx, 868, 355, 184, 240, 12); ctx.fill();

        // Emperor + the two people in front (default: senator left, Roman officer right)
        drawPuppet(ctx, { x: 960, y: 690, scale: 2.1, dir: 1, role: 'king', cape: true, face: p.king_face || 'sus', phase: (t * 0.6) % 1, mode: 'sit' });
        const side = (k, x0, dir, def) => {
          const who = p[k] === undefined ? def : p[k]; if (!who || who === 'none') return null;
          const R = castLook(who), viaDoor = door === k;
          const ent = viaDoor ? smoothstep(KT + 0.1, KT + 1.1, t) : p.enter === k ? smoothstep(0, 1.4, t) : 1;
          if (viaDoor && t < KT + 0.08) return x0;   // still behind the door
          const x = viaDoor ? lerp(DX, x0, ent) : p.enter === k ? lerp(k === 'left' ? -200 : W + 200, x0, ent) : x0;
          const mode = ent < 1 ? 'march' : (p[k + '_mode'] || 'idle');
          drawPuppet(ctx, { x, y: 840, scale: 2.05, dir, ...R, face: p[k + '_face'] || R.face, phase: (t * (ent < 1 ? 1.6 : 0.85)) % 1, mode });
          return x;
        };
        const lx = side('left', 560, 1, 'senator'), rx = side('right', 1360, -1, 'general');
        if (p.bubble) {
          const from = p.bubble_from || 'king', k = clamp((t - (p.enter ? 1.3 : 0.3)) / 0.25, 0, 1), pop = k < 1 ? k * (1 + 0.15 * Math.sin(k * Math.PI)) : 1;
          if (door && t < KT + 1.0) { /* the bubble waits until the door kicker is in */ }
          else if (from === 'king') throneBubble(ctx, 960, 250, p.bubble, pop);
          else if (from === 'left' && lx !== null) throneBubble(ctx, Math.max(330, lx), 500, p.bubble, pop);
          else if (from === 'right' && rx !== null) throneBubble(ctx, Math.min(1590, rx), 500, p.bubble, pop);
        }
        ctx.restore();
      }

      // 3. council_office_split
      function renderCouncilSplit(ctx, p, t) {
        // Left: Empire
        ctx.fillStyle = '#3b1d14'; ctx.fillRect(0, 0, W / 2, H);
        ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, W / 2, 110);
        // Right: Office
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(W / 2, 0, W / 2, H);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(W / 2, 0, W / 2, 110);
        // Whiteboard
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 6;
        rrect(ctx, 1080, 170, 720, 320, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.font = `900 36px ${FONT_UI}`; ctx.textAlign = 'center';
        ctx.fillText(p.right_label || 'BOSS QUIT. NO DOCS.', 1440, 310);

        // Titles
        ctx.fillStyle = '#ffffff'; ctx.font = `900 42px ${FONT_UI}`; ctx.textAlign = 'center';
        ctx.fillText(p.left_title || 'THE EMPIRE', W * 0.25, 68);
        ctx.fillText(p.right_title || 'YOUR OLD OFFICE', W * 0.75, 68);
        ctx.fillStyle = '#fde047'; ctx.font = `900 38px ${FONT_UI}`;
        ctx.fillText(p.left_label || 'EMPEROR FLED', W * 0.25, 250);

        // Characters
        drawPuppet(ctx, { x: 480, y: 820, scale: 2.35, dir: 1, role: 'king', cape: true, face: 'terrified', phase: (t * 0.8) % 1, mode: 'idle' });
        drawPuppet(ctx, { x: 1440, y: 820, scale: 2.35, dir: -1, role: 'office', face: 'deadInside', phase: (t * 0.8) % 1, mode: 'idle' });

        // Center Divider + "=" Badge
        ctx.strokeStyle = INK_DARK; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 64, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK_DARK; ctx.font = `900 72px ${FONT_UI}`; ctx.textBaseline = 'middle';
        ctx.fillText('=', W / 2, H / 2 + 4);

        if (t > 1.2) {
          drawStampBanner(ctx, p.stamp_text || 'SAME ENERGY!', W / 2, 740, easeOutBack(clamp((t - 1.2) / 0.35, 0, 1)), '#dc2626', '#fef08a', -0.05);
        }
      }

      // 4. empire_map [V2 UPDATED — CLEAN FLAT GEOMETRIC POLYGON MAP]
      function renderEmpireMap(ctx, p, t) {
        // 1. Warm tan parchment radial vignette (#b9a47b center -> #7d6a49 edges)
        const bg = ctx.createRadialGradient(W * 0.48, H * 0.48, 120, W * 0.5, H * 0.5, 1180);
        bg.addColorStop(0, '#b9a47b');
        bg.addColorStop(0.68, '#9c8861');
        bg.addColorStop(1, '#7d6a49');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Faint translucent hand-painted circles
        ctx.save();
        ctx.strokeStyle = 'rgba(72, 56, 32, 0.16)';
        ctx.lineWidth = 2.5;
        [[175, 145, 76], [295, 95, 44], [1695, 155, 98], [1785, 265, 50],
         [150, 795, 88], [265, 875, 54], [1665, 745, 112], [1815, 625, 64],
         [1515, 875, 70], [525, 880, 60], [1485, 120, 56], [95, 465, 68]].forEach(([rx, ry, rr]) => {
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
        });

        // Tiny grey bird/gull silhouettes ('m' curves)
        ctx.strokeStyle = 'rgba(65, 60, 52, 0.42)';
        ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        [[1520, 290, 1.0], [1645, 485, 1.15], [1765, 535, 0.9], [1690, 610, 1.0],
         [1560, 725, 0.95], [220, 785, 1.0], [920, 885, 0.85], [1795, 810, 1.05]].forEach(([bx, by, bs]) => {
          const flap = Math.sin(t * 4.5 + bx) * 2.5;
          ctx.beginPath();
          ctx.moveTo(bx - 16 * bs, by + 4 + flap);
          ctx.quadraticCurveTo(bx - 8 * bs, by - 8 * bs, bx, by + 2);
          ctx.quadraticCurveTo(bx + 8 * bs, by - 8 * bs, bx + 16 * bs, by + 4 + flap);
          ctx.stroke();
        });
        ctx.restore();

        // Flat 2D castle/fortress battlement icon
        const drawCastle = (cx, cy, fillCol, scale = 1) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(scale, scale);
          ctx.fillStyle = fillCol;
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 5.5;
          ctx.lineJoin = 'miter';
          ctx.beginPath();
          ctx.moveTo(-42, 34); ctx.lineTo(-42, -26); ctx.lineTo(-26, -26); ctx.lineTo(-26, -10);
          ctx.lineTo(-8, -10); ctx.lineTo(-8, -26); ctx.lineTo(8, -26); ctx.lineTo(8, -10);
          ctx.lineTo(26, -10); ctx.lineTo(26, -26); ctx.lineTo(42, -26); ctx.lineTo(42, 34);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Right parapet flag notch
          ctx.beginPath(); ctx.moveTo(42, -16); ctx.lineTo(56, -16); ctx.stroke();
          ctx.restore();
        };

        // 4 Crisp Interlocking Polygons
        const V_NW_TOP = [460, 305], V_R_NW = [725, 385], V_R_N = [945, 345], V_R_NE = [1110, 425];
        const V_R_SE = [1085, 590], V_R_S = [895, 675], V_R_SW = [705, 610], V_R_W = [630, 495], V_SW_BOT = [545, 795];

        const regions = {
          north: { pts: [[400, 82], [1415, 66], [1455, 290], V_R_NE, V_R_N, V_R_NW, V_NW_TOP], col: p.col_north || '#264878', castle: '#eee6d6', label: p.label_north || 'GERMANIA', tag: p.tag_north ?? 'RAIDS', cx: 945, cy: 205 },
          west:  { pts: [[118, 305], V_NW_TOP, V_R_NW, V_R_W, V_R_SW, V_SW_BOT, [152, 742]], col: p.col_west || '#5e3ea6', castle: '#eee6d6', label: p.label_west || 'GAUL REBELS', tag: p.tag_west ?? 'COUP', cx: 385, cy: 515 },
          south: { pts: [V_SW_BOT, V_R_SW, V_R_S, V_R_SE, [1355, 650], [1465, 868], [765, 912]], col: p.col_south || '#cf6c0e', castle: '#eee6d6', label: p.label_south || 'EGYPT GRAIN', tag: p.tag_south ?? 'BLOCKADE', cx: 1055, cy: 755 },
          home:  { pts: [V_R_NW, V_R_N, V_R_NE, V_R_SE, V_R_S, V_R_SW, V_R_W], col: p.col_home || '#b83333', castle: '#f0c249', label: p.label_home || 'ROME (YOU)', tag: p.tag_home ?? 'BROKE', cx: 885, cy: 495 }
        };

        // Camera: slow push, toward p.focus region when given (zoom capped so all tags stay readable)
        const fr = regions[p.focus], fz = Math.min(1.18, Math.max(1, +p.zoom || 1));
        const zu = smoothstep(0, 3.5, t), z = lerp(1.0, fr ? fz : 1.03, zu);
        const fcx = fr ? lerp(W / 2, lerp(W / 2, fr.cx, 0.45), zu) : W / 2, fcy = fr ? lerp(H / 2, lerp(H / 2, fr.cy, 0.45), zu) : H / 2;
        ctx.save();
        ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-fcx, -fcy);

        ['north', 'west', 'south', 'home'].forEach(id => {
          const r = regions[id];
          ctx.save();
          ctx.beginPath();
          r.pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
          ctx.closePath();
          ctx.fillStyle = r.col;
          ctx.fill();

          // Subtle diagonal hatching stripes inside each polygon
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
          ctx.lineWidth = 3;
          for (let d = -H; d < W + H; d += 32) {
            ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + H * 0.65, H); ctx.stroke();
          }
          ctx.restore();

          // Subtle pulse scale on pill tag
          const pulse = 1 + Math.sin(t * 5 + r.cx * 0.01) * 0.03;
          if (r.tag) {
          ctx.save();
          ctx.translate(r.cx, r.cy - 69);
          ctx.scale(pulse, pulse);
          ctx.font = `900 32px ${FONT_UI}`;
          const pw = Math.max(185, ctx.measureText(r.tag).width + 52);
          { const m = ctx.getTransform(), top = m.f - 30 * m.d, L = m.e - (pw / 2 + 4) * m.a, R = m.e + (pw / 2 + 4) * m.a;   // (Claude) keep the pill on screen when the camera zooms
            ctx.translate(L < 10 ? (10 - L) / m.a : R > W - 10 ? (W - 10 - R) / m.a : 0, top < 10 ? 178 : 0); }   // no room above the castle: the pill goes under the region name
          ctx.fillStyle = '#c82333';
          ctx.strokeStyle = INK_DARK;
          ctx.lineWidth = 5;
          rrect(ctx, -pw / 2, -27, pw, 54, 14);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(r.tag, 0, 1);
          ctx.restore();
          }

          // Middle castle icon
          drawCastle(r.cx, r.cy - 2, r.castle, id === 'home' ? 1.12 : 0.96);

          // Bottom bold white label with thick black stroke
          ctx.font = id === 'home' ? `900 38px ${FONT_UI}` : `900 33px ${FONT_UI}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 9; ctx.strokeStyle = INK_DARK; ctx.lineJoin = 'round';
          ctx.strokeText(r.label, r.cx, r.cy + 74);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(r.label, r.cx, r.cy + 74);
          ctx.restore();
        });

        // Animated tactical arrows: from p.arrows [{from,to,color,label,dashed}] (episode JSON); none given = the original two
        if (p.show_arrows !== false) {
          const list = Array.isArray(p.arrows) && p.arrows.length ? p.arrows
            : [{ from: 'north', to: 'home', color: '#ef4444' }, { from: 'west', to: 'home', color: '#a855f7' }];
          list.forEach((ar, k) => {
            const A = regions[ar.from], B = regions[ar.to];
            if (!A || !B || A === B) return;
            const col = ar.color || '#ef4444';
            const ap = smoothstep(0.3 + k * 0.35, 1.9 + k * 0.35, t);
            if (ap <= 0) return;
            // ports beside the castles/labels so arrows never cover a region name
            const PORT = { north: { home: [1160, 265] }, west: { home: [480, 515] }, south: { home: [1345, 800] },
              home: { north: [1100, 445], west: [690, 505], south: [1095, 565] } };
            let [sx, sy] = PORT[ar.from]?.[ar.to] || [A.cx, A.cy], [tx, ty] = PORT[ar.to]?.[ar.from] || [B.cx, B.cy];
            const dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy) || 1;
            const ux = dx / len, uy = dy / len;
            if (!PORT[ar.from]?.[ar.to]) { sx += ux * 62; sy += uy * 62; tx -= ux * 78; ty -= uy * 78; }
            const bend = (k % 2 ? 1 : -1) * Math.min(70, len * 0.22);
            const mx = (sx + tx) / 2 - uy * bend, my = (sy + ty) / 2 + ux * bend;
            const q = (u) => [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * tx, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ty];
            ctx.save();
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const path = () => { ctx.beginPath(); ctx.moveTo(sx, sy); for (let i = 1; i <= 30; i++) { const [x, y] = q(ap * i / 30); ctx.lineTo(x, y); } };
            ctx.strokeStyle = INK_DARK; ctx.lineWidth = 20; path(); ctx.stroke();
            ctx.strokeStyle = col; ctx.lineWidth = 12;
            if (ar.dashed) { ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 80; }
            path(); ctx.stroke(); ctx.setLineDash([]);
            // arrow head
            const [hx, hy] = q(ap), [px, py] = q(Math.max(0, ap - 0.04));
            const ang = Math.atan2(hy - py, hx - px);
            ctx.translate(hx, hy); ctx.rotate(ang);
            ctx.fillStyle = col; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-16, -24); ctx.lineTo(-8, 0); ctx.lineTo(-16, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
            // label pill at the middle of the arrow
            if (ar.label && ap > 0.55) {
              const [qx, qy] = q(0.5), sg = bend < 0 ? 1 : -1, lx = qx - uy * 30 * sg, ly = qy + ux * 30 * sg, lu = clamp((ap - 0.55) / 0.3, 0, 1), lp = 1 + 2.7 * Math.pow(lu - 1, 3) + 1.7 * Math.pow(lu - 1, 2);
              ctx.font = `900 26px ${FONT_UI}`;
              const lw = ctx.measureText(String(ar.label).toUpperCase()).width + 34;
              // slide the pill sideways off any region tag / name it would cover
              let ox = 0;
              for (const r of Object.values(regions)) {
                ctx.font = `900 32px ${FONT_UI}`;
                const tw = Math.max(185, ctx.measureText(r.tag).width + 52), nw = ctx.measureText(r.label).width + 20;
                for (const [bx, by, bw, bh] of [[r.cx, r.cy - 69, tw, 54], [r.cx, r.cy + 74, nw, 44]]) {
                  if (Math.abs(ly - by) < (bh + 44) / 2 && Math.abs(lx + ox - bx) < (bw + lw) / 2) ox = (lx >= bx ? bx + (bw + lw) / 2 + 8 : bx - (bw + lw) / 2 - 8) - lx;
                }
              }
              ctx.font = `900 26px ${FONT_UI}`;
              ctx.save(); ctx.translate(lx + ox, ly); ctx.scale(lp, lp);
              ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 4.5;
              rrect(ctx, -lw / 2, -22, lw, 44, 12); ctx.fill(); ctx.stroke();
              ctx.fillStyle = INK_DARK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(String(ar.label).toUpperCase(), 0, 1);
              ctx.restore();
            }
          });
        }
        ctx.restore();
      }

      // 5. stats_dashboard [V2 UPDATED — FLATICON QUARTERLY REPORT]
      function renderStatsDashboard(ctx, p, t) {
        // Dark warm wood-plank background (#261b14)
        ctx.fillStyle = '#261b14';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 2;
        for (let y = 36; y < H; y += 44) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // Gold-tan top header
        ctx.fillStyle = '#c8a86b';
        ctx.font = `800 30px ${FONT_UI}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('QUARTERLY REPORT · YEAR 200', W / 2, 72);

        const roll = smoothstep(0.15, 1.35, t);
        const cards = [
          { key: 'gold',   title: 'GOLD',  head: '#c49a3c', valText: String(Math.round(lerp(90, 60, roll))), valCol: '#c82333', pct: 0.24, delta: '-30' },
          { key: 'food',   title: 'FOOD',  head: '#7fa878', valText: `${Math.round(lerp(24, 18, roll))} DAYS`, valCol: '#c82333', pct: 0.20, delta: null },
          { key: 'army',   title: 'ARMY',  head: '#e57254', valText: Math.round(lerp(900, 1200, roll)).toLocaleString(), valCol: INK_DARK, pct: 0.56, delta: null },
          { key: 'morale', title: 'TRUST', head: '#cf8fa8', valText: `${Math.round(lerp(35, 28, roll))}/100`, valCol: '#c82333', pct: 0.28, delta: null }
        ];

        const cardW = 408, cardH = 610, gap = 36;
        const startX = (W - (cardW * 4 + gap * 3)) / 2;
        const baseY = 158;

        cards.forEach((c, idx) => {
          const isFocus = (p.focus || 'gold') === c.key;
          const cx = startX + idx * (cardW + gap) + cardW / 2;
          const cy = baseY + cardH / 2;
          const sc = isFocus ? 1.04 : 1.0;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);

          // Cream card body (#efe3c8)
          ctx.fillStyle = '#efe3c8';
          ctx.strokeStyle = isFocus ? '#c82333' : INK_DARK;
          ctx.lineWidth = isFocus ? 8 : 6;
          rrect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 26);
          ctx.fill(); ctx.stroke();

          // Colored header band
          ctx.save();
          rrect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 26);
          ctx.clip();
          ctx.fillStyle = c.head;
          ctx.fillRect(-cardW / 2, -cardH / 2, cardW, 108);
          ctx.strokeStyle = INK_DARK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-cardW / 2, -cardH / 2 + 108); ctx.lineTo(cardW / 2, -cardH / 2 + 108); ctx.stroke();
          ctx.restore();

          // Card title
          ctx.font = `900 42px ${FONT_UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 7; ctx.strokeStyle = INK_DARK;
          ctx.strokeText(c.title, 0, -cardH / 2 + 56);
          ctx.fillStyle = '#ffffff'; ctx.fillText(c.title, 0, -cardH / 2 + 56);

          // Flaticon Icons
          const iy = -44;
          ctx.strokeStyle = INK_DARK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
          if (c.key === 'gold') {
            ctx.fillStyle = '#d8a224';
            [[-22, 24, 118, 94], [-6, -8, 114, 90], [10, -40, 110, 86]].forEach(([bx, by, wb, wt]) => {
              ctx.beginPath();
              ctx.moveTo(bx - wb / 2, by + 16); ctx.lineTo(bx - wt / 2, by - 16);
              ctx.lineTo(bx + wt / 2, by - 16); ctx.lineTo(bx + wb / 2, by + 16);
              ctx.closePath(); ctx.fill(); ctx.stroke();
            });
            // ▼ -30 badge
            ctx.fillStyle = '#c82333';
            ctx.beginPath(); ctx.moveTo(68, iy - 56); ctx.lineTo(96, iy - 56); ctx.lineTo(82, iy - 32); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.font = `900 34px ${FONT_UI}`; ctx.textAlign = 'left'; ctx.lineWidth = 6;
            ctx.strokeText(c.delta, 104, iy - 42); ctx.fillText(c.delta, 104, iy - 42);
          } else if (c.key === 'food') {
            ctx.beginPath(); ctx.moveTo(0, iy + 62); ctx.lineTo(0, iy - 10); ctx.stroke();
            ctx.fillStyle = '#eeb946';
            [[-26, iy - 14, -0.32, 16, 42], [26, iy - 14, 0.32, 16, 42], [0, iy - 26, 0, 17, 46]].forEach(([px, py, ang, rx, ry]) => {
              ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
              ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.restore();
            });
          } else if (c.key === 'army') {
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-14, iy - 74, 28, 88); ctx.strokeRect(-14, iy - 74, 28, 88);
            ctx.fillStyle = '#7c4622'; ctx.fillRect(-38, iy + 12, 76, 18); ctx.strokeRect(-38, iy + 12, 76, 18);
            ctx.fillRect(-10, iy + 30, 20, 32); ctx.strokeRect(-10, iy + 30, 20, 32);
          } else {
            ctx.fillStyle = '#dc3545';
            ctx.beginPath();
            ctx.moveTo(0, iy + 60);
            ctx.bezierCurveTo(-74, iy + 12, -74, iy - 52, -32, iy - 52);
            ctx.bezierCurveTo(-10, iy - 52, 0, iy - 30, 0, iy - 24);
            ctx.bezierCurveTo(0, iy - 30, 10, iy - 52, 32, iy - 52);
            ctx.bezierCurveTo(74, iy - 52, 74, iy + 12, 0, iy + 60);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }

          // Giant value
          ctx.font = c.valText.length > 5 ? `900 66px ${FONT_UI}` : `900 92px ${FONT_UI}`;
          ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff';
          ctx.strokeText(c.valText, 0, 134);
          ctx.fillStyle = c.valCol; ctx.fillText(c.valText, 0, 134);

          // Pill progress bar
          const bw = cardW - 76, bh = 34, by = cardH / 2 - 74;
          ctx.fillStyle = '#d9caa8'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 4.5;
          rrect(ctx, -bw / 2, by, bw, bh, 17); ctx.fill(); ctx.stroke();
          ctx.fillStyle = c.pct < 0.35 ? '#c82333' : '#249c96';
          rrect(ctx, -bw / 2, by, Math.max(36, bw * c.pct * roll), bh, 17); ctx.fill(); ctx.stroke();
          ctx.restore();
        });

        // Bottom status banner pill
        const cap = p.caption || 'BURN RATE: CONTAINED';
        ctx.font = `900 30px ${FONT_UI}`;
        const cw = Math.max(480, ctx.measureText(cap).width + 86);
        ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4.5;
        rrect(ctx, W / 2 - cw / 2, 822, cw, 58, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(cap, W / 2, 851);
      }

      // 6. king_meme_closeup
      function renderKingMeme(ctx, p, t) {
        ctx.fillStyle = '#7f1d1d'; ctx.fillRect(0, 0, W, H);
        // Radial speedlines
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.4);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f59e0b';
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.arc(0, 0, 1300, (i / 24) * Math.PI * 2, ((i + 0.5) / 24) * Math.PI * 2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        const wob = 1 + 0.08 * Math.exp(-t * 5) * Math.sin(t * 36);
        ctx.save(); ctx.translate(W / 2, H * 0.88); ctx.scale(wob, wob);
        drawPuppet(ctx, { x: 0, y: 0, scale: 6.2, dir: 1, role: 'king', face: p.face || 'terrified', phase: 0, mode: 'idle' });
        ctx.restore();

        drawStampBanner(ctx, p.pop_text || 'NEW CEO. NO CASH.', W / 2, 800, easeOutBack(clamp(t / 0.35, 0, 1)), '#facc15', '#991b1b', -0.05);
      }

      // 7. diplomacy_envoy
      function renderDiplomacy(ctx, p, t) {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#1e293b'); bg.addColorStop(1, '#451a03');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#78350f'; ctx.fillRect(0, 740, W, 340);

        // p.king_face / p.envoy_face: who is winning this talk (default: angry king, smug envoy)
        drawPuppet(ctx, { x: 380, y: 840, scale: 2.6, dir: 1, role: 'king', cape: true, face: p.king_face || 'angry', phase: (t * 0.8) % 1, mode: 'idle' });
        drawPuppet(ctx, { x: 1540, y: 840, scale: 2.6, dir: -1, role: 'envoy', weapon: 'scroll', face: p.envoy_face || 'troll', phase: (t * 0.8) % 1, mode: 'idle' });

        // Center Ultimatum Scroll
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 7;
        rrect(ctx, 640, 180, 640, 440, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; ctx.font = `900 44px ${FONT_UI}`; ctx.textAlign = 'center';
        ctx.fillText(p.title || 'ULTIMATUM', W / 2, 265);
        ctx.fillStyle = INK_DARK; ctx.font = `800 34px ${FONT_UI}`;
        ctx.fillText(p.line1 || 'GRAIN PRICE +300%', W / 2, 370);
        ctx.fillText(p.line2 || 'PAY 50 GOLD TODAY', W / 2, 435);

        if (t > 1.3) {
          drawStampBanner(ctx, p.stamp_text || 'REJECTED!', W / 2, 520, easeOutBack(clamp((t - 1.3) / 0.25, 0, 1)), '#dc2626', '#ffffff', -0.1);
        }
      }

      // 8. crisis_decree
      function renderCrisisDecree(ctx, p, t) {
        ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
        drawPuppet(ctx, { x: 340, y: 860, scale: 2.7, dir: 1, role: 'king', cape: true, face: 'troll', phase: (t * 0.6) % 1, mode: 'idle' });

        ctx.fillStyle = '#facc15'; ctx.font = `900 42px ${FONT_UI}`; ctx.textAlign = 'left';
        ctx.fillText(p.title || 'EMERGENCY DECISION:', 680, 150);

        const opts = (Array.isArray(p.options) && p.options.length ? p.options.slice(0, 3) : [
          { label: 'Pay 50 gold now', hint: '-50 Gold · Coup risk' },
          { label: 'Attack right away', hint: '-100 Gold · 15% win chance' },
          { label: globalThis.EMPIRE_ERA === 'napoleonic' ? 'Pay 30 gold + a stake in Poland' : 'Pay 30 gold + a stake in Gaul', hint: '-30 Gold · +600 Army · +12 Morale' }
        ]).map((o, i) => ({ id: 'ABC'[i], label: 'ABC'[i] + '. ' + (o.label || o), hint: o.hint || '' }));
        const pickId = 'ABC'[Math.min(opts.length - 1, Math.max(0, p.pick ?? opts.length - 1))];
        const picked = t > 1.6;
        opts.forEach((o, i) => {
          const slide = easeOutBack(clamp((t - i * 0.25) / 0.35, 0, 1));
          const isC = o.id === pickId;
          ctx.save();
          ctx.globalAlpha = picked && !isC ? 0.35 : 1;
          ctx.translate(680 + (1 - slide) * 240, 210 + i * 210);
          ctx.fillStyle = picked && isC ? '#fef08a' : '#f5ebe0';
          ctx.strokeStyle = picked && isC ? '#dc2626' : INK_DARK;
          ctx.lineWidth = picked && isC ? 8 : 5;
          rrect(ctx, 0, 0, 1080, 170, 20); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK_DARK; ctx.font = `900 36px ${FONT_UI}`; ctx.fillText(o.label, 36, 68);
          ctx.fillStyle = '#991b1b'; ctx.font = `700 26px ${FONT_UI}`; ctx.fillText(o.hint, 36, 124);
          ctx.restore();
        });
      }

      // 9. war_camp
      function renderWarCamp(ctx, p, t) {
        const bg = ctx.createLinearGradient(0, 0, 0, 680);
        bg.addColorStop(0, '#070b14'); bg.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        // Stars & Moon
        ctx.fillStyle = '#fef9c3';
        for (let i = 0; i < 45; i++) {
          ctx.beginPath(); ctx.arc(hash01(i * 3.1) * W, hash01(i * 7.7) * 460, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(1660, 170, 58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0c1024'; ctx.beginPath(); ctx.arc(1684, 158, 52, 0, Math.PI * 2); ctx.fill();

        // Ground & Palisade
        ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 640, W, 440);
        ctx.fillStyle = '#5c4033'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 4;
        for (let x = 0; x < W; x += 48) {
          ctx.beginPath(); ctx.moveTo(x, 650); ctx.lineTo(x + 24, 560); ctx.lineTo(x + 48, 650); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // Tents
        [[340, 670, 360, 240], [1540, 665, 320, 210]].forEach(([tx, ty, tw, th]) => {
          ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(tx - tw / 2, ty); ctx.lineTo(tx, ty - th); ctx.lineTo(tx + tw / 2, ty); ctx.closePath();
          ctx.fill(); ctx.stroke();
        });

        // Campfire glow + flame
        const fl = Math.sin(t * 22) * 14;
        const glow = ctx.createRadialGradient(W / 2, 800, 20, W / 2, 800, 320 + fl);
        glow.addColorStop(0, 'rgba(251, 146, 60, 0.55)'); glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, 800, 340, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(W / 2, 800, 44 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(W / 2, 806, 22, 0, Math.PI * 2); ctx.fill();

        // params like throne_hall (left/right cast codes, *_face, enter, mounted, bubble, bubble_from, king_face) or a Napoleonic episode -> cast layout
        const WC_KEYS = ['left', 'right', 'left_face', 'right_face', 'enter', 'bubble', 'bubble_from', 'mounted', 'king_face'];
        if (!WC_KEYS.some(k => p[k] !== undefined) && globalThis.EMPIRE_ERA !== 'napoleonic') {   // the original picture
          drawPuppet(ctx, { x: 680, y: 880, scale: 2.15, dir: 1, role: 'king', cape: true, face: 'sus', phase: (t * 0.7) % 1, mode: 'idle' });
          drawPuppet(ctx, { x: 1240, y: 880, scale: 2.15, dir: -1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'proud', phase: (t * 0.7) % 1, mode: 'idle' });
          return;
        }
        const emptyCamp = p.left === 'none' && p.right === 'none';
        if (emptyCamp) {   // fake empty camp: dozens of small fires all over the far field, nobody at them
          for (let i = 0; i < 34; i++) {
            const fx = 40 + hash01(i * 2.3 + 1) * (W - 80), fy = 668 + hash01(i * 5.7 + 2) * 120, sc = 0.6 + (fy - 668) / 240;
            if (Math.abs(fx - W / 2) < 260 && fy > 740) continue;   // keep the king's fire clear
            const f = 1 + Math.sin(t * 14 + i * 1.7) * 0.18, gl = ctx.createRadialGradient(fx, fy, 2, fx, fy, 60 * sc);
            gl.addColorStop(0, 'rgba(251,146,60,0.42)'); gl.addColorStop(1, 'rgba(251,146,60,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(fx, fy, 60 * sc, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(fx - 9 * sc, fy); ctx.quadraticCurveTo(fx - 6 * sc, fy - 14 * f * sc, fx, fy - 24 * f * sc); ctx.quadraticCurveTo(fx + 6 * sc, fy - 14 * f * sc, fx + 9 * sc, fy); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(fx, fy - 5 * sc, 4 * sc, 0, Math.PI * 2); ctx.fill();
          }
          if (p.sign_text) {   // wooden sign stuck in the ground next to the fire
            const sx = 1220, sy = 880; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#78350f';
            ctx.fillRect(sx - 9, sy - 210, 18, 210); ctx.strokeRect(sx - 9, sy - 210, 18, 210);
            ctx.font = `900 34px ${FONT_UI}`; const tw = Math.max(260, ctx.measureText(String(p.sign_text)).width + 60);
            ctx.save(); ctx.translate(sx, sy - 220); ctx.rotate(-0.04); ctx.fillStyle = '#a16207'; rrect(ctx, -tw / 2, -50, tw, 90, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(p.sign_text), 0, -4); ctx.restore();
          }
        }
        // around the campfire: the king just left of the fire, the right-hand guest across the fire, the left-hand guest behind the king
        for (let i = 0; i < 3; i++) { const fx = W / 2 - 30 + i * 30, fh = 70 + Math.sin(t * 18 + i * 2) * 16;   // taller flames
          ctx.fillStyle = i === 1 ? '#fde047' : '#f97316'; ctx.beginPath(); ctx.moveTo(fx - 18, 800); ctx.quadraticCurveTo(fx - 14, 800 - fh * 0.6, fx + Math.sin(t * 9 + i) * 6, 800 - fh); ctx.quadraticCurveTo(fx + 14, 800 - fh * 0.6, fx + 18, 800); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        for (const r of [-0.3, 0.3]) { ctx.save(); ctx.translate(W / 2, 828); ctx.rotate(r); rrect(ctx, -70, -10, 140, 20, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
        if (emptyCamp) {   // the king tiptoes out of the picture (left), slow high steps, leaning forward
          const u = smoothstep(0.4, 3.9, t), kx = lerp(700, -220, u), hop = -Math.abs(Math.sin(t * 5)) * 18;
          ctx.save(); ctx.translate(kx, 880 + hop); ctx.rotate(-0.12); ctx.translate(-kx, -880);
          drawPuppet(ctx, { x: kx, y: 880, scale: 2.1, dir: -1, role: 'king', cape: true, face: p.king_face || 'sus', phase: (t * 0.9) % 1, mode: u > 0 && u < 1 ? 'march' : 'idle' });
          ctx.restore();
        } else drawPuppet(ctx, { x: 700, y: 880, scale: 2.1, dir: 1, role: 'king', cape: true, face: p.king_face || 'sus', phase: (t * 0.7) % 1, mode: 'idle' });
        const slot = (k, x0, dir, def) => {
          const who = p[k] === undefined ? def : p[k]; if (!who || who === 'none') return null;
          const R = castLook(who), ent = p.enter === k ? smoothstep(0, 1.5, t) : 1, onHorse = p.mounted === k;
          const x = p.enter === k ? lerp(k === 'left' ? -260 : W + 260, x0, ent) : x0;
          if (onHorse) {
            const gait = ent < 1 ? 'gallop' : 'idle', ph = (t * (ent < 1 ? 2.4 : 0.5)) % 1;
            const bob = gait === 'gallop' ? -Math.abs(Math.sin(ph * Math.PI * 2)) * 12 : 0;
            drawPuppet(ctx, { x: x - dir * 8, y: 905 - 1.7 * 92 + 42 + bob, scale: 1.9, dir, ...R, face: p[k + '_face'] || R.face, phase: ph, mode: 'sit' });
            drawSteed(ctx, x, 905, 1.7, dir, ph, gait);
            if (ent < 1) for (let i = 0; i < 4; i++) { const a = (t * 3 + i * 0.25) % 1; ctx.fillStyle = `rgba(148,163,184,${(0.5 * (1 - a)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x - dir * (120 + a * 140), 890 - a * 40, 20 + a * 26, 0, Math.PI * 2); ctx.fill(); }
          } else drawPuppet(ctx, { x, y: 880, scale: 2.05, dir, ...R, face: p[k + '_face'] || R.face, phase: (t * (ent < 1 ? 1.6 : 0.8)) % 1, mode: ent < 1 ? 'march' : (p[k + '_mode'] || 'idle') });
          return x;
        };
        const lx = slot('left', 330, 1, 'none'), rx = slot('right', 1300, -1, 'general');
        if (p.bubble) {
          const from = p.bubble_from || 'king', k = clamp((t - (p.enter ? 1.4 : 0.3)) / 0.25, 0, 1), pop = k < 1 ? k * (1 + 0.15 * Math.sin(k * Math.PI)) : 1;
          if (from === 'king') throneBubble(ctx, 700, 420, p.bubble, pop);
          else if (from === 'left' && lx !== null) throneBubble(ctx, Math.max(330, lx), 470, p.bubble, pop);
          else if (from === 'right' && rx !== null) throneBubble(ctx, Math.min(1590, rx), 470, p.bubble, pop);
        }
      }

      // side-view cartoon horse for mounted cast members (gait 'gallop' | 'idle')
      function drawSteed(ctx, x, y, s, dir, phase, gait) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
        const cyc = phase * Math.PI * 2, k = gait === 'gallop' ? 1 : 0.06, bob = gait === 'gallop' ? -Math.abs(Math.sin(cyc)) * 8 : 0;
        ctx.fillStyle = 'rgba(15,10,14,0.26)'; ctx.beginPath(); ctx.ellipse(0, 0, 78, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, bob); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const leg = (hx, a, c) => { ctx.strokeStyle = c; ctx.lineWidth = 11; const kx = hx + Math.sin(a) * 22, fx = hx + Math.sin(a) * 30;
          ctx.beginPath(); ctx.moveTo(hx, -50); ctx.lineTo(kx, -26); ctx.lineTo(fx, -3 - bob); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(fx + 3, -3 - bob, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); };
        const sh = a => Math.sin(cyc + a) * 0.8 * k;
        leg(-40, sh(Math.PI * 0.5), INK); leg(44, sh(Math.PI * 1.5), INK);
        ctx.strokeStyle = '#3f230e'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-60, -78); ctx.quadraticCurveTo(-92, -70 + Math.sin(cyc * 2) * 8, -100, -40); ctx.stroke();
        ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        rrect(ctx, -66, -96, 128, 52, 26); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(36, -88); ctx.lineTo(66, -134); ctx.lineTo(86, -122); ctx.lineTo(62, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(84, -126, 22, 14, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3f230e'; ctx.beginPath(); ctx.moveTo(40, -92); ctx.quadraticCurveTo(52, -128, 66, -142); ctx.lineTo(60, -118); ctx.quadraticCurveTo(50, -100, 44, -86); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(82, -131, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(83.5, -131, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; rrect(ctx, -22, -98, 50, 34, 6); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.strokeRect(-18, -94, 42, 26);
        leg(-30, sh(0), '#78350f'); leg(52, sh(Math.PI), '#78350f');
        ctx.restore();
      }

      // 10. army_march
      function renderArmyMarch(ctx, p, t) {
        const sky = ctx.createLinearGradient(0, 0, 0, 650);
        sky.addColorStop(0, '#1e3a5f'); sky.addColorStop(0.55, '#d97757'); sky.addColorStop(1, '#fde68a');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(1520, 340, 88, 0, Math.PI * 2); ctx.fill();

        // Roman Aqueduct Parallax
        const p2 = (t * 55) % 160;
        ctx.fillStyle = '#c8b69e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(0, 420, W, 24);
        for (let x = -160; x < W + 200; x += 160) {
          const ax = x - p2;
          ctx.fillRect(ax, 444, 38, 175); ctx.strokeRect(ax, 444, 38, 175);
        }

        // Hills & Dusty Road
        ctx.fillStyle = '#658354'; ctx.fillRect(0, 580, W, 85);
        ctx.fillStyle = '#a6855c'; ctx.fillRect(0, 655, W, H - 655);
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 655); ctx.lineTo(W, 655); ctx.stroke();

        // 28 Pre-baked Marching Legionaries
        const bounce = Math.abs(Math.sin(t * Math.PI / 0.45)) * -5;
        ctx.save(); ctx.translate(0, bounce);
        for (let i = 0; i < 28; i++) {
          const row = i % 3;
          const sc = row === 0 ? 0.85 : row === 1 ? 1.12 : 1.4;
          const y = row === 0 ? 690 : row === 1 ? 780 : 895;
          const spd = row === 0 ? 95 : row === 1 ? 128 : 160;
          const span = W + 420;
          const sx = ((hash01(i * 19.3) * span + t * spd) % span + span) % span - 210;
          stamp(ctx, 'roman_march', (t * 10 + hash01(i * 7.1) * 8) % 8, sx, y, sc, false);
        }
        // Commander Marcus Hero
        drawPuppet(ctx, { x: lerp(380, 960, smoothstep(0, 4, t)), y: 950, scale: 2.05, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'angry', phase: (t * 1.45) % 1, mode: 'march' });
        ctx.restore();
      }

      // 11. battle_clash
      function renderBattleClash(ctx, p, t) {
        const impactT = 1.1;
        let zoom = 1, sx = 0, sy = 0;
        if (t >= impactT) {
          const dt = t - impactT;
          zoom = 1 + 0.12 * Math.exp(-dt * 4);
          const amp = dt < 0.7 ? 20 * (1 - dt / 0.7) : 2.5;
          sx = Math.sin(t * 78) * amp; sy = Math.cos(t * 64) * amp * 0.7;
        }
        ctx.save();
        ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);

        const sky = ctx.createLinearGradient(0, 0, 0, 640);
        sky.addColorStop(0, '#2b1024'); sky.addColorStop(0.5, '#9a3412'); sky.addColorStop(1, '#f59e0b');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#594731'; ctx.fillRect(0, 630, W, H - 630);
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 630); ctx.lineTo(W, 630); ctx.stroke();

        const cp = smoothstep(0, impactT, t);
        const mt = Math.max(0, t - impactT);

        // 42 Pre-baked Roman & Gaul Fighters
        for (let row = 0; row < 3; row++) {
          const y = row === 0 ? 675 : row === 1 ? 780 : 905;
          const sc = row === 0 ? 0.85 : row === 1 ? 1.15 : 1.42;
          for (let i = 0; i < 7; i++) {
            const push = mt > 0 ? Math.sin(mt * 5.5 + i) * 20 : 0;
            stamp(ctx, 'roman_fight', (t * 14 + i) % 8, lerp(-120 + i * 75, 450 + i * 68, cp) + push, y, sc, false);
            stamp(ctx, 'gaul_fight',  (t * 14 + i * 1.7) % 8, lerp(W + 120 - i * 75, 1470 - i * 68, cp) - push, y, sc, false);
          }
        }

        // Foreground Duel: Marcus vs Clodius
        const mode = mt > 0 ? 'slash' : 'march';
        drawPuppet(ctx, { x: lerp(260, 845, cp) + (mt > 0 ? Math.sin(mt * 7) * 16 : 0), y: 955, scale: 2.1, dir: 1, role: 'roman', weapon: 'sword', shield: true, cape: true, face: 'rage', phase: (t * 1.9) % 1, mode });
        drawPuppet(ctx, { x: lerp(W - 260, 1075, cp) - (mt > 0 ? Math.sin(mt * 7) * 16 : 0), y: 955, scale: 2.15, dir: -1, role: 'gaul', weapon: 'axe', shield: true, cape: true, face: 'rage', phase: (t * 1.9 + 0.4) % 1, mode });

        // Parabolic Arrows
        for (let i = 0; i < 24; i++) {
          const fromL = i % 2 === 0;
          const u = (t - hash01(i * 3.1) * 1.2) / 0.85;
          if (u < 0 || u > 1) continue;
          const ax = lerp(fromL ? 100 : W - 100, fromL ? 1200 + hash01(i * 7) * 550 : 170 + hash01(i * 7) * 550, u);
          const ay = 680 - Math.sin(u * Math.PI) * 260;
          ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(ax - (fromL ? 28 : -28), ay + 12); ctx.lineTo(ax, ay); ctx.stroke();
        }

        // Knocked-flying Rebel
        if (mt > 0.25) {
          const dt = (mt - 0.25) % 1.2;
          drawPuppet(ctx, { x: 1000 + dt * 620, y: 820 - dt * 580 + 550 * dt * dt, scale: 1.35, dir: -1, role: 'gaul', face: 'ko', phase: dt * 2, mode: 'tumble' });
        }

        if (mt > 0 && mt < 1.1) {
          drawStampBanner(ctx, p.clash_text || 'CLASH!', W / 2, 340, easeOutBack(clamp(mt / 0.22, 0, 1)), '#facc15', '#b91c1c', -0.07);
        }
        ctx.restore();
        drawCornerPortrait(ctx, 'king', t > 2.4 ? 'troll' : 'terrified', t > 2.4 ? (p.king_after || 'YOU: PERFECT!') : (p.king_before || 'YOU: HOLD!'), t);
      }

      // 12. battle_topdown [V2 RESTORED ORIGINAL DEMO — 380 UNITS + TIBER BRIDGE + 4 FIRE BARGES]
      const TOPDOWN_UNITS = (() => {
        const arr = [];
        const add = (fac, rows, cols, x0, y0, dx, dy, role) => {
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const id = arr.length;
            arr.push({
              id, fac, role,
              hx: x0 + c * dx + (hash01(id * 3.1) - 0.5) * 4,
              hy: y0 + r * dy + (hash01(id * 5.7) - 0.5) * 4,
              jit: hash01(id * 11.3) * 100,
              dieT: role === 'front' && hash01(id * 17.9) < (fac === 'gaul' ? 0.44 : 0.15) ? 0.5 + hash01(id * 23.1) * 2.5 : 99,
              rSpd: 190 + hash01(id * 29.7) * 210,
              rAng: (hash01(id * 37.3) - 0.5) * 0.85
            });
          }
        };
        add('roman', 6, 10, 560, 492, 22, 20, 'front');
        add('roman', 5, 11, 275, 310, 24, 22, 'reserve');
        add('roman', 5, 11, 275, 675, 24, 22, 'reserve');
        add('gaul',  6, 11, 1020, 490, 22, 20, 'front');
        add('gaul',  6, 12, 1280, 300, 24, 22, 'flank');
        add('gaul',  6, 12, 1280, 665, 24, 22, 'flank');
        return arr;
      })();

      // battle_topdown on open ground: params terrain "field" (or title / flank / ally_look / enemy_look, or a Napoleonic episode) -> grass, small hills,
      // a wood on the left, no river / bridge / fire barges; flank:true = a third red column comes out of the wood and swings behind the enemy line
      function renderBattleTopdownField(ctx, p, t) {
        const napo = globalThis.EMPIRE_ERA === 'napoleonic', eLook = p.enemy_look || (napo ? 'russian' : '');
        const RED = '#dc2626', EN = eLook === 'russian' || eLook === 'cossack' ? '#166534' : eLook ? '#1e3a8a' : '#166534';
        const meet = smoothstep(0.2, 1.7, t), flankU = p.flank ? smoothstep(0.8, 3.0, t) : 0, panic = p.flank ? smoothstep(2.9, 3.4, t) : 0;
        let sx = 0, sy = 0; if (t > 1.7 && t < 2.2) { const a = 9 * (1 - (t - 1.7) / 0.5); sx = Math.sin(t * 90) * a; sy = Math.cos(t * 77) * a; }
        ctx.save(); ctx.translate(sx, sy);
        const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1200); g.addColorStop(0, '#86a35f'); g.addColorStop(1, '#5d7344');
        ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
        // small hills (contour rings) + a dirt track
        [[1500, 330, 230, 120], [1420, 800, 260, 130], [560, 820, 210, 110], [980, 230, 180, 90]].forEach(([x, y, rx, ry]) => {
          for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(42,54,30,${0.28 - k * 0.07})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, rx - k * 55, ry - k * 30, 0.12, 0, Math.PI * 2); ctx.stroke(); } });
        ctx.strokeStyle = 'rgba(166,133,92,0.55)'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 960); ctx.quadraticCurveTo(900, 520, W + 20, 640); ctx.stroke();
        // the wood on the left edge
        for (let i = 0; i < 46; i++) { const x = 20 + hash01(i * 3.7) * 300, y = 120 + hash01(i * 8.1) * 420, r = 26 + hash01(i * 1.3) * 18;
          ctx.fillStyle = i % 3 ? '#2f5d2a' : '#3b6e31'; ctx.strokeStyle = 'rgba(20,30,15,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        // unit blocks (top view: dot = one company, white stroke = facing)
        const block = (cx, cy, cols, rows, col, face, jit) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const h = hash01(i * 7.1 + j * 3.3 + cx), ux = cx + (i - cols / 2) * 22 + (jit ? Math.sin(t * 9 + h * 20) * jit : 0), uy = cy + (j - rows / 2) * 22 + (jit ? Math.cos(t * 8 + h * 17) * jit : 0);
          const f = jit ? face + Math.sin(t * 6 + h * 30) * 2 : face;
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux + Math.cos(f) * 15, uy + Math.sin(f) * 15); ctx.stroke();
          ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(ux, uy, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } };
        const ax = lerp(560, 820, meet), ex = lerp(1360, 1080, meet);
        [[360, 8, 6], [600, 8, 6], [840, 8, 6]].forEach(([y, c, r]) => block(ax, y + 40, c, r, RED, 0, 0));
        [[360, 8, 6], [600, 8, 6], [840, 8, 6]].forEach(([y, c, r], k) => block(ex + (k === 1 ? 0 : 30), y + 40, c, r, EN, panic > 0.5 ? 0 : Math.PI, panic * 5));
        // clash smoke along the front
        if (t > 1.5) for (let i = 0; i < 10; i++) { const y = 280 + i * 70, a = (t * 0.8 + i * 0.13) % 1; ctx.fillStyle = `rgba(241,245,249,${(0.55 * (1 - a)).toFixed(3)})`; ctx.beginPath(); ctx.arc((ax + ex) / 2 + Math.sin(i) * 20, y - a * 30, 22 + a * 40, 0, Math.PI * 2); ctx.fill(); }
        if (p.flank) {   // out of the wood, around the top, behind the enemy line
          const P0 = [250, 330], P1 = [900, -60], P2 = [1640, 420], bez = u => [(1 - u) * (1 - u) * P0[0] + 2 * (1 - u) * u * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * (1 - u) * u * P1[1] + u * u * P2[1]];
          ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 9; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 80; ctx.beginPath(); ctx.moveTo(...P0);
          for (let u = 0; u <= Math.min(1, flankU + 0.12); u += 0.02) ctx.lineTo(...bez(u)); ctx.stroke(); ctx.setLineDash([]);
          if (flankU > 0.85) { const [hx, hy] = bez(1), [qx, qy] = bez(0.95), an = Math.atan2(hy - qy, hx - qx); ctx.fillStyle = '#fde047'; ctx.translate(hx, hy); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -20); ctx.lineTo(-14, 20); ctx.closePath(); ctx.fill(); }
          ctx.restore();
          if (flankU > 0) { const [fx, fy] = bez(flankU), [qx, qy] = bez(Math.max(0, flankU - 0.03)); block(fx, fy, 5, 4, RED, Math.atan2(fy - qy, fx - qx), 0); }
          if (panic > 0) for (let i = 0; i < 6; i++) { const x = ex + 60 + i * 30, y = 300 + i * 120; ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.font = `900 ${Math.round(40 * panic)}px ${FONT_UI}`; ctx.textAlign = 'center'; ctx.strokeText('!', x, y); ctx.fillText('!', x, y); }
        }
        ctx.restore();
        // HUD
        const aN = Math.round(lerp(+p.ally_count || 4200, (+p.ally_count || 4200) * 0.94, smoothstep(0, 4, t))), eN = Math.round(lerp(+p.enemy_count || 6000, (+p.enemy_count || 6000) * (p.flank ? 0.7 : 0.88), smoothstep(0, 4, t)));
        ctx.fillStyle = 'rgba(15, 17, 23, 0.9)'; ctx.strokeStyle = '#f0c249'; ctx.lineWidth = 4; rrect(ctx, 410, 24, 1100, 108, 18); ctx.fill(); ctx.stroke();
        ctx.font = `900 24px ${FONT_UI}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fca5a5'; ctx.fillText(`${p.ally_name || 'ALLY'}: ${aN.toLocaleString('en-US')}`, 444, 58);
        ctx.textAlign = 'right'; ctx.fillStyle = '#86efac'; ctx.fillText(`${p.enemy_name || 'ENEMY'}: ${eN.toLocaleString('en-US')}`, 1476, 58);
        ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; ctx.fillText(p.title || 'THE BATTLE', W / 2, 56);
        ctx.fillStyle = EN; rrect(ctx, 444, 78, 1032, 28, 10); ctx.fill(); ctx.fillStyle = RED; rrect(ctx, 444, 78, 1032 * aN / (aN + eN), 28, 10); ctx.fill();
        const late = p.flank ? t > 2.9 : t > 2.6;
        drawCornerPortrait(ctx, late ? (EN === '#166534' ? 'russian' : 'roman') : 'king', late ? 'terrified' : 'troll', late ? (p.enemy_cry || 'ENEMY: RUN!') : (p.ally_cry || 'YOU: ATTACK!'), t);
        if (p.stamp_text && t > 3.2) drawStampBanner(ctx, p.stamp_text, W / 2, 220, easeOutBack(clamp((t - 3.2) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
      }

      function renderBattleTopdown(ctx, p, t) {
        if (p.terrain === 'field' || p.flank || p.title || p.ally_look || p.enemy_look || globalThis.EMPIRE_ERA === 'napoleonic') return renderBattleTopdownField(ctx, p, t);
        const bargeT = 1.1, boomT = 2.0;
        const isRout = p.phase === 'rout' || t >= boomT;
        let sx = 0, sy = 0;
        if (t >= boomT && t < boomT + 0.85) {
          const amp = 18 * (1 - (t - boomT) / 0.85);
          sx = Math.sin(t * 85) * amp; sy = Math.cos(t * 72) * amp;
        }

        ctx.save(); ctx.translate(sx, sy);
        // Olive parchment grass + contour ovals
        const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200);
        g.addColorStop(0, '#7c945d'); g.addColorStop(1, '#5d7344');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(42, 54, 30, 0.22)'; ctx.lineWidth = 3;
        [[310, 260, 220, 125], [1560, 760, 260, 145], [1480, 230, 210, 115]].forEach(([ex, ey, rx, ry]) => {
          ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0.15, 0, Math.PI * 2); ctx.stroke();
        });

        // Dirt road + Winding Blue Tiber River + Stone Bridge
        ctx.fillStyle = '#bfa074'; ctx.fillRect(0, 482, W, 136);
        ctx.fillStyle = '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(815, -10); ctx.bezierCurveTo(760, 320, 845, 700, 785, H + 10);
        ctx.lineTo(985, H + 10); ctx.bezierCurveTo(1045, 700, 960, 320, 1015, -10);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = 'rgba(219, 234, 254, 0.58)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 24; i++) {
          const rx = 825 + hash01(i * 7.3) * 145;
          const ry = ((hash01(i * 13.1) * H + t * 145) % (H + 60)) - 30;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 34); ctx.stroke();
        }

        ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, 760, 466, 275, 168, 12); ctx.fill(); ctx.stroke();

        // 6 Purple Enemy Tents on Upper-Right Bank
        [[1470, 195], [1565, 225], [1655, 190], [1510, 290], [1610, 310], [1705, 275]].forEach(([tx, ty]) => {
          ctx.fillStyle = '#6b46c1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(tx - 34, ty + 24); ctx.lineTo(tx, ty - 30); ctx.lineTo(tx + 34, ty + 24); ctx.closePath();
          ctx.fill(); ctx.stroke();
        });

        // 380 Instanced Units
        const adv = smoothstep(boomT + 0.15, 4.0, t);
        for (const u of TOPDOWN_UNITS) {
          const dead = t >= u.dieT;
          let ux = u.hx, uy = u.hy;
          if (u.fac === 'roman') {
            if (!dead) ux += t < boomT ? (u.role === 'front' ? 48 : 22) * smoothstep(0, boomT, t) : (u.role === 'front' ? 48 : 22) + (u.role === 'front' ? 320 : 220) * adv;
          } else {
            if (!dead) {
              if (t < boomT) ux -= (u.role === 'front' ? 52 : 26) * smoothstep(0, boomT, t);
              else {
                const rdt = Math.max(0, t - boomT);
                ux += -(u.role === 'front' ? 52 : 26) + Math.cos(u.rAng) * u.rSpd * rdt;
                uy += Math.sin(u.rAng) * u.rSpd * rdt * 0.7;
              }
            }
          }
          if (ux < -20 || ux > W + 20) continue;
          if (dead) {
            ctx.fillStyle = u.fac === 'roman' ? 'rgba(185,28,28,0.32)' : 'rgba(107,70,193,0.32)';
            ctx.beginPath(); ctx.arc(ux, uy, 6, 0, Math.PI * 2); ctx.fill(); continue;
          }
          const dirX = u.fac === 'roman' ? 1 : (isRout ? 1 : -1);
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux + dirX * 16, uy); ctx.stroke();
          ctx.fillStyle = u.fac === 'roman' ? '#dc2626' : '#7c3aed'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(ux, uy, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // 4 Burning Ptolemy Fire Barges
        if (t >= bargeT) {
          const bp = clamp((t - bargeT) / (boomT - bargeT), 0, 1);
          ctx.save(); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 95;
          ctx.beginPath(); ctx.moveTo(895, H - 40); ctx.quadraticCurveTo(915, 360, 1520, 240); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
          [[865, H + 30, 1480, 210], [915, H + 80, 1550, 255], [880, H + 130, 1620, 225], [930, H + 180, 1540, 300]].forEach(([x0, y0, x1, y1], i) => {
            const u = smoothstep(0, 1, bp);
            const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * 910 + u * u * x1;
            const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * 340 + u * u * y1;
            ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(bx, by, 14 + Math.sin(t * 25 + i) * 4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
          });
        }

        // Fireballs on Camp
        if (t >= boomT) {
          [[1490, 215, 66], [1585, 245, 78], [1665, 220, 68]].forEach(([fx, fy, fr], i) => {
            ctx.fillStyle = 'rgba(220, 38, 38, 0.88)'; ctx.beginPath(); ctx.arc(fx, fy, fr + Math.sin(t * 22 + i) * 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(fx, fy, fr * 0.45, 0, Math.PI * 2); ctx.fill();
          });
        }
        ctx.restore();

        // Top Balance-of-Power HUD Bar
        const allyN = Math.round(lerp(p.ally_count || 4200, Math.round((p.ally_count || 4200) * 0.91), smoothstep(0, 4, t)));
        const enemyN = Math.round(t < boomT ? lerp(p.enemy_count || 6000, Math.round((p.enemy_count || 6000) * 0.86), t / boomT) : lerp(Math.round((p.enemy_count || 6000) * 0.86), Math.round((p.enemy_count || 6000) * 0.16), smoothstep(boomT, 4, t)));
        const ratio = allyN / (allyN + enemyN);
        ctx.fillStyle = 'rgba(15, 17, 23, 0.9)'; ctx.strokeStyle = '#f0c249'; ctx.lineWidth = 4;
        rrect(ctx, 410, 24, 1100, 108, 18); ctx.fill(); ctx.stroke();
        ctx.font = `900 24px ${FONT_UI}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fca5a5'; ctx.fillText(`${p.ally_name || 'ROME'}: ${allyN.toLocaleString('en-US')}`, 444, 58);
        ctx.textAlign = 'right'; ctx.fillStyle = '#d8b4fe'; ctx.fillText(`${p.enemy_name || 'REBELS'}: ${enemyN.toLocaleString('en-US')}`, 1476, 58);
        ctx.textAlign = 'center'; ctx.fillStyle = isRout ? '#4ade80' : '#fde047'; ctx.fillText(isRout ? 'TOTAL ROUT!' : 'BATTLE OF THE TIBER', W / 2, 56);
        ctx.fillStyle = '#7c3aed'; rrect(ctx, 444, 78, 1032, 28, 10); ctx.fill();
        ctx.fillStyle = '#dc2626'; rrect(ctx, 444, 78, 1032 * ratio, 28, 10); ctx.fill();

        drawCornerPortrait(ctx, isRout ? 'gaul' : 'envoy', isRout ? 'terrified' : 'troll', isRout ? (p.enemy_cry || 'ENEMY: RUN!') : (p.ally_cry || 'ALLY: FIRE!'), t);
        if (isRout && t > boomT + 0.3) {
          drawStampBanner(ctx, p.rout_text || 'TOTAL ROUT!', W / 2, 220, easeOutBack(clamp((t - boomT - 0.3) / 0.3, 0, 1)), '#7e22ce', '#fef08a', -0.06);
        }
      }

      // 13. village_market
      function renderVillageMarket(ctx, p, t) {
        const mood = p.mood || 'prosperous';
        const sky = ctx.createLinearGradient(0, 0, 0, 580);
        if (mood === 'famine') { sky.addColorStop(0, '#475569'); sky.addColorStop(1, '#94a3b8'); }
        else if (mood === 'riot') { sky.addColorStop(0, '#1f1218'); sky.addColorStop(1, '#9a3412'); }
        else { sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#fef9c3'); }
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

        // Buildings & Stalls
        for (let i = 0; i < 6; i++) {
          const bx = i * 330 - (t * 24) % 330;
          ctx.fillStyle = mood === 'famine' ? '#94a3b8' : '#f5ebe0'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.fillRect(bx + 20, 320, 280, 360); ctx.strokeRect(bx + 20, 320, 280, 360);
          ctx.fillStyle = mood === 'famine' ? '#475569' : '#c2410c';
          ctx.beginPath(); ctx.moveTo(bx + 6, 325); ctx.lineTo(bx + 160, 220); ctx.lineTo(bx + 314, 325); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 675, W, H - 675);

        // Pre-baked cheering citizens
        for (let i = 0; i < 8; i++) {
          stamp(ctx, 'citizen_cheer', (t * 10 + i * 1.3) % 8, 200 + i * 215, i % 2 === 0 ? 895 : 815, i % 2 === 0 ? 1.45 : 1.15, i % 2 === 1);
        }
        // Confetti
        if (mood === 'prosperous') {
          const cols = ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#ffffff'];
          for (let i = 0; i < 55; i++) {
            const cx = ((hash01(i * 11.3) * W + Math.sin(t * 3 + i) * 35) % W + W) % W;
            const cy = ((hash01(i * 19.7) * H + t * 180) % (H + 40)) - 20;
            ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(cx, cy, 12, 7);
          }
          drawStampBanner(ctx, 'EXCEEDS EXPECTATIONS', W / 2, 260, easeOutBack(clamp((t - 0.5) / 0.35, 0, 1)), '#15803d', '#fef08a', -0.05);
        }
      }

      // 14. time_transition
      function renderTimeTransition(ctx, p, t) {
        if (p.year_from != null && p.year_to != null && +p.year_to < +p.year_from) return renderTimeRewind(ctx, p, t);
        ctx.fillStyle = '#0f1117'; ctx.fillRect(0, 0, W, H);
        // Rotating golden hourglass
        ctx.save(); ctx.translate(W / 2, 340); ctx.rotate(smoothstep(0.5, 1.8, t) * Math.PI);
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-75, -100); ctx.lineTo(75, -100); ctx.lineTo(0, 0); ctx.lineTo(75, 100); ctx.lineTo(-75, 100); ctx.lineTo(0, 0); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();

        const yr = Math.round(lerp(+(p.year_from ?? 200), +(p.year_to ?? (+(p.year_from ?? 200) + 1)), smoothstep(0.6, 2.2, t)));
        ctx.fillStyle = '#fef08a'; ctx.font = `900 108px ${FONT_UI}`; ctx.textAlign = 'center';
        ctx.fillText(`YEAR ${yr}${globalThis.EMPIRE_ERA === 'napoleonic' ? '' : ' AD'}`, W / 2, 620);
        ctx.fillStyle = '#9ca3af'; ctx.font = `700 34px ${FONT_UI}`;
        ctx.fillText(p.subtitle || 'CHAPTER 2 · NEW FISCAL QUARTER', W / 2, 710);
      }
      // year_to < year_from: flashback. The counter runs backwards, the hourglass flips the other way, sepia tint, ◀◀ rewind marks
      function renderTimeRewind(ctx, p, t) {
        const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1150); g.addColorStop(0, '#4a3520'); g.addColorStop(1, '#1c130b');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(245,222,179,0.08)'; ctx.lineWidth = 2;   // old-film scratches
        for (let i = 0; i < 7; i++) { const x = ((i * 397 + Math.floor(t * 12) * 131) % W); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, H); ctx.stroke(); }
        ctx.save(); ctx.translate(W / 2, 340); ctx.rotate(Math.PI - smoothstep(0.5, 1.8, t) * Math.PI);
        ctx.fillStyle = '#d6a75c'; ctx.strokeStyle = INK_DARK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-75, -100); ctx.lineTo(75, -100); ctx.lineTo(0, 0); ctx.lineTo(75, 100); ctx.lineTo(-75, 100); ctx.lineTo(0, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef3c7'; const sand = smoothstep(0.6, 2.2, t);   // sand climbing back up
        ctx.beginPath(); ctx.moveTo(-60 * (1 - sand) - 10, 90); ctx.lineTo(60 * (1 - sand) + 10, 90); ctx.lineTo(0, 90 - 70 * (1 - sand)); ctx.closePath(); ctx.fill();
        ctx.restore();
        const blink = Math.floor(t * 3) % 2 === 0;
        ctx.fillStyle = '#f5deb3'; ctx.globalAlpha = blink ? 1 : 0.45;
        for (const sx of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sx * 300, 340); for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-k * 44 + 22, -40); ctx.lineTo(-k * 44 - 30, 0); ctx.lineTo(-k * 44 + 22, 40); ctx.closePath(); ctx.fill(); } ctx.restore(); }
        ctx.globalAlpha = 1;
        const yr = Math.round(lerp(+p.year_from, +p.year_to, smoothstep(0.6, 2.2, t)));
        ctx.fillStyle = '#f5deb3'; ctx.font = `900 108px ${FONT_UI}`; ctx.textAlign = 'center';
        ctx.fillText(`YEAR ${yr}${globalThis.EMPIRE_ERA === 'napoleonic' ? '' : ' AD'}`, W / 2, 620);
        ctx.fillStyle = '#c8a97a'; ctx.font = `700 34px ${FONT_UI}`;
        ctx.fillText(p.subtitle || 'REWIND', W / 2, 710);
        ctx.fillStyle = 'rgba(112,66,20,0.12)'; ctx.fillRect(0, 0, W, H);
      }
let baked = false;
export const G14 = { office_isekai: renderOfficeIsekai, throne_hall: renderThroneHall, council_office_split: renderCouncilSplit, empire_map: renderEmpireMap,
  stats_dashboard: renderStatsDashboard, king_meme_closeup: renderKingMeme, diplomacy_envoy: renderDiplomacy, crisis_decree: renderCrisisDecree, war_camp: renderWarCamp,
  army_march: renderArmyMarch, battle_clash: renderBattleClash, battle_topdown: renderBattleTopdown, village_market: renderVillageMarket, time_transition: renderTimeTransition };
export function render14(ctx, id, p, t) { if (!baked) { prebakeAll(); baked = true; } G14[id](ctx, p || {}, t); }
export { drawPuppet };
