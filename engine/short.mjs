// YouTube Shorts (meta.format "short"), 1080x1920. The normal 16:9 frame is drawn as usual, then laid out in 3 bands:
//  - top (0-400): meta.hook_text, held all video on a dark band (pops in on the first line)
//  - middle (420-1495): the WHOLE 16:9 scene, width 1080, never cropped; behind it the same frame blown up, blurred, 40 % darker.
//    Slow push-in 4 % per line toward the scene's focus box, an 8 % kick on punch / stamp / shake anchors (back in 150 ms).
//    params.fullbleed: the scene fills the 9:16 frame instead (default for king_meme_closeup).
//  - bottom: subtitles in meaning groups of 3-5 words (max 2 lines), the spoken word bigger + yellow, anchor words alone at 1.3x
//  Close-up scenes (king_meme_closeup...) go full-bleed 9:16 instead. A thin progress bar at the very bottom; the last 1.5 s
//  are an end card (meta.end_text, meta.end_sub) with an arrow down to the related-video link. Lines cut, no fades.
import { FONT, clamp, backOut } from './draw.mjs';
import { isDialogue, speakerName } from '../core/speakers.mjs';
import { survivalLabels } from '../core/survival.mjs';

export const SW = 1080, SH = 1920, LW = 1920, LH = 1080;
const TOP_H = 420, MID_Y = 420, MID_H = 1075, SAFE_T = 140, SAFE_R = 150, SUB_Y = 1560, ZMAX = 1.0;   // the middle band shows the WHOLE 16:9 scene (no zoom crop)

