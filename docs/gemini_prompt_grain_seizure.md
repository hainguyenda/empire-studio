Read the attached Empire Studio packet (PHẦN D = scene pack contract). Draw ONE new scene as a scene pack `.mjs`, in your best Empire Studio style (same quality as harbor_battle_pack: big puppets with meme faces, rich background, camera shake, stamps, bubbles).

Scene id: `noble_grain_seizure` — name_vi "Tịch Thu Lúa Nhà Quý Tộc".
Story (this line is narrated over it): "The fat nobles scream in protest while your soldiers carry out the wheat, sack by sack."

What to draw (dur 4.5 s, canvas 1920x1080):
- Background: the inside / front gate of a rich noble's mansion: marble columns, gold curtains, a big granary room stacked high with wheat sacks (beige sacks with a wheat icon), torches.
- OUR soldiers (RED tunic, steel helmet, red shield with a gold cross — our side is always RED) march in a line and carry the wheat sacks out to a cart on the right, one sack each, looping so it feels like "sack by sack". The pile shrinks over time; a counter in a corner counts up.
- 2–3 FAT nobles (big round bellies, fancy robes in rich green / gold / purple, jewels, little hats) scream and cling to the sacks, one gets dragged along the floor, one faints on a pillow. Meme faces: rage, crying, terrified.
- Optional: the king (red robe, red cape, crown) watches from the doorway with a smug face.
- Stamp at the end, bubbles from the nobles.

PARAMS (all optional, keep these names and defaults):
- `bubble1` "NOT MY WHEAT!!", `bubble2` "I HAVE RIGHTS!", `stamp_text` "WHEAT SEIZED!", `counter_label` "FOOD", `counter_from` 14, `counter_to` 30, `counter_unit` " DAYS", `show_king` true

RULES:
- Contract: `export default { name, scenes: [ { id, name_vi, dur, doc, params, render(ctx, t, p) } ] }`. One self-contained file: no imports, no DOM, no timers, no Math.random (seeded hash).
- Keep the bottom 130 px (y > 950) free of important text (subtitles go there).
- `doc`: one English sentence, list the params.
- Also send an HTML preview page with the exact .mjs source inside a `<script type="text/plain" id="mjsSource">`.
