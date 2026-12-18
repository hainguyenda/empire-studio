import {originalSpec,originalSVG} from './empire-original-cast.mjs';
// Character layer: episode cast entries -> SVG cards (800 x 1500, feet at y 1440) -> cached images.
// Built on the vector puppet package by Nur Mohammad Duari (CC BY 4.0), copied unchanged into vendor_rig/ and vendor_poses/.
import * as char2d from '../vendor_rig/char2d.mjs';
import * as memes from '../vendor_rig/memes.mjs';
import * as memes2 from '../vendor_rig/memes2.mjs';
import * as memes3 from '../vendor_rig/memes3.mjs';
import * as bodies from '../vendor_rig/bodies.mjs';
import * as cast from '../vendor_rig/cast.mjs';
import * as castkit from '../vendor_rig/castkit.mjs';
import * as grips from '../vendor_rig/grips.mjs';
import { wear } from '../vendor_rig/head_wear.mjs';
import { withGear } from '../vendor_rig/head_gear.mjs';
import { withFace } from '../vendor_rig/face_gear.mjs';
import { initPuppets, svgFor, CARD } from '../vendor_poses/puppets.mjs';

export { CARD };
const castIndex = {};
const originals = new Map();

// one cast entry of episode.json -> a castkit spec. outfit_alt makes a second puppet "<who>@alt".
function specOf(c, outfit) {
  let s = { form: c.form || 'standard', size: c.size || 'standard', face: 'standard', outfit, outfitPal: c.outfit_pal };
  if (c.gear) s = withGear(s, c.hair, { helmet: c.gear });
  else s = wear(s, c.hair, { hat: c.hat || undefined, pieces: c.pieces || [] });
  if (c.beard) s = withFace(s, { beard: c.beard });
  return s;
}

let lastCast;
export function makeCast(castJson) {
  const next=JSON.stringify([castJson,globalThis.EMPIRE_KING_HAT]);
  if(next!==lastCast){
    cache.clear();
    originals.clear();
    for(const k of Object.keys(castIndex))delete castIndex[k];
    lastCast=next;
  }
  for (const [who, c] of Object.entries(castJson)) {
    const custom=originalSpec(who,c);
    if(custom){originals.set(who,custom);if(c.outfit_alt)originals.set(who+'@alt',who==='king'?'king@alt':custom);continue;}
    castIndex[who] = specOf(c, c.outfit);
    if (c.outfit_alt) castIndex[who + '@alt'] = specOf({ ...c, hat: null, gear: null, pieces: [] }, c.outfit_alt);
  }
  initPuppets({ char2d, memes, memes2, memes3, bodies, cast, castkit, castIndex, grips });
}

// st: { view: front|34|side|back, dir: 1|-1, face, pose, mouth, blink }
export function charSvg(who, st = {}) {
  if(originals.has(who))return originalSVG(originals.get(who),st);
  return svgFor({ puppet: 'cast:' + who }, { view: 'front', dir: 1, pose: 'stand', face: 'standard', ...st });
}

// browser only: SVG string -> HTMLImageElement, cached by state
const cache = new Map();
export function charImage(who, st = {}) {
  const key = who + '|' + JSON.stringify(st);
  let p = cache.get(key);
  if (!p) {
    const svg = charSvg(who, st);
    p = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    cache.set(key, p);
    if (cache.size > 400) cache.delete(cache.keys().next().value);
  }
  return p;
}
