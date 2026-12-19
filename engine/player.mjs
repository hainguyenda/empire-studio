import {needsFootage} from '../core/footage.mjs';
import {shotCamera} from './worlds/film.mjs';
import {showSurvival} from './survival-hud.mjs';
// Player: createPlayer(canvas) -> { load(timeline), render(f), timeline }. Also exposes window.setup / window.renderFrame for the node renderer.
import './text_fit.mjs';
import { makeCast, charImage } from './characters.mjs';
import { W, H, cameraFx, FONT, roundRect, clamp } from './draw.mjs';
import stats_dashboard from './scenes/stats_dashboard.mjs';
import { renderDemoScene } from './scenes/demo_battle.mjs';
import { render14 } from './scenes/gemini14.mjs';
import * as OS7 from './scenes/oversimplified7.mjs';
import * as S2228 from './scenes/scenes22_28.mjs';
import { META as HUB_META, renderHub } from './scenes/hub130.mjs';
import { PACKS } from './scenes/packs/catalog.mjs';
import { prepareScenes, renderPack } from './scenes/packs/lazy.mjs';
import { makeShort, SW, SH } from './short.mjs';
import { isDialogue, speakerName } from '../core/speakers.mjs';

// scene packs (GEMINI_PACKET.md): render(ctx, t, params, info) on 1920x1080, t = 0..dur seconds stretched over the beat;
// params = the scene's defaults + the beat's params; params.texts swaps any text the scene writes
// faction looks for battle scenes: beat params > chapter (chapters[].ally_look / enemy_look) > meta.ally_look / meta.enemy_look
// the episode's era: meta.era, or "napoleonic" when the king wears the bicorne or the general's cast wears one
export function eraOf(tl) {
  const m = (tl && tl.meta) || {}, g = (tl && tl.cast && tl.cast.general) || {}, k = (tl && tl.cast && tl.cast.king) || {};
  return m.era || (m.king_hat === 'bicorne' || k.hat === 'bicorne' || g.hat === 'bicorne' || /napoleon/i.test([g.outfit, k.outfit, m.episode_id, m.title, k.name].join(' ')) || (+m.era_year >= 1789 && +m.era_year <= 1815) ? 'napoleonic' : null);
}
function looksOf(S) {
  const tl = S.tl || {}, ch = (tl.chapters || []).find(c => c.id === S.beat.chapter) || {}, m = tl.meta || {}, o = {};
  for (const k of ['ally_look', 'enemy_look']) { const v = ch[k] || m[k]; if (v) o[k] = v; }
  return o;
}
function packScene(sc) {
  return (ctx, S) => { const bp = S.beat.params || {}, p = { ...(sc.params || {}), ...looksOf(S), ...bp }, map = bp.texts && Object.keys(bp.texts).length ? bp.texts : null;
    const sw = s => (map && Object.prototype.hasOwnProperty.call(map, s) ? String(map[s]) : s), f = ctx.fillText, st = ctx.strokeText, mt = ctx.measureText;
    if (map) { globalThis.EMPIRE_SWAP_INSTALL(ctx, sw, f, st, mt); } globalThis.EMPIRE_TEXT_SWAP = map ? sw : null;
    ctx.save();
    // A ruler can hand off the crown within a shot sequence. Never leak the override to another frame.
    const bare = bp.king_bareheaded === true, oldHat = globalThis.EMPIRE_KING_HAT, oldDraw = globalThis.EMPIRE_DRAW_BICORNE;
    if (bare) { globalThis.EMPIRE_KING_HAT = 'bicorne'; globalThis.EMPIRE_DRAW_BICORNE = () => {}; }
    try { renderPack(sc.id,ctx, Math.min(0.999, S.u) * (sc.dur || 4), p, { line:S.beat.text, chapter:S.beat.chapter, u: S.u, frame: S.f, fps: S.fps, meta: S.tl.meta, map: S.tl.map, cast: S.tl.cast, characters: S.beat.characters || [], prev_params: S.prev && S.prev.scene === S.beat.scene ? S.prev.params || {} : null, blockingFrame:S.beat.blockingFrame, nativeSceneFrame:S.beat.nativeSceneFrame, survivalFrame:S.beat.survivalFrame, events: (S.beat.events || []).map(e => ({ ...e, t: (e.f - S.beat.f0) / S.len * (sc.dur || 4) })) }); }
    finally {
      if (bare) { globalThis.EMPIRE_KING_HAT = oldHat; globalThis.EMPIRE_DRAW_BICORNE = oldDraw; }
      ctx.restore(); globalThis.EMPIRE_TEXT_SWAP = null; if (map) { delete ctx.fillText; delete ctx.strokeText; delete ctx.measureText; } }
  };
}
const PACK_SCENES = Object.fromEntries(PACKS.flatMap(pk => pk.scenes).map(sc => [sc.id, packScene(sc)]));
const HUB = Object.fromEntries(HUB_META.filter(m => m.num >= 29).map(m => [m.id, (ctx, S) => { const p = S.beat.params || {}; renderHub(ctx, m.id, S.u, { title: p.title, texts: p.texts }); }]));