// focus boxes (16:9 coords): the characters / objects the line is about. Scenes not listed use the main characters' heads.
const BOX = (x, y, w, h) => ({ x, y, w, h });
export const SHORT_FOCUS = {
  armory_deal_unlock: BOX(240, 80, 1440, 820), vs_comparison_card: BOX(150, 40, 1620, 900), bridge_chokepoint: BOX(240, 280, 1440, 520),
  treaty_signing_desk: BOX(40, 60, 1840, 760), stats_dashboard: BOX(0, 150, 1520, 720), pie_chart_budget: BOX(80, 120, 1700, 800),
  tier_list_ranking: BOX(60, 60, 1500, 880), checklist_clipboard: BOX(300, 40, 1320, 900), imperial_email_inbox: BOX(200, 40, 1520, 900),
  royal_powerpoint: BOX(120, 60, 1700, 860), newspaper_spin: BOX(360, 60, 1200, 880), crisis_decree: BOX(120, 100, 1700, 800),
  time_transition: BOX(460, 140, 1000, 700), to_be_continued_outro: BOX(160, 120, 1600, 760), domino_chain_effect: BOX(100, 200, 1720, 640),
  empire_map: BOX(160, 40, 1600, 900), russia_1812_map: BOX(140, 60, 1640, 880), map_frontline_sweep: BOX(120, 60, 1680, 880),
  map_trade_routes: BOX(120, 60, 1680, 880), iceberg_chart: BOX(360, 60, 1200, 880), timeline_scroll: BOX(60, 200, 1800, 600),
  office_isekai: BOX(180, 180, 1000, 760), rabbit_stampede: BOX(560, 380, 1360, 580), statue_unveil: BOX(320, 40, 1300, 900),
};
// faces that fill the screen: full-bleed 9:16 (no bands)
export const SHORT_FULL = new Set(['king_meme_closeup', 'ghost_ancestor_scold']);
// words a meaning group never ends on (keeps "in equity", "the throne", "to Moscow" together)
const GLUE = new Set('a an the of in on at to for from with by into onto over under about than as and or but nor so your my his her its our their this that these those no not very just is are was were be been will would can could do did has have had who which i we you they he she'.split(' '));
const ADJ = /^(big|biggest|small|smallest|long|longest|great|greatest|old|new|whole|entire|narrow|wide|little|huge|tiny|rich|poor|loyal|angry|first|last|best|worst|only|same|other|.*est)$/;   // an adjective is not cut from its noun
const PREP = new Set('of in on at from with by into onto over under about than'.split(' '));   // a cut right before these splits a noun phrase ("the biggest army | in Europe"): avoided when possible
const norm = w => String(w).toLowerCase().replace(/[^a-z0-9%']/g, '');

function headsBox(heads) {
  if (!heads || !heads.length) return null;
  const big = Math.max(...heads.map(h => h.w)), main = heads.filter(h => h.w >= big * 0.6);
  const x0 = Math.min(...main.map(h => h.x)), x1 = Math.max(...main.map(h => h.x + h.w)), y0 = Math.min(...main.map(h => h.y));
  return { x: x0 - big * 0.9, y: y0, w: x1 - x0 + big * 1.8, h: Math.min(LH - y0, big * 5) };
}
const unite = (a, b) => (!a ? b : !b ? a : { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x), h: Math.max(a.y + a.h, b.y + b.h) - Math.min(a.y, b.y) });

// Adaptive video, native HUD and subtitles occupy disjoint bands at every scale.
// The top, bottom and right edges leave room for Shorts app chrome on mobile.
export const SHORT_SAFE = Object.freeze({ pictureY: 420, pictureH: 872, hudY: 1306, hudBottom: 1480, captionY: 356, subY: 1663 });
const FULL_VIEW = Object.freeze({ x: 0, y: 0, w: LW, h: LH });
const MODES = new Set(['legacy', 'adaptive', 'fit']);
const KEY_ROLES = new Set(['hero_face', 'hero_hand', 'prop', 'npc_face', 'contact', 'landmark']);

export function shortLayoutMode(meta, params) {
  return MODES.has(params?.short_layout) ? params.short_layout : MODES.has(meta?.short_layout) ? meta.short_layout : 'legacy';
}
function clipBox(box) {
  if (!box || ![box.x, box.y, box.w, box.h].every(Number.isFinite) || box.w <= 0 || box.h <= 0) return null;
  const x = clamp(box.x, 0, LW), y = clamp(box.y, 0, LH), w = clamp(box.x + box.w, 0, LW) - x, h = clamp(box.y + box.h, 0, LH) - y;
  return w > 0 && h > 0 ? { x, y, w, h, role: box.role } : null;
}
function priorityBoxes(boxes, focus) {
  const known = (boxes || []).filter(box => KEY_ROLES.has(box?.role)).map(clipBox).filter(Boolean);
  // Intentional detail inserts may omit faces, not the hand, item, or point of contact.
  if (focus === 'contact') {
    const detail = known.filter(b => ['contact', 'prop', 'hero_hand'].includes(b.role));
    if (detail.some(b => b.role === 'contact' || b.role === 'prop')) return detail;
  }
  return known;
}
const unionOf = boxes => boxes.reduce(unite, null);
const boundsIn = (view, box) => !box || box.x >= view.x - 0.01 && box.y >= view.y - 0.01 &&
  box.x + box.w <= view.x + view.w + 0.01 && box.y + box.h <= view.y + view.h + 0.01;

// The viewport is fixed per beat from camera-transformed bounds across several poses.
// Leave a 50–100 px source cushion. When readable crop and context conflict, fit,
// rather than cutting out the exchange, item, landmark, or second participant.
export function shortViewport(boxes, params = {}, actualBoxes = null) {
  const focus = params.short_focus, framed = focus === 'framed';
  // An author may reuse a wide landscape shot's acting in portrait, framing
  // every registered face, prop and landmark. Default wides remain unchanged.
  if (params.short_layout === 'fit' || params.shot === 'wide' && !framed) return FULL_VIEW;
  const picked = priorityBoxes(boxes, focus), critical = unionOf(picked);
  if (!critical || (focus !== 'contact' && !framed && picked.some(b => b.role === 'landmark'))) return FULL_VIEW;
  const aspect = SW / SHORT_SAFE.pictureH;
  const xPad = Math.max(62, critical.w * .08), yPad = Math.max(50, critical.h * .10);
  const padded = clipBox({ x: critical.x - xPad, y: critical.y - yPad, w: critical.w + 2*xPad, h: critical.h + 2*yPad });
  const w = Math.max(860, padded.w, padded.h * aspect);
  if (w > LH * aspect) return FULL_VIEW;
  const h = w / aspect;
  const uniqueContact = picked.filter(b => b.role === 'contact');
  const contact = unionOf(uniqueContact);
  const idealX = critical.x + critical.w * .5 + (contact ? .28 * (contact.x + contact.w * .5 - critical.x - critical.w * .5) : 0);
  const iy = critical.y + critical.h * .5;
  // Hold a single envelope across the beat; anchor to contact if there is slack.
  const x = clamp(idealX - w * .44, Math.max(0, padded.x+padded.w-w), Math.min(padded.x, LW-w));
  const y = clamp(iy - h/2, Math.max(0, padded.y+padded.h-h), Math.min(padded.y, LH-h));
  const view = { x, y, w, h };
  // Samples are deterministic in playback, exact seeks and export. If a renderer
  // reports a brief unsampled movement outside the safe window, don't lose it.
  return actualBoxes && !boundsIn(view, unionOf(priorityBoxes(actualBoxes, focus))) ? FULL_VIEW : view;
}

export function shortSampleFrames(beat, endF) {
  const f0 = beat.f0, last = Math.max(f0, Math.min(beat.f1 - 1, endF - 1)), span = last - f0;
  const sample = new Set(Array.from({length: 7}, (_, i) => f0 + Math.round(span*i/6)));
  const timed = (beat.events || []).filter(e => !e.missing && Number.isFinite(e.f)).slice(0, 4);
  for (const e of timed) sample.add(clamp(e.f, f0, last));
  if ((beat.blockingFrame?.result || beat.params?.contactCue) && Number.isFinite(beat.blockingFrame?.at)) {
    const at=f0+Math.round((beat.f1-f0)*beat.blockingFrame.at);
    for (const delta of [-2,0,2]) sample.add(clamp(at+delta,f0,last));
  }
  return [...sample].sort((a,b) => a-b);
}

// meaning groups of 3-5 words, cut at punctuation first; never after a little word ("in | equity"), never inside a number
// ("twelve | hundred"). Punch / stamp / shake anchor words get their own group (with the little words just before them).
const NUM = new Set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion and'.split(' '));
const NUMTAIL = new Set(['hundred', 'thousand', 'million', 'billion']);
function chunk(run) {   // split one run (no punctuation inside) into groups of ~3-5 by DP over allowed cut points
  const n = run.length; if (n <= 5) return [run];
  const ok = k => { const a = norm(run[k - 1].w), b = norm(run[k].w); return !GLUE.has(a) && !NUMTAIL.has(b) && !(NUM.has(a) && a !== 'and' && NUM.has(b)); };   // cut between k-1 and k
  const cost = len => (len < 2 ? 50 : len > 6 ? 50 : (len - 4) * (len - 4)), cutCost = k => (k > 0 && k < n ? (PREP.has(norm(run[k].w)) ? 9 : 0) + (ADJ.test(norm(run[k - 1].w)) || (NUM.has(norm(run[k - 1].w)) && norm(run[k - 1].w) !== 'and') ? 7 : 0) : 0);   // nor a number from what it counts
  const best = Array(n + 1).fill(Infinity), prev = Array(n + 1).fill(-1); best[0] = 0;
  for (let e = 1; e <= n; e++) for (let st = Math.max(0, e - 7); st < e; st++) { if (st > 0 && !ok(st)) continue; const c = best[st] + cost(e - st) + cutCost(st); if (c < best[e]) { best[e] = c; prev[e] = st; } }
  if (!isFinite(best[n])) return [run];
  const out = []; for (let e = n; e > 0; e = prev[e]) out.unshift(run.slice(prev[e], e)); return out;
}
export function groups(words, anchors) {
  const out = []; let run = [];
  const flush = () => { if (!run.length) return; for (const g of chunk(run)) out.push({ words: g, big: false }); run = []; };
  words.forEach((w, i) => {
    if (anchors.has(norm(w.w))) {   // the anchor and the words that belong to it ("in equity", "the harbor fees.", "Office skills."): one big group
      const lead = [], popGlue = () => { while (run.length && GLUE.has(norm(run[run.length - 1].w)) && lead.length < 3) lead.unshift(run.pop()); };
      popGlue();
      if (!lead.length && /[.!?]$/.test(w.w) && run.length && !/[.,;:!?]$/.test(run[run.length - 1].w)) { lead.unshift(run.pop()); popGlue(); }   // a sentence-final anchor keeps its noun ("harbor fees.")
      if (run.length && run.length <= 2) { const pv = out[out.length - 1];
        if (pv && !pv.big && !/[.!?]$/.test(pv.words.slice(-1)[0].w) && pv.words.length + run.length <= 6) { pv.words.push(...run); run = []; }
        else if (lead.length + run.length <= 4) { lead.unshift(...run); run = []; } }
      flush(); out.push({ words: [...lead, w], big: true }); return; }
    run.push(w); if (/[.,;:!?]$/.test(w.w)) flush();
  });
  flush();
  // a lonely 1-word group joins its neighbour in the same sentence
  for (let k = 0; k < out.length; k++) { const g = out[k]; if (g.big || g.words.length > 1) continue;
    const pv = out[k - 1]; if (pv && !pv.big && !/[.!?]$/.test(pv.words.slice(-1)[0].w) && pv.words.length < 6) { pv.words.push(...g.words); out.splice(k--, 1); continue; }
    const nx = out[k + 1]; if (nx && !nx.big && !/[.!?]$/.test(g.words[0].w) && nx.words.length < 6) { nx.words.unshift(...g.words); out.splice(k--, 1); } }
  return out;
}

export function makeShort(land) {
  const L = document.createElement('canvas'); L.width = LW; L.height = LH; const lc = L.getContext('2d');
  const groupCache = new WeakMap(), envelopeCache = new WeakMap();   // keyed by the line's own word list: a new text (or another project) never reuses old groups
  // focus box of a line: params.focus {x,y,w,h} / focus_x, else the scene's box, else the heads seen at 3 moments of the line
  function focusOf(beat, P, TL) {
    const p = beat.params || {};
    if (p.focus && isFinite(+p.focus.w)) return { x: +p.focus.x || 0, y: +p.focus.y || 0, w: +p.focus.w, h: +p.focus.h || LH };
    let box = SHORT_FOCUS[beat.scene] || null;
    if (!box) box = { x: 360, y: 120, w: 1200, h: 840 };   // whole scene shown: the box only steers the slow push-in
    if (p.focus_x != null && isFinite(+p.focus_x)) box = { ...box, x: clamp(+p.focus_x) * LW - box.w / 2 };
    return box;
  }
  return function renderShort(ctx, f, P, TL) {
    const bi = P.beatAt(f), beat = TL.beats[bi], fps = TL.fps, endF = TL.short_end_f ?? TL.frames, t = f / fps, lt = (f - beat.f0) / fps;
    const bp = beat.params || {}, mode = shortLayoutMode(TL.meta, bp);
    if(beat.footage!=null&&P.media){
      ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';
      if(f>=endF){endCard(ctx,(f-endF)/fps,TL);progress(ctx,1);return;}
      P.media.paint(ctx,beat,f,fps,SW,SH,P.strictMedia);
      if(TL.meta.hook_text)hook(ctx,String(TL.meta.hook_text),bi===0?lt:9,true,true);
      if(P.subtitles)subtitles(ctx,f,beat,TL,groupCache,SHORT_SAFE.subY);
      progress(ctx,f/Math.max(1,endF));return;
    }
    if(beat.scene==='world_road_story'){
      ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';
      ctx.fillStyle='#20233b';ctx.fillRect(0,0,SW,SH);
      if(f>=endF){endCard(ctx,(f-endF)/fps,TL);progress(ctx,1);return;}
      const u=clamp((f-beat.f0)/Math.max(1,beat.f1-beat.f0));
      ctx.save();if(beat.nativeSceneFrame?.plan?.desc?.look!=='cinematic')ctx.translate(0,208);P.roadPortrait(ctx,beat,u);ctx.restore();
      if(TL.meta.hook_text)hook(ctx,String(TL.meta.hook_text),bi===0?lt:9,false,true);
      if(P.subtitles)subtitles(ctx,f,beat,TL,groupCache,SHORT_SAFE.subY);
      progress(ctx,f/Math.max(1,endF));return;
    }
    if (mode !== 'legacy') {
      const previousBounds = globalThis.EMPIRE_FOCUS_BOUNDS, previousHUD = globalThis.EMPIRE_SHORT_NATIVE_HUD;
      let view, poseEnvelope;
      try {
        globalThis.EMPIRE_SHORT_NATIVE_HUD = true;
        const collect = frame => {
          globalThis.EMPIRE_FOCUS_BOUNDS = [];
          land(frame, lc, true);
          return globalThis.EMPIRE_FOCUS_BOUNDS || [];
        };
        if (mode === 'adaptive' && (bp.shot !== 'wide' || bp.short_focus === 'framed')) {
          poseEnvelope = envelopeCache.get(beat);
          if (!poseEnvelope) {
            const samples = shortSampleFrames(beat, endF);
            poseEnvelope = samples.filter(n => n !== f).flatMap(collect);
            const actual = collect(f);
            if (samples.includes(f)) poseEnvelope.push(...actual);
            envelopeCache.set(beat, poseEnvelope);
            view = shortViewport(poseEnvelope, bp, actual);
          } else {
            view = shortViewport(poseEnvelope, bp, collect(f));
          }
        } else {
          collect(f);
          view = FULL_VIEW;
        }
      } finally {
        globalThis.EMPIRE_FOCUS_BOUNDS = previousBounds;
        globalThis.EMPIRE_SHORT_NATIVE_HUD = previousHUD;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      // Cheap dimmed backdrop; no live blur/duplicate full-scene render in this mode.
      const gradient = ctx.createLinearGradient(0, 0, 0, SH);
      gradient.addColorStop(0, '#101528'); gradient.addColorStop(.58, '#1b2340'); gradient.addColorStop(1, '#0b0e1a');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, SW, SH);
      const scale = Math.min(SW / view.w, SHORT_SAFE.pictureH / view.h), dw = view.w * scale, dh = view.h * scale;
      ctx.drawImage(L, view.x, view.y, view.w, view.h, (SW-dw)/2, SHORT_SAFE.pictureY + (SHORT_SAFE.pictureH-dh)/2, dw, dh);
      if (f >= endF) { endCard(ctx, (f - endF) / fps, TL); progress(ctx, 1); return; }
      const hookText = TL.meta.hook_text || TL.meta.title;
      if (hookText) hook(ctx, String(hookText), bi === 0 ? lt : 9, false, true);
      if (bp.caption) caption(ctx, String(bp.caption), lt, false, true);
      portraitHUD(ctx, beat, TL, f);
      subtitles(ctx, f, beat, TL, groupCache, SHORT_SAFE.subY);
      progress(ctx, f / Math.max(1, endF));
      return;
    }
    const full = bp.fullbleed === true || (bp.fullbleed !== false && SHORT_FULL.has(beat.scene) && !bp.focus);   // params.fullbleed: the scene fills 9:16
    const box = full ? null : focusOf(beat, P, TL);
    if (box) { const z = clamp(LW / (box.w * 1.08), 1, ZMAX), sw = LW / z, c0 = clamp(box.x + box.w / 2, sw / 2, LW - sw / 2); globalThis.EMPIRE_SAFE_X = [c0 - sw / 2 + 16, c0 + sw / 2 - 16]; }   // stamps stay in the visible window
    try { land(f, lc, true); } finally { globalThis.EMPIRE_SAFE_X = null; }   // the normal frame, without subtitles / chapter strip
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    // motion: slow push-in over the line + an 8 % kick on punch / stamp anchors, back in 150 ms
    const u = clamp((f - beat.f0) / Math.max(1, Math.min(beat.f1, endF) - beat.f0));
    let kick = 0; for (const e of beat.events || []) if (!e.missing && (e.event === 'punch' || e.event === 'stamp' || e.event === 'shake') && f >= e.f) kick = Math.max(kick, 0.08 * clamp(1 - (f - e.f) / (0.15 * fps)));
    const push = 1 + 0.04 * u + kick;
    // backdrop: the same frame, cover-scaled, blurred, 40 % darker
    const bw = LH * SW / SH, bx = clamp((box ? box.x + box.w / 2 : LW / 2) - bw / 2, 0, LW - bw);
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.drawImage(L, bx, 0, bw, LH, -40, -40, SW + 80, SH + 80); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 0, SW, SH);
    if (full) {   // close-up: the 9:16 slice around the face fills the screen
      // the frame fills the width and the top 1640 px, so the scene's own bottom caption stays above the subtitles
      const DH = 1640, sw2 = LH * SW / DH, fb = headsBox(globalThis.EMPIRE_HEADS), cx = clamp(fb ? fb.x + fb.w / 2 : LW / 2, sw2 / 2, LW - sw2 / 2);
      ctx.save(); ctx.translate(SW / 2, DH * 0.45); ctx.scale(push, push); ctx.translate(-SW / 2, -DH * 0.45); ctx.drawImage(L, cx - sw2 / 2, 0, sw2, LH, 0, 0, SW, DH); ctx.restore();
      const gb = ctx.createLinearGradient(0, DH - 260, 0, SH); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(0.45, 'rgba(0,0,0,0.6)'); gb.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = gb; ctx.fillRect(0, DH - 260, SW, SH - DH + 260);
    } else {
      // zoom: as close as 1.35 while the focus box (plus a margin) still fits the 1080-wide window
      const z = clamp(LW / (box.w * 1.08), 1, ZMAX), sw = LW / z, vh = Math.min(MID_H, LH * (SW / LW) * z);
      const cx = clamp(box.x + box.w / 2, sw / 2, LW - sw / 2), vy = MID_Y + (MID_H - vh) / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, vy, SW, vh); ctx.clip();
      const fy = clamp((box.y + box.h / 2) / LH, 0.2, 0.8);   // push-in toward the box centre
      ctx.translate(SW / 2, vy + vh * fy); ctx.scale(push, push); ctx.translate(-SW / 2, -(vy + vh * fy));
      ctx.drawImage(L, cx - sw / 2, 0, sw, LH, 0, vy, SW, vh); ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, vy - 4, SW, 4); ctx.fillRect(0, vy + vh, SW, 4);
    }
    if (f >= endF) { endCard(ctx, (f - endF) / fps, TL); progress(ctx, 1); return; }
    // top band: the hook, held all video
    if (!full) { const g = ctx.createLinearGradient(0, 0, 0, TOP_H); g.addColorStop(0, 'rgba(8,8,14,0.92)'); g.addColorStop(1, 'rgba(8,8,14,0.78)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, TOP_H); }
    const hookText = TL.meta.hook_text || TL.meta.title;
    if (hookText) hook(ctx, String(hookText), bi === 0 ? lt : 9, full);
    if (beat.params && beat.params.caption) caption(ctx, String(beat.params.caption), lt, full);
    subtitles(ctx, f, beat, TL, groupCache);
    progress(ctx, f / Math.max(1, endF));
  };
}

