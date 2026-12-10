// YouTube Shorts (meta.format "short"): the normal 16:9 frame is drawn as usual, then laid out on a 1080x1920 canvas.
//  - middle: the scene zoomed to ~60 % of the height, cropped at the sides around a focus point (params.focus_x 0..1,
//    else the scene's default below, else the biggest heads the scene drew this frame, smoothed)
//  - above / below: the same frame zoomed, blurred and 40 % darker, so there are no black bars
//  - top, first 2.5 s: meta.hook_text, big yellow with a black outline, bouncing in
//  - subtitles: ~70 px, at most 2 lines, lower third, current word lit; kept out of the bottom 280 px and the right 180 px
//  - last 2 s: meta.end_text + an arrow (the timeline adds them); the video then cuts straight back to the first frame on loop
import { FONT, clamp, backOut } from './draw.mjs';
import { isDialogue, speakerName } from '../core/speakers.mjs';

export const SW = 1080, SH = 1920, LW = 1920, LH = 1080;
const MID_H = Math.round(SH * 0.6), MID_Y = 280, CROP = LW * SW / LW / (MID_H / LH);   // source width shown in the middle (~1012 px)
// Shorts safe area (YouTube / Reels / TikTok): top ~140 px search bar, bottom ~420 px channel name + caption, right ~140 px buttons
const SAFE_T = 140, SAFE_R = 150, SAFE_B = 420, SUB_FONT = 68;

// scenes whose subject is not a character's head (charts, maps, documents): fixed focus x on the 16:9 frame
export const SHORT_FOCUS = {
  stats_dashboard: 0.4, pie_chart_budget: 0.42, tier_list_ranking: 0.35, checklist_clipboard: 0.5, imperial_email_inbox: 0.55, royal_powerpoint: 0.62,
  treaty_signing_desk: 0.5, newspaper_spin: 0.5, crisis_decree: 0.62, time_transition: 0.5, to_be_continued_outro: 0.55, domino_chain_effect: 0.5,
  empire_map: 0.5, russia_1812_map: 0.55, map_frontline_sweep: 0.5, map_trade_routes: 0.5, iceberg_chart: 0.5, timeline_scroll: 0.5, office_isekai: 0.32,
};

function headFocus(heads) {
  if (!heads || !heads.length) return null;
  const big = Math.max(...heads.map(h => h.w)), main = heads.filter(h => h.w >= big * 0.75), xs = main.map(h => h.x + h.w / 2);
  const spread = Math.max(...xs) - Math.min(...xs);
  const x = spread < CROP * 0.8 ? xs.reduce((a, b) => a + b, 0) / xs.length : heads.find(h => h.w === big).x + big / 2;
  return x / LW;
}

export function makeShort(land) {
  const L = document.createElement('canvas'); L.width = LW; L.height = LH; const lc = L.getContext('2d');
  let lastF = -9, lastBeat = null, fx = 0.5;
  return function renderShort(ctx, f, P, TL) {
    { const c0 = clamp(fx * LW, CROP / 2, LW - CROP / 2); globalThis.EMPIRE_SAFE_X = [c0 - CROP / 2 + 16, c0 + CROP / 2 - 16]; }   // stamps stay inside the visible slice
    try { land(f, lc, true); } finally { globalThis.EMPIRE_SAFE_X = null; }   // the normal frame, without subtitles / chapter strip
    const bi = P.beatAt(f), beat = TL.beats[bi], p = beat.params || {}, endF = TL.short_end_f ?? TL.frames;
    const target = p.focus_x != null && isFinite(+p.focus_x) ? clamp(+p.focus_x) : SHORT_FOCUS[beat.scene] ?? headFocus(globalThis.EMPIRE_HEADS) ?? 0.5;
    fx = f === lastF + 1 && beat === lastBeat ? fx + (target - fx) * 0.1 : target; lastF = f; lastBeat = beat;
    const cx = clamp(fx * LW, CROP / 2, LW - CROP / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    // blurred, darkened backdrop (the same frame, cover-scaled)
    const bw = LH * SW / SH;   // source width that covers the full 9:16 height
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.drawImage(L, clamp(cx - bw / 2, 0, LW - bw), 0, bw, LH, -40, -40, SW + 80, SH + 80); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 0, SW, SH);
    // the scene itself
    ctx.drawImage(L, cx - CROP / 2, 0, CROP, LH, 0, MID_Y, SW, MID_H);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, MID_Y - 6, SW, 6); ctx.fillRect(0, MID_Y + MID_H, SW, 6);
    const t = f / TL.fps;
    if (f >= endF) return endCard(ctx, (f - endF) / TL.fps, TL);
    const hookOn = TL.meta.hook_text && t < 2.5;
    if (hookOn) hook(ctx, String(TL.meta.hook_text), t);
    else if (p.caption) hook(ctx, String(p.caption), (f - beat.f0) / TL.fps, true);   // params.caption: a big line for this beat
    subtitles(ctx, f, beat, TL);
  };
}

