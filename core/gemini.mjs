import {worldBlockingSummary} from './world-blocking.mjs';
import { ALL_SCENES, HIDDEN_SCENES } from './validate.mjs';
import { TONES } from './prosody.mjs';
import { SPEAKER_IDS } from './speakers.mjs';
import { PACKS } from '../engine/scenes/packs/catalog.mjs';
// one line per scene id: when several packs draw the same id the later pack wins (same rule as the player), so list it once
const PACK_BY_ID = new Map(); for (const sc of PACKS.flatMap(pk => pk.scenes)) PACK_BY_ID.set(sc.id, sc);
const PACK_DOC = [...PACK_BY_ID.values()].map(sc => `- ${sc.id}: ${sc.doc || ''} params ${JSON.stringify(sc.params || {})} (defaults; replace the texts for the episode).`).join('\n');
// Write an episode with Gemini (user's own free API key). Two steps: outline (cast, map, chapters), then the beats of each chapter.
export const MAP_TEMPLATE = {
  regions: {
    home:  [[0.40,0.38],[0.52,0.34],[0.61,0.42],[0.60,0.58],[0.50,0.66],[0.39,0.60],[0.35,0.48]],
    north: [[0.22,0.08],[0.78,0.06],[0.80,0.28],[0.61,0.42],[0.52,0.34],[0.40,0.38],[0.25,0.30]],
    west:  [[0.06,0.30],[0.25,0.30],[0.40,0.38],[0.35,0.48],[0.39,0.60],[0.30,0.78],[0.08,0.72]],
    south: [[0.39,0.60],[0.50,0.66],[0.60,0.58],[0.74,0.62],[0.80,0.86],[0.42,0.92],[0.30,0.78]],
  },
  capitals: { home: [0.49,0.50], north: [0.52,0.18], west: [0.18,0.52], south: [0.58,0.78] },
};

