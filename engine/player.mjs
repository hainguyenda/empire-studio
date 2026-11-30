// Player: createPlayer(canvas) -> { load(timeline), render(f), timeline }. Also exposes window.setup / window.renderFrame for the node renderer.
import { makeCast, charImage } from './characters.mjs';
import { W, H, cameraFx, FONT, roundRect, clamp, drawChar } from './draw.mjs';
import office_isekai from './scenes/office_isekai.mjs';
import throne_hall from './scenes/throne_hall.mjs';
import empire_map from './scenes/empire_map.mjs';
import stats_dashboard from './scenes/stats_dashboard.mjs';
import king_meme_closeup from './scenes/king_meme_closeup.mjs';
import council_office_split from './scenes/council_office_split.mjs';
import war_camp from './scenes/war_camp.mjs';
import { renderDemoScene } from './scenes/demo_battle.mjs';

// army_march, battle_clash, battle_topdown, village_market: the demo page's drawing; texts / numbers from params
const up = v => String(v).toUpperCase();
function demoScene(id) {
  return (ctx, S) => { const p = S.beat.params || {};
    renderDemoScene(ctx, id, S.u, {
      banner: up(p.banner_text || 'SPQR'), clash: up(p.clash_text || 'CLASH!'),
      king_before: up(p.king_before || 'YOU: HOLD THE LINE!'), king_after: up(p.king_after || 'YOU: ALL ACCORDING...'),
      ally_name: up(p.ally_name || 'ROME'), enemy_name: up(p.enemy_name || 'REBELS'),
      ally_count: +p.ally_count || 4200, enemy_count: +p.enemy_count || 6000,
      fire_label: up(p.fire_label || '🔥 FIRE BARGES!'), enemy_camp: up(p.enemy_camp || 'ENEMY CAMP'),
      routing: up(p.routing_text || '← ENEMY ROUTING!'), breakthrough: up(p.breakthrough_text || 'BREAKTHROUGH!'),
      stat_label: up(p.stat_label || 'IMPERIAL EMPLOYEE MORALE'), stat_from: +(p.stat_from ?? 70), stat_to: +(p.stat_to ?? 95), stat_unit: p.stat_unit ?? '%',
      pop_text: up(p.pop_text || 'EXCEEDS EXPECTATIONS'),
    }); };
}

// battle / outdoor scenes use render(ctx, state); characters come from the same puppet cards as throne_hall
const BATTLE_FIG = 220 * 1.25;   // figure height (px) of a battle hero at scale 1
function battleScene(mod) {
  return (ctx, S) => {
    const card = c => S.img({ face: 'standard', pose: 'stand', ...c });
    mod.render(ctx, {
      W, H, t: S.d / S.fps, progress: S.u, params: S.beat.params || {}, characters: S.beat.characters || [], cast: S.tl.cast, S,
      // feet at (x, y); return false = not a cast member -> the scene draws its own warrior
      drawCharacter: (c2, c, x, y, o = {}) => { const im = c && card(c); if (!im) return false; drawChar(c2, im, x, y, BATTLE_FIG * (o.scale || 1)); },
      // corner picture-in-picture: head and shoulders filling the frame
      drawPortrait: (c2, c, x, y) => { const im = c && card(c); if (!im) return false; drawChar(c2, im, x, y - 206 + 0.62 * 400, 400, { shadow: false }); },
    });
  };
}
export const SCENES = { office_isekai, throne_hall, empire_map, stats_dashboard, king_meme_closeup, council_office_split,
  army_march: demoScene('army_march'), battle_clash: demoScene('battle_clash'), battle_topdown: demoScene('battle_topdown'), village_market: demoScene('village_market'), war_camp: battleScene(war_camp) };
export const stateOf = c => ({ view: c.view || 'front', dir: c.dir || 1, face: c.face || 'standard', pose: c.pose || 'stand' });
const keyOf = (who, st) => who + '|' + JSON.stringify(st);