const sp0 = ctx => ctx.measureText(' ').width;
function wrap(ctx, words, maxW) {
  const lines = [[]]; let w = 0; const sp = ctx.measureText(' ').width;
  for (const x of words) { const ww = ctx.measureText(x.w).width; if (lines[lines.length - 1].length && w + sp + ww > maxW) { lines.push([]); w = 0; }
    lines[lines.length - 1].push({ ...x, ww }); w += (lines[lines.length - 1].length > 1 ? sp : 0) + ww; }
  return lines;
}

function hook(ctx, text, t, hold = false) {
  const k = backOut(clamp(t / 0.35)), a = !hold && t > 2.2 ? clamp((2.5 - t) / 0.3) : 1; if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(SW / 2, SAFE_T + 125); ctx.scale(k, k);
  let size = 86; ctx.font = `900 ${size}px ${FONT}`; let lines = wrap(ctx, text.split(/\s+/).map(w => ({ w })), SW - 120);
  while ((lines.length > 3 || lines.length * size * 1.12 > 240 || lines.some(l => l.reduce((s, x) => s + x.ww, 0) > SW - 120)) && size > 44) { size -= 4; ctx.font = `900 ${size}px ${FONT}`; lines = wrap(ctx, text.split(/\s+/).map(w => ({ w })), SW - 120); }
  const lh = size * 1.12, y0 = -((lines.length - 1) * lh) / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((ln, i) => { const s = ln.map(x => x.w).join(' '); ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(s, 0, y0 + i * lh); ctx.fillStyle = '#fde047'; ctx.fillText(s, 0, y0 + i * lh); });
  ctx.restore();
}

