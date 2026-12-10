// engine/scenes/packs/crisis_voyage_pack.mjs
// Empire Studio — from Gemini's "Tập 10 (Cảnh #91–#100)" page: real redraws of hidden template scenes (#91, #92, #93, #94, #95, #97, #98, #99, #100).
// Drawing code below is the page's code, unchanged, except one layout fix by Claude: in #99 the explorer stands at the
// bow instead of in front of the SPQR sail. Built-in texts can be replaced with params.texts.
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

        if (face === 'frozen') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(0, 0, R * 0.88, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.16, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL, ey, R * 0.05, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.05, 0, Math.PI * 2); ctx.fill();
          // Chattering teeth rectangle
          ctx.fillStyle = '#ffffff'; rRect(ctx, -R * 0.34, my - R * 0.06, R * 0.68, R * 0.24, R * 0.06); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          for (let k = -2; k <= 2; k++) { ctx.moveTo(k * R * 0.12, my - R * 0.06); ctx.lineTo(k * R * 0.12, my + R * 0.18); }
          ctx.stroke();
        } else if (face === 'tipsy') {
          ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
          ctx.beginPath(); ctx.ellipse(exL - R * 0.1, ey + R * 0.22, R * 0.18, R * 0.1, 0, 0, Math.PI * 2); ctx.ellipse(exR + R * 0.1, ey + R * 0.22, R * 0.18, R * 0.1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath(); ctx.arc(exL, ey, R * 0.13, 0, Math.PI * 1.4); ctx.stroke();
          ctx.beginPath(); ctx.arc(exR, ey, R * 0.13, Math.PI * 0.4, Math.PI * 1.8); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, my, R * 0.24, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'angry' || face === 'rage') {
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
        } else if (face === 'terrified' || face === 'panic' || face === 'jawdrop') {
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
        } else if (face === 'deadInside' || face === 'sus' || face === 'sad' || face === 'fine') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          if (face === 'fine') {
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(exL, ey, R * 0.16, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(exL, ey, R * 0.04, 0, Math.PI * 2); ctx.arc(exR, ey, R * 0.04, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(0, my - R * 0.02, R * 0.24, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey); ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey); ctx.stroke();
            ctx.beginPath(); ctx.arc(exL, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.arc(exR, ey + R * 0.06, R * 0.068, 0, Math.PI); ctx.fill();
            if (face === 'sad') { ctx.beginPath(); ctx.arc(0, my + R * 0.24, R * 0.22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
            else { ctx.beginPath(); ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.lineTo(R * 0.22, my + R * 0.08); ctx.stroke(); }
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

        if (role === 'plague') {
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3.8, R * 0.1);
          ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dir * R * 0.48, -R * 0.22); ctx.quadraticCurveTo(dir * R * 1.45, -R * 0.08, dir * R * 1.74, R * 0.32);
          ctx.quadraticCurveTo(dir * R * 1.15, R * 0.42, dir * R * 0.42, R * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(dir * R * 0.3, -R * 0.14, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
        } else if (role === 'roman' || role === 'explorer') {
          ctx.fillStyle = role === 'explorer' ? '#facc15' : '#dc2626';
          ctx.beginPath(); ctx.moveTo(-dir * R * 0.85, -R * 0.62); ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.9, -R * 0.92); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (role === 'bandit') {
          // Black highwayman eye mask + red bandana!
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(0, -R * 0.26, R * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b'; rRect(ctx, -R * 0.9, -R * 0.32, R * 1.8, R * 0.42, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-R * 0.25 + dir * 4, -R * 0.1, R * 0.12, 0, Math.PI * 2); ctx.arc(R * 0.28 + dir * 4, -R * 0.1, R * 0.12, 0, Math.PI * 2); ctx.fill();
        } else if (role === 'shady') {
          // Dark fedora pulled low for black market dealer!
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.56, R * 1.48, R * 0.24, -0.06 * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          rRect(ctx, -R * 0.82, -R * 1.38, R * 1.64, R * 0.84, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-R * 0.8, -R * 0.72, R * 1.6, R * 0.16);
        } else if (role === 'native') {
          // Colorful tropical feathered headband!
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(-R * 0.45, -R * 1.15, R * 0.18, R * 0.52, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(0, -R * 1.28, R * 0.18, R * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(R * 0.45, -R * 1.15, R * 0.18, R * 0.52, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d97706'; rRect(ctx, -R * 0.96, -R * 0.68, R * 1.92, R * 0.26, 6); ctx.fill(); ctx.stroke();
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

        if (pose === 'march' || pose === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * (pose === 'hop' ? 14 : 6);
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55; legB = -legA;
          armAng = -0.25 + Math.sin(cyc) * 0.25;
        } else if (pose === 'pass') {
          lean = Math.sin(cyc) * 0.22;
          armAng = -0.35 + Math.sin(cyc) * 0.65;
        } else if (pose === 'cheer' || pose === 'break') {
          bob = -Math.abs(Math.sin(cyc)) * 12;
          armAng = pose === 'break' ? -1.45 + Math.sin(cyc) * 0.3 : -2.3 + Math.sin(cyc * 2) * 0.25;
        } else if (pose === 'frozen') {
          bob = 0; legA = 0.1; legB = -0.1; armAng = -0.6;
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

        let col = tunicCol || '#b45309', shade = '#78350f';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'roman' || role === 'explorer') { col = '#b91c1c'; shade = '#7f1d1d'; }
        else if (role === 'plague' || role === 'shady' || role === 'bandit') { col = '#1e293b'; shade = '#0f172a'; }
        else if (role === 'native') { col = '#0d9488'; shade = '#115e59'; }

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

        if (role === 'roman' || role === 'explorer') {
          ctx.fillStyle = '#aeb4c2'; rRect(ctx, -torsoW * 0.75, -torsoH * 0.86, torsoW * 1.5, torsoH * 0.55, 8); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        } else if (role === 'king') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat });

        const lsY = -torsoH * 0.72;
        const hx = dir * 23 + Math.cos(armAng) * 13 * dir;
        const hy = lsY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.6;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, lsY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, Math.PI * 2); ctx.fill();

        if (weapon === 'bowl') {
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(hx + dir * 10, hy - 2, 16, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (weapon === 'bucket') {
          ctx.save(); ctx.translate(hx + dir * 12, hy + 4);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          rRect(ctx, -16, -14, 32, 28, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(-13, -12, 26, 8);
          ctx.restore();
        } else if (weapon === 'mug') {
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, hx - 8, hy - 18, 22, 26, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(hx + 3, hy - 18, 12, Math.PI, 0); ctx.fill(); ctx.stroke();
        } else if (weapon === 'tea') {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rRect(ctx, hx - 8, hy - 12, 20, 18, 4); ctx.fill(); ctx.stroke();
        } else if (weapon === 'dagger') {
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.35 * dir);
          ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(dir * 34, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'lantern') {
          ctx.save(); ctx.translate(hx + dir * 10, hy + 14);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.36)'; ctx.beginPath(); ctx.arc(0, 6, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rRect(ctx, -10, -8, 20, 26, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (weapon === 'scroll') {
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          rRect(ctx, hx - 9, hy - 14, 18, 28, 4); ctx.fill(); ctx.stroke();
        }

        ctx.restore();
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED SPRITES FOR PACK 10 (3 SHEETS × 10 FRAMES = 30 FRAMES)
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
        bakeSprite('bucket_pass', '1. Citizen Bucket Brigade Passing Water (10 frames)', (g, p) =>
          drawChar(g, { role: 'citizen', tunicCol: '#2563eb', weapon: 'bucket', face: 'panic', sweat: true, dir: 1, phase: p, pose: 'pass' })
        );
        bakeSprite('plague_patrol', '2. Quarantine Plague Doctor Patrol (10 frames)', (g, p) =>
          drawChar(g, { role: 'plague', weapon: 'lantern', dir: 1, phase: p, pose: 'hop' })
        );
        bakeSprite('bandit_hop', '3. Masked Highway Bandit Ambush Hop (10 frames)', (g, p) =>
          drawChar(g, { role: 'bandit', weapon: 'dagger', face: 'smug', dir: 1, phase: p, pose: 'hop' })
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
      // 4. TEN DETAILED SCENE RENDERERS (#91 TO #100)
      // =========================================================================
      const SCENES = [
        {
          num: 91, id: 'bread_line_ration', title: 'Xếp Hàng Phát Bánh Mì', tag: 'civ', dur: 4.5, col: '#b45309',
          en: 'An endless line of starving citizens waits with empty bowls for one single bread crumb!',
          vi: 'Hàng dài dân đói cầm bát trống xếp hàng chỉ để nhận đúng... một mẩu bánh mì tí hon!'
        },
        {
          num: 92, id: 'tavern_brawl', title: 'Ẩu Đả Quán Rượu', tag: 'civ', dur: 4.5, col: '#92400e',
          en: 'Mugs and chairs fly across the tavern as a tipsy guard spills the whole invasion plan!',
          vi: 'Cốc bia ghế gỗ bay tán loạn trong quán rượu khi tên lính say lỡ miệng lộ sạch mật kế hoạch!'
        },
        {
          num: 93, id: 'bandit_highway', title: 'Cướp Đường Cao Tốc', tag: 'civ', dur: 4.5, col: '#7c2d12',
          en: 'Masked highway bandits leap from cliff rocks straight onto your unguarded tax gold wagon!',
          vi: 'Bọn cướp bịt mặt nhảy thẳng từ vách đá xuống cướp gọn chiếc xe chở vàng thu thuế không lính bảo vệ!'
        },
        {
          num: 94, id: 'fire_city_bucket', title: 'Cháy Thành Chuyền Xô', tag: 'civ', dur: 4.5, col: '#dc2626',
          en: 'Citizens pass water buckets frantically while the Emperor sips tea calmly: "This is fine."',
          vi: 'Dân chúng hối hả chuyền xô nước dập đại hỏa hoạn trong khi Vua ung dung uống trà: "Ổn cả thôi!"'
        },
        {
          num: 95, id: 'plague_quarantine', title: 'Cách Ly Dịch Bệnh', tag: 'civ', dur: 4.5, col: '#15803d',
          en: 'City gates are nailed shut with red X marks as the Plague Doctor patrols the silent street!',
          vi: 'Cổng thành bị đóng ván kín mít với dấu X đỏ rực trong khi Bác Sĩ Mỏ Chim cầm đèn tuần tra!'
        },
        {
          num: 96, id: 'winter_freeze_camp', title: 'Bão Tuyết Đóng Băng', tag: 'civ', dur: 4.5, col: '#0369a1',
          en: 'A brutal blizzard drops temperatures to -32°C—freezing your whole army into ice cubes!',
          vi: 'Cơn bão tuyết kinh hoàng đẩy nhiệt độ xuống -32°C—đóng băng nguyên quân đoàn thành khối băng!'
        },
        {
          num: 97, id: 'slave_revolt_chains', title: 'Khởi Nghĩa Đứt Xiềng', tag: 'civ', dur: 4.5, col: '#b91c1c',
          en: 'Heavy iron chains snap apart dramatically in front of roaring rebellion flames—Spartacus rises!',
          vi: 'Sợi xiềng xích sắt nặng nề bị giật đứt tung trước ngọn lửa khởi nghĩa rực trời!'
        },
        {
          num: 98, id: 'black_market_alley', title: 'Chợ Đen Trong Ngõ Tối', tag: 'civ', dur: 4.5, col: '#4338ca',
          en: 'Inside a dim alley, a shady dealer opens his coat selling salt and iron at 500% markup!',
          vi: 'Trong con ngõ tối đèn nhấp nháy, gã chợ đen phanh áo bán muối và sắt với giá cắt cổ gấp 5 lần!'
        },
        {
          num: 99, id: 'ocean_storm_voyage', title: 'Thuyền Vượt Bão Biển', tag: 'sea', dur: 4.5, col: '#1e3a8a',
          en: 'Your flagship pitches wildly through towering ocean storm waves and blinding lightning!',
          vi: 'Chiến hạm chao đảo dữ dội giữa những con sóng bão khổng lồ và sấm sét chớp giật trên biển khơi!'
        },
        {
          num: 100, id: 'new_land_flag_plant', title: 'Cắm Cờ Vùng Đất Mới', tag: 'sea', dur: 4.5, col: '#0284c7',
          en: 'You plant the SPQR flag claiming "uninhabited land"—locals stare: "Bro, we literally live here!"',
          vi: 'Bạn hiên ngang cắm cờ SPQR tuyên bố "vùng đất hoang"—dân bản địa đứng ngay cạnh ngơ ngác nhìn!'
        }
      ];

      const RENDERERS = {
        // #91: bread_line_ration (Gray Ration Square + Endless Queue with Bowls + Tiny Soup Pot Handing Out 1 Crumb!)
        91(ctx, lt) {
          ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, W, 640);
          ctx.fillStyle = '#475569'; ctx.fillRect(0, 640, W, 440);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(W, 640); ctx.stroke();

          // Ration Booth Sign: "DAILY RATION: 1 CRUMB / FAMILY"
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 1290, 290, 490, 440, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 1235, 115, 595, 130, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('IMPERIAL RATION OFFICE', 1532, 168);
          ctx.fillStyle = '#f87171'; ctx.font = `800 24px ${FONT}`; ctx.fillText('LIMIT: 1 TINY CRUMB PER FAMILY', 1532, 214);

          // Tiny Comical Soup Pot on Counter + Guard handing out 1 microscopic bread dot!
          drawChar(ctx, { x: 1560, y: 690, scale: 2.05, dir: -1, role: 'roman', face: 'deadInside', phase: lt });
          ctx.fillStyle = '#92400e'; rRect(ctx, 1270, 580, 530, 180, 10); ctx.fill(); ctx.stroke();
          // Tiny metal soup pot
          ctx.fillStyle = '#334155'; rRect(ctx, 1350, 520, 110, 66, 12); ctx.fill(); ctx.stroke();

          // Endless Line of 7 Sad Citizens holding empty wooden bowls shuffling forward!
          for (let i = 0; i < 7; i++) {
            const cx = 130 + i * 165 + Math.sin(lt * 2 + i) * 6;
            drawChar(ctx, { x: cx, y: 835 + (i % 2) * 14, scale: 1.85, dir: 1, role: 'citizen', tunicCol: i % 2 === 0 ? '#57534e' : '#78716c', weapon: 'bowl', face: 'sad', phase: lt * 0.8 + i * 0.2 });
          }

          // Zoomed Magnifier Bubble showing the single microscopic bread crumb!
          const zp = popEase(clamp((lt - 0.8) / 0.35, 0, 1));
          ctx.save(); ctx.translate(1050, 315); ctx.scale(zp, zp);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, -10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('1 FULL RATION', 0, 54);
          ctx.restore();

          drawBubble(ctx, 640, 490, 'Wait... I waited 4 hours for THIS?!', popEase(clamp((lt - 1.5) / 0.3, 0, 1)), 'down', 520);
          drawStamp(ctx, 'FOOD SHORTAGE! 🍞▼', 520, 155, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#b45309', '#fef08a', -0.04);
        },

        // #92: tavern_brawl (Warm Wooden Tavern + Flying Beer Mugs & Chairs + Tipsy Guard Spilling Secret Invasion Plan!)
        92(ctx, lt) {
          ctx.fillStyle = '#3b2012'; ctx.fillRect(0, 0, W, 710);
          ctx.fillStyle = '#5c331c'; ctx.fillRect(0, 710, W, 370);
          // Wooden tavern barrels along back wall
          [220, 410, 1520, 1710].forEach(bx => {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
            rRect(ctx, bx - 64, 480, 128, 175, 22); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#475569'; ctx.fillRect(bx - 64, 520, 128, 14); ctx.fillRect(bx - 64, 595, 128, 14);
          });

          // Wooden Tavern Sign
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
          rRect(ctx, 680, 56, 560, 84, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('🍺 THE DRUNKEN EAGLE', W / 2, 112);

          // Left side: Chaotic Cartoon Tavern Brawl with flying beer mugs & wooden chairs!
          drawChar(ctx, { x: 340 + Math.sin(lt * 14) * 28, y: 845, scale: 2.1, dir: 1, role: 'citizen', tunicCol: '#b45309', weapon: 'mug', face: 'rage', phase: lt * 3, pose: 'hop' });
          drawChar(ctx, { x: 640 - Math.sin(lt * 14) * 28, y: 845, scale: 2.1, dir: -1, role: 'citizen', tunicCol: '#15803d', face: 'angry', phase: lt * 3 + 0.5, pose: 'hop' });

          // Flying spinning beer mugs & wooden stool arching across tavern!
          [0, 1, 2].forEach(i => {
            const u = (lt * 0.95 + i * 0.33) % 1;
            const fx = lerp(260, 1080, u), fy = 590 - Math.sin(u * Math.PI) * 290;
            ctx.save(); ctx.translate(fx, fy); ctx.rotate(u * 9);
            ctx.fillStyle = i === 1 ? '#78350f' : '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, -22, -26, 44, 52, 6); ctx.fill(); ctx.stroke();
            ctx.restore();
          });

          // Right side: Tipsy Roman Guard leaning on bar spilling SECRET INVASION PLANS to sneaky spy!
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1060, 685, 760, 175, 14); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 1260, y: 745, scale: 2.15, dir: 1, role: 'roman', weapon: 'mug', face: 'tipsy', phase: lt * 1.2, pose: 'sit' });
          drawChar(ctx, { x: 1620, y: 745, scale: 2.15, dir: -1, role: 'shady', weapon: 'scroll', face: 'troll', phase: lt, pose: 'sit' });

          drawBubble(ctx, 1340, 390, '*Hic!* We attack Gaul at 5 AM Tuesday!', popEase(clamp((lt - 0.55) / 0.3, 0, 1)), 'down', 560);
          drawBubble(ctx, 1620, 290, 'Fascinating... writing that down!', popEase(clamp((lt - 1.8) / 0.3, 0, 1)), 'down', 480);

          drawStamp(ctx, 'TAVERN INTEL LEAK! 🍺💥', 490, 235, popEase(clamp((lt - 0.9) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.06);
        },

        // #93: bandit_highway (Rocky Mountain Canyon + Pre-baked Masked Bandits Leaping onto Gold Tax Wagon!)
        93(ctx, lt) {
          const leap = smooth(0.4, 1.5, lt);
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, '#c2410c'); sky.addColorStop(1, '#fde68a');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

          // Towering Canyon Cliffs on Left & Right
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, 660); ctx.lineTo(0, 140); ctx.lineTo(410, 220); ctx.lineTo(540, 660); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(W, 660); ctx.lineTo(W, 120); ctx.lineTo(1480, 240); ctx.lineTo(1360, 660); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Dusty Highway Floor
          ctx.fillStyle = '#c2a278'; ctx.fillRect(0, 650, W, 430);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();

          // Unguarded Imperial Gold Tax Wagon stuck in center of canyon!
          ctx.save(); ctx.translate(W / 2, 795);
          ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, -230, -170, 460, 145, 14); ctx.fill(); ctx.stroke();
          // Overflowing gold chest on top of wagon
          ctx.fillStyle = '#facc15';
          for (let g = 0; g < 6; g++) { ctx.beginPath(); ctx.arc(-115 + g * 46, -180, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          ctx.fillStyle = '#fef08a'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR TAX GOLD', 0, -82);
          // Wheels
          [-140, 140].forEach(wx => {
            ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(wx, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.restore();

          // Terrified Driver waving white surrender flag
          drawChar(ctx, { x: 1210, y: 840, scale: 2.0, dir: -1, role: 'citizen', tunicCol: '#475569', face: 'terrified', sweat: true, phase: lt * 3, pose: 'cheer' });

          // 4 Pre-baked Masked Bandits leaping dramatically down from canyon rocks onto wagon!
          [
            { x0: 260, y0: 245, x1: 680, y1: 830, flip: false },
            { x0: 360, y0: 260, x1: 840, y1: 645, flip: false },
            { x0: 1620, y0: 260, x1: 1120, y1: 645, flip: true },
            { x0: 1520, y0: 270, x1: 1380, y1: 835, flip: true }
          ].forEach((b, i) => {
            const bx = lerp(b.x0, b.x1, leap);
            const by = lerp(b.y0, b.y1, leap) - Math.sin(leap * Math.PI) * 180;
            stamp(ctx, 'bandit_hop', lt * 14 + i * 2, bx, by, 1.48, b.flip);
          });

          drawBubble(ctx, 640, 420, 'HAND OVER THE TAX REVENUE!!', popEase(clamp((lt - 1.2) / 0.28, 0, 1)), 'down', 490);
          drawStamp(ctx, 'HIGHWAY ROBBERY! -120 GOLD 🎭', W / 2, 155, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #94: fire_city_bucket (Blazing City Fire + Pre-baked Bucket Brigade Chain + Emperor "THIS IS FINE." Tea Meme!)
        94(ctx, lt) {
          // Fiery Orange Inferno Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 680);
          sky.addColorStop(0, '#450a0a'); sky.addColorStop(0.5, '#b91c1c'); sky.addColorStop(1, '#f97316');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 680);

          // Burning Roman Insulae Buildings in background!
          [160, 560, 960, 1460].forEach((bx, i) => {
            ctx.fillStyle = '#29201b'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.fillRect(bx - 135, 290 + (i % 2) * 55, 270, 400); ctx.strokeRect(bx - 135, 290 + (i % 2) * 55, 270, 400);
            const fl = Math.sin(lt * 20 + i * 2) * 18;
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.moveTo(bx - 125, 340); ctx.quadraticCurveTo(bx - 40, 120 + fl, bx, 100 - fl); ctx.quadraticCurveTo(bx + 60, 140 - fl, bx + 125, 340); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.moveTo(bx - 70, 340); ctx.quadraticCurveTo(bx, 185 - fl, bx + 70, 340); ctx.closePath(); ctx.fill();
          });

          // Cobblestone Street
          ctx.fillStyle = '#44403c'; ctx.fillRect(0, 680, W, 400);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

          // 6 Pre-baked Citizens frantically forming a Bucket Brigade passing water buckets!
          for (let i = 0; i < 6; i++) {
            stamp(ctx, 'bucket_pass', lt * 16 + i * 1.8, 175 + i * 195, 845, 1.48, false);
          }
          // Water splash arcs leaping between buckets!
          for (let w = 0; w < 5; w++) {
            const u = (lt * 2.4 + w * 0.2) % 1;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(lerp(220 + w * 195, 380 + w * 195, u), 705 - Math.sin(u * Math.PI) * 75, 11, 0, Math.PI * 2); ctx.fill();
          }

          // RIGHT FOREGROUND: Emperor sitting calmly at tiny cafe table surrounded by flames sipping tea: "This is fine."
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1455, 735, 340, 145, 12); ctx.fill(); ctx.stroke();
          drawChar(ctx, { x: 1625, y: 810, scale: 2.2, dir: -1, role: 'king', cape: true, weapon: 'tea', face: 'fine', phase: lt, pose: 'sit' });

          drawBubble(ctx, 1620, 445, 'This is fine. ☕🔥', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 360);
          drawStamp(ctx, 'GREAT FIRE OF ROME! 🔥🪣', 620, 165, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.04);
        },

        // #95: plague_quarantine (Boarded City Gate + Giant Red X + "QUARANTINE" + Pre-baked Plague Doctor Patrol!)
        95(ctx, lt) {
          // Eerie Sickly Green-Gray Foggy Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 660);
          sky.addColorStop(0, '#0f172a'); sky.addColorStop(1, '#365314');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 660);
          ctx.fillStyle = '#3f3f46'; ctx.fillRect(0, 660, W, 420);

          // Stone City Wall & Massive Closed Arched Gate
          ctx.fillStyle = '#78716c'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.fillRect(0, 160, W, 520); ctx.strokeRect(-4, 160, W + 8, 520);
          ctx.fillStyle = '#451a03';
          ctx.beginPath(); ctx.moveTo(640, 680); ctx.lineTo(640, 390); ctx.arc(W / 2, 390, 320, Math.PI, 0); ctx.lineTo(1280, 680); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Nailed Wooden Quarantine Planks across gate + Bright Red Painted Warning X!
          ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.save(); ctx.translate(W / 2, 480); ctx.rotate(0.12); rRect(ctx, -380, -28, 760, 56, 6); ctx.fill(); ctx.stroke(); ctx.restore();
          ctx.save(); ctx.translate(W / 2, 515); ctx.rotate(-0.14); rRect(ctx, -380, -28, 760, 56, 6); ctx.fill(); ctx.stroke(); ctx.restore();

          // Big Red Painted Plague Cross (X) on Gate!
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 28; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(810, 340); ctx.lineTo(1110, 610); ctx.moveTo(1110, 340); ctx.lineTo(810, 610); ctx.stroke();

          // Yellow Hazard Sign: "QUARANTINE · STAY HOME"
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
          rRect(ctx, 640, 185, 640, 96, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7f1d1d'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('☣ QUARANTINE ZONE ☣', W / 2, 248);

          // Pre-baked Plague Doctor patrolling back & forth with glowing lantern!
          const docX = lerp(240, 1680, smooth(0, 4.4, lt));
          stamp(ctx, 'plague_patrol', lt * 12, docX, 855, 2.05, false);

          // Drifting Toxic Green Fog Wisps
          for (let f = 0; f < 8; f++) {
            const fx = ((f * 290 + lt * 75) % (W + 320)) - 160;
            ctx.fillStyle = 'rgba(132, 204, 22, 0.16)';
            ctx.beginPath(); ctx.ellipse(fx, 810 + Math.sin(lt * 2 + f) * 28, 220, 65, 0, 0, Math.PI * 2); ctx.fill();
          }

          drawStamp(ctx, 'CITY LOCKDOWN! (WORK FROM HOME)', W / 2, 118, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#15803d', '#fef08a', -0.03);
        },

        // #96: winter_freeze_camp (Howling Blizzard -> Thermometer Drops to -32°C -> Soldiers Frozen Solid in Ice Cubes!)
        96(ctx, lt, P = {}) {
          // optional: enemy_look "russian" (the frozen ones are Russians in green, no red soldiers), temp_text (replaces the -32°C target), stamp_text
          const RU = P.enemy_look === 'russian' && globalThis.EMPIRE_DRAW_SOLDIER, tTo = P.temp_text ? parseInt(String(P.temp_text).replace(/[^-0-9]/g, ''), 10) : -32;
          const temp = Math.round(lerp(4, isNaN(tTo) ? -32 : tTo, smooth(0.2, 2.8, lt)));
          const frozen = lt >= 1.55;

          // Icy Blue Blizzard Sky & Snowdrifts
          const sky = ctx.createLinearGradient(0, 0, 0, 660);
          sky.addColorStop(0, '#0f172a'); sky.addColorStop(0.55, '#1e3a8a'); sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 660);
          ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 660, W, 420);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 660); ctx.lineTo(W, 660); ctx.stroke();

          // Snow-covered Roman Camp Tents
          [320, 1480].forEach(tx => {
            ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(tx - 160, 675); ctx.lineTo(tx, 435); ctx.lineTo(tx + 160, 675); ctx.closePath(); ctx.fill(); ctx.stroke();
          });

          // 3 Roman Soldiers shivering furiously -> ENCASED SOLID IN TRANSLUCENT BLUE ICE CUBES!
          const iceGrow = smooth(1.2, 2.2, lt);
          [560, 960, 1360].forEach((sx, i) => {
            const shiv = frozen ? 0 : Math.sin(lt * 55 + i) * 7;
            if (RU) globalThis.EMPIRE_DRAW_SOLDIER(ctx, { x: sx + shiv, y: 835, scale: 2.1, dir: i === 2 ? -1 : 1, role: 'russian', face: 'terrified', sweat: false, phase: 0, pose: 'idle' });
            else drawChar(ctx, { x: sx + shiv, y: 835, scale: 2.1, dir: i === 2 ? -1 : 1, role: i === 1 ? 'king' : 'roman', cape: i === 1, face: 'frozen', phase: 0, pose: 'frozen' });

            // Translucent Blue Ice Cube enclosing each soldier!
            if (iceGrow > 0.02) {
              ctx.save(); ctx.translate(sx, 850); ctx.scale(1, iceGrow);
              ctx.fillStyle = 'rgba(125, 211, 252, 0.56)';
              ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 7;
              rRect(ctx, -110, -355, 220, 360, 18); ctx.fill(); ctx.stroke();
              // Shiny diagonal ice highlight reflection
              ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
              ctx.beginPath(); ctx.moveTo(-88, -330); ctx.lineTo(-30, -330); ctx.lineTo(-92, -160); ctx.lineTo(-92, -230); ctx.closePath(); ctx.fill();
              ctx.restore();
            }
          });

          // Giant Animated Thermometer on Left plunging to -32°C!
          ctx.save(); ctx.translate(155, 390);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, -32, -230, 64, 340, 32); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 130, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          const mercH = lerp(240, 48, smooth(0.2, 2.8, lt));
          ctx.fillStyle = '#0284c7';
          rRect(ctx, -14, 110 - mercH, 28, mercH, 12); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 130, 38, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
          ctx.strokeText(`${temp}°C`, 0, 235); ctx.fillText(`${temp}°C`, 0, 235);
          ctx.restore();

          // Howling Slanted Snowflakes
          ctx.fillStyle = '#ffffff';
          for (let s = 0; s < 85; s++) {
            const fx = ((hash01(s * 7.3) * W - lt * 640) % W + W) % W;
            const fy = ((hash01(s * 13.1) * H + lt * 380) % H);
            ctx.beginPath(); ctx.arc(fx, fy, 4 + (s % 4), 0, Math.PI * 2); ctx.fill();
          }

          drawStamp(ctx, P.stamp_text || 'WINTER ATTRITION: -32°C! ❄️🧊', W / 2 + 80, 155, popEase(clamp((lt - 0.5) / 0.3, 0, 1)), '#0369a1', '#fef08a', -0.04);
        },

        // #97: slave_revolt_chains (Roaring Rebellion Flames + Giant Iron Chains Snapping Apart + Spartacus!)
        97(ctx, lt) {
          const snapT = 1.45, snapped = lt >= snapT;
          let sx = 0, sy = 0;
          if (snapped && lt < snapT + 0.4) {
            const a = 24 * (1 - (lt - snapT) / 0.4);
            sx = Math.sin(lt * 105) * a; sy = Math.cos(lt * 95) * a;
          }
          ctx.save(); ctx.translate(sx, sy);

          // Dramatic Blazing Crimson Rebellion Sky
          const bg = ctx.createRadialGradient(W / 2, 620, 120, W / 2, 540, 1200);
          bg.addColorStop(0, '#ea580c'); bg.addColorStop(0.55, '#991b1b'); bg.addColorStop(1, '#1c070b');
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

          // Giant Roaring Stylized Flames Silhouetted Across Bottom!
          for (let f = 0; f < 10; f++) {
            const fx = f * 220, fl = Math.sin(lt * 16 + f * 1.4) * 35;
            ctx.fillStyle = f % 2 === 0 ? 'rgba(249, 115, 22, 0.72)' : 'rgba(250, 204, 21, 0.48)';
            ctx.beginPath(); ctx.moveTo(fx - 130, H); ctx.quadraticCurveTo(fx, 440 + fl, fx + 130, H); ctx.closePath(); ctx.fill();
          }

          // Crowd of Rebel Fighters cheering on both sides
          [260, 480, 1440, 1660].forEach((cx, i) => {
            stamp(ctx, 'bandit_hop', lt * 14 + i * 2, cx, 855, 1.45, i >= 2);
          });

          // Heroic Rebel Leader (Spartacus!) in Center Breaking Massive Iron Chains!
          drawChar(ctx, { x: W / 2, y: 845, scale: 2.75, dir: 1, role: 'citizen', tunicCol: '#78350f', face: 'rage', phase: lt * 2, pose: 'break' });

          // GIANT IRON CHAIN LINK ACROSS FOREGROUND -> SNAPS IN TWO WITH YELLOW SPARK BURST AT 1.45s!
          const gap = snapped ? smooth(snapT, snapT + 0.6, lt) * 320 : 0;
          const strain = !snapped ? Math.sin(lt * 45) * 6 : 0;
          const drawChainSide = (startX, dir) => {
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 18;
            for (let k = 0; k < 5; k++) {
              const cx = startX + dir * (k * 84) + strain;
              ctx.save(); ctx.translate(cx, 545 + (snapped ? k * 14 : 0)); ctx.rotate(snapped ? dir * 0.12 : 0);
              ctx.strokeStyle = INK; ctx.lineWidth = 28; rRect(ctx, -38, -22, 76, 44, 22); ctx.stroke();
              ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 14; rRect(ctx, -38, -22, 76, 44, 22); ctx.stroke();
              ctx.restore();
            }
          };
          drawChainSide(W / 2 - 42 - gap, -1);
          drawChainSide(W / 2 + 42 + gap, 1);

          if (snapped) {
            const st = lt - snapT;
            if (st < 0.55) {
              // Comic Spark Starburst at Snap Point!
              const sp = popEase(clamp(st / 0.18, 0, 1));
              ctx.save(); ctx.translate(W / 2, 545); ctx.scale(sp, sp);
              ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
              ctx.beginPath();
              for (let i = 0; i < 16; i++) {
                const rad = i % 2 === 0 ? 155 : 72, ang = (i / 16) * Math.PI * 2;
                if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
                else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
              }
              ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.restore();
            }
            drawStamp(ctx, 'REVOLT! CHAINS BROKEN! ⛓️💥', W / 2, 185, popEase(clamp(st / 0.28, 0, 1)), '#dc2626', '#fef08a', -0.05);
          }
          ctx.restore();
        },

        // #98: black_market_alley (Dark Brick Alley + Flickering Streetlamp + Shady Coat Dealer Selling Salt at 500%!)
        98(ctx, lt) {
          // Dark Purple-Navy Midnight Brick Alley
          ctx.fillStyle = '#090d1a'; ctx.fillRect(0, 0, W, 720);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 720, W, 360);
          ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3;
          for (let y = 0; y < 720; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

          // Flickering Brass Streetlamp Pool on Left-Center
          const flicker = Math.sin(lt * 27) > -0.75 ? 1 : 0.35;
          ctx.fillStyle = '#334155'; ctx.fillRect(340, 140, 26, 595);
          const lg = ctx.createRadialGradient(353, 185, 18, 353, 480, 440);
          lg.addColorStop(0, `rgba(254, 240, 138, ${(0.52 * flicker).toFixed(2)})`);
          lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(353, 420, 460, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(353, 185, 24, 0, Math.PI * 2); ctx.fill();

          // Shady Black-Market Stall & Trench-Coat Dealer flashing contraband goods!
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rRect(ctx, 1020, 560, 620, 225, 14); ctx.fill(); ctx.stroke();

          // Contraband Items displayed with outrageous 500% markup tags!
          [
            { x: 1150, lbl: 'SALT', price: '500 GOLD', col: '#f8fafc' },
            { x: 1330, lbl: 'IRON', price: '800 GOLD', col: '#94a3b8' },
            { x: 1510, lbl: 'PIZZA', price: '999 GOLD', col: '#facc15' }
          ].forEach(it => {
            ctx.fillStyle = it.col; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rRect(ctx, it.x - 44, 495, 88, 65, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `900 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(it.lbl, it.x, 536);
            // Red price tag
            ctx.fillStyle = '#dc2626'; rRect(ctx, it.x - 62, 438, 124, 42, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = `900 18px ${FONT}`; ctx.fillText(it.price, it.x, 466);
          });

          // Shady Dealer on Right + Desperate Buyer on Left!
          drawChar(ctx, { x: 1330, y: 650, scale: 2.15, dir: -1, role: 'shady', face: 'troll', phase: lt * 1.4 });
          drawChar(ctx, { x: 660, y: 845, scale: 2.25, dir: 1, role: 'king', cape: true, face: 'terrified', sweat: true, phase: lt });

          drawBubble(ctx, 1340, 290, 'Psst... wanna buy 1 gram of salt?', popEase(clamp((lt - 0.35) / 0.3, 0, 1)), 'down', 500);
          drawBubble(ctx, 640, 440, '500 GOLD?! That is highway robbery!', popEase(clamp((lt - 1.65) / 0.3, 0, 1)), 'down', 540);

          drawStamp(ctx, 'BLACK MARKET: +500% MARKUP 🕶️', W / 2, 135, popEase(clamp((lt - 0.7) / 0.3, 0, 1)), '#4338ca', '#fef08a', -0.04);
        },

        // #99: ocean_storm_voyage (Opening of Exploration Pack! Pitching Sailing Ship + Towering Waves + Lightning!)
        99(ctx, lt) {
          const strike = (lt >= 1.1 && lt < 1.32) || (lt >= 2.8 && lt < 3.02);
          // Dark Furious Ocean Storm Sky
          const sky = ctx.createLinearGradient(0, 0, 0, 620);
          sky.addColorStop(0, strike ? '#475569' : '#050914'); sky.addColorStop(1, '#1e293b');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);

          // Jagged Lightning Bolt cracking down into ocean!
          if (strike) {
            const lx = lt < 2 ? 1420 : 480;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 15; ctx.lineJoin = 'miter';
            ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx - 55, 190); ctx.lineTo(lx + 45, 290); ctx.lineTo(lx - 70, 540); ctx.stroke();
          }

          // Background Storm Waves
          const drawWave = (yBase, amp, freq, spd, col) => {
            ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
            for (let x = 0; x <= W; x += 40) ctx.lineTo(x, yBase + Math.sin(x * freq + lt * spd) * amp);
            ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
          };
          drawWave(565, 32, 0.008, 4.2, '#1e3a8a');

          // PITCHING ROMAN EXPLORER FLAGSHIP rocking wildly up and down on waves!
          const pitch = Math.sin(lt * 3.6) * 0.24;
          const bobY = 635 + Math.cos(lt * 3.6) * 48;
          ctx.save(); ctx.translate(W / 2, bobY); ctx.rotate(pitch);
          // Tall wooden mast & billowing crimson SPQR sail
          ctx.fillStyle = '#451a03'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.fillRect(-16, -340, 32, 310); ctx.strokeRect(-16, -340, 32, 310);
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.moveTo(-12, -315); ctx.quadraticCurveTo(225, -210 + Math.sin(lt * 10) * 14, 155, -85); ctx.lineTo(-12, -95); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR', 78, -185);
          // Panicking Emperor & Explorer clinging to deck!
          drawChar(ctx, { x: -115, y: -32, scale: 1.55, dir: 1, role: 'king', face: 'terrified', sweat: true, phase: lt * 2 });
          drawChar(ctx, { x: 245, y: -32, scale: 1.55, dir: -1, role: 'explorer', face: 'panic', sweat: true, phase: lt * 2 });   // (Claude) at the bow, not in front of the SPQR sail
          // Sturdy Wooden Galley Hull
          ctx.fillStyle = '#78350f'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(-285, -45); ctx.lineTo(295, -45); ctx.lineTo(345, -95); ctx.lineTo(235, 85); ctx.lineTo(-225, 85); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Towering Foreground Crashing Waves + White Sea Spray
          drawWave(715, 42, 0.009, 5.4, '#1d4ed8');
          drawWave(845, 48, 0.011, 6.8, '#0f2862');

          // Driving Slanted Rain Streaks
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)'; ctx.lineWidth = 3.5;
          for (let r = 0; r < 60; r++) {
            const rx = ((hash01(r * 9.3) * W - lt * 580) % W + W) % W, ry = ((hash01(r * 13.7) * H + lt * 1250) % H);
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 22, ry + 56); ctx.stroke();
          }

          drawStamp(ctx, 'UNCHARTED STORM SEAS! ⛵⚡', W / 2, 155, popEase(clamp((lt - 0.35) / 0.3, 0, 1)), '#1e3a8a', '#fef08a', -0.04);
        },

        // #100: new_land_flag_plant (Sunny Tropical Beach + Explorer Planting Giant SPQR Flag + Deadpan Locals "BRO WE LIVE HERE!")
        100(ctx, lt) {
          const plantT = 0.9, planted = lt >= plantT;

          // Bright Tropical Turquoise Sky & Ocean
          const sky = ctx.createLinearGradient(0, 0, 0, 520);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 520);
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(320, 175, 76, 0, Math.PI * 2); ctx.fill();

          // Calm turquoise sea + anchored Roman ship on left horizon
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(0, 480, W, 200);
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(110, 505); ctx.lineTo(260, 505); ctx.lineTo(235, 535); ctx.lineTo(135, 535); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(185, 420); ctx.lineTo(245, 485); ctx.lineTo(185, 495); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Golden Sandy Tropical Beach & Lush Palm Trees on Right!
          ctx.fillStyle = '#fde047'; ctx.fillRect(0, 645, W, 435);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 645); ctx.lineTo(W, 645); ctx.stroke();

          // Two swaying palm trees on right
          [1480, 1740].forEach((px, i) => {
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 24; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(px, 680); ctx.quadraticCurveTo(px + (i === 0 ? -45 : 40), 475, px + (i === 0 ? -75 : 65), 340); ctx.stroke();
            const topX = px + (i === 0 ? -75 : 65), topY = 340;
            ctx.fillStyle = '#16a34a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            [-2.6, -1.7, -0.5, 0.3, 1.1].forEach(ang => {
              ctx.save(); ctx.translate(topX, topY); ctx.rotate(ang + Math.sin(lt * 3 + i) * 0.05);
              ctx.beginPath(); ctx.ellipse(58, 0, 66, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
            });
          });

          // Proud Roman Explorer planting GIANT SPQR Flag into beach sand!
          drawChar(ctx, { x: 460, y: 845, scale: 2.35, dir: 1, role: 'explorer', cape: true, face: 'proud', phase: lt, pose: 'cheer' });

          const flagY = lerp(520, 845, smooth(0.15, plantT, lt));
          ctx.save(); ctx.translate(645, flagY);
          ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -390); ctx.stroke();
          const w1 = Math.sin(lt * 7) * 14;
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(0, -380); ctx.quadraticCurveTo(130, -395 + w1, 260, -372 - w1); ctx.lineTo(245, -245 - w1); ctx.quadraticCurveTo(125, -265 + w1, 0, -245); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = `900 50px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPQR', 125, -296 + w1 * 0.4);
          ctx.restore();

          // 3 Deadpan Native Locals standing 5 feet away next to their cozy village hut!
          [1220, 1420, 1610].forEach((nx, i) => {
            drawChar(ctx, { x: nx, y: 845, scale: 2.15, dir: -1, role: 'native', face: 'deadInside', phase: lt * 0.5 + i });
          });

          drawBubble(ctx, 510, 390, 'I DISCOVERED THIS EMPTY LAND!!', popEase(clamp((lt - 0.5) / 0.3, 0, 1)), 'down', 540);
          drawBubble(ctx, 1380, 460, 'Bro... we literally live here.', popEase(clamp((lt - 1.85) / 0.3, 0, 1)), 'down', 490);

          if (planted) drawStamp(ctx, '★ NEW COLONY "DISCOVERED" ★', W / 2, 145, popEase(clamp((lt - plantT) / 0.28, 0, 1)), '#0284c7', '#fef08a', -0.04);
        }
      };


let baked = false;
const ready = () => { if (!baked) { initSprites(); baked = true; } };   // sprite sheets made on first use, never at import

export default {
  name: 'Crisis & voyages (Tập 10)',
  scenes: [
    { id: 'winter_freeze_camp', name_vi: 'Bão Tuyết Đóng Băng', dur: 4.5,
      doc: 'A brutal blizzard drops temperatures to -32°C—freezing your whole army into ice cubes! Optional params: enemy_look "russian" (the frozen ones are green Russians, no red soldiers), temp_text (e.g. "-35°C"), stamp_text.',
      params: {}, render: (ctx, t, p) => { ready(); RENDERERS[96](ctx, t, p || {}); } },
    { id: 'bread_line_ration', name_vi: 'Xếp Hàng Phát Bánh Mì', dur: 4.5,
      doc: 'An endless line of starving citizens waits with empty bowls for one single bread crumb!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[91](ctx, t); } },
    { id: 'tavern_brawl', name_vi: 'Ẩu Đả Quán Rượu', dur: 4.5,
      doc: 'Mugs and chairs fly across the tavern as a tipsy guard spills the whole invasion plan!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[92](ctx, t); } },
    { id: 'bandit_highway', name_vi: 'Cướp Đường Cao Tốc', dur: 4.5,
      doc: 'Masked highway bandits leap from cliff rocks straight onto your unguarded tax gold wagon!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[93](ctx, t); } },
    { id: 'fire_city_bucket', name_vi: 'Cháy Thành Chuyền Xô', dur: 4.5,
      doc: 'Citizens pass water buckets frantically while the Emperor sips tea calmly: "This is fine."',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[94](ctx, t); } },
    { id: 'plague_quarantine', name_vi: 'Cách Ly Dịch Bệnh', dur: 4.5,
      doc: 'City gates are nailed shut with red X marks as the Plague Doctor patrols the silent street!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[95](ctx, t); } },
    { id: 'slave_revolt_chains', name_vi: 'Khởi Nghĩa Đứt Xiềng', dur: 4.5,
      doc: 'Heavy iron chains snap apart dramatically in front of roaring rebellion flames—Spartacus rises!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[97](ctx, t); } },
    { id: 'black_market_alley', name_vi: 'Chợ Đen Trong Ngõ Tối', dur: 4.5,
      doc: 'Inside a dim alley, a shady dealer opens his coat selling salt and iron at 500% markup!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[98](ctx, t); } },
    { id: 'ocean_storm_voyage', name_vi: 'Thuyền Vượt Bão Biển', dur: 4.5,
      doc: 'Your flagship pitches wildly through towering ocean storm waves and blinding lightning!',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[99](ctx, t); } },
    { id: 'new_land_flag_plant', name_vi: 'Cắm Cờ Vùng Đất Mới', dur: 4.5,
      doc: 'You plant the SPQR flag claiming "uninhabited land"—locals stare: "Bro, we literally live here!"',
      params: {}, render: (ctx, t) => { ready(); RENDERERS[100](ctx, t); } }
  ],
};