export function createPlayer(canvas, opts = {}) {
  canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'), IMG = new Map(); let TL = null;
  const P = {
    get timeline() { return TL; },
    subtitles: opts.subtitles ?? true,
    async load(tl, onProgress) {
      TL = tl; makeCast(tl.cast); const jobs = []; let done = 0;
      for (const b of tl.beats) for (const c of b.characters || []) {
        const st = stateOf(c), k = keyOf(c.who, st);
        if (!IMG.has(k)) { IMG.set(k, null); jobs.push(charImage(c.who, st).then(im => IMG.set(k, im)).catch(e => console.error('char', k, e)).finally(() => onProgress && onProgress(++done, jobs.length))); }
      }
      await Promise.all(jobs); if (document.fonts) await document.fonts.ready;
      return { beats: tl.beats.length, frames: tl.frames, images: IMG.size, missing: [...IMG.values()].filter(v => !v).length };
    },
    beatAt(f) { const i = TL.beats.findIndex(b => f >= b.f0 && f < b.f1); return i < 0 ? TL.beats.length - 1 : i; },
    render(f, c2 = ctx) {
      const bi = P.beatAt(f), beat = TL.beats[bi];
      const S = { f, beat, prev: TL.beats[bi - 1], next: TL.beats[bi + 1], tl: TL, d: f - beat.f0, len: beat.f1 - beat.f0, fps: TL.fps };
      S.u = clamp(S.d / S.len); S.img = c => IMG.get(keyOf(c.who, stateOf(c)));
      const scene = SCENES[beat.scene];
      c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.fillStyle = '#111'; c2.fillRect(0, 0, W, H);
      const cam = cameraFx(S);
      c2.save(); c2.translate(W / 2 + cam.dx, H / 2 + cam.dy); c2.scale(cam.z, cam.z); c2.translate(-W / 2, -H / 2);
      try { if (scene) scene(c2, S); else throw new Error('missing scene ' + beat.scene); }
      catch (e) { c2.setTransform(1, 0, 0, 1, 0, 0); c2.fillStyle = '#400'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#fff'; c2.font = `bold 50px ${FONT}`; c2.fillText(beat.id + ': ' + e.message, 80, 200); }
      c2.restore();
      if (S.d < 3) { c2.fillStyle = `rgba(0,0,0,${0.35 * (1 - S.d / 3)})`; c2.fillRect(0, 0, W, H); }
      if (P.subtitles) subtitles(c2, S);
    },
  };
  return P;
}

// narration line with the spoken word lit (preview only; switch off for the final video)
function subtitles(ctx, S) {
  const ws = S.beat.words; ctx.font = `bold 38px ${FONT}`; ctx.textBaseline = 'middle';
  const lines = [[]]; let lw = 0;
  for (const w of ws) { const wd = ctx.measureText(w.w + ' ').width; if (lw + wd > 1500) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, wd }); lw += wd; }
  const y0 = H - 40 - lines.length * 50;
  ctx.fillStyle = 'rgba(10,8,16,.62)'; roundRect(ctx, 160, y0 - 10, W - 320, lines.length * 50 + 18, 14); ctx.fill();
  lines.forEach((ln, li) => { let x = W / 2 - ln.reduce((a, w) => a + w.wd, 0) / 2;
    for (const w of ln) { ctx.fillStyle = S.f >= w.f0 && S.f < w.f1 + 4 ? '#ffd166' : S.f >= w.f1 ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.textAlign = 'left'; ctx.fillText(w.w, x, y0 + 16 + li * 50); x += w.wd; } });
}

// node renderer hook (pipeline/render.mjs opens engine/stage.html)
if (typeof window !== 'undefined') {
  let p = null;
  window.setup = async tl => { p = createPlayer(document.getElementById('c'), { subtitles: tl.meta.preview_subtitles !== false }); return p.load(tl); };
  window.renderFrame = f => p.render(f);
}
