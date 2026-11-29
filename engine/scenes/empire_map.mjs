// empire_map: parchment map of the episode's regions. Camera glides from the previous map beat's view to this one.
// Events: reveal (regions ink in), pulse (named regions throb), arrow (arrows draw along a curve).
import { W, H, INK, FONT, ease, easeOut, backOut, clamp, lerp, since, label, rnd, vignette, drawChar, popAt } from '../draw.mjs';

const MX = 160, MY = 70, MW = 1600, MH = 940;            // map rectangle on the canvas at zoom 1
const P = ([x, y]) => [MX + x * MW, MY + y * MH];

function view(S, beat) {
  const p = beat.params || {}, cap = S.tl.map.capitals[p.focus] || [0.5, 0.5];
  return { z: p.zoom || 1, cx: lerp(0.5, cap[0], (p.zoom || 1) > 1.01 ? 0.75 : 0), cy: lerp(0.5, cap[1], (p.zoom || 1) > 1.01 ? 0.75 : 0) };
}
function parchment(ctx, night) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, W * .75); g.addColorStop(0, night ? '#3a4466' : '#f1dfb6'); g.addColorStop(1, night ? '#1b2036' : '#c9a66b');
  ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.strokeStyle = night ? 'rgba(255,255,255,.05)' : 'rgba(90,60,20,.09)'; ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = rnd(i * 3) * H; ctx.beginPath(); ctx.arc(x, y, 20 + rnd(i * 7) * 90, 0, 7); ctx.stroke(); }
  // sea waves
  ctx.strokeStyle = night ? 'rgba(160,180,255,.18)' : 'rgba(60,90,120,.25)'; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const x = rnd(i * 9) * W, y = rnd(i * 13) * H; ctx.beginPath(); ctx.arc(x, y, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.arc(x + 28, y, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
}
function castle(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-36, 20); ctx.lineTo(-36, -18); for (let i = 0; i < 4; i++) { ctx.lineTo(-36 + i * 20, -30); ctx.lineTo(-26 + i * 20, -30); ctx.lineTo(-26 + i * 20, -18); ctx.lineTo(-16 + i * 20, -18); } ctx.lineTo(36, -18); ctx.lineTo(36, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 20, 10, Math.PI, 0); ctx.fill(); ctx.restore();
}
function arrow(ctx, a, b, prog, col, lab, dashed, f) {
  const [x0, y0] = P(a), [x1, y1] = P(b), mx = (x0 + x1) / 2 + (y1 - y0) * .25, my = (y0 + y1) / 2 - (x1 - x0) * .25;
  const pt = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
  const n = 40, m = Math.max(1, Math.round(n * prog));
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash(dashed ? [26, 22] : []); ctx.lineDashOffset = -f * 2;
  for (const [w, c] of [[26, INK], [16, col]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); for (let i = 0; i <= m; i++) { const [x, y] = pt(i / n * 0.94); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.setLineDash([]);
  if (prog > 0.97) { const [ex, ey] = pt(.94), [px, py] = pt(.88), an = Math.atan2(ey - py, ex - px);
    ctx.translate(ex, ey); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-18, -30); ctx.lineTo(-18, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  if (lab && prog > 0.5) { const [lx, ly] = pt(.62); label(ctx, lab, lx + 40, ly, { size: 34, fill: '#fff', box: col, lw: 0, alpha: clamp((prog - .5) * 4) }); }
}

export default function empire_map(ctx, S) {
  const b = S.beat, p = b.params || {}, M = S.tl.map, night = !!p.night;
  const prevMap = S.prev && S.prev.scene === 'empire_map', v0 = prevMap ? view(S, S.prev) : { z: (p.zoom || 1) * 0.92, cx: 0.5, cy: 0.5 }, v1 = view(S, b), u = ease(S.d / 30);
  const z = lerp(v0.z, v1.z, u) * (1 + 0.025 * S.u), cx = lerp(v0.cx, v1.cx, u), cy = lerp(v0.cy, v1.cy, u);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-(MX + cx * MW), -(MY + cy * MH));
  parchment(ctx, night);
  const rv = since(S, 'reveal'), firstMap = !prevMap, pulse = since(S, 'pulse');
  (p.show || Object.keys(M.regions)).forEach((id, i) => {
    const r = M.regions[id]; if (!r) return;
    const a = firstMap && rv === Infinity ? 0.35 : firstMap ? clamp((rv - i * 5) / 10) : 1;
    const pts = r.poly.map(P);
    ctx.save(); ctx.globalAlpha = Math.max(a, .35);
    ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = r.color; ctx.fill();
    if ((p.pulse || []).includes(id) && pulse < Infinity) { ctx.fillStyle = `rgba(255,60,60,${0.35 * (0.5 + 0.5 * Math.sin(pulse / 4))})`; ctx.fill(); }
    if (id === p.focus) { ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.08 * Math.sin(S.f / 8)})`; ctx.fill(); }
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 3; for (let k = -40; k < 40; k++) { ctx.beginPath(); ctx.moveTo(MX + k * 50, MY); ctx.lineTo(MX + k * 50 + 600, MY + MH); ctx.stroke(); } ctx.restore();
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  });
  for (const id of p.show || Object.keys(M.regions)) { const c = M.capitals[id], r = M.regions[id]; if (!c) continue; const [x, y] = P(c);
    const home = M.home || Object.keys(M.regions)[0]; castle(ctx, x, y, id === home ? 1.4 : 1.1, id === home ? '#f2c14e' : '#efe6d4');
    label(ctx, r.label, x, y + 62, { size: id === p.focus ? 40 : 32, fill: '#fff', lw: 9 }); }
  // tags pop in at the start of the beat, arrows draw from their event
  Object.entries(p.tags || {}).forEach(([id, t], i) => { const c = M.capitals[id]; if (!c) return; const [x, y] = P(c), d = S.d - 10 - i * 6;
    if (d > 0) label(ctx, t, x, y - 80, { size: 40, fill: '#fff', box: '#d62839', lw: 0, scale: backOut(d / 9) }); });
  const ad = since(S, 'arrow');
  (p.arrows || []).forEach((a, i) => { const d = ad - i * 8; if (d < 0 || d === Infinity) return;
    arrow(ctx, M.capitals[a.from], M.capitals[a.to], easeOut(d / 22), a.color || '#e63946', a.label, a.dashed, S.f); });
  ctx.restore();
  if (night) { ctx.fillStyle = 'rgba(10,15,40,.35)'; ctx.fillRect(0, 0, W, H); }
  // optional character portrait in the bottom-left corner
  const c = (b.characters || [])[0];
  if (c) { ctx.save(); ctx.beginPath(); ctx.arc(230, H - 250, 190, 0, 7); ctx.fillStyle = night ? '#2b3150' : '#e8d5ae'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.clip();
    drawChar(ctx, S.img(c), 230, H - 250 + (1440 - 760) * 1100 / 1180, 1100, { pop: popAt(S.d - 4), shadow: false }); ctx.restore(); }
  vignette(ctx, night ? .7 : .45);
}