// 14 more Gemini scenes; params.texts = {"TEXT SHOWN": "NEW TEXT"} replaces any of their built-in texts
const MAPLBL = { GERMANIA: 'north', 'GAUL REBELS': 'west', 'EGYPT GRAIN': 'south', 'ROME (YOU)': 'home' };
function extra(mod, id) {
  return (ctx, S) => { const p = S.beat.params || {}, tx = {};
    if (id === 'map_dialogue') for (const [k, r] of Object.entries(MAPLBL)) { const lb = S.tl.map?.regions?.[r]?.label; if (lb) tx[k] = lb; }
    let u = S.u;   // treasury_vault: default / "broke" = only the empty vault, "rich" = only the gold, "both" = empty then full
    if (id === 'treasury_vault' && p.phase !== 'rich' && p.phase !== 'both') u = S.u * (2.15 / 4.5);
    if (id === 'treasury_vault' && p.phase === 'rich') u = (2.2 + S.u * 2.3) / 4.5;
    const ev = id === 'siege_wall' && (S.beat.events || []).find(e => e.event === 'flash' && !e.missing), fx = ev ? { _flash_u: Math.max(0, (ev.f - S.beat.f0) / S.len) } : {};
    mod.renderScene(ctx, id, u, { ...tx, ...(p.texts || {}) }, { ...looksOf(S), ...p, ...fx });
  };
}
const X = (mod) => Object.fromEntries(mod.IDS.map(id => [id, extra(mod, id)]));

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

// Gemini "All 14 Scenes V2" page: round-head puppets, every scene drawn on its own 4 s choreography (stretched to the beat)
const REG = ['home', 'north', 'west', 'south'];
function g14(id) {
  return (ctx, S) => { const p = { ...(S.beat.params || {}) }, ch = (S.beat.characters || [])[0];
    if (id === 'office_isekai' && !p.year_text && S.tl.meta?.era_year) p.year_text = `YEAR ${S.tl.meta.era_year} AD!`;
    // Napoleonic episodes: the flash starts on the line's own "flash" anchor word, only in a phase "flash" line (older episodes keep the template timing)
    if (id === 'office_isekai' && eraOf(S.tl) === 'napoleonic') { const ev = (S.beat.events || []).find(e => e.event === 'flash'); p.flash_t = ev ? clamp((ev.f - S.beat.f0) / S.len) * 4 : 0; if (p.phase !== 'flash') p.phase = 'desk'; }
    if (id === 'king_meme_closeup' && !p.face && ch?.face) p.face = ch.face;
    if (id === 'throne_hall') throneAuto(p, S.beat);
    if (id === 'empire_map') { for (const r of REG) { if (p.tags?.[r] && !p['tag_' + r]) p['tag_' + r] = p.tags[r]; const lb = S.tl.map?.regions?.[r]?.label; if (lb && !p['label_' + r]) p['label_' + r] = lb; }
      // Napoleonic episodes: regions keep the episode map's colours, and a region the line does not tag shows no tag (older episodes keep the template look)
      if (eraOf(S.tl) === 'napoleonic') for (const r of REG) { const c = S.tl.map?.regions?.[r]?.color; if (c && !p['col_' + r]) p['col_' + r] = c; if (p['tag_' + r] === undefined) p['tag_' + r] = ''; }
      if (p.show_arrows === undefined) p.show_arrows = Array.isArray(p.arrows) ? p.arrows.length > 0 : true; }
    render14(ctx, id, p, S.u * 4);
  };
}
// throne_hall changes with the line when the JSON says nothing: who speaks stands in front, the king's face follows the
// tone, the light follows the chapter (morning / torch / sunset / night)
const THRONE_SPK = { chancellor: ['left', 'chancellor'], envoy: ['right', 'envoy', 1], soldier: ['right', 'guard', 1], general: ['right', 'general'],
  rebel: ['right', 'rebel', 1], citizen: ['left', 'citizen'], queen: ['left', 'queen'], woman: ['left', 'citizen'] };
