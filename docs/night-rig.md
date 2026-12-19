# V11.2 · Night Shift

Start with the production branch at bb6c598. The three fixtures use the existing episode format. Load one with Mở JSON, select Phát and try seeking before export. The source scenes are still lazy world packs. No new package, external artwork, voice or network call is required for these drawings.

- samples/M1-Night-Shift.json runs the courier in a diner. Select Mẫu & cài đặt → M1 · Ca đêm to open the built-in sample.
- samples/M1-Garage.json changes the palette, silhouette, location, narration and handheld prop.
- samples/M2-Taxi.json opts into the night boarding renderer for a native run_to → enter_vehicle → drive_off sequence.

Use params.rig = "night" with wake_bench and wear_jacket blocking, then action = "pick" in a world pack. Add contactCue as a word and its one-based occurrence. For a garage pass set variant = "pilot" and carry = "pass" on all three beats. These are currently staged poses in one room. They do not infer arbitrary paths from narration. Existing untagged scripts keep their current renderer.

Tests from the repository root

    node tests/character-engine.mjs
    node tests/taxi-rig.mjs
    node tests/key17.mjs
    node tests/production.mjs
    node scripts/check-native-actions.mjs
    node scripts/check-native-road.mjs

For a visual comparison use the same JSON in both builds, English timing estimate without a voice track and 30 fps. At 30 fps in M1 inspect frames 190–192 for the collar, 236–252 for threading, 349–351 and 384 for the key. Check the face, knees and foot positions while scrubbing backward. M2 uses a distance-driven gait. Check the planted portion of the run, grip before opening, head lowering, seating and car departure. The seat transition is drawn using a window mask.

The tests inspect rendered commands and geometric targets. They do not certify the browser encoder, microphone, lip sync, real audio timing, or publishing readiness.
