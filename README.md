# Empire Studio 👑

Web app (one page, like Kai 3D Studio) that turns a script into an animated **"You wake up as an emperor…"** YouTube video (16:9, 1080p, 30 fps).

1. **Kịch bản** – copy the ready-made prompt into Claude / Gemini chat and paste the JSON back (one chapter at a time), or let Gemini API write the whole episode. Every line shows its Vietnamese translation.
2. **Giọng đọc** – free English voices: Microsoft Edge (server function `api/tts.js`, instant) or Kokoro "onyx" (runs in the browser). One click voices every line; voices are kept in IndexedDB.
3. **Xem trước** – play with sound, jump to any line.
4. **Xuất MP4** – WebCodecs + mp4-muxer, frame by frame (faster than real time, no dropped frames); YouTube title + description with chapter timestamps.

Static files + one Vercel function (needs `msedge-tts` from package.json). No build step.

## Command-line tools (optional, Node 20 + ffmpeg + Playwright)
```
node pipeline/validate.mjs episodes/ep01
node pipeline/render.mjs episodes/ep01 --sheet          # storyboard image
node pipeline/render.mjs episodes/ep01 --video --workers 4
node pipeline/make_manifest.mjs                          # rebuild core/assets.json after changing vendor_rig
node pipeline/test_web.mjs [voice.wav]                   # headless smoke test of the web app
```

## Layout
- `engine/` player, drawing helpers, one file per scene in `engine/scenes/`
- `core/` timeline (bake), audio alignment, checks, Gemini writer, asset manifest
- `vendor_rig/`, `vendor_poses/` the character package, unchanged
- `samples/ep01.json` sample episode (chapter 1, year 1142)

## Credits
Characters: vector puppet package by **Nur Mohammad Duari** (ricksclips-animation-skill), CC BY 4.0 – credit him in your video description.
Font: DejaVu Sans (Bitstream Vera license). MP4 muxer: mp4-muxer by Vanilagy (MIT), in `vendor_lib/`. Optional voice: Kokoro-82M (Apache 2.0) via kokoro-js.
