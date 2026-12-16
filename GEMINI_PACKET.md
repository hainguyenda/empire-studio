# EMPIRE STUDIO — GEMINI PACKET

> **Cách dùng (cho bạn):** tải file này, đính kèm vào chat Gemini, rồi nhắn một trong các câu:
> - *"Đọc packet. Làm PHẦN C: viết kịch bản tập mới, đề tài: … , 6 chương."* → Gemini trả JSON, dán vào app bằng **Dán JSON**.
> - *"Đọc packet. Làm PHẦN D: vẽ 10 cảnh mới theo chuẩn scene pack: …"* → Gemini trả file `.mjs`, gửi Claude để gắn vào app.
> - *"Đọc packet. Góp ý / gợi ý 10 đề tài tập mới cho kênh."*
>
> File này được Claude sinh lại từ code app sau mỗi lần sửa app (`node pipeline/make_packet.mjs`). Cập nhật: 2026-12-16.

---

## PHẦN A — The app today (what it can do)

**OutOfTime** — Mục giọng đọc có thể so sánh 10 giọng Kokoro trên cùng một câu và áp dụng cấu hình Michael 1,05× cho người kể, Kokoro riêng theo meta.voices cho từng vai. Nhịp kể tỉnh bơ và mỉa mai có khoảng ngắt thêm trước câu chốt khi dùng sound v2 và bật nhấn nhá. Các cảnh venice_* hỗ trợ tập 1204, sử dụng title, line, stamp và nhân vật theo phần C.