const SCENE_DOC = `SCENES (use only these ids; params exactly as listed; every text param is SHORT CAPS unless said otherwise):
- office_isekai: the modern office before the time jump, then a white flash. params {phase:"desk"|"flash", kpi_text:"Q4 BUDGET: -42%", year_text?:"YEAR 200 AD!"}. Only at the very start of the episode. Anchor events "flash" then "shake" in the "flash" beat.
- (throne_hall / war_camp / command_tent: left / right also take ANY key of the episode's cast, e.g. "davout"; a second general is drawn as a plain marshal, with round glasses if his cast has accessory "glasses".)
- throne_hall: palace hall with the king on the throne and two people in front. VARY IT (it is the most used scene): params {light:"morning"|"torch"|"sunset"|"night", king_face:"sus"|"proud"|"troll"|"terrified"|"angry"|"deadInside"|"delight"|"money"|"starstruck"|"cool"|"smug"|"nervous"|"crying"|"dizzy"|"scream"|"rage"|"ko" (same list for left_face / right_face), left / right: "chancellor"|"envoy"|"general"|"soldier"|"guard"|"viking"|"rebel"|"citizen"|"queen"|"senator"|"none", left_face / right_face, left_mode / right_mode: "idle"|"cheer"|"slash"|"tumble", enter:"left"|"right" (that person walks in), door:"left"|"right" (that person KICKS THE DOOR OPEN: BAM!, shake; door_text replaces BAM!; automatic when the line says door/burst/kick/storms in), bubble:"short English line" (speech bubble), bubble_from:"king"|"left"|"right"}. Without params the app picks: the speaker of the line stands in front, the king's face follows the tone, the light follows the chapter. Still prefer other scenes when they fit better.
- council_office_split: left = the empire, right = the same thing in a modern office, with a stamp. params {left_title, right_title, left_label, right_label, stamp_text?:"SAME ENERGY!"}.
- empire_map: map of 4 regions (home, north, west, south) with a tag on each and attack arrows. params {tags:{home:"BROKE",north:"RAIDS",west:"COUP",south:"BLOCKADE"}, arrows?:[{from,to,color?,label?,dashed?}] (from/to = home|north|west|south; draw exactly the attacks the line talks about), focus?:"south", zoom?:1.1}. Region names come from the episode map.
- stats_dashboard: KPI board of gold, food (days), army, morale (0-100). params {focus:"gold"|"food"|"army"|"morale", caption:"OFFICE-STYLE CAPTION", king_face?: any throne_hall face, e.g. "money" (gold up), "starstruck", "cool", "smug", "nervous" (number down), "terrified" (number in danger), "crying", "dizzy" (default: follows the focus number)}. characters [{who:"king", face}]. The corner king is the same cartoon king as throne_hall. Put stats_delta on the beat when numbers change; event "tick" with target = the stat, anchored on the word where the number is said.
- king_meme_closeup: huge king reaction face on a burst background with a stamp. params {face:"terrified"|"angry"|"rage"|"troll"|"delight"|"ko", pop_text:"PUNCHLINE IN 2-4 WORDS"}. Max once every ~5 beats.
- diplomacy_envoy: (king_face?, envoy_face? pick who wins the talk) king facing a foreign envoy holding an ultimatum scroll, then a stamp. params {title:"ULTIMATUM", line1:"GRAIN PRICE +300%", line2:"PAY 50 GOLD TODAY", stamp_text:"REJECTED!"}.
- crisis_decree: the king chooses between 3 options A/B/C, one gets picked. params {title:"EMERGENCY DECISION:", options:[{label:"Pay 50 gold now", hint:"-50 Gold · Coup risk"}, {label, hint}, {label, hint}] (normal case, short), pick:0|1|2}.
- war_camp: army camp at night around a campfire. Without params: the king and his general. Optional params like throne_hall: left / right (cast code general|chancellor|soldier|envoy|none), left_face / right_face, king_face, enter:"left"|"right" (walks in), mounted:"left"|"right" (that person is on a horse and gallops in with enter), bubble, bubble_from:"king"|"left"|"right". left:"none" + right:"none" = fake empty camp: dozens of small fires, empty tents, the king tiptoes out of the picture; sign_text = wooden sign by the fire (e.g. "OUT OF OFFICE"). Use for the night before a battle, war councils, plotting; on campaign prefer command_tent over throne_hall.
- army_march: Roman army marching past an aqueduct. params {}. Use for setting out, long marches.
- battle_clash: two battle lines collide, a "CLASH!" stamp and the king reacting in a corner circle. params {clash_text?:"CLASH!", king_before?:"YOU: HOLD!", king_after?:"YOU: PERFECT!", ally_label?, enemy_label?}. Battle scenes (battle_clash, ambush_forest, bridge_chokepoint, retreat_stampede, cavalry_charge) also take ally_look:"roman"|"byzantine"|"viking"|"french" and enemy_look:"gaul"|"seljuk"|"mongol"|"crusader"|"bulgar"|"russian"|"cossack" (french = red coat + shako + musket, russian = dark green coat + fur hat + musket, cossack = green rider with a long lance); better set them once in meta.ally_look / meta.enemy_look or per chapter in chapters[].enemy_look. The player's side is always RED; give the king cast an outfit_pal {a:"#c0262d", b:"#e2b13c", c:"#ffffff"} so his clothes are red. For a Napoleonic episode set meta.king_hat:"bicorne": the king (you) then wears Napoleon's black bicorne instead of the crown in every scene (default: crown).
- battle_topdown: the whole battle seen from above, fire barges, the enemy routing, live strength bar. With terrain:"field" (and always in a Napoleonic episode): open grass with small hills and a wood on the left, no river/bridge/barges, red vs green (enemy_look), title (top of the bar), flank:true = a third red column comes out of the wood and swings behind the enemy line, the enemy panics; stamp_text. params {ally_name:"ROME", enemy_name:"REBELS", ally_count:n, enemy_count:n, ally_cry?:"NAME: FIRE!", enemy_cry?:"NAME: RUN!", rout_text?:"TOTAL ROUT!", phase?:"clash"|"rout"}.
- village_market: festive town square, cheering citizens, a stat card counting up, a stamp banner and the king laughing. params {stat_label:"SHORT CAPS", stat_from:n, stat_to:n, stat_unit:"%"|"", pop_text:"2-3 WORDS"}. Use for celebrations and good news (pair with stats_delta).
- time_transition: hourglass and a year counter rolling on (between chapters / time skips). params {year_from:n, year_to:n, subtitle:"CHAPTER 2 · NEW FISCAL QUARTER"}. year_to smaller than year_from = flashback: the counter runs backwards, the hourglass flips the other way, sepia tint, ◀◀ marks.
- EXTRA SCENES (no characters; their built-in texts can be replaced with params {texts:{"BUILT-IN TEXT":"NEW TEXT", ...}}, keep replacements about as long as the original):
  map_dialogue: the 4-region map with leaders shouting speech bubbles. texts: "Pay up or I take Rome!", "Grain prices up 300%!", "Can we put this in an email?!".
  newspaper_spin: spinning newspaper front page. texts: "THE ROME DAILY  ·  200 AD  ·  PRICE: 2 DENARII", "EMPIRE GOES BROKE!", "NEW CEO FORGOT TREASURY PASSWORD", "EMERGENCY AUDIT!".
  siege_wall: enemy siege of the city walls with rams and ladders. Optional params: phase "rider" (blizzard, a lone green rider with a white flag rides slowly to the gate, red soldiers on the wall lower their muskets), phase "warcry" (close-up of an enemy officer on a horse shouting bubble in huge letters, flash anchor = white flash) | "charge" (wide view from the wall: waves of enemies, counter_label/counter_to) | "ladders" (dozens of ladders slam into the wall, soldiers climb); defenders "few" + defenders_extra "bucket" + bubble = only the marshal with his bucket on the wall, talking; defenders "few" (only 2 defenders left on the wall), attacker "ally" (roles swapped: YOUR red army climbs the ladders and fires the cannons, the enemy holds the wall; default "enemy"), ally_look "french" (red musketeers in shakos firing from the wall instead of archers), enemy_look "russian"|"cossack"|"french" (musket attackers on the ladders, field cannons pounding the wall instead of the ram and catapult), weather "snow" (snowfall, snowy ground and wall, cold grey sky, frosty breath), defenders_extra "bucket" (the feather-hat marshal on the wall holding a laundry bucket). Without them: the original Roman siege.
  sea_fleet: harbour and fire ships burning an enemy fleet. texts: "OSTIA PORT", "SUPPLY CHAIN: LIT!".
  senate_chaos: senators yelling at the king. texts: "Q2 ALL-HANDS", "FIRE HIM!", "NO AUDIT!", "RESIGN!".
  org_chart: org chart of the court as a company. texts: "ROMAN ORG CHART · Q3 RESTRUCTURE", "YOU", "EMPEROR (CEO)", "CASSIUS", "CFO (TRAITOR)", "MARCUS", "VP SALES", "PTOLEMY", "SOLE VENDOR", "CLODIUS", "RIVAL VP", "PROMOTED ★".
  gag_cutaway: quick comedy gag: someone touches the gold and gets exiled. texts: "OFFICE RULE #1:", "NEVER TOUCH THE GOLD", "EXILED!", "Just a clerical error, boss!".
  royal_group_chat: a chat app between rulers. texts: "👑  #empire-leaders-200AD", "Rome (You) · 9:01 PM", "Hey guys, can we delay tribute to Q3?", "Germania · 9:02 PM", "Pay 50 gold or we raid Monday.", "⚠  Senator Cassius was removed from #empire-leaders", "BANNED!", "Persia (20,000 riders) is typing".
  treasury_vault: the treasury vault from empty to full. params {phase:"broke" (default: the king opens an empty chest, for bad news) | "rich" (only the gold, for good news) | "both" (empty, then full: a turnaround)}. texts: "DAY 1 · BROKE", "CASH FLOW FIXED!".
  spy_alley: a spy leaking secrets in a dark alley. texts: "TOP SECRET", "💬 DM: LEAKING COMPANY DATA".
  dungeon_exile: a traitor thrown in the dungeon then exiled. texts: "CLANG!", "ON PIP (PERFORMANCE PLAN)", "EXILED! (UNPAID LEAVE)".
  tech_blueprint: blueprint of new inventions. texts: "IMPERIAL R&D BLUEPRINT · ROME v2.0", "★ TECH UNLOCKED! ★", "STONE AQUEDUCT", "ROMAN ONAGER", "TAX LEDGER ERP".
  disaster_crisis: storm, crop failure and plague. texts: "⚠  SERVER OUTAGE  ·  CROP FAILURE -50%  ·  PANIC MODE  ⚠".
  victory_triumph: victory parade with cheering crowds. texts: "VICTORIA · YEAR 200", "YEAR-END PARTY! ★ 99% APPROVAL".
  HUB SCENES (built-in texts can be replaced with params {texts:{...}}; params.title = the caption some of them print, SHORT CAPS):
  royal_zoom_call: Ptolemy is on mute, Clodius froze on Wi-Fi, and Germania left the call.
  empire_stock_ticker: $ROME crashes 48% on coup rumors, then rockets +180% after victory!
  cavalry_charge: Heavy Roman cavalry thunders across the plains in dust and steel!
  night_raid_camp: Midnight raid! Enemy troops scramble out of burning tents in pajamas!
  duel_champion: Two champions clash 1v1 in the arena dust with live arcade health bars!
  secret_eavesdrop: Hidden behind a marble pillar, your giant ear catches Cassius plotting!
  winter_freeze_camp: Temperatures drop to -32°C and your whole army freezes into ice cubes!
  vs_comparison_card: Lightning splits the screen: ROME vs GAUL head-to-head stat bars!
  tier_list_ranking: S-Tier Marcus celebrates with a trophy while Cassius drops straight to F!
  pie_chart_budget: 48% of Rome budget vanishes into Cassius "Admin Fees"—EMBEZZLEMENT!
  wanted_poster_wall: WANTED 500 GOLD: Senator Cassius—CAPTURED! Wait... ESCAPED!!
  map_timelapse_grow: Rome expands to peak glory by 275 AD—then snaps back into civil war!
  flashback_ripple: Wavy sepia flashback to that one sneaky spreadsheet trick from 2026!
  record_scratch_freeze: *Record scratch* Yep, that’s me—wondering how I got surrounded.
  cartoon_dust_fight: Cabinet meeting turns into a swirling cartoon brawl of flying helmets!
  trapdoor_drop: You casually pull the red HR Exit lever right under Senator Cassius.
  angel_devil_shoulder: Your shoulder angel wants peace; your devil screams 90% taxes!
  countdown_bomb_fuse: The Q4 deadline fuse sparks down: three... two... one... BOOM!
  breaking_news_scroll: LIVE FROM ROME: New CEO accidentally conquers Gaul before lunch!
  ghost_ancestor_scold: Glowing imperial ghosts descend: "Did you put Rome in a spreadsheet?!"
  year_end_report_card: Annual Emperor Review: Economy A+, Military S, HR Relations F-!
  to_be_continued_outro: Next up: 50,000 Persian riders on the border... To Be Continued! params next_text (big text in the middle, e.g. "WATERLOO, 1815"), teaser_text (small line), stamp_text (default "TO BE CONTINUED..."). In a Napoleonic episode: a parchment map of Belgium with a red dot, a little bicorne hops onto it (no Persian riders).
  post_credit_bloopers: Post-credit bloopers: Cassius and Marcus grab iced coffee on set!
  subscribe_imperial_decree: Official Imperial Decree: Hit Subscribe to join the Legion for Ep. 2!
${HIDDEN_SCENES.length ? `  MORE SCENE IDS (simple generic layouts that only print params.title; use only when the user asks for them): ${HIDDEN_SCENES.join(', ')}.\n` : ''}${PACK_DOC}
Battle scenes (war_camp, army_march, battle_clash, battle_topdown): at most 2-3 per chapter, never more than 2 in a row. characters may stay [] in every scene except stats_dashboard.
EVENTS (anchors): {"at":[word, n], "event": "punch"|"shake"|"flash"|"stamp"|"tick"|"reveal"|"pulse"|"arrow", "target"?: stat, "value"?: text}. word = a word exactly as written in text (case-insensitive, without punctuation), n = which occurrence (usually 1). 1-2 anchors per beat.`;