const THRONE_FACE = { panic: 'terrified', proud: 'proud', sarcastic: 'troll', deadpan: 'deadInside', dramatic: 'angry', excited: 'delight', whisper: 'sus' };
const hashStr = s => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function throneAuto(p, b) {
  if (!p.light) p.light = ['morning', 'torch', 'sunset', 'night', 'morning'][hashStr(b.chapter) % 5];
  const sp = THRONE_SPK[b.speaker];
  if (sp && p.left === undefined && p.right === undefined) { p[sp[0]] = sp[1]; if (sp[2] && !p.enter) p.enter = sp[0]; }
  // "bursts through the door", "kicks the door open", "storms in"… -> door kick
  if (p.door === undefined && /\b(door|doors|kicks?|kicked|bursts?|storms? in|barges? in|slams? open)\b/i.test(b.text || '')) {
    const side = p.enter || (p.right && p.right !== 'none' ? 'right' : p.left && p.left !== 'none' ? 'left' : 'right');
    p.door = side; if (p[side] === undefined) p[side] = 'guard';
  }
  if (p.door && p.enter === p.door) delete p.enter;
  if (p.door && !p.king_face) p.king_face = 'terrified';
  if (b.speaker === 'you' && !p.king_face) p.king_face = 'proud';
  if (!p.king_face && THRONE_FACE[b.tone]) p.king_face = THRONE_FACE[b.tone];
}
const G = ids => Object.fromEntries(ids.map(id => [id, withTexts(g14(id))]));
// params.texts for scenes that do not swap texts themselves
function withTexts(fn) {
  return (ctx, S) => { const map = S.beat.params && S.beat.params.texts; if (!map || !Object.keys(map).length) return fn(ctx, S);
    const sw = s => (Object.prototype.hasOwnProperty.call(map, s) ? String(map[s]) : s), f = ctx.fillText, st = ctx.strokeText, mt = ctx.measureText;
    globalThis.EMPIRE_SWAP_INSTALL(ctx, sw, f, st, mt);
    globalThis.EMPIRE_TEXT_SWAP = sw; try { fn(ctx, S); } finally { globalThis.EMPIRE_TEXT_SWAP = null; delete ctx.fillText; delete ctx.strokeText; delete ctx.measureText; } };
}
export const SCENES = { ...HUB, ...PACK_SCENES, stats_dashboard: withTexts(stats_dashboard), village_market: withTexts(demoScene('village_market')), ...X(OS7), ...X(S2228),
  ...G(['office_isekai', 'throne_hall', 'council_office_split', 'empire_map', 'king_meme_closeup', 'diplomacy_envoy', 'crisis_decree', 'war_camp', 'army_march', 'battle_topdown', 'time_transition']),
  // outro: Napoleonic episodes get the Belgium parchment map; elsewhere next_text / stamp_text replace the hub texts and teaser_text goes on top (no new params = old drawing)
  to_be_continued_outro: (ctx, S) => { const p = S.beat.params || {};
    if (globalThis.EMPIRE_ERA === 'napoleonic' && globalThis.EMPIRE_TBC_NAPOLEON) { ctx.save(); try { globalThis.EMPIRE_TBC_NAPOLEON(ctx, Math.min(0.999, S.u) * 4.5, p); } finally { ctx.restore(); } return; }
    const tx = { ...(p.next_text ? { 'PERSIA · 50,000 RIDERS': String(p.next_text) } : {}), ...(p.stamp_text ? { 'To Be Continued...': String(p.stamp_text) } : {}), ...(p.texts || {}) };
    renderHub(ctx, 'to_be_continued_outro', S.u, { title: p.title, texts: tx });
    if (p.teaser_text) { ctx.save(); ctx.font = '800 40px "DejaVu Sans", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = '#2a1a1f'; ctx.fillStyle = '#fef3c7';
      ctx.strokeText(String(p.teaser_text), 960, 110, 1600); ctx.fillText(String(p.teaser_text), 960, 110, 1600); ctx.restore(); } } };

