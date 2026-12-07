// Battle scenes taken from the "Empire Studio — Battle & New Scenes Demo" page (drawing code unchanged).
// The demo draws on a 1280x720 canvas on one 18 s timeline: army_march 0-4 s, battle_clash 4-10 s, battle_topdown 10-15 s,
// village_market 15-18 s. Only its fixed texts and numbers were turned into TX fields that the app fills from the beat params.
const W = 1280, H = 720, INK = '#2a1a1f';
export const TX = {};
      function clamp(v, min = 0, max = 1) {
        return v < min ? min : v > max ? max : v;
      }
      function lerp(a, b, u) {
        return a + (b - a) * u;
      }
      function smoothstep(a, b, x) {
        const u = clamp((x - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      }
      function easeOutBack(u) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
      }
      function seeded(seed) {
        let s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
        return s - Math.floor(s);
      }
      function formatTime(sec) {
        const s = clamp(sec, 0, DURATION);
        const whole = Math.floor(s);
        const tenth = Math.floor((s - whole) * 10);
        return `00:${String(whole).padStart(2, '0')}.${tenth}`;
      }

      // =========================================================================
      // 2. VECTOR 2D PUPPET RENDERER (MATCHES char2d.mjs / memes.mjs STYLE)
      // =========================================================================

      function drawRoundedRect(ctx, x, y, w, h, r) {
        const rr = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.arcTo(x + w, y, x + w, y + h, rr);
        ctx.arcTo(x + w, y + h, x, y + h, rr);
        ctx.arcTo(x, y + h, x, y, rr);
        ctx.arcTo(x, y, x + w, y, rr);
        ctx.closePath();
      }

      /**
       * Draws a bold comic meme face on the oversized pure-white head.
       */
      function drawMemeFace(ctx, face, cx, cy, R, dir = 1) {
        ctx.save();
        ctx.translate(cx + dir * R * 0.14, cy);
        ctx.strokeStyle = INK;
        ctx.fillStyle = INK;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const exL = -R * 0.28;
        const exR = R * 0.24;
        const ey = -R * 0.08;
        const my = R * 0.26;

        if (face === 'angry' || face === 'rage') {
          // Slanted thick angry brows
          ctx.lineWidth = Math.max(3, R * 0.12);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.18, ey - R * 0.24);
          ctx.lineTo(exL + R * 0.14, ey - R * 0.06);
          ctx.moveTo(exR + R * 0.18, ey - R * 0.24);
          ctx.lineTo(exR - R * 0.14, ey - R * 0.06);
          ctx.stroke();

          // Sharp eyes
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.arc(exR, ey + R * 0.05, R * 0.095, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(exL - R * 0.03, ey + R * 0.02, R * 0.03, 0, Math.PI * 2);
          ctx.arc(exR - R * 0.03, ey + R * 0.02, R * 0.03, 0, Math.PI * 2);
          ctx.fill();

          if (face === 'rage') {
            // Wide roaring mouth with teeth bars
            ctx.fillStyle = '#7f1d1d';
            ctx.lineWidth = Math.max(2.5, R * 0.08);
            drawRoundedRect(ctx, -R * 0.34, my - R * 0.08, R * 0.68, R * 0.36, R * 0.12);
            ctx.fill();
            ctx.stroke();
            // Upper & lower teeth
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-R * 0.28, my - R * 0.06, R * 0.56, R * 0.1);
            ctx.fillRect(-R * 0.24, my + R * 0.17, R * 0.48, R * 0.09);
            // Anger vein on forehead
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = Math.max(2, R * 0.075);
            const vx = -dir * R * 0.42;
            const vy = -R * 0.42;
            ctx.beginPath();
            ctx.moveTo(vx - 6, vy - 2); ctx.quadraticCurveTo(vx - 1, vy - 1, vx - 2, vy - 7);
            ctx.moveTo(vx + 6, vy - 2); ctx.quadraticCurveTo(vx + 1, vy - 1, vx + 2, vy - 7);
            ctx.moveTo(vx - 6, vy + 5); ctx.quadraticCurveTo(vx - 1, vy + 4, vx - 2, vy + 10);
            ctx.moveTo(vx + 6, vy + 5); ctx.quadraticCurveTo(vx + 1, vy + 4, vx + 2, vy + 10);
            ctx.stroke();
          } else {
            // Gritted teeth rectangle
            ctx.fillStyle = '#ffffff';
            ctx.lineWidth = Math.max(2.5, R * 0.08);
            drawRoundedRect(ctx, -R * 0.28, my - R * 0.04, R * 0.56, R * 0.22, R * 0.08);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-R * 0.1, my - R * 0.04); ctx.lineTo(-R * 0.1, my + R * 0.18);
            ctx.moveTo(R * 0.1, my - R * 0.04); ctx.lineTo(R * 0.1, my + R * 0.18);
            ctx.stroke();
          }
        } else if (face === 'strain') {
          // Squeezed > < eyes
          ctx.lineWidth = Math.max(3, R * 0.11);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.14, ey - R * 0.12);
          ctx.lineTo(exL + R * 0.12, ey);
          ctx.lineTo(exL - R * 0.14, ey + R * 0.12);
          ctx.moveTo(exR + R * 0.14, ey - R * 0.12);
          ctx.lineTo(exR - R * 0.12, ey);
          ctx.lineTo(exR + R * 0.14, ey + R * 0.12);
          ctx.stroke();

          // Wide gritted mouth
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.08);
          drawRoundedRect(ctx, -R * 0.34, my - R * 0.05, R * 0.68, R * 0.26, R * 0.09);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          for (let i = -2; i <= 2; i++) {
            ctx.moveTo(i * R * 0.12, my - R * 0.05);
            ctx.lineTo(i * R * 0.12, my + R * 0.21);
          }
          ctx.stroke();

          // Blue sweat drop
          ctx.fillStyle = '#60a5fa';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(R * 0.52, -R * 0.45);
          ctx.quadraticCurveTo(R * 0.66, -R * 0.18, R * 0.52, -R * 0.14);
          ctx.quadraticCurveTo(R * 0.38, -R * 0.18, R * 0.52, -R * 0.45);
          ctx.fill();
          ctx.stroke();
        } else if (face === 'troll') {
          // Iconic smug troll squint + wide toothy grin
          ctx.lineWidth = Math.max(2.6, R * 0.09);
          ctx.beginPath();
          ctx.moveTo(exL - R * 0.18, ey - R * 0.16);
          ctx.quadraticCurveTo(exL, ey - R * 0.28, exL + R * 0.16, ey - R * 0.14);
          ctx.moveTo(exR - R * 0.16, ey - R * 0.14);
          ctx.quadraticCurveTo(exR, ey - R * 0.28, exR + R * 0.18, ey - R * 0.16);
          ctx.stroke();

          // Half-lid sly eyes
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(exL, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey + R * 0.02, R * 0.15, R * 0.09, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL + R * 0.04, ey + R * 0.02, R * 0.055, 0, Math.PI * 2);
          ctx.arc(exR + R * 0.04, ey + R * 0.02, R * 0.055, 0, Math.PI * 2);
          ctx.fill();

          // Huge cheeky grin
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-R * 0.42, my - R * 0.06);
          ctx.quadraticCurveTo(0, my + R * 0.1, R * 0.42, my - R * 0.1);
          ctx.quadraticCurveTo(R * 0.32, my + R * 0.34, 0, my + R * 0.32);
          ctx.quadraticCurveTo(-R * 0.32, my + R * 0.34, -R * 0.42, my - R * 0.06);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.lineWidth = Math.max(1.8, R * 0.055);
          ctx.beginPath();
          ctx.moveTo(-R * 0.2, my); ctx.lineTo(-R * 0.18, my + R * 0.26);
          ctx.moveTo(0, my + R * 0.03); ctx.lineTo(0, my + R * 0.3);
          ctx.moveTo(R * 0.2, my); ctx.lineTo(R * 0.18, my + R * 0.26);
          ctx.stroke();
        } else if (face === 'terrified') {
          // Huge wide eyes + tiny pupils
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = Math.max(2.5, R * 0.08);
          ctx.beginPath();
          ctx.ellipse(exL, ey, R * 0.16, R * 0.21, 0, 0, Math.PI * 2);
          ctx.ellipse(exR, ey, R * 0.16, R * 0.21, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.045, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.045, 0, Math.PI * 2);
          ctx.fill();

          // Screaming mouth
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.ellipse(0, my + R * 0.12, R * 0.22, R * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (face === 'ko') {
          // Spiral KO eyes
          ctx.lineWidth = Math.max(2.4, R * 0.08);
          [exL, exR].forEach(ex => {
            ctx.beginPath();
            for (let a = 0; a < Math.PI * 4; a += 0.35) {
              const rr = (a / (Math.PI * 4)) * R * 0.18;
              const px = ex + Math.cos(a) * rr;
              const py = ey + Math.sin(a) * rr;
              if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          });
          // Wavy mouth + pink tongue
          ctx.beginPath();
          ctx.moveTo(-R * 0.24, my + R * 0.05);
          ctx.quadraticCurveTo(0, my - R * 0.05, R * 0.24, my + R * 0.05);
          ctx.stroke();
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.arc(R * 0.08, my + R * 0.14, R * 0.11, 0, Math.PI);
          ctx.fill();
          ctx.stroke();
        } else if (face === 'delight' || face === 'proud') {
          // Rosy cheeks
          ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
          ctx.beginPath();
          ctx.ellipse(exL - R * 0.12, ey + R * 0.22, R * 0.14, R * 0.08, 0, 0, Math.PI * 2);
          ctx.ellipse(exR + R * 0.12, ey + R * 0.22, R * 0.14, R * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();

          // Happy curved eyes
          ctx.lineWidth = Math.max(3, R * 0.105);
          ctx.beginPath();
          ctx.arc(exL, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(exR, ey + R * 0.04, R * 0.13, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();

          // Big happy smile
          ctx.fillStyle = face === 'delight' ? '#ef4444' : '#ffffff';
          ctx.beginPath();
          ctx.arc(0, my - R * 0.04, R * 0.26, 0.05 * Math.PI, 0.95 * Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Neutral determined eyes
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(exL, ey, R * 0.09, 0, Math.PI * 2);
          ctx.arc(exR, ey, R * 0.09, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = Math.max(2.5, R * 0.085);
          ctx.beginPath();
          ctx.moveTo(-R * 0.18, my + R * 0.05);
          ctx.quadraticCurveTo(0, my + R * 0.12, R * 0.2, my + R * 0.02);
          ctx.stroke();
        }
        ctx.restore();
      }

      /**
       * Draws a single 2D vector puppet in the exact repo style.
       * Coordinate system: origin (x, y) is the ground contact point under the feet.
       */
      function drawPuppet(ctx, opts) {
        const {
          x = 0,
          y = 0,
          scale = 1,
          dir = 1,            // 1 = facing right, -1 = facing left
          faction = 'roman',  // 'roman' | 'gaul' | 'citizen' | 'emperor'
          build = 'standard', // 'standard' | 'chad' | 'brute'
          weapon = 'spear',   // 'spear' | 'sword' | 'axe' | 'none'
          shield = true,
          helmet = 'roman',   // 'roman' | 'gaul' | 'crown' | 'none'
          cape = false,
          face = 'angry',
          phase = 0,          // 0..1 animation phase
          mode = 'march',     // 'march' | 'thrust' | 'slash' | 'tumble' | 'cheer'
          capeLag = 0
        } = opts;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const isTumble = mode === 'tumble';
        if (isTumble) {
          ctx.translate(0, -68);
          ctx.rotate(phase * Math.PI * 2 * (dir > 0 ? 1 : -1));
          ctx.translate(0, 68);
        }

        // Proportions matching bean torso + oversized pure-white round head
        const wMul = build === 'chad' ? 1.24 : build === 'brute' ? 1.32 : 1.0;
        const hMul = build === 'chad' ? 1.08 : build === 'brute' ? 1.12 : 1.0;
        const torsoW = 24 * wMul;
        const torsoH = 44 * hMul;
        const legLen = 36 * hMul;
        const headR = 26 * (build === 'brute' ? 1.04 : 1.0);

        const cyc = phase * Math.PI * 2;
        let bob = 0;
        let lean = 0;
        let legA = 0;
        let legB = 0;
        let armBackAng = 0.4;
        let armFrontAng = -0.35;
        let thrustExt = 0;

        if (mode === 'march') {
          bob = Math.abs(Math.sin(cyc)) * -5.5;
          lean = 0.08 * dir;
          legA = Math.sin(cyc) * 0.55;
          legB = -Math.sin(cyc) * 0.55;
          armFrontAng = -0.25 + Math.sin(cyc) * 0.16;
          armBackAng = 0.22 - Math.sin(cyc) * 0.18;
        } else if (mode === 'thrust') {
          bob = Math.sin(cyc * 2) * -3.5;
          lean = (0.14 + Math.max(0, Math.sin(cyc)) * 0.12) * dir;
          legA = 0.42 + Math.sin(cyc) * 0.18;
          legB = -0.45 - Math.sin(cyc) * 0.15;
          thrustExt = Math.max(0, Math.sin(cyc)) * 22;
          armFrontAng = -0.15;
          armBackAng = 0.12;
        } else if (mode === 'slash') {
          bob = Math.sin(cyc * 2) * -4.0;
          const swing = Math.sin(cyc);
          lean = (0.12 + swing * 0.15) * dir;
          legA = 0.46;
          legB = -0.42;
          armFrontAng = -1.35 + (swing + 1) * 1.15;
          armBackAng = 0.25;
        } else if (mode === 'cheer') {
          bob = Math.abs(Math.sin(cyc)) * -14;
          lean = Math.sin(cyc) * 0.06;
          legA = Math.sin(cyc) * 0.22;
          legB = -Math.sin(cyc) * 0.22;
          armFrontAng = -2.35 + Math.sin(cyc * 2) * 0.25;
          armBackAng = -2.15 - Math.sin(cyc * 2) * 0.25;
        } else if (mode === 'tumble') {
          legA = 0.85;
          legB = -0.95;
          armFrontAng = -2.2;
          armBackAng = 1.6;
        }

        const hipY = -legLen + bob;
        const shoulderY = hipY - torsoH * 0.74;
        const headY = hipY - torsoH - headR * 0.72;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Ground shadow (skip if tumbling in air)
        if (!isTumble) {
          ctx.fillStyle = 'rgba(20, 12, 16, 0.26)';
          ctx.beginPath();
          ctx.ellipse(0, 0, torsoW * 0.95, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing Cape (behind character)
        if (cape) {
          const capeCol = faction === 'gaul' ? '#4c1d95' : '#991b1b';
          const capeTrim = faction === 'gaul' ? '#a855f7' : '#e2b13c';
          const wave1 = Math.sin(cyc + capeLag) * 10;
          const wave2 = Math.cos(cyc * 1.3 + capeLag) * 7;
          ctx.save();
          ctx.fillStyle = capeCol;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.moveTo(-dir * torsoW * 0.35, shoulderY - 2);
          ctx.quadraticCurveTo(
            -dir * (torsoW * 1.45 + 14),
            shoulderY + 22 + wave1 * 0.4,
            -dir * (torsoW * 1.75 + 24 + wave2),
            hipY + 26 + wave1
          );
          ctx.lineTo(-dir * (torsoW * 0.7 + 8), hipY + 30 + wave2 * 0.6);
          ctx.quadraticCurveTo(-dir * torsoW * 0.45, hipY + 4, -dir * torsoW * 0.15, shoulderY + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Cape bottom trim accent
          ctx.strokeStyle = capeTrim;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-dir * (torsoW * 1.7 + 22 + wave2), hipY + 24 + wave1);
          ctx.lineTo(-dir * (torsoW * 0.75 + 8), hipY + 27 + wave2 * 0.6);
          ctx.stroke();
          ctx.restore();
        }

        // Helper to draw solid black stick limb + L-shaped foot
        const drawLeg = (angle, hipOffX) => {
          const hx = hipOffX;
          const hy = hipY + 2;
          const kneeX = hx + Math.sin(angle) * legLen * 0.54 + dir * 4;
          const kneeY = hy + Math.cos(angle) * legLen * 0.54;
          const footX = hx + Math.sin(angle * 0.85) * legLen;
          const footY = Math.min(0, hy + Math.cos(angle * 0.85) * legLen);

          ctx.strokeStyle = INK;
          ctx.lineWidth = 7.2;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(kneeX, kneeY);
          ctx.lineTo(footX, footY);
          // L-shaped cartoon foot
          ctx.lineTo(footX + dir * 12, footY);
          ctx.stroke();
        };

        // Back leg
        drawLeg(legB, -dir * 6);

        // Back arm (holds shield for shield-bearers, or cheering)
        ctx.save();
        ctx.translate(0, shoulderY);
        const backHandX = Math.cos(armBackAng) * 24 * dir;
        const backHandY = Math.sin(armBackAng) * 22 + 12;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6.6;
        ctx.beginPath();
        ctx.moveTo(-dir * torsoW * 0.35, 2);
        ctx.lineTo(backHandX, backHandY);
        ctx.stroke();
        ctx.restore();

        // Front leg
        drawLeg(legA, dir * 6);

        // Bean Torso with lean
        ctx.save();
        ctx.translate(0, hipY);
        ctx.rotate(lean);

        let baseCol = '#b91c1c';
        let shadeCol = '#7f1d1d';
        if (faction === 'gaul') {
          baseCol = '#6b46c1';
          shadeCol = '#44288a';
        } else if (faction === 'citizen') {
          baseCol = opts.citizenColor || '#e2b13c';
          shadeCol = '#9a6b1b';
        } else if (faction === 'emperor') {
          baseCol = '#dc2626';
          shadeCol = '#991b1b';
        }

        const grad = ctx.createLinearGradient(-torsoW, -torsoH, torsoW, -torsoH);
        grad.addColorStop(0, baseCol);
        grad.addColorStop(0.65, baseCol);
        grad.addColorStop(1, shadeCol);

        ctx.fillStyle = grad;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.2;

        // Cute rounded bean body path
        ctx.beginPath();
        ctx.moveTo(-torsoW * 0.84, -torsoH * 0.14);
        ctx.bezierCurveTo(-torsoW * 1.06, -torsoH * 0.55, -torsoW * 0.88, -torsoH, 0, -torsoH);
        ctx.bezierCurveTo(torsoW * 0.88, -torsoH, torsoW * 1.06, -torsoH * 0.55, torsoW * 0.84, -torsoH * 0.14);
        ctx.quadraticCurveTo(torsoW * 0.72, 4, 0, 4);
        ctx.quadraticCurveTo(-torsoW * 0.72, 4, -torsoW * 0.84, -torsoH * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Outfit armor / tunic details
        if (faction === 'roman') {
          // Steel breastplate (lorica)
          const armorGrad = ctx.createLinearGradient(-torsoW * 0.8, 0, torsoW * 0.8, 0);
          armorGrad.addColorStop(0, '#cfd5e2');
          armorGrad.addColorStop(0.6, '#aeb4c2');
          armorGrad.addColorStop(1, '#7a8294');
          ctx.fillStyle = armorGrad;
          drawRoundedRect(ctx, -torsoW * 0.76, -torsoH * 0.88, torsoW * 1.52, torsoH * 0.58, 9);
          ctx.fill();
          ctx.lineWidth = 3.2;
          ctx.stroke();

          // Horizontal armor bands & gold belt trim
          ctx.strokeStyle = '#5c6373';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-torsoW * 0.72, -torsoH * 0.66); ctx.lineTo(torsoW * 0.72, -torsoH * 0.66);
          ctx.moveTo(-torsoW * 0.72, -torsoH * 0.48); ctx.lineTo(torsoW * 0.72, -torsoH * 0.48);
          ctx.stroke();

          // Gold waist trim
          ctx.fillStyle = '#e2b13c';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.8;
          ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
          ctx.strokeRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 7);
        } else if (faction === 'gaul') {
          // Dark leather cross-strap + iron buckle
          ctx.strokeStyle = '#4a3a2c';
          ctx.lineWidth = 8.5;
          ctx.beginPath();
          ctx.moveTo(-torsoW * 0.65, -torsoH * 0.88);
          ctx.lineTo(torsoW * 0.65, -torsoH * 0.25);
          ctx.stroke();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          // Belt
          ctx.fillStyle = '#3f3025';
          ctx.fillRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 8);
          ctx.strokeRect(-torsoW * 0.82, -torsoH * 0.34, torsoW * 1.64, 8);
          ctx.fillStyle = '#aeb4c2';
          ctx.fillRect(-5, -torsoH * 0.34, 10, 8);
          ctx.strokeRect(-5, -torsoH * 0.34, 10, 8);
        } else if (faction === 'emperor') {
          // Gold imperial sash
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(-torsoW * 0.65, -torsoH * 0.9);
          ctx.lineTo(torsoW * 0.68, -torsoH * 0.2);
          ctx.stroke();
        } else if (faction === 'citizen') {
          // Diagonal cream toga sash
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(-torsoW * 0.62, -torsoH * 0.88);
          ctx.lineTo(torsoW * 0.62, -torsoH * 0.22);
          ctx.stroke();
        }

        // Oversized Pure-White Round Head
        const localHeadY = headY - hipY;
        ctx.save();
        ctx.translate(0, localHeadY);

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, headR * 1.04, headR * 0.97, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle cool toon rim shadow on back side of head
        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(180, 192, 214, 0.26)';
        ctx.beginPath();
        ctx.ellipse(-dir * headR * 0.72, 2, headR * 0.75, headR * 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, headR * 1.04, headR * 0.97, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Face expression
        drawMemeFace(ctx, face, 0, 2, headR, dir);

        // Helmet / Crown
        if (helmet === 'roman') {
          // Sweeping crimson crest
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(-dir * headR * 0.9, -headR * 0.65);
          ctx.quadraticCurveTo(0, -headR * 1.85, dir * headR * 0.95, -headR * 0.95);
          ctx.quadraticCurveTo(dir * headR * 0.45, -headR * 0.85, -dir * headR * 0.7, -headR * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Steel dome
          const hGrad = ctx.createLinearGradient(-headR, -headR, headR, -headR);
          hGrad.addColorStop(0, '#d9dde6');
          hGrad.addColorStop(1, '#8c94a6');
          ctx.fillStyle = hGrad;
          ctx.beginPath();
          ctx.arc(0, -headR * 0.22, headR * 1.05, Math.PI * 1.02, Math.PI * 1.98);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Gold brow band
          ctx.fillStyle = '#e2b13c';
          drawRoundedRect(ctx, -headR * 1.04, -headR * 0.34, headR * 2.08, 7, 3);
          ctx.fill();
          ctx.stroke();
        } else if (helmet === 'gaul') {
          // Dark iron horned / crested helm
          ctx.fillStyle = '#e5e7eb';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.2;
          // Left & right horns
          ctx.beginPath();
          ctx.moveTo(-headR * 0.75, -headR * 0.68);
          ctx.quadraticCurveTo(-headR * 1.38, -headR * 1.25, -headR * 0.95, -headR * 1.55);
          ctx.quadraticCurveTo(-headR * 0.85, -headR * 1.1, -headR * 0.45, -headR * 0.82);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(headR * 0.75, -headR * 0.68);
          ctx.quadraticCurveTo(headR * 1.38, -headR * 1.25, headR * 0.95, -headR * 1.55);
          ctx.quadraticCurveTo(headR * 0.85, -headR * 1.1, headR * 0.45, -headR * 0.82);
          ctx.fill();
          ctx.stroke();

          // Dark purple plume for brute/boss
          if (build === 'brute') {
            ctx.fillStyle = '#7e22ce';
            ctx.beginPath();
            ctx.moveTo(-dir * headR * 0.4, -headR * 0.9);
            ctx.quadraticCurveTo(0, -headR * 1.8, dir * headR * 0.6, -headR * 1.05);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Dark iron cap
          ctx.fillStyle = '#4b5563';
          ctx.beginPath();
          ctx.arc(0, -headR * 0.24, headR * 1.04, Math.PI * 1.04, Math.PI * 1.96);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (helmet === 'crown') { if (globalThis.EMPIRE_KING_HAT === 'bicorne' && globalThis.EMPIRE_DRAW_BICORNE) globalThis.EMPIRE_DRAW_BICORNE(ctx, headR, typeof dir !== 'undefined' ? dir : 1); else {
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-headR * 0.82, -headR * 0.62);
          ctx.lineTo(-headR * 0.95, -headR * 1.42);
          ctx.lineTo(-headR * 0.36, -headR * 1.04);
          ctx.lineTo(0, -headR * 1.56);
          ctx.lineTo(headR * 0.36, -headR * 1.04);
          ctx.lineTo(headR * 0.95, -headR * 1.42);
          ctx.lineTo(headR * 0.82, -headR * 0.62);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Ruby gem
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(0, -headR * 0.88, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        }

        ctx.restore(); // End head

        // Front Arm + Weapon
        const shY = -torsoH * 0.72;
        const elbowX = dir * (14 + thrustExt * 0.45);
        const elbowY = shY + 12;
        const handX = dir * (22 + thrustExt) + Math.cos(armFrontAng) * 14 * dir;
        const handY = shY + 14 + Math.sin(armFrontAng) * 18;

        ctx.strokeStyle = INK;
        ctx.lineWidth = 6.8;
        ctx.beginPath();
        ctx.moveTo(dir * torsoW * 0.25, shY);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(handX, handY);
        ctx.stroke();

        // Draw Weapon gripped in front hand
        if (weapon === 'spear') {
          const spearAngle = mode === 'march' ? -0.52 * dir : 0.04 * dir;
          ctx.save();
          ctx.translate(handX, handY);
          ctx.rotate(spearAngle);
          // Wooden shaft
          ctx.strokeStyle = INK;
          ctx.lineWidth = 8.4;
          ctx.beginPath();
          ctx.moveTo(-dir * 34, 0);
          ctx.lineTo(dir * 52, 0);
          ctx.stroke();

          ctx.strokeStyle = '#a8683a';
          ctx.lineWidth = 4.4;
          ctx.beginPath();
          ctx.moveTo(-dir * 33, 0);
          ctx.lineTo(dir * 51, 0);
          ctx.stroke();

          // Steel leaf spearhead
          ctx.fillStyle = '#d9dde6';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(dir * 46, -6);
          ctx.lineTo(dir * 68, 0);
          ctx.lineTo(dir * 46, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else if (weapon === 'sword' || weapon === 'axe') {
          ctx.save();
          ctx.translate(handX, handY);
          const wRot = mode === 'slash'
            ? (armFrontAng + 0.5) * dir
            : -0.65 * dir;
          ctx.rotate(wRot);

          if (weapon === 'sword') {
            // Blade
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -4.5);
            ctx.lineTo(dir * 40, -5.5);
            ctx.lineTo(dir * 52, 0);
            ctx.lineTo(dir * 40, 5.5);
            ctx.lineTo(0, 4.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Gold crossguard
            ctx.fillStyle = '#e2b13c';
            drawRoundedRect(ctx, -3, -11, 7, 22, 3);
            ctx.fill();
            ctx.stroke();
          } else {
            // Gaul heavy axe
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(-dir * 8, 0);
            ctx.lineTo(dir * 38, 0);
            ctx.stroke();
            ctx.fillStyle = '#64748b';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(dir * 26, -3);
            ctx.quadraticCurveTo(dir * 44, -20, dir * 48, 0);
            ctx.quadraticCurveTo(dir * 44, 20, dir * 26, 3);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // Front Fist
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(handX, handY, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Shield (in front of chest/side for combat clarity)
        if (shield) {
          const sx = dir * (torsoW * 0.72 + (mode === 'thrust' ? 6 : 0));
          const sy = -torsoH * 0.44;
          ctx.save();
          ctx.translate(sx, sy);
          if (faction === 'roman') {
            ctx.fillStyle = '#e8443a';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 15, 24, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Gold rim & central boss
            ctx.strokeStyle = '#f2c230';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 11.5, 19.5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#f2c230';
            ctx.beginPath();
            ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.fillStyle = '#4a3a2c';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#9ca3af';
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore(); // End torso lean
        ctx.restore(); // End puppet
      }

      // =========================================================================
      // 3. REAL SPRITE PRE-BAKING ENGINE (4 SHEETS x 12 FRAMES = 48 FRAMES)
      // =========================================================================
      const SPRITE_FRAMES = 12;
      const SPRITE_FW = 190;
      const SPRITE_FH = 190;
      const SPRITES = {};

      function buildSpriteSheet(label, drawFrameFn) {
        const c = document.createElement('canvas');
        c.width = SPRITE_FW * SPRITE_FRAMES;
        c.height = SPRITE_FH;
        const g = c.getContext('2d');
        for (let i = 0; i < SPRITE_FRAMES; i++) {
          g.save();
          g.translate(i * SPRITE_FW + SPRITE_FW * 0.5, SPRITE_FH - 24);
          drawFrameFn(g, i / SPRITE_FRAMES);
          g.restore();
        }
        return { label, canvas: c, fw: SPRITE_FW, fh: SPRITE_FH, frames: SPRITE_FRAMES };
      }

      function prebakeAllSprites() {
        // Sheet 1: Roman Spear+Shield Soldier (march & thrust)
        SPRITES.roman_spear = buildSpriteSheet(
          'Sheet 1: Roman Spear + Shield (March & Thrust — 12 frames)',
          (g, p) => drawPuppet(g, {
            faction: 'roman',
            weapon: 'spear',
            shield: true,
            helmet: 'roman',
            face: 'angry',
            dir: 1,
            phase: p,
            mode: 'march'
          })
        );

        // Sheet 2: Roman Sword Soldier (slash cycle)
        SPRITES.roman_sword = buildSpriteSheet(
          'Sheet 2: Roman Gladius Soldier (Melee Slash — 12 frames)',
          (g, p) => drawPuppet(g, {
            faction: 'roman',
            weapon: 'sword',
            shield: true,
            helmet: 'roman',
            face: 'rage',
            dir: 1,
            phase: p,
            mode: 'slash'
          })
        );

        // Sheet 3: Gaul Rebel Soldier (charge & axe/sword swing, facing left)
        SPRITES.gaul_fighter = buildSpriteSheet(
          'Sheet 3: Gaul Rebel Soldier (Charge & Swing — 12 frames)',
          (g, p) => drawPuppet(g, {
            faction: 'gaul',
            weapon: 'axe',
            shield: true,
            helmet: 'gaul',
            face: 'rage',
            dir: -1,
            phase: p,
            mode: 'slash'
          })
        );

        // Sheet 4: Defeated Gaul Soldier (knocked-flying KO tumble)
        SPRITES.gaul_tumble = buildSpriteSheet(
          'Sheet 4: Knocked-Flying Defeated Rebel (KO Tumble — 12 frames)',
          (g, p) => drawPuppet(g, {
            faction: 'gaul',
            weapon: 'none',
            shield: false,
            helmet: 'gaul',
            face: 'ko',
            dir: -1,
            phase: p,
            mode: 'tumble'
          })
        );
      }

      function stampSprite(ctx, sheet, frameFloat, x, y, scale = 1, flipX = false) {
        const idx = ((Math.floor(frameFloat) % sheet.frames) + sheet.frames) % sheet.frames;
        const sx = idx * sheet.fw;
        const dw = sheet.fw * scale;
        const dh = sheet.fh * scale;
        ctx.save();
        ctx.translate(x, y);
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(sheet.canvas, sx, 0, sheet.fw, sheet.fh, -dw * 0.5, -dh + 24 * scale, dw, dh);
        ctx.restore();
      }

      // =========================================================================
      // 4. PRE-GENERATED DATA FOR MARCH, CLASH, 380-UNIT TOPDOWN & MARKET
      // =========================================================================

      // 28 marching Roman soldiers across 3 depth layers
      const MARCH_SOLDIERS = [];
      for (let row = 0; row < 3; row++) {
        const count = row === 0 ? 11 : row === 1 ? 10 : 7;
        for (let i = 0; i < count; i++) {
          MARCH_SOLDIERS.push({
            row,
            baseX: -120 + i * (row === 0 ? 115 : row === 1 ? 132 : 168) + seeded(row * 50 + i) * 38,
            y: row === 0 ? 455 : row === 1 ? 515 : 592,
            scale: row === 0 ? 0.56 : row === 1 ? 0.74 : 0.94,
            phaseOff: seeded(row * 100 + i + 7),
            speed: row === 0 ? 64 : row === 1 ? 82 : 104,
            hasBanner: row === 1 && (i === 2 || i === 6)
          });
        }
      }

      // 44 mass clash soldiers across 3 depth layers
      const CLASH_UNITS = [];
      for (let row = 0; row < 3; row++) {
        const perSide = row === 0 ? 8 : row === 1 ? 8 : 6;
        const baseY = row === 0 ? 448 : row === 1 ? 520 : 604;
        const scale = row === 0 ? 0.58 : row === 1 ? 0.78 : 0.96;
        for (let i = 0; i < perSide; i++) {
          // Roman unit (left side)
          CLASH_UNITS.push({
            side: 'roman',
            row,
            startX: 110 + i * 54 + seeded(row * 31 + i) * 24 - 380,
            clashX: 250 + i * 48 + seeded(row * 17 + i) * 20,
            y: baseY + (seeded(i * 9 + row) - 0.5) * 16,
            scale,
            sheetKey: i % 2 === 0 ? 'roman_spear' : 'roman_sword',
            phaseOff: seeded(i * 13 + row * 7)
          });
          // Gaul unit (right side)
          CLASH_UNITS.push({
            side: 'gaul',
            row,
            startX: 1170 - i * 54 - seeded(row * 43 + i) * 24 + 380,
            clashX: 1030 - i * 48 - seeded(row * 29 + i) * 20,
            y: baseY + (seeded(i * 11 + row) - 0.5) * 16,
            scale,
            sheetKey: 'gaul_fighter',
            phaseOff: seeded(i * 19 + row * 11)
          });
        }
      }

      // 30 parabolic arrows during 4.1s - 5.6s
      const CLASH_ARROWS = [];
      for (let i = 0; i < 32; i++) {
        const fromLeft = i % 2 === 0;
        CLASH_ARROWS.push({
          fromLeft,
          startT: 4.05 + seeded(i * 5.3) * 1.15,
          dur: 0.72 + seeded(i * 7.1) * 0.28,
          x0: fromLeft ? -40 + seeded(i * 2.1) * 220 : W + 40 - seeded(i * 2.1) * 220,
          y0: 410 + seeded(i * 3.7) * 90,
          x1: fromLeft ? 680 + seeded(i * 4.3) * 520 : 80 + seeded(i * 4.3) * 520,
          y1: 440 + seeded(i * 6.9) * 160,
          arcH: 150 + seeded(i * 8.3) * 120
        });
      }

      // Knocked-flying Gaul soldiers in battle_clash
      const LAUNCHED_REBELS = [
        { launchT: 5.55, x0: 660, y0: 540, vx: 380, vy: -420, scale: 0.85 },
        { launchT: 6.45, x0: 690, y0: 485, vx: 420, vy: -450, scale: 0.72 },
        { launchT: 7.35, x0: 645, y0: 575, vx: 460, vy: -480, scale: 0.92 },
        { launchT: 8.20, x0: 675, y0: 505, vx: 410, vy: -430, scale: 0.78 },
        { launchT: 9.05, x0: 665, y0: 550, vx: 440, vy: -460, scale: 0.88 }
      ];

      // 380 Instanced Top-Down Units for battle_topdown
      const TOPDOWN_UNITS = [];
      // 170 Roman cohorts (right/east side of Tiber river, x > 690)
      function addBlock(faction, rows, cols, x0, y0, dx, dy, role) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = TOPDOWN_UNITS.length;
            TOPDOWN_UNITS.push({
              id: idx,
              faction,
              role,
              homeX: x0 + c * dx + (seeded(idx * 3.1) - 0.5) * 3,
              homeY: y0 + r * dy + (seeded(idx * 5.7) - 0.5) * 3,
              jitterSeed: seeded(idx * 11.3) * 100,
              dieTime: role === 'front' && seeded(idx * 17.9) < (faction === 'gaul' ? 0.42 : 0.16)
                ? 10.4 + seeded(idx * 23.1) * 3.4
                : 99,
              routSpeed: 120 + seeded(idx * 29.7) * 140,
              routAngle: Math.PI + (seeded(idx * 37.3) - 0.5) * 0.95
            });
          }
        }
      }
      // Roman East Bank & Bridgehead (170 units)
      addBlock('roman', 6, 10, 686, 336, 14, 13, 'front');   // 60 bridge shield wall
      addBlock('roman', 5, 11, 855, 225, 16, 15, 'reserve'); // 55 north cohort
      addBlock('roman', 5, 11, 855, 455, 16, 15, 'reserve'); // 55 south cohort

      // Gaul West Bank & Bridge Assault (210 units)
      addBlock('gaul', 6, 11, 470, 334, 15, 13, 'front');    // 66 bridge attackers
      addBlock('gaul', 6, 12, 260, 215, 16, 15, 'flank');    // 72 north rebel wing
      addBlock('gaul', 6, 12, 260, 445, 16, 15, 'flank');    // 72 south camp guard

      // 10 Cheering Citizens for village_market
      const CITIZENS = [];
      const citizenCols = ['#e2b13c', '#d97706', '#059669', '#2563eb', '#b91c1c', '#d97706', '#0d9488', '#dc2626', '#ca8a04', '#7c3aed'];
      for (let i = 0; i < 10; i++) {
        CITIZENS.push({
          x: 115 + i * 112 + (seeded(i * 9.1) - 0.5) * 28,
          y: i % 2 === 0 ? 595 : 535,
          scale: i % 2 === 0 ? 0.9 : 0.72,
          isSoldier: i === 2 || i === 7,
          color: citizenCols[i],
          phaseOff: seeded(i * 15.7),
          dir: i < 5 ? 1 : -1
        });
      }

      // =========================================================================
      // 5. SCENE RENDERERS
      // =========================================================================

      function drawImperialBanner(ctx, x, y, t, scale = 1, color = '#b91c1c') {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        // Tall golden pole
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -145); ctx.stroke();
        ctx.strokeStyle = '#a8683a';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -145); ctx.stroke();

        // Golden eagle finial
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-16, -150); ctx.lineTo(0, -162); ctx.lineTo(16, -150);
        ctx.lineTo(6, -143); ctx.lineTo(-6, -143); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Waving cloth flag (sine wave)
        const w1 = Math.sin(t * 7.5 + x * 0.02) * 8;
        const w2 = Math.cos(t * 8.2 + x * 0.03) * 10;
        ctx.fillStyle = color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(0, -138);
        ctx.bezierCurveTo(-24, -142 + w1, -46, -132 + w2, -72, -138 + w1);
        ctx.lineTo(-64, -95 + w2);
        ctx.bezierCurveTo(-42, -92 + w1, -22, -100 + w2, 0, -96);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // SPQR gold bar
        ctx.fillStyle = '#fde047';
        ctx.font = '900 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(TX.banner, -35, -112 + w1 * 0.5);
        ctx.restore();
      }

      /**
       * SCENE 1: army_march (0.0s - 4.0s)
       */
      function renderArmyMarch(ctx, t) {
        const localT = t;
        // Sky dawn gradient
        const sky = ctx.createLinearGradient(0, 0, 0, 430);
        sky.addColorStop(0, '#1e3a5f');
        sky.addColorStop(0.5, '#d97757');
        sky.addColorStop(1, '#fde68a');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Rising dawn sun
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath(); ctx.arc(1020, 275, 118, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(1020, 275, 64, 0, Math.PI * 2); ctx.fill();

        // Layer 1 Parallax: Distant hills
        const p1 = (localT * 18) % 640;
        ctx.fillStyle = '#6b705c';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 420);
        for (let x = -640; x <= W + 640; x += 320) {
          ctx.quadraticCurveTo(x - p1 + 160, 270, x - p1 + 320, 365);
        }
        ctx.lineTo(W, 450); ctx.lineTo(0, 450); ctx.closePath();
        ctx.fill();

        // Layer 2 Parallax: Roman Aqueduct arches!
        const p2 = (localT * 36) % 120;
        ctx.fillStyle = '#c8b69e';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.fillRect(0, 285, W, 18);
        ctx.strokeRect(-4, 285, W + 8, 18);
        for (let x = -120; x < W + 160; x += 120) {
          const ax = x - p2;
          ctx.fillStyle = '#b9a387';
          ctx.fillRect(ax, 303, 28, 115);
          ctx.strokeRect(ax, 303, 28, 115);
          // Arch curve
          ctx.beginPath();
          ctx.moveTo(ax + 28, 340);
          ctx.arc(ax + 74, 340, 46, Math.PI, 0, false);
          ctx.lineTo(ax + 120, 303);
          ctx.lineTo(ax + 28, 303);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Layer 3 Parallax: Rolling mid green hills & cypress/olive trees
        const p3 = (localT * 62) % 360;
        ctx.fillStyle = '#658354';
        ctx.fillRect(0, 392, W, 85);
        for (let x = -180; x < W + 360; x += 180) {
          const tx = x - p3;
          // Trunk
          ctx.fillStyle = '#5c4033';
          ctx.fillRect(tx - 6, 360, 12, 42);
          // Tall Mediterranean cypress + olive canopy
          ctx.fillStyle = '#3f6236';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(tx, 338, 22, 42, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }

        // Dusty Roman Road
        const roadGrad = ctx.createLinearGradient(0, 445, 0, H);
        roadGrad.addColorStop(0, '#c2a278');
        roadGrad.addColorStop(0.55, '#a6855c');
        roadGrad.addColorStop(1, '#7c5f3f');
        ctx.fillStyle = roadGrad;
        ctx.fillRect(0, 442, W, H - 442);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 442); ctx.lineTo(W, 442); ctx.stroke();

        // Scrolling paving stones / pebbles
        const pRoad = (localT * 115) % 160;
        ctx.fillStyle = 'rgba(72, 49, 28, 0.25)';
        for (let i = 0; i < 24; i++) {
          const rx = ((i * 97 - pRoad * (0.7 + (i % 3) * 0.25)) % (W + 160) + (W + 160)) % (W + 160) - 80;
          const ry = 465 + (i % 5) * 44;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 24, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Drum-beat subtle camera bounce every 0.45s
        const drumBounce = Math.abs(Math.sin(localT * Math.PI / 0.45)) * -3.5;
        ctx.save();
        ctx.translate(0, drumBounce);

        // 3 Depth Rows of 28 Pre-baked Roman Soldiers
        for (let row = 0; row < 3; row++) {
          for (const s of MARCH_SOLDIERS) {
            if (s.row !== row) continue;
            const span = W + 340;
            const sx = ((s.baseX + localT * s.speed) % span + span) % span - 170;
            const frame = (localT * 14 + s.phaseOff * 12) % 12;

            if (s.hasBanner) {
              drawImperialBanner(ctx, sx - 16, s.y - 36, localT, s.scale * 0.95);
            }
            stampSprite(ctx, SPRITES.roman_spear, frame, sx, s.y, s.scale, false);

            // Dust puff kicked up on footfall
            const stepCycle = (localT * 2.3 + s.phaseOff) % 1;
            if (stepCycle < 0.45) {
              const alpha = (1 - stepCycle / 0.45) * 0.38;
              ctx.fillStyle = `rgba(235, 215, 185, ${alpha.toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(sx - 18 - stepCycle * 28, s.y - 4 - stepCycle * 10, (7 + stepCycle * 14) * s.scale, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Foreground Hero Puppet: Commander Marcus with cape lag
        const marcusX = lerp(240, 620, smoothstep(0.0, 4.0, localT));
        drawPuppet(ctx, {
          x: marcusX,
          y: 632,
          scale: 1.38,
          dir: 1,
          faction: 'roman',
          build: 'chad',
          weapon: 'sword',
          shield: true,
          helmet: 'roman',
          cape: true,
          face: 'angry',
          phase: (localT * 1.45) % 1,
          mode: 'march',
          capeLag: -0.9
        });

        ctx.restore();
        return 29; // 28 pre-baked + 1 hero
      }

      /**
       * SCENE 2: battle_clash (4.0s - 10.0s)
       */
      function renderBattleClash(ctx, t) {
        const localT = t - 4.0; // 0..6s
        const impactT = 1.4;    // 5.4s absolute

        // Camera punch-zoom & shake on impact
        let zoom = 1.0;
        let shakeX = 0;
        let shakeY = 0;
        if (localT >= impactT) {
          const dt = localT - impactT;
          zoom = 1.0 + 0.14 * Math.exp(-dt * 4.2) + 0.03 * smoothstep(0, 4.5, dt);
          const shakeAmp = dt < 0.7 ? 16 * (1 - dt / 0.7) : 2.2 * Math.sin(dt * 19);
          shakeX = Math.sin(localT * 78) * shakeAmp;
          shakeY = Math.cos(localT * 64) * shakeAmp * 0.7;
        }

        ctx.save();
        ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);

        // Dramatic warm sunset war sky
        const sky = ctx.createLinearGradient(0, 0, 0, 440);
        sky.addColorStop(0, '#2b1024');
        sky.addColorStop(0.45, '#9a3412');
        sky.addColorStop(0.85, '#f59e0b');
        sky.addColorStop(1, '#fde047');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Smoke clouds on horizon
        ctx.fillStyle = 'rgba(42, 26, 31, 0.34)';
        for (let i = 0; i < 9; i++) {
          const cx = ((i * 175 + localT * 14) % (W + 240)) - 120;
          const cy = 345 + Math.sin(i * 2.3) * 28;
          ctx.beginPath();
          ctx.arc(cx, cy, 85 + (i % 3) * 28, 0, Math.PI * 2);
          ctx.fill();
        }

        // Distant silhouette hills
        ctx.fillStyle = '#4a2c2a';
        ctx.beginPath();
        ctx.moveTo(0, 430);
        ctx.quadraticCurveTo(310, 320, 640, 390);
        ctx.quadraticCurveTo(960, 310, W, 410);
        ctx.lineTo(W, 450); ctx.lineTo(0, 450); ctx.closePath();
        ctx.fill();

        // Muddy battlefield ground plane
        const gnd = ctx.createLinearGradient(0, 420, 0, H);
        gnd.addColorStop(0, '#6b5b3e');
        gnd.addColorStop(0.5, '#594731');
        gnd.addColorStop(1, '#3b2d1f');
        ctx.fillStyle = gnd;
        ctx.fillRect(0, 420, W, H - 420);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(W, 420); ctx.stroke();

        // Charge progress 0..1 from 4.0s to 5.4s
        const chargeP = smoothstep(0.0, impactT, localT);
        const meleeT = Math.max(0, localT - impactT);

        // Draw 3 depth rows of 44 pre-baked fighting soldiers
        for (let row = 0; row < 3; row++) {
          // Roman & Gaul standards behind middle row
          if (row === 1) {
            drawImperialBanner(ctx, lerp(80, 310, chargeP), 495, t, 0.85, '#b91c1c');
            drawImperialBanner(ctx, lerp(1200, 970, chargeP), 495, t, 0.85, '#6b46c1');
          }

          for (const u of CLASH_UNITS) {
            if (u.row !== row) continue;
            let ux = lerp(u.startX, u.clashX, chargeP);
            if (meleeT > 0) {
              // Back-and-forth shoving melee jitter
              const push = Math.sin(meleeT * 5.2 + u.phaseOff * 12) * 14;
              ux += (u.side === 'roman' ? push : -push);
            }
            const animSpeed = meleeT > 0 ? 18 : 15;
            const frame = (localT * animSpeed + u.phaseOff * 12) % 12;
            stampSprite(ctx, SPRITES[u.sheetKey], frame, ux, u.y, u.scale, false);
          }

          // Hero Duel in foreground (after row 2)
          if (row === 2) {
            const marcusX = lerp(160, 562, chargeP) + (meleeT > 0 ? Math.sin(meleeT * 6.5) * 12 : 0);
            const clodiusX = lerp(1120, 718, chargeP) - (meleeT > 0 ? Math.sin(meleeT * 6.5) * 12 : 0);
            const heroMode = meleeT > 0 ? 'slash' : 'march';

            drawPuppet(ctx, {
              x: marcusX,
              y: 636,
              scale: 1.42,
              dir: 1,
              faction: 'roman',
              build: 'chad',
              weapon: 'sword',
              shield: true,
              helmet: 'roman',
              cape: true,
              face: 'rage',
              phase: (localT * 1.9) % 1,
              mode: heroMode,
              capeLag: -0.7
            });

            drawPuppet(ctx, {
              x: clodiusX,
              y: 638,
              scale: 1.46,
              dir: -1,
              faction: 'gaul',
              build: 'brute',
              weapon: 'axe',
              shield: true,
              helmet: 'gaul',
              cape: true,
              face: 'rage',
              phase: (localT * 1.9 + 0.45) % 1,
              mode: heroMode,
              capeLag: -0.5
            });
          }
        }

        // Parabolic Arrows with white motion trails
        for (const a of CLASH_ARROWS) {
          const u = (t - a.startT) / a.dur;
          if (u < 0 || u > 1.08) continue;
          const cu = clamp(u, 0, 1);
          const ax = lerp(a.x0, a.x1, cu);
          const ay = lerp(a.y0, a.y1, cu) - Math.sin(cu * Math.PI) * a.arcH;

          const pu = clamp(u - 0.14, 0, 1);
          const px = lerp(a.x0, a.x1, pu);
          const py = lerp(a.y0, a.y1, pu) - Math.sin(pu * Math.PI) * a.arcH;

          // White motion trail
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(ax, ay);
          ctx.stroke();

          // Arrow shaft
          const ang = Math.atan2(ay - py, ax - px);
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(6, 0); ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(1, -4); ctx.lineTo(1, 4); ctx.closePath(); ctx.fill();
          ctx.restore();
        }

        // Knocked-flying Defeated Rebels (using pre-baked Sheet 4)
        for (const r of LAUNCHED_REBELS) {
          const dt = t - r.launchT;
          if (dt < 0 || dt > 1.15) continue;
          const rx = r.x0 + r.vx * dt;
          const ry = r.y0 + r.vy * dt + 0.5 * 820 * dt * dt;
          stampSprite(ctx, SPRITES.gaul_tumble, dt * 16, rx, ry, r.scale, false);
        }

        // Gold clash sparks & battlefield dust puffs after impact
        if (meleeT > 0) {
          for (let i = 0; i < 16; i++) {
            const cycle = (meleeT * 2.4 + seeded(i * 4.7)) % 1;
            const sx = 540 + seeded(i * 19.3) * 200;
            const sy = 450 + seeded(i * 13.7) * 140;
            // Sparks
            if (cycle < 0.35) {
              const sp = cycle / 0.35;
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 3.2 * (1 - sp);
              for (let k = 0; k < 5; k++) {
                const ang = (k / 5) * Math.PI * 2 + i;
                ctx.beginPath();
                ctx.moveTo(sx + Math.cos(ang) * sp * 8, sy + Math.sin(ang) * sp * 8);
                ctx.lineTo(sx + Math.cos(ang) * (10 + sp * 34), sy + Math.sin(ang) * (10 + sp * 34));
                ctx.stroke();
              }
            }
          }
          // Dust puffs
          for (let i = 0; i < 10; i++) {
            const dc = (meleeT * 0.9 + i * 0.13) % 1;
            const dx = 420 + seeded(i * 31.1) * 440;
            const dy = 585 - dc * 40;
            ctx.fillStyle = `rgba(214, 195, 165, ${(0.34 * (1 - dc)).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(dx, dy, 18 + dc * 32, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 5.4s Comic Flash Burst + "CLASH!" Starburst Stamp
        if (localT >= impactT && localT < impactT + 0.95) {
          const dt = localT - impactT;
          if (dt < 0.18) {
            ctx.fillStyle = `rgba(255, 250, 220, ${(0.78 * (1 - dt / 0.18)).toFixed(2)})`;
            ctx.fillRect(0, 0, W, H);
          }
          const popScale = easeOutBack(clamp(dt / 0.22, 0, 1)) * (dt > 0.65 ? clamp(1 - (dt - 0.65) / 0.3, 0, 1) : 1);
          ctx.save();
          ctx.translate(640, 315);
          ctx.scale(popScale, popScale);
          ctx.rotate(-0.08);
          // Comic starburst
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5;
          ctx.beginPath();
          const spikes = 14;
          for (let i = 0; i < spikes * 2; i++) {
            const rad = i % 2 === 0 ? 118 : 74;
            const ang = (i / (spikes * 2)) * Math.PI * 2;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad * 0.66;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#b91c1c';
          ctx.font = '900 50px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 7;
          ctx.strokeStyle = INK;
          ctx.strokeText(TX.clash, 0, 4);
          ctx.fillText(TX.clash, 0, 4);
          ctx.restore();
        }

        ctx.restore(); // End camera zoom/shake

        // Top-right Mini King Reaction Portrait (pops in at 5.7s, switches strain -> troll at 8.1s)
        if (t >= 5.65) {
          const pIn = easeOutBack(clamp((t - 5.65) / 0.35, 0, 1));
          const kingFace = t < 8.1 ? 'strain' : 'troll';
          ctx.save();
          ctx.translate(W - 115, 112);
          ctx.scale(pIn, pIn);
          // Comic frame
          ctx.fillStyle = kingFace === 'troll' ? '#fef08a' : '#fecaca';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 74, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.clip();
          drawPuppet(ctx, {
            x: 0,
            y: 128,
            scale: 1.5,
            dir: -1,
            faction: 'emperor',
            helmet: 'crown',
            weapon: 'none',
            shield: false,
            face: kingFace,
            mode: 'march',
            phase: 0
          });
          ctx.restore();
          ctx.beginPath();
          ctx.arc(0, 0, 74, 0, Math.PI * 2);
          ctx.stroke();

          // Mini caption tag
          ctx.fillStyle = INK;
          drawRoundedRect(ctx, -68, 56, 136, 26, 8);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.font = '800 12px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(kingFace === 'troll' ? TX.king_after : TX.king_before, 0, 69);
          ctx.restore();
        }

        return 46; // 44 pre-baked + 2 heroes
      }

      /**
       * SCENE 3: battle_topdown (10.0s - 15.0s) — 380 Instanced Units + Fire Barges
       */
      function renderBattleTopdown(ctx, t) {
        const localT = t - 10.0; // 0..5s
        const bargeLaunchT = 1.8; // 11.8s absolute
        const boomT = 2.6;        // 12.6s absolute

        let shakeX = 0;
        let shakeY = 0;
        if (localT >= boomT && localT < boomT + 0.9) {
          const amp = 14 * (1 - (localT - boomT) / 0.9);
          shakeX = Math.sin(localT * 85) * amp;
          shakeY = Math.cos(localT * 71) * amp;
        }

        ctx.save();
        ctx.translate(shakeX, shakeY);

        // Tactical stylized parchment-green terrain
        ctx.fillStyle = '#738d58';
        ctx.fillRect(0, 0, W, H);

        // Subtle parchment contour patches
        ctx.fillStyle = '#68824e';
        ctx.beginPath(); ctx.ellipse(220, 220, 210, 120, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(1040, 500, 230, 140, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#849d67';
        ctx.beginPath(); ctx.ellipse(980, 210, 180, 100, 0.1, 0, Math.PI * 2); ctx.fill();

        // Dirt tactical road running West <-> East across bridge
        ctx.fillStyle = '#bfa074';
        ctx.strokeStyle = 'rgba(42, 26, 31, 0.35)';
        ctx.lineWidth = 3;
        ctx.fillRect(0, 326, W, 86);
        ctx.beginPath();
        ctx.moveTo(0, 326); ctx.lineTo(W, 326);
        ctx.moveTo(0, 412); ctx.lineTo(W, 412);
        ctx.stroke();

        // Flowing Blue Tiber River vertically down center
        ctx.fillStyle = '#2b6cb0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(575, -10);
        ctx.bezierCurveTo(545, 210, 588, 450, 558, H + 10);
        ctx.lineTo(682, H + 10);
        ctx.bezierCurveTo(712, 450, 668, 210, 698, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // River animated current streaks
        ctx.strokeStyle = 'rgba(191, 219, 254, 0.45)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let i = 0; i < 18; i++) {
          const rx = 590 + seeded(i * 7.3) * 85;
          const ry = ((seeded(i * 13.1) * H + localT * 95) % (H + 60)) - 30;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 26);
          ctx.stroke();
        }

        // Narrow Stone Bridge Chokepoint in center
        ctx.fillStyle = '#d6cfc2';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, 545, 318, 168, 102, 8);
        ctx.fill();
        ctx.stroke();
        // Stone crenellations on bridge edges
        ctx.fillStyle = '#a8a29e';
        for (let bx = 556; bx <= 692; bx += 26) {
          ctx.fillRect(bx, 314, 16, 10);
          ctx.strokeRect(bx, 314, 16, 10);
          ctx.fillRect(bx, 414, 16, 10);
          ctx.strokeRect(bx, 414, 16, 10);
        }

        // Enemy Purple War Camp (Tents on West Bank)
        const campTents = [
          { x: 112, y: 245, r: 24 },
          { x: 162, y: 285, r: 22 },
          { x: 96, y: 368, r: 28 },
          { x: 156, y: 455, r: 24 },
          { x: 108, y: 505, r: 22 }
        ];
        for (const tent of campTents) {
          ctx.fillStyle = '#6b46c1';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tent.x - tent.r, tent.y + tent.r * 0.7);
          ctx.lineTo(tent.x, tent.y - tent.r * 0.85);
          ctx.lineTo(tent.x + tent.r, tent.y + tent.r * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Tent ridge stripe
          ctx.strokeStyle = '#d8b4fe';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(tent.x, tent.y - tent.r * 0.8); ctx.lineTo(tent.x, tent.y + tent.r * 0.65); ctx.stroke();
        }

        // Camp Label
        ctx.fillStyle = 'rgba(15, 17, 23, 0.72)';
        drawRoundedRect(ctx, 62, 176, 152, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#e9d5ff';
        ctx.font = '800 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(TX.enemy_camp, 138, 193);

        // Render 380 Instanced Tactical Units
        const routP = smoothstep(boomT + 0.15, 4.9, localT);
        const romanAdvance = smoothstep(boomT + 0.3, 4.9, localT);
        let activeCount = 0;

        for (const u of TOPDOWN_UNITS) {
          const dead = t >= u.dieTime;
          let ux = u.homeX;
          let uy = u.homeY;

          if (u.faction === 'gaul') {
            if (!dead) {
              if (localT < boomT) {
                // Pressing east onto bridge
                const press = smoothstep(0, boomT, localT);
                ux += (u.role === 'front' ? 42 : 24) * press;
                ux += Math.sin(localT * 10 + u.jitterSeed) * 2.5;
                uy += Math.cos(localT * 9 + u.jitterSeed) * 2.2;
              } else {
                // PANIC & ROUT WESTWARD!
                const rdt = Math.max(0, localT - boomT);
                ux += (u.role === 'front' ? 42 : 24);
                ux += Math.cos(u.routAngle) * u.routSpeed * rdt;
                uy += Math.sin(u.routAngle) * u.routSpeed * rdt * 0.65;
                ux += Math.sin(localT * 26 + u.jitterSeed) * 3.5;
              }
            } else {
              ux += 34;
            }
          } else {
            // Roman cohorts hold tightly, then surge across the bridge!
            if (!dead) {
              if (localT < boomT) {
                ux -= (u.role === 'front' ? 28 : 10) * smoothstep(0, boomT, localT);
                ux += Math.sin(localT * 9 + u.jitterSeed) * 1.6;
              } else {
                ux -= (u.role === 'front' ? 28 : 10);
                // Surge west across bridge
                const pushDist = u.role === 'front' ? 225 : 155;
                ux -= pushDist * romanAdvance;
                if (u.role === 'reserve') {
                  uy = lerp(uy, 368 + (u.homeY < 360 ? -36 : 36), romanAdvance * 0.6);
                }
              }
            }
          }

          if (ux < -20 || ux > W + 20 || uy < -20 || uy > H + 20) continue;
          activeCount++;

          if (dead) {
            ctx.fillStyle = u.faction === 'roman' ? 'rgba(153, 27, 27, 0.35)' : 'rgba(88, 28, 135, 0.35)';
            ctx.beginPath();
            ctx.arc(ux, uy, 4.2, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          // Tiny crisp shield + spear + white-helmet token
          const dirX = u.faction === 'roman' ? -1 : (localT >= boomT ? -1 : 1);
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ux, uy);
          ctx.lineTo(ux + dirX * 11, uy);
          ctx.stroke();

          ctx.fillStyle = u.faction === 'roman' ? '#dc2626' : '#7c3aed';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(ux, uy, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = u.faction === 'roman' ? '#facc15' : '#e9d5ff';
          ctx.beginPath();
          ctx.arc(ux, uy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bridge combat sparks before rout
        if (localT < boomT + 0.4) {
          for (let i = 0; i < 10; i++) {
            const sc = (localT * 3 + i * 0.21) % 1;
            if (sc < 0.3) {
              const sx = 610 + seeded(i * 17) * 58;
              const sy = 335 + seeded(i * 19) * 66;
              ctx.fillStyle = '#fde047';
              ctx.beginPath();
              ctx.arc(sx, sy, 4 + sc * 12, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 11.8s PLOT TWIST: 4 Egyptian Fire Barges sail down river & slam into rebel west bank!
        if (localT >= bargeLaunchT) {
          const bP = clamp((localT - bargeLaunchT) / (boomT - bargeLaunchT), 0, 1);
          const barges = [
            { x0: 615, y0: -30,  x1: 235, y1: 250 },
            { x0: 645, y0: -60,  x1: 225, y1: 310 },
            { x0: 605, y0: 750,  x1: 230, y1: 455 },
            { x0: 640, y0: 780,  x1: 215, y1: 505 }
          ];
          for (let i = 0; i < barges.length; i++) {
            const b = barges[i];
            // Curve down river then veer hard west into rebel backline
            const midX = 590;
            const midY = lerp(b.y0, b.y1, 0.55);
            const u = smoothstep(0, 1, bP);
            const bx = (1 - u) * (1 - u) * b.x0 + 2 * (1 - u) * u * midX + u * u * b.x1;
            const by = (1 - u) * (1 - u) * b.y0 + 2 * (1 - u) * u * midY + u * u * b.y1;
            const ang = Math.atan2(b.y1 - midY, b.x1 - midX) * u + (b.y0 < 360 ? Math.PI / 2 : -Math.PI / 2) * (1 - u);

            // Smoke trail behind barge
            for (let s = 1; s <= 4; s++) {
              const su = Math.max(0, u - s * 0.08);
              const sx = (1 - su) * (1 - su) * b.x0 + 2 * (1 - su) * su * midX + su * su * b.x1;
              const sy = (1 - su) * (1 - su) * b.y0 + 2 * (1 - su) * su * midY + su * su * b.y1;
              ctx.fillStyle = `rgba(30, 27, 36, ${(0.38 - s * 0.07).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, 8 + s * 4, 0, Math.PI * 2);
              ctx.fill();
            }

            // Wooden barge hull
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(ang);
            ctx.fillStyle = '#92400e';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(24, 0);
            ctx.lineTo(10, -10);
            ctx.lineTo(-20, -9);
            ctx.lineTo(-20, 9);
            ctx.lineTo(10, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Flickering flames on barge
            const fl = Math.sin(t * 28 + i * 3) * 4;
            ctx.fillStyle = '#f97316';
            ctx.beginPath(); ctx.arc(0, 0, 11 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(2, 0, 6 + fl * 0.3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }

          // Tactical callout arrow while barges approach
          if (localT < boomT) {
            ctx.fillStyle = '#ea580c';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3;
            drawRoundedRect(ctx, 410, 128, 224, 34, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = '900 14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(TX.fire_label, 522, 150);
          }
        }

        // 12.6s+ Explosions & Burning Rebel Camp!
        if (localT >= boomT) {
          const dt = localT - boomT;
          const fires = [
            { x: 185, y: 260, r: 46 },
            { x: 145, y: 365, r: 54 },
            { x: 195, y: 470, r: 48 },
            { x: 255, y: 310, r: 38 }
          ];
          for (let i = 0; i < fires.length; i++) {
            const f = fires[i];
            // Shockwave ring on impact
            if (dt < 0.65) {
              const rp = dt / 0.65;
              ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - rp).toFixed(2)})`;
              ctx.lineWidth = 6 * (1 - rp);
              ctx.beginPath();
              ctx.arc(f.x, f.y, 20 + rp * 115, 0, Math.PI * 2);
              ctx.stroke();
            }
            // Roaring flame cluster
            const pulse = Math.sin(t * 22 + i * 2.1) * 7;
            ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r + pulse, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(249, 115, 22, 0.92)';
            ctx.beginPath(); ctx.arc(f.x, f.y - 4, f.r * 0.72 + pulse * 0.7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(f.x, f.y - 6, f.r * 0.4 + pulse * 0.4, 0, Math.PI * 2); ctx.fill();
          }

          // Floating "REBELS ROUTING!" tactical tag
          if (dt > 0.35) {
            const alpha = clamp((dt - 0.35) / 0.3, 0, 1);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#7e22ce';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3.5;
            drawRoundedRect(ctx, 76, 548, 210, 34, 9);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.font = '900 14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(TX.routing, 181, 570);
            ctx.restore();
          }
        }

        ctx.restore(); // End shake

        // Top HUD: Animated Balance-of-Power Bar + Live Troop Counters
        const romeCount = Math.round(lerp(TX.ally_count, Math.round(TX.ally_count * 0.9), smoothstep(0, 4.8, localT)));
        const rebelCount = Math.round(
          localT < boomT
            ? lerp(TX.enemy_count, Math.round(TX.enemy_count * 0.86), localT / boomT)
            : lerp(Math.round(TX.enemy_count * 0.86), Math.round(TX.enemy_count * 0.16), smoothstep(boomT, 4.9, localT))
        );
        const romeRatio = romeCount / (romeCount + rebelCount);

        ctx.save();
        ctx.fillStyle = 'rgba(15, 17, 23, 0.88)';
        ctx.strokeStyle = '#e2b13c';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, 270, 22, 740, 68, 14);
        ctx.fill();
        ctx.stroke();

        // Labels
        ctx.font = '900 17px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText((TX.ally_name + ': ' + romeCount.toLocaleString('en-US')), 292, 46);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#d8b4fe';
        ctx.fillText((TX.enemy_name + ': ' + rebelCount.toLocaleString('en-US')), 988, 46);

        ctx.textAlign = 'center';
        ctx.font = '800 13px Inter, sans-serif';
        ctx.fillStyle = localT >= boomT ? '#4ade80' : '#fde047';
        ctx.fillText(localT >= boomT ? TX.breakthrough : 'BALANCE OF POWER', 640, 45);

        // Bar track
        const barX = 292, barY = 58, barW = 696, barH = 18;
        ctx.fillStyle = '#6b46c1';
        drawRoundedRect(ctx, barX, barY, barW, barH, 8);
        ctx.fill();

        ctx.fillStyle = '#dc2626';
        drawRoundedRect(ctx, barX, barY, barW * romeRatio, barH, 8);
        ctx.fill();

        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, barX, barY, barW, barH, 8);
        ctx.stroke();

        // Divider notch
        ctx.fillStyle = '#facc15';
        ctx.fillRect(barX + barW * romeRatio - 3, barY - 3, 6, barH + 6);
        ctx.restore();

        return activeCount + 4; // 380 units + 4 barges
      }

      /**
       * SCENE 4: village_market (15.0s - 18.0s) — Celebration + Morale 95% + Meme Stamp
       */
      function renderVillageMarket(ctx, t) {
        const localT = t - 15.0; // 0..3s

        // Bright celebratory morning sky
        const sky = ctx.createLinearGradient(0, 0, 0, 380);
        sky.addColorStop(0, '#38bdf8');
        sky.addColorStop(0.65, '#bae6fd');
        sky.addColorStop(1, '#fef9c3');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Gentle horizontal pan
        const pan = localT * 26;

        // Roman Forum marble colonnade & terracotta roofs
        for (let i = -1; i < 6; i++) {
          const bx = i * 260 - pan * 0.45;
          // Cream building wall
          ctx.fillStyle = i % 2 === 0 ? '#f5ebe0' : '#ede0d4';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.fillRect(bx + 18, 220, 224, 240);
          ctx.strokeRect(bx + 18, 220, 224, 240);

          // Terracotta tiled roof
          ctx.fillStyle = '#c2410c';
          ctx.beginPath();
          ctx.moveTo(bx + 6, 225);
          ctx.lineTo(bx + 130, 152);
          ctx.lineTo(bx + 254, 225);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Arched windows
          ctx.fillStyle = '#475569';
          for (let w = 0; w < 2; w++) {
            const wx = bx + 62 + w * 96;
            ctx.beginPath();
            ctx.arc(wx + 20, 285, 20, Math.PI, 0);
            ctx.lineTo(wx + 40, 330);
            ctx.lineTo(wx, 330);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
        }

        // Hanging Crimson Celebration Garlands
        ctx.strokeStyle = '#b91c1c';
        ctx.lineWidth = 8;
        for (let i = -1; i < 6; i++) {
          const gx = i * 260 - pan * 0.6;
          ctx.beginPath();
          ctx.moveTo(gx, 228);
          ctx.quadraticCurveTo(gx + 130, 286 + Math.sin(localT * 4 + i) * 5, gx + 260, 228);
          ctx.stroke();
          // Gold tassels
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(gx + 130, 260, 7, 0, Math.PI * 2); ctx.fill();
        }

        // Cobblestone Roman Market Plaza
        ctx.fillStyle = '#d6ccc2';
        ctx.fillRect(0, 452, W, H - 452);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(W, 452); ctx.stroke();

        // Market Stalls piled with Golden Bread & Wheat
        for (let i = 0; i < 4; i++) {
          const sx = 90 + i * 315 - pan * 0.8;
          // Wooden counter
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.fillRect(sx, 412, 185, 76);
          ctx.strokeRect(sx, 412, 185, 76);

          // Poles
          ctx.fillRect(sx + 6, 338, 10, 74);
          ctx.fillRect(sx + 169, 338, 10, 74);

          // Striped crimson & cream awning
          for (let s = 0; s < 6; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#fef3c7';
            ctx.fillRect(sx - 8 + s * 33.5, 324, 33.5, 32);
            ctx.strokeRect(sx - 8 + s * 33.5, 324, 33.5, 32);
          }

          // Piles of golden bread loaves / wheat sacks
          ctx.fillStyle = '#eab308';
          for (let b = 0; b < 5; b++) {
            ctx.beginPath();
            ctx.ellipse(sx + 34 + b * 29, 405 - (b % 2) * 8, 18, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        // 10 Cheering Citizens & Soldiers bouncing happily
        for (const c of CITIZENS) {
          drawPuppet(ctx, {
            x: c.x,
            y: c.y,
            scale: c.scale,
            dir: c.dir,
            faction: c.isSoldier ? 'roman' : 'citizen',
            citizenColor: c.color,
            helmet: c.isSoldier ? 'roman' : 'none',
            weapon: 'none',
            shield: false,
            face: c.isSoldier ? 'proud' : 'delight',
            phase: (localT * 1.9 + c.phaseOff) % 1,
            mode: 'cheer'
          });
        }

        // Confetti Shower!
        const confCols = ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#ffffff', '#f472b6'];
        for (let i = 0; i < 65; i++) {
          const cx = ((seeded(i * 11.3) * W + Math.sin(localT * 3 + i) * 35) % W + W) % W;
          const cy = ((seeded(i * 19.7) * H + localT * (145 + (i % 4) * 38)) % (H + 40)) - 20;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(localT * 5 + i);
          ctx.fillStyle = confCols[i % confCols.length];
          ctx.fillRect(-6, -3.5, 12, 7);
          ctx.restore();
        }

        // Top-Left HUD Stat Badge: MORALE: 95% (+25)
        const hudPop = easeOutBack(clamp(localT / 0.45, 0, 1));
        ctx.save();
        ctx.translate(200, 96);
        ctx.scale(hudPop, hudPop);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, -162, -46, 324, 92, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '800 13px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(TX.stat_label, -138, -18);

        const dispMorale = Math.round(lerp(TX.stat_from, TX.stat_to, smoothstep(0.1, 0.9, localT)));
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 36px Inter, sans-serif';
        ctx.fillText((dispMorale + TX.stat_unit), -138, 26);

        ctx.fillStyle = '#4ade80';
        ctx.font = '900 22px Inter, sans-serif';
        ctx.fillText(('▲ ' + (TX.stat_to - TX.stat_from >= 0 ? '+' : '') + (TX.stat_to - TX.stat_from)), -22, 22);
        ctx.restore();

        // 16.4s (localT >= 1.4s): Emperor Closeup Corner Badge + "EXCEEDS EXPECTATIONS" Stamp!
        if (localT >= 1.4) {
          const stPop = easeOutBack(clamp((localT - 1.4) / 0.32, 0, 1));

          // Emperor corner portrait
          ctx.save();
          ctx.translate(W - 165, 175);
          ctx.scale(stPop, stPop);
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 108, 0, Math.PI * 2); ctx.fill();
          ctx.save();
          ctx.clip();
          drawPuppet(ctx, {
            x: 0,
            y: 192,
            scale: 2.25,
            dir: -1,
            faction: 'emperor',
            helmet: 'crown',
            weapon: 'none',
            shield: false,
            face: 'proud',
            mode: 'march',
            phase: 0
          });
          ctx.restore();
          ctx.beginPath(); ctx.arc(0, 0, 108, 0, Math.PI * 2); ctx.stroke();

          // Golden stars around portrait
          const stars = [[-96, -78], [98, -72], [112, 34], [-104, 52]];
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.5;
          for (let s = 0; s < stars.length; s++) {
            const [sx, sy] = stars[s];
            const sr = 14 + Math.sin(t * 10 + s) * 3;
            ctx.beginPath();
            for (let k = 0; k < 8; k++) {
              const rad = k % 2 === 0 ? sr : sr * 0.42;
              const ang = (k / 8) * Math.PI * 2;
              const px = sx + Math.cos(ang) * rad;
              const py = sy + Math.sin(ang) * rad;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
          ctx.restore();

          // Comic Stamp Banner
          ctx.save();
          ctx.translate(615, 228);
          ctx.rotate(-0.07);
          ctx.scale(stPop, stPop);
          ctx.fillStyle = '#15803d';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 6;
          drawRoundedRect(ctx, -270, -44, 540, 88, 16);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = INK;
          ctx.lineWidth = 8;
          ctx.font = '900 34px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText(('★ ' + TX.pop_text + ' ★'), 0, 2);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(('★ ' + TX.pop_text + ' ★'), 0, 2);
          ctx.restore();
        }

        return 11; // 10 citizens + Emperor badge
      }


let baked = false;
const RANGE = { army_march: [0, 4, renderArmyMarch], battle_clash: [4, 10, renderBattleClash], battle_topdown: [10, 15, renderBattleTopdown], village_market: [15, 18, renderVillageMarket] };
export const DEMO_SCENES = Object.keys(RANGE);
// draw scene `id` at progress u (0..1) of its beat on a 1920x1080 context
export function renderDemoScene(ctx, id, u, tx) {
  if (!baked) { prebakeAllSprites(); baked = true; }
  Object.assign(TX, tx);
  const [a, b, fn] = RANGE[id], t = a + Math.min(0.999, Math.max(0, u)) * (b - a) - (id === 'army_march' ? 0 : 0);
  ctx.save(); ctx.scale(1920 / W, 1080 / H); fn(ctx, Math.min(b - 0.001, t)); ctx.restore();
}