const RULES = `STYLE: second-person ("you") narration for an English YouTube channel. The viewer is an office worker thrown back in time to rule an empire; every problem of the empire is compared with office life (tribute = client demanding a discount, coup = being replaced by a new boss, alliance = cross-team project, treasury = cash flow, granary = runway, morale = employee satisfaction...). Funny, punchy, concrete numbers, real strategy with cause and effect. Short sentences. Each beat = one narration line of 8-22 words. A new twist, number change, map move or office joke at least every 20 seconds. Never more than 3 beats in a row with the same scene. VARIETY: use throne_hall for at most 4 beats per chapter (prefer the more specific scenes: royal_court_trial, performance_review, bank_lender_desk, pie_chart_budget, treasury_vault, burning_evidence…), and give EVERY throne_hall beat its own params (different light, left/right people matching who is in the room, king_face matching the mood, enter for someone arriving, a short bubble when someone talks), never two throne_hall beats with the same params. Use stats_dashboard only when a number changes. Every chapter ends on a cliffhanger. Most lines are narration ("you…"); 2-4 lines per chapter are short in-character quips spoken by a character (set "speaker"), e.g. a panicking soldier, a smug envoy, the chancellor, or "you" talking out loud: 3-12 words, funny, right after the narration sets them up. Do not write a chapter-title line ("Chapter two...") or a chapter_title_card beat: the first line of a chapter goes straight into the story and the app shows the chapter name in a corner strip. WINTER: params.weather "snow" turns these outdoor scenes white and snowy: cannon_battery_fire, battle_topdown, battle_clash, bridge_chokepoint, retreat_stampede, cavalry_charge, supply_depot_wagons, duel_champion (and siege_wall; army_faceoff takes terrain "snow" + weather "snow"|"blizzard"). FIGHTS: enemies go down one by one, one wave per punch/shake anchor, so put those anchors on the words where they fall; params.fallen_counter: true shows a running "<ENEMY> DOWN" count. SOUND (optional): a line may set params.sfx = a sound file name in assets/sfx (e.g. "warcry", "charge", "wind" = howling blizzard wind, "arrows" = arrow volley, "hit" = a punch, "fall" = a body hitting the ground; played under the line) and params.pre_black = seconds of black screen before it (e.g. 1.0 on the very first line); a chapter may set "music": "tense"|"march"|"comedy"|"sad"|"epic". Write numbers in words in the narration ("one hundred and twenty") so text-to-speech reads them right.`;

