import {compileNativeBeats,isNative} from './native-actions.mjs';
import {initialBlocking,advanceBlocking} from './blocking-timeline.mjs';
import {applySurvival,initialSurvival,survivalConfig} from './survival.mjs';
// episode.json (+ optional word timings) -> timeline the player draws. Pure: runs in the browser and in node.
// words: [{word, start, end}] in seconds for the whole episode (or the chosen chapter), e.g. from align.mjs.
export const WPS = 2.55, PAUSE = 0.3, LEAD = 3;      // LEAD: events fire 3 frames before their word
import {cueWord as norm} from './cue.mjs';
export {norm};
export const splitWords = t => t.split(/\s+/).filter(Boolean);

// chapter change: "corner" (default) = the next line starts at once and a small "CHAPTER 2 · title" strip slides in at the top left;
// "full" = the old full-screen chapter_title_card lines. Unset + the episode already has chapter_title_card lines -> "full" (older episodes unchanged).
export const chapterCardMode = ep => (ep.meta?.format === 'short' ? 'none' : null) || ep.meta?.chapter_card || ((ep.beats || []).some(b => b.scene === 'chapter_title_card') ? 'full' : 'corner');

export function bake(ep, { words = null, chapter = null } = {}) {
  const fps = ep.meta.fps || 30, beats = ep.beats.filter(b => !chapter || b.chapter === chapter);
  let t = 0.4, wi = 0; const stats = { ...ep.initial_stats };
  if (chapter) for (const b of ep.beats) { if (b.chapter === chapter) break; for (const [k, v] of Object.entries(b.stats_delta || {})) stats[k] = (stats[k] || 0) + v; }
  const config = survivalConfig(ep.meta?.survival);
  let current = config && initialSurvival(config);
  if(config && chapter) for(const b of ep.beats){
    if(b.chapter===chapter)break;
    current=applySurvival(config,current,b.survival).after;
  }
  const native=ep.beats.some(isNative)?compileNativeBeats(ep.beats):null;
  const out = [];
  for (const b of beats) {
    const ws = splitWords(b.text).map(w => ({ w, n: norm(w) }));
    let t0, t1;
    if (words) {
      for (const x of ws) { let j = wi; while (j < words.length && j < wi + 6 && norm(words[j].word) !== x.n) j++;
        const r = j < words.length && norm(words[j].word) === x.n ? words[j] : words[wi] || { start: t, end: t + 1 / WPS }; wi = Math.min(words.length, (j < words.length && norm(words[j].word) === x.n ? j : wi) + 1);
        x.s = r.start; x.e = r.end; t = r.end; }
      t0 = ws[0].s; t1 = ws[ws.length - 1].e;
    } else {
      t += +(b.params && b.params.pre_black) || 0;   // black screen before the line
      t0 = t; for (const x of ws) { const len = Math.max(0.18, (x.w.length + 2) / (WPS * 8.4)); x.s = t; x.e = t + len; t += len; if (/[.,?!:]$/.test(x.w)) t += /[,:]$/.test(x.w) ? 0.12 : 0.22; }
      t1 = t; t += PAUSE;
    }
    const before = { ...stats }; for (const [k, v] of Object.entries(b.stats_delta || {})) stats[k] = (stats[k] || 0) + v;
    const events = (b.anchors || []).map(a => { let k = 0; const hit = ws.find(x => x.n === norm(a.at[0]) && ++k === (a.at[1] || 1));
      return { ...a, f: Math.max(0, Math.round((hit ? hit.s : t0) * fps) - LEAD), missing: !hit }; });
    const survivalFrame=config ? applySurvival(config,current,b.survival) : null;
    if(survivalFrame)current=survivalFrame.after;
    const nativeFrame=native?.get(b);
    out.push({ ...b, ...(nativeFrame?{nativeSceneFrame:nativeFrame}:{}), ...(survivalFrame ? {survivalFrame} : {}), before, after: { ...stats }, t0, t1, words: ws.map(x => ({ w: x.w, f0: Math.round(x.s * fps), f1: Math.round(x.e * fps) })), events });
  }
  out.forEach((b, i) => { b.f0 = i === 0 ? 0 : Math.round((b.t0 - (+(b.params && b.params.pre_black) || 0)) * fps) - 2; });   // a pre_black line starts with its black screen
  const short = ep.meta?.format === 'short', endF = out.length ? Math.round((out[out.length - 1].t1 + (short ? 0.4 : 0.9)) * fps) : fps;
  const end = short ? endF + Math.round(1.5 * fps) : endF;   // a Short ends with a 1.5 s end card (meta.end_text), then loops
  out.forEach((b, i) => { b.f1 = i + 1 < out.length ? out[i + 1].f0 : endF; });
  if(ep.meta?.blockingInitial||ep.beats.some(b=>b.params?.blocking||b.params?.rig==='night')){
    let state=initialBlocking(ep.meta);
    if(chapter) for(const b of ep.beats){if(b.chapter===chapter)break;const v=advanceBlocking(state,b); if(v)state=v.after;}
    for(const b of out){const v=advanceBlocking(state,b);if(v){b.blockingFrame=v;state=v.after;
      if(v.result&&v.contactFrame!=null&&!v.missingCue&&b.params.keySound!==false){
        b.events=b.events.filter(e=>!e.auto&&e.event!=='key_click');
        b.events.push({event:'key_click',f:v.contactFrame,at:b.params.contactCue||[]});
      }}}
  }
  return { meta: ep.meta, fps, frames: end, chapter, chapter_list: (ep.chapters || []).map((c, i) => ({ id: c.id, n: c.index || i + 1, title: c.title || '' })), card_mode: chapterCardMode(ep), ...(short ? { short_end_f: endF } : {}), timing: words ? 'audio' : 'estimate', cast: ep.cast, map: ep.map, beats: out };
}
