Read the attached Empire Studio packet (PHẦN D = scene pack contract) and the attached image `gemini_redraw_battles_current.jpg` (how these 4 scenes look today).

TASK: redraw 4 existing battle scenes as ONE new scene pack `.mjs`, in your best Empire Studio style (same quality as your harbor_battle_pack: big puppets with meme faces, rich backgrounds, camera shake, stamps, bubbles).

THE PROBLEM TO FIX: today the enemy in these scenes is ALWAYS the Gaul look (purple clothes, horned helmets). In our Byzantium episode the enemy is the Seljuk Turks, while purple is OUR color and horned helmets are OUR Viking allies — viewers get confused about who is who. So every scene must let the script choose how each side looks.

KEEP EXACTLY THESE IDS (same id = it replaces the old drawing everywhere):
1. `ambush_forest` — the enemy vanguard marches into a dark pine forest; eyes glow in the bushes, then arrows rain from every tree. Hidden archers are the ally side.
2. `bridge_chokepoint` — a narrow stone bridge over a canyon river: the ally shield wall holds back a massive jammed enemy column (BONK hits, enemies pushed off into the river).
3. `battle_clash` — two battle lines collide in the open with a big "CLASH!" burst; the cartoon king (crown, purple robe, red cape) reacts in a corner circle: first `king_before`, then `king_after`.
4. `retreat_stampede` — the enemy line breaks: enemy soldiers drop shields and weapons, trample each other and sprint away in dust while a few ally soldiers chase them.

PARAMS (every scene; all optional, defaults keep the old Rome-vs-Gaul look):
- `ally_look`: "roman" (default, red tunic, red shield, steel helmet) | "byzantine" (purple tunic, gold cross shield, steel helmet with gold) | "viking" (horned helmet, beard, axe, round wooden shield)
- `enemy_look`: "gaul" (default, purple, horned helmet) | "seljuk" (white turban wrapped around a spiked helmet, green and white robes, round shield with a gold crescent, curved scimitar) | "mongol" (fur hat, brown and orange armour, bow) | "crusader" (white tabard with red cross, steel helmet) | "bulgar" (dark red, fur cap, spear)
- `ally_label`, `enemy_label`: short caps tags over each side, e.g. "2,600 VETERANS", "30,000 SELJUKS" (empty = no tag)
- scene-specific params, keep these names and defaults:
  - ambush_forest: `bubble_text` "Huh... why did the birds stop singing?", `stamp_text` "IT'S A TRAP!!"
  - bridge_chokepoint: `clash_word` "BONK!", `stamp_text` "NONE SHALL PASS!"
  - battle_clash: `clash_text` "CLASH!", `king_before` "YOU: HOLD!", `king_after` "YOU: PERFECT!"
  - retreat_stampede: `bubble_text` "RUN FOR THE HILLS!!", `stamp_text` "TOTAL STAMPEDE!"

RULES:
- Contract: `export default { name, scenes: [ { id, name_vi, dur, doc, params, render(ctx, t, p) } ] }`. `t` = seconds since the scene started (dur 4.5–5), `p` = params merged with defaults. Canvas 1920x1080.
- One self-contained file: no imports, no DOM, no timers, no Math.random (use a seeded hash), everything drawn on ctx each frame.
- Put the look tables (colors, helmet, shield emblem, weapon per look) in one shared helper so all 4 scenes and future scenes reuse it.
- Keep the bottom 130 px (y > 950) free of important text (subtitles go there).
- Write `doc` for each scene in one English sentence and list the new params in it.
- At the top of the file, a comment listing: `#40 ambush_forest`, `#42 bridge_chokepoint`, `battle_clash`, `#46 retreat_stampede`.
- Also send an HTML preview page where I can switch scene + ally_look + enemy_look (like your last harbor page), with the exact .mjs source inside a `<script type="text/plain" id="mjsSource">`.
