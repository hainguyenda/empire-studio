// 7 scenes #22-#28 (Gemini preview page; drawing code unchanged).
      // =========================================================================
      const W = 1920;
      const H = 1080;
      const DURATION = 29.5;
      const INK = '#2a1a1f';
      const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

      const SCENES = [
        {
          num: 22, id: 'royal_group_chat', title: 'Nhóm Chat Hoàng Đế',
          start: 0.0, end: 4.5, col: '#2563eb',
          sub: 'You open the imperial group chat, and Persia is already typing threats.',
          anchor: 'Persia'
        },
        {
          num: 23, id: 'treasury_vault', title: 'Hầm Kho Bạc',
          start: 4.5, end: 9.0, col: '#b45309',
          sub: 'First day of the month versus payday: your vault tells the whole story.',
          anchor: 'payday:'
        },
        {
          num: 24, id: 'spy_alley', title: 'Hẻm Tối Mật Mưu',
          start: 9.0, end: 13.0, col: '#4338ca',
          sub: 'In a dark alley behind the Senate, Cassius sells your war plans.',
          anchor: 'Cassius'
        },
        {
          num: 25, id: 'dungeon_exile', title: 'Ngục Tối & Đảo Lưu Đày',
          start: 13.0, end: 17.5, col: '#0f766e',
          sub: 'First you put traitors in a cell, then exile them to a tiny island.',
          anchor: 'island.'
        },
        {
          num: 26, id: 'tech_blueprint', title: 'Bản Vẽ Cải Cách',
          start: 17.5, end: 21.5, col: '#0369a1',
          sub: 'Time to upgrade Rome: new aqueducts, better roads, and automated tax tracking.',
          anchor: 'upgrade'
        },
        {
          num: 27, id: 'disaster_crisis', title: 'Thiên Tai & Dịch Bệnh',
          start: 21.5, end: 25.5, col: '#7e22ce',
          sub: 'Just when profits peak, a sudden storm and plague freeze the entire empire.',
          anchor: 'plague'
        },
        {
          num: 28, id: 'victory_triumph', title: 'Diễu Hành Khải Hoàn',
          start: 25.5, end: 29.5, col: '#b91c1c',
          sub: "Rome celebrates your victory parade—right before next year's quota drops.",
          anchor: 'parade—right'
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
      function fmtTime(sec) {
        const s = clamp(sec, 0, DURATION);
        const whole = Math.floor(s);
        const tenth = Math.floor((s - whole) * 10);
        return `00:${String(whole).padStart(2, '0')}.${tenth}`;
      }

      // =========================================================================
      // 2. SIGNATURE THICK-INK CARTOON HEADS, PUPPETS & STAMPS
      // =========================================================================
      function drawFace(ctx, face, R, dir = 1, opts = {}) {
        ctx.save();
        ctx.translate(dir * R * 0.1, 0);
        ctx.strokeStyle = INK;
        ctx.fillStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const exL = -R * 0.28, exR = R * 0.24, ey = -R * 0.08, my = R * 0.27;

        if (face === 'money') {
          // Giant green/gold $ eyes + ecstatic grin
          ctx.font = `900 ${Math.round(R * 0.56)}px ${FONT}`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, R * 0.09);
          ctx.strokeStyle = INK; ctx.fillStyle = '#22c55e';
          ctx.strokeText('$', exL, ey); ctx.fillText('$', exL, ey);
          ctx.strokeText('$', exR, ey); ctx.fillText('$', exR, ey);

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, my - R * 0.05, R * 0.34, 0.05 * Math.PI, 0.95 * Math.PI);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (face === 'deadInside') {
          ctx.lineWidth = Math.max(2.8, R * 0.095);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.16, ey); ctx.lineTo(exL + R * 0.16, ey);
          ctx.moveTo(exR - R * 0.16, ey); ctx.lineTo(exR + R * 0.16, ey);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.07, R * 0.07, 0, Math.PI);
          ctx.arc(exR, ey + R * 0.07, R * 0.07, 0, Math.PI);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-R * 0.24, my + R * 0.08); ctx.lineTo(R * 0.24, my + R * 0.08);
          ctx.stroke();
        } else if (face === 'panic' || face === 'wail') {
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.6, R * 0.085);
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
          ctx.ellipse(0, my + R * 0.12, R * 0.24, R * 0.26, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          if (face === 'wail') {
            ctx.fillStyle = '#60a5fa';
            ctx.fillRect(exL - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.36);
            ctx.fillRect(exR - R * 0.06, ey + R * 0.18, R * 0.12, R * 0.36);
          }
        } else if (face === 'darting') {
          const dart = opts.dart || 0;
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.19, R * 0.14, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.19, R * 0.14, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL + dart * R * 0.09, ey, R * 0.065, 0, Math.PI * 2);
          ctx.arc(exR + dart * R * 0.09, ey, R * 0.065, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-R * 0.18, my + R * 0.05); ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.22, my);
          ctx.stroke();
        } else if (face === 'proud' || face === 'delight') {
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath();
          ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
          ctx.beginPath(); ctx.arc(0, my - R * 0.04, R * 0.28, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else {
          // angry / neutral
          ctx.lineWidth = Math.max(3, R * 0.11);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.16, ey - R * 0.22); ctx.lineTo(exL + R * 0.14, ey - R * 0.06);
          ctx.moveTo(exR + R * 0.16, ey - R * 0.22); ctx.lineTo(exR - R * 0.14, ey - R * 0.06);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.04, R * 0.09, 0, Math.PI * 2);
          ctx.arc(exR, ey + R * 0.04, R * 0.09, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-R * 0.2, my + R * 0.1); ctx.quadraticCurveTo(0, my - R * 0.06, R * 0.2, my + R * 0.1);
          ctx.stroke();
        }

        if (opts.glasses) {
          ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, R * 0.08);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
          rrect(ctx, exL - R * 0.2, ey - R * 0.15, R * 0.4, R * 0.3, 6); ctx.fill(); ctx.stroke();
          rrect(ctx, exR - R * 0.2, ey - R * 0.15, R * 0.4, R * 0.3, 6); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(exL + R * 0.2, ey); ctx.lineTo(exR - R * 0.2, ey); ctx.stroke();
        }

        if (opts.sweat) {
          ctx.fillStyle = '#60a5fa'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, R * 0.06);
          ctx.beginPath();
          ctx.moveTo(R * 0.56, -R * 0.48);
          ctx.quadraticCurveTo(R * 0.72, -R * 0.18, R * 0.56, -R * 0.12);
          ctx.quadraticCurveTo(R * 0.4, -R * 0.18, R * 0.56, -R * 0.48);
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawHead(ctx, { x, y, R = 48, role = 'king', face = 'proud', dir = 1, sweat = false, glasses = false, dart = 0 }) {
        globalThis.EMPIRE_HEAD_LOG && globalThis.EMPIRE_HEAD_LOG(ctx, x, y, R);
        ctx.save();
        ctx.translate(x, y);

        if (role === 'plague') {
          // Classic Plague Doctor white beaked mask + black wide-brim hat
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(4, R * 0.1);
          ctx.beginPath();
          ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          // Long pointed beak
          ctx.beginPath();
          ctx.moveTo(dir * R * 0.5, -R * 0.22);
          ctx.quadraticCurveTo(dir * R * 1.45, -R * 0.08, dir * R * 1.75, R * 0.32);
          ctx.quadraticCurveTo(dir * R * 1.15, R * 0.42, dir * R * 0.45, R * 0.35);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Dark round goggle lens
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.arc(dir * R * 0.3, -R * 0.15, R * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath(); ctx.arc(dir * R * 0.24, -R * 0.22, R * 0.07, 0, Math.PI * 2); ctx.fill();
          // Black wide-brim hat
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.ellipse(0, -R * 0.72, R * 1.55, R * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          rrect(ctx, -R * 0.78, -R * 1.55, R * 1.56, R * 0.86, 10); ctx.fill(); ctx.stroke();
          ctx.restore();
          return;
        }

        // White egg-shaped cartoon head with 3-step toon crescent shade
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(4, R * 0.105);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.03, R * 0.97, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save(); ctx.clip();
        ctx.fillStyle = 'rgba(180, 196, 222, 0.32)';
        ctx.beginPath(); ctx.ellipse(-dir * R * 0.68, 4, R * 0.72, R * 1.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.ellipse(0, 0, R * 1.03, R * 0.97, 0, 0, Math.PI * 2);
        ctx.stroke();

        drawFace(ctx, face, R, dir, { sweat, glasses, dart });

        // Headgear
        ctx.lineWidth = Math.max(3.4, R * 0.09);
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
        } else if (role === 'senator') {
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath(); ctx.arc(-R * 0.95, -R * 0.12, R * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.12, R * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (role === 'german' || role === 'rebel') {
          ctx.fillStyle = '#4b5563';
          ctx.beginPath(); ctx.arc(0, -R * 0.22, R * 1.04, Math.PI * 1.03, Math.PI * 1.97); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (role === 'hood') {
          // Dark spy hood wrapping head
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(0, -R * 0.08, R * 1.18, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(R * 1.05, R * 0.78);
          ctx.lineTo(R * 0.68, R * 0.45);
          ctx.arc(0, 0, R * 0.78, 0.2, Math.PI - 0.2, true);
          ctx.lineTo(-R * 1.05, R * 0.78);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      function drawPuppet(ctx, opts) {
        const {
          x = 0, y = 0, scale = 1, dir = 1,
          role = 'king', face = 'proud', sweat = false, glasses = false, dart = 0,
          phase = 0, mode = 'idle', // 'idle' | 'hop' | 'cheer' | 'wave'
          tunicCol = null
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const torsoW = 25, torsoH = 46, legLen = 36, headR = 27;
        const cyc = phase * Math.PI * 2;
        let bob = 0, legA = 0, legB = 0, armAng = -0.25;

        if (mode === 'hop') {
          bob = -Math.abs(Math.sin(cyc)) * 16;
          legA = Math.sin(cyc) * 0.55;
          legB = -Math.sin(cyc) * 0.55;
          armAng = -0.3 + Math.sin(cyc) * 0.35;
        } else if (mode === 'cheer') {
          bob = -Math.abs(Math.sin(cyc)) * 14;
          legA = Math.sin(cyc) * 0.2; legB = -Math.sin(cyc) * 0.2;
          armAng = -2.35 + Math.sin(cyc * 2) * 0.25;
        } else if (mode === 'wave') {
          bob = Math.sin(cyc) * -2;
          armAng = -2.1 + Math.sin(cyc * 2.5) * 0.5;
        } else {
          bob = Math.sin(cyc) * -2;
        }

        const hipY = -legLen + bob;
        const headY = hipY - torsoH - headR * 0.72;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        // Shadow
        ctx.fillStyle = 'rgba(15, 10, 14, 0.22)';
        ctx.beginPath(); ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2); ctx.fill();

        // Legs
        const drawLeg = (ang, ox) => {
          const hx = ox, hy = hipY + 2;
          const fx = hx + Math.sin(ang) * legLen;
          const fy = Math.min(0, hy + Math.cos(ang) * legLen);
          ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.sin(ang) * legLen * 0.55 + dir * 3, hy + Math.cos(ang) * legLen * 0.55);
          ctx.lineTo(fx, fy); ctx.lineTo(fx + dir * 11, fy);
          ctx.stroke();
        };
        drawLeg(legB, -dir * 6);
        drawLeg(legA, dir * 6);

        // Torso
        ctx.save();
        ctx.translate(0, hipY);
        let col = tunicCol || '#b91c1c', shade = '#7f1d1d';
        if (role === 'king') { col = '#dc2626'; shade = '#991b1b'; }
        else if (role === 'senator') { col = '#f5f0e6'; shade = '#d6cfc2'; }
        else if (role === 'plague' || role === 'hood') { col = '#1e293b'; shade = '#0f172a'; }

        const tg = ctx.createLinearGradient(-torsoW, 0, torsoW, 0);
        tg.addColorStop(0, col); tg.addColorStop(0.65, col); tg.addColorStop(1, shade);
        ctx.fillStyle = tg; ctx.strokeStyle = INK; ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(-torsoW * 0.85, -torsoH * 0.14);
        ctx.bezierCurveTo(-torsoW * 1.06, -torsoH * 0.56, -torsoW * 0.88, -torsoH, 0, -torsoH);
        ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.06, -torsoH * 0.56, torsoW * 0.85, -torsoH * 0.14);
        ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
        ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.85, -torsoH * 0.14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        if (role === 'king') {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        } else if (role === 'senator') {
          ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-torsoW * 0.6, -torsoH * 0.88); ctx.lineTo(torsoW * 0.65, -torsoH * 0.2); ctx.stroke();
        }

        drawHead(ctx, { x: 0, y: headY - hipY, R: headR, role, face, dir, sweat, glasses, dart });

        // Front Arm
        const shY = -torsoH * 0.72;
        const hx = dir * 24 + Math.cos(armAng) * 12 * dir;
        const hy = shY + 14 + Math.sin(armAng) * 16;
        ctx.strokeStyle = INK; ctx.lineWidth = 6.8;
        ctx.beginPath(); ctx.moveTo(dir * torsoW * 0.25, shY); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2); ctx.fill();

        if (role === 'plague') {
          // Glowing brass lantern in hand
          ctx.save(); ctx.translate(hx + dir * 10, hy + 14);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
          ctx.beginPath(); ctx.arc(0, 6, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          rrect(ctx, -10, -8, 20, 26, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        ctx.restore();
      }

      function drawStamp(ctx, text, x, y, pop, bgCol = '#dc2626', txtCol = '#fef08a', rot = -0.08) {
        if (pop <= 0.01) return;
        const _fx = globalThis.EMPIRE_STAMP_FIX && globalThis.EMPIRE_STAMP_FIX(ctx, text, x, y, { font: 44, pad: 68, min: 320, h: 84 }); if (_fx) { x = _fx.x; y = _fx.y; pop *= _fx.k; }
        ctx.save();
        ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop, pop);
        ctx.font = `900 44px ${FONT}`;
        const bw = Math.max(320, ctx.measureText(text).width + 68);
        ctx.fillStyle = bgCol; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        rrect(ctx, -bw / 2, -42, bw, 84, 15); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = INK;
        ctx.strokeText(text, 0, 2); ctx.fillStyle = txtCol; ctx.fillText(text, 0, 2);
        ctx.restore();
      }

      // =========================================================================
      // 3. PRE-BAKED CITIZEN SPRITE SHEET FOR SCENE #28 (VICTORY TRIUMPH)
      // =========================================================================
      const CITIZEN_FRAMES = 8, CFW = 160, CFH = 180;
      const CITIZEN_SHEETS = [];
      function prebakeCitizens() {
        const cols = ['#d97706', '#059669', '#2563eb', '#dc2626', '#7c3aed'];
        cols.forEach(col => {
          const c = document.createElement('canvas');
          c.width = CFW * CITIZEN_FRAMES; c.height = CFH;
          const g = c.getContext('2d');
          for (let i = 0; i < CITIZEN_FRAMES; i++) {
            g.save();
            g.translate(i * CFW + CFW / 2, CFH - 20);
            drawPuppet(g, { role: 'citizen', tunicCol: col, face: 'delight', phase: i / CITIZEN_FRAMES, mode: 'cheer', dir: 1 });
            g.restore();
          }
          CITIZEN_SHEETS.push(c);
        });
      }
      function stampCitizen(ctx, sheetIdx, frameFloat, x, y, sc = 1, flip = false) {
        const c = CITIZEN_SHEETS[sheetIdx % CITIZEN_SHEETS.length];
        if (!c) return;
        const idx = ((Math.floor(frameFloat) % CITIZEN_FRAMES) + CITIZEN_FRAMES) % CITIZEN_FRAMES;
        const dw = CFW * sc, dh = CFH * sc;
        ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
        ctx.drawImage(c, idx * CFW, 0, CFW, CFH, -dw / 2, -dh + 20 * sc, dw, dh);
        ctx.restore();
      }

      // =========================================================================
      // 4. SEVEN NEW ANIMATED SCENES (#22 TO #28)
      // =========================================================================

      // --- #22: royal_group_chat (0.0s - 4.5s) ---
      function renderRoyalGroupChat(ctx, lt) {
        // Dark executive desk background
        const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1200);
        bg.addColorStop(0, '#1e2436'); bg.addColorStop(1, '#0b0e17');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Parchment-framed Slack/Messenger Chat Window
        const wx = 260, wy = 56, ww = 1400, wh = 845;
        ctx.fillStyle = '#f5ebd6'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
        rrect(ctx, wx, wy, ww, wh, 26); ctx.fill(); ctx.stroke();

        // Chat Header Bar
        ctx.save(); rrect(ctx, wx, wy, ww, wh, 26); ctx.clip();
        ctx.fillStyle = '#261b14'; ctx.fillRect(wx, wy, ww, 102);
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(wx, wy + 102); ctx.lineTo(wx + ww, wy + 102); ctx.stroke();

        ctx.fillStyle = '#facc15'; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('👑  #empire-leaders-200AD', wx + 42, wy + 52);
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(wx + ww - 235, wy + 52, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e5e7eb'; ctx.font = `700 24px ${FONT}`;
        ctx.fillText('4 Emperors Online', wx + ww - 210, wy + 53, 194);

        // Message 1 (0.3s): Rome (You)
        const p1 = easeOutBack(clamp((lt - 0.3) / 0.32, 0, 1));
        if (p1 > 0.01) {
          ctx.save(); ctx.translate(wx + 70, wy + 150); ctx.scale(p1, p1);
          // Red Avatar w/ Crown
          ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(44, 44, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawHead(ctx, { x: 44, y: 52, R: 24, role: 'king', face: 'deadInside', dir: 1 });
          // Bubble
          ctx.fillStyle = '#ffffff'; rrect(ctx, 110, 0, 820, 116, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b91c1c'; ctx.font = `900 24px ${FONT}`; ctx.fillText('Rome (You) · 9:01 PM', 138, 34);
          ctx.fillStyle = INK; ctx.font = `700 30px ${FONT}`; ctx.fillText('Hey guys, can we delay tribute to Q3?', 138, 76);
          // Reaction pill
          ctx.fillStyle = '#fef3c7'; rrect(ctx, 138, 102, 104, 38, 19); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `800 22px ${FONT}`; ctx.fillText('😂  4', 162, 122);
          ctx.restore();
        }

        // Message 2 (1.4s): Germania
        const p2 = easeOutBack(clamp((lt - 1.4) / 0.32, 0, 1));
        if (p2 > 0.01) {
          ctx.save(); ctx.translate(wx + 70, wy + 325); ctx.scale(p2, p2);
          ctx.fillStyle = '#2563eb'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(44, 44, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawHead(ctx, { x: 44, y: 50, R: 24, role: 'german', face: 'angry', dir: 1 });
          ctx.fillStyle = '#dbeafe'; rrect(ctx, 110, 0, 770, 116, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d4ed8'; ctx.font = `900 24px ${FONT}`; ctx.fillText('Germania · 9:02 PM', 138, 34);
          ctx.fillStyle = INK; ctx.font = `700 30px ${FONT}`; ctx.fillText('Pay 50 gold or we raid Monday.', 138, 76);
          ctx.fillStyle = '#fee2e2'; rrect(ctx, 138, 102, 104, 38, 19); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.font = `800 22px ${FONT}`; ctx.fillText('💀  3', 162, 122);
          ctx.restore();
        }

        // System Notice (2.4s): Cassius removed + BAN stamp
        const p3 = easeOutBack(clamp((lt - 2.4) / 0.3, 0, 1));
        if (p3 > 0.01) {
          ctx.save(); ctx.translate(W / 2, wy + 545); ctx.scale(p3, p3);
          ctx.fillStyle = '#fee2e2'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
          rrect(ctx, -580, -40, 1160, 80, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⚠  Senator Cassius was removed from #empire-leaders', -45, 2);
          drawStamp(ctx, 'BANNED!', 470, 0, 0.56, '#dc2626', '#fef08a', -0.14);
          ctx.restore();
        }

        // Typing Indicator (3.2s): Persia is typing... + panicked emperor corner
        if (lt >= 3.2) {
          const p4 = clamp((lt - 3.2) / 0.25, 0, 1);
          ctx.save(); ctx.globalAlpha = p4;
          ctx.fillStyle = '#e5dcc5'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rrect(ctx, wx + 46, wy + 665, 860, 96, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#991b1b'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('Persia (20,000 riders) is typing', wx + 82, wy + 713);
          for (let d = 0; d < 3; d++) {
            const dy = Math.sin(lt * 10 - d * 0.9) * 8;
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.arc(wx + 600 + d * 24, wy + 718 + dy, 7, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();

          // Tiny panicked emperor portrait in bottom-right of chat
          const ep = easeOutBack(clamp((lt - 3.25) / 0.3, 0, 1));
          ctx.save(); ctx.translate(wx + ww - 135, wy + wh - 115); ctx.scale(ep, ep);
          ctx.fillStyle = '#fecaca'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawHead(ctx, { x: 0, y: 12, R: 46, role: 'king', face: 'panic', dir: -1, sweat: true });
          ctx.restore();
        }
      }

      // --- #23: treasury_vault (4.5s - 9.0s) ---
      function renderTreasuryVault(ctx, lt) {
        const isRich = lt >= 2.2; // 6.7s absolute
        const doorOpen = smoothstep(0.0, 0.75, lt);

        // Background stone chamber
        ctx.fillStyle = isRich ? '#451a03' : '#18181b';
        ctx.fillRect(0, 0, W, H);

        // Arched Vault Opening
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(280, 920); ctx.lineTo(280, 380);
        ctx.arc(W / 2, 380, 680, Math.PI, 0);
        ctx.lineTo(1640, 920); ctx.closePath();
        ctx.fillStyle = isRich ? '#78350f' : '#27272a';
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
        ctx.clip();

        if (!isRich) {
          // BEAT A: DAY 1 · BROKE
          ctx.fillStyle = '#3f3f46'; ctx.fillRect(280, 740, 1360, 200);
          // Cobwebs in upper corners
          ctx.strokeStyle = 'rgba(228, 228, 231, 0.45)'; ctx.lineWidth = 3;
          for (let i = 0; i < 6; i++) {
            ctx.beginPath(); ctx.moveTo(300, 220); ctx.lineTo(300 + i * 55, 420 - i * 25); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(1620, 220); ctx.lineTo(1620 - i * 55, 420 - i * 25); ctx.stroke();
          }
          // Tiny empty wooden chest
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rrect(ctx, 840, 680, 240, 130, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#18181b'; rrect(ctx, 860, 695, 200, 48, 4); ctx.fill();

          // Cute cartoon moth fluttering out of empty chest!
          const mx = 960 + Math.sin(lt * 4.5) * 90 + lt * 70;
          const my = 670 - lt * 120 + Math.cos(lt * 8) * 18;
          const flap = Math.abs(Math.sin(lt * 24));
          ctx.save(); ctx.translate(mx, my);
          ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(-12, 0, 16, 10 * flap + 3, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(12, 0, 16, 10 * flap + 3, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // DeadInside Emperor staring at empty chest
          drawPuppet(ctx, { x: 640, y: 830, scale: 2.35, dir: 1, role: 'king', face: 'deadInside', sweat: true, phase: lt, mode: 'idle' });
          drawStamp(ctx, 'DAY 1 · BROKE', W / 2, 210, easeOutBack(clamp((lt - 0.35) / 0.3, 0, 1)), '#3f3f46', '#fca5a5', -0.04);
        } else {
          // BEAT B: AFTER AUDIT · RICH!
          const rt = lt - 2.2;
          // Rotating golden sunburst light rays
          ctx.save(); ctx.translate(W / 2, 540); ctx.rotate(rt * 0.5);
          for (let i = 0; i < 20; i++) {
            ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.28)' : 'rgba(254, 240, 138, 0.12)';
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.arc(0, 0, 900, (i / 20) * Math.PI * 2, ((i + 0.5) / 20) * Math.PI * 2);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();

          // Towering mountains of gold coins & bars
          ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(260, 920); ctx.quadraticCurveTo(640, 320, 1020, 680);
          ctx.quadraticCurveTo(1360, 260, 1660, 920); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Sparkling gold bars stacked in foreground
          ctx.fillStyle = '#facc15';
          for (let b = 0; b < 9; b++) {
            const bx = 520 + (b % 5) * 185, by = 740 + Math.floor(b / 5) * 58;
            rrect(ctx, bx, by, 135, 42, 8); ctx.fill(); ctx.stroke();
          }

          // Raining gold coins
          for (let c = 0; c < 36; c++) {
            const cx = 340 + hash01(c * 7.3) * 1240;
            const cy = ((hash01(c * 13.1) * 700 + rt * 380) % 780) + 120;
            ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }

          // Ecstatic money-eyes Emperor
          drawPuppet(ctx, { x: W / 2, y: 840, scale: 2.5, dir: 1, role: 'king', face: 'money', phase: rt * 2, mode: 'cheer' });
          drawStamp(ctx, 'CASH FLOW FIXED!', W / 2, 220, easeOutBack(clamp(rt / 0.3, 0, 1)), '#15803d', '#fef08a', -0.05);
        }
        ctx.restore();

        // Heavy Iron-Banded Oak Doors swinging open from center
        if (doorOpen < 0.99) {
          const dw = 680 * (1 - doorOpen);
          ctx.fillStyle = '#5c3a21'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
          ctx.fillRect(280, 140, dw, 780); ctx.strokeRect(280, 140, dw, 780);
          ctx.fillRect(1640 - dw, 140, dw, 780); ctx.strokeRect(1640 - dw, 140, dw, 780);
        }

        // Flash wipe at 2.2s
        if (Math.abs(lt - 2.2) < 0.16) {
          ctx.fillStyle = `rgba(254, 240, 138, ${(1 - Math.abs(lt - 2.2) / 0.16).toFixed(2)})`;
          ctx.fillRect(0, 0, W, H);
        }
      }

      // --- #24: spy_alley (9.0s - 13.0s) ---
      function renderSpyAlley(ctx, lt) {
        // Deep navy night sky + narrow 1-point perspective cobblestone alley
        ctx.fillStyle = '#090d1a'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(740, 260); ctx.lineTo(740, 720); ctx.lineTo(0, 920); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1180, 260); ctx.lineTo(1180, 720); ctx.lineTo(W, 920); ctx.closePath(); ctx.fill();

        // Cobblestone ground
        ctx.fillStyle = '#1f2937'; ctx.fillRect(0, 720, W, 360);
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(740, 260); ctx.lineTo(740, 720); ctx.moveTo(1180, 260); ctx.lineTo(1180, 720); ctx.stroke();

        // Flickering Wall Torches with warm orange pools
        const fl = Math.sin(lt * 24) * 14;
        [[420, 420], [1500, 420]].forEach(([tx, ty]) => {
          const g = ctx.createRadialGradient(tx, ty, 15, tx, ty, 280 + fl);
          g.addColorStop(0, 'rgba(251, 146, 60, 0.52)'); g.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 300, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(tx, ty, 22 + fl * 0.25, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(tx, ty, 10, 0, Math.PI * 2); ctx.fill();
        });

        // Two Cloaked Hooded Figures with darting suspicious eyes
        const dart = Math.sin(lt * 5.2);
        drawPuppet(ctx, { x: 670, y: 855, scale: 2.35, dir: 1, role: 'hood', face: 'darting', dart, phase: lt * 0.4, mode: 'idle' });
        drawPuppet(ctx, { x: 1250, y: 855, scale: 2.35, dir: -1, role: 'hood', face: 'darting', dart: -dart, phase: lt * 0.4, mode: 'idle' });

        // Exchange Animation: Glowing TOP SECRET scroll -> right, Gold pouch -> left
        const exP = smoothstep(0.6, 2.8, lt);
        // Scroll
        const sx = lerp(760, 1140, exP), sy = 640 - Math.sin(exP * Math.PI) * 55;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.18);
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        rrect(ctx, -64, -22, 128, 44, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center';
        { const tw = Math.min(250, ctx.measureText('TOP SECRET').width) + 18; ctx.fillStyle = 'rgba(15,10,14,0.72)'; rrect(ctx, -tw / 2, -47, tw, 26, 8); ctx.fill(); }   // (Claude) dark pill behind the label
        ctx.fillStyle = '#fca5a5'; ctx.fillText('TOP SECRET', 0, -34, 250);
        ctx.restore();

        // Gold pouch
        const px = lerp(1140, 760, exP), py = 720 + Math.sin(exP * Math.PI) * 35;
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 3);
        ctx.restore();

        // Floating Neon Corporate Tag
        const tp = easeOutBack(clamp((lt - 0.4) / 0.35, 0, 1));
        ctx.save(); ctx.translate(W / 2, 175); ctx.scale(tp, tp);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5;
        rrect(ctx, -370, -44, 740, 88, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7dd3fc'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('💬 DM: LEAKING COMPANY DATA', 0, 2);
        ctx.restore();
      }

      // --- #25: dungeon_exile (13.0s - 17.5s) ---
      function renderDungeonExile(ctx, lt) {
        const isIsland = lt >= 2.0; // 15.0s absolute

        if (!isIsland) {
          // BEAT A: DUNGEON CELL (0.0s - 2.0s)
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, W, H);
          // Brick lines
          ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3;
          for (let y = 80; y < 860; y += 64) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }
          // Tiny moonlit barred window
          ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          rrect(ctx, 1320, 120, 240, 200, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(1460, 200, 34, 0, Math.PI * 2); ctx.fill();

          // Cassius inside cell clanging tin cup against bars
          const clang = Math.sin(lt * 18);
          drawPuppet(ctx, { x: W / 2, y: 840, scale: 2.5, dir: 1, role: 'senator', face: 'wail', phase: lt * 2, mode: 'idle' });
          // Tin cup
          ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          rrect(ctx, W / 2 + 110 + clang * 18, 560, 44, 52, 6); ctx.fill(); ctx.stroke();

          // Thick foreground iron prison bars
          ctx.fillStyle = '#3f3f46'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
          for (let x = 220; x <= 1700; x += 185) {
            ctx.fillRect(x, 0, 28, 920); ctx.strokeRect(x, 0, 28, 920);
          }

          // Comic "CLANG!" bursts
          if (Math.abs(clang) > 0.7) {
            ctx.fillStyle = '#facc15'; ctx.font = `900 48px ${FONT}`; ctx.textAlign = 'center';
            ctx.strokeStyle = INK; ctx.lineWidth = 7;
            ctx.strokeText('CLANG!', W / 2 + 210, 480); ctx.fillText('CLANG!', W / 2 + 210, 480);
          }
          drawStamp(ctx, 'ON PIP (PERFORMANCE PLAN)', W / 2, 165, easeOutBack(clamp(lt / 0.3, 0, 1)), '#b91c1c', '#fef08a', -0.04);
        } else {
          // BEAT B: EXILE ISLAND — Napoleon Gag! (2.0s - 4.5s)
          const it = lt - 2.0;
          const sky = ctx.createLinearGradient(0, 0, 0, 560);
          sky.addColorStop(0, '#0284c7'); sky.addColorStop(1, '#bae6fd');
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 560);

          // Tiny wooden ship sailing away on horizon
          const shipX = 1280 + it * 110;
          ctx.save(); ctx.translate(shipX, 535 + Math.sin(it * 4) * 4);
          ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 18); ctx.lineTo(-28, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(28, -6); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Animated layered ocean waves
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 540, W, 540);
          const wave = (yb, sp, col) => {
            ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
            for (let x = 0; x <= W; x += 48) ctx.lineTo(x, yb + Math.sin(x * 0.012 + it * sp) * 14);
            ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
          };
          wave(610, 2.8, '#2563eb');

          // Tiny sand mound island in dead center
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(W / 2, 745, 220, 75, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

          // ONE single palm tree + 2 coconuts
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 22; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(W / 2 + 45, 700); ctx.quadraticCurveTo(W / 2 + 85, 530, W / 2 + 125, 420); ctx.stroke();
          ctx.fillStyle = '#16a34a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          [-2.6, -1.7, -0.5, 0.3, 1.1].forEach(ang => {
            ctx.save(); ctx.translate(W / 2 + 125, 420); ctx.rotate(ang + Math.sin(it * 3) * 0.06);
            ctx.beginPath(); ctx.ellipse(55, 0, 62, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          });
          ctx.fillStyle = '#78350f';
          ctx.beginPath(); ctx.arc(W / 2 + 112, 435, 13, 0, Math.PI * 2); ctx.arc(W / 2 + 136, 438, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Cassius standing awkwardly waving white handkerchief
          drawPuppet(ctx, { x: W / 2 - 48, y: 715, scale: 1.85, dir: 1, role: 'senator', face: 'deadInside', phase: it * 2, mode: 'wave' });
          // White handkerchief
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.fillRect(W / 2 + 14 + Math.sin(it * 10) * 14, 520, 34, 28); ctx.strokeRect(W / 2 + 14 + Math.sin(it * 10) * 14, 520, 34, 28);

          wave(745, 4.0, 'rgba(30, 64, 175, 0.85)');
          drawStamp(ctx, 'EXILED! (UNPAID LEAVE)', W / 2, 175, easeOutBack(clamp(it / 0.3, 0, 1)), '#dc2626', '#fef08a', -0.05);
        }
      }

      // --- #26: tech_blueprint (17.5s - 21.5s) ---
      function renderTechBlueprint(ctx, lt) {
        // Architectural Cyan Blueprint Grid (#0d3b66)
        ctx.fillStyle = '#0d3b66'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'; ctx.lineWidth = 1.5;
        for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

        // Blueprint title & compass rose
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 3;
        ctx.strokeRect(44, 44, W - 88, 865);
        ctx.fillStyle = '#bae6fd'; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText('IMPERIAL R&D BLUEPRINT · ROME v2.0', 78, 96);

        // Glowing golden connecting lines between 3 nodes
        const connP = smoothstep(0.5, 2.0, lt);
        ctx.save();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
        ctx.setLineDash([1200]); ctx.lineDashOffset = 1200 * (1 - connP);
        ctx.beginPath(); ctx.moveTo(420, 470); ctx.lineTo(960, 470); ctx.lineTo(1500, 470); ctx.stroke();
        ctx.restore();

        // 3 Self-Drawing Tech Nodes
        const nodes = [
          { x: 420,  t0: 0.15, title: 'STONE AQUEDUCT',  stat: 'INFRASTRUCTURE +40%', icon: 'arch' },
          { x: 960,  t0: 0.85, title: 'ROMAN ONAGER',    stat: 'FIREPOWER +65%',      icon: 'catapult' },
          { x: 1500, t0: 1.55, title: 'TAX LEDGER ERP',  stat: 'TAX ERP v2.0',        icon: 'abacus' }
        ];
        nodes.forEach(n => {
          const drawP = smoothstep(n.t0, n.t0 + 0.75, lt);
          if (drawP <= 0.01) return;
          ctx.save(); ctx.translate(n.x, 470);
          ctx.fillStyle = 'rgba(13, 59, 102, 0.92)';
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
          ctx.setLineDash([1200]); ctx.lineDashOffset = 1200 * (1 - drawP);
          rrect(ctx, -205, -205, 410, 410, 22); ctx.fill(); ctx.stroke();

          // Chalk Icon Sketch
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
          ctx.fillStyle = '#ffffff'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center';
          ctx.fillText(n.title, 0, 115);
          ctx.fillStyle = '#4ade80'; ctx.font = `900 24px ${FONT}`;
          ctx.fillText(n.stat, 0, 158);
          ctx.restore();
        });

        // 2.3s (19.8s absolute): TECH UNLOCKED! Slam + Proud Emperor w/ Glasses
        if (lt >= 2.3) {
          const up = easeOutBack(clamp((lt - 2.3) / 0.3, 0, 1));
          drawStamp(ctx, '★ TECH UNLOCKED! ★', W / 2, 185, up, '#d97706', '#fef08a', -0.05);

          ctx.save(); ctx.translate(W - 190, 775); ctx.scale(up, up);
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          drawHead(ctx, { x: 0, y: 12, R: 58, role: 'king', face: 'proud', dir: -1, glasses: true });
          ctx.restore();
        }
      }

      // --- #27: disaster_crisis (21.5s - 25.5s) ---
      function renderDisasterCrisis(ctx, lt) {
        // Lightning strikes at local t = 0.7s and 2.3s
        const strike1 = lt >= 0.7 && lt < 0.92;
        const strike2 = lt >= 2.3 && lt < 2.52;
        const isFlash = (lt >= 0.7 && lt < 0.78) || (lt >= 2.3 && lt < 2.38);

        let sx = 0, sy = 0;
        if (strike1 || strike2) {
          sx = Math.sin(lt * 110) * 20; sy = Math.cos(lt * 95) * 20;
        }
        ctx.save(); ctx.translate(sx, sy);

        // Dark bruised purple-slate storm sky
        const sky = ctx.createLinearGradient(0, 0, 0, 700);
        sky.addColorStop(0, '#0f0c20'); sky.addColorStop(0.6, '#2e1d3f'); sky.addColorStop(1, '#475569');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

        // Roman City Silhouette + Boarded-Up Stalls
        ctx.fillStyle = '#181825';
        ctx.fillRect(0, 560, W, 520);
        [[140, 390, 220, 220], [520, 350, 280, 260], [1160, 370, 260, 240], [1540, 410, 240, 200]].forEach(([bx, by, bw, bh]) => {
          ctx.fillRect(bx, by, bw, bh);
        });
        // Boarded wooden planks on foreground stall
        ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.fillRect(220, 580, 340, 220); ctx.strokeRect(220, 580, 340, 220);
        ctx.fillStyle = '#a16207';
        ctx.save(); ctx.translate(390, 690); ctx.rotate(0.2); ctx.fillRect(-165, -16, 330, 32); ctx.strokeRect(-165, -16, 330, 32); ctx.restore();
        ctx.save(); ctx.translate(390, 690); ctx.rotate(-0.2); ctx.fillRect(-165, -16, 330, 32); ctx.strokeRect(-165, -16, 330, 32); ctx.restore();

        // Jagged bright white lightning bolt
        if (strike1 || strike2) {
          const lx = strike1 ? 760 : 1280;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.lineJoin = 'miter';
          ctx.beginPath();
          ctx.moveTo(lx, 0); ctx.lineTo(lx - 65, 190); ctx.lineTo(lx + 45, 260);
          ctx.lineTo(lx - 85, 470); ctx.lineTo(lx + 20, 620); ctx.stroke();
        }

        // Swirling Swarm of Dark Cartoon Locusts
        ctx.fillStyle = '#18181b';
        for (let i = 0; i < 42; i++) {
          const lx = ((W + 200 - (lt * 460 + hash01(i * 5.3) * 2100)) % (W + 240) + (W + 240)) % (W + 240) - 120;
          const ly = 210 + hash01(i * 9.7) * 320 + Math.sin(lt * 12 + i) * 24;
          ctx.beginPath(); ctx.ellipse(lx, ly, 12, 5, -0.2, 0, Math.PI * 2); ctx.fill();
        }

        // Plague Doctor briskly hop-walking across foreground street!
        const docX = lerp(-120, W + 120, clamp(lt / 4.0, 0, 1));
        drawPuppet(ctx, { x: docX, y: 865, scale: 2.35, dir: 1, role: 'plague', phase: (lt * 2.4) % 1, mode: 'hop' });

        // Slanted pouring rain streaks
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)'; ctx.lineWidth = 3;
        for (let r = 0; r < 65; r++) {
          const rx = ((hash01(r * 11.1) * W - lt * 420) % W + W) % W;
          const ry = ((hash01(r * 17.3) * H + lt * 1200) % H);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 18, ry + 52); ctx.stroke();
        }

        // Red Flashing Corporate Crisis Ticker Banner across top
        const blink = Math.sin(lt * 14) > -0.3;
        ctx.fillStyle = blink ? '#dc2626' : '#7f1d1d';
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        ctx.fillRect(0, 24, W, 74); ctx.strokeRect(-4, 24, W + 8, 74);
        ctx.fillStyle = '#ffffff'; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⚠  SERVER OUTAGE  ·  CROP FAILURE -50%  ·  PANIC MODE  ⚠', W / 2, 62);

        if (isFlash) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'; ctx.fillRect(0, 0, W, H);
        }
        ctx.restore();
      }

      // --- #28: victory_triumph (25.5s - 29.5s) ---
      function renderVictoryTriumph(ctx, lt) {
        // Bright sunlit sky + golden rays
        const sky = ctx.createLinearGradient(0, 0, 0, 620);
        sky.addColorStop(0, '#0284c7'); sky.addColorStop(0.6, '#7dd3fc'); sky.addColorStop(1, '#fef08a');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

        // Massive Ornate Marble Triumphal Arch in midground
        ctx.fillStyle = '#f5f0e6'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
        rrect(ctx, 560, 140, 800, 560, 14); ctx.fill(); ctx.stroke();
        // Archway cutout
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.moveTo(760, 700); ctx.lineTo(760, 440); ctx.arc(W / 2, 440, 200, Math.PI, 0); ctx.lineTo(1160, 700); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#991b1b'; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('VICTORIA · YEAR 200', W / 2, 225);

        // Grand sunlit Roman Avenue
        ctx.fillStyle = '#e7dec8'; ctx.fillRect(0, 680, W, 400);
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

        // 20+ Pre-baked Cheering Citizens lining both sides of the avenue
        for (let i = 0; i < 10; i++) {
          stampCitizen(ctx, i, lt * 12 + i * 1.1, 80 + i * 54, 760 + (i % 3) * 48, 0.95 + (i % 3) * 0.14, false);
          stampCitizen(ctx, i + 2, lt * 12 + i * 1.3, W - 80 - i * 54, 760 + (i % 3) * 48, 0.95 + (i % 3) * 0.14, true);
        }

        // Gleaming Golden Roman Chariot pulled by White Horses rolling forward
        const cx = lerp(680, 960, smoothstep(0, 2.2, lt));
        const bob = Math.sin(lt * 16) * 5;
        ctx.save(); ctx.translate(cx, 815 + bob);

        // Stylized White Horse silhouette in front
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        rrect(ctx, 110, -110, 165, 76, 30); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(265, -135, 34, 46, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Galloping legs
        const legS = Math.sin(lt * 18) * 18;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(135, -40); ctx.lineTo(125 - legS, 28);
        ctx.moveTo(245, -40); ctx.lineTo(255 + legS, 28);
        ctx.stroke();

        // Emperor waving triumphantly inside chariot
        drawPuppet(ctx, { x: -35, y: -30, scale: 2.1, dir: 1, role: 'king', face: 'proud', phase: lt * 2, mode: 'wave' });

        // Golden Chariot Body + Spinning Spoked Wheel
        ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-140, -12); ctx.lineTo(75, -12); ctx.lineTo(50, -120); ctx.lineTo(-125, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(-35, 0); ctx.rotate(lt * 10);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let sp = 0; sp < 4; sp++) {
          ctx.beginPath(); ctx.moveTo(Math.cos(sp * Math.PI / 4) * -52, Math.sin(sp * Math.PI / 4) * -52);
          ctx.lineTo(Math.cos(sp * Math.PI / 4) * 52, Math.sin(sp * Math.PI / 4) * 52); ctx.stroke();
        }
        ctx.restore();
        ctx.restore();

        // Golden Trumpets in both top corners blowing musical notes ♪ ♫
        [[80, 110, 1], [W - 80, 110, -1]].forEach(([tx, ty, d]) => {
          ctx.save(); ctx.translate(tx, ty); ctx.scale(d, 1);
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(130, -34); ctx.lineTo(130, 34); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.fillRect(55, 16, 48, 54); ctx.strokeRect(55, 16, 48, 54);
          ctx.fillStyle = '#fef08a'; ctx.font = `900 42px ${FONT}`;
          ctx.fillText('♪ ♫', 155 + Math.sin(lt * 8) * 14, -10 + Math.cos(lt * 8) * 12);
          ctx.restore();
        });

        // Dense Flower Petals & Golden Confetti Shower
        const cols = ['#facc15', '#ef4444', '#f472b6', '#22c55e', '#ffffff', '#38bdf8'];
        for (let i = 0; i < 80; i++) {
          const px = ((hash01(i * 11.3) * W + Math.sin(lt * 4 + i) * 40) % W + W) % W;
          const py = ((hash01(i * 19.7) * H + lt * (200 + (i % 4) * 45)) % (H + 40)) - 20;
          ctx.fillStyle = cols[i % cols.length];
          ctx.fillRect(px, py, 14, 8);
        }

        // 1.8s (27.3s absolute): YEAR-END PARTY! Stamp
        if (lt >= 1.8) {
          drawStamp(ctx, 'YEAR-END PARTY! ★ 99% APPROVAL', W / 2, 340, easeOutBack(clamp((lt - 1.8) / 0.28, 0, 1)), '#15803d', '#fef08a', -0.05);
        }
      }

// ---- app hook ----
const FN = {
  royal_group_chat: renderRoyalGroupChat,
  treasury_vault: renderTreasuryVault,
  spy_alley: renderSpyAlley,
  dungeon_exile: renderDungeonExile,
  tech_blueprint: renderTechBlueprint,
  disaster_crisis: renderDisasterCrisis,
  victory_triumph: renderVictoryTriumph
};
const DUR = Object.fromEntries(SCENES.map(s => [s.id, s.end - s.start]));
let baked = false;
export const IDS = Object.keys(FN);
// texts: {"TEXT IN THE SCENE": "REPLACEMENT"} swaps any text the scene writes (drawing code untouched)
export function renderScene(ctx, id, u, texts) {
  if (!baked) { prebakeCitizens(); baked = true; }
  const map = texts && Object.keys(texts).length ? texts : null, sw = s => (map && Object.prototype.hasOwnProperty.call(map, s) ? String(map[s]) : s);
  const f = ctx.fillText, st = ctx.strokeText, mt = ctx.measureText;
  if (map) { globalThis.EMPIRE_SWAP_INSTALL(ctx, sw, f, st, mt); } globalThis.EMPIRE_TEXT_SWAP = map ? sw : null;
  try { FN[id](ctx, Math.min(0.999, Math.max(0, u)) * DUR[id]); }
  finally { globalThis.EMPIRE_TEXT_SWAP = null; if (map) { delete ctx.fillText; delete ctx.strokeText; delete ctx.measureText; } }
}