function wrapWords(ctx, words, maxW) {
  const lines = [[]]; let w = 0; const sp = ctx.measureText(' ').width;
  for (const x of words) { const ww = ctx.measureText(x.w).width; if (lines[lines.length - 1].length && w + sp + ww > maxW) { lines.push([]); w = 0; }
    lines[lines.length - 1].push({ ...x, ww }); w += (lines[lines.length - 1].length > 1 ? sp : 0) + ww; }
  return lines;
}
function fitLines(ctx, text, maxW, maxH, size, minSize, maxLines) {
  let s = size, lines;
  for (; s >= minSize; s -= 2) { ctx.font = `900 ${s}px ${FONT}`; lines = wrapWords(ctx, text.split(/\s+/).map(w => ({ w })), maxW); if (lines.length <= maxLines && lines.length * s * 1.12 <= maxH) break; }
  return { lines, size: Math.max(s, minSize) };
}
function outlined(ctx, s, x, y, size, fill, maxW) {
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#000'; ctx.fillStyle = fill;
  if (maxW) { ctx.strokeText(s, x, y, maxW); ctx.fillText(s, x, y, maxW); }
  else { ctx.strokeText(s, x, y); ctx.fillText(s, x, y); }
}
function boundedText(ctx, lines, maxLines, maxWidth) {
  const kept = lines.slice(0,maxLines).map(ln=>ln.map(x=>x.w).join(' '));
  if (lines.length > maxLines) {
    const chars = Array.from(kept.at(-1));
    while(chars.length && ctx.measureText(chars.join('')+'…').width > maxWidth) chars.pop();
    kept[kept.length-1]=chars.join('')+'…';
  }
  return kept;
}

