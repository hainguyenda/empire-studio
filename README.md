# Empire Studio 👑

Web app that turns a script into an animated **"You wake up as an emperor…"** YouTube video (16:9, 1080p, 30 fps), entirely in the browser.

1. **Kịch bản** – write it with Gemini (free API key, stored only in your browser), open the sample, or load an `episode.json`. Edit lines, see the Vietnamese translation, and run the checks.
2. **Giọng đọc** – copy the narration into a free TTS (e.g. giong-doc.vercel.app, Kokoro voices), drop the WAV back in; the app finds the pauses and syncs every line.
3. **Xem trước** – play with sound, storyboard of every beat.
4. **Xuất video** – records the canvas + voice in real time to MP4 (or WebM) in Chrome / Edge.

No build step: plain ES modules, deploy as a static site (Vercel).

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
Font: DejaVu Sans (Bitstream Vera license).