// the texts a scene writes (for the "sửa chữ" box): render it off screen at 30 moments and record every fillText / strokeText
export function sceneTexts(id, beat, tl) {
  const scene = SCENES[id]; if (!scene || typeof document === 'undefined') return [];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'), seen = new Map();
  const rec = s => { s = String(s ?? '').trim(); if (s.length >= 2 && /\p{L}/u.test(s) && !seen.has(s)) seen.set(s, seen.size); };
  const f = ctx.fillText, st = ctx.strokeText;
  ctx.fillText = function (s, ...a) { rec(s); return f.call(this, s, ...a); }; ctx.strokeText = function (s, ...a) { rec(s); return st.call(this, s, ...a); };
  const params = { ...(beat.params || {}) }; delete params.texts;
  const b = { ...beat, scene: id, params, characters: beat.characters || [], words: [], events: [], before: beat.before || {}, after: beat.after || {}, f0: 0, f1: 300 };
  for (let i = 0; i <= 30; i++) { const u = i / 30; ctx.save();
    try { scene(ctx, { f: Math.round(u * 299), beat: b, tl: tl || { beats: [b], meta: {}, cast: {}, map: {} }, d: Math.round(u * 299), len: 300, fps: 30, u, img: () => null }); } catch (e) { /* a scene that needs more data: keep what it drew */ }
    ctx.restore(); }
  // typewriter effects draw "J", "JO", "JOI"…: keep only the full text
  const dig = s => s.replace(/\d+([.,]\d+)?/g, '#'), n = {}; for (const s of seen.keys()) n[dig(s)] = (n[dig(s)] || 0) + 1;
  const all = [...seen.keys()].filter(s => n[dig(s)] === 1);   // counting numbers change every frame: cannot be swapped by exact text
  return all.filter(s => !all.some(o => o !== s && o.length > s.length && o.startsWith(s)));
}
export const stateOf = c => ({ view: c.view || 'front', dir: c.dir || 1, face: c.face || 'standard', pose: c.pose || 'stand' });
const keyOf = (who, st) => who + '|' + JSON.stringify(st);

