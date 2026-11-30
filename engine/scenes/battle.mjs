// Adapters: the 5 battle / outdoor scenes of battle_scenes_pack.mjs in the player's scene(ctx, S) signature.
// Anchor events: "clash" sets the moment the lines collide (battle_clash), "fire" lights the fire attack (battle_topdown);
// "punch" / "shake" / "flash" / "stamp" work as in every scene (camera fx in the player).
import { renderArmyMarch, renderBattleClash, renderBattleTopdown, renderVillageMarket, renderWarCamp } from './battle_scenes_pack.mjs';

const firstAt = (S, name) => { const e = S.beat.events.find(x => x.event === name); return e ? (e.f - S.beat.f0) / S.fps : null; };
const t = S => S.d / S.fps;

export const army_march = (ctx, S) => renderArmyMarch(ctx, S.beat.params || {}, t(S));
export const battle_clash = (ctx, S) => { const p = { ...(S.beat.params || {}) }, c = firstAt(S, 'clash'); if (c != null) p.clash_at = c; renderBattleClash(ctx, p, t(S)); };
export const battle_topdown = (ctx, S) => { const p = { ...(S.beat.params || {}) }, c = firstAt(S, 'fire');
  // the pack lights the fire at 1.6 s and routs at 2.6 s; shift time so a "fire" anchor lines up with 1.6 s
  renderBattleTopdown(ctx, p, c != null ? Math.max(0, t(S) - c + 1.6) : t(S)); };
export const village_market = (ctx, S) => renderVillageMarket(ctx, S.beat.params || {}, t(S));
export const war_camp = (ctx, S) => renderWarCamp(ctx, S.beat.params || {}, t(S));