function hook(ctx, text, lt, full, adaptive) {
  const k = backOut(clamp(lt / 0.35));
  const bottom = adaptive ? 319 : TOP_H;
  ctx.save(); ctx.translate(SW / 2, SAFE_T + (bottom - SAFE_T) / 2); ctx.scale(k, k);
  const maxW=SW-SAFE_R-70, { lines, size } = fitLines(ctx, text, maxW, bottom-SAFE_T-30, 84, adaptive ? 44 : 46, 3), lh=size*1.12;
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const rendered = adaptive ? boundedText(ctx,lines,3,maxW) : lines.map(ln=>ln.map(x=>x.w).join(' '));
  const y0 = -((rendered.length-1)*lh)/2;
  rendered.forEach((line,i)=>outlined(ctx,line,-SAFE_R/2+20,y0+i*lh,size,i===rendered.length-1?'#fde047':'#ffffff',adaptive?maxW:undefined));
  ctx.restore();
}
function caption(ctx, text, lt, full, adaptive) {   // params.caption: a big meme line at the top of the scene
  const k = backOut(clamp(lt / 0.3)); ctx.save(); ctx.translate(SW / 2, adaptive ? SHORT_SAFE.captionY : MID_Y + 90); ctx.scale(k, k);
  if (adaptive) ctx.translate(-45, 0);
  const { lines, size } = fitLines(ctx, text, SW - 200, adaptive ? 85 : 200, adaptive ? 42 : 76, adaptive ? 34 : 40, 2), lh = size * 1.1;
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const rendered = adaptive ? boundedText(ctx,lines,2,SW-200) : lines.map(ln=>ln.map(x=>x.w).join(' '));
  rendered.forEach((line,i)=>outlined(ctx,line,0,(i-(adaptive?(rendered.length-1)/2:0))*lh,size,'#fde047',adaptive?SW-200:undefined)); ctx.restore();
}