export function createPlayer(canvas, opts = {}) {
  canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d'), IMG = new Map(); let TL = null;
  let generation=0, castKey, lastBeat=0;
  const P = {
    get timeline() { return TL; },
    subtitles: opts.subtitles ?? true,
    async load(tl, onProgress) {
      const gen=++generation;
      await prepareScenes(tl.beats.filter(b=>b.footage==null));
      if(gen!==generation)return;
      if(needsFootage(tl.beats).length){
        const m=await import('./footage-runtime.mjs');
        if(gen!==generation)return;
        P.media?.clear();
        P.media=m.createFootageController(opts.onMediaFrame);
      }else if(P.media){P.media.clear();P.media=null;}
      TL = tl;lastBeat=0; globalThis.EMPIRE_KING_HAT = (tl.meta && tl.meta.king_hat) || (tl.cast && tl.cast.king && tl.cast.king.hat === 'bicorne' ? 'bicorne' : null) || (eraOf(tl) === 'napoleonic' ? 'bicorne' : null);
      // meta.king_hat = "bicorne": the king's own puppet wears Napoleon's hat too (episodes without it keep the crown)
      const cast = globalThis.EMPIRE_KING_HAT && tl.cast && tl.cast.king ? { ...tl.cast, king: { ...tl.cast.king, hat: globalThis.EMPIRE_KING_HAT, gear: null } } : tl.cast;
      const key=JSON.stringify([cast,globalThis.EMPIRE_KING_HAT]);
      if(key!==castKey){IMG.clear();castKey=key}
      makeCast(cast); const jobs = [], active=new Set(); let done = 0;
      for (const b of tl.beats) for (const c of b.footage==null?(b.characters||[]):[]) {
        const st = stateOf(c), k = keyOf(c.who, st);
        if(active.has(k))continue;
        active.add(k);
        if (!IMG.get(k)) { IMG.set(k, null); jobs.push(charImage(c.who, st).then(im => {if(gen===generation)IMG.set(k, im)}).catch(e => console.error('char', k, e)).finally(() => onProgress && onProgress(++done, jobs.length))); }
      }
      for(const k of IMG.keys())if(!active.has(k))IMG.delete(k);
      await Promise.all(jobs); if (document.fonts) await document.fonts.ready;
      return { beats: tl.beats.length, frames: tl.frames, images: IMG.size, missing: [...IMG.values()].filter(v => !v).length };
    },
    beatAt(f) {
      const b=TL.beats[lastBeat];
      if(b && f>=b.f0 && f<b.f1)return lastBeat;
      const i=TL.beats.findIndex(b => f>=b.f0 && f<b.f1);
      return lastBeat=i<0?TL.beats.length-1:i;
    },
    roadPortrait(target,beat,u){
      try{renderPack('world_road_story',target,u*5,beat.params||{},{u,nativeSceneFrame:beat.nativeSceneFrame,portrait:true});}
      catch(e){
        console.error('Road scene:',e);
        target.fillStyle='#400';target.fillRect(0,0,1080,1520);
        target.fillStyle='#fff';target.font='bold 40px '+FONT;
        target.fillText(String(e.message).slice(0,80),35,500,1000);
      }
    },
    dispose(){P.media?.clear();P.media=null;},
    preflightMedia(start,end){return P.media?.preflight(TL.beats,start,end,TL.fps);},
    async renderExact(f){
      const beat=TL.beats[P.beatAt(f)];
      if(beat.footage!=null&&!(TL.meta.format==='short'&&f>=TL.short_end_f))await P.media.exact(beat,f,TL.fps);
      P.strictMedia=true;
      try{return P.render(f);}finally{P.strictMedia=false;}
    },
    // meta.format "short": the normal 16:9 frame (land) laid out on a 1080x1920 canvas by engine/short.mjs
    render(f, c2 = ctx, noSubs = false) {
      if (c2 !== ctx) return P.land(f,c2,noSubs);
      const vertical = TL?.meta?.format === 'short', k = P.previewScale || 1;
      const width=Math.round((vertical?SW:W)*k), height=Math.round((vertical?SH:H)*k);
      if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height}
      // All pack coordinates and any absolute resets remain in logical pixels.
      const base = ctx.setTransform;
      if(k!==1) ctx.setTransform = function(a,b,c,d,e,f) {
        if (typeof a==='object') return base.call(this,k*a.a,k*a.b,k*a.c,k*a.d,k*a.e,k*a.f);
        return base.call(this,k*a,k*b,k*c,k*d,k*e,k*f);
      };
      try {
        if(vertical) return (P._short || (P._short = makeShort((g,c,n)=>P.land(g,c,n))))(ctx,f,P,TL);
        const beat=TL.beats[P.beatAt(f)];
        if(beat.footage!=null&&P.media){
          P.media.paint(ctx,beat,f,TL.fps,W,H,P.strictMedia);
          if(P.subtitles&&!noSubs)subtitles(ctx,{beat,tl:TL,f,d:f-beat.f0,len:beat.f1-beat.f0,fps:TL.fps});
          return;
        }
        return P.land(f,ctx,noSubs);
      } finally { if(k!==1) ctx.setTransform=base; }
    },
    land(f, c2 = ctx, noSubs = false) {
      globalThis.EMPIRE_ERA = eraOf(TL); globalThis.EMPIRE_KING_HAT = (TL.meta && TL.meta.king_hat) || (TL.cast && TL.cast.king && TL.cast.king.hat === 'bicorne' ? 'bicorne' : null) || (globalThis.EMPIRE_ERA === 'napoleonic' && TL.meta?.era !== 'classic' ? 'bicorne' : null); globalThis.EMPIRE_ERA = eraOf(TL); globalThis.EMPIRE_CAST = TL.cast || {};
      const bi = P.beatAt(f), beat = TL.beats[bi];
      const S = { f, beat, prev: TL.beats[bi - 1], next: TL.beats[bi + 1], tl: TL, d: f - beat.f0, len: beat.f1 - beat.f0, fps: TL.fps };
      S.u = clamp(S.d / S.len); S.img = c => IMG.get(keyOf(c.who, stateOf(c)));
      const scene = SCENES[beat.scene];
      c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.fillStyle = '#111'; c2.fillRect(0, 0, W, H);
      const cam = beat.params?.rig==='night' || beat.scene === 'world_interaction' && beat.nativeSceneFrame?.plan?.sequence ? { z:1, dx:0, dy:0, rot:0 } : cameraFx(S);
      if(beat.params?.shot && beat.scene.startsWith('world_')){
        const shot=shotCamera(beat.params,S.u);
        if(shot){
          cam.z*=shot.z;
          cam.dx+=shot.x; cam.dy+=shot.y;
        }
      }
      c2.save(); c2.translate(W / 2 + cam.dx, H / 2 + cam.dy); c2.rotate(cam.rot || 0); c2.scale(cam.z, cam.z); c2.translate(-W / 2, -H / 2);
      const snow = beat.params && beat.params.weather === 'snow' && SNOW_GROUND[beat.scene] && typeof CanvasRenderingContext2D !== 'undefined';
      globalThis.EMPIRE_HEADS = []; globalThis.__EMPIRE_IN_SCENE = true;   // heads drawn this frame (stamps avoid them, engine/text_fit.mjs)
      try { if (scene) { if (snow) withSnow(c2, beat.scene, () => scene(c2, S)); else scene(c2, S); } else throw new Error('missing scene ' + beat.scene); }
      catch (e) { c2.setTransform(1, 0, 0, 1, 0, 0); c2.fillStyle = '#400'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#fff'; c2.font = `bold 50px ${FONT}`; c2.fillText(beat.id + ': ' + e.message, 80, 200); }
      finally { globalThis.__EMPIRE_IN_SCENE = false; }
      c2.restore();
      if (snow) snowFall(c2, f);
      // place change: 7-frame crossfade from the last frame of the previous line (the reference films almost never hard-cut)
      const XF = 7;
      const sequence = beat.scene === 'world_interaction' && beat.nativeSceneFrame?.plan?.sequence;
      const cut = TL.meta?.format === 'short' || (sequence && sequence === S.prev?.nativeSceneFrame?.plan?.sequence);
      if (cut) {} else if (S.prev && S.prev.footage==null && S.d < XF && S.prev.scene !== beat.scene && beat.f0 > 0 && typeof document !== 'undefined') {
        const xf = P._xf || (P._xf = Object.assign(document.createElement('canvas'), { width: W, height: H })), xc = xf.getContext('2d');
        const focus=globalThis.EMPIRE_FOCUS_BOUNDS; P.land(beat.f0 - 1, xc, true); globalThis.EMPIRE_FOCUS_BOUNDS=focus; c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1 - (S.d + 1) / (XF + 1); c2.drawImage(xf, 0, 0); c2.globalAlpha = 1;
      } else if (S.d < 3) { c2.fillStyle = `rgba(0,0,0,${0.2 * (1 - S.d / 3)})`; c2.fillRect(0, 0, W, H); }
      if (!noSubs) chapterStrip(c2, S);
      // params.pre_black: the screen stays black until the line's first word, then the picture comes in with a white flash
      const pb = +(beat.params && beat.params.pre_black) || 0;
      if (pb > 0) { const fw = beat.words && beat.words.length ? beat.words[0].f0 : Math.round(beat.t0 * TL.fps), dd = S.f - fw;
        if (dd < 0) { c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.fillStyle = '#000'; c2.fillRect(0, 0, W, H); return; }
        if (dd < 10) { c2.setTransform(1, 0, 0, 1, 0, 0); c2.fillStyle = `rgba(255,255,255,${(1 - dd / 10).toFixed(3)})`; c2.fillRect(0, 0, W, H); } }
      if (beat.survivalFrame && !globalThis.EMPIRE_SHORT_NATIVE_HUD) showSurvival(c2, S);
      if (P.subtitles && !noSubs) subtitles(c2, S);
    },
  };
  return P;
}

