# Empire Studio — brief for Gemini

> Gửi nguyên file này cho Gemini mỗi khi nhờ viết cảnh mới hoặc sửa app.
> Claude cập nhật file này sau mỗi lần sửa app (xem mục cuối "Nhật ký thay đổi").
> Last updated: 2026-12-02

## 1. What the app is

Empire Studio (https://empire-studio-opal.vercel.app/) turns a bilingual script (English narration + Vietnamese translation) into an animated 16:9 YouTube video, "You wake up as an emperor…". Every narration line ("beat") picks one **scene**; the app draws the scene on a canvas while the English voice reads the line, then exports MP4 1920x1080 at 30 fps.

- Plain static web app, no build step, no npm packages in the browser. ES modules (`.mjs`).
- Drawing: HTML5 Canvas 2D only, 1920x1080. Font available: "DejaVu Sans" (bold and regular).
- Repo layout: `engine/scenes/` = scene drawing code, `engine/scenes/packs/` = **new scenes go here**, `engine/player.mjs` = player, `core/` = script checks and AI prompt, `app.mjs` = page.

## 2. Script (episode JSON) format

```json
{ "meta": { "title": "English YouTube title", "title_vi": "..", "era_year": 1142 },
  "chapters": [ { "id": "ch01", "index": 1, "title": "..", "title_vi": ".." } ],
  "beats": [
    { "chapter": "ch01", "scene": "chapter_title_card",
      "text": "English narration line, 8-22 words.",
      "text_vi": "Bản dịch tiếng Việt.",
      "tone": "deadpan",
      "params": { "label": "CHAPTER 2", "title": "THE VAULT JOB" },
      "characters": [], "anchors": [ { "at": ["vault", 1], "event": "punch" } ] } ] }
```

- `scene` must be one of the scene ids in section 4.
- `params` = the scene's own settings (texts, numbers, colors). Every scene also accepts `params.texts = { "TEXT SHOWN": "NEW TEXT" }`, which replaces any text the scene draws.
- `anchors` = camera effects on a word: `punch`, `shake`, `flash`, `stamp` (and `tick` for stats).
- `tone` (optional) = how the narrator says the line: `excited`, `deadpan`, `sarcastic`, `dramatic`, `panic`, `whisper`, `proud` (omit = neutral). The free Edge voice reads each phrase with its own pitch/speed, pauses before the punchline and applies this tone.
- A beat lasts as long as its voice line (usually 3-6 s). The scene animation is **stretched to the beat**.

## 3. Scene pack contract (how to write NEW scenes)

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
7. Every scene must look **different**: own background, layout and action. Do not reuse one template for many scenes with only a different title.
8. Return: the `.mjs` file(s) + a short list `id — Vietnamese name — what it shows — params`.

## 4. Scenes in the app now

Offered in the scene picker and the AI prompt:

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

Hidden (they render if a script uses them, but are simple shared templates; good candidates to redraw as real scenes with the contract above):
`imperial_email_inbox`, `kingdom_calendar`, `recruiting_interview`, `performance_review`, `royal_powerpoint`, `hr_complaint_box`, `salary_payday_queue`, `all_hands_balcony`, `ambush_forest`, `bridge_chokepoint`, `war_elephants_chariots`, `archer_rain_hill`, `retreat_stampede`, `war_room_sandtable`, `post_battle_field`, `silk_road_caravan`, `mint_coin_factory`, `blacksmith_forge`, `farm_harvest`, `gold_silver_mine`, `construction_wonder`, `tax_collector_door`, `bank_lender_desk`, `smuggler_cove`, `inflation_wheelbarrow`, `royal_banquet_poison`, `royal_wedding_alliance`, `coronation_ceremony`, `succession_heirs_fight`, `assassination_bedroom`, `royal_court_trial`, `burning_evidence`, `regent_puppet_strings`, `abdication_packing_box`, `treaty_signing_desk`, `map_trade_routes`, `map_frontline_sweep`, `map_wave_spread`, `map_city_popup`, `border_checkpoint`, `spy_disguise_reveal`, `courier_race`, `vassal_tribute_parade`, `peace_partition_cake`, `temple_oracle`, `grand_library`, `inventor_workshop`, `colosseum_arena`, `printing_propaganda`, `royal_academy`, `religious_schism`, `astronomer_comet`, `bathhouse_gossip`, `statue_unveil`, `angry_mob_gates`, `refugee_exodus`, `bread_line_ration`, `tavern_brawl`, `bandit_highway`, `fire_city_bucket`, `plague_quarantine`, `slave_revolt_chains`, `black_market_alley`, `ocean_storm_voyage`, `new_land_flag_plant`, `desert_oasis_citadel`, `oriental_palace_court`, `steppe_nomad_yurts`, `viking_longship_raid`, `jungle_pyramid_temple`, `medieval_castle_moat`, `mountain_pass_snow`, `river_delta_canal`, `timeline_scroll`, `pros_cons_scale`, `domino_chain_effect`, `iceberg_chart`, `checklist_clipboard`

## 5. Nhật ký thay đổi (changelog)

- **2026-12-02** — Nhấn nhá cả câu một vế (tách ở dấu phẩy với câu dài, đổi nhịp từng câu); bật "Nhấn nhá" thì giọng tạo kiểu cũ bị bỏ để đọc lại.

- **2026-12-02** — Giọng Edge "nhấn nhá": đọc từng vế với cao độ/tốc độ riêng, ngừng trước câu chốt; trường `tone` cho từng câu (chọn trên thẻ câu hoặc AI ghi trong JSON).
- **2026-12-02** — Thêm chuẩn "scene pack" (`engine/scenes/packs/`) và cảnh mẫu `chapter_title_card`. Thêm file brief này.
- **2026-12-02** — Thêm cảnh #29–#130 từ Master Hub: 24 cảnh hiện trong danh sách, 78 cảnh khuôn chung ẩn nhưng vẫn vẽ được. `params.title` cho cảnh khuôn chung, `params.texts` để thay chữ.
- **2026-12-01** — Thêm 14 cảnh #15–#28 (OverSimplified, nhóm chat, kho bạc…). Thay chữ bằng `params.texts`.
- **2026-12-01** — 12 cảnh đầu tròn của Gemini thay cho cảnh cũ; thêm diplomacy_envoy, crisis_decree, time_transition. Giữ stats_dashboard và village_market.
- **2026-11-30** — Cảnh đánh nhau (army_march, battle_clash, battle_topdown, village_market) theo bản demo.
- **2026-11-29** — Nút xóa chương; chọn chương khi dán JSON.