function subtitles(ctx, f, beat, TL) {
  const ws = beat.words || []; if (!ws.length) return;
  ctx.save(); ctx.font = `900 ${SUB_FONT}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const left = 60, maxW = SW - left - SAFE_R - 10, lines = wrap(ctx, ws, maxW);
  // pages of two lines: show the page that holds the word being spoken
  const pages = []; for (let i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2));
  // two lines of a page: re-break them evenly so the last line is never one lonely word
  for (let k = 0; k < pages.length; k++) { const pg = pages[k]; if (pg.length !== 2) continue; const words = pg.flat(), tot = words.reduce((s, w) => s + w.ww, 0) + sp0(ctx) * (words.length - 1);
    let best = null; for (let cut = 1; cut < words.length; cut++) { const a = words.slice(0, cut), b = words.slice(cut), wa = a.reduce((s, w) => s + w.ww, 0) + sp0(ctx) * (a.length - 1), wb = tot - wa - sp0(ctx);
      if (wa > maxW || wb > maxW) continue; const d = Math.abs(wa - wb); if (!best || d < best.d) best = { d, a, b }; }
    if (best) pages[k] = [best.a, best.b]; }
  let pi = pages.findIndex(pg => pg.flat().some(w => f < w.f1 + 4)); if (pi < 0) pi = pages.length - 1;
  const page = pages[pi], lh = SUB_FONT * 1.18, bottom = SH - SAFE_B - 30, y0 = bottom - (page.length - 1) * lh - SUB_FONT / 2, cx = left + maxW / 2, sp = ctx.measureText(' ').width;
  if (isDialogue(beat)) { const nm = speakerName(TL, beat.speaker).toUpperCase(); ctx.font = `900 34px ${FONT}`; const tw = ctx.measureText(nm).width + 36;
    ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.roundRect(cx - tw / 2, y0 - SUB_FONT / 2 - 64, tw, 48, 12); ctx.fill(); ctx.fillStyle = '#0b1020'; ctx.textAlign = 'center'; ctx.fillText(nm, cx, y0 - SUB_FONT / 2 - 39); ctx.font = `900 ${SUB_FONT}px ${FONT}`; }
  page.forEach((ln, li) => { const tw = ln.reduce((s, w) => s + w.ww, 0) + sp * (ln.length - 1); let x = cx - tw / 2; const y = y0 + li * lh;
    for (const w of ln) { const on = f >= w.f0 && f < w.f1 + 4;
      ctx.textAlign = 'left'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(w.w, x, y);
      ctx.fillStyle = on ? '#fde047' : '#ffffff'; ctx.fillText(w.w, x, y); x += w.ww + sp; } });
  ctx.restore();
}

function endCard(ctx, t, TL) {
  // like the long-video promo card: play logo, meta.end_text, meta.end_sub, then an arrow down to the Shorts "related video" link (bottom left)
  ctx.fillStyle = `rgba(0,0,0,${0.5 * clamp(t / 0.25)})`; ctx.fillRect(0, 0, SW, SH);
  const cw = 900, chh = 660, k = backOut(clamp(t / 0.45));
  ctx.save(); ctx.translate(SW / 2, 780); ctx.scale(k, k); ctx.globalAlpha = clamp(t * 4);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 36; ctx.fillStyle = 'rgba(16,18,26,0.94)'; ctx.beginPath(); ctx.roundRect(-cw / 2, -chh / 2, cw, chh, 32); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 5; ctx.stroke();
  const beat = 1 + Math.sin(t * 5) * 0.05; ctx.save(); ctx.translate(0, -chh / 2 + 140); ctx.scale(beat, beat);
  ctx.fillStyle = '#ff0033'; ctx.beginPath(); ctx.roundRect(-110, -76, 220, 152, 40); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-30, -42); ctx.lineTo(50, 0); ctx.lineTo(-30, 42); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const text = String(TL.meta.end_text || 'FULL STORY ON THE CHANNEL'); let size = 72; ctx.font = `900 ${size}px ${FONT}`; let lines = wrap(ctx, text.split(/\s+/).map(w => ({ w })), cw - 100);
  while (lines.length > 2 && size > 44) { size -= 4; ctx.font = `900 ${size}px ${FONT}`; lines = wrap(ctx, text.split(/\s+/).map(w => ({ w })), cw - 100); }
  lines.forEach((ln, i) => { ctx.fillStyle = '#ffffff'; ctx.fillText(ln.map(x => x.w).join(' '), 0, -chh / 2 + 290 + i * size * 1.1); });
  let y = -chh / 2 + 290 + lines.length * size * 1.1 + 20;
  if (TL.meta.end_sub) { ctx.font = `700 38px ${FONT}`; ctx.fillStyle = '#cbd5e1'; const sl = wrap(ctx, String(TL.meta.end_sub).split(/\s+/).map(w => ({ w })), cw - 120).slice(0, 3);
    sl.forEach((ln, i) => ctx.fillText(ln.map(x => x.w).join(' '), 0, y + i * 50)); y += sl.length * 50 + 10; }
  ctx.font = `800 42px ${FONT}`; ctx.fillStyle = '#ffbe76'; ctx.fillText(String(TL.meta.end_link_text || 'TAP THE LINK BELOW'), 0, Math.max(y + 40, chh / 2 - 60));
  ctx.restore();
  if (t > 0.6) {   // bouncing arrow down to the related-video link Shorts shows above the channel name
    const bob = Math.sin(t * 6) * 18, ax = 300, ay = SH - SAFE_B + 20 + bob; ctx.save(); ctx.globalAlpha = clamp((t - 0.6) * 3);
    ctx.fillStyle = '#ffbe76'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ax - 18, ay - 90); ctx.lineTo(ax + 18, ay - 90); ctx.lineTo(ax + 18, ay); ctx.lineTo(ax + 50, ay); ctx.lineTo(ax, ay + 64); ctx.lineTo(ax - 50, ay); ctx.lineTo(ax - 18, ay); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
}