**Empire Studio** (https://empire-studio-opal.vercel.app/) is a browser app that turns a bilingual script into a finished animated YouTube video (MP4 1920x1080, 30 fps). Workflow in 4 panels:

1. **Script (Anh – Việt).** Each line ("beat") = one English narration sentence + Vietnamese translation + one animated scene + scene settings. Scripts come in as JSON (pasted from Claude/Gemini chat, opened from a file, or written by Gemini through the API). Chapters can be collapsed, deleted, replaced or added (the "Dán JSON" box lets the user choose which chapter a pasted JSON goes into). A checker flags wrong scene ids, same scene too many times in a row, quiet stretches > 25 s, too few office jokes, missing king in the first 5 s.
2. **Preview 16:9** with subtitles and word highlight.
3. **English voice** (automatic):
   - **Edge voices (free, default):** 14 Microsoft neural voices; default **Christopher (deep male narrator)**, also Andrew, Brian, Guy, Eric, Roger, Steffan, Ryan (UK), Thomas (UK), William (AU), Aria, Jenny, Emma, Sonia (UK). Speed 0.8–1.2x.
   - **"Nhấn nhá" delivery (on by default):** each line is read phrase by phrase, each phrase with its own pitch/speed: lively opening, rising questions, punchy exclamations, a short pause and a slower, lower **deadpan punchline**; long sentences turn at commas.
   - **`tone` per line** (optional field in the JSON, also picked on each line card): `excited`, `deadpan`, `sarcastic`, `dramatic`, `panic`, `whisper`, `proud`. Omit for neutral lines. Use it! It is the main way to make the narrator sound like a comedy history channel.
   - **Several voices in one video:** most lines are the narrator (voice picked in panel 3). A line with `"speaker"` is a character's own spoken line with its own voice: `you` (the king talking out loud, Andrew), `soldier` (Ryan, UK), `general` (Guy), `chancellor` (Roger, older), `envoy` (William, AU), `rebel` (Eric), `citizen` (Brian), `queen` (Sonia, UK), `woman` (Jenny). Voices per character can be changed in panel 3 ("Giọng từng nhân vật", saved in the episode as `meta.voices`). The subtitle shows the speaker's name in a blue tag.
   - Limits: Edge only changes pitch, speed, volume and pauses (no real acting). Alternatives in the app: **Kokoro** (offline voice in the browser) or **"File của bạn"** (upload one recorded/ElevenLabs narration of the whole script; the app finds each line by its silence gaps).
4. **Export MP4** (6/10/16 Mbps, subtitles optional) + ready YouTube title and description with chapter timestamps.

**Fight scenes — enemies go down ONE BY ONE:** in every fight (mongol_wall_assault, battle_clash, army_faceoff phase clash, retreat_stampede, feigned_retreat ambush) each enemy is its own figure: hit → recoils, X_X face, topples backwards and stays on the ground (riders are thrown off and their horse bolts, climbers fall off ladders shouting "AAA!", a "poof" of dust on landing), 80–150 ms apart. One wave of falls per `punch` / `shake` anchor of the line (so put those anchors on the words where they go down); `fallen_counter: true` adds a wooden "MONGOLS DOWN" board counting each fall (`fallen_label`, `fallen_per` = men per figure, `fallen_start`). Sounds for these lines: `sfx` "arrows" | "hit" | "fall".

**Visual style:** OverSimplified-like flat cartoon: thick ink outlines `#2a1a1f`, round white heads with meme faces, bright flat colors, comic stamps ("CLASH!", "REJECTED!"), maps and office UI parodies.

**Faction colors (fixed for every episode):** the player's side is **RED** everywhere — the king (red robe, gold sash, dark red cape, gold crown), generals, soldiers, ships, banners and the player's region on the map. Never draw the player's side in purple. Enemies use their own look. Battle scenes take `ally_look` ("roman" | "byzantine" | "viking") and `enemy_look` ("gaul" | "seljuk" | "mongol" | "crusader" | "bulgar"); a script sets them once in `meta.ally_look` / `meta.enemy_look`, per chapter in `chapters[].enemy_look`, or per line in params. Cast colors: `cast.<who>.outfit_pal` = {a, b, c} (main, second, accent color) overrides the outfit's colors (the king's outfit_pal must be red). 293 scenes in the scene picker + 0 hidden template scenes (full list in PHẦN E).

---

## PHẦN B — The channel & the video format (series bible)

**Concept:** *"You wake up as an emperor…"* — second-person ("you") comedy-history videos in English. The viewer is a burned-out **office worker** who is thrown back in time (isekai) to rule a broke empire. Every problem of the empire is explained **as office life**: tribute = a big client demanding a discount, coup = a new boss replacing you, alliance = cross-team project, treasury = cash flow, granary = runway, morale = employee satisfaction, senate = all-hands meeting, rebels = a rival department, spies = someone leaking company data.

**Target:** 10–15 minute videos = 5–7 chapters of ~2 minutes (26–32 lines, 280–340 words each). Audience: English-speaking YouTube viewers who like OverSimplified / history memes / office humor.

**Episode shape:**
1. *Cold open (office):* Friday night, a useless KPI report → white flash → year XXX AD on a cold throne. The king must appear within the first 5 seconds.
2. *The mess:* the dashboard (gold, food in days, army, morale) — every number said in words and compared to office life.
3. *The threats:* map with 3 hungry neighbours, an envoy's ultimatum, a scheming chancellor.
4. *Your office skills as strategy:* stalling, "90-day review", equity instead of cash, restructuring, KPIs for generals — real cause and effect with numbers changing.
5. *Set piece:* a battle, a heist, a trial, a festival…
6. *Cliffhanger at the end of every chapter*; the last chapter sets up the next episode.

**Voice of the writing:** funny, punchy, deadpan; short sentences; one line = 8–22 words; a twist, number change, map move or office joke at least every 20 seconds; numbers written in words ("one hundred and twenty") so the voice reads them right; punchline at the END of the line (the voice slows down and drops there); use `tone` on punchlines (`deadpan`/`sarcastic`) and on panic moments (`panic`); add **2–4 short in-character lines per chapter** with `speaker` (a panicking soldier, a smug envoy, the scheming chancellor, "you" muttering out loud), 3–12 words, right after the narration sets them up.

**YouTube Shorts (separate project):** a JSON with `"meta": {"format": "short", "episode_id": "short_...", "title": "...", "hook_text": "BIG QUESTION IN 3-8 WORDS?!", "end_text": "FULL STORY ON THE CHANNEL"}`, one chapter (`"music"` as usual), **5–9 lines, under 60 seconds**. Line 1 is the hook (the strangest fact first), the last line the punchline. Use the same scene ids; the app shows each 16:9 scene in a 9:16 frame (scene in the middle, blurred copy above/below), big subtitles, `hook_text` for the first 2.5 s and, for the last 2 s, a "watch the full video" card: `end_text` (big), `end_sub` (one line about the long video), `end_link_text` (default "TAP THE LINK BELOW") with an arrow to the Shorts related-video link. `params.caption` = a big yellow line on top for that beat (like a meme caption). Keep the first 140 px, last 420 px and right 150 px free (YouTube buttons). Layout: hook band on top (held all video), the WHOLE 16:9 scene in the middle (never cropped, blurred copy behind it), subtitles below in meaning groups of 3–5 words. `params.fullbleed: true` makes the scene fill the 9:16 frame (default for `king_meme_closeup`). `army_faceoff` is made for Shorts: two crowds with big counts ("1,200 VS 20,000"), change `left_label` from line to line ("YOU" → "YOU + OFFICE SKILLS") and it pops (a long label wraps onto 2 lines). Winter: `terrain: "snow"` + `weather: "snow"` (light snowfall) or `"blizzard"` (hard slanted blizzard, your side shivers; pair with `sfx: "wind"`). Napoleon looks: `left_look: "french"` (blue coat, shako), `right_look: "russian"` (dark-green coat, fur hat). Anchors with event punch / stamp / shake kick the zoom 8 % and their word gets its own big subtitle frame (with a little word before it, e.g. "in equity"), so put them on the punchline word. `sfx`, `tone`, `speaker` work as in long videos.

**Do not:** copy real channels' scripts or characters; use real living people; write on-screen text in Vietnamese (only `text_vi` is Vietnamese); use scene ids that are not in the list.

---

## PHẦN C — Prompt: write an episode script (paste-ready, this is exactly what the app sends)

Replace `<<ĐỀ TÀI>>` with the topic (Vietnamese is fine) and the chapter count if needed.

~~~~text
Bạn là biên kịch cho kênh YouTube hoạt hình "Empire POV" (tiếng Anh). Hãy viết kịch bản cho app Empire Studio theo đúng định dạng JSON bên dưới.

ĐỀ TÀI: <<ĐỀ TÀI>>
SỐ CHƯƠNG: 6 (mỗi chương ~2 phút, 26-32 câu, 280-340 từ lời đọc)

STYLE: second-person ("you") narration for an English YouTube channel. The viewer is an office worker thrown back in time to rule an empire; every problem of the empire is compared with office life (tribute = client demanding a discount, coup = being replaced by a new boss, alliance = cross-team project, treasury = cash flow, granary = runway, morale = employee satisfaction...). Funny, punchy, concrete numbers, real strategy with cause and effect. Short sentences. Each beat = one narration line of 8-22 words. A new twist, number change, map move or office joke at least every 20 seconds. Never more than 3 beats in a row with the same scene. VARIETY: use throne_hall for at most 4 beats per chapter (prefer the more specific scenes: royal_court_trial, performance_review, bank_lender_desk, pie_chart_budget, treasury_vault, burning_evidence…), and give EVERY throne_hall beat its own params (different light, left/right people matching who is in the room, king_face matching the mood, enter for someone arriving, a short bubble when someone talks), never two throne_hall beats with the same params. Use stats_dashboard only when a number changes. Every chapter ends on a cliffhanger. Most lines are narration ("you…"); 2-4 lines per chapter are short in-character quips spoken by a character (set "speaker"), e.g. a panicking soldier, a smug envoy, the chancellor, or "you" talking out loud: 3-12 words, funny, right after the narration sets them up. Do not write a chapter-title line ("Chapter two...") or a chapter_title_card beat: the first line of a chapter goes straight into the story and the app shows the chapter name in a corner strip. WINTER: params.weather "snow" turns these outdoor scenes white and snowy: cannon_battery_fire, battle_topdown, battle_clash, bridge_chokepoint, retreat_stampede, cavalry_charge, supply_depot_wagons, duel_champion (and siege_wall; army_faceoff takes terrain "snow" + weather "snow"|"blizzard"). FIGHTS: enemies go down one by one, one wave per punch/shake anchor, so put those anchors on the words where they fall; params.fallen_counter: true shows a running "<ENEMY> DOWN" count. SOUND (optional): a line may set params.sfx = a sound file name in assets/sfx (e.g. "warcry", "charge", "wind" = howling blizzard wind, "arrows" = arrow volley, "hit" = a punch, "fall" = a body hitting the ground; played under the line) and params.pre_black = seconds of black screen before it (e.g. 1.0 on the very first line); a chapter may set "music": "tense"|"march"|"comedy"|"sad"|"epic". Write numbers in words in the narration ("one hundred and twenty") so text-to-speech reads them right.

SCENES (use only these ids; params exactly as listed; every text param is SHORT CAPS unless said otherwise):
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
- chapter_title_card: big chapter title card between chapters: "CHAPTER 2" stamp over a burst, with the chapter name under it params {"label":"CHAPTER 2","title":"THE TREASURY HEIST","color":"#b91c1c"} (defaults; replace the texts for the episode).
- armory_deal_unlock: mercenary guards calculate 5% loot equity, grin with money eyes, snap the padlock and open the gleaming armory params {"deal_text":"5% VENICE LOOT","math_text":"+$$$ PROFIT!","stamp_text":"DEAL! ARMORY OPEN!"} (defaults; replace the texts for the episode).
- army_rally_cheer: crowds of Vikings and soldiers hop, pump axes and roar in hype waves under waving imperial banners params {"bubble1":"5% LOOT?!","bubble2":"DEAL!","bubble3":"WE FIGHT TILL DAWN!","stamp_text":"MORALE +100% · FIGHTING!"} (defaults; replace the texts for the episode).
- shipyard_hackathon: engineers pull a 3 AM unpaid hackathon in a night drydock assembling 12 fire barges with iced coffee and sparks params {"note_text":"UNPAID HACKATHON · 3 AM","count_label":"FIRE BARGES READY","stamp_text":"12 FIRE BARGES BUILT!"} (defaults; replace the texts for the episode).
- weapon_test_fire: general pulls a bronze siphon lever blasting Greek Fire across night waves that burns twice as bright when hit by seawater params {"bubble_text":"WATER MAKES IT BRIGHTER?!","stamp_text":"GREEK FIRE: ONLINE!"} (defaults; replace the texts for the episode).
- enemy_camp_panic: rival Venetian camp erupts into chaos over leaked flamethrower rumors as soldiers run in circles and dive into barrels; burning ships in the bay and embers raining down (params embers:true only when the fleet is already burning) params {"scroll_text":"RUMOR: FLOATING FLAMETHROWERS","bubble1":"BURNS ON WATER?!","bubble2":"I DIDN'T SIGN UP FOR THIS!","bubble3":"CANCEL THE CRUSADE!","stamp_text":"ENEMY MORALE: PANIC!","embers":false} (defaults; replace the texts for the episode).
- harbor_iron_chain: winch towers hoist a colossal iron chain dripping out of the twilight strait and lock a glowing harbor firewall shield params {"shield_label":"HARBOR FIREWALL","stamp_text":"HARBOR FIREWALL: LOCKED!"} (defaults; replace the texts for the episode).
- naval_chain_breach: armored Venetian war galleys ram under flaming arrows and snap the harbor iron chain apart with sparks and screen shake params {"break_text":"SNAP!","stamp_text":"CHAIN BREACHED! TRAP SPRUNG!"} (defaults; replace the texts for the episode).
- fire_barge_launch: emperor drops a blazing torch as sea-gates burst open and five Greek Fire barges surge out in wedge formation params {"order_text":"FIRE!","stamp_text":"CANCEL THE INVOICE!"} (defaults; replace the texts for the episode).
- treaty_signing_desk: treaty signing desk with parchment scroll, quill writing, red wax seal splat, and a magnifying glass revealing sneaky fine print params {"title":"PEACE & DEBT TREATY","clause1":"200K DEBT: CANCELLED","clause2":"CLEANUP FEE: 320 GOLD","fine_print":"PAGE 99: NO REFUNDS!","stamp_text":"SIGNED & SEALED!"} (defaults; replace the texts for the episode).
- post_battle_field: sunset post-battle field with rising smoke, planted victory banner, and cheering soldiers hauling captured gold chests params {"banner_text":"VICTORY","loot_text":"+320 GOLD LOOTED","stamp_text":"SPOILS SECURED!"} (defaults; replace the texts for the episode).
- war_room_sandtable: torchlit war room with a giant wooden tactical sandtable, miniature army blocks, chalk arrows, and a royal hand planning a flank. Optional column:['FOOD WAGONS','ARMY','YOU'] = one file of blocks along the arrow, first item in front, sliding forward (replaces label_a/label_b and the YOU block). In a Napoleonic episode the general is Murat. params {"plan_title":"OPERATION: BREAK MERGER","label_a":"NORTH 20K","label_b":"SOUTH 30K","stamp_text":"DIVIDE & CONQUER!"} (defaults; replace the texts for the episode).
- peace_partition_cake: three rulers at a banquet table slicing up a territory map cake to bribe one rival and break an enemy coalition params {"cake_label":"BORDER LANDS","slice_label":"FREE TRADE ZONE","bubble_text":"HEY! WHAT ABOUT US?!","stamp_text":"COALITION: BROKEN!"} (defaults; replace the texts for the episode).
- bridge_chokepoint: Narrow arched stone bridge over a canyon river where an ally shield wall holds back a jammed enemy column with BONK impacts and enemies knocked into the river; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, clash_word, stamp_text. With musket looks on both sides (french vs russian) there are no shields: volleys with muzzle flashes and smoke, BANG! by default. params {"ally_look":"roman","enemy_look":"gaul","ally_label":"","enemy_label":"","clash_word":"BONK!","stamp_text":"NONE SHALL PASS!"} (defaults; replace the texts for the episode).
- map_frontline_sweep: parchment war map with animated sweeping frontline borders, curved offensive arrows, battle bursts, and rolling date counter params {"date_start":"SPRING 1203","date_end":"AUTUMN 1203","front_label":"COUNTER-OFFENSIVE","stamp_text":"BORDERS SECURED!"} (defaults; replace the texts for the episode).
- royal_powerpoint: marble senate hall turned corporate boardroom as the emperor presents a glowing Q4 victory slide deck with a pointer stick params {"slide_title":"Q4 IMPERIAL EARNINGS","metric1":"DEBT: ZERO","metric2":"GOLD: +900%","metric3":"RIVALS: SPLIT","stamp_text":"SYNERGY ACHIEVED!"} (defaults; replace the texts for the episode).
- all_hands_balcony: grand sunset palace balcony where the emperor rallies a massive cheering crowd of citizens with banners and confetti params {"banner_text":"EMPIRE 2.0","speech_text":"NO TAX HIKE! FREE BREAD!","stamp_text":"99% APPROVAL RATING!"} (defaults; replace the texts for the episode).
- imperial_email_inbox: a parchment "SPQR-MAIL" inbox with 999+ unread urgent messages (war, payroll, invoices, audit, out-of-office) and a "MARK ALL AS READ" gag. Optional params: inbox_title (replaces SPQR-MAIL), subject (the top mail, highlighted), button_text (e.g. "REPLY ALL": the cursor clicks it and it flashes), stamp_text (stamp at the end) params {} (defaults; replace the texts for the episode).
- kingdom_calendar: a weekly imperial calendar grid overbooked with crises (civil war, plague sync, tax audit, Persia call, city fire, bread riot, coup review) params {} (defaults; replace the texts for the episode).
- royal_zoom_call: Cassius is ranting on mute, Ptolemy froze on Wi-Fi, and Clodius just raged off the call! params {} (defaults; replace the texts for the episode).
- empire_stock_ticker: $ROME crashes 48% on coup rumors—then rockets +180% the second you win the Tiber! params {} (defaults; replace the texts for the episode).
- cavalry_charge: Heavy cavalry thunders across the golden plain in a storm of lances and dust while an enemy scout flees; params: ally_look (roman|french|cossack), enemy_look (rebel|russian|cossack|french) for the fleeing scout, stamp_text. params {"ally_look":"roman","enemy_look":"rebel","stamp_text":""} (defaults; replace the texts for the episode).
- recruiting_interview: HR asks the barbarian candidate: "Where do you see yourself in five raids?" params {} (defaults; replace the texts for the episode).
- performance_review: Senator Cassius scores F- on loyalty and receives an official flaming PIP scroll! to_king:true reverses it: the official hands the bad report to the panicking king. params {"to_king":false} (defaults; replace the texts for the episode).
- hr_complaint_box: Citizens drop feedback into the golden HR box—plumbed straight into the palace furnace! params {} (defaults; replace the texts for the episode).
- salary_payday_queue: Four thousand legionaries line up for payday while the chest holds three copper coins. params {} (defaults; replace the texts for the episode).
- ambush_forest: Enemy vanguard marches into a dark pine forest where hidden ally archers with glowing eyes unleash a dense arrow rain from every tree; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, bubble_text, stamp_text. params {"ally_look":"roman","enemy_look":"gaul","ally_label":"","enemy_label":"","bubble_text":"Huh... why did the birds stop singing?","stamp_text":"IT'S A TRAP!!"} (defaults; replace the texts for the episode).
- night_raid_camp: Midnight raid! Enemy soldiers scramble out of burning tents in striped pajamas! params {} (defaults; replace the texts for the episode).
- duel_champion: Two champions clash 1v1 in the arena dust with live arcade health bars and combos! Napoleonic mode with left_who (cast key): that cast member (e.g. Murat) fights with a bucket against a Cossack leader (right_look "cossack"|"russian", long lance), health bars named left_name / right_name, the finisher finisher_text (e.g. "BUCKET BONK!") puts the bucket on the enemy's head and he spins and falls, stamp_text; weather "snow" = a snowy field. No Roman arena in this mode. params {} (defaults; replace the texts for the episode).
- war_elephants_chariots: Armored war elephants plow straight through the enemy ranks—tossing rebels sky-high! params {} (defaults; replace the texts for the episode).
- archer_rain_hill: Two thousand archers on the sunlit ridge fire a volley so dense it blots out the sun! params {} (defaults; replace the texts for the episode).
- retreat_stampede: Enemy battle line shatters as panicked enemy troops drop their shields and weapons, trample each other, and sprint away in dust while ally soldiers chase them; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, bubble_text, stamp_text. params {"ally_look":"roman","enemy_look":"gaul","ally_label":"","enemy_label":"","bubble_text":"RUN FOR THE HILLS!!","stamp_text":"TOTAL STAMPEDE!"} (defaults; replace the texts for the episode).
- silk_road_caravan: Silk Road caravans cross your desert tollgate while the tax clerk rings +15 GOLD! params {} (defaults; replace the texts for the episode).
- mint_coin_factory: Secret Roman stimulus: you dump cheap copper into the gold vat to mint triple coins! params {} (defaults; replace the texts for the episode).
- secret_eavesdrop: Hidden cleanly behind a marble pillar, your giant ear catches Cassius plotting a coup! params {} (defaults; replace the texts for the episode).
- blacksmith_forge: Glowing sparks fly as your imperial smithies mass-produce shields and swords! Optional item "horseshoe": the smith hammers spiked winter horseshoes that pile up, a patient horse waits, no shields/swords; with sign_text, counter_label, counter_to, stamp_text. params {} (defaults; replace the texts for the episode).
- farm_harvest: Opening your new irrigation canal turns cracked dust into endless golden wheat! params {} (defaults; replace the texts for the episode).
- gold_silver_mine: Deep underground, miners swing pickaxes filling railcars with gleaming gold ore! params {} (defaults; replace the texts for the episode).
- construction_wonder: Wooden cranes hoist stone blocks as a great structure jumps from 35% to 100%; params: structure (aqueduct = two-tier Roman aqueduct | fortress_walls = stone curtain wall with three towers, red flags at 100%). params {"structure":"aqueduct"} (defaults; replace the texts for the episode).
- tax_collector_door: Knock knock! Imperial tax audit—peasants frantically hide chickens, pigs, and gold! params {} (defaults; replace the texts for the episode).
- bank_lender_desk: Venetian bankers smile warmly and slide over an emergency loan at 38.5% APR! params {} (defaults; replace the texts for the episode).
- smuggler_cove: Under moonlight, smugglers paddle untaxed olive oil crates right past patrol spotlights! params {} (defaults; replace the texts for the episode).
- inflation_wheelbarrow: Hyperinflation strikes: one overflowing wheelbarrow of coins buys one loaf of bread! params {} (defaults; replace the texts for the episode).
- royal_banquet_poison: Green skull smoke curls from the goblet—your royal taster turns neon green and drops! params {} (defaults; replace the texts for the episode).
- royal_wedding_alliance: A romantic royal wedding officially branded as a strategic Merger & Acquisition! params {} (defaults; replace the texts for the episode).
- coronation_ceremony: Heavenly gold light shines down as the imperial crown lands squarely on your head! params {} (defaults; replace the texts for the episode).
- succession_heirs_fight: The old king sneezes once—and four rival heirs immediately play tug-of-war with the crown! params {} (defaults; replace the texts for the episode).
- assassination_bedroom: A ninja sneaks into the royal bedroom—and gets launched into orbit by a giant pillow! params {} (defaults; replace the texts for the episode).
- royal_court_trial: ORDER IN THE SENATE! Your gavel slams as Cassius forged tax ledgers fly everywhere! params {} (defaults; replace the texts for the episode).
- burning_evidence: Cassius frantically torches bribe ledgers right as Imperial Auditors kick down the door! params {} (defaults; replace the texts for the episode).
- regent_puppet_strings: A clueless puppet king waves from the throne while golden strings pull every single limb! params {} (defaults; replace the texts for the episode).
- abdication_packing_box: Retired Emperor walks down the palace steps carrying a cardboard box and one tiny cactus. params {} (defaults; replace the texts for the episode).
- map_trade_routes: Golden sea and land trade routes pulse across the map dropping +40 GOLD every second! params {} (defaults; replace the texts for the episode).
- map_wave_spread: You raise salt tax by 2%—and red rebellion shockwaves ripple across every province! params {} (defaults; replace the texts for the episode).
- map_city_popup: Rome unfolds off the flat parchment like a 3D pop-up book of marble wonders! params {} (defaults; replace the texts for the episode).
- border_checkpoint: Welcome to Rome! Border guards stamp passports and slap a 20% luggage tariff! params {} (defaults; replace the texts for the episode).
- spy_disguise_reveal: RIIIIP! Off comes the giant fake beard—it was Senator Cassius spying all along! params {} (defaults; replace the texts for the episode).
- courier_race: Split-screen horse courier race: will the Peace Order beat the Attack Order in time?! params {} (defaults; replace the texts for the episode).
- vassal_tribute_parade: Vassal kings parade into your throne hall hauling overflowing golden tribute chests! params {} (defaults; replace the texts for the episode).
- temple_oracle: Purple smoke swirls as the Oracle whispers: "Pay 50 gold for vague consulting advice!" params {} (defaults; replace the texts for the episode).
- grand_library: Scholars zoom across rolling ladders searching 10,000 scrolls for one legal tax loophole! params {} (defaults; replace the texts for the episode).
- inventor_workshop: Archimedes mixes two glowing potions to build a laser—KA-BOOM! Instant soot faces! params {} (defaults; replace the texts for the episode).
- colosseum_arena: Twenty thousand roaring fans watch your giant royal thumb decide the gladiator fate! params {} (defaults; replace the texts for the episode).
- printing_propaganda: Your woodblock press cranks out viral smear posters across every brick wall in Rome! params {} (defaults; replace the texts for the episode).
- royal_academy: Rows of sweating scholars scribble furiously before the giant imperial hourglass runs out! params {} (defaults; replace the texts for the episode).
- religious_schism: Two religious sects argue over hat colors—and lightning literally splits the marble floor! params {} (defaults; replace the texts for the episode).
- astronomer_comet: A blazing red comet streaks across the sky—instant -20 stability panic in the streets! params {} (defaults; replace the texts for the episode).
- bathhouse_gossip: Inside the steamy Roman bathhouse, senators in towels quietly trade insider $ROME tips! params {} (defaults; replace the texts for the episode).
- statue_unveil: The crimson velvet curtain drops, revealing a hilariously lopsided marble statue; params: who (king|you = crown, or a marble bicorne in a Napoleonic episode; general = feathered bicorne, anyone else = laurel band), held_item (none|bucket|sword) in the raised arm, beside (a cast key, e.g. "general" = Murat: that person stands at the statue's foot looking up and pointing at it instead of the sculptor), beside_face, bubble (said by the person beside, or by the sculptor), plaque_text (carved on the pedestal), stamp_text. In a Napoleonic episode who "general" = a proud white-marble Murat with a big carved plume on his bicorne, one arm straight up holding a laundry bucket. params {"who":"king","held_item":"none"} (defaults; replace the texts for the episode).
- angry_mob_gates: Furious citizens wave torches and rattle your palace gates while you sweat on the balcony! params {} (defaults; replace the texts for the episode).
- refugee_exodus: Wagons roll out past the highway exit sign: "Now Leaving Rome — Taxes 60%!" params {} (defaults; replace the texts for the episode).
- winter_freeze_camp: A brutal blizzard drops temperatures to -32°C—freezing your whole army into ice cubes! Optional params: enemy_look "russian" (the frozen ones are green Russians, no red soldiers), temp_text (e.g. "-35°C"), stamp_text. params {} (defaults; replace the texts for the episode).
- bread_line_ration: An endless line of starving citizens waits with empty bowls for one single bread crumb! params {} (defaults; replace the texts for the episode).
- tavern_brawl: Mugs and chairs fly across the tavern as a tipsy guard spills the whole invasion plan! params {} (defaults; replace the texts for the episode).
- bandit_highway: Masked highway bandits leap from cliff rocks straight onto your unguarded tax gold wagon! params {} (defaults; replace the texts for the episode).
- fire_city_bucket: Citizens pass water buckets frantically while the Emperor sips tea calmly: "This is fine." params {} (defaults; replace the texts for the episode).
- plague_quarantine: City gates are nailed shut with red X marks as the Plague Doctor patrols the silent street! params {} (defaults; replace the texts for the episode).
- slave_revolt_chains: Heavy iron chains snap apart dramatically in front of roaring rebellion flames—Spartacus rises! params {} (defaults; replace the texts for the episode).
- black_market_alley: Inside a dim alley, a shady dealer opens his coat selling salt and iron at 500% markup! params {} (defaults; replace the texts for the episode).
- ocean_storm_voyage: Your flagship pitches wildly through towering ocean storm waves and blinding lightning! params {} (defaults; replace the texts for the episode).
- new_land_flag_plant: You plant the SPQR flag claiming "uninhabited land"—locals stare: "Bro, we literally live here!" params {} (defaults; replace the texts for the episode).
- vs_comparison_card: Lightning splits the screen: ROME vs GAUL head-to-head stats in classic OverSimplified style! params {} (defaults; replace the texts for the episode).
- tier_list_ranking: S-Tier General Marcus lifts the golden trophy while Senator Cassius drops straight to F-Tier! Optional params: title, top_name + top_tier (promoted to the top row, lifts a trophy; top_who = cast key to draw), bottom_who + bottom_name + bottom_tier (dropped to the bottom row; long text like "NEEDS SUPERVISION" shrinks to fit). Names matching the cast are drawn in the episode look. params {} (defaults; replace the texts for the episode).
- desert_oasis_citadel: Golden domes shimmer beside a turquoise oasis as desert sultans welcome your envoy! params {} (defaults; replace the texts for the episode).
- oriental_palace_court: Beneath curved crimson eaves and glowing red lanterns sits the Dragon Throne of the East! params {} (defaults; replace the texts for the episode).
- steppe_nomad_yurts: White felt yurts dot the endless green steppe as nomad horse archers thunder past! params {} (defaults; replace the texts for the episode).
- viking_longship_raid: Dragon-headed longships burst from icy coastal fog as Viking raiders leap onto the shore! params {} (defaults; replace the texts for the episode).
- jungle_pyramid_temple: Deep inside misty jungle vines rises an ancient stepped stone temple guarded by colorful parrots! params {} (defaults; replace the texts for the episode).
- medieval_castle_moat: Heavy iron chains clank as the medieval drawbridge slams down across the moat to unleash knights! params {} (defaults; replace the texts for the episode).
- mountain_pass_snow: Hannibal leads armored war elephants straight over freezing Alpine snow peaks toward Rome! params {} (defaults; replace the texts for the episode).
- river_delta_canal: Golden grain barges glide effortlessly down your new delta canal ringing +80 FOOD nonstop! params {} (defaults; replace the texts for the episode).
- pie_chart_budget: 48% of Rome’s budget mysteriously vanishes into Cassius "Admin Fees"—EMBEZZLEMENT! params {} (defaults; replace the texts for the episode).
- wanted_poster_wall: WANTED 500 GOLD: Senator Cassius—CAPTURED! Wait... ESCAPED!! (Check the bottom!) params {} (defaults; replace the texts for the episode).
- map_timelapse_grow: Rome swells to 100% peak glory by 275 AD—then snaps straight back into civil war! params {} (defaults; replace the texts for the episode).
- flashback_ripple: Wavy sepia flashback to that one sneaky spreadsheet trick you learned back in 2026! params {} (defaults; replace the texts for the episode).
- record_scratch_freeze: *Record scratch* Yep, that’s me—probably wondering how I got surrounded by rebels. params {} (defaults; replace the texts for the episode).
- timeline_scroll: From 200 AD bankruptcy to 250 AD Golden Age in one crisp OverSimplified timeline! params {} (defaults; replace the texts for the episode).
- pros_cons_scale: Your pros look great—until a 100-ton ZERO CASH anvil slams straight onto the CONS side! params {} (defaults; replace the texts for the episode).
- domino_chain_effect: One tiny +5% tax domino triggers a chain reaction smashing the entire Rome HQ tower! Optional params: chain (3-5 labels; a row of dominoes on a snowy road, the first with a horse, the last a red army block, no tower), phase "setup" (standing, slow push-in, first one wobbles) | "chain" (they fall one by one, each label pops up with a shake, stamp_text when the last falls), title (strip at the top). params {} (defaults; replace the texts for the episode).
- iceberg_chart: Above water: Official Glory (10%). Below water: Pure Office Chaos & Bribes (90%)! Optional params: above_label, above_items (1-2 lines), below_label (the stamp), below_items (up to 4 lines, shown one after another). params {} (defaults; replace the texts for the episode).
- checklist_clipboard: Three green checkmarks—then a giant red FAIL on finally taking a peaceful weekend off! Optional params: title, items [{text, mark:"check"|"cross"}] (ticked one by one; cross = red X and the line struck through), stamp_text. params {} (defaults; replace the texts for the episode).
- greek_fire_naval_battle: sea battle at night: a Byzantine dromon sprays Greek Fire from a bronze siphon onto Venetian galleys; their sailors throw buckets of seawater and the fire flares up bigger with every splash params {"ally_label":"BYZANTIUM","enemy_label":"VENICE","bubble_text":"STOP THROWING WATER!","splash_text":"WHOOSH!","stamp_text":"FLEET ON FIRE!"} (defaults; replace the texts for the episode).
- chain_bottleneck_fire: top-down map of a narrow strait: an iron chain blocks the harbor mouth, the enemy fleet jams against it ship by ship, then the whole jam catches fire and smokes params {"chain_label":"IRON CHAIN","jam_text":"200 SHIPS STUCK","stamp_text":"TRAFFIC JAM ON FIRE!"} (defaults; replace the texts for the episode).
- pier_shield_wall: side view on a wooden harbor pier (empty clash_text/stamp_text = phase defaults BONK!/SHOVE!/CHARGE! and NOT ON OUR PIER!/PUSHED INTO THE BAY!/ENEMY ROUTED!) at night with burning ships behind: phase "hold" = the shield wall blocks a jammed enemy column (BONK), "push" = the wall advances and shoves the front ranks into the sea, "rout" = Viking axemen charge in and the enemy runs into a wall of fire and jumps into the bay params {"phase":"hold","ally_label":"3,000 SHAREHOLDERS","enemy_label":"20,000 CRUSADERS","clash_text":"","cry":"","stamp_text":""} (defaults; replace the texts for the episode).
- viking_bonus_payout: the ruler shovels gold from an overflowing chest into a line of Viking mercenaries one by one; each one jumps for joy with a +5% tag while a BONUS PAID bar fills to 100% params {"bonus_text":"+5%","bubble_text":"PAID ON TIME?!","bar_label":"BONUS PAID","stamp_text":"BONUS PAID IN FULL!"} (defaults; replace the texts for the episode).
- battle_clash: Two opposing battle lines collide in an open battlefield with a huge CLASH burst while the cartoon king reacts in a corner circle shifting from king_before to king_after; params: ally_look (roman|byzantine|viking|french), enemy_look (gaul|seljuk|mongol|crusader|bulgar|russian|cossack) — any look works on either side, e.g. ally_look russian + enemy_look french when the French walk into the trap, ally_label, enemy_label, clash_text, king_before, king_after. params {"ally_look":"roman","enemy_look":"gaul","ally_label":"","enemy_label":"","clash_text":"CLASH!","king_before":"YOU: HOLD!","king_after":"YOU: PERFECT!"} (defaults; replace the texts for the episode).
- noble_grain_seizure: Inside a noble mansion, red imperial soldiers carry hoarded wheat sacks out to the granary cart one by one while fat nobles scream, cling and faint; params bubble1, bubble2, stamp_text, counter_label, counter_from, counter_to, counter_unit, show_king. params {"bubble1":"NOT MY WHEAT!!","bubble2":"I HAVE RIGHTS!","stamp_text":"WHEAT SEIZED!","counter_label":"FOOD","counter_from":14,"counter_to":30,"counter_unit":" DAYS","show_king":true} (defaults; replace the texts for the episode).
- niemen_river_crossing: Dawn on the Niemen: a huge red army crosses a pontoon bridge into Russia while Napoleon watches on a white horse; a tear-off calendar shows the date. params calendar_text, calendar_day, stamp_text. params {"calendar_text":"JUNE 1812","calendar_day":"24","stamp_text":"600,000 MEN"} (defaults; replace the texts for the episode).
- grande_armee_march: The red Grand Army marches along a dirt road to the horizon with supply wagons; season "summer" marches east (sunflowers), "spring" marches home (blossoms). params season, banner_text, stamp_text. params {"season":"summer","banner_text":"THE GRAND ARMY","stamp_text":""} (defaults; replace the texts for the episode).
- scorched_earth_village: A Russian log village burns house by house, a barn collapses and a wooden bridge snaps, while green Russian soldiers with torches retreat into the distance. params stamp_text. params {"stamp_text":"NOTHING LEFT!"} (defaults; replace the texts for the episode).
- supply_depot_wagons: Wagons of bread, flour barrels and salted meat roll through the gate of a fenced supply depot while a food counter climbs. params sign_text, count_label, count_from, count_to, count_max, count_unit, stamp_text. params {"sign_text":"DEPOT #3","count_label":"FOOD SUPPLY","count_from":24,"count_to":45,"count_max":60,"count_unit":" DAYS","stamp_text":"SUPPLY CHAIN: ONLINE"} (defaults; replace the texts for the episode).
- lice_laundry_camp: Red soldiers scrub uniforms in wooden tubs, red coats dry on a line, straw beds burn and panicking cartoon lice run away. params sign_text, stamp_text. params {"sign_text":"LAUNDRY DAY","stamp_text":"LICE: EVICTED!"} (defaults; replace the texts for the episode).
- cannon_battery_fire: A row of red cannons fires in sequence with smoke and BOOM bursts, drummers pound, the screen shakes on every shot and Russians in the tree line flee; a fake meeting-invite card pops up. params banner_text, when_text, where_text, boom_text, stamp_text, sleds:true (each gun sits on a wooden sled and slides back on the ice when it fires). params {"banner_text":"FAKE MEETING INVITE","when_text":"WHEN: RIGHT NOW","where_text":"WHERE: BEHIND YOU","boom_text":"BOOM!","stamp_text":"BOOM! BOOM!"} (defaults; replace the texts for the episode).
- command_tent: Field command tent at night (canvas walls, wooden poles, a map table with candles, a red flag): the king stands at the map table with two cast members; use it instead of throne_hall while the army is on campaign. Same params as throne_hall: light (night|torch|sunset|morning), king_face, left / right (general|chancellor|soldier|guard|envoy|senator|none), left_face / right_face, left_mode / right_mode (idle|cheer|slash), enter (left|right walks in), door (left|right bursts in through the tent flap, SWOOSH!; door_text replaces it), gift "bucket_medal" + gift_to (left|right: the king walks over and pins a sparkling golden bucket medal on that person), mounted (left|right: that person is on a horse; with enter it gallops in, with door on the same side it bursts through the flap and rears up; a later line without mounted shows them standing), bubble, bubble_from (king|left|right). params {"light":"night","king_face":"sus"} (defaults; replace the texts for the episode).
- river_raft_summit: Napoleon and the Tsar meet on a wooden raft with a striped pavilion in the middle of a river and shake hands; red troops cheer on the left bank, green troops on the right. params banner_text, stamp_text. params {"banner_text":"PEACE SUMMIT","stamp_text":"DEAL!"} (defaults; replace the texts for the episode).
- encircled_marshal: A muddy clearing in a smoky pine forest: one cast member (who, default "general" = Murat) in the middle. phase "trapped": a ring of 12 enemy soldiers (enemy_look) points bayonets at him and closes in, he grins nervously, bubble; phase "breakout": he gallops through the ring on a horse, soldiers fly, mud splashes, one boot spins through the air, the screen shakes. params who, enemy_look, phase, bubble, stamp_text. params {"who":"general","enemy_look":"russian","phase":"trapped","bubble":"I MEANT TO DO THAT!","stamp_text":"SURROUNDED!"} (defaults; replace the texts for the episode).
- fortified_hill_battle: Side view: the enemy (enemy_look) dug in on a hill on the right (earth redoubt, trenches, a row of cannons), your army (ally_look) on the plain on the left. phase "dug_in": quiet, slow push-in, a counter climbs to counter_to; "barrage": both sides fire in turns, smoke, the screen shakes on every volley; "assault": red lines climb the slope while shells tear gaps in them, the counter counts the fallen. params phase, ally_look, enemy_look, banner_text (strip at the top), counter_label, counter_to, stamp_text. params {"phase":"dug_in","ally_look":"french","enemy_look":"russian","banner_text":"BORODINO · 1812","counter_label":"CANNONS","counter_to":400} (defaults; replace the texts for the episode).
- moscow_burning: An empty Moscow square (onion domes, the red Kremlin wall, nobody around), the emperor alone in the middle next to a wooden sign (sign_text). phase "empty" (quiet, wind blows papers), "burning" (fire jumps from roof to roof, black smoke), "both" = empty, then burning. params phase, sign_text, stamp_text. params {"phase":"both","sign_text":"MOSCOW: POP. 0","stamp_text":"CLIENT MOVED OUT."} (defaults; replace the texts for the episode).
- snowball_fight: A snowy field under a grey sky. phase "drill": two lines of red French soldiers lob snowballs at each other, an officer with a whistle and a roll-call board, the cast member (who, default "general" = Murat) frowns in the middle holding a snowball, stamp_text; phase "cooks_win": a line of cooks (white coats, tall hats, pots on heads) and a wheelbarrow of snow bury who, his plumed bicorne is knocked off into the snow, a scoreboard shows stamp_text, bubble. params phase, who, banner_text, bubble, stamp_text. params {"phase":"drill","who":"general"} (defaults; replace the texts for the episode).
- russia_1812_map: Hand-drawn parchment map, your side RED, Russia GREEN (does not use the episode map). view "campaign": West to East, Prussia/Poland left, the Niemen river, cities VILNIUS, VITEBSK, SMOLENSK, BORODINO, MOSCOW (onion domes), ST PETERSBURG, a "PARIS ←" arrow; route (city names: a thick red line drawing itself, burning villages along it), you_at (city: red flag + hopping bicorne), arrows [{from, to, side:"ally"|"enemy", label, dashed}] (city names), snow:true (cold map, falling snow). view "borodino": the battlefield from above: Russian green lines on a hill with arrow-shaped earth forts (right), French red lines and a firing gun row (left, front_label above it), a pine wood bottom left; a red column (flank_label) marches into the wood and swings round BEHIND the hill, the Russians turn round with "?!". Both: title, stamp_text. params {"view":"campaign"} (defaults; replace the texts for the episode).
- boiling_water_wall: Side view like siege_wall: snowy wall on the left, snow field and green Russian ladders on the right, snow falling. phase "rush": the cast member (who, default "general" = Murat) on the wall raises a bucket and shouts (bubble), 5-6 red soldiers in laundry aprons run up the inner stairs, each carrying a big steaming copper pot, a wooden sign (sign_text) on the wall; "pour": the apron squad along the edge tip their pots, boiling water and steam run down the ladders, the climbing Russians panic and let go, Murat directs with his bucket; "ice": the ladders froze into shiny pale-blue slides, the Russians slide down one by one and pile up at the foot of the wall, the squad high-fives on the wall, stamp_text. params phase, who, bubble, sign_text, stamp_text. params {"phase":"pour","who":"general"} (defaults; replace the texts for the episode).
- rabbit_stampede: A summer meadow by a forest (Tilsit 1807): a row of wooden cages, the emperor's red coach in the right corner. phase "release": red soldiers open the cages, hundreds of white/brown rabbits pour out and scatter, then all turn toward the emperor, eyes glowing, and charge him like cavalry (dust, speed arrows); the emperor stands with a hunting gun, smug, then panicking. phase "swarm": rabbits climb his legs, cling to his cape and sit on his bicorne while he runs to the coach, officers swat with their hats, the coach door slams and rabbits thud against it. params phase, banner_text, stamp_text. params {"phase":"release"} (defaults; replace the texts for the episode).
- army_faceoff: Two crowds face each other across a line ("100 vs 10" cartoon): your side on the left, the enemy on the right, many small round characters, the bigger army fills its half and the other is drawn in proportion (12-120 figures), so the gap is obvious. Above each side a big count (climbs from 0, thousands separators) and a label (a long label like "YOU + OFFICE SKILLS" wraps onto 2 lines). Middle: middle_text (e.g. "VS"). params left_label, left_count, left_look, right_label, right_count, right_look (byzantine | crusader | venetian | viking | french = blue coat with white crossbelts and shako | russian = dark-green coat and fur hat | cossack | gaul | mongol = steppe rider with bow, brown deel and fur-trimmed hat), terrain (field | river = a river with a stone bridge in the middle | harbor = docks with warships behind the right side | snow = white-grey snowfield, leaden sky, snowy pines, feet sunk in the snow), weather (snow = light snowfall | blizzard = hard slanted blizzard, white haze at the frame edges, the left side shivers and huddles; add sfx "wind" for the howling wind), middle_text, bubble_left, bubble_right, sfx, loser (left | right, for rout), phase: "standoff" (both sides bob, counts climb), "warcry" (the side with a bubble raises its weapons, the screen shakes), "charge" (the right side rushes to the middle, dust), "clash" (both meet in a cartoon dust cloud, weapons poking out; the losing side front fighters go down ONE BY ONE, one wave per punch/shake anchor, and stay down; fallen_counter: true = wooden "<ENEMY> DOWN" board, fallen_label, fallen_per, fall_count, falls: false = no falls), "rout" (the loser turns and runs off its edge). When the label changes from the previous line of the same scene (e.g. "YOU" -> "YOU + OFFICE SKILLS") it pops. params {"phase":"standoff","left_count":1200,"right_count":20000,"left_label":"YOU","right_label":"CRUSADERS","middle_text":"VS","terrain":"field"} (defaults; replace the texts for the episode).
- mongol_wall_assault: Main Mongol fight: a tall city wall on the left with your soldiers on top (red), Mongol cavalry rushing in from the right. ENEMIES GO DOWN ONE BY ONE (one wave per punch/shake anchor of the line; each sprite falls 80-150 ms after the last and stays down). phase: "charge" (a wave of riders gallops in, dust, the ground shakes) | "arrows" (the archers on the wall shoot, front riders are thrown off one by one and their ponies bolt) | "ladders" (ladders swing up against the wall, Mongols climb) | "push" (Olaf and the Vikings push the ladders over, climbers fall backwards one by one with "AAA!") | "fire" (Greek fire poured down the wall, the row of riders goes down in the smoke) | "melee" (close-up on the wall walk: Mongols climb over, Olaf knocks each one off the wall) | "corridor" (Mongols trapped between the two walls under an arrow rain, fall one by one; label = sign text, default "THE CORRIDOR"). params fallen_counter (true = wooden "MONGOLS DOWN" board counting each fall), fallen_label, fallen_start (number already down), fallen_per (men per figure, e.g. 100), count (figures that fall), label, bubble, bubble_from (wall|mongol), sfx ("arrows" | "hit" | "fall" | "warcry" | "charge"). params {"phase":"arrows"} (defaults; replace the texts for the episode).
- horde_horizon: The horizon fills with Mongol cavalry: rows of riders over the crest, rolling dust, horsetail standards, big front riders facing the city. phase: "arrive" (they come over the crest left to right, the front row gallops in) | "lineup" (all lined up, standards swaying) | "second_wave" (a second, denser and faster wave sweeps in behind, faces angry, the ground shakes). params label (sign at the top), bubble. params {"phase":"arrive"} (defaults; replace the texts for the episode).
- theodosian_walls: Cross-section of the Theodosian walls of Constantinople: city on the left, tall inner wall with towers, the corridor, lower outer wall, terrace and the water moat on the right, each labelled. phase: "calm" (soldiers on the walls, citizens below; citizens_buckets: true = they carry buckets) | "pitch" (soldiers tip barrels of Greek fire into the corridor, it burns) | "corridor" (the corridor flashes red, a big arrow and "TRAP" sign point at it, a few Mongols wander in). params citizens_buckets, trap_text, labels (false hides the name tags), bubble. params {"phase":"calm"} (defaults; replace the texts for the episode).
- feigned_retreat: Explains the Mongol fake retreat. phase: "chase" (Mongol riders flee with fake panic, your red cavalry chases them; label default "THEY'RE RUNNING!", "" hides it) | "turn" (the Mongols wheel their ponies around with smug faces, a "TRAP" sign pops, hidden archers rise on the hills) | "ambush" (arrow rain, YOUR riders are thrown off one by one, their horses bolt). params trap_text, count, fallen_counter (label default "OUR RIDERS DOWN"), fallen_label, bubble, bubble_from (mongol|ours). params {"phase":"chase"} (defaults; replace the texts for the episode).
- refugees_gate: The city gate stands open: a stream of refugees walks in from the right (bundles on their backs, kids, old people, an ox cart), chickens running around, guards waving them in, villages smoking far away. params counter (number: a wooden board counts up to it), counter_label (default "REFUGEES"), label, bubble. params {} (defaults; replace the texts for the episode).
- aqueduct_cut: The Valens aqueduct (two tiers of stone arches, water flowing on top to the city on the left). Mongol riders haul on ropes and two axemen hack a pier; at about 40 % of the line one span crashes down (CRASH!, dust), the water gushes out of the break and the city fountain dries up (a citizen with a bucket looks shocked). params stamp_text (default "NO MORE WATER", "" hides it), crash_text, label, bubble. params {} (defaults; replace the texts for the episode).
- basilica_cistern: The Basilica Cistern: a dark underground hall, hundreds of stone columns in rows mirrored in the still water, drips making ripples; the king on a wooden walkway holds up a torch and gazes in awe. params king_face (default "starstruck"), left (a cast member beside him, e.g. "chancellor"), left_face, label, bubble, bubble_from (king|left). params {} (defaults; replace the texts for the episode).
- subutai_hill: Subutai (Mongol general: long thin beard, tall pointed fur hat, dark-blue deel with gold trim, calm eyes) sits on his pony on a hill at sunset, a horsetail standard beside him, looking down at the city smoking below and writing in his notebook. params notes_text (the note: the open notebook appears big and the words are written in), face (calm|curious|smug|...), bubble (when he speaks), label. params {} (defaults; replace the texts for the episode).
- mongol_ger: Inside a round Mongol ger: red lattice walls, roof poles to the round crown with a beam of light, painted chests, a stove with its pipe through the roof, red patterned carpet, a low table with bowls of mare's milk. Laid out like throne_hall: center (host, default "subutai"), left (default "king"), right (default "mongol"); cast codes king|olaf|subutai|mongol|mongol_envoy|champion|notary|general|chancellor|soldier|envoy|citizen|none; center_face / left_face / right_face, left_mode / right_mode (idle|cheer|slash), enter (left|right), bubble, bubble_from (center|left|right), light (day|night). params {} (defaults; replace the texts for the episode).
- bokh_wrestling: Mongol wrestling on the steppe: a ring of cheering spectators, gers and standards behind; Olaf against the big Mongol champion (red and gold). phase: "grapple" (locked together, swaying, dust, GRRR!) | "throw" (Olaf lifts the champion overhead and throws him, WHAM!, poof, the crowd gasps then cheers) | "hug" (the two hug, hearts float up). params burst_text, label, bubble, bubble_from (olaf|champion). params {"phase":"grapple"} (defaults; replace the texts for the episode).
- golden_gate_table: A treaty table in front of the Golden Gate (white marble, golden doors), the Mongol army lined up behind on the right; a trembling notary behind the table with the treaty, quill and a sandwich on a plate. Like throne_hall: left (default "king"), right (default "subutai"), left_face / right_face, bubble, bubble_from (left|right|center). phase: "signing" (the king signs, sparkles) | "dagger" (a fake soldier draws a dagger and lunges at the king, Olaf flies in and tackles him, TACKLE!) | "standoff" (the whole army raises its bows, archers aim at the table, red tension, label default "50,000 BOWS"). params {"phase":"signing"} (defaults; replace the texts for the episode).
- venice_harbor: 1204 harbor. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_balcony: 1204 balcony. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_cell: 1204 cell. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_bakery: 1204 bakery. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_court: 1204 court. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_night: 1204 night. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_vault: 1204 vault. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_pier: 1204 pier. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_office: 1204 office. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_deed: 1204 deed. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_copies: 1204 copies. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_payroll: 1204 payroll. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_oven: 1204 oven. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_key: 1204 key. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- venice_council: 1204 council. left/right: king, envoy, general, chancellor, olaf, bjorn, anna, clerk, buyer, citizen, boss or empty. focus/walk: actor id. prop: paper, bread, key, coffee, coins, palace, silk, flour, payment. close: boolean, loaves: 0..3, sail: boolean, fleet: 0..4. copies: other/second for right document. Set return:true for white transition. params {"title":"VENICE","line":"APRIL 1204","stamp":"","left":"king","right":"","face":"curious","reaction":"deadInside","prop":""} (defaults; replace the texts for the episode).
- ot_east: Bạn phái một nghìn bốn trăm cựu binh về phía đông. Họ tìm thấy đúng một con dê đang run. params {}.
- ot_copy: Có kẻ làm giả báo cáo. Sáu nhân chứng. Tất cả đều tên Bjorn. params {}.
- ot_climb: Thang đập vào tường. Olaf liếc xem giờ. params {}.
- ot_breach: Cận vệ chặn được đợt đầu. Đợt thứ hai tràn qua ngay trên đầu họ. params {}.
- ot_bar: Olaf đóng sầm cổng. Một kẻ kịp lách qua ngay sau lưng bạn. params {}.
- ot_steam: Trong hơi nước, hai Bjorn nữa đang cài thẻ. params {}.
- ot_whisper: Một tên ghé sát lại. Nghe kỹ nhé. Hắn đang hướng dẫn nhân viên mới. params {}.
- ot_march: Lính gác cảng đi ngang qua bạn, thẳng về phía cung điện. params {}.
- ot_dispatch: Bạn phái một kỵ sĩ về phía đông gọi cựu binh trở về. params {}.
- ot_delay: Sớm nhất cũng phải bình minh họ mới về. Bến cảng chỉ còn vài phút. params {}.
- ot_bribe: Trong bóng tối, một người Venice trả tiền cho kẻ đã mở cổng thành. params {}.
- ot_choiceboat: Tàu của bạn có thể đi ngay. Hoặc quay lại cứu chiếc phà. params {}.
- ot_crossing: Tàu ngự chắn ngang khoảng trống. Tên dội xuống mặt boong. params {}.
- ot_cover: Một lính gác ngã xuống. Người khác thế chỗ trước khi cậu bé kịp ngẩng đầu. params {}.
- ot_adrift: Tàu ngự trôi ra trước, trống trơn. Cột buồm gãy đôi. params {}.
- ot_plank: Quân Thập tự đã tràn lên bến khi đứa trẻ cuối cùng còn đang qua cầu ván. params {}.
- ot_dryarch: Cầu dẫn nước đã cạn. Lửa chỉ còn cách tiệm bánh của Anna hai con phố. params {}.
- ot_span: Cây cầu rung lên. Vẫn còn một gia đình ở bên kia. params {}.
- ot_volley: Cung thủ của bạn đồng loạt bắn. Ba lính Thập tự rơi xuống sông. params {}.
- ot_carry: Người cuối cùng qua cầu đang cõng chính người lính vừa cứu mình. params {}.
- ot_clock: Olaf nghe tiếng chuông tan ca. Lần này anh ở lại. params {}.
- ot_charge: Quân Thập tự xông tới. Hàng đầu bên bạn chìm dưới cả một bức tường trắng. params {}.
- ot_break: Một chiếc khiên vỡ đôi. Rồi cả hàng quân oằn xuống. params {}.
- ot_bjornfall: Một kỵ sĩ vượt qua Bjorn. Người thứ hai hất anh ngã sóng soài. params {}.
- ot_returning: Tiếng vó ngựa sau lưng. Một nghìn bốn trăm cựu binh. Và một con dê rất quen. params {}.
- ot_relief: Cờ đỏ ào lên. Quân Thập tự tan vỡ từng hàng một. params {}.
- ot_ultimatum: Đề nghị cuối cùng. Đổi các cổng thành lấy một chỗ trên tàu ta. Chỉ mình ngươi. params {}.
- ot_contract: Bạn tìm trang chín mươi chín. Hợp đồng của Anna chỉ dài đúng một trang. params {}.
- ot_toss: Olaf vừa quẳng một lính Thập tự khỏi tường thành. params {} (defaults; replace the texts for the episode).
- ot_bell: Và tiếng chuông ấy báo anh hết ca. params {} (defaults; replace the texts for the episode).
- ot_leave: Rất vui được làm việc cùng sếp. Hẹn thứ Hai nhé. params {} (defaults; replace the texts for the episode).
- ot_rush: Olaf! Chúng vẫn đang tràn lên kìa! params {} (defaults; replace the texts for the episode).
- ot_reverse: Thế thì ngài nên duyệt đơn tăng ca của tôi chứ. params {} (defaults; replace the texts for the episode).
- ot_deny: Đúng là bạn đã từ chối. Công bằng mà nói, bạn tưởng anh ấy đùa. params {} (defaults; replace the texts for the episode).
- ot_wide: Tháng Tư năm 1204. Constantinople chỉ còn tính bằng giờ. params {} (defaults; replace the texts for the episode).
- ot_fall: Tháp thứ nhất thất thủ. Rồi đến tháp thứ hai. params {} (defaults; replace the texts for the episode).
- ot_trap: Bệ hạ! Con tàu cuối cùng sắp rời bến! params {} (defaults; replace the texts for the episode).
- ot_choice: Có chỗ cho bạn. Còn họ thì không. params {} (defaults; replace the texts for the episode).
- ot_crown: Bạn tháo vương miện. params {} (defaults; replace the texts for the episode).
- ot_deal: Olaf. Cái này mua được bao nhiêu giờ tăng ca? params {} (defaults; replace the texts for the episode).
- ot_grin: Chừng đó à? Tôi làm luôn Chủ nhật. params {} (defaults; replace the texts for the episode).
- ot_push: Lần đầu tiên hôm nay, quân địch bị đẩy lùi. params {} (defaults; replace the texts for the episode).
- ot_quiet: Rồi bạn nghe tiếng chuông thứ hai. params {} (defaults; replace the texts for the episode).
- ot_gate: Có người đang mở cổng! params {} (defaults; replace the texts for the episode).
- ot_inside: Từ bên trong. params {} (defaults; replace the texts for the episode).
- ot_runner: Bjorn đuổi theo kẻ trùm mũ. Hắn đánh rơi một vật. params {} (defaults; replace the texts for the episode).
- ot_token: Một thẻ đồng. Vết lõm nhỏ bên rìa trông rất quen. params {} (defaults; replace the texts for the episode).
- ot_bite: Của tôi đấy. Hôm qua tôi cắn thử xem có phải vàng không. params {} (defaults; replace the texts for the episode).
- ot_twin: Bjorn thò tay vào áo. Giờ trước mắt bạn có hai tấm thẻ giống hệt nhau. params {} (defaults; replace the texts for the episode).
- ot_line: Bên kia thành phố, sáu Bjorn nữa đang đến nhận ca đêm. params {} (defaults; replace the texts for the episode).
- ot_seal: Ai cũng cầm lệnh điều chuyển có chữ ký của cựu tể tướng. params {} (defaults; replace the texts for the episode).
- ot_ink: Ngài biết một người thất nghiệp viết được bao nhiêu thư không? params {} (defaults; replace the texts for the episode).
- ot_pigeon: Một con bồ câu lách qua song sắt, chân buộc thêm một tờ lệnh. params {} (defaults; replace the texts for the episode).
- ot_roof: Bạn lần theo nó qua những mái nhà đến nhà tắm công cộng. params {} (defaults; replace the texts for the episode).
- ot_laundry: Bên trong, một người lạ mặc quân phục của Bjorn rồi đi ngang mặt anh. params {} (defaults; replace the texts for the episode).
- ot_mirror: Trông tôi cao hơn hẳn trong trí nhớ đấy nhỉ? params {} (defaults; replace the texts for the episode).
- ot_ropes: Một hồi chuông báo hết ca. Hai hồi lệnh cho mọi lính gác về cung. params {} (defaults; replace the texts for the episode).
- ot_empty: Bờ cảng chẳng còn ai canh. Bù lại, bên cung điện điểm danh đủ cả. params {} (defaults; replace the texts for the episode).
- ot_tray: Sáu người ăn sáng ghi chung một tài khoản. Ai đó nợ tôi năm suất. params {} (defaults; replace the texts for the episode).
- ot_flour: Cô chỉ xuống sàn. Sáu hàng dấu chân trắng dẫn ra ngoài. params {} (defaults; replace the texts for the episode).
- ot_stairs: Dấu chân dẫn xuống cầu thang bên dưới những nhà kho cũ. params {} (defaults; replace the texts for the episode).
- ot_shadow: Mũ trùm tuột xuống. Đó là thư lại từng mang cà phê cho bạn. params {} (defaults; replace the texts for the episode).
- ot_cup: Ta đã giao thứ duy nhất giúp mình sống sót cho hắn đấy. params {} (defaults; replace the texts for the episode).
- ot_lookout: Bệ hạ, mọi cánh buồm ngoài chân trời đang quay về phía ta! params {} (defaults; replace the texts for the episode).
- ot_fleet: Venice mang theo đủ tàu để dựng thành phố thứ hai trên mặt nước. params {} (defaults; replace the texts for the episode).
- ot_captain: Cựu tể tướng của ngài hứa giao một bến cảng trống. Tôi thích đúng giờ lắm. params {} (defaults; replace the texts for the episode).
- ot_pierboy: Một phu cảng vẫn còn đây. Bjorn chưa nhận được lệnh rời đi. params {} (defaults; replace the texts for the episode).
- ot_card: Nói cho đúng thì họ gửi cho sáu tôi còn lại. params {} (defaults; replace the texts for the episode).
- ot_ferry: Anna bế một cậu bé lên trên đám đông để cha nó nhìn thấy. params {} (defaults; replace the texts for the episode).
- ot_dad: Lần đầu tiên trong ngày, vị tướng của bạn thôi ra lệnh. params {} (defaults; replace the texts for the episode).
- ot_boatorder: Ưu tiên chiếc phà. Những ai còn lại cứ khiếu nại thẳng với ta. params {} (defaults; replace the texts for the episode).
- ot_row: Cả kế toán cũng cầm mái chèo. Họ lập tức đếm thành tiếng. params {} (defaults; replace the texts for the episode).
- ot_wheel: Enrico nhìn tàu dẫn đầu quay ngang. Phía sau ông chẳng còn khoảng trống. params {} (defaults; replace the texts for the episode).
- ot_jam: Xin chúc mừng. Bến cảng tấp nập này giờ đã có phòng điều phối giao thông. params {} (defaults; replace the texts for the episode).
- ot_fog: Khói phủ kín bến. Rồi một giọng nhỏ cất lên từ bên trong. params {} (defaults; replace the texts for the episode).
- ot_shore: Chúng tôi đây! Ai giúp tôi đưa bọn trẻ lên bờ với! params {} (defaults; replace the texts for the episode).
- ot_hug: Theodoros đón lấy con trai. Cả hai đều không chịu buông tay. params {} (defaults; replace the texts for the episode).
- ot_plunge: Thưa quý vị, phòng khiếu nại ở ngay kia. Coi chừng hụt chân! params {} (defaults; replace the texts for the episode).
- ot_splash: Hóa ra phòng khiếu nại nằm dưới mặt nước chừng hai mét. params {} (defaults; replace the texts for the episode).
- ot_embers: Bạn vừa định ăn mừng thì tro rơi xuống tay áo. params {} (defaults; replace the texts for the episode).
- ot_inferno: Tro bay tới từ phía sau lưng bạn. Thành phố đang cháy. params {} (defaults; replace the texts for the episode).
- ot_dry: Xô cuối cùng đến nơi thì rỗng không. Một bé gái đưa bạn chiếc quai vừa rơi ra. params {} (defaults; replace the texts for the episode).
- ot_well: Tôi biết có nước ở đâu! Đi nào, ngài từng theo dấu bột đến tận nơi rồi đấy! params {} (defaults; replace the texts for the episode).
- ot_bucket: Sợi dây thả xuống bể ngầm. Một xô đầy nước đung đưa đi lên. params {} (defaults; replace the texts for the episode).
- ot_relay: Thợ bánh, thủy thủ và nghị sĩ đứng chung một hàng. Cuối cùng cũng có hợp tác liên phòng ban. params {} (defaults; replace the texts for the episode).
- ot_smother: Vị nghị sĩ đầu tiên chịu làm việc sau bao năm lập tức được cả đám đông vỗ tay. params {} (defaults; replace the texts for the episode).
- ot_pass: Đây. Một giấy thông hành cho tất cả. Ghi hết là người phụ thuộc của ta. params {} (defaults; replace the texts for the episode).
- ot_stream: Cổng mở toang. Người đầu tiên vào đang cõng bà của một người khác. params {} (defaults; replace the texts for the episode).
- ot_dogs: Người thứ hai là một con chó. Chúc mừng, về pháp lý bạn phải nuôi cả nó. params {} (defaults; replace the texts for the episode).
- ot_lane: Bên kia khu phố, lính Thập tự tràn qua lỗ thủng vào phố chợ. params {} (defaults; replace the texts for the episode).
- ot_cart: Bjorn lao xuống dốc trên xe bánh mì và nhận ra hơi muộn rằng xe không có phanh. params {} (defaults; replace the texts for the episode).
- ot_crash: Ai có hỏi thì cứ bảo tôi định đỗ xe đúng chỗ ấy nhé. params {} (defaults; replace the texts for the episode).
- ot_door: Bạn về đến cung. Chính lính của bạn đóng sầm cửa trước mặt bạn. params {} (defaults; replace the texts for the episode).
- ot_locks: Trong ngục, viên thư lại xoay chìa khóa. Niketas mỉm cười bước ra ngoài. params {} (defaults; replace the texts for the episode).
- ot_letter: Hoàng đế bỏ nhiệm sở. Tôi có lệnh sơ tán của ngài ngay đây. params {} (defaults; replace the texts for the episode).
- ot_throne: Niketas ngồi lên ngai của bạn. Chỉ có một trục trặc nhỏ trong buổi lễ. params {} (defaults; replace the texts for the episode).
- ot_cushion: Vương miện đã biến mất. Một nhà thầu phụ rất hạnh phúc đang đội nó. params {} (defaults; replace the texts for the episode).
- ot_poster: Đến tối, mặt bạn dán đầy tường, kèm khoản tiền thưởng cho ai bắt được bạn. params {} (defaults; replace the texts for the episode).
- ot_bag: Sếp này, ngài thấy sao nếu chính chúng ta đi lĩnh khoản thưởng ấy? params {} (defaults; replace the texts for the episode).
- ot_sack: Bạn chưa kịp trả lời thì Olaf đã nhét bạn vào bao. Đánh giá cuối kỳ sẽ ghi nhận việc này. params {} (defaults; replace the texts for the episode).
- ot_barrow: Bjorn đẩy bao qua trạm gác. Lần đầu tiên chẳng ai kiểm tra thẻ anh. params {} (defaults; replace the texts for the episode).
- ot_hood: Một cựu hoàng đã qua sử dụng. Tôi nộp đơn thanh toán chi phí ở đâu? params {} (defaults; replace the texts for the episode).
- ot_scale: Thủ quỹ cân cái bao. Có vẻ bạn còn rẻ hơn chiếc xe. params {} (defaults; replace the texts for the episode).
- ot_chest: Qua lỗ thủng trên bao, bạn thấy một hòm hàng đề tên Venice. params {} (defaults; replace the texts for the episode).
- ot_dogsave: Một sinh vật nhỏ xíu, hoàn toàn thất nghiệp, tha đi trang giấy cuối cùng còn nguyên. params {} (defaults; replace the texts for the episode).
- ot_paw: Người phụ thuộc mới nhất của bạn vừa giành khoản thưởng hiệu suất đầu tiên. params {} (defaults; replace the texts for the episode).
- ot_tear: Ghép hai mép giấy rách lại. Cả hai văn bản từng nằm trên cùng một tờ giấy. params {} (defaults; replace the texts for the episode).
- ot_receipt: Hắn giả đơn từ chức của ta ngay nửa dưới hóa đơn do chính hắn viết. params {} (defaults; replace the texts for the episode).
- ot_alarm: Viên thư lại giật dây báo động. Mọi cánh cửa hành lang bật mở tung. params {} (defaults; replace the texts for the episode).
- ot_hall: Lính cung điện ùa vào và thấy sáu Bjorn giống hệt nhau đã đứng sẵn. params {} (defaults; replace the texts for the episode).
- ot_count: Thật ra là bảy. Mọi người cứ quên đếm bản gốc. params {} (defaults; replace the texts for the episode).
- ot_brawl: Đám giả mạo chạy tán loạn. Một tên đâm vào Olaf. Hai tên nữa vấp cùng cái bao. params {} (defaults; replace the texts for the episode).
- ot_swing: Bạn lăn ra, trượt qua nền gạch và kéo viên thư lại ngã theo. params {} (defaults; replace the texts for the episode).
- ot_steps: Trên đầu bạn, Niketas đã cầm diễn văn đi được nửa đường ra ban công. params {} (defaults; replace the texts for the episode).
- ot_speech: Hỡi dân chúng, hoàng đế đã bỏ mặc mọi người để cứu bản thân và tài sản! params {} (defaults; replace the texts for the episode).
- ot_crowd: Lạ nhỉ. Cả chiều tôi chuyền xô cho ngài trong đám khói mà. params {} (defaults; replace the texts for the episode).
- ot_hands: Một tay giơ lên. Rồi thêm một tay. Rồi cả con phố tình nguyện ra làm chứng. params {} (defaults; replace the texts for the episode).
- ot_horizon: Rạng đông, bạn mới nhìn rõ toàn thành phố. Bạn vẫn chỉ kiểm soát một nửa. params {} (defaults; replace the texts for the episode).
- ot_dust: Hai hàng quân va vào nhau trong mây bụi. Đến cờ cũng biến mất. params {} (defaults; replace the texts for the episode).
- ot_save: Bjorn ngã xuống. Theodoros quay lại kéo anh dậy. params {} (defaults; replace the texts for the episode).
- ot_retreat: Tiếng tù và vọng khắp bãi đất. Cả hai bên dừng lại lấy hơi. params {} (defaults; replace the texts for the episode).
- ot_flag: Cờ trắng hiện ra trong khói. Enrico đang đứng bên dưới. params {} (defaults; replace the texts for the episode).
- ot_chair: Trước khi trả lời, có một người nữa cần được ngồi vào cuộc họp này. params {} (defaults; replace the texts for the episode).
- ot_bread: Lò nhà tôi vẫn nóng. Thủy thủ của ông bao lâu rồi chưa được ăn bánh mới? params {} (defaults; replace the texts for the episode).
- ot_plates: Enrico nhìn xuống bữa tối. Bữa tối đã bắt đầu có cá tính riêng. params {} (defaults; replace the texts for the episode).
- ot_rats: Cá tính ấy tha mất cái bánh quy cuối cùng trên đĩa rồi chạy biến. params {} (defaults; replace the texts for the episode).
- ot_offer: Cho chúng tôi một ngày đưa dân ra ngoài. Chúng tôi sẽ lo ăn cho cả hai bên. params {} (defaults; replace the texts for the episode).
- ot_tentvote: Enrico mang đề nghị tới các chỉ huy khác. Lần này bạn phải chờ đợi. params {} (defaults; replace the texts for the episode).
- ot_hourglass: Cát chảy hết. Một cậu bé mang từ doanh trại về đúng hai chữ. params {} (defaults; replace the texts for the episode).
- ot_accord: Đến bình minh. Sau đó tôi không thể hứa thêm một phút nào. params {} (defaults; replace the texts for the episode).
- ot_boats: Suốt đêm, từng chuyến thuyền nhỏ chật kín chở các gia đình qua mặt nước. params {} (defaults; replace the texts for the episode).
- ot_loaves: Trên bến, Anna chia ổ bánh cho hai người hôm qua vừa đánh nhau. params {} (defaults; replace the texts for the episode).
- ot_refund: Sếp lấy lại đi. Cái này cứ tuột xuống che mắt tôi mãi. params {} (defaults; replace the texts for the episode).
- ot_sunrise: Lịch sử ghi lại một thành phố thất thủ. Trong câu chuyện của bạn, thêm hàng nghìn người đã thoát. params {} (defaults; replace the texts for the episode).
- ot_decline: Xin lỗi, tôi bận rồi. Tôi biết chính xác một cuối tuần có giá bao nhiêu. params {} (defaults; replace the texts for the episode).
Battle scenes (war_camp, army_march, battle_clash, battle_topdown): at most 2-3 per chapter, never more than 2 in a row. characters may stay [] in every scene except stats_dashboard.
EVENTS (anchors): {"at":[word, n], "event": "punch"|"shake"|"flash"|"stamp"|"tick"|"reveal"|"pulse"|"arrow", "target"?: stat, "value"?: text}. word = a word exactly as written in text (case-insensitive, without punctuation), n = which occurrence (usually 1). 1-2 anchors per beat.

CÁCH TRẢ LỜI:
- Lần trả lời đầu tiên: MỘT khối ```json gồm cả tập: {"meta":{"episode_id":"snake_case","title":"English YouTube title","title_vi":"..","era_year":n,"empire_name":".."},
  "initial_stats":{"gold":n,"food":days,"army":n,"morale":0-100},
  "map":{"regions":{"home":{"label":"NAME (YOU)","color":"#hex"},"north":{"label":"..","color":"#hex"},"west":{..},"south":{..}}},
  "cast":{"king":{"role":"king","name":"You (the Emperor)","form":"standard","size":"standard","outfit":"..","outfit_alt":"officeShirt","hair":"..","hat":".."}, "<id>":{"role":"..","name":"..","office_analog":"..","form":"..","size":"thin|standard|fat","outfit":"..","hair":"..","hat":"..|null","gear":"..|null"}},
  "chapters":[{"id":"ch01","index":1,"title":"..","title_vi":".."}, ... đủ 6 chương],
  "beats":[ ...các câu của CHƯƠNG 1... ]}
- Mỗi câu (beat): {"chapter":"ch01","scene":"..","text":"English narration","text_vi":"bản dịch tiếng Việt tự nhiên","tone":"excited|deadpan|sarcastic|dramatic|panic|whisper|proud (cách đọc; bỏ trống nếu đọc bình thường; câu chốt hài nên dùng deadpan hoặc sarcastic)","speaker":"you|soldier|general|chancellor|envoy|rebel|citizen|queen|woman (CHỈ cho câu thoại do nhân vật tự nói, có giọng riêng; câu kể thì bỏ trống)","params":{..},"characters":[..],"anchors":[..],"office_metaphor":"..(tuỳ chọn)","stats_delta":{..}(tuỳ chọn)}
- Khi tôi nhắn "tiếp", viết chương kế tiếp thành MỘT khối ```json dạng {"chapter":"ch02","beats":[...]}. Giữ đúng nhân vật, bản đồ, chỉ số đang có.
- Chỉ dùng các key có trong danh sách dưới đây.

KEY HỢP LỆ
forms: standard, chad, bigboi, noodle, kid, dad, lady, elder, baby, toddler, teen, teengirl, brute, ghost
hair: sidePart, cowlick, spiky, curlyCrop, slickBack, buzz, pompadour, mohawk, baldTufts, combOver, afro, mullet, topknot, romanCurls, bowlCut, longWild, queue, dreads, gibson, lowBun, longStraight, ponytail, braids, fingerWave, beehive, perm, flowing, egyptBob, pigtails, pixie, geisha, doubleBun, babyWisp, toddlerCurls, centrePart1840, curtains90, emoFringe, wildWhite, grannyBun, elderGrey, tonsure, victoryRolls, ringlets, feathered, flattop, moptop, powderWig, manBun, twoBlock, afroPuffs, cornrows, bantuKnots, fade, plainsBraids, vikingBraids, sangtu, indianBraid, himeCut, mongolBraids, maoriTopknot, mexicanBraids, quiffFade, texturedCrop, slickUnder, messyBun, wolfCut, sleekBob, beachWaves, halfUp, sideShave, boxBraids, curlyLong, curtainLong, braidedPony, splitDye
hats: pirateBandana, tricorn, kepi, bucket, cowboy, fedora, bowler, stovepipe, slouch, nightcap, boater, witch, sunHat, farmStraw, conical, pith, baseball, capBack, beanie, police, sailor, graduation, nurse, chef, crown, jester, wizard, party, santa, fez, ushanka, nemes, mitre, headscarf, hood, kippah, deerstalker, propeller, bicorne, helmet, flatcap, beret, tophat, straw, turban, hijab, kufi, sombrero
gear (mũ giáp): knight, greatHelm, viking, roman, spartan, kabuto, soldier, pilot, moto, bike, hardhat, fire, astronaut, football, diver, ninja, luchador, balaclava
faces: troll, bruh, jawdrop, wail, hysterical, rage, evil, disgust, terrified, heartEyes, money, tired, sus, starstruck, awkward, ko, puppy, proud, confused, scream, deadInside, flirty, sick, cool, strain, delight, sideeye, soul
poses: stand, hold_watch, press_watch, point_up, point_out, hands_hips, flinch, finger_up, show_wrist, hand_mouth, clap, reach_up, hold_up, hold_out, push, write, knock, heave, crouch, crouch_low, kneel, kneel_work, sit, cheer, sit_chair, shrug, cool, dust, tiltL, tiltR, bend_down, lean_in
outfits: pharaoh, egyptWorker, greek, toga, legionary, gladiator, viking, caveman, persian, hanRobe, knight, crusader, peasant, monk, king, queen, jester, archer, blacksmith, plagueDoctor, samurai, kimono, ninja, hanbok, mongol, emperor, chutThai, sari, maharaja, qing, doublet, pirateCaptain, pirateSailor, musketeer, colonial, redcoat, aristocrat, conquistador, pilgrim, ottoman, cowboy, sheriff, victorianGent, victorianLady, unionSoldier, conductor, goldMiner, saloonGirl, newsboy, napoleonic, ww1, bomberPilot, flapper, gangster, sailor, greaser, waitress, factory, detective, nurse40s, hippie, disco, tracksuit, punk, grunge, hoodie, tshirt, hawaiian, puffer, suit, doctor, surgeon, chef, firefighter, police, builder, mechanic, farmer, astronaut, scientist, pilot, judge, priest, courier, barista, kilt, charro, poncho, lederhosen, dirndl, agbada, maasai, thobe, parka, aoDai, wizardRobe, superhero, footballer, clown, karate, teeRinger, teeBreton, teePocket, teeBand, teeBaseball, teeHeart, teeSunset, tankStripe, poloClassic, poloStripe, henley, teeBlock, teeVneck, cropTop, camisole, tunicTop, sportTee, muscleTee, peplumTop, mockNeck, oxford, flannel, denimShirt, workShirt, blouseBow, blouseRuffle, linenShirt, gingham, grandad, sweaterCable, sweaterStripe, sweaterArgyle, sweaterFair, cardigan, turtleneck, sweatshirt, hoodieZip, hoodieTeen, vestKnit, rugby, denimJacket, bikerJacket, bomber, varsity, blazer, trench, peacoat, raincoat, windbreaker, fleece, parkaCity, gilet, duffle, overcoat, corduroy, trackTop, shacket, capeCoat, suedeFringe, puffLong, sundress, polkaDress, shirtDress, wrapDress, maxiDress, littleBlack, pinafore, teaDress, pencilSkirt, pleatSkirt, tartanSkirt, denimSkirt, tutuSkirt, slipDress, aLine, smockDress, halterDress, knitDress, dungareeDress, skaterDress, pyjamas, bathrobe, nightgown, onesie, babyBib, kidDungarees, kidDino, schoolBoy, schoolGirl, scoutKid, birthdayKid, teenLayer, momJeans, dadCasual, grandpa, grandma, gardener, apronHome, loungewear, beachWear, streetwear, techwear, skater, hipHop, raver, goth, emo, kpop, eGirl, cottagecore, y2k, preppy, hypeVest, bikerVest, gamer, athleisure, festival, vaporwave, harajuku, normcore, threePiece, pinstripe, tuxedo, dinnerJacket, powerSuit, officeShirt, startup, receptionist, banker, lawyerF, eveningGown, cocktail, bride, groom, prom, nurse, dentist, vet, pharmacist, teacher, librarian, waiter, bartender, baker, butcher, fishmonger, hairdresser, florist, cashier, bellhop, flightAttendant, housekeeper, janitor, pizzaDelivery, taxiDriver, busDriver, postman, shopAssistant, zookeeper, lifeguard, electrician, plumber, carpenter, painter, welder, miner, lumberjack, fisherman, beekeeper, roadWorker, binCollector, landscaper, trucker, docker, oilRig, engineer, architect, photographer, parkRanger, rancher, paramedic, soldier, armyOfficer, navyOfficer, airForce, marine, swat, securityGuard, trafficWarden, coastGuard, mountainRescue, forensic, hazmat, bombSquad, fighterPilot, prisonGuard, prisoner, customs, raceMarshal, skiPatrol, leatherTee, cardiganTote, dashiki, kente, boubou, zuluBeads, herero, kanga, habesha, tuareg, ndebele, amazigh, kaftanMorocco, djellaba, ankara, madiba, abaya, bisht, tatreez, kurdish, turkishFolk, chapan, kazakh, afghan, bedouin, yemeni, chokha, taraz, kurta, sherwani, lehenga, salwar, bhangra, nehru, dhoti, kandyan, daura, gho, qipao, tangSuit, hanfu, yukata, hakama, miko, happi, barong, kebaya, batik, longyi, sampot, laoSinh, morHom, hmong, chuba, flamenco, matador, bunad, sami, dutch, evzone, hungarian, krakow, vyshyvanka, sarafan, cossack, irishDance, gondolier, beefeater, swissGuard, huipil, andean, gaucho, buckskin, hula, maori, puletasi, taovala, guayabera, baiana, quadrille, mountie, cowgirl, stola, celt, aztec, inca, hoplite, byzantine, nun, merchant, landsknecht, tudorKing, elizabethan, cavalier, rococo, regencyGent, clerk1840, miner1849, nightshirt1840, stockVest1840, seaman1848, regencyLady, prairie, suffragette, ww2Soldier, zootSuit, mod, smockFrock, exciseCoat1780, basketball, baseball, gridiron, iceHockey, tennis, golfer, cyclist, runner, boxer, luchador, judoka, fencer, jockey, racingDriver, skier, snowboarder, surfer, swimmer, gymnast, figureSkater, cheerleader, referee, aerobics, cricketer, muayThai, elfRanger, elfQueen, dwarf, orc, darkKnight, paladin, sorceress, necromancer, druid, bard, rogue, barbarian, fairy, angel, demon, vampire, werewolf, mermaid, dragonKnight, iceQueen, witch, alchemist, fireMage, genie, valkyrie, starOfficer, robot, android, cyberpunk, alien, spaceMarine, steampunk, mechPilot, wastelander, neonRunner, spaceMiner, madScientist, skeleton, pumpkin, ghost, mummy, zombie, devil, scarecrow, santa, xmasElf, snowman, xmasJumper, bunny, bearSuit, penguin, dinoSuit, bee, ladybug, unicorn, shark, cactus, ringmaster, magician, ballerina, mime, rockStar, popDiva, vegas, operaSinger, showgirl, samba, bellyDancer, breakdancer, countrySinger, drumMajor, acrobat, strongman, fortuneTeller, deejay

VÍ DỤ VÀI CÂU (chỉ để xem định dạng, đừng chép):
[{"scene":"office_isekai","text":"It's nine on a Friday night, and you're still fixing a KPI report nobody will ever read.","params":{"phase":"desk","kpi_text":"Q4 KPI: -18%"},"characters":[{"who":"king@alt","face":"tired"}],"anchors":[{"at":["KPI",1],"event":"punch"}],"text_vi":"Chín giờ tối thứ Sáu, bạn vẫn đang sửa một bản báo cáo KPI mà chẳng ai thèm đọc."},{"scene":"office_isekai","text":"You hit send. The screen flashes white, and the whole office folds in on itself.","params":{"phase":"flash","kpi_text":"Q4 KPI: -18%"},"characters":[{"who":"king@alt","face":"terrified","pose":"flinch"}],"anchors":[{"at":["flashes",1],"event":"flash"},{"at":["folds",1],"event":"shake"}],"text_vi":"Bạn bấm gửi. Màn hình lóe trắng, và cả văn phòng gập lại, nuốt chửng bạn."},{"scene":"throne_hall","text":"When you open your eyes, there's a three pound crown on your head and a cold throne under you.","params":{"light":"morning","zoom_to":"king"},"characters":[{"who":"king","slot":"throne","face":"confused","pose":"sit_chair"}],"anchors":[{"at":["crown",1],"event":"punch"}],"text_vi":"Mở mắt ra, trên đầu bạn là chiếc vương miện nặng gần một ký rưỡi, dưới mông là chiếc ngai lạnh ngắt."},{"scene":"king_meme_closeup","text":"Congratulations. It's the year eleven forty two, and you're the new emperor of a country that is going bankrupt.","params":{"bg":"panic","fx":"sweat","pop_text":"NEW CEO. NO BUDGET."},"characters":[{"who":"king","face":"terrified"}],"anchors":[{"at":["bankrupt",1],"event":"stamp"}],"text_vi":"Chúc mừng. Đây là năm 1142, và bạn là hoàng đế mới của một đất nước sắp phá sản."},{"scene":"council_office_split","text":"The last emperor ran away last night. No handover. No notes. Not even the password to the treasury.","params":{"left_title":"THE EMPIRE","right_title":"YOUR OLD OFFICE","left_label":"EMPEROR FLED","right_label":"BOSS QUIT. NO HANDOVER."},"characters":[{"who":"king","side":"left","face":"confused","pose":"shrug"},{"who":"king@alt","side":"right","face":"confused","pose":"shrug"}],"office_metaphor":"Emperor fled = boss quit with no handover","anchors":[{"at":["handover",1],"event":"punch"}],"text_vi":"Ông vua trước đã bỏ trốn đêm qua. Không bàn giao. Không ghi chú. Đến mật khẩu kho bạc cũng không để lại."},{"scene":"throne_hall","text":"Your chancellor bows low and hands you the royal books.","params":{"light":"morning"},"characters":[{"who":"king","slot":"throne","face":"sus","pose":"sit_chair"},{"who":"chancellor","slot":"left","view":"34","dir":1,"face":"standard","pose":"hold_out"}],"anchors":[{"at":["books",1],"event":"punch"}],"text_vi":"Tể tướng cúi rạp người, dâng lên sổ sách hoàng gia."},{"scene":"stats_dashboard","text":"The treasury holds one hundred and twenty gold bars.","params":{"focus":"gold","caption":"CASH FLOW: CRITICAL"},"characters":[{"who":"king","face":"terrified"}],"anchors":[{"at":["treasury",1],"event":"tick","target":"gold"}],"text_vi":"Ngân khố còn đúng 120 thỏi vàng."},{"scene":"stats_dashboard","text":"The granaries have twenty one days of food left.","params":{"focus":"food","caption":"RUNWAY: 21 DAYS"},"characters":[{"who":"king","face":"strain"}],"anchors":[{"at":["food",1],"event":"tick","target":"food"}],"text_vi":"Kho lương chỉ còn đủ ăn 21 ngày."},{"scene":"stats_dashboard","text":"On paper, you have eight hundred soldiers. In reality, half of them are holding sticks.","params":{"focus":"army","caption":"HEADCOUNT: MOSTLY FAKE"},"characters":[{"who":"king","face":"deadInside"}],"office_metaphor":"Paper army = fake headcount","anchors":[{"at":["paper",1],"event":"tick","target":"army"},{"at":["sticks",1],"event":"shake"}],"text_vi":"Trên giấy tờ, bạn có 800 lính. Thực tế, một nửa đang cầm gậy."},{"scene":"stats_dashboard","text":"And your people's trust in the crown? Thirty five out of a hundred.","params":{"focus":"morale","caption":"EMPLOYEE SATISFACTION: RED"},"characters":[{"who":"king","face":"awkward"}],"office_metaphor":"Public trust = employee satisfaction","anchors":[{"at":["trust",1],"event":"tick","target":"morale"}],"text_vi":"Còn lòng tin của dân vào triều đình? 35 trên 100."}]
~~~~

---

## PHẦN 0 — Cách làm việc (đọc trước) / How we work

**Quy trình 3 bên (tiết kiệm credit):**
1. **Gemini** vẽ cảnh mới theo PHẦN D, gửi code (file `.mjs` theo hợp đồng pack, hoặc file HTML có các cảnh). Ghi rõ **mã + id cảnh** ở đầu (vd `#154 desert_ambush`). Cảnh mới dùng **id mới, số từ #154 trở đi** (không trùng PHẦN E; #147–#153 là 7 cảnh Napoleon 1812). Muốn nâng cấp cảnh cũ thì giữ đúng id cũ.
2. **Người dùng** gửi file cho Claude (hội thoại mới cũng được) với câu: *"Cảnh mới #…, chỉ check bug rồi gộp, không cần chụp ảnh."*
3. **Claude** chỉ đọc phần code cảnh mới, sửa lỗi rõ ràng, đóng gói vào `engine/scenes/packs/`, chạy thử 1 lần, commit, gộp main (Vercel tự cập nhật app), cập nhật packet này trên Drive. Cảnh nào người dùng xem thấy xấu thì báo đúng cảnh đó để sửa riêng.

**Chữ trên cảnh:** người dùng tự sửa trong app bằng nút **✏️ Chữ** trên thẻ câu (lưu vào `params.texts`). Gemini cứ viết chữ tiếng Anh trong code như bình thường.

**Bảng phân giọng (multi-voice):** trong JSON mỗi câu có thể ghi `"speaker"`. Bỏ trống = người kể chuyện. Nhân vật chính nói thành tiếng thì dùng mã dưới đây; đa số câu vẫn là người kể.

| Vai | Mã `speaker` | Giọng Edge mặc định | Ví dụ Tập 1 |
|---|---|---|---|
| Người kể chuyện (Narrator) | *(bỏ trống)* | Christopher (nam trầm, chọn ở ô 3) | ~145 câu dẫn chuyện |
| Bạn / Hoàng đế nói thành tiếng | `you` | Andrew (nam Mỹ) | 6 câu, mỗi chương 1 câu |
| Tể tướng / quan văn (vd Niketas, CFO phản đồ) | `chancellor` | Roger (nam lớn tuổi) | 3 câu |
| Sứ giả (vd Venice Enrico) | `envoy` | William (nam Úc) | 3 câu |
| Lính / đội trưởng (vd Viking Olaf, lính gác) | `soldier` | Ryan (nam Anh) | 6 câu |
| Tướng quân (vd Theodoros) | `general` | Guy (nam Mỹ) | 5 câu |
| Phản loạn | `rebel` | Eric | |
| Dân thường | `citizen` | Brian | |
| Hoàng hậu | `queen` | Sonia (nữ Anh) | |
| Phụ nữ khác | `woman` | Jenny (nữ Mỹ) | |

Quy tắc: câu thoại nhân vật ngắn (1 câu), khoảng 1–2 câu thoại mỗi chương cho mỗi vai; `"tone"` tùy chọn: excited, deadpan, sarcastic, dramatic, panic, whisper, proud. Đổi giọng một vai cho cả tập: ô 3 trong app (lưu vào `meta.voices`).

**Workflow for Gemini (English):** draw only NEW scenes (new ids, #154+) or improved versions that keep an existing id; follow PHẦN D exactly; put a header listing `#number id — name_vi` for each scene; no need to send the whole HTML page if a `.mjs` pack works.

## PHẦN D — Prompt: draw NEW scenes for the app

You are drawing new animated scenes for Empire Studio. Follow the contract below exactly; the result is dropped into the app without changes. A **new scene** gets a new id that is not in PHẦN E, numbered **#154 and up** (#147–#153 are the Napoleon 1812 scenes). To **improve an existing scene**, keep its exact id: a pack scene with the same id replaces the old drawing everywhere (scripts that use it change automatically).

### Scene pack contract

Write each group of new scenes as **one self-contained file** `engine/scenes/packs/<pack_name>.mjs`. Claude then adds 2 lines to `engine/scenes/packs/index.mjs` and the scenes appear in the app (scene picker, AI prompt, checks). Nothing else needs changing.

```js
// engine/scenes/packs/my_pack.mjs
const INK = '#2a1a1f';                       // helpers live inside the file
export default {
  name: 'My pack',
  scenes: [
    {
      id: 'chapter_title_card',              // unique snake_case id, English
      name_vi: 'Thẻ tên chương',             // Vietnamese name shown in the scene picker
      dur: 3,                                // seconds of choreography (stretched to the beat length)
      doc: 'big chapter title card between chapters',   // one English line for the AI script writer
      params: { label: 'CHAPTER 2', title: 'THE TREASURY HEIST', color: '#b91c1c' },  // defaults
      render(ctx, t, p, info) {
        // ctx: CanvasRenderingContext2D, 1920x1080, already cleared
        // t:   seconds, 0..dur
        // p:   params = defaults above + the beat's params
        // info: { u (0..1 progress), frame, fps, meta, map: { regions: { home|north|west|south: { label, color } } }, cast, characters }
        ctx.fillStyle = '#b45309'; ctx.fillRect(0, 0, 1920, 1080);
        ctx.font = '900 150px "DejaVu Sans", Arial, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#fff'; ctx.fillText(p.label, 960, 450);
      },
    },
  ],
};
```

Rules (please follow exactly):
1. **Pure drawing**: `render` only draws on `ctx` from `t` and `p`. Same `t` → same picture (no `Math.random()` per frame; use a seeded hash). No `requestAnimationFrame`, timers, audio, DOM, `fetch`, images or external files. Creating an offscreen canvas for sprite caching is OK (do it lazily inside `render`, never at import time).
2. **No imports** from the app. Put helpers (easing, rounded rect, puppet drawing) inside the pack file.
3. **All on-screen text in English** and **every text that depends on the story comes from `p`** with an English default (names, numbers, captions). No Vietnamese on screen.
4. **Keep the bottom 130 px clear** (y > 950): the app draws the subtitle bar there.
5. Draw the full background each frame (the canvas is cleared to black before `render`).
6. Style: thick ink outlines `#2a1a1f`, round white heads, flat bright colors, comic stamps — same look as the existing round-head scenes.
   **Faction colours are fixed:** the player's side (king, generals, soldiers, flags, carts, ships) is always RED (flags red with a gold cross); enemies use their episode colour (Venice purple, Russia dark green), never red.
7. Every scene must look **different**: own background, layout and action. Do not reuse one template for many scenes with only a different title.
8. **Fights:** enemies never vanish in bulk. Each one is its own figure and falls on its own (recoil, X_X, topple, stays on the ground), 80–150 ms after the previous one, in waves timed on `info.events` (the line's anchors: `{event: "punch" | "shake" | ..., t}` in scene seconds).
9. Return: the `.mjs` file(s) + a short list `id — Vietnamese name — what it shows — params`.

---

## PHẦN E — Scene list

Offered in the scene picker and the AI prompt (321):

| id | Tên |
|---|---|
| `office_isekai` | Văn phòng (mở đầu) |
| `throne_hall` | Điện chầu |
| `empire_map` | Bản đồ |
| `stats_dashboard` | Bảng chỉ số |
| `king_meme_closeup` | Cận mặt vua |
| `council_office_split` | So sánh công sở |
| `army_march` | Hành quân |
| `battle_clash` | Giáp chiến |
| `battle_topdown` | Trận từ trên cao |
| `village_market` | Phố chợ |
| `war_camp` | Doanh trại đêm |
| `diplomacy_envoy` | Ngoại giao / tối hậu thư |
| `crisis_decree` | Chọn quyết sách A/B/C |
| `time_transition` | Chuyển cảnh thời gian |
| `map_dialogue` | Bản đồ đối thoại |
| `newspaper_spin` | Báo xoay vù |
| `siege_wall` | Công thành |
| `sea_fleet` | Thủy chiến |
| `senate_chaos` | Nghị viện hỗn loạn |
| `org_chart` | Sơ đồ phe phái |
| `gag_cutaway` | Cắt cảnh hài |
| `royal_group_chat` | Nhóm chat hoàng đế |
| `treasury_vault` | Hầm kho bạc |
| `spy_alley` | Hẻm mật mưu |
| `dungeon_exile` | Ngục tối / lưu đày |
| `tech_blueprint` | Bản vẽ cải cách |
| `disaster_crisis` | Thiên tai / dịch bệnh |
| `victory_triumph` | Diễu hành khải hoàn |
| `royal_zoom_call` | Họp Zoom 4 Đế Chế |
| `empire_stock_ticker` | Bảng Chứng Khoán $ROME |
| `cavalry_charge` | Kỵ Binh Xung Phong |
| `night_raid_camp` | Tập Kích Trại Đêm |
| `duel_champion` | Solo Tướng Đấu Tướng |
| `secret_eavesdrop` | Nghe Lén Sau Cột Đá |
| `winter_freeze_camp` | Bão Tuyết Đóng Băng |
| `vs_comparison_card` | Thẻ So Sánh VS |
| `tier_list_ranking` | Bảng Xếp Hạng Tier List |
| `pie_chart_budget` | Biểu Đồ Tròn Ngân Sách |
| `wanted_poster_wall` | Lệnh Truy Nã Dán Tường |
| `map_timelapse_grow` | Bản Đồ Phình To & Suy Tàn |
| `flashback_ripple` | Hồi Tưởng Gợn Sóng |
| `record_scratch_freeze` | Đứng Hình Record Scratch |
| `cartoon_dust_fight` | Quả Cầu Bụi Ẩu Đả |
| `trapdoor_drop` | Sập Hố Bí Mật Dưới Ngai |
| `angel_devil_shoulder` | Thiên Thần & Ác Quỷ Vai Vua |
| `countdown_bomb_fuse` | Ngòi Nổ Đếm Ngược |
| `breaking_news_scroll` | Bản Tin Breaking News |
| `ghost_ancestor_scold` | Hồn Ma Tiên Đế Mắng Vua |
| `year_end_report_card` | Phiếu Điểm Tổng Kết Năm |
| `to_be_continued_outro` | Kết Tập To Be Continued |
| `post_credit_bloopers` | Hậu Trường Bloopers (Take 47) |
| `subscribe_imperial_decree` | Chiếu Chỉ Subscribe Outro |
| `chapter_title_card` | Thẻ tên chương |
| `armory_deal_unlock` | Chốt Kèo Cổ Phần & Mở Kho Vũ Khí |
| `army_rally_cheer` | Đoàn Quân Hô Hào Sĩ Khí (Fighting!) |
| `shipyard_hackathon` | Xưởng Đóng Hỏa Thuyền Đêm (Hackathon) |
| `weapon_test_fire` | Thử Nghiệm Lửa Hy Lạp Trên Mặt Biển |
| `enemy_camp_panic` | Doanh Trại Địch Hỗn Loạn Vì Tin Đồn |
| `harbor_iron_chain` | Kéo Xích Sắt Khổng Lồ Chắn Cảng |
| `naval_chain_breach` | Hạm Đội Địch Húc Đứt Xích Chắn Cảng |
| `fire_barge_launch` | Phóng Hỏa Thuyền Xuất Kích (Bật Bẫy) |
| `treaty_signing_desk` | Ký Hòa Ước Sáp Đỏ & Điều Khoản Ẩn |
| `post_battle_field` | Chiến Trường Sau Trận & Thu Rương Vàng |
| `war_room_sandtable` | Bàn Sa Bàn Chiến Thuật |
| `peace_partition_cake` | Cắt Bánh Bản Đồ Chia Đất |
| `bridge_chokepoint` | Tử Thủ Cầu Đá (Nút Cổ Chai) |
| `map_frontline_sweep` | Bản Đồ Đẩy Lùi Chiến Tuyến |
| `royal_powerpoint` | Thuyết Trình Slide Báo Cáo Năm |
| `all_hands_balcony` | Phát Biểu Ban Công Toàn Đế Chế |
| `imperial_email_inbox` | Hòm Thư Chiếu Chỉ (Gmail) |
| `kingdom_calendar` | Lịch Tuần Hoàng Đế |
| `recruiting_interview` | Phỏng Vấn Tuyển Tướng |
| `performance_review` | Đánh Giá KPI Cuối Quý |
| `hr_complaint_box` | Hòm Góp Ý Dân Đen |
| `salary_payday_queue` | Xếp Hàng Lĩnh Lương |
| `ambush_forest` | Phục Kích Rừng Rậm |
| `war_elephants_chariots` | Voi Chiến & Chiến Xa |
| `archer_rain_hill` | Mưa Tên Rợp Trời |
| `retreat_stampede` | Vỡ Trận Tháo Chạy |
| `silk_road_caravan` | Đoàn Lạc Đà Tơ Lụa |
| `mint_coin_factory` | Xưởng Đúc Tiền Vàng |
| `blacksmith_forge` | Lò Rèn Vũ Khí Đế Chế |
| `farm_harvest` | Nông Trại & Kênh Thủy Lợi |
| `gold_silver_mine` | Hầm Mỏ Vàng Bạc |
| `construction_wonder` | Xây Kỳ Quan Cầu Dẫn Nước |
| `tax_collector_door` | Quan Thu Thuế Gõ Cửa |
| `bank_lender_desk` | Bàn Vay Nợ Lãi Cao |
| `smuggler_cove` | Vịnh Buôn Lậu Đêm |
| `inflation_wheelbarrow` | Xe Cút Kít Lạm Phát |
| `royal_banquet_poison` | Tiệc Rượu Độc Cung Đình |
| `royal_wedding_alliance` | Đám Cưới Liên Minh (M&A) |
| `coronation_ceremony` | Lễ Đăng Quang Hoàng Đế |
| `succession_heirs_fight` | Hoàng Tử Tranh Ngôi |
| `assassination_bedroom` | Ám Sát Nửa Đêm |
| `royal_court_trial` | Phiên Tòa Hoàng Gia |
| `burning_evidence` | Đốt Sổ Sách Phi Tang |
| `regent_puppet_strings` | Vua Bù Nhìn Dây Rối |
| `abdication_packing_box` | Thoái Vị Ôm Thùng Đồ |
| `map_trade_routes` | Bản Đồ Tuyến Thương Mại |
| `map_wave_spread` | Bản Đồ Sóng Phản Loạn |
| `map_city_popup` | Bản Đồ Thành Phố 2.5D |
| `border_checkpoint` | Trạm Thu Thuế Biên Giới |
| `spy_disguise_reveal` | Lột Râu Giả Lộ Nội Gián |
| `courier_race` | Đua Tốc Độ Đưa Thư |
| `vassal_tribute_parade` | Đoàn Chư Hầu Nộp Cống |
| `temple_oracle` | Điện Thờ Nhà Tiên Tri |
| `grand_library` | Thư Viện Cổ Đại |
| `inventor_workshop` | Xưởng Nhà Phát Minh |
| `colosseum_arena` | Đấu Trường Colosseum |
| `printing_propaganda` | Máy In Tuyên Truyền |
| `royal_academy` | Trường Thi Khoa Cử |
| `religious_schism` | Chia Rẽ Giáo Hội |
| `astronomer_comet` | Đài Thiên Văn Sao Chổi |
| `bathhouse_gossip` | Nhà Tắm Hơi Buôn Tin |
| `statue_unveil` | Khánh Thành Tượng Vua |
| `angry_mob_gates` | Đám Đông Đốt Đuốc |
| `refugee_exodus` | Đoàn Người Di Cư |
| `bread_line_ration` | Xếp Hàng Phát Bánh Mì |
| `tavern_brawl` | Ẩu Đả Quán Rượu |
| `bandit_highway` | Cướp Đường Cao Tốc |
| `fire_city_bucket` | Cháy Thành Chuyền Xô |
| `plague_quarantine` | Cách Ly Dịch Bệnh |
| `slave_revolt_chains` | Khởi Nghĩa Đứt Xiềng |
| `black_market_alley` | Chợ Đen Trong Ngõ Tối |
| `ocean_storm_voyage` | Thuyền Vượt Bão Biển |
| `new_land_flag_plant` | Cắm Cờ Vùng Đất Mới |
| `desert_oasis_citadel` | Thành Ốc Đảo Sa Mạc |
| `oriental_palace_court` | Điện Chầu Á Đông |
| `steppe_nomad_yurts` | Thảo Nguyên Lều Yurt |
| `viking_longship_raid` | Thuyền Rồng Viking |
| `jungle_pyramid_temple` | Kim Tự Tháp Rừng Rậm |
| `medieval_castle_moat` | Lâu Đài Cầu Treo |
| `mountain_pass_snow` | Vượt Đèo Tuyết Alps |
| `river_delta_canal` | Kênh Đào Châu Thổ |
| `timeline_scroll` | Thanh Thời Gian Ngang |
| `pros_cons_scale` | Cán Cân Lợi & Hại |
| `domino_chain_effect` | Hiệu Ứng Domino Sụp Đổ |
| `iceberg_chart` | Biểu Đồ Tảng Băng Trôi |
| `checklist_clipboard` | Bảng Checklist Mục Tiêu |
| `greek_fire_naval_battle` | Hải Chiến Lửa Hy Lạp |
| `chain_bottleneck_fire` | Bẫy Xích Thắt Cổ Chai Rực Lửa |
| `pier_shield_wall` | Tường Khiên Giữ Bến Cảng |
| `viking_bonus_payout` | Trả Thưởng Cho Lính Viking |
| `noble_grain_seizure` | Tịch Thu Lúa Nhà Quý Tộc |
| `niemen_river_crossing` | Vượt Sông Niemen |
| `grande_armee_march` | Đại Quân Hành Quân |
| `scorched_earth_village` | Làng Nga Tiêu Thổ |
| `supply_depot_wagons` | Kho Lương Và Đoàn Xe |
| `lice_laundry_camp` | Ngày Giặt Đồ Diệt Chấy |
| `cannon_battery_fire` | Dàn Đại Bác Khai Hỏa |
| `command_tent` | Lều Chỉ Huy Dã Chiến |
| `river_raft_summit` | Thượng Đỉnh Trên Bè |
| `encircled_marshal` | Thống Chế Bị Vây (#156) |
| `fortified_hill_battle` | Đồi Pháo Đài (#157) |
| `moscow_burning` | Moscow Bốc Cháy (#158) |
| `snowball_fight` | Đánh Trận Tuyết (#159) |
| `russia_1812_map` | Bản Đồ Nga 1812 (#160) |
| `boiling_water_wall` | Dội Nước Sôi Từ Tường (#161) |
| `rabbit_stampede` | Thỏ Xung Phong (#162) |
| `army_faceoff` | Hai Đạo Quân Đối Mặt |
| `mongol_wall_assault` | Mông Cổ Công Thành |
| `horde_horizon` | Đại Quân Mông Cổ Chân Trời |
| `theodosian_walls` | Ba Lớp Tường Theodosius |
| `feigned_retreat` | Giả Vờ Rút Lui |
| `refugees_gate` | Dân Tị Nạn Vào Thành |
| `aqueduct_cut` | Cắt Cầu Dẫn Nước |
| `basilica_cistern` | Bể Chứa Nước Ngầm |
| `subutai_hill` | Subutai Trên Đồi |
| `mongol_ger` | Trong Lều Mông Cổ |
| `bokh_wrestling` | Đấu Vật Bökh |
| `golden_gate_table` | Bàn Ký Kết Cổng Vàng |
| `venice_harbor` | Bến Sừng Vàng |
| `venice_balcony` | Ban công hoàng cung |
| `venice_cell` | Phòng giam Niketas |
| `venice_bakery` | Lò bánh của Anna |
| `venice_court` | Phiên xét xử |
| `venice_night` | Bến tàu ban đêm |
| `venice_vault` | Kho bạc hoàng gia |
| `venice_pier` | Bục đấu giá |
| `venice_office` | Trở lại bàn làm việc |
| `venice_deed` | Cận cảnh văn tự |
| `venice_copies` | Đối chiếu hai bản |
| `venice_payroll` | Bàn kiểm tiền |
| `venice_oven` | Bánh và biên lai |
| `venice_key` | Chìa khóa bàn giao |
| `venice_council` | Phòng hội đồng |
| `ot_east` | Bạn phái một nghìn bốn trăm cựu binh về phía đông. Họ tìm thấy đúng một con dê đang run. |
| `ot_copy` | Có kẻ làm giả báo cáo. Sáu nhân chứng. Tất cả đều tên Bjorn. |
| `ot_climb` | Thang đập vào tường. Olaf liếc xem giờ. |
| `ot_breach` | Cận vệ chặn được đợt đầu. Đợt thứ hai tràn qua ngay trên đầu họ. |
| `ot_bar` | Olaf đóng sầm cổng. Một kẻ kịp lách qua ngay sau lưng bạn. |
| `ot_steam` | Trong hơi nước, hai Bjorn nữa đang cài thẻ. |
| `ot_whisper` | Một tên ghé sát lại. Nghe kỹ nhé. Hắn đang hướng dẫn nhân viên mới. |
| `ot_march` | Lính gác cảng đi ngang qua bạn, thẳng về phía cung điện. |
| `ot_dispatch` | Bạn phái một kỵ sĩ về phía đông gọi cựu binh trở về. |
| `ot_delay` | Sớm nhất cũng phải bình minh họ mới về. Bến cảng chỉ còn vài phút. |
| `ot_bribe` | Trong bóng tối, một người Venice trả tiền cho kẻ đã mở cổng thành. |
| `ot_choiceboat` | Tàu của bạn có thể đi ngay. Hoặc quay lại cứu chiếc phà. |
| `ot_crossing` | Tàu ngự chắn ngang khoảng trống. Tên dội xuống mặt boong. |
| `ot_cover` | Một lính gác ngã xuống. Người khác thế chỗ trước khi cậu bé kịp ngẩng đầu. |
| `ot_adrift` | Tàu ngự trôi ra trước, trống trơn. Cột buồm gãy đôi. |
| `ot_plank` | Quân Thập tự đã tràn lên bến khi đứa trẻ cuối cùng còn đang qua cầu ván. |
| `ot_dryarch` | Cầu dẫn nước đã cạn. Lửa chỉ còn cách tiệm bánh của Anna hai con phố. |
| `ot_span` | Cây cầu rung lên. Vẫn còn một gia đình ở bên kia. |
| `ot_volley` | Cung thủ của bạn đồng loạt bắn. Ba lính Thập tự rơi xuống sông. |
| `ot_carry` | Người cuối cùng qua cầu đang cõng chính người lính vừa cứu mình. |
| `ot_clock` | Olaf nghe tiếng chuông tan ca. Lần này anh ở lại. |
| `ot_charge` | Quân Thập tự xông tới. Hàng đầu bên bạn chìm dưới cả một bức tường trắng. |
| `ot_break` | Một chiếc khiên vỡ đôi. Rồi cả hàng quân oằn xuống. |
| `ot_bjornfall` | Một kỵ sĩ vượt qua Bjorn. Người thứ hai hất anh ngã sóng soài. |
| `ot_returning` | Tiếng vó ngựa sau lưng. Một nghìn bốn trăm cựu binh. Và một con dê rất quen. |
| `ot_relief` | Cờ đỏ ào lên. Quân Thập tự tan vỡ từng hàng một. |
| `ot_ultimatum` | Đề nghị cuối cùng. Đổi các cổng thành lấy một chỗ trên tàu ta. Chỉ mình ngươi. |
| `ot_contract` | Bạn tìm trang chín mươi chín. Hợp đồng của Anna chỉ dài đúng một trang. |
| `ot_toss` | Olaf vừa quẳng một lính Thập tự khỏi tường thành |
| `ot_bell` | Và tiếng chuông ấy báo anh hết ca |
| `ot_leave` | Rất vui được làm việc cùng sếp |
| `ot_rush` | Olaf |
| `ot_reverse` | Thế thì ngài nên duyệt đơn tăng ca của tôi chứ |
| `ot_deny` | Đúng là bạn đã từ chối |
| `ot_wide` | Tháng Tư năm 1204 |
| `ot_fall` | Tháp thứ nhất thất thủ |
| `ot_trap` | Bệ hạ |
| `ot_choice` | Có chỗ cho bạn |
| `ot_crown` | Bạn tháo vương miện |
| `ot_deal` | Olaf |
| `ot_grin` | Chừng đó à |
| `ot_push` | Lần đầu tiên hôm nay, quân địch bị đẩy lùi |
| `ot_quiet` | Rồi bạn nghe tiếng chuông thứ hai |
| `ot_gate` | Có người đang mở cổng |
| `ot_inside` | Từ bên trong |
| `ot_runner` | Bjorn đuổi theo kẻ trùm mũ |
| `ot_token` | Một thẻ đồng |
| `ot_bite` | Của tôi đấy |
| `ot_twin` | Bjorn thò tay vào áo |
| `ot_line` | Bên kia thành phố, sáu Bjorn nữa đang đến nhận ca đêm |
| `ot_seal` | Ai cũng cầm lệnh điều chuyển có chữ ký của cựu tể tướng |
| `ot_ink` | Ngài biết một người thất nghiệp viết được bao nhiêu thư không |
| `ot_pigeon` | Một con bồ câu lách qua song sắt, chân buộc thêm một tờ lệnh |
| `ot_roof` | Bạn lần theo nó qua những mái nhà đến nhà tắm công cộng |
| `ot_laundry` | Bên trong, một người lạ mặc quân phục của Bjorn rồi đi ngang mặt anh |
| `ot_mirror` | Trông tôi cao hơn hẳn trong trí nhớ đấy nhỉ |
| `ot_ropes` | Một hồi chuông báo hết ca |
| `ot_empty` | Bờ cảng chẳng còn ai canh |
| `ot_tray` | Sáu người ăn sáng ghi chung một tài khoản |
| `ot_flour` | Cô chỉ xuống sàn |
| `ot_stairs` | Dấu chân dẫn xuống cầu thang bên dưới những nhà kho cũ |
| `ot_shadow` | Mũ trùm tuột xuống |
| `ot_cup` | Ta đã giao thứ duy nhất giúp mình sống sót cho hắn đấy |
| `ot_lookout` | Bệ hạ, mọi cánh buồm ngoài chân trời đang quay về phía ta |
| `ot_fleet` | Venice mang theo đủ tàu để dựng thành phố thứ hai trên mặt nước |
| `ot_captain` | Cựu tể tướng của ngài hứa giao một bến cảng trống |
| `ot_pierboy` | Một phu cảng vẫn còn đây |
| `ot_card` | Nói cho đúng thì họ gửi cho sáu tôi còn lại |
| `ot_ferry` | Anna bế một cậu bé lên trên đám đông để cha nó nhìn thấy |
| `ot_dad` | Lần đầu tiên trong ngày, vị tướng của bạn thôi ra lệnh |
| `ot_boatorder` | Ưu tiên chiếc phà |
| `ot_row` | Cả kế toán cũng cầm mái chèo |
| `ot_wheel` | Enrico nhìn tàu dẫn đầu quay ngang |
| `ot_jam` | Xin chúc mừng |
| `ot_fog` | Khói phủ kín bến |
| `ot_shore` | Chúng tôi đây |
| `ot_hug` | Theodoros đón lấy con trai |
| `ot_plunge` | Thưa quý vị, phòng khiếu nại ở ngay kia |
| `ot_splash` | Hóa ra phòng khiếu nại nằm dưới mặt nước chừng hai mét |
| `ot_embers` | Bạn vừa định ăn mừng thì tro rơi xuống tay áo |
| `ot_inferno` | Tro bay tới từ phía sau lưng bạn |
| `ot_dry` | Xô cuối cùng đến nơi thì rỗng không |
| `ot_well` | Tôi biết có nước ở đâu |
| `ot_bucket` | Sợi dây thả xuống bể ngầm |
| `ot_relay` | Thợ bánh, thủy thủ và nghị sĩ đứng chung một hàng |
| `ot_smother` | Vị nghị sĩ đầu tiên chịu làm việc sau bao năm lập tức được cả đám đông vỗ tay |
| `ot_pass` | Đây |
| `ot_stream` | Cổng mở toang |
| `ot_dogs` | Người thứ hai là một con chó |
| `ot_lane` | Bên kia khu phố, lính Thập tự tràn qua lỗ thủng vào phố chợ |
| `ot_cart` | Bjorn lao xuống dốc trên xe bánh mì và nhận ra hơi muộn rằng xe không có phanh |
| `ot_crash` | Ai có hỏi thì cứ bảo tôi định đỗ xe đúng chỗ ấy nhé |
| `ot_door` | Bạn về đến cung |
| `ot_locks` | Trong ngục, viên thư lại xoay chìa khóa |
| `ot_letter` | Hoàng đế bỏ nhiệm sở |
| `ot_throne` | Niketas ngồi lên ngai của bạn |
| `ot_cushion` | Vương miện đã biến mất |
| `ot_poster` | Đến tối, mặt bạn dán đầy tường, kèm khoản tiền thưởng cho ai bắt được bạn |
| `ot_bag` | Sếp này, ngài thấy sao nếu chính chúng ta đi lĩnh khoản thưởng ấy |
| `ot_sack` | Bạn chưa kịp trả lời thì Olaf đã nhét bạn vào bao |
| `ot_barrow` | Bjorn đẩy bao qua trạm gác |
| `ot_hood` | Một cựu hoàng đã qua sử dụng |
| `ot_scale` | Thủ quỹ cân cái bao |
| `ot_chest` | Qua lỗ thủng trên bao, bạn thấy một hòm hàng đề tên Venice |
| `ot_dogsave` | Một sinh vật nhỏ xíu, hoàn toàn thất nghiệp, tha đi trang giấy cuối cùng còn nguyên |
| `ot_paw` | Người phụ thuộc mới nhất của bạn vừa giành khoản thưởng hiệu suất đầu tiên |
| `ot_tear` | Ghép hai mép giấy rách lại |
| `ot_receipt` | Hắn giả đơn từ chức của ta ngay nửa dưới hóa đơn do chính hắn viết |
| `ot_alarm` | Viên thư lại giật dây báo động |
| `ot_hall` | Lính cung điện ùa vào và thấy sáu Bjorn giống hệt nhau đã đứng sẵn |
| `ot_count` | Thật ra là bảy |
| `ot_brawl` | Đám giả mạo chạy tán loạn |
| `ot_swing` | Bạn lăn ra, trượt qua nền gạch và kéo viên thư lại ngã theo |
| `ot_steps` | Trên đầu bạn, Niketas đã cầm diễn văn đi được nửa đường ra ban công |
| `ot_speech` | Hỡi dân chúng, hoàng đế đã bỏ mặc mọi người để cứu bản thân và tài sản |
| `ot_crowd` | Lạ nhỉ |
| `ot_hands` | Một tay giơ lên |
| `ot_horizon` | Rạng đông, bạn mới nhìn rõ toàn thành phố |
| `ot_dust` | Hai hàng quân va vào nhau trong mây bụi |
| `ot_save` | Bjorn ngã xuống |
| `ot_retreat` | Tiếng tù và vọng khắp bãi đất |
| `ot_flag` | Cờ trắng hiện ra trong khói |
| `ot_chair` | Trước khi trả lời, có một người nữa cần được ngồi vào cuộc họp này |
| `ot_bread` | Lò nhà tôi vẫn nóng |
| `ot_plates` | Enrico nhìn xuống bữa tối |
| `ot_rats` | Cá tính ấy tha mất cái bánh quy cuối cùng trên đĩa rồi chạy biến |
| `ot_offer` | Cho chúng tôi một ngày đưa dân ra ngoài |
| `ot_tentvote` | Enrico mang đề nghị tới các chỉ huy khác |
| `ot_hourglass` | Cát chảy hết |
| `ot_accord` | Đến bình minh |
| `ot_boats` | Suốt đêm, từng chuyến thuyền nhỏ chật kín chở các gia đình qua mặt nước |
| `ot_loaves` | Trên bến, Anna chia ổ bánh cho hai người hôm qua vừa đánh nhau |
| `ot_refund` | Sếp lấy lại đi |
| `ot_sunrise` | Lịch sử ghi lại một thành phố thất thủ |
| `ot_decline` | Xin lỗi, tôi bận rồi |

No hidden scenes left: every scene has its own drawing and is in the list above.

---

## PHẦN F — Nhật ký thay đổi app (changelog)

- **2026-12-16** — Overtime V4. Thêm 28 cảnh ở cổng thành, bến phà, cầu đá và trận cuối. Dùng params.king_bareheaded = true trong cảnh pack dùng nhân vật vua của EMPIRE_NP khi vua đã trao vương miện.
- **2026-12-16** — Tập 1 phần 2, Tăng ca ở Constantinople. Bổ sung 107 cảnh ot_ trong overtime.mjs cho tuyến truyện giả tưởng năm 1204. Dùng sáu chương Overtime-C1 đến C6 theo thứ tự trong dự án mới.

- **2026-12-15** — OutOfTime: so giọng Kokoro, cấu hình 1,05×, ngắt trước câu chốt và 15 cảnh cho tuyến Venice năm 1204.

- **2026-12-15** — Tập 1 Phần 2 "Byzantium 1204 vs Mông Cổ": 11 cảnh mới (mongol_pack, mongol_pack2): mongol_wall_assault (charge / arrows / ladders / push / fire / melee / corridor), horde_horizon (arrive / lineup / second_wave), theodosian_walls (calm + citizens_buckets / pitch / corridor "TRAP"), feigned_retreat (chase / turn / ambush), refugees_gate (counter), aqueduct_cut, basilica_cistern, subutai_hill (notes_text, bubble), mongol_ger (như throne_hall: center / left / right), bokh_wrestling (grapple / throw / hug), golden_gate_table (signing / dagger / standoff). Quy tắc đánh nhau mới (fall_fx): kẻ địch NGÃ TỪNG NGƯỜI (giật lùi, mặt X_X / mắt xoáy, ngã ngửa, bụi "poof", nằm lại; kỵ binh văng khỏi ngựa, ngựa chạy mất; người trèo thang rơi ngửa kêu "AAA!"), cách nhau 80–150 ms, mỗi anchor punch/shake một đợt; params.fallen_counter = bảng gỗ "MONGOLS DOWN" đếm từng người (fallen_label, fallen_per, fallen_start, count). Áp dụng luôn cho battle_clash, retreat_stampede, army_faceoff phase clash (falls: false để tắt; battle_clash loser "ally" để phe mình ngã). Look "mongol" (áo deel nâu viền xanh lam, mũ lông viền, cung ngắn, ống tên) cho army_faceoff / battle_clash / retreat_stampede / ambush / bridge; nhân vật Subutai (râu dài mỏng, mũ lông nhọn, deel xanh đậm viền vàng, mặt bình thản / tò mò, cầm sổ). Âm thanh mới (Freesound CC0): arrows, hit, fall. Mẫu thử samples/mongol_1204_test.json.
- **2026-12-13** — army_faceoff: terrain "snow" (đồng tuyết trắng xám, trời xám chì, thông phủ tuyết, chân lính lún tuyết); param weather "snow" (tuyết rơi nhẹ) | "blizzard" (bão tuyết xiên mạnh, mù trắng mép khung, gió cuốn tuyết, phe trái run rẩy co cụm mặt hoảng); left_look/right_look "french" (cảnh này: áo xanh dương, dây chéo trắng, cổ đỏ, mũ shako; các cảnh khác giữ áo đỏ phe mình) và "russian" (áo xanh lá đậm, mũ lông), thêm tên gọi khác france / grande_armee / napoleon / russia / tsar; nhãn dài (vd "YOU + OFFICE SKILLS", "RUSSIA + WINTER") xuống 2 dòng, không bị cắt trong khung 9:16. Âm thanh mới assets/sfx/wind.mp3 (gió bão rít, Freesound CC0) dùng sfx "wind". Mẫu thử samples/short_test_nap600.json.
- **2026-12-12** — Sửa lỗi Short lấy nhầm phụ đề của dự án khác (cache chia cụm phụ đề khóa theo mã câu + vị trí → giờ theo chính danh sách chữ của câu). Giọng đọc lưu theo dự án + nội dung câu + giọng điệu + giọng + tốc độ; Short cùng episode_id nhưng khác tiêu đề là 2 dự án riêng. Giọng nào không còn khớp câu thì không bao giờ dùng cho thời gian, phụ đề hay âm thanh. Dán JSON hoặc sửa chữ một câu thì app tự đọc lại những câu đã đổi.
- **2026-12-12** — Short: tầng giữa vẽ NGUYÊN cảnh 16:9 không crop (nền sau mờ tối 40%), params.fullbleed = true để cảnh phủ kín 9:16 (mặc định cho king_meme_closeup); giật zoom 8% ở anchor punch/stamp/shake; phụ đề không tách tính từ khỏi danh từ, số khỏi thứ nó đếm, đại từ khỏi động từ, không cắt trước giới từ; anchor cuối câu giữ danh từ đi kèm ("harbor fees.", "Office skills."); anchor tự thêm của app không tách khung. Cảnh mới army_faceoff: hai đám đông đối mặt, số người theo quân số (12–120, bên đông kín nửa khung), số quân đếm lên có dấu phẩy + nhãn, terrain field / river (cầu đá) / harbor (tàu chiến), middle_text, bubble_left/right, phase standoff / warcry / charge / clash / rout (loser), nhãn đổi giữa hai câu liền nhau thì nảy pop.
- **2026-12-12** — Short bố cục 3 tầng: trên = dải hook_text cố định cả video (nảy vào ở câu đầu), giữa = NGUYÊN cảnh 16:9 zoom 1.0–1.35 vào vùng chủ thể (focus box từng cảnh, không bao giờ cắt nửa nhân vật; nền sau là cảnh mờ tối 40%), dưới = phụ đề theo cụm nghĩa 3–5 chữ, không tách "in | equity", không tách số "twelve | hundred", chữ đang đọc to + vàng, chữ anchor punch/stamp/shake một khung riêng to 1,3 lần. king_meme_closeup tràn khung. Mỗi câu đẩy vào chậm 4%, giật zoom 8% ở anchor punch/stamp (về lại trong 150 ms), chuyển câu cắt thẳng không mờ. Thanh tiến độ mảnh ở mép dưới; thẻ kết 1,5 giây có mũi tên chỉ xuống link video liên quan. params.focus {x,y,w,h} để chỉnh tay.
- **2026-12-12** — Tab riêng "📱 Short (9:16)" cạnh "🎬 Video dài (16:9)" ở đầu trang: mỗi tab mở dự án gần nhất của nó (chưa có Short thì mở Short mẫu), ô "Dự án" chỉ liệt kê dự án cùng loại. Tab Short có ô dán JSON Short riêng (thiếu "format": "short" thì app tự thêm), nút copy lệnh nhờ Claude / Gemini viết Short theo chủ đề, báo số câu và độ dài ước tính. Kiểm tra kịch bản cho Short: dưới 60 giây, 5–9 câu (bỏ luật "vua trong 5 giây đầu" và "phép so sánh công sở").
- **2026-12-10** — Short theo mẫu Kai 3D Studio: vùng an toàn Shorts (trên 140px, dưới 420px, phải 150px), phụ đề 2 dòng chia đều không để chữ lẻ, params.caption = chữ vàng to cho từng câu, thẻ cuối "xem bản đầy đủ" (logo play đỏ, meta.end_text, meta.end_sub, meta.end_link_text) + mũi tên chỉ xuống link video liên quan ở góc dưới trái.
- **2026-12-10** — Chế độ YouTube Shorts: meta.format "short" → khung dọc 1080x1920 30 fps, cảnh 16:9 đặt giữa (cao ~60%, camera tự nhắm nhân vật chính / hành động; params.focus_x 0–1 chỉnh tay), nền trên/dưới là chính cảnh đó phóng to + mờ + tối 40%; meta.hook_text 2,5 giây đầu (chữ vàng viền đen nảy vào); phụ đề to ~70px tối đa 2 dòng ở 1/3 dưới, tô từng chữ, tránh 280px dưới và 180px phải; meta.end_text + mũi tên 2 giây cuối; nghỉ giữa câu 0,15 s, giọng kể x1,1, không chapter card; âm thanh v2, nhạc, sfx như video dài. Nút "Xuất Short (9:16)", cảnh báo khi quá 60 giây. Dán JSON có meta.format "short" thì mở thành dự án riêng (ô "Dự án" ở mục 1 để chuyển qua lại), không ghi đè tập đang mở. Dấu đóng tự nằm trong phần khung dọc nhìn thấy.
- **2026-12-10** — Có sẵn âm thanh miễn phí bản quyền (Freesound CC0, không cần ghi nguồn; xem assets/LICENSES.md): hiệu ứng `params.sfx` = "warcry" (đám đông hô xung phong) | "charge" (quân chạy trên tuyết + súng hoả mai); nhạc chương `chapters[].music` = "tense" | "march" | "epic" | "comedy" | "sad".
- **2026-12-10** — Âm thanh v2: giọng "general" không còn vang, khô và rõ như các nhân vật khác; "soldier" vẫn tiếng radio/xa. Ô 3 "Giọng từng nhân vật" có thêm ô hiệu ứng cho từng nhân vật (không / vang / radio), lưu vào meta.voice_fx (vd {"general":"echo","soldier":"radio"}); đổi hiệu ứng không cần đọc lại giọng.
- **2026-12-10** — Sửa chữ toàn app: bong bóng thoại tự xuống dòng (tối đa 3 dòng, bong bóng nở theo chữ, chữ nhỏ dần không dưới 60%), dấu đóng tự né mặt/mũ nhân vật chính và mép khung, chữ dài trên biển / cờ / băng rôn / thẻ tự thu nhỏ hoặc xuống dòng (cờ treo dọc xếp chữ dọc), không còn chữ bị ép dẹt. Thêm `node pipeline/text_check.mjs` (đo mọi chữ của từng câu, ghi docs/napoleon_text_check.md). Viết chữ dài thoải mái, app tự co cho vừa.
- **2026-12-10** — statue_unveil: tập Napoleon + who "general" = tượng Murat cẩm thạch trắng oai vệ (bicorne có chùm lông vũ lớn khắc đá, tay chống hông, một tay giơ thẳng cầm xô giặt đồ to thấy rõ quai và miệng xô). Thêm plaque_text (chữ khắc trên bệ). Có beside: người đó ngẩng lên, chỉ tay vào tượng; bubble và stamp_text lấy từ params.
- **2026-12-10** — Chương 6: cảnh mới #162 rabbit_stampede (bãi cỏ Tilsit 1807, lồng thỏ, xe ngựa đỏ; phase "release" thỏ ùa ra rồi quay lại xung phong vào Hoàng đế cầm súng săn, "swarm" thỏ bám đầy người + ngồi trên bicorne, Hoàng đế chạy vào xe, cửa đóng sầm; banner_text, stamp_text). statue_unveil thêm beside (cast đứng dưới chân tượng ngẩng nhìn), beside_face, bubble, stamp_text; tượng vua đội bicorne đá ở tập Napoleon. to_be_continued_outro thêm next_text, teaser_text, stamp_text; tập Napoleon = bản đồ giấy da vùng Bỉ, chấm đỏ, bicorne nhảy lên (không còn kỵ binh Ba Tư). time_transition year_to < year_from = tua ngược (đếm lùi, đồng hồ cát lật, sepia, ◀◀). Tập Napoleon: treaty_signing_desk chân dung bên phải là Sa hoàng khung xanh; crisis_decree lựa chọn mặc định "Poland" thay "Gaul"; bỏ "AD" sau năm.
- **2026-12-10** — boiling_water_wall vẽ lại theo bố cục siege_wall (tường trái, đồng tuyết + thang phải, tuyết rơi, người đủ khung): phase "rush" (Murat giơ xô hô, bubble; 6 lính tạp dề khiêng nồi đồng bốc hơi chạy lên cầu thang trong tường), "pour" (hàng lính nghiêng nồi, nước sôi + hơi chảy dọc thang, lính Nga tuột tay), "ice" (thang đóng băng, lính Nga trượt xuống chồng đống, đội giặt đồ đập tay ăn mừng, stamp_text). Thêm param bubble.
- **2026-12-10** — weather "snow" cho cannon_battery_fire, battle_topdown, battle_clash, bridge_chokepoint, retreat_stampede, cavalry_charge, supply_depot_wagons (đất trắng, trời xám lạnh, tuyết rơi; màu đồng phục giữ nguyên). cannon_battery_fire sleds:true (pháo trên xe trượt, giật lùi trượt trên băng). winter_freeze_camp thêm enemy_look "russian", temp_text, stamp_text. Cảnh mới #161 boiling_water_wall (pour / ice). duel_champion chế độ Napoleon khi có left_who (xô vs giáo Cossack, left_name/right_name, finisher_text, nền tuyết với weather snow). siege_wall phase "rider" (kỵ sĩ cờ trắng trong bão tuyết). command_tent gift "bucket_medal" + gift_to. bridge_chokepoint Pháp–Nga mặc định BANG!.
- **2026-12-10** — Dán JSON có "chapters": cùng tập thì cập nhật title, title_vi, music của từng chương theo id (kể cả khi dán vào một chương); khác meta.episode_id thì thay cả danh sách chương (và bỏ các câu của tập cũ).
- **2026-12-09** — Âm thanh v2 (bật cho tập Napoleon hoặc meta.sound "v2"; meta.sound "classic" để tắt; tập cũ không đổi): params.sfx = file assets/sfx/<tên>.mp3 phát từ đầu câu, 60 % rồi 30 % khi giọng nói, fade 0,5 s; params.pre_black = N giây màn đen (chỉ có sfx) rồi hình hiện kèm lóe trắng; tiếng nhỏ theo anchor thêm flash = "vút", tick = máy đếm tiền, nhỏ hơn giọng; Kokoro kể chuyện đổi tốc độ theo tone (excited 1.08, panic 1.12, dramatic 0.92, whisper 0.88, deadpan 0.95) và nghỉ 0,25 s sau ".", 0,35 s sau "?"; nghỉ sau câu: deadpan/sarcastic +0,45 s, excited/panic 0,1 s; whisper nhỏ 20 %, dramatic to 10 %; giọng lính = radio xa, tướng = vang; chapters[].music = assets/music/<tên>.mp3 (tense|march|comedy|sad|epic) chạy suốt chương ~15 %, ducking, crossfade 1,5 s. Thiếu file thì bỏ qua.
- **2026-12-09** — siege_wall thêm phase cho cold open: "warcry" (cận cảnh sĩ quan Nga trên ngựa giữa bão tuyết, bubble = tiếng hét cực lớn rung, lóe trắng + rung ở từ neo flash), "charge" (từ trên tường nhìn xuống, lính Nga ùa tới nhiều đợt, camera lùi, counter_label + counter_to), "ladders" (cận chân tường, thang lần lượt đập vào tường, hit_text, lính leo). defenders "few" + defenders_extra "bucket" = trên tường chỉ còn Murat cầm xô cười gượng, bubble cạnh Murat. Không có phase thì như cũ.
- **2026-12-09** — Cảnh mới #160 russia_1812_map (bản đồ giấy da vẽ tay, ta đỏ – Nga xanh lục, không dùng map của tập): view "campaign" (Niemen, Vilnius, Vitebsk, Smolensk, Borodino, Moscow, St Petersburg, PARIS ←; route, you_at, arrows ally/enemy, snow) và view "borodino" (nhìn từ trên: đồi và pháo đài đất của Nga, hàng pháo Pháp front_label, rừng thông, cột quân flank_label vòng ra sau lưng, "?!"). title, stamp_text.
- **2026-12-09** — snowball_fight: bỏ chữ mặc định "WINTER DRILL" / "DRILL!" (câu không ghi banner_text / stamp_text thì không hiện).
- **2026-12-09** — Cảnh mới #159 snowball_fight (drill: hai hàng lính Pháp ném tuyết, sĩ quan cầm bảng, who cau có; cooks_win: đầu bếp mũ cao/đội nồi + xe cút kít vùi who, mũ bicorne rơi vào tuyết, bảng điểm stamp_text). domino_chain_effect thêm chain / phase setup|chain / title / stamp_text (đường tuyết, quân đầu là ngựa, quân cuối là khối quân đỏ, không vẽ tháp Rome HQ). blacksmith_forge thêm item "horseshoe" + sign_text, counter_label, counter_to, stamp_text. construction_wonder: tập Napoleon vẽ công binh Pháp áo đỏ thay thợ áo xanh.
- **2026-12-09** — App nhận ra tập Napoleon cả khi meta/cast trong app còn của tập cũ: tên tập có "Napoleon" hoặc era_year 1789–1815 → vua đội bicorne, tướng là Murat, nền đỏ ở mọi cảnh. meta.era "classic" vẫn giữ kiểu cũ.
- **2026-12-09** — Tướng cũ (mũ sắt, kiếm thẳng) vẫn còn: tập không phải Napoleon tự dùng; trong tập Napoleon gọi bằng mã "knight" ở left/right (throne_hall, war_camp, command_tent); hoặc đặt meta.era "classic" để cả tập dùng kiểu cũ.
- **2026-12-09** — Dán JSON vào một chương có sẵn: nếu file có meta / cast / map / initial_stats thì app cập nhật luôn (trước đây bỏ qua, nên tập mất king_hat "bicorne": vua đội vương miện, Murat thành hiệp sĩ mũ sắt). App cũng nhận ra tập Napoleon khi cast.king đội bicorne.
- **2026-12-09** — battle_clash: khung vua ở góc luôn nền đỏ (trước đây đổi sang tím khi hiện king_after), mọi tập. Thêm chữ cứng + ví dụ items của checklist_clipboard vào docs/napoleon_scene_audit.md.
- **2026-12-09** — Cảnh mới #156 encircled_marshal (bị vây trong rừng / phi ngựa phá vây, ủng bay), #157 fortified_hill_battle (đồi pháo đài: dug_in / barrage / assault, đồng hồ đếm), #158 moscow_burning (Moscow trống rồi cháy, biển gỗ sign_text). throne_hall / war_camp / command_tent nhận mọi khóa cast (vd "davout": áo đỏ trơn, bicorne không lông, kính tròn nếu accessory "glasses"). tier_list_ranking thêm top_who / bottom_who. checklist_clipboard thêm title, items [{text, mark check|cross}], stamp_text. battle_topdown thêm terrain "field", title, flank, ally_look/enemy_look (tập Napoleon luôn là đồng cỏ đỏ–xanh, khung vua bicorne). bridge_chokepoint: Pháp–Nga thì bắn súng lưỡi lê, không khiên, BANG!. iceberg_chart thêm above_label, above_items, below_label, below_items. Tập Napoleon: record_scratch_freeze vẽ lính Nga thay lính sừng tím, coronation_ceremony nền đỏ. Thêm docs/napoleon_scene_audit.md.
- **2026-12-08** — tier_list_ranking thêm params title, top_name + top_tier (bay lên hàng đầu, cầm cúp), bottom_name + bottom_tier (rớt xuống hàng cuối; chữ dài tự thu nhỏ). Tên trùng cast thì vẽ theo kiểu của tập. Không truyền params thì như cũ.
- **2026-12-08** — war_camp left+right "none" = trại trống giả: hàng chục đống lửa nhỏ khắp nền xa, lều trống, vua nhón chân đi ra khỏi khung hình; sign_text = biển gỗ cắm cạnh đống lửa (vd "OUT OF OFFICE"), không có thì không vẽ biển.
- **2026-12-08** — imperial_email_inbox: nút button_text được bấm đúng lúc đọc từ neo (vd "reply"); tập Napoleon thì các thư khác và thanh bên đổi sang chữ 1812. siege_wall thêm defenders:"few" (trên tường chỉ còn 2 lính, khi địch đã chạy đi nơi khác).
- **2026-12-08** — imperial_email_inbox thêm params inbox_title, subject (+from), button_text (con trỏ bấm, nút lóe), stamp_text. siege_wall thêm attacker:"ally" (phe mình áo đỏ leo thang + bắn đại bác, địch giữ tường). war_camp left+right "none" = vua một mình bên đống lửa, nhiều đống lửa nhỏ phía xa. Không truyền params thì như cũ.
- **2026-12-08** — war_room_sandtable: tướng cạnh sa bàn vẽ theo thời đại của tập (tập Napoleon = Murat); thêm param column (mảng nhãn, xếp một hàng dọc mũi tên, phần tử đầu đi trước, cả hàng trượt tới; FOOD/WAGON xanh lá, YOU đỏ, còn lại cam). Không có column thì cảnh như cũ.
- **2026-12-08** — command_tent thêm param mounted:"left"|"right" (người đó cưỡi ngựa; với enter thì phi ngựa vào, với door cùng phía thì phi qua vạt lều, ngựa chồm lên, rung màn hình, door_text bật như chữ BAM). Câu sau không có mounted thì người đó đứng bình thường.
- **2026-12-08** — Chuyển chương: meta.chapter_card "corner" (mặc định) = câu đầu chương mới vào ngay, giọng không ngắt, dải "CHAPTER N · tên chương" trượt vào góc trên trái 0,3 s, giữ 2 s, trượt ra, kèm tiếng vút; "full" = thẻ chương toàn màn hình kiểu cũ. Tập đã có câu chapter_title_card mà không đặt chapter_card thì giữ kiểu cũ. Kịch bản mới không viết câu "Chapter two..." nữa.
- **2026-12-08** — office_isekai: phase "desk" không bao giờ tự bật tia sáng; ở tập Napoleon, câu phase "flash" chỉ lóe đúng lúc đọc từ neo "flash" (vd "flashes"), mỗi câu dùng params riêng, hai câu liền cùng cảnh thì cắt thẳng.
- **2026-12-08** — war_camp vẽ nhân vật theo cast: params left/right (general, chancellor, soldier, envoy, none), left_face/right_face, king_face, enter, mounted (cưỡi ngựa phi vào), bubble, bubble_from; không truyền params thì như cũ. Tập kiểu Napoleon (meta.era "napoleonic", hoặc king_hat/cast general đội bicorne): general = Murat (mũ bicorne chùm lông nhiều màu, áo đỏ viền vàng, kiếm cong, không khiên, không mũ sắt), soldier/guard = lính Pháp shako cầm súng, envoy = sứ giả Sa hoàng áo xanh — áp dụng cho throne_hall, war_camp, command_tent. Cảnh mới #155 command_tent (lều chỉ huy dã chiến ban đêm, cùng bộ params với throne_hall, door = vén vạt lều xông vào, SWOOSH!). Lễ đăng quang rơi mũ bicorne khi tập bật king_hat. Bản đồ tập Napoleon dùng màu vùng của tập và không hiện nhãn thừa. Thêm episodes/napoleon_ch01.json (26 câu, dựng từ kịch bản).
- **2026-12-08** — Nâng cấp siege_wall (giữ id, không truyền param mới thì hình y như cũ, câu 77 tập Byzantium kiểm tra trùng từng byte): ally_look "french" (lính shako bắn súng hỏa mai, chớp lửa, khói trắng thay cung thủ), enemy_look "russian"/"cossack"/"french" (quân leo thang cầm súng lưỡi lê; bỏ xe phá cổng và máy bắn đá, thay bằng 2 khẩu đại bác bắn vào tường: khói, đá vỡ, rung màn hình), weather "snow" (tuyết rơi, đất và tường phủ tuyết, trời xám xanh, thở ra khói), defenders_extra "bucket" (Murat mũ lông vũ đứng trên tường cầm xô).
- **2026-12-07** — Tuỳ chọn mới cho từng tập: `meta.king_hat: "bicorne"` → vua (bạn) đội mũ nhị giác Napoleon thay vương miện ở mọi cảnh (điện chầu, cận mặt vua, bảng chỉ số, họp Zoom, khung vua ở giáp chiến…). Tập không ghi (như Byzantium) vẫn đội vương miện, hình giữ nguyên.
- **2026-12-07** — Video 2 "Napoleon 1812": 7 cảnh mới #147–#153 (niemen_river_crossing, grande_armee_march với season summer/spring, scorched_earth_village, supply_depot_wagons, lice_laundry_camp, cannon_battery_fire, river_raft_summit). Kiểu quân mới: ally_look "french" (áo đỏ, mũ shako, súng hỏa mai có lưỡi lê), enemy_look "russian" (áo xanh lá đậm, mũ lông) và "cossack" (giáo dài) cho ambush_forest, bridge_chokepoint, battle_clash, retreat_stampede, cavalry_charge (cavalry_charge thêm ally_look, enemy_look, stamp_text; ambush_forest bắn súng thay vì tên khi quân phục kích cầm súng). statue_unveil thêm who và held_item (bucket, sword); construction_wonder thêm structure "fortress_walls". Mũ mới "bicorne" trong thư viện nhân vật (4 góc nhìn). Giọng: Kokoro đọc lời người kể, câu có speaker đọc bằng giọng Edge của nhân vật; nhấn nhá theo tone dùng được cho cả Kokoro; tốc độ mặc định 1,15x. Danh sách cảnh bỏ 3 id bị liệt kê trùng: 151 cảnh.
- **2026-12-07** — Âm thanh và camera theo chuẩn đo của skill RicksClips: bản xuất được nén nhẹ giọng và chuẩn −14 LUFS, đỉnh −1,5 dB (chuẩn YouTube); hiệu ứng âm thanh tự gắn theo hiệu ứng hình (bụp khi zoom, rầm khi rung, cộp khi đóng dấu, vút khi sang chương); nhạc nền tuỳ chọn (file của bạn) tự hạ khi có giọng; nghỉ giữa các câu 0,45 → 0,3 giây; camera luôn đẩy cận chậm trong mỗi câu, rung đổi chiều từng khung có nghiêng nhẹ, đổi bối cảnh thì hòa cảnh 7 khung thay cho cắt cứng.
- **2026-12-06** — Sửa từ neo hiệu ứng ở cảnh 49 (Admin) và 73 (soars) cho hết lỗi "Từ neo có trong câu".
- **2026-12-06** — Mục 4 có thêm 2 nút tải phụ đề **.srt** (tiếng Anh / tiếng Việt) để đăng kèm YouTube: tiếng Anh khớp từng chữ theo giọng đọc, tiếng Việt chia theo thời lượng từng câu; mỗi dòng phụ đề tối đa 2 dòng × 42 ký tự.
- **2026-12-06** — Viết lại mạch trận hải chiến (cảnh 105–122) cho logic: một mắt xích được cố tình để yếu → Venice húc đứt, chỉ hở khe một tàu (109) → vua cười "TRAP SPRUNG!" (110, đổi sang king_meme_closeup) → hỏa thuyền xuất kích (112) → 200 tàu kẹt trong khe bị đốt (113, chain_bottleneck_fire chuyển lên) → cận cảnh ống phun (114) → meme trả nợ bằng lửa (115) → lính địch nhảy khỏi tàu cháy lên cầu tàu (118) → giữa buổi sáng quét sạch eo biển (122). Lính Venice (role venetian) đổi áo tím cho khác quân mình.
- **2026-12-06** — Sửa mạch truyện vụ xích sắt: cảnh 109 xích bị húc đứt chỉ hở một khe vừa một tàu, 110 giải thích sợi xích là mồi nhử (hai trăm tàu chen vào một khe), 115 tàu địch kẹt ở khe xích đứt (nhãn BROKEN CHAIN).
- **2026-12-06** — Cảnh mới noble_grain_seizure (pack court_seizure_pack, Claude vẽ theo bộ nhân vật của Gemini): trong dinh quý tộc, lính đỏ khuân từng bao lúa ra xe kho triều đình, quý tộc bụng phệ gào thét / bám chân / ngất, vua đứng cười, đồng hồ lương thực 14→30 ngày, dấu "WHEAT SEIZED!". Params: bubble1, bubble2, stamp_text, counter_label, counter_from, counter_to, counter_unit, show_king. Beat 43 (chương 2) đổi từ cartoon_dust_fight sang cảnh này.
- **2026-12-06** — royal_zoom_call: ô video của vua đổi nền đỏ (phe mình). Đã soát lại toàn bộ chương 1–4: vua, tướng, lính, cờ phe mình đều đỏ.
- **2026-12-06** — Bật 14 cảnh Gemini vẽ lại đẹp hơn mà trước đây app còn dùng bản mẫu cũ: royal_zoom_call, empire_stock_ticker, cavalry_charge, pie_chart_budget, wanted_poster_wall, map_timelapse_grow, flashback_ripple, record_scratch_freeze, winter_freeze_camp, secret_eavesdrop, night_raid_camp, duel_champion, vs_comparison_card, tier_list_ranking. Chữ trong cảnh đổi qua params.texts như cũ (danh sách chữ mới xem trong ô "sửa chữ").
- **2026-12-06** — performance_review: params to_king:true = quan bên phải đưa bản đánh giá xấu cho VUA và vua hoảng (mặc định vẫn là vua đưa cho quan). diplomacy_envoy: params king_face / envoy_face chọn ai thắng ai thua (vd vua troll, sứ giả terrified). Cờ phe mình thống nhất: nền đỏ + thánh giá vàng (army_rally_cheer hết hình tròn). Bong bóng chữ cảnh bến cảng tự thu nhỏ chữ dài, không bị cắt.
- **2026-12-05** — empire_map: mũi tên giờ vẽ ĐÚNG theo params.arrows trong JSON (from/to là home, north, west, south; color; label hiện thành nhãn trên mũi tên; dashed:true = nét đứt). focus + zoom (tối đa 1.18) đẩy camera về vùng được nói tới. Không có arrows = 2 mũi tên mặc định như cũ; muốn tắt hết thì show_arrows:false.
- **2026-12-05** — Chốt màu phe: phe mình luôn ĐỎ (vua áo đỏ, tướng, lính, tàu, cờ). Gemini vẽ lại 4 cảnh chiến trận (ambush_forest, bridge_chokepoint, battle_clash, retreat_stampede) có ally_look / enemy_look (gaul, seljuk, mongol, crusader, bulgar); đặt 1 lần trong meta, theo chương trong chapters[].enemy_look, hoặc từng câu trong params. Lính Viking đồng minh trong throne_hall đổi sang áo nâu. cast.outfit_pal đổi màu áo nhân vật. Mọi cảnh cũ (chợ, ngân khố, quốc hội, ghost, trapdoor, sa bàn, hiệp ước, thuyền lửa, cờ Viking…) cũng đã đổi vua / cờ / thuyền phe mình từ tím sang đỏ.
- **2026-12-05** — Thêm 7 mặt mới cho nhân vật hoạt hình (vua, quan, sứ giả…): money (mắt đô la), starstruck (mắt sao), cool (kính đen), smug (nhếch mép), nervous (đổ mồ hôi), crying (khóc), dizzy (chóng mặt). Dùng được trong throne_hall (king_face, left_face, right_face) và stats_dashboard.
- **2026-12-05** — stats_dashboard: ông vua góc phải đổi sang đúng ông vua hoạt hình của throne_hall (cùng vương miện, áo choàng). Mặt tự theo con số: tăng = vui, xuống dưới mức nguy = hoảng; chỉnh tay bằng params king_face; muốn ông vua ảnh cũ thì params king:"photo".
- **2026-12-05** — Gemini vẽ lại 4 cảnh bến cảng (greek_fire_naval_battle, chain_bottleneck_fire, pier_shield_wall, viking_bonus_payout), giữ nguyên id và params; thay bản Claude vẽ (gói harbor_battle_pack.mjs).
- **2026-12-03** — 3 cảnh mới (Claude vẽ): #140 chain_bottleneck_fire (bẫy xích làm kẹt cả hạm đội rồi cháy), #141 pier_shield_wall (tường khiên trên bến cảng, phase hold / push / rout có Viking xông vào), #142 viking_bonus_payout (vua xúc vàng trả thưởng cho lính Viking). enemy_camp_panic thêm params embers:true (tàu cháy ngoài vịnh + mưa tàn lửa). Tổng 143 cảnh.
- **2026-12-03** — Cảnh mới #139 greek_fire_naval_battle (Claude vẽ): thuyền Byzantium phun Lửa Hy Lạp vào tàu Venice, lính Venice tạt nước làm lửa bùng to hơn. Tổng 140 cảnh.
- **2026-12-03** — treasury_vault mặc định chỉ còn cảnh vua mở rương rỗng; `phase: "rich"` = núi vàng, `"both"` = rỗng rồi đầy.
- **2026-12-03** — treasury_vault tách được 2 nửa: params `phase: "broke"` (chỉ hầm rỗng, tin xấu) hoặc `"rich"` (chỉ núi vàng, tin vui).
- **2026-12-03** — Điện chầu có hiệu ứng đạp cửa: cửa bật tung, chữ BAM!, rung màn hình, nhân vật xông vào, vua giật mình. Tự bật khi câu có door / burst / kick / storms in; hoặc params `door`.
- **2026-12-03** — Lệnh viết kịch bản: tối đa 4 câu điện chầu mỗi chương, mỗi câu điện chầu tự có params khác nhau; bảng chỉ số chỉ khi số thay đổi.
- **2026-12-03** — throne_hall (điện chầu) đổi được: ánh sáng (sáng/đuốc/hoàng hôn/đêm), người đứng 2 bên (tể tướng, sứ giả, tướng, lính, Viking, dân, hoàng hậu…), nét mặt vua, người bước vào, bong bóng thoại. Không ghi params thì app tự đổi theo người nói, giọng điệu và chương.
- **2026-12-03** — PHẦN 0 thêm bảng phân giọng (mã speaker, giọng mặc định, ví dụ Tập 1).
- **2026-12-03** — Thêm PHẦN 0: quy trình Gemini → người dùng → Claude "chỉ check bug rồi gộp" để tiết kiệm credit.
- **2026-12-03** — Nút "✏️ Chữ" trên mỗi thẻ câu: app tự dò mọi chữ cảnh đang vẽ (cả 139 cảnh), người dùng gõ chữ mới ngay trong app, lưu vào `params.texts` như cách JSON. `params.texts` giờ dùng được cho mọi cảnh (kể cả 12 cảnh đầu tròn, stats_dashboard, village_market). Gemini cứ viết chữ trong code cảnh như cũ, app tự cho sửa. Tập 13 (#121–#130) app đã có đủ, không thêm.
- **2026-12-03** — Từ file "Tập 12 (#111–#120)": vẽ thật cho 5 cảnh ẩn cuối cùng timeline_scroll, pros_cons_scale, domino_chain_effect, iceberg_chart, checklist_clipboard. Hết cảnh ẩn: cả 139 cảnh đều có hình riêng và nằm trong danh sách.
- **2026-12-03** — Từ file "Tập 11 (#101–#110)": vẽ thật cho 8 cảnh ẩn desert_oasis_citadel, oriental_palace_court, steppe_nomad_yurts, viking_longship_raid, jungle_pyramid_temple, medieval_castle_moat, mountain_pass_snow, river_delta_canal. Claude vẽ lại góc nhìn #106 (mặt đất ngang chân lâu đài, hào nước dưới cầu treo, kỵ sĩ đi thành hàng).
- **2026-12-03** — Từ file "Tập 10 (#91–#100)": vẽ thật cho 9 cảnh ẩn bread_line_ration, tavern_brawl, bandit_highway, fire_city_bucket, plague_quarantine, slave_revolt_chains, black_market_alley, ocean_storm_voyage, new_land_flag_plant. Claude sửa: #99 người lính đứng ở mũi thuyền, không che chữ SPQR trên buồm. winter_freeze_camp app đã có.
- **2026-12-03** — Từ file "Tập 9 (#81–#90)": vẽ thật cho 10 cảnh ẩn inventor_workshop, colosseum_arena, printing_propaganda, royal_academy, religious_schism, astronomer_comet, bathhouse_gossip, statue_unveil, angry_mob_gates, refugee_exodus. Claude sửa bố cục: đuốc cầm sang bên (không che mặt), bóng thoại #84 đặt cạnh vua, băng chữ #89 không che vua.
- **2026-12-03** — Từ file "Tập 8 (#71–#80)": vẽ thật cho 8 cảnh ẩn map_wave_spread, map_city_popup, border_checkpoint, spy_disguise_reveal, courier_race, vassal_tribute_parade, temple_oracle, grand_library. Claude sửa: bóng thoại tự thu nhỏ chữ cho vừa (#75 bị tràn chữ), các tỉnh ở #72 bo tròn tự nhiên thay vì lục giác cứng.
- **2026-12-02** — Từ file "Tập 7 (#61–#70)": vẽ thật cho 9 cảnh ẩn royal_wedding_alliance, coronation_ceremony, succession_heirs_fight, assassination_bedroom, royal_court_trial, burning_evidence, regent_puppet_strings, abdication_packing_box, map_trade_routes. Riêng map_trade_routes: Claude vẽ lại bản đồ thành 4 hòn đảo bờ cong tự nhiên (bản gốc là 4 khối vuông rời), tên vùng lấy theo tập.
- **2026-12-02** — Từ file "Tập 6 (#51–#60)": vẽ thật cho 9 cảnh ẩn blacksmith_forge, farm_harvest, gold_silver_mine, construction_wonder, tax_collector_door, bank_lender_desk, smuggler_cove, inflation_wheelbarrow, royal_banquet_poison (nay hiện trong danh sách).
- **2026-12-02** — Đổi chỗ chương: khung xem trước nhảy tới chương vừa đổi và báo đã đổi; nếu đang dùng "File của bạn" (file giọng cả bài theo thứ tự cũ) thì app hỏi rồi bỏ file đó để đọc lại theo thứ tự mới.
- **2026-12-02** — Từ file "Tập 5 (#41–#50)": vẽ thật cho 5 cảnh ẩn war_elephants_chariots, archer_rain_hill, retreat_stampede, silk_road_caravan, mint_coin_factory (nay hiện trong danh sách). 5 cảnh còn lại app đã có.
- **2026-12-02** — Chương: thứ tự chương trong danh sách = thứ tự trong video; nút ▲▼ để đổi vị trí chương; "Thêm Chương N ở cuối" luôn thêm vào cuối; chương AI khai sẵn mà chưa có câu hiện trong danh sách (xoá được). Mã chương (ch05…) chỉ là nhãn, không quyết định thứ tự.
- **2026-12-02** — Từ file "Tập 4 (#31–#40)": vẽ thật cho 5 cảnh ẩn recruiting_interview, performance_review, hr_complaint_box, salary_payday_queue, ambush_forest (nay hiện trong danh sách). 5 cảnh còn lại app đã có.
- **2026-12-02** — Từ file "Tập 3 (#21–#30)": vẽ thật cho 2 cảnh ẩn imperial_email_inbox (hộp thư SPQR-MAIL) và kingdom_calendar (lịch tuần hoàng đế), nay hiện trong danh sách. 8 cảnh #21–#28 app đã có nên giữ nguyên.
- **2026-12-02** — Thêm Pack 12 (8 cảnh #139–#146) vẽ lại 8 cảnh ẩn: treaty_signing_desk, post_battle_field, war_room_sandtable, peace_partition_cake, bridge_chokepoint, map_frontline_sweep, royal_powerpoint, all_hands_balcony. Cảnh trong gói trùng mã với cảnh ẩn sẽ thay cảnh ẩn và tự hiện trong danh sách.
- **2026-12-02** — Sửa đánh số chương: xoá chương xong thì chương mới lấy lại số trống nhỏ nhất (xoá ch04 → chương mới là ch04), chương luôn xếp theo số; chương AI khai sẵn mà chưa có câu hiện trong ô "Đưa vào chương" là "Điền Chương N".
- **2026-12-02** — Thêm Pack 11 (8 cảnh #131–#138, chiến dịch hải chiến & hỏa thuyền): armory_deal_unlock, army_rally_cheer, shipyard_hackathon, weapon_test_fire, enemy_camp_panic, harbor_iron_chain, naval_chain_breach, fire_barge_launch — gói cảnh đầu tiên Gemini viết đúng chuẩn scene pack.
- **2026-12-02** — Máy chủ giọng Edge của app cho phép app Giọng Đọc (giong-doc.vercel.app) dùng chung 14 giọng Edge.
- **2026-12-02** — Sửa thanh trượt xem trước bị thụt vào một khúc (CSS ô nhập áp nhầm vào thanh trượt) và dòng thông tin ghi "undefined" với các cảnh mới.
- **2026-12-02** — Nhiều giọng trong một video: trường `speaker` cho câu thoại nhân vật (you, soldier, general, chancellor, envoy, rebel, citizen, queen, woman), mỗi nhân vật một giọng, đổi giọng ở ô 3; phụ đề hiện tên người nói.
- **2026-12-02** — Packet gộp cho Gemini (GEMINI_PACKET.md), tự sinh từ code.
- **2026-12-02** — Nhấn nhá cả câu một vế (tách ở dấu phẩy với câu dài, đổi nhịp từng câu); bật "Nhấn nhá" thì giọng tạo kiểu cũ bị bỏ để đọc lại.
- **2026-12-02** — Giọng Edge "nhấn nhá": đọc từng vế với cao độ/tốc độ riêng, ngừng trước câu chốt; trường `tone` cho từng câu (chọn trên thẻ câu hoặc AI ghi trong JSON).
- **2026-12-02** — Thêm chuẩn "scene pack" (`engine/scenes/packs/`) và cảnh mẫu `chapter_title_card`. Thêm file brief cho Gemini.
- **2026-12-02** — Thêm cảnh #29–#130 từ Master Hub: 24 cảnh hiện trong danh sách, 78 cảnh khuôn chung ẩn nhưng vẫn vẽ được. `params.title` cho cảnh khuôn chung, `params.texts` để thay chữ.
- **2026-12-01** — Thêm 14 cảnh #15–#28 (OverSimplified, nhóm chat, kho bạc…). Thay chữ bằng `params.texts`.
- **2026-12-01** — 12 cảnh đầu tròn của Gemini thay cho cảnh cũ; thêm diplomacy_envoy, crisis_decree, time_transition. Giữ stats_dashboard và village_market.
- **2026-11-30** — Cảnh đánh nhau (army_march, battle_clash, battle_topdown, village_market) theo bản demo.
- **2026-11-29** — Nút xóa chương; chọn chương khi dán JSON.