// params.weather "snow" on outdoor scenes drawn for warm weather: the scene's own sky and ground colours are swapped for snow
// (white ground, cold grey sky), then falling snow goes on top. Only the listed ground colours change, so uniforms and wood keep theirs.
const SNOW_GROUND = {
  cannon_battery_fire: { '#4d7c0f': '#e2e8f0', '#3f6212': '#cbd5e1' },
  battle_topdown: { '#86a35f': '#f1f5f9', '#5d7344': '#cbd5e1', '#7c945d': '#e2e8f0' },
  battle_clash: { '#6b5036': '#e2e8f0' },
  retreat_stampede: { '#785a3a': '#e2e8f0' },
  bridge_chokepoint: {},
  cavalry_charge: { '#5c4033': '#94a3b8', '#b48a5a': '#f1f5f9', '#6b4c2e': '#cbd5e1', '#fef08a': '#f1f5f9' },
  supply_depot_wagons: { '#86efac': '#e2e8f0', '#65a30d': '#f1f5f9' },
};
const hex6 = c => { if (typeof c !== 'string') return null; const m = c.trim().toLowerCase().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/); if (!m) return null; const h = m[1]; return '#' + (h.length === 3 ? h.split('').map(x => x + x).join('') : h); };
const cold = c => { const h = hex6(c); if (!h) return c; const n = parseInt(h.slice(1), 16), L = (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255, v = Math.round(110 + L * 120);
  return `rgb(${v - 12},${v - 5},${Math.min(255, v + 10)})`; };
function withSnow(ctx, id, draw) {
  const map = SNOW_GROUND[id], proto = CanvasRenderingContext2D.prototype, desc = Object.getOwnPropertyDescriptor(proto, 'fillStyle'), lg = ctx.createLinearGradient, rg = ctx.createRadialGradient;
  const sw = c => { const h = hex6(c); return h && map[h] ? map[h] : c; };
  Object.defineProperty(ctx, 'fillStyle', { configurable: true, get() { return desc.get.call(this); }, set(v) { desc.set.call(this, sw(v)); } });
  ctx.createLinearGradient = function (x0, y0, x1, y1) { const g = lg.call(this, x0, y0, x1, y1), sky = x0 === x1 && Math.abs(y1 - y0) >= 300, add = g.addColorStop.bind(g);
    g.addColorStop = (o, c) => add(o, map[hex6(c)] || (sky ? cold(c) : c)); return g; };
  ctx.createRadialGradient = function (...a) { const g = rg.apply(this, a), add = g.addColorStop.bind(g); g.addColorStop = (o, c) => add(o, map[hex6(c)] || c); return g; };
  try { draw(); } finally { delete ctx.fillStyle; delete ctx.createLinearGradient; delete ctx.createRadialGradient; }
}
function snowFall(ctx, f) {
  const t = f / 30; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(203,213,225,0.10)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 120; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, r1 = a - Math.floor(a), b = Math.sin(i * 78.233) * 12543.11, r2 = b - Math.floor(b);
    const x = ((r1 * (W + 200) - t * (40 + r2 * 60)) % (W + 200) + W + 200) % (W + 200) - 100, y = (r2 * H + t * (70 + r1 * 80)) % H;
    ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3) * 1.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// corner chapter strip: on the first line of chapter 2+, "CHAPTER N · title" slides in at the top left (0.3 s), stays 2 s, slides out (0.3 s)
function chapterStrip(ctx, S) {
  const tl = S.tl; if (tl.card_mode !== 'corner' || !tl.chapter_list) return;
  const bi = tl.beats.indexOf(S.beat); let b0 = bi; while (b0 > 0 && tl.beats[b0 - 1].chapter === S.beat.chapter) b0--;
  if (b0 === 0) return;
  const ch = tl.chapter_list.find(c => c.id === S.beat.chapter); if (!ch) return;
  const t = (S.f - tl.beats[b0].f0) / tl.fps, IN = 0.3, HOLD = 2;
  if (t < 0 || t > IN * 2 + HOLD) return;
  const e = u => 1 - Math.pow(1 - clamp(u), 3), k = t < IN ? e(t / IN) : t < IN + HOLD ? 1 : 1 - e((t - IN - HOLD) / IN);
  const txt = `CHAPTER ${ch.n}` + (ch.title ? ' · ' + ch.title.toUpperCase() : '');
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `bold 34px ${FONT}`; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 64, x = 40 - (w + 60) * (1 - k), y = 40;
  ctx.globalAlpha = clamp(k * 1.5); ctx.fillStyle = 'rgba(12,10,20,.82)'; roundRect(ctx, x, y, w, 64, 12); ctx.fill();
  ctx.fillStyle = '#b91c1c'; roundRect(ctx, x, y, 12, 64, 6); ctx.fill();
  ctx.fillStyle = '#fde68a'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 34, y + 33); ctx.restore();
}