async function call(key, model, prompt) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.9 } }) });
  const j = await r.json();
  if (!r.ok) throw new Error('Gemini: ' + (j.error && j.error.message || r.status));
  const t = j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
  try { return JSON.parse(t.replace(/^```json\s*|```\s*$/g, '')); } catch (e) { throw new Error('Gemini trả về JSON lỗi, hãy thử lại.'); }
}

export async function writeEpisode({ key, model = 'gemini-2.5-flash', topic, chapters = 5, assets, sample, log = () => {} }) {
  const castKeys = `forms: ${assets.forms.join(', ')}\nhair: ${assets.hair.join(', ')}\nhats: ${assets.hats.join(', ')}\ngear (helmets): ${assets.gear.join(', ')}\noutfits (key = description): ${Object.entries(assets.outfits).map(([k, v]) => k + '=' + v).join('; ')}`;
  log('Đang lên dàn ý, dàn nhân vật và bản đồ…');
  const O = await call(key, model, `You plan an animated "Empire POV" YouTube episode.\nTOPIC (from the user, may be Vietnamese): ${topic}\n${RULES}\n
Return JSON: {"meta":{"title":"English YouTube title","title_vi":"Vietnamese translation","era_year":number,"empire_name":"fictional name"},
"initial_stats":{"gold":n,"food":days,"army":n,"morale":0-100},
"map":{"home":"home","regions":{"home":{"label":"EMPIRE NAME (YOU)","color":"#hex"},"north":{"label":"CAPS NAME","color":"#hex"},"west":{...},"south":{...}}},
"cast":{"king":{"role":"king","name":"You (the Emperor)","form":"standard","size":"standard","outfit":"<era ruler outfit>","outfit_alt":"<modern office outfit>","hair":"..","hat":"<crown or era headwear>"}, "<id>":{"role":"..","name":"..","office_analog":"CFO / Head of Sales / big client / intern...","form":"..","size":"thin|standard|fat","outfit":"..","hair":"..","hat":"..|null","gear":"..|null"}} (4-6 characters, fictional, era-correct outfits; use ONLY keys from the lists below; use either hat or gear),
"chapters":[{"id":"ch01","index":1,"title":"..","title_vi":"..","summary":"what happens, 2-3 sentences","emotion_goal":".."}] (exactly ${chapters} chapters; chapter 1 starts in the office and ends with the first crisis; the last chapter has a funny twist that sets up a part 2)}
KEYS:\n${castKeys}`);
  const ep = { meta: { ...O.meta, language: 'en', fps: 30, size: [1920, 1080], preview_subtitles: true }, initial_stats: O.initial_stats, cast: O.cast, chapters: O.chapters, beats: [],
    map: { home: 'home', regions: {}, capitals: MAP_TEMPLATE.capitals } };
  for (const [id, poly] of Object.entries(MAP_TEMPLATE.regions)) ep.map.regions[id] = { label: O.map?.regions?.[id]?.label || id.toUpperCase(), color: O.map?.regions?.[id]?.color || '#888', poly };
  const ex = JSON.stringify(sample.beats.slice(0, 14).map(({ text_vi, ...b }) => ({ ...b, text_vi }))).replace(/valoria/g, 'home');
  let stats = { ...ep.initial_stats };
  for (const ch of ep.chapters) {
    log(`Đang viết chương ${ch.index}/${ep.chapters.length}: ${ch.title}…`);
    const R = await call(key, model, `Write the beats of one chapter of this episode.\n${RULES}\n${SCENE_DOC}\n
For scenes with actual item use, choose structured blocking and mark who holds the item after the action. ${worldBlockingSummary()}
EPISODE: ${JSON.stringify({ meta: ep.meta, cast: Object.fromEntries(Object.entries(ep.cast).map(([k, c]) => [k, { role: c.role, name: c.name, office_analog: c.office_analog }])), map: Object.fromEntries(Object.entries(ep.map.regions).map(([k, r]) => [k, r.label])), chapters: ep.chapters })}
CHAPTER TO WRITE: ${JSON.stringify(ch)}\nSTATS AT THE START OF THIS CHAPTER: ${JSON.stringify(stats)}
${ep.beats.length ? 'LAST LINES OF THE PREVIOUS CHAPTER: ' + ep.beats.slice(-4).map(b => b.text).join(' ') : 'This is chapter 1: start with 2 office_isekai beats (desk, then flash), then the throne.'}
Length: 26-32 beats, 280-340 words of narration. Faces only from: ${assets.faces.join(', ')}. Poses only from: ${assets.poses.join(', ')}.
Return JSON {"beats":[...]} where each beat is {"id":"${ch.id}_s001","chapter":"${ch.id}","scene":..,"text":"English narration","text_vi":"natural Vietnamese translation","tone"?:"excited"|"deadpan"|"sarcastic"|"dramatic"|"panic"|"whisper"|"proud" (how the narrator says it; omit for neutral lines),"speaker"?:"you"|"soldier"|"general"|"chancellor"|"envoy"|"rebel"|"citizen"|"queen"|"woman" (only for a character's own spoken line, which then has its own voice; omit for narration),"params":{..},"characters":[..],"anchors":[..],"office_metaphor"?:"short",
"stats_delta"?:{"gold":-20}}. who = one of ${Object.keys(ep.cast).join(', ')} (or "king@alt").
EXAMPLE BEATS (style and format only, do not copy):\n${ex}`);
    const bs = (R.beats || R).map((b, i) => ({ ...b, id: `${ch.id}_s${String(i + 1).padStart(3, '0')}`, chapter: ch.id }));
    for (const b of bs) for (const [k, v] of Object.entries(b.stats_delta || {})) stats[k] = (stats[k] || 0) + v;
    ep.beats.push(...bs);
  }
  return repair(ep, assets);
}