function subtitles(ctx, f, beat, TL, cache, subtitleY = SUB_Y) {
  const ws = beat.words || []; if (!ws.length) return;
  let G = cache.get(ws);
  if (!G) { const anchors = new Set((beat.anchors || []).filter(a => !a.auto && ['stamp', 'punch', 'shake'].includes(a.event)).map(a => norm(a.at && a.at[0]))); G = groups(ws, anchors); cache.set(ws, G); }
  let gi = G.findIndex((g, i) => f < (G[i + 1] ? G[i + 1].words[0].f0 : Infinity)); if (gi < 0) gi = G.length - 1;
  const g = G[gi], base = g.big ? 96 : 74, left = 60, maxW = SW - left - SAFE_R - 10, cx = left + maxW / 2;
  ctx.save(); ctx.textBaseline = 'middle';
  const safeWidth = subtitleY === SUB_Y ? maxW : maxW*.89;
  let size = base; ctx.font = `900 ${size}px ${FONT}`; let lines = wrapWords(ctx, g.words, safeWidth);
  while (lines.length > 2 && size > 48) { size -= 4; ctx.font = `900 ${size}px ${FONT}`; lines = wrapWords(ctx, g.words, safeWidth); }
  if (lines.length === 2) {   // two lines: break evenly
    const all = lines.flat(), sp = ctx.measureText(' ').width, tot = all.reduce((s, w) => s + w.ww, 0) + sp * (all.length - 1); let best = null;
    for (let c = 1; c < all.length; c++) { const a = all.slice(0, c), b = all.slice(c), wa = a.reduce((s, w) => s + w.ww, 0) + sp * (a.length - 1);
      if (wa > safeWidth || tot - wa - sp > safeWidth || GLUE.has(norm(a[a.length - 1].w))) continue; const d = Math.abs(wa - (tot - wa - sp)); if (!best || d < best.d) best = { d, a, b }; }
    if (best) lines = [best.a, best.b]; }
  if (isDialogue(beat)) { const nm = speakerName(TL, beat.speaker).toUpperCase(); ctx.font = `900 32px ${FONT}`; const tw = ctx.measureText(nm).width + 34, y = subtitleY - (lines.length * size * 1.2) / 2 - (subtitleY === SUB_Y ? 46 : 26);
    ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.roundRect(cx - tw / 2, y - 22, tw, 44, 12); ctx.fill(); ctx.fillStyle = '#0b1020'; ctx.textAlign = 'center'; ctx.fillText(nm, cx, y); }
  const lh = size * 1.2, y0 = subtitleY - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, li) => {
    ctx.font = `900 ${size}px ${FONT}`; const sp = ctx.measureText(' ').width;
    const tw = ln.reduce((s, w) => s + w.ww * (f >= w.f0 && f < w.f1 + 3 ? 1.12 : 1), 0) + sp * (ln.length - 1);
    const squeeze=subtitleY===SUB_Y?1:Math.min(1,maxW/tw); let x=cx-tw*squeeze/2; const y=y0+li*lh;
    for (const w of ln) { const on = f >= w.f0 && f < w.f1 + 3, sz = on ? size * 1.12 : size;
      const wordWidth=w.ww*(on?1.12:1)*squeeze;
      ctx.font = `900 ${sz}px ${FONT}`; ctx.textAlign = 'left'; outlined(ctx, w.w, x, y, sz, on || g.big ? '#fde047' : '#ffffff', squeeze===1?undefined:wordWidth); x += wordWidth + sp*squeeze; } });
  ctx.restore();
}