// narration line with the spoken word lit (preview only; switch off for the final video)
function subtitles(ctx, S) {
  const ws = S.beat.words; ctx.font = `bold 38px ${FONT}`; ctx.textBaseline = 'middle';
  const lines = [[]]; let lw = 0;
  for (const w of ws) { const wd = ctx.measureText(w.w + ' ').width; if (lw + wd > 1500) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, wd }); lw += wd; }
  const y0 = H - 40 - lines.length * 50;
  ctx.fillStyle = 'rgba(10,8,16,.62)'; roundRect(ctx, 160, y0 - 10, W - 320, lines.length * 50 + 18, 14); ctx.fill();
  if (isDialogue(S.beat)) { const nm = speakerName(S.tl, S.beat.speaker).toUpperCase(); ctx.font = `bold 30px ${FONT}`; const tw = ctx.measureText(nm).width + 36;
    ctx.fillStyle = '#60a5fa'; roundRect(ctx, W / 2 - tw / 2, y0 - 56, tw, 42, 10); ctx.fill(); ctx.fillStyle = '#0b1020'; ctx.textAlign = 'center'; ctx.fillText(nm, W / 2, y0 - 34); ctx.font = `bold 38px ${FONT}`; }
  lines.forEach((ln, li) => { let x = W / 2 - ln.reduce((a, w) => a + w.wd, 0) / 2;
    for (const w of ln) { ctx.fillStyle = S.f >= w.f0 && S.f < w.f1 + 4 ? '#ffd166' : S.f >= w.f1 ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.textAlign = 'left'; ctx.fillText(w.w, x, y0 + 16 + li * 50); x += w.wd; } });
}

// node renderer hook (pipeline/render.mjs opens engine/stage.html)
if (typeof window !== 'undefined') {
  let p = null;
  window.setup = async tl => { p = createPlayer(document.getElementById('c'), { subtitles: tl.meta.preview_subtitles !== false }); return p.load(tl); };
  window.renderFrame = f => p.render(f);
}
