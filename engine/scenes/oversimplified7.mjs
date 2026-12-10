// 7 OverSimplified-style scenes #15-#21 (Gemini preview page; drawing code unchanged).
      // =========================================================================
      const W = 1920;
      const H = 1080;
      const DURATION = 28.5;
      const INK = '#2a1a1f';
      const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

      const SCENES = [
        {
          num: 15, id: 'map_dialogue', title: 'Bản Đồ Đối Thoại',
          start: 0.0, end: 4.5, col: '#b45309',
          sub: 'Every border is yelling at you like an angry group chat.'
        },
        {
          num: 16, id: 'newspaper_spin', title: 'Báo / Cáo Thị Xoay Vù',
          start: 4.5, end: 8.0, col: '#991b1b',
          sub: 'By Monday morning, the entire empire knows you are broke.'
        },
        {
          num: 17, id: 'siege_wall', title: 'Công Thành Chiến',
          start: 8.0, end: 12.5, col: '#c2410c',
          sub: 'Clodius brings siege rams, ladders, and zero chill to your gates.'
        },
        {
          num: 18, id: 'sea_fleet', title: 'Cảng Biển & Thủy Chiến',
          start: 12.5, end: 17.0, col: '#0369a1',
          sub: 'Your fire barges turn their grain blockade into a barbecue.'
        },
        {
          num: 19, id: 'senate_chaos', title: 'Nghị Viện Hỗn Loạn',
          start: 17.0, end: 21.0, col: '#7e22ce',
          sub: 'Trying to explain budget cuts to the Senate goes exactly as expected.'
        },
        {
          num: 20, id: 'org_chart', title: 'Sơ Đồ Phe Phái',
          start: 21.0, end: 24.5, col: '#1d4ed8',
          sub: 'Time for an aggressive Roman restructuring of upper management.'
        },
        {
          num: 21, id: 'gag_cutaway', title: 'Sân Khấu Hài Cắt Nhanh',
          start: 24.5, end: 28.5, col: '#15803d',
          sub: 'Senator Cassius immediately receives an unpaid transfer to nowhere.'
        }
      ];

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
      function fmtSec(s) {
        const whole = Math.floor(clamp(s, 0, DURATION));
        const m = Math.floor(whole / 60);
        const r = whole % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
      }

      // =========================================================================
      // 2. OVERSIMPLIFIED-STYLE CARTOON CHARACTER, HEAD, BUBBLE & STAMP HELPERS
      // =========================================================================

      /**
       * Draws expressive cartoon face on white round head.
       */
      function drawFace(ctx, face, R, dir = 1, sweat = false) {
        ctx.save();
        ctx.translate(dir * R * 0.1, 0);
        ctx.strokeStyle = INK;
        ctx.fillStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.26;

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
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          rrect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, face === 'rage' ? R * 0.34 : R * 0.2, R * 0.1);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-R * 0.26, my - R * 0.05, R * 0.52, R * 0.09);
        } else if (face === 'panic' || face === 'jawdrop') {
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.8, R * 0.085);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.17, R * 0.23, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.ellipse(0, my + R * 0.14, R * 0.24, R * 0.28, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (face === 'smug' || face === 'troll') {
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
          ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.055, 0, Math.PI * 2);
          ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.055, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-R * 0.4, my - R * 0.05);
          ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.4, my - R * 0.08);
          ctx.quadraticCurveTo(R * 0.3, my + R * 0.32, 0, my + R * 0.3);
          ctx.quadraticCurveTo(-R * 0.3, my + R * 0.32, -R * 0.4, my - R * 0.05);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (face === 'dead') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.15, ey); ctx.lineTo(exL + R * 0.15, ey);
          ctx.moveTo(exR - R * 0.15, ey); ctx.lineTo(exR + R * 0.15, ey);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.06, R * 0.07, 0, Math.PI);
          ctx.arc(exR, ey + R * 0.06, R * 0.07, 0, Math.PI);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-R * 0.24, my + R * 0.08); ctx.lineTo(R * 0.24, my + R * 0.08);
          ctx.stroke();
        } else if (face === 'ko') {
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            ctx.moveTo(ex - R * 0.13, ey - R * 0.13); ctx.lineTo(ex + R * 0.13, ey + R * 0.13);
            ctx.moveTo(ex + R * 0.13, ey - R * 0.13); ctx.lineTo(ex - R * 0.13, ey + R * 0.13);
            ctx.stroke();
          });
          ctx.beginPath();
          ctx.moveTo(-R * 0.22, my + R * 0.08); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.22, my + R * 0.08);
          ctx.stroke();
        } else if (face === 'proud') {
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath();
          ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.09, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.09, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          ctx.beginPath();
          ctx.moveTo(-R * 0.18, my + R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.2, my + R * 0.02);
          ctx.stroke();
        }

        if (sweat) {
          ctx.fillStyle = '#60a5fa';
          ctx.strokeStyle = INK;
          ctx.lineWidth = Math.max(2, R * 0.06);
          ctx.beginPath();
          ctx.moveTo(R * 0.56, -R * 0.5);
          ctx.quadraticCurveTo(R * 0.72, -R * 0.2, R * 0.56, -R * 0.14);
          ctx.quadraticCurveTo(R * 0.4, -R * 0.2, R * 0.56, -R * 0.5);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      /**
       * Draws a standalone cartoon head + headgear (for map_dialogue, org_chart, etc.)
       */
      function drawHead(ctx, { x, y, R = 48, role = 'king', face = 'angry', dir = 1, sweat = false, breath = 0 }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);

        // Pure white round head with subtle cool right-side crescent shading
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(4, R * 0.11);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(180, 196, 222, 0.34)';
        ctx.beginPath();
        ctx.ellipse(R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.04, R * 0.96, 0, 0, Math.PI * 2);
        ctx.stroke();

        drawFace(ctx, face, R, dir, sweat);

        // Headgear
        ctx.lineWidth = Math.max(3.5, R * 0.09);
        ctx.lineJoin = 'round';
        if (role === 'king') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, R, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-R * 0.82, -R * 0.62); ctx.lineTo(-R * 0.94, -R * 1.42);
          ctx.lineTo(-R * 0.34, -R * 1.02); ctx.lineTo(0, -R * 1.56);
          ctx.lineTo(R * 0.34, -R * 1.02); ctx.lineTo(R * 0.94, -R * 1.42);
          ctx.lineTo(R * 0.82, -R * 0.62); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(0, -R * 0.88, R * 0.12, 0, Math.PI * 2); ctx.fill();
        }
        } else if (role === 'roman') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-dir * R * 0.85, -R * 0.62);
          ctx.quadraticCurveTo(0, -R * 1.85, dir * R * 0.92, -R * 0.92);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#cfd5e2';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f0c249';
          rrect(ctx, -R * 1.02, -R * 0.34, R * 2.04, R * 0.18, 4); ctx.fill(); ctx.stroke();
        } else if (role === 'rebel') {
          // Rebel iron horned helm
          ctx.fillStyle = '#e5e7eb';
          ctx.beginPath();
          ctx.moveTo(-R * 0.72, -R * 0.66); ctx.quadraticCurveTo(-R * 1.32, -R * 1.22, -R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(-R * 0.78, -R * 1.06, -R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(R * 0.72, -R * 0.66); ctx.quadraticCurveTo(R * 1.32, -R * 1.22, R * 0.9, -R * 1.54);
          ctx.quadraticCurveTo(R * 0.78, -R * 1.06, R * 0.44, -R * 0.82); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.24, R * 1.05, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'egypt') {
          // Egyptian striped nemes
          ctx.fillStyle = '#1d4ed8';
          ctx.beginPath();
          ctx.moveTo(-R * 1.24, R * 0.62); ctx.lineTo(-R * 1.02, -R * 0.96);
          ctx.quadraticCurveTo(0, -R * 1.28, R * 1.02, -R * 0.96);
          ctx.lineTo(R * 1.24, R * 0.62); ctx.lineTo(R * 0.82, R * 0.5);
          ctx.lineTo(R * 0.72, -R * 0.48); ctx.lineTo(-R * 0.72, -R * 0.48);
          ctx.lineTo(-R * 0.82, R * 0.5); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Gold stripes
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(3, R * 0.08);
          ctx.beginPath();
          ctx.moveTo(-R * 0.92, -R * 0.74); ctx.lineTo(R * 0.92, -R * 0.74);
          ctx.moveTo(-R * 1.04, -R * 0.2); ctx.lineTo(-R * 0.78, -R * 0.2);
          ctx.moveTo(R * 1.04, -R * 0.2); ctx.lineTo(R * 0.78, -R * 0.2);
          ctx.stroke();
        } else if (role === 'senator') {
          // Elder balding side hair tufts
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.15, R * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.15, R * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'french') {
          // shako: flared black cylinder, gold plate, black visor, red pompom
          ctx.fillStyle = '#1f1720';
          ctx.beginPath(); ctx.moveTo(-R * 0.8, -R * 0.52); ctx.lineTo(-R * 0.92, -R * 1.66); ctx.lineTo(R * 0.92, -R * 1.66); ctx.lineTo(R * 0.8, -R * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillRect(-R * 0.9, -R * 1.62, R * 1.8, R * 0.14);
          ctx.beginPath(); ctx.moveTo(0, -R * 1.34); ctx.lineTo(R * 0.26, -R * 1.05); ctx.lineTo(0, -R * 0.76); ctx.lineTo(-R * 0.26, -R * 1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(dir * R * 0.3, -R * 0.52, R * 0.78, R * 0.15, dir * 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, -R * 1.92, R * 0.2, R * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'russian') {
          // tall dark fur hat with a brass badge
          ctx.fillStyle = '#2b1d16';
          ctx.beginPath(); ctx.moveTo(-R * 0.92, -R * 0.5); ctx.lineTo(-R * 0.98, -R * 1.5);
          for (let i = 0; i < 6; i++) { const x0 = -R * 0.98 + i * R * 0.392; ctx.quadraticCurveTo(x0 + R * 0.196, -R * 1.78, x0 + R * 0.392, -R * 1.5); }
          ctx.lineTo(R * 0.92, -R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -R * 1.0, R * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'marshal') {
          // the show-off marshal: bicorne buried under a plume of feathers
          ['#f8fafc', '#dc2626', '#facc15', '#f8fafc', '#38bdf8'].forEach((c, i) => {
            ctx.fillStyle = c; ctx.save(); ctx.translate(-R * 0.3 + i * R * 0.16, -R * 1.35); ctx.rotate(-0.7 + i * 0.32);
            ctx.beginPath(); ctx.ellipse(0, -R * 0.38, R * 0.16, R * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); });
          ctx.fillStyle = '#111014';
          ctx.beginPath(); ctx.moveTo(-R * 1.5, -R * 0.56); ctx.quadraticCurveTo(-R * 0.7, -R * 1.85, 0, -R * 1.55); ctx.quadraticCurveTo(R * 0.7, -R * 1.85, R * 1.5, -R * 0.56); ctx.quadraticCurveTo(0, -R * 0.9, -R * 1.5, -R * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-R * 1.36, -R * 0.64); ctx.quadraticCurveTo(-R * 0.7, -R * 1.72, 0, -R * 1.45); ctx.quadraticCurveTo(R * 0.7, -R * 1.72, R * 1.36, -R * 0.64); ctx.stroke();
          ctx.strokeStyle = INK;
        }
        if (breath > 0.02) {
          // frosty breath puff in front of the mouth
          ctx.fillStyle = `rgba(241, 245, 249, ${(0.85 * breath).toFixed(3)})`;
          for (const [bx, by, br] of [[1.25, 0.32, 0.22], [1.55, 0.18, 0.28], [1.9, 0.02, 0.2]]) { ctx.beginPath(); ctx.arc(dir * R * bx, R * by, R * br * (0.7 + breath * 0.5), 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }

      /**
       * Draws a full-body bean puppet with OverSimplified hop-walk & toon shading.
       */
      function drawPuppet(ctx, opts) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'angry', sweat = false,
          phase = 0, mode = 'idle', // 'idle' | 'hop' | 'kick' | 'spin'
          prop = 'none', // 'none' | 'sack' | 'pointer' | 'bow' | 'musket' | 'bucket_up'
          togaStripe = '#991b1b', breath = 0, musketRot = 0.22
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        if (mode === 'spin') {
          ctx.translate(0, -68);
          ctx.rotate(phase * Math.PI * 2);
          ctx.translate(0, 68);
        }

        const torsoW = 25, torsoH = 46, legLen = 36, headR = 27;
        const cyc = phase * Math.PI * 2;

        let bob = 0, lean = 0, legA = 0, legB = 0, armAng = -0.2;
        if (mode === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * 16;
          lean = Math.sin(cyc) * 0.12;
          legA = Math.sin(cyc) * 0.55;
          legB = -Math.sin(cyc) * 0.55;
          armAng = -0.3 + Math.sin(cyc) * 0.4;
        } else if (mode === 'kick') {
          bob = -8;
          lean = -0.22 * dir;
          legA = -1.35 * dir; // Giant kick forward!
          legB = 0.25 * dir;
          armAng = -1.1;
        } else if (mode === 'idle') {
          bob = Math.sin(cyc) * -2.5;
        }

        const hipY = -legLen + bob;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        // Ground shadow
        if (mode !== 'spin') {
          ctx.fillStyle = 'rgba(20, 12, 16, 0.22)';
          ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Legs (thick bent-knee ink legs)
        const drawLeg = (ang, ox, giantBoot = false) => {
          const hx = ox, hy = hipY + 2;
          const kx = hx + Math.sin(ang) * legLen * 0.55 + dir * 4;
          const ky = hy + Math.cos(ang) * legLen * 0.55;
          const fx = hx + Math.sin(ang) * (giantBoot ? legLen * 1.45 : legLen);
          const fy = giantBoot ? hy + Math.cos(ang) * legLen * 1.15 : Math.min(0, hy + Math.cos(ang) * legLen);
          ctx.strokeStyle = INK; ctx.lineWidth = giantBoot ? 10 : 7.5;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
          if (!giantBoot) ctx.lineTo(fx + dir * 12, fy);
          ctx.stroke();
          if (giantBoot) {
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(fx + dir * 12, fy, 20, 14, -0.2 * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        };
        drawLeg(legB, -dir * 6, false);
        drawLeg(legA, dir * 6, mode === 'kick');

        // Bean Torso
        ctx.save();
        ctx.translate(0, hipY);
        ctx.rotate(lean);

        let bodyCol = '#b91c1c', shadeCol = '#7f1d1d';
        if (role === 'king') { bodyCol = '#dc2626'; shadeCol = '#991b1b'; }
        else if (role === 'senator') { bodyCol = '#f8f5ee'; shadeCol = '#d6cfc2'; }
        else if (role === 'rebel') { bodyCol = '#6b46c1'; shadeCol = '#4c1d95'; }
        else if (role === 'egypt') { bodyCol = '#d97706'; shadeCol = '#92400e'; }
        else if (role === 'french' || role === 'marshal') { bodyCol = '#dc2626'; shadeCol = '#991b1b'; }
        else if (role === 'russian') { bodyCol = '#166534'; shadeCol = '#14532d'; }

        const tg = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
        tg.addColorStop(0, bodyCol); tg.addColorStop(0.65, bodyCol); tg.addColorStop(1, shadeCol);
        ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(-torsoW * 0.85, -torsoH * 0.14);
        ctx.bezierCurveTo(-torsoW * 1.06, -torsoH * 0.56, -torsoW * 0.88, -torsoH, 0, -torsoH);
        ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.06, -torsoH * 0.56, torsoW * 0.85, -torsoH * 0.14);
        ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
        ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.85, -torsoH * 0.14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Outfit Sash / Armor
        if (role === 'king') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'senator') {
          ctx.strokeStyle = togaStripe; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'roman') {
          ctx.fillStyle = '#aeb4c2'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rrect(ctx, -torsoW * 0.75, -torsoH * 0.86, torsoW * 1.5, torsoH * 0.55, 8); ctx.fill(); ctx.stroke();
        } else if (role === 'french' || role === 'russian') {
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(torsoW * 0.6, -torsoH * 0.16);
          ctx.moveTo(torsoW * 0.62, -torsoH * 0.9); ctx.lineTo(-torsoW * 0.6, -torsoH * 0.16); ctx.stroke();
        } else if (role === 'marshal') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5;
          for (const k of [-0.78, -0.64, -0.5, -0.36]) { ctx.beginPath(); ctx.moveTo(-torsoW * 0.55, torsoH * k); ctx.lineTo(torsoW * 0.55, torsoH * k); ctx.stroke(); }
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * torsoW * 0.72, -torsoH * 0.9, 11, 6, s2 * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        }

        // Head
        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, breath });

        // Front Arm + Round Ink Fist + Optional Prop
        const shY = -torsoH * 0.72;
        const hx = dir * 24 + Math.cos(armAng) * 12 * dir;
        const hy = shY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, shY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(hx, hy, 5.8, 0, Math.PI * 2); ctx.fill();

        if (prop === 'sack') {
          // Bulging gold sack
          ctx.save(); ctx.translate(hx + dir * 10, hy + 6);
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
          ctx.beginPath(); ctx.ellipse(0, 12, 22, 24, 0.15 * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('$', 0, 14);
          ctx.restore();
        } else if (prop === 'pointer') {
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 48, hy - 28); ctx.stroke();
        } else if (prop === 'bow') {
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.arc(hx, hy, 22, -Math.PI * 0.45, Math.PI * 0.45, dir < 0); ctx.stroke();
        } else if (prop === 'musket') {
          // flintlock musket with a fixed bayonet
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(musketRot * dir); ctx.lineWidth = 2.8; ctx.strokeStyle = INK;
          ctx.fillStyle = '#92400e';
          ctx.beginPath(); ctx.moveTo(-dir * 34, -5); ctx.lineTo(dir * 60, -3); ctx.lineTo(dir * 60, 3); ctx.lineTo(-dir * 14, 4); ctx.lineTo(-dir * 36, 12); ctx.lineTo(-dir * 42, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-dir * 6, -6); ctx.lineTo(dir * 86, -6); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(dir * 82, -9); ctx.lineTo(dir * 118, -6); ctx.lineTo(dir * 82, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (prop === 'bucket_up') {
          // arm raised high, holding a laundry bucket
          const ux = dir * 50, uy = shY - 24;
          ctx.strokeStyle = INK; ctx.lineWidth = 6.8; ctx.beginPath(); ctx.moveTo(-dir * torsoW * 0.1, shY); ctx.lineTo(ux, uy); ctx.stroke();
          ctx.save(); ctx.translate(ux, uy - 6); ctx.rotate(-0.15 * dir);
          ctx.fillStyle = '#a16207'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
          ctx.beginPath(); ctx.moveTo(-20, -30); ctx.lineTo(20, -30); ctx.lineTo(15, 4); ctx.lineTo(-15, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(18, -20); ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = '#93c5fd'; ctx.beginPath(); ctx.ellipse(0, -30, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        ctx.restore();
      }

      /**
       * Crisp OverSimplified comic speech bubble with triangular tail.
       */
      function drawSpeechBubble(ctx, { x, y, text, tailDir = 'down', pop = 1, maxW = 420 }) {
        if (pop <= 0.01) return;
        if (globalThis.EMPIRE_BUBBLE && globalThis.EMPIRE_BUBBLE(ctx, x, y, text, pop, tailDir, maxW, { font: 30, pad: 56, min: 220, bh: 80 })) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pop, pop);

        ctx.font = `900 30px ${FONT}`;
        const tw = ctx.measureText(text).width;
        const bw = Math.min(maxW, Math.max(220, tw + 56));
        const bh = 80;

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';

        rrect(ctx, -bw / 2, -bh / 2, bw, bh, 22);
        ctx.fill(); ctx.stroke();

        // Triangular tail
        ctx.beginPath();
        if (tailDir === 'down') {
          ctx.moveTo(-16, bh / 2 - 3); ctx.lineTo(0, bh / 2 + 28); ctx.lineTo(18, bh / 2 - 3);
        } else if (tailDir === 'up') {
          ctx.moveTo(-16, -bh / 2 + 3); ctx.lineTo(0, -bh / 2 - 28); ctx.lineTo(18, -bh / 2 + 3);
        } else if (tailDir === 'left') {
          ctx.moveTo(-bw / 2 + 3, -12); ctx.lineTo(-bw / 2 - 28, 6); ctx.lineTo(-bw / 2 + 3, 16);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cover inner border seam
        ctx.fillStyle = '#ffffff';
        if (tailDir === 'down') ctx.fillRect(-13, bh / 2 - 8, 28, 10);
        else if (tailDir === 'up') ctx.fillRect(-13, -bh / 2 - 2, 28, 10);

        ctx.fillStyle = INK;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      /**
       * Slanted comic impact stamp.
       */
      function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.09) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 44, pad: 64, min: 300, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT}`;
        const bw = Math.max(300, ctx.measureText(text).width + 64);
        ctx.fillStyle = bgCol;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        rrect(ctx, -bw / 2, -42, bw, 84, 15);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = INK;
        ctx.strokeText(text, 0, 2);
        ctx.fillStyle = txtCol;
        ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      // =========================================================================
      // 3. THE 7 NEW OVERSIMPLIFIED-STYLE SCENE RENDERERS
      // =========================================================================

      // --- SCENE #15: map_dialogue (0.0s - 4.5s) ---
      function renderMapDialogue(ctx, lt) {
        // Warm parchment radial vignette
        const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 120, W * 0.5, H * 0.5, 1180);
        bg.addColorStop(0, '#c2ad83');
        bg.addColorStop(0.7, '#9e8a62');
        bg.addColorStop(1, '#7a6746');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Faint watercolor rings & tiny birds
        ctx.save();
        ctx.strokeStyle = 'rgba(72, 56, 32, 0.16)'; ctx.lineWidth = 2.5;
        [[180, 150, 74], [1700, 160, 96], [160, 810, 84], [1680, 760, 108], [1500, 120, 54]].forEach(([rx, ry, rr]) => {
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(60, 56, 48, 0.42)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        [[1540, 290], [1660, 480], [1770, 540], [210, 780], [1790, 810]].forEach(([bx, by]) => {
          const fl = Math.sin(lt * 5 + bx) * 2.5;
          ctx.beginPath();
          ctx.moveTo(bx - 16, by + 4 + fl); ctx.quadraticCurveTo(bx - 8, by - 8, bx, by + 2);
          ctx.quadraticCurveTo(bx + 8, by - 8, bx + 16, by + 4 + fl); ctx.stroke();
        });
        ctx.restore();

        // 4 Sharp Interlocking Polygons
        const V_NW = [460, 305], V_RNW = [725, 385], V_RN = [945, 345], V_RNE = [1110, 425];
        const V_RSE = [1085, 590], V_RS = [895, 675], V_RSW = [705, 610], V_RW = [630, 495], V_SW = [545, 795];
        const regs = [
          { id: 'north', pts: [[400, 82], [1415, 66], [1455, 290], V_RNE, V_RN, V_RNW, V_NW], col: '#264878', label: 'GERMANIA', cx: 945, cy: 195 },
          { id: 'west',  pts: [[118, 305], V_NW, V_RNW, V_RW, V_RSW, V_SW, [152, 742]], col: '#5e3ea6', label: 'GAUL REBELS', cx: 385, cy: 525 },
          { id: 'south', pts: [V_SW, V_RSW, V_RS, V_RSE, [1355, 650], [1465, 868], [765, 912]], col: '#cf6c0e', label: 'EGYPT GRAIN', cx: 1090, cy: 765 },
          { id: 'home',  pts: [V_RNW, V_RN, V_RNE, V_RSE, V_RS, V_RSW, V_RW], col: '#b83333', label: 'ROME (YOU)', cx: 885, cy: 505 }
        ];

        regs.forEach(r => {
          ctx.save();
          ctx.beginPath();
          r.pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
          ctx.closePath();
          ctx.fillStyle = r.col; ctx.fill();

          // Diagonal hatch lines
          ctx.save(); ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.17)'; ctx.lineWidth = 3;
          for (let d = -H; d < W + H; d += 34) {
            ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + H * 0.65, H); ctx.stroke();
          }
          ctx.restore();

          // Small castle icon
          ctx.save(); ctx.translate(r.cx, r.cy + 16);
          ctx.fillStyle = r.id === 'home' ? '#facc15' : '#eee6d6';
          ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-26, 20); ctx.lineTo(-26, -16); ctx.lineTo(-16, -16); ctx.lineTo(-16, -6);
          ctx.lineTo(-5, -6); ctx.lineTo(-5, -16); ctx.lineTo(5, -16); ctx.lineTo(5, -6);
          ctx.lineTo(16, -6); ctx.lineTo(16, -16); ctx.lineTo(26, -16); ctx.lineTo(26, 20); ctx.closePath();
          ctx.fill(); ctx.stroke(); ctx.restore();

          // Territory name
          ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 8; ctx.strokeStyle = INK;
          ctx.strokeText(r.label, r.cx, r.cy + 68);
          ctx.fillStyle = '#ffffff'; ctx.fillText(r.label, r.cx, r.cy + 68);
          ctx.restore();
        });

        // Pulsing frontline arrows toward Rome
        const ap = smoothstep(0.1, 1.4, lt);
        [[385, 525, 810, 505, '#a855f7'], [1090, 765, 920, 560, '#f59e0b'], [945, 205, 895, 430, '#3b82f6']].forEach(([x0, y0, x1, y1, col]) => {
          ctx.save();
          ctx.strokeStyle = col; ctx.lineWidth = 10;
          ctx.setLineDash([20, 14]); ctx.lineDashOffset = -lt * 90;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, ap), lerp(y0, y1, ap)); ctx.stroke();
          ctx.setLineDash([]); ctx.restore();
        });

        // 3 Big Cartoon Heads POP UP elastically directly from territories
        const pGaul  = easeOutBack(clamp((lt - 0.35) / 0.38, 0, 1));
        const pEgypt = easeOutBack(clamp((lt - 1.45) / 0.38, 0, 1));
        const pRome  = easeOutBack(clamp((lt - 2.55) / 0.38, 0, 1));

        if (pGaul > 0.01) {
          ctx.save(); ctx.translate(385, 455); ctx.scale(pGaul, pGaul);
          drawHead(ctx, { x: 0, y: 0, R: 68, role: 'rebel', face: 'rage', dir: 1 });
          ctx.restore();
        }
        if (pEgypt > 0.01) {
          ctx.save(); ctx.translate(1150, 710); ctx.scale(pEgypt, pEgypt);
          drawHead(ctx, { x: 0, y: 0, R: 66, role: 'egypt', face: 'smug', dir: -1 });
          ctx.restore();
        }
        if (pRome > 0.01) {
          ctx.save(); ctx.translate(885, 465); ctx.scale(pRome, pRome);
          drawHead(ctx, { x: 0, y: 0, R: 72, role: 'king', face: 'panic', dir: 1, sweat: true });
          ctx.restore();
        }

        // Sequential Speech Bubbles
        drawSpeechBubble(ctx, { x: 430, y: 290, text: 'Pay up or I take Rome!', tailDir: 'down', pop: easeOutBack(clamp((lt - 0.8) / 0.3, 0, 1)), maxW: 450 });
        drawSpeechBubble(ctx, { x: 1360, y: 545, text: 'Grain prices up 300%!', tailDir: 'down', pop: easeOutBack(clamp((lt - 1.9) / 0.3, 0, 1)), maxW: 440 });
        drawSpeechBubble(ctx, { x: 1020, y: 290, text: 'Can we put this in an email?!', tailDir: 'down', pop: easeOutBack(clamp((lt - 3.1) / 0.3, 0, 1)), maxW: 520 });
      }

      // --- SCENE #16: newspaper_spin (4.5s - 8.0s) ---
      function renderNewspaperSpin(ctx, lt) {
        // Rotating crimson/gold comic sunburst
        ctx.fillStyle = '#450a0a'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(lt * 0.45);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#7f1d1d' : '#b45309';
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.arc(0, 0, 1350, (i / 24) * Math.PI * 2, ((i + 0.5) / 24) * Math.PI * 2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // Spin 3 full rotations while zooming 0.05x -> 1.0x during first 0.85s
        const spinP = clamp(lt / 0.85, 0, 1);
        const sc = lerp(0.05, 1.0, easeOutBack(spinP));
        const rot = (1 - spinP) * Math.PI * 6;

        // Slam camera shake at t=0.85s and at stamp t=2.1s
        let sx = 0, sy = 0;
        if (lt >= 0.85 && lt < 1.25) {
          const a = 18 * (1 - (lt - 0.85) / 0.4);
          sx = Math.sin(lt * 90) * a; sy = Math.cos(lt * 80) * a;
        }
        if (lt >= 2.1 && lt < 2.55) {
          const a = 20 * (1 - (lt - 2.1) / 0.45);
          sx += Math.sin(lt * 95) * a; sy += Math.cos(lt * 85) * a;
        }

        ctx.save();
        ctx.translate(W / 2 + sx, H / 2 - 24 + sy);
        ctx.rotate(rot);
        ctx.scale(sc, sc);

        // Aged parchment newspaper sheet
        const pw = 1140, ph = 820;
        ctx.fillStyle = '#efe3c6';
        ctx.strokeStyle = INK; ctx.lineWidth = 8;
        rrect(ctx, -pw / 2, -ph / 2, pw, ph, 14);
        ctx.fill(); ctx.stroke();

        // Top masthead bar
        ctx.fillStyle = INK;
        ctx.fillRect(-pw / 2 + 34, -ph / 2 + 28, pw - 68, 6);
        ctx.fillRect(-pw / 2 + 34, -ph / 2 + 92, pw - 68, 6);
        ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('THE ROME DAILY  ·  200 AD  ·  PRICE: 2 DENARII', 0, -ph / 2 + 62);

        // Giant Headline & Subheadline
        ctx.fillStyle = '#991b1b';
        ctx.font = `900 94px ${FONT}`;
        { const _w = ctx.measureText('EMPIRE GOES BROKE!').width; if (_w > 1040) ctx.font = `900 ${Math.floor(94 * 1040 / _w)}px ${FONT}`; }   // (Claude) a longer headline shrinks to the page
        ctx.fillText('EMPIRE GOES BROKE!', 0, -ph / 2 + 168);

        ctx.fillStyle = INK;
        ctx.font = `800 34px ${FONT}`;
        { const _w = ctx.measureText('NEW CEO FORGOT TREASURY PASSWORD').width; if (_w > 1040) ctx.font = `800 ${Math.floor(34 * 1040 / _w)}px ${FONT}`; }   // (Claude) a longer headline shrinks to the page
        ctx.fillText('NEW CEO FORGOT TREASURY PASSWORD', 0, -ph / 2 + 232);

        // Center Framed Illustration Box
        const bx = -440, by = -130, bw = 880, bh = 410;
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rrect(ctx, bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();

        // Overturned empty gold chest on right of illustration
        ctx.save(); ctx.translate(180, 150); ctx.rotate(0.28);
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, -90, -55, 180, 110, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1f2937'; rrect(ctx, -74, -38, 148, 76, 6); ctx.fill();
        ctx.restore();
        // Cobweb inside empty chest
        ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(120, 115); ctx.lineTo(220, 175); ctx.moveTo(220, 115); ctx.lineTo(120, 175); ctx.stroke();

        // King with jaw-drop panic + flying sweat drops
        drawPuppet(ctx, { x: -120, y: 245, scale: 2.35, dir: 1, role: 'king', face: 'jawdrop', sweat: true, phase: (lt * 2) % 1, mode: 'idle' });
        // Extra flying sweat drops
        ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        [[-260, -20], [-290, 35], [40, -35]].forEach(([dx, dy], i) => {
          const fl = Math.sin(lt * 10 + i) * 8;
          ctx.beginPath(); ctx.arc(dx + fl, dy - fl, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Witty caption below illustration
        ctx.fillStyle = INK; ctx.font = `italic 700 28px ${FONT}`;
        ctx.fillText("Senators blame 'minor clerical error'.", 0, 332);

        // Stamp "EMERGENCY AUDIT!" at local t = 2.1s (6.6s absolute)
        if (lt >= 2.1) {
          drawStamp(ctx, 'EMERGENCY AUDIT!', 310, 210, easeOutBack(clamp((lt - 2.1) / 0.25, 0, 1)), '#dc2626', '#ffffff', -0.18);
        }
        ctx.restore();
      }

      // --- SCENE #17: siege_wall (8.0s - 12.5s) ---
      function renderSiegeWall(ctx, lt, p = {}) {
        // cold-open phases (napoleon_pack): warcry | charge | ladders; no phase = the original scene
        if ((p.phase === 'warcry' || p.phase === 'charge' || p.phase === 'ladders' || p.phase === 'rider') && globalThis.EMPIRE_SIEGE_PHASE) return globalThis.EMPIRE_SIEGE_PHASE(ctx, lt, p, 4.5);
        // params (all optional; without them the scene is the original drawing):
        //   ally_look "french" = musketeers in shakos on the wall; enemy_look "russian"|"cossack"|"french" = musket attackers + cannons instead of the ram/catapult
        //   weather "snow"; defenders_extra "bucket" = the feather-hat marshal on the wall holding a laundry bucket
        //   attacker "ally" = roles swapped: your side (ally_look) climbs the ladders and fires the cannons, the enemy (enemy_look) holds the wall
        const swap = p.attacker === 'ally';
        const allyR = p.ally_look === 'french' ? 'french' : p.ally_look === 'russian' ? 'russian' : 'roman';
        const enemyR = p.enemy_look === 'russian' || p.enemy_look === 'cossack' ? 'russian' : p.enemy_look === 'french' ? 'french' : 'rebel';
        const defRole = swap ? (enemyR === 'rebel' ? 'roman' : enemyR) : allyR;
        const atkRole = swap ? allyR : enemyR;
        const guns = atkRole === 'french' || atkRole === 'russian', snow = p.weather === 'snow', bucket = p.defenders_extra === 'bucket' && !swap;
        const br = snow ? 0.45 + 0.45 * Math.sin(lt * 3.2) : 0;
        const CAN = [{ x: 1250, ph: 0 }, { x: 1600, ph: 0.6 }], CP = 1.5, FLY = 0.5;
        const cTau = CAN.map(c => { const r = lt - 0.2 - c.ph; let a = r % CP; if (a < 0) a += CP; return r < 0 ? 99 : a; });
        // Ram slam every 1.1s
        const ramCycle = (lt % 1.1) / 1.1;
        const ramHit = ramCycle > 0.72 && ramCycle < 0.92;
        let sx = 0, sy = 0;
        if (ramHit) {
          const a = 15 * (1 - (ramCycle - 0.72) / 0.2);
          sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 80) * a;
        }
        if (guns) {   // shake on every cannonball hitting the wall (no ram)
          const hit = Math.max(0, ...cTau.map(a => (a >= FLY && a < FLY + 0.25 ? 1 - (a - FLY) / 0.25 : 0)));
          sx = Math.sin(lt * 95) * 16 * hit; sy = Math.cos(lt * 80) * 12 * hit;
        }

        ctx.save(); ctx.translate(sx, sy);

        // Dramatic smoky dusk sky
        const sky = ctx.createLinearGradient(0, 0, 0, 760);
        sky.addColorStop(0, '#1e1024');
        sky.addColorStop(0.5, '#7c2d12');
        sky.addColorStop(1, '#ea580c');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        if (snow) {   // cold grey-blue winter sky
          const ws = ctx.createLinearGradient(0, 0, 0, 760);
          ws.addColorStop(0, '#1e293b'); ws.addColorStop(0.55, '#64748b'); ws.addColorStop(1, '#cbd5e1');
          ctx.fillStyle = ws; ctx.fillRect(0, 0, W, H);
        }

        // Rising smoke plumes & glowing embers
        for (let i = 0; i < 8; i++) {
          const cx = 360 + i * 210 + Math.sin(lt + i) * 24;
          const cy = 540 - ((lt * 45 + i * 80) % 480);
          ctx.fillStyle = snow ? 'rgba(226, 232, 240, 0.28)' : 'rgba(24, 18, 26, 0.36)';
          ctx.beginPath(); ctx.arc(cx, cy, 70 + (i % 3) * 28, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < 24 && !snow; i++) {
          const ex = (hash01(i * 5.1) * W + lt * 60) % W;
          const ey = H - ((hash01(i * 9.3) * H + lt * 130) % H);
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, Math.PI * 2); ctx.fill();
        }

        // Dirt siege field
        ctx.fillStyle = '#59442e'; ctx.fillRect(0, 720, W, 360);
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(W, 720); ctx.stroke();
        if (snow) {   // snow-covered field with drifts and footprints
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 720, W, 360);
          ctx.fillStyle = '#cbd5e1';
          for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 230, 760 + (i % 3) * 60, 140, 18, 0, 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = 'rgba(100,116,139,0.35)';
          for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(700 + i * 45, 830 + (i % 2) * 14, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); }
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(W, 720); ctx.stroke();
        }

        // Left third: Towering Roman Stone Fortress Wall + Battlements + Gate
        ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.fillRect(0, 220, 560, 620); ctx.strokeRect(-4, 220, 564, 620);
        // Battlements
        for (let bx = 20; bx < 540; bx += 92) {
          ctx.fillRect(bx, 165, 56, 56); ctx.strokeRect(bx, 165, 56, 56);
        }
        // Heavy iron-banded wooden gate
        ctx.fillStyle = '#78350f';
        rrect(ctx, 410, 520, 150, 290, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#475569';
        [570, 650, 730].forEach(gy => { ctx.fillRect(412, gy, 146, 18); ctx.strokeRect(412, gy, 146, 18); });
        if (snow) {   // snow caps on the battlements and along the wall top, icicles under the gate beam
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          for (let bx = 20; bx < 540; bx += 92) { rrect(ctx, bx - 4, 157, 64, 16, 8); ctx.fill(); ctx.stroke(); }
          rrect(ctx, -6, 214, 568, 14, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(420 + k * 20, 520); ctx.lineTo(428 + k * 20, 548 + (k % 3) * 10); ctx.lineTo(436 + k * 20, 520); ctx.closePath(); ctx.fill(); }
        }

        // 5 Roman Archers on ramparts firing downward
        for (let i = 0; i < 5; i++) {
          if (bucket && i === 2) continue;
          if (p.defenders === 'few' && (bucket || (i !== 0 && i !== 4))) continue;   // few + bucket = only the marshal is left on the wall   // the wall is almost empty (the defenders ran elsewhere)
          drawPuppet(ctx, { x: 85 + i * 105, y: 222, scale: 1.05, dir: 1, role: defRole, face: 'angry', prop: defRole === 'roman' ? 'bow' : 'musket', phase: (lt + i * 0.2) % 1, mode: 'idle', breath: br });
          if (defRole !== 'roman') {   // muzzle flash + white powder smoke
            const a = (lt * 0.9 + i * 0.23) % 1, mx = 85 + i * 105 + 118, my = 222 - 66;
            if (a < 0.12) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(mx, my, 16 * (1 - a / 0.12) + 5, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = `rgba(241, 245, 249, ${(0.8 * (1 - a)).toFixed(3)})`;
            for (const [dx, dy, r] of [[0, 0, 18], [22, -10, 15], [10, 12, 14]]) { ctx.beginPath(); ctx.arc(mx + dx + a * 50, my + dy - a * 30, r * (0.6 + a), 0, Math.PI * 2); ctx.fill(); }
          }
        }
        const alone = bucket && p.defenders === 'few';
        if (bucket) drawPuppet(ctx, { x: 290, y: 222, scale: 1.3, dir: 1, role: 'marshal', face: alone ? 'delight' : 'proud', sweat: alone, prop: 'bucket_up', phase: lt % 1, mode: 'idle', breath: br });
        // Curved arrow volleys from ramparts
        for (let i = 0; i < 14; i++) {
          const u = ((lt * 1.1 + i * 0.17) % 1);
          const ax = lerp(420, 1280 + hash01(i * 4) * 350, u);
          const ay = lerp(210, 790, u) - Math.sin(u * Math.PI) * 140;
          if (defRole !== 'roman') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2); ctx.fill(); continue; }
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(ax - 22, ay - 12); ctx.lineTo(ax, ay); ctx.stroke();
        }

        // Two wooden siege ladders leaning against wall + climbing rebels
        [560, 645].forEach((lx, idx) => {
          ctx.save();
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(lx + 110, 780); ctx.lineTo(lx - 10, 230); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(lx + 150, 780); ctx.lineTo(lx + 30, 230); ctx.stroke();
          ctx.lineWidth = 4;
          for (let r = 0; r < 9; r++) {
            const u = r / 8;
            ctx.beginPath();
            ctx.moveTo(lerp(lx + 110, lx - 10, u), lerp(780, 230, u));
            ctx.lineTo(lerp(lx + 150, lx + 30, u), lerp(780, 230, u));
            ctx.stroke();
          }
          ctx.restore();

          // Rebel climbing ladder 1 gets bonked backward spinning through air!
          if (idx === 0) {
            const climbP = (lt * 0.55) % 1;
            if (climbP < 0.65) {
              const u = climbP / 0.65;
              drawPuppet(ctx, { x: lerp(lx + 130, lx + 15, u), y: lerp(770, 270, u), scale: 1.05, dir: -1, role: atkRole, face: 'rage', phase: lt * 2, mode: 'hop', prop: atkRole === 'rebel' ? 'none' : 'musket', musketRot: -1.1, breath: br });
            } else {
              const bt = (climbP - 0.65) / 0.35;
              drawPuppet(ctx, { x: lx + 15 + bt * 480, y: 270 - bt * 240 + 620 * bt * bt, scale: 1.05, dir: -1, role: atkRole, face: 'ko', phase: bt * 3, mode: 'spin' });
            }
          } else {
            const u = ((lt * 0.35 + 0.3) % 0.8);
            drawPuppet(ctx, { x: lerp(lx + 130, lx + 15, u), y: lerp(770, 270, u), scale: 1.05, dir: -1, role: atkRole, face: 'angry', phase: lt * 2, mode: 'hop', prop: atkRole === 'rebel' ? 'none' : 'musket', musketRot: -1.1, breath: br });
          }
        });

        if (!guns) {
        // Roofed wooden wheeled battering ram slamming gate every 1.1s
        const ramOffset = ramCycle < 0.72 ? lerp(110, 0, smoothstep(0.45, 0.72, ramCycle)) : lerp(0, 110, (ramCycle - 0.72) / 0.28);
        const rx = 565 + ramOffset;
        ctx.save(); ctx.translate(rx, 770);
        // Log ram
        ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, -35, -80, 310, 44, 12); ctx.fill(); ctx.stroke();
        // Wooden roof frame
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.moveTo(10, -90); ctx.lineTo(150, -185); ctx.lineTo(290, -90); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillRect(35, -90, 20, 90); ctx.fillRect(245, -90, 20, 90);
        // Wheels
        [75, 225].forEach(wx => {
          ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(wx, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();

        // Purple rebels pushing the ram
        [rx + 290, rx + 355].forEach((px, i) => {
          drawPuppet(ctx, { x: px, y: 810, scale: 1.35, dir: -1, role: 'rebel', face: 'rage', phase: (lt * 2 + i * 0.4) % 1, mode: 'hop' });
        });

        // Impact shockwave & splinters when ram hits gate
        if (ramHit) {
          const hp = (ramCycle - 0.72) / 0.2;
          ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - hp).toFixed(2)})`; ctx.lineWidth = 8 * (1 - hp);
          ctx.beginPath(); ctx.arc(560, 710, 20 + hp * 110, 0, Math.PI * 2); ctx.stroke();
        }

        // Far right: Animated Catapult flinging glowing flaming boulders
        const catP = (lt * 0.55) % 1;
        const armRot = catP < 0.25 ? lerp(-0.9, 0.45, catP / 0.25) : lerp(0.45, -0.9, (catP - 0.25) / 0.75);
        ctx.save(); ctx.translate(1660, 815);
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, -110, -30, 220, 34, 8); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(0, -25); ctx.rotate(armRot);
        ctx.fillStyle = '#92400e'; rrect(ctx, -16, -180, 28, 185, 6); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Flaming boulder parabolic arc hitting upper wall
        if (catP >= 0.2) {
          const bu = clamp((catP - 0.2) / 0.7, 0, 1);
          const bx = lerp(1640, 550, bu);
          const by = lerp(610, 310, bu) - Math.sin(bu * Math.PI) * 340;
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(bx, by, 32, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2); ctx.fill();
          if (bu > 0.92) {
            ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
            ctx.beginPath(); ctx.arc(550, 310, 75, 0, Math.PI * 2); ctx.fill();
          }
        }
        } else {
          // attackers' field guns pound the wall: flash, smoke, cannonball, stone chips flying off the wall
          CAN.forEach((c, k) => {
            const a = cTau[k], rec = a < 0.3 ? 1 - a / 0.3 : 0, gx = c.x + rec * 26, gy = 820;
            drawPuppet(ctx, { x: c.x + 150, y: 830, scale: 1.25, dir: -1, role: atkRole, face: a < 0.3 ? 'rage' : 'angry', phase: lt + k, mode: 'idle', breath: br });
            ctx.save(); ctx.translate(gx, gy); ctx.scale(-1.5, 1.5); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
            ctx.fillStyle = 'rgba(15,10,14,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 9, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = atkRole === 'french' ? '#7f1d1d' : '#14532d';
            ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(10, -40); ctx.lineTo(18, -26); ctx.lineTo(-74, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.save(); ctx.translate(4, -46); ctx.rotate(-0.16);
            const g = ctx.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, '#fde68a'); g.addColorStop(0.5, '#d97706'); g.addColorStop(1, '#92400e');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(70, -10); ctx.lineTo(70, 10); ctx.lineTo(-40, 16); ctx.quadraticCurveTo(-54, 0, -40, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#92400e'; rrect(ctx, 64, -13, 12, 26, 3); ctx.fill(); ctx.stroke();
            ctx.restore();
            ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(0, -30, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.lineWidth = 3.5; for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(Math.cos(an) * 24, -30 + Math.sin(an) * 24); ctx.stroke(); }
            ctx.restore();
            const mx = c.x - 115, my = gy - 92;   // muzzle (gun faces left)
            if (a < 0.12) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(mx - 10, my, 34 * (1 - a / 0.12) + 8, 0, Math.PI * 2); ctx.fill(); }
            if (a < CP) { ctx.fillStyle = `rgba(241, 245, 249, ${(0.85 * (1 - a / CP)).toFixed(3)})`;
              for (const [dx, dy, r] of [[0, 0, 40], [-40, -18, 32], [-20, 22, 30], [30, -30, 28]]) { ctx.beginPath(); ctx.arc(mx + dx - a * 70, my + dy - a * 90, r * (0.6 + a * 0.8), 0, Math.PI * 2); ctx.fill(); } }
            const tx = 560, ty = 330 + k * 170;
            if (a < FLY) { const u = a / FLY; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(lerp(mx, tx, u), lerp(my, ty, u) - Math.sin(u * Math.PI) * 120, 12, 0, Math.PI * 2); ctx.fill(); }
            else if (a < FLY + 0.7) { const u = (a - FLY) / 0.7;
              ctx.fillStyle = `rgba(214, 211, 209, ${(0.9 * (1 - u)).toFixed(3)})`;
              for (const [dx, dy, r] of [[0, 0, 46], [30, -30, 34], [-10, 30, 30]]) { ctx.beginPath(); ctx.arc(tx + dx + u * 40, ty + dy - u * 40, r * (0.5 + u), 0, Math.PI * 2); ctx.fill(); }
              ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
              for (let j = 0; j < 6; j++) { const ang = -1.2 + j * 0.45, d = 30 + u * 220; ctx.save(); ctx.translate(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d + u * u * 260); ctx.rotate(u * 6 + j);
                ctx.fillRect(-10, -8, 20, 16); ctx.strokeRect(-10, -8, 20, 16); ctx.restore(); }
              if (u < 0.3) { ctx.fillStyle = 'rgba(254, 240, 138, 0.8)'; ctx.beginPath(); ctx.arc(tx, ty, 60 * (1 - u / 0.3) + 10, 0, Math.PI * 2); ctx.fill(); } }
          });
        }
        if (snow) {   // falling snow in front of everything
          ctx.fillStyle = '#ffffff';
          for (let i = 0; i < 90; i++) { const fx = (hash01(i * 3.7) * W + Math.sin(lt * 1.5 + i) * 30 - lt * 40 + W) % W, fy = (hash01(i * 8.1) * H + lt * (60 + hash01(i) * 70)) % 950;
            ctx.beginPath(); ctx.arc(fx, fy, 2.5 + hash01(i * 1.3) * 3.5, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
        if (p.bubble && bucket && globalThis.EMPIRE_DRAW_BUBBLE) globalThis.EMPIRE_DRAW_BUBBLE(ctx, 470, 120, String(p.bubble), Math.min(1, Math.max(0, (lt - 0.5) / 0.3)), "down", 480);   // the marshal on the wall talks
      }

      // --- SCENE #18: sea_fleet (12.5s - 17.0s) ---
      function renderSeaFleet(ctx, lt) {
        // Sky transitioning from bright Mediterranean blue to battle smoke on right
        const sky = ctx.createLinearGradient(0, 0, W, 0);
        sky.addColorStop(0, '#38bdf8');
        sky.addColorStop(0.55, '#7dd3fc');
        sky.addColorStop(1, '#475569');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 540);

        // Far ocean layer
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 460, W, 620);

        // Helper: Roman / Enemy Trireme Galley
        const drawGalley = (gx, gy, sc, dir, sailCol, tilt = 0, burning = false) => {
          ctx.save();
          ctx.translate(gx, gy + Math.sin(lt * 3.5 + gx * 0.01) * 7);
          ctx.rotate(tilt);
          ctx.scale(sc * dir, sc);

          // Hull
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-125, -18); ctx.lineTo(135, -18); ctx.lineTo(155, -36);
          ctx.lineTo(110, 32); ctx.lineTo(-105, 32); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Mast & Billowing Striped Sail
          ctx.fillStyle = '#451a03'; ctx.fillRect(-8, -170, 16, 152);
          ctx.fillStyle = sailCol;
          ctx.beginPath();
          ctx.moveTo(-6, -158); ctx.quadraticCurveTo(86, -110, 62, -45);
          ctx.lineTo(-6, -50); ctx.closePath(); ctx.fill(); ctx.stroke();

          // Animated Rowing Oars
          ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4.5;
          for (let o = 0; o < 6; o++) {
            const ox = -75 + o * 30;
            const swing = Math.sin(lt * 6 + o * 0.4) * 14;
            ctx.beginPath(); ctx.moveTo(ox, 12); ctx.lineTo(ox - 16 + swing, 52); ctx.stroke();
          }

          if (burning) {
            for (let f = 0; f < 4; f++) {
              const fl = Math.sin(lt * 22 + f * 2) * 10;
              ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(-40 + f * 35, -30, 34 + fl * 0.5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(-40 + f * 35, -24, 18, 0, Math.PI * 2); ctx.fill();
            }
          }
          ctx.restore();
        };

        // 3 Roman/Egyptian galleys (left) vs 2 Purple rival galleys (right)
        const hitT = 1.9;
        const sinkP = smoothstep(hitT, 4.2, lt);
        drawGalley(540 + lt * 18, 540, 0.85, 1, '#dc2626');
        drawGalley(780 + lt * 22, 625, 1.05, 1, '#f59e0b');
        drawGalley(620 + lt * 16, 745, 1.2, 1, '#dc2626');

        drawGalley(1430 - lt * 12, 570, 0.95, -1, '#6b46c1', 0, false);
        // Target rival warship tilts and burns after fire barges slam at t=1.9s
        drawGalley(1460, 715 + sinkP * 90, 1.25, -1, '#6b46c1', sinkP * 0.38, lt >= hitT);

        // Two blazing fire barges skimming across waves into rival warship
        const bp = clamp(lt / hitT, 0, 1);
        [665, 735].forEach((by0, i) => {
          const bx = lerp(420, 1380, smoothstep(0, 1, bp));
          const by = lerp(by0, 710, bp);
          if (lt < hitT + 0.35) {
            ctx.save(); ctx.translate(bx, by);
            ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            rrect(ctx, -45, -12, 90, 26, 8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(0, -18, 28 + Math.sin(lt * 25 + i) * 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -14, 15, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        });

        // 3-Layer Parallax Rolling Blue Ocean Waves with white foam
        const drawWave = (yBase, amp, speed, col) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 40) {
            ctx.lineTo(x, yBase + Math.sin(x * 0.012 + lt * speed) * amp);
          }
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        };
        drawWave(640, 14, 2.5, 'rgba(37, 99, 235, 0.55)');
        drawWave(770, 18, 3.6, 'rgba(29, 78, 216, 0.72)');
        drawWave(890, 20, 4.8, '#1e3a8a');

        // Left Edge: Roman Stone Harbor Pier + Crane + Warehouse "OSTIA PORT"
        ctx.fillStyle = '#d6cfc2'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.fillRect(0, 560, 355, 520); ctx.strokeRect(-4, 560, 359, 520);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(28, 370, 240, 190); ctx.strokeRect(28, 370, 240, 190);
        ctx.fillStyle = '#c2410c';
        ctx.beginPath(); ctx.moveTo(12, 375); ctx.lineTo(148, 290); ctx.lineTo(284, 375); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('OSTIA PORT', 148, 450);

        // Wooden Crane
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(300, 560); ctx.lineTo(300, 390); ctx.lineTo(390, 425); ctx.stroke();

        // Top-Right Comic Stamp at local t=2.5s (15.0s absolute)
        if (lt >= 2.5) {
          drawStamp(ctx, 'SUPPLY CHAIN: LIT!', 1540, 175, easeOutBack(clamp((lt - 2.5) / 0.28, 0, 1)), '#ea580c', '#fef08a', -0.07);
        }
      }

      // --- SCENE #19: senate_chaos (17.0s - 21.0s) ---
      function renderSenateChaos(ctx, lt) {
        // Curved marble amphitheater background
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#e7e5e4'); bg.addColorStop(1, '#a8a29e');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Marble columns
        [120, 480, 1440, 1800].forEach(cx => {
          ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.fillRect(cx - 38, 0, 76, 560); ctx.strokeRect(cx - 38, 0, 76, 560);
        });

        // 3 Semicircular Tiered Seating Rows with 36 Frantic Hop-Bouncing Senators
        const rows = [
          { y: 310, count: 14, sc: 0.72 },
          { y: 455, count: 12, sc: 0.88 },
          { y: 615, count: 10, sc: 1.05 }
        ];
        rows.forEach((row, rIdx) => {
          ctx.fillStyle = rIdx % 2 === 0 ? '#d6d3d1' : '#c7c2bc';
          ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.fillRect(0, row.y - 10, W, 65); ctx.strokeRect(-4, row.y - 10, W + 8, 65);

          for (let i = 0; i < row.count; i++) {
            const sx = 120 + (i / (row.count - 1)) * (W - 240);
            const bounce = -Math.abs(Math.sin(lt * 8 + i * 1.1 + rIdx)) * 18;
            drawPuppet(ctx, {
              x: sx, y: row.y + 42 + bounce, scale: row.sc,
              dir: sx < W / 2 ? 1 : -1,
              role: 'senator',
              togaStripe: i % 3 === 0 ? '#7e22ce' : '#991b1b',
              face: i % 2 === 0 ? 'rage' : 'angry',
              phase: (lt * 2.2 + i * 0.23) % 1,
              mode: 'idle'
            });
          }
        });

        // Protest Placards popping up across crowd
        const signs = [
          { x: 310, y: 210, text: 'FIRE HIM!', t0: 0.3 },
          { x: 1580, y: 220, text: 'NO AUDIT!', t0: 0.7 },
          { x: 460, y: 375, text: "WHERE'S MY BONUS?", t0: 1.1 },
          { x: 1490, y: 390, text: 'RESIGN!', t0: 1.5 }
        ];
        signs.forEach((s, i) => {
          const p = easeOutBack(clamp((lt - s.t0) / 0.25, 0, 1));
          if (p <= 0.01) return;
          ctx.save(); ctx.translate(s.x, s.y + Math.sin(lt * 9 + i) * 6); ctx.scale(p, p); ctx.rotate((i % 2 === 0 ? -0.08 : 0.08));
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          rrect(ctx, -145, -34, 290, 68, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b91c1c'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(s.text, 0, 2);
          ctx.restore();
        });

        // Foreground Floor + Dropping Red Chart Easel
        ctx.fillStyle = '#d6ccc2'; ctx.fillRect(0, 740, W, 340);
        ctx.save(); ctx.translate(1280, 650);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rrect(ctx, -120, -140, 240, 190, 8); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(-90, -100); ctx.lineTo(-20, -60); ctx.lineTo(25, -80); ctx.lineTo(95, 25); ctx.stroke();
        ctx.restore();

        // King ducking behind Center Podium "Q2 ALL-HANDS"
        const duck = Math.sin(lt * 6) > 0.4 ? 18 : 0;
        drawPuppet(ctx, { x: W / 2, y: 845 + duck, scale: 2.1, dir: 1, role: 'king', face: 'dead', sweat: true, prop: 'pointer', phase: 0, mode: 'idle' });

        ctx.fillStyle = '#f5f5f4'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        rrect(ctx, W / 2 - 170, 735, 340, 195, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('Q2 ALL-HANDS', W / 2, 825);

        // Flying Scrolls & Red Tomatoes
        for (let i = 0; i < 6; i++) {
          const u = ((lt * 0.9 + i * 0.27) % 1);
          const fromL = i % 2 === 0;
          const fx = lerp(fromL ? 180 : W - 180, W / 2 + (fromL ? -40 : 40), u);
          const fy = lerp(380, 720, u) - Math.sin(u * Math.PI) * 180;
          ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#fef3c7';
          ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(fx, fy, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      // --- SCENE #20: org_chart (21.0s - 24.5s) ---
      function renderOrgChart(ctx, lt) {
        let sx = 0, sy = 0;
        if ((lt >= 1.4 && lt < 1.75) || (lt >= 2.2 && lt < 2.55)) {
          sx = Math.sin(lt * 95) * 14; sy = Math.cos(lt * 85) * 14;
        }
        ctx.save(); ctx.translate(sx, sy);

        // Warm parchment/corkboard canvas
        ctx.fillStyle = '#c9a97c'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(72, 46, 20, 0.14)'; ctx.lineWidth = 2;
        for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

        // Header Banner
        ctx.fillStyle = '#1f2937'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        rrect(ctx, 430, 34, 1060, 74, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ROMAN ORG CHART · Q3 RESTRUCTURE', W / 2, 72);

        // 5 Pinned Portrait Cards
        const cards = [
          { id: 'ceo',     x: 960,  y: 255, role: 'king',    face: 'proud', name: 'YOU',     sub: 'EMPEROR (CEO)' },
          { id: 'cassius', x: 430,  y: 555, role: 'senator', face: 'smug',  name: 'CASSIUS', sub: 'CFO (TRAITOR)' },
          { id: 'marcus',  x: 960,  y: 555, role: 'roman',   face: 'proud', name: 'MARCUS',  sub: 'VP SALES' },
          { id: 'ptolemy', x: 1490, y: 555, role: 'egypt',   face: 'smug',  name: 'PTOLEMY', sub: 'SOLE VENDOR' },
          { id: 'clodius', x: 430,  y: 830, role: 'rebel',   face: 'rage',  name: 'CLODIUS', sub: 'RIVAL VP' }
        ];

        // Animated Dashed Connector Lines
        const lp = smoothstep(0.15, 0.9, lt);
        ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
        [[960, 345, 430, 465], [960, 345, 960, 465], [960, 345, 1490, 465], [430, 645, 430, 740]].forEach(([x0, y0, x1, y1]) => {
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lp), lerp(y0, y1, lp)); ctx.stroke();
        });
        ctx.setLineDash([]);

        cards.forEach(c => {
          const isPromoted = c.id === 'marcus' && lt >= 2.2;
          const isSlashed = (c.id === 'cassius' && lt >= 1.4) || (c.id === 'clodius' && lt >= 2.2);

          ctx.save(); ctx.translate(c.x, c.y);
          if (isPromoted) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
            rrect(ctx, -205, -108, 410, 216, 22); ctx.fill();
          }
          ctx.fillStyle = '#fef9eb';
          ctx.strokeStyle = isPromoted ? '#eab308' : INK;
          ctx.lineWidth = isPromoted ? 8 : 5;
          rrect(ctx, -185, -90, 370, 180, 16); ctx.fill(); ctx.stroke();

          // Red Thumbtack Pin
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, -82, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Portrait Head
          drawHead(ctx, { x: -102, y: 6, R: 46, role: c.role, face: isSlashed ? 'ko' : c.face, dir: 1 });

          // Text
          ctx.fillStyle = INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left';
          ctx.fillText(c.name, -30, -10);
          ctx.fillStyle = '#991b1b'; ctx.font = `800 20px ${FONT}`;
          ctx.fillText(c.sub, -30, 28);

          // Red Diagonal X Slash + Stamp
          if (isSlashed) {
            ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 14; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(-165, -72); ctx.lineTo(165, 72); ctx.moveTo(165, -72); ctx.lineTo(-165, 72); ctx.stroke();
            const t0 = c.id === 'cassius' ? 1.4 : 2.2;
            drawStamp(ctx, c.id === 'cassius' ? 'FIRED!' : 'ACQUIRED!', 0, 0, easeOutBack(clamp((lt - t0) / 0.25, 0, 1)) * 0.72, '#dc2626', '#fef08a', -0.12);
          }
          if (isPromoted) {
            drawStamp(ctx, 'PROMOTED ★', 0, -96, easeOutBack(clamp((lt - 2.2) / 0.25, 0, 1)) * 0.65, '#15803d', '#fef08a', 0.06);
          }
          ctx.restore();
        });
        ctx.restore();
      }

      // --- SCENE #21: gag_cutaway (24.5s - 28.5s) ---
      function renderGagCutaway(ctx, lt) {
        const kickT = 2.1; // 26.6s absolute
        let sx = 0, sy = 0;
        if (lt >= kickT && lt < kickT + 0.35) {
          const a = 22 * (1 - (lt - kickT) / 0.35);
          sx = Math.sin(lt * 95) * a; sy = Math.cos(lt * 80) * a;
        }

        ctx.save(); ctx.translate(sx, sy);

        // Clean OverSimplified pastel sky-blue cutaway stage + subtle floor line
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 770, W, 310);
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, 770); ctx.lineTo(W, 770); ctx.stroke();

        // Green Classroom Chalkboard pops up on left after kick (t >= 2.35s)
        if (lt >= 2.35) {
          const cp = easeOutBack(clamp((lt - 2.35) / 0.32, 0, 1));
          ctx.save(); ctx.translate(470, 390); ctx.scale(cp, cp);
          ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 14;
          rrect(ctx, -350, -160, 700, 320, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText('OFFICE RULE #1:', 0, -45);
          ctx.fillStyle = '#ffffff'; ctx.font = `900 44px ${FONT}`;
          ctx.fillText('NEVER TOUCH THE GOLD', 0, 38);
          ctx.restore();
        }

        // Senator Cassius hop-walks smugly on right holding gold sack -> then rockets to sky!
        if (lt < kickT) {
          const cx = lerp(1580, 1210, smoothstep(0, 1.3, lt));
          drawPuppet(ctx, { x: cx, y: 770, scale: 2.35, dir: -1, role: 'senator', face: 'smug', prop: 'sack', phase: lt < 1.3 ? lt * 2.2 : 0, mode: lt < 1.3 ? 'hop' : 'idle' });
          drawSpeechBubble(ctx, { x: cx - 30, y: 410, text: 'Just a clerical error, boss!', tailDir: 'down', pop: easeOutBack(clamp((lt - 0.35) / 0.25, 0, 1)), maxW: 480 });
        } else {
          const ft = lt - kickT;
          if (ft < 1.15) {
            const u = ft / 1.15;
            drawPuppet(ctx, {
              x: lerp(1210, 1740, u),
              y: lerp(720, 130, u),
              scale: lerp(2.3, 0.18, u),
              dir: -1, role: 'senator', face: 'ko', phase: ft * 4, mode: 'spin'
            });
          } else {
            // Twinkling star "DING!"
            const st = ft - 1.15;
            const sr = 42 * Math.exp(-st * 2.2) + 12;
            ctx.save(); ctx.translate(1740, 130); ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const rad = k % 2 === 0 ? sr : sr * 0.32;
              const ang = (k / 8) * Math.PI * 2;
              if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
              else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = INK; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center';
            ctx.fillText('DING!', 0, 68);
            ctx.restore();
          }
        }

        // King hop-walks briskly in from left -> delivers giant boot kick at kickT!
        if (lt >= 1.0) {
          const kx = lerp(220, 1020, smoothstep(1.0, kickT, lt));
          const isKicking = lt >= kickT && lt < kickT + 0.6;
          drawPuppet(ctx, {
            x: kx, y: 770, scale: 2.4, dir: 1, role: 'king',
            face: lt >= kickT + 0.7 ? 'proud' : 'rage',
            phase: lt < kickT ? (lt - 1.0) * 3.0 : 0,
            mode: isKicking ? 'kick' : (lt < kickT ? 'hop' : 'idle')
          });
        }

        // Giant Yellow/Red Comic Starburst "EXILED!" on impact
        if (lt >= kickT && lt < kickT + 0.85) {
          const pop = easeOutBack(clamp((lt - kickT) / 0.18, 0, 1));
          ctx.save(); ctx.translate(1150, 560); ctx.scale(pop, pop);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath();
          for (let i = 0; i < 24; i++) {
            const rad = i % 2 === 0 ? 165 : 105;
            const ang = (i / 24) * Math.PI * 2;
            if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.7);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.7);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.font = `900 58px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('EXILED!', 0, 4); ctx.fillText('EXILED!', 0, 4);
          ctx.restore();
        }
        ctx.restore();
      }

// ---- app hook ----
const FN = {
  map_dialogue: renderMapDialogue,
  newspaper_spin: renderNewspaperSpin,
  siege_wall: renderSiegeWall,
  sea_fleet: renderSeaFleet,
  senate_chaos: renderSenateChaos,
  org_chart: renderOrgChart,
  gag_cutaway: renderGagCutaway
};
const DUR = Object.fromEntries(SCENES.map(s => [s.id, s.end - s.start]));
let baked = false;
export const IDS = Object.keys(FN);
// texts: {"TEXT IN THE SCENE": "REPLACEMENT"} swaps any text the scene writes (drawing code untouched)
export function renderScene(ctx, id, u, texts, params = {}) {
  
  const map = texts && Object.keys(texts).length ? texts : null, sw = s => (map && Object.prototype.hasOwnProperty.call(map, s) ? String(map[s]) : s);
  const f = ctx.fillText, st = ctx.strokeText, mt = ctx.measureText;
  if (map) { globalThis.EMPIRE_SWAP_INSTALL(ctx, sw, f, st, mt); } globalThis.EMPIRE_TEXT_SWAP = map ? sw : null;
  try { FN[id](ctx, Math.min(0.999, Math.max(0, u)) * DUR[id], params || {}); }
  finally { globalThis.EMPIRE_TEXT_SWAP = null; if (map) { delete ctx.fillText; delete ctx.strokeText; delete ctx.measureText; } }
}
