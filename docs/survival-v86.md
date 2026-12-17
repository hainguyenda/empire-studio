# V8.6: continuity between scenes
Enable in the app with “Bật hiển thị chỉ số sinh tồn”, or configure a project's JSON. Old projects which have no configuration are untouched. Stamina/HP/water defaults are provided in the UI; additional counters and inventory can be set in JSON.

```json
{"meta":{"survival":{"stats":{"hp":{"start":100,"max":100},"water":{"start":50,"max":100}},"items":{"medkit":1}}}}
```

In a beat, `survival.delta` changes active counters. `survival.items` adds/removes inventory. `survival.use` consumes one item per entry and applies the entry's delta only if available. `survival.at` controls when the display changes (fraction of the scene, default 0.38). For example:

```json
{"survival":{"delta":{"hp":-30},"at":0.45}}
{"survival":{"use":[{"item":"medkit","delta":{"hp":25}}]}}
```

Each beat starts with the preceding beat's ending state. Seek and chapter export use baked values, not a mutable frame counter. Stats clamp between zero and their configured maximum. Missing items yield a warning and don't grant the item's effect. The displayed numbers describe the script; they don't automatically write story actions. Toggle the HUD off for a cutaway with `survival.hud:false` on a beat, or use the project-level toggle to hide the entire HUD without clearing state. `scripts/check-survival.mjs` verifies state carryover, caps, inventory, a later chapter opened on its own, and opt-out compatibility.