function portraitHUD(ctx, beat, TL, f) {
  const stateFrame = beat.survivalFrame, mode = TL.meta?.survival;
  if (!stateFrame || !mode || mode.hud === false || beat.survival?.hud === false) return;
  const u = clamp((f-beat.f0)/Math.max(1, beat.f1-beat.f0));
  const state = u >= stateFrame.at ? stateFrame.after : stateFrame.before;
  const stats = Object.entries(state.stats).slice(0,9), items = Object.entries(state.items).filter(([,count])=>count>0).slice(0,4);
  if (!stats.length && !items.length) return;
  const left = 42, right = SW - SAFE_R, pad = 12, columns = 3, rowH = 44, cw = (right-left)/columns;
  const y = SHORT_SAFE.hudY, bagY = y+pad+Math.ceil(stats.length/columns)*rowH;
  const height = Math.min(SHORT_SAFE.hudBottom-y, Math.max(rowH, bagY-y+(items.length?27:0)+4));
  ctx.save();
  ctx.fillStyle = 'rgba(14,19,36,.93)'; ctx.beginPath(); ctx.roundRect(left-3,y,right-left+6,height,14); ctx.fill();
  ctx.font = 'bold 35px ' + FONT;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  stats.forEach(([k,v],i) => {
    const x=left+pad+i%columns*cw, top=y+pad+Math.floor(i/columns)*rowH, max=Math.max(1,Number(mode.stats?.[k]?.max)||100);
    const diff = v - stateFrame.before.stats[k], tone = diff < 0 ? '#ffadb4' : diff > 0 ? '#a4efd0' : '#a7e4ff';
    ctx.fillStyle='#eef4ff'; ctx.fillText((survivalLabels[k] || k)+' '+v,x,top+8,cw-pad*2);
    ctx.fillStyle='#48516c'; ctx.fillRect(x,top+26,cw-pad*2,6);
    ctx.fillStyle=tone; ctx.fillRect(x,top+26,(cw-pad*2)*clamp(v/max),6);
  });
  if (items.length) {
    ctx.fillStyle='#ffdb8f'; ctx.font = 'bold 31px ' + FONT;
    ctx.fillText(items.map(([k,v])=>k.replaceAll('_',' ').toUpperCase()+' ×'+v).join('   '),left+pad,bagY+10,right-left-pad*2);
  }
  ctx.restore();
}

