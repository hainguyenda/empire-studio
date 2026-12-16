# EMPIRE STUDIO — GEMINI PACKET

> **Cách dùng (cho bạn):** tải file này, đính kèm vào chat Gemini, rồi nhắn một trong các câu:
> - *"Đọc packet. Làm PHẦN C: viết kịch bản tập mới, đề tài: … , {{CH}} chương."* → Gemini trả JSON, dán vào app bằng **Dán JSON**.
> - *"Đọc packet. Làm PHẦN D: vẽ 10 cảnh mới theo chuẩn scene pack: …"* → Gemini trả file `.mjs`, gửi Claude để gắn vào app.
> - *"Đọc packet. Góp ý / gợi ý 10 đề tài tập mới cho kênh."*
>
> File này được Claude sinh lại từ code app sau mỗi lần sửa app (`node pipeline/make_packet.mjs`). Cập nhật: {{DATE}}.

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

**Faction colors (fixed for every episode):** the player's side is **RED** everywhere — the king (red robe, gold sash, dark red cape, gold crown), generals, soldiers, ships, banners and the player's region on the map. Never draw the player's side in purple. Enemies use their own look. Battle scenes take `ally_look` ("roman" | "byzantine" | "viking") and `enemy_look` ("gaul" | "seljuk" | "mongol" | "crusader" | "bulgar"); a script sets them once in `meta.ally_look` / `meta.enemy_look`, per chapter in `chapters[].enemy_look`, or per line in params. Cast colors: `cast.<who>.outfit_pal` = {a, b, c} (main, second, accent color) overrides the outfit's colors (the king's outfit_pal must be red). {{N_SHOWN}} scenes in the scene picker + {{N_HIDDEN}} hidden template scenes (full list in PHẦN E).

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
{{SCRIPT_PROMPT}}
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

Offered in the scene picker and the AI prompt ({{N_SHOWN}}):

| id | Tên |
|---|---|
{{SHOWN}}

{{HIDDEN_BLOCK}}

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
