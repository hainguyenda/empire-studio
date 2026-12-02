# Notes for Claude

- **After every change to the app, refresh the Gemini packet in the same commit:** add one line (Vietnamese) to the changelog in `docs/packet_template.md` (PHẦN F), edit PHẦN A/B/D there if what they describe changed, then run `node pipeline/make_packet.mjs` (it rebuilds `GEMINI_PACKET.md` from the template + the live script prompt and scene lists). Send `GEMINI_PACKET.md` to the user so they can pass it to Gemini.
- New scenes from Gemini should follow the scene pack contract (`GEMINI_PACKET.md` PHẦN D) and go into `engine/scenes/packs/`, registered in `engine/scenes/packs/index.mjs`. Keep Gemini's drawing code unchanged; only fix real bugs.
- The user writes in Vietnamese; answer in Vietnamese.