function progress(ctx, p) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, SH - 8, SW, 8); ctx.fillStyle = '#fde047'; ctx.fillRect(0, SH - 8, SW * clamp(p), 8); }

function endCard(ctx, t, TL) {
  // "watch the full video" card, then an arrow down to the Shorts related-video link (bottom left, above the channel name)
  ctx.fillStyle = `rgba(0,0,0,${0.55 * clamp(t / 0.2)})`; ctx.fillRect(0, 0, SW, SH);
  const cw = 900, chh = 640, k = backOut(clamp(t / 0.35));
  ctx.save(); ctx.translate(SW / 2, 820); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 36; ctx.fillStyle = 'rgba(16,18,26,0.95)'; ctx.beginPath(); ctx.roundRect(-cw / 2, -chh / 2, cw, chh, 32); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 5; ctx.stroke();
  const beat = 1 + Math.sin(t * 8) * 0.05; ctx.save(); ctx.translate(0, -chh / 2 + 130); ctx.scale(beat, beat);
  ctx.fillStyle = '#ff0033'; ctx.beginPath(); ctx.roundRect(-110, -76, 220, 152, 40); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-30, -42); ctx.lineTo(50, 0); ctx.lineTo(-30, 42); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const { lines, size } = fitLines(ctx, String(TL.meta.end_text || 'FULL STORY ON THE CHANNEL'), cw - 100, 180, 74, 44, 2);
  ctx.font = `900 ${size}px ${FONT}`; lines.forEach((ln, i) => { ctx.fillStyle = '#fff'; ctx.fillText(ln.map(x => x.w).join(' '), 0, -chh / 2 + 280 + i * size * 1.1); });
  let y = -chh / 2 + 280 + lines.length * size * 1.1 + 16;
  if (TL.meta.end_sub) { ctx.font = `700 36px ${FONT}`; ctx.fillStyle = '#cbd5e1'; wrapWords(ctx, String(TL.meta.end_sub).split(/\s+/).map(w => ({ w })), cw - 120).slice(0, 3).forEach((ln, i) => ctx.fillText(ln.map(x => x.w).join(' '), 0, y + i * 46)); y += 150; }
  ctx.font = `800 40px ${FONT}`; ctx.fillStyle = '#ffbe76'; ctx.fillText(String(TL.meta.end_link_text || 'TAP THE LINK BELOW'), 0, Math.min(chh / 2 - 50, Math.max(y + 30, chh / 2 - 80)));
  ctx.restore();
  const bob = Math.sin(t * 9) * 16, ax = 300, ay = SH - 400 + bob; ctx.save(); ctx.globalAlpha = clamp((t - 0.25) * 4);
  ctx.fillStyle = '#ffbe76'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ax - 18, ay - 90); ctx.lineTo(ax + 18, ay - 90); ctx.lineTo(ax + 18, ay); ctx.lineTo(ax + 50, ay); ctx.lineTo(ax, ay + 64); ctx.lineTo(ax - 50, ay); ctx.lineTo(ax - 18, ay); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
}