// make whatever the model wrote safe to render
export function repair(ep, assets) {
  const faces = new Set(assets.faces), poses = new Set(assets.poses), outfits = new Set(Object.keys(assets.outfits)), hair = new Set(assets.hair), hats = new Set(assets.hats), gear = new Set(assets.gear), forms = new Set(assets.forms);
  for (const c of Object.values(ep.cast)) {
    if (!outfits.has(c.outfit)) c.outfit = c.role === 'king' ? 'emperor' : c.role === 'general' || c.role === 'soldier' ? 'knight' : 'peasant'; if (c.outfit_alt && !outfits.has(c.outfit_alt)) c.outfit_alt = 'officeShirt';
    if (!hair.has(c.hair)) c.hair = 'sidePart'; if (c.hat && !hats.has(c.hat)) c.hat = null; if (c.gear && !gear.has(c.gear)) c.gear = null; if (!forms.has(c.form)) c.form = 'standard';
    if (!['thin', 'standard', 'fat'].includes(c.size)) c.size = 'standard';
  }
  if (ep.cast.king && !ep.cast.king.outfit_alt) ep.cast.king.outfit_alt = 'officeShirt';
  const SC = ALL_SCENES;
  ep.beats = ep.beats.filter(b => b && b.text);
  for (const b of ep.beats) {
    if (!SC.includes(b.scene)) b.scene = 'throne_hall';
    if (b.speaker && (b.speaker === 'narrator' || !SPEAKER_IDS.includes(b.speaker))) delete b.speaker;
    if (b.tone && !Object.hasOwn(TONES,b.tone)) delete b.tone;
    b.params = b.params || {}; b.characters = (b.characters || []).filter(c => c && (ep.cast[(c.who || '').replace('@alt', '')]));
    for (const c of b.characters) { if (c.face && !faces.has(c.face)) c.face = 'standard'; if (c.pose && !poses.has(c.pose)) c.pose = 'stand'; }
    if (b.scene === 'throne_hall' && !b.characters.some(c => c.slot === 'throne') && ep.cast.king) b.characters.unshift({ who: 'king', slot: 'throne', pose: 'sit_chair', face: 'standard' });
    const words = b.text.toLowerCase().replace(/[^a-z0-9%' ]/g, ' ').split(/\s+/).filter(Boolean);
    b.anchors = (b.anchors || []).filter(a => a && Array.isArray(a.at)).map(a => words.includes(String(a.at[0]).toLowerCase().replace(/[^a-z0-9%']/g, '')) ? a : { ...a, at: [words[words.length - 1], 1] });
    if (!b.anchors.length) b.anchors = [{ at: [words[Math.floor(words.length * .6)] || words[0], 1], event: 'punch', auto: true }];   // auto: placed by the app, not a word the writer chose
    if (b.stats_delta) for (const k of Object.keys(b.stats_delta)) { if (!['gold', 'food', 'army', 'morale'].includes(k) || typeof b.stats_delta[k] !== 'number') delete b.stats_delta[k]; }
  }
  return ep;
}

// ---------- pasted JSON (from Claude / Gemini chat, or a saved file) ----------
// target = '' (auto): whole episode -> replaces; {"beats":[...]} or {"chapter":..,"beats":[...]} -> adds / replaces that chapter.
// target = a chapter id: every pasted beat goes into (replaces) that chapter, whatever the JSON says.
// target = NEW_CHAPTER: every pasted beat goes into a new chapter at the end (title from `title` or the JSON).
export const NEW_CHAPTER = '__new__';
// id for a new chapter: one above the highest chNN in use (ids are only labels; the ORDER of ep.chapters is the video order)
const chNum = id => { const m = /^ch(\d+)$/.exec(id || ''); return m ? +m[1] : 0; };
export const nextChapterId = chapters => { let n = Math.max(0, ...(chapters || []).map(c => chNum(c.id))) + 1; const ids = new Set((chapters || []).map(c => c.id)); while (ids.has(`ch${String(n).padStart(2, '0')}`)) n++; return `ch${String(n).padStart(2, '0')}`; };
// move a chapter one place up (dir -1) or down (dir +1) in the video
export function moveChapter(current, id, dir, assets) {
  const ep = JSON.parse(JSON.stringify(current)), i = ep.chapters.findIndex(c => c.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= ep.chapters.length) return current;
  [ep.chapters[i], ep.chapters[j]] = [ep.chapters[j], ep.chapters[i]];
  return normalizeEpisode(ep, assets);
}
export function mergePasted(text, current, assets, target = '', title = '') {
  const m = text.match(/```(?:json)?\s*([\s\S]*?)```/), raw = JSON.parse((m ? m[1] : text).trim());
  if (!target && (raw.meta || raw.cast)) return { ep: normalizeEpisode(raw, assets), kind: 'new' };
  const beats = raw.beats || (Array.isArray(raw) ? raw : null);
  if (!beats || !beats.length) throw new Error('Không thấy câu nào ("beats") trong JSON.');
  if (!current) throw new Error('Chưa có tập nào để thêm chương vào.');
  const ep = JSON.parse(JSON.stringify(current)), known = id => ep.chapters.some(c => c.id === id);
  // a pasted file that also carries meta / cast / map / initial_stats updates them (e.g. meta.king_hat "bicorne", a new cast member), the other chapters stay
  // a pasted "chapters" list: a different episode (meta.episode_id) replaces the whole list; the same episode updates title / title_vi / music by id
  if (Array.isArray(raw.chapters) && raw.chapters.length) {
    const otherEp = raw.meta && raw.meta.episode_id && raw.meta.episode_id !== (ep.meta && ep.meta.episode_id);
    if (otherEp) { ep.chapters = raw.chapters.filter(c => c && c.id).map((c, i) => ({ ...c, index: c.index || i + 1 })); ep.beats = []; }   // the old episode's lines go too
    else for (const rc of raw.chapters) { if (!rc || !rc.id) continue; const c = ep.chapters.find(x => x.id === rc.id);
      if (c) { for (const k of ['title', 'title_vi', 'music']) if (rc[k] !== undefined) c[k] = rc[k]; } else ep.chapters.push({ ...rc, index: rc.index || ep.chapters.length + 1 }); }
  }
  if (raw.meta) ep.meta = { ...ep.meta, ...raw.meta };
  if (raw.cast) ep.cast = { ...ep.cast, ...raw.cast };
  if (raw.map) ep.map = raw.map;
  if (raw.initial_stats) ep.initial_stats = raw.initial_stats;
  const ch = target === NEW_CHAPTER ? nextChapterId(ep.chapters) : target || raw.chapter || beats[0]?.chapter || nextChapterId(ep.chapters);
  if (target && target !== NEW_CHAPTER && !known(ch)) throw new Error(`Không có chương ${ch} trong tập này.`);
  const rawCh = raw.chapters && raw.chapters.find(c => c.id === (beats[0]?.chapter || raw.chapter));
  const name = title.trim() || (!raw.meta && raw.title) || rawCh?.title || '';
  // all pasted beats go into ONE chapter (no more beats silently landing in another chapter because their "chapter" field differs)
  ep.beats = ep.beats.filter(b => b.chapter !== ch).concat(beats.map(b => ({ ...b, chapter: ch })));
  if (!known(ch)) ep.chapters.push({ id: ch, index: ep.chapters.length + 1, title: name || ch, title_vi: raw.title_vi || rawCh?.title_vi || '' });
  else if (name) Object.assign(ep.chapters.find(c => c.id === ch), { title: name }, raw.title_vi || rawCh?.title_vi ? { title_vi: raw.title_vi || rawCh.title_vi } : {});
  const order = ep.chapters.map(c => c.id); ep.beats.sort((a, b) => order.indexOf(a.chapter) - order.indexOf(b.chapter));
  return { ep: normalizeEpisode(ep, assets), kind: 'chapter', chapter: ch, replaced: known(ch) && current.beats.some(b => b.chapter === ch) };
}

// remove a chapter and its lines, then number the remaining chapters 1..n again
export function deleteChapter(current, id, assets) {
  const ep = JSON.parse(JSON.stringify(current));
  ep.beats = ep.beats.filter(b => b.chapter !== id); ep.chapters = ep.chapters.filter(c => c.id !== id);
  return normalizeEpisode(ep, assets);
}

export function normalizeEpisode(raw, assets) {
  const ep = JSON.parse(JSON.stringify(raw));
  ep.meta = { language: 'en', fps: 30, size: [1920, 1080], preview_subtitles: true, title: 'Untitled', ...(ep.meta || {}) };
  ep.initial_stats = { gold: 100, food: 30, army: 500, morale: 50, ...(ep.initial_stats || {}) };
  ep.cast = ep.cast || {}; ep.beats = ep.beats || [];
  if (ep.meta.chapter_card === 'corner') ep.beats = ep.beats.filter(b => b.scene !== 'chapter_title_card');   // corner strip replaces the full-screen card lines
  ep.map = ep.map || {}; ep.map.home = ep.map.home || 'home'; ep.map.regions = ep.map.regions || {}; ep.map.capitals = { ...MAP_TEMPLATE.capitals, ...(ep.map.capitals || {}) };
  for (const [id, poly] of Object.entries(MAP_TEMPLATE.regions)) { const r = ep.map.regions[id] || {}; ep.map.regions[id] = { label: r.label || id.toUpperCase(), color: r.color || '#888', poly: r.poly || poly }; }
  if (!ep.chapters || !ep.chapters.length) ep.chapters = [...new Set(ep.beats.map(b => b.chapter || 'ch01'))].map((id, i) => ({ id, index: i + 1, title: id }));
  // a line whose "chapter" is not in the chapter list would play in the video but never show in the list: give it a chapter
  for (const b of ep.beats) if (b.chapter && !ep.chapters.some(c => c.id === b.chapter)) ep.chapters.push({ id: b.chapter, index: ep.chapters.length + 1, title: b.chapter });
  // chapters are numbered by their place in the list (that is the order in the video)
  ep.chapters.forEach((c, i) => c.index = i + 1);
  { const order = ep.chapters.map(c => c.id); ep.beats.sort((a, b) => order.indexOf(a.chapter || order[0]) - order.indexOf(b.chapter || order[0])); }
  const seen = {}; ep.beats.forEach(b => { b.chapter = b.chapter || ep.chapters[0].id; seen[b.chapter] = (seen[b.chapter] || 0) + 1; b.id = `${b.chapter}_s${String(seen[b.chapter]).padStart(3, '0')}`; });
  return repair(ep, assets);
}

// prompt to paste into Claude / Gemini chat (no API key needed); the reply is pasted back into the app
export function buildChatPrompt(topic, chapters, assets, sample) {
  const blockingGuide=worldBlockingSummary();
  const ex = JSON.stringify(sample.beats.slice(0, 10).map(({ id, chapter, ...b }) => b));
  return `World scene direction: ${blockingGuide}\nBạn là biên kịch cho kênh YouTube hoạt hình "Empire POV" (tiếng Anh). Hãy viết kịch bản cho app Empire Studio theo đúng định dạng JSON bên dưới.

ĐỀ TÀI: ${topic || '(bạn tự chọn một đề tài hấp dẫn)'}
SỐ CHƯƠNG: ${chapters} (mỗi chương ~2 phút, 26-32 câu, 280-340 từ lời đọc)

${RULES}

${SCENE_DOC}

CÁCH TRẢ LỜI:
- Lần trả lời đầu tiên: MỘT khối \`\`\`json gồm cả tập: {"meta":{"episode_id":"snake_case","title":"English YouTube title","title_vi":"..","era_year":n,"empire_name":".."},
  "initial_stats":{"gold":n,"food":days,"army":n,"morale":0-100},
  "map":{"regions":{"home":{"label":"NAME (YOU)","color":"#hex"},"north":{"label":"..","color":"#hex"},"west":{..},"south":{..}}},
  "cast":{"king":{"role":"king","name":"You (the Emperor)","form":"standard","size":"standard","outfit":"..","outfit_alt":"officeShirt","hair":"..","hat":".."}, "<id>":{"role":"..","name":"..","office_analog":"..","form":"..","size":"thin|standard|fat","outfit":"..","hair":"..","hat":"..|null","gear":"..|null"}},
  "chapters":[{"id":"ch01","index":1,"title":"..","title_vi":".."}, ... đủ ${chapters} chương],
  "beats":[ ...các câu của CHƯƠNG 1... ]}
- Mỗi câu (beat): {"chapter":"ch01","scene":"..","text":"English narration","text_vi":"bản dịch tiếng Việt tự nhiên","tone":"excited|deadpan|sarcastic|dramatic|panic|whisper|proud (cách đọc; bỏ trống nếu đọc bình thường; câu chốt hài nên dùng deadpan hoặc sarcastic)","speaker":"you|soldier|general|chancellor|envoy|rebel|citizen|queen|woman (CHỈ cho câu thoại do nhân vật tự nói, có giọng riêng; câu kể thì bỏ trống)","params":{..},"characters":[..],"anchors":[..],"office_metaphor":"..(tuỳ chọn)","stats_delta":{..}(tuỳ chọn)}
- Khi tôi nhắn "tiếp", viết chương kế tiếp thành MỘT khối \`\`\`json dạng {"chapter":"ch02","beats":[...]}. Giữ đúng nhân vật, bản đồ, chỉ số đang có.
- Chỉ dùng các key có trong danh sách dưới đây.

KEY HỢP LỆ
forms: ${assets.forms.join(', ')}
hair: ${assets.hair.join(', ')}
hats: ${assets.hats.join(', ')}
gear (mũ giáp): ${assets.gear.join(', ')}
faces: ${assets.faces.join(', ')}
poses: ${assets.poses.join(', ')}
outfits: ${Object.keys(assets.outfits).join(', ')}

VÍ DỤ VÀI CÂU (chỉ để xem định dạng, đừng chép):
${ex}`;
}

// Free, copy-only prompt for reincarnation/survival; the legacy Empire writer stays available.
export function buildSurvivalChatPrompt(topic, chapters=6) {
 const count=Math.max(3,Math.min(8,Math.floor(chapters)||6));
 const worlds=ALL_SCENES.filter(k=>k.startsWith('world_')).join(', ');
 return `Viết một tập YouTube hoạt hình xuyên không sinh tồn cho Empire Studio V9.6. Đề tài: ${topic||'Tỉnh dậy trong thân phận mới, có một thời hạn và một lựa chọn phải trả giá'}.
Viết tiếng Anh để đọc và tiếng Việt làm phụ đề. Mở ngay bằng việc nhân vật tỉnh lại trong thân phận mới; không bắt buộc là hoàng đế. Giữ tên, trang phục và đồ vật nhất quán. ${count} chương, tổng khoảng 90–110 câu, 1.000–1.150 từ tiếng Anh, 6–8 phút; 1 vai chính, tối đa 2 giọng thoại phụ để dễ dựng. Tạo mở đầu rõ, lựa chọn khó và kết quả có thể thấy trên hình. Đừng lặp cùng hành động và bối cảnh 4 câu liền trừ khi có lý do.
Chỉ dùng ID cảnh có sẵn: ${worlds}.
${worldBlockingSummary()}
Cho beat có biến cố thật, dùng `+JSON.stringify({narrativeEvent:{kind:'decision',before:'alone at the door',after:'helping the last person leave'}})+`. Giá trị kind: time, decision, transfer, evacuation, warning, outcome. Không đánh dấu chuyển góc hoặc biểu cảm là biến cố; phấn đấu không quá 25 giây giữa hai thay đổi thực sự. Đừng đổi chủ vật phẩm ngoài khung hình trừ khi có lý do rõ; với trao/nhận đặt params.owner là người giữ lúc bắt đầu, thêm visitorName và từ chạm thực sự có trong lời đọc. Nếu đồng hồ tăng trở lại thì ghi narrativeEvent.reason giải thích. Nếu lời kể mô tả số đã đạt từ đầu cảnh, đặt survival.displayAtStart=true; không chờ giữa câu mới đổi số. Có thể ghi continuity.props và continuity.expectedSpeaker khi có yêu cầu cụ thể. Nếu lời kể yêu cầu thấy một vai thực hiện động tác, điền continuity.onScreen:[{role:'visitor',name:'Tên vai phụ',action:'hold_object'}], kèm params.visitorName và dàn cảnh có đúng động tác. Ví dụ show_at_door/hold_object, point_at_mark/point_at_mark, count_people/count_people, assist_up/assist_up và vai neighbor/be_assisted. NPC nền không thay vai đã chỉ định.
Trả duy nhất một khối JSON hợp lệ, cả tập. Mẫu cấu trúc (ví dụ một câu; viết đủ ${count} chương, không dùng lại ví dụ):
`+JSON.stringify({meta:{episode_id:'unique_slug',title:'Long title',title_vi:'Tên tập',fps:30,short_layout:'adaptive',preflight:'v9.5',story:{protagonist:'Sam'},survival:{stats:{time:{start:30,max:30}}},shortCuts:[{from:1,to:6,title:'Title',hook:'Same moment as the opening image',payoff:'A real outcome'}]},chapters:[{id:'ch01',index:1,title:'Opening'}],beats:[{id:'b001',chapter:'ch01',scene:'world_coast_shop',text:'I woke up on a diner bench.',text_vi:'Tôi tỉnh dậy trên ghế dài trong quán ăn.',params:{blocking:'wake_bench',location:'diner',actorName:'Sam'}}]},null,2)+`
Cho 3 đoạn Short không trùng nhau nếu câu chuyện thực sự có đủ đoạn: mỗi đoạn 5–9 câu, có mở, biến cố và kết quả, dưới 60 giây. from/to là số thứ tự câu tính từ 1 và gồm cả hai đầu; nếu không đủ đoạn tốt thì để shortCuts trống, không chế thêm tình tiết chỉ để lấp ô.`;
}
