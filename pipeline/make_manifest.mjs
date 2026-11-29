// node pipeline/make_manifest.mjs  -> core/assets.json: every key the character package knows (outfits, hair, hats, gear, faces, forms, poses)
import fs from 'fs';
import { OUTFITS } from '../vendor_rig/outfit_lib.mjs';
import '../vendor_rig/outfits_100.mjs'; import '../vendor_rig/outfits_200.mjs'; import '../vendor_rig/outfits_300.mjs'; import '../vendor_rig/outfits_400.mjs'; import '../vendor_rig/outfits_500.mjs';
import { HAIR_STYLES, HATS } from '../vendor_rig/hair_lib.mjs';
import { HATS2 } from '../vendor_rig/head_wear.mjs';
import { HELMETS } from '../vendor_rig/head_gear.mjs';
import { MEMES } from '../vendor_rig/memes.mjs';
import { FORMS } from '../vendor_rig/bodies.mjs';
import { POSES } from '../vendor_poses/poses.mjs';
const outfits = Object.fromEntries(Object.entries(OUTFITS).map(([k, o]) => [k, (o.label || k) + (o.group ? ' | ' + o.group : '')]));
const m = { outfits, hair: Object.keys(HAIR_STYLES), hats: [...Object.keys(HATS2), ...Object.keys(HATS)], gear: Object.keys(HELMETS), faces: Object.keys(MEMES), forms: Object.keys(FORMS),
  poses: Object.keys(POSES).filter(p => !/^(lie_|hang|walk|push[01]|kneel_hammer|grip_)/.test(p)) };
fs.writeFileSync(new URL('../core/assets.json', import.meta.url), JSON.stringify(m));
console.log(Object.entries(m).map(([k, v]) => `${k}: ${Object.keys(v).length}`).join(', '));
