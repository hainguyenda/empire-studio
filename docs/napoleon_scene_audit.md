# Soát cảnh cho tập napoleon_1812

Mỗi cảnh: (a) chữ cứng có sẵn (dùng làm khóa cho `params.texts`, chép đúng từng ký tự), (b) chi tiết còn kiểu La Mã / Viking / quân tím khi chạy ở tập Napoleon, (c) tham số thật đang hỗ trợ.

`texts` = `{"CHỮ CŨ": "CHỮ MỚI"}`, dùng được cho mọi cảnh trong danh sách này.

## iceberg_chart

**(a) Chữ cứng:**

- `OFFICIAL HISTORY (10%)`
- `"Glorious Genius Roman Strategy"`
- `• Paid 300 Gold in Secret Bribes`
- `THE REAL STORY (90%) 🧊`
- `• Unpaid Interns Built the Aqueduct`
- `• Deleted the Treasury Spreadsheet`
- `• Pure Blind Luck & Pizza Fridays`

**(b) Còn kiểu cũ:** Không còn hình La Mã; chỉ chữ cứng là La Mã (Roman Strategy, Aqueduct...).

**(c) Tham số:** above_label, above_items (1–2 dòng), below_label (dấu đỏ), below_items (tối đa 4 dòng, hiện lần lượt) — MỚI; hoặc texts.

## pie_chart_budget

**(a) Chữ cứng:**

- `IMPERIAL ANNUAL BUDGET BREAKDOWN · 200 AD`
- `28% ARMY`
- `18% ROADS`
- `6% BREAD`
- `48% CASSIUS`
- `28% — Roman Legions`
- `18% — Roads & Aqueducts`
- `06% — Public Grain Dole`
- `48% — Cassius "Admin Fees"`
- `EMBEZZLEMENT DETECTED! 🚨`

**(b) Còn kiểu cũ:** Chữ La Mã (200 AD, Roman Legions, Cassius, Aqueducts). Hình: vua bicorne + ông già áo trắng, không có lính La Mã.

**(c) Tham số:** texts (thay từng chuỗi ở cột a).

## record_scratch_freeze

**(a) Chữ cứng:**

- `Yep, that's me!`
- `*RECORD SCRATCH* 💿`
- `You're probably wondering how I got here...`

**(b) Còn kiểu cũ:** ĐÃ SỬA: trước đây là lính tím đội mũ sừng, cầm khiên; giờ tập Napoleon vẽ lính Nga áo xanh mũ lông cầm súng.

**(c) Tham số:** texts.

## fire_city_bucket

**(a) Chữ cứng:**

- `GREAT FIRE OF ROME! 🔥🪣`
- `This is fine. ☕🔥`

**(b) Còn kiểu cũ:** Chữ "GREAT FIRE OF ROME!". Người chuyền xô mặc áo xanh dương (trung tính, không phải quân). Nhà cửa không có chi tiết La Mã.

**(c) Tham số:** texts. Gợi ý: "GREAT FIRE OF ROME! 🔥🪣" → "MOSCOW IS ON FIRE!".

## newspaper_spin

**(a) Chữ cứng:**

- `THE ROME DAILY  ·  200 AD  ·  PRICE: 2 DENARII`
- `EMPIRE GOES BROKE!`
- `NEW CEO FORGOT TREASURY PASSWORD`
- `Senators blame 'minor clerical error'.`
- `EMERGENCY AUDIT!`

**(b) Còn kiểu cũ:** Chữ La Mã (THE ROME DAILY · 200 AD · DENARII, Senators). Hình vua bicorne ổn.

**(c) Tham số:** texts.

## coronation_ceremony

**(a) Chữ cứng:**

- `ALL HAIL THE NEW CEO! 👑`

**(b) Còn kiểu cũ:** ĐÃ SỬA: nền tím → nền đỏ trong tập Napoleon. Lính gác mũ nồi đỏ áo xanh dương (trung tính). Chữ có emoji 👑.

**(c) Tham số:** texts. Mũ rơi xuống là bicorne khi meta.king_hat = bicorne.

## king_meme_closeup

**(a) Chữ cứng:**

- `NEW CEO. NO CASH.`

**(b) Còn kiểu cũ:** Không có chi tiết La Mã.

**(c) Tham số:** face, pop_text, bg, fx (như trong packet).

## stats_dashboard

**(a) Chữ cứng:**

- `STATE OF THE EMPIRE`
- `QUARTERLY REPORT · YEAR`
- `GOLD`

**(b) Còn kiểu cũ:** Ô thứ tư ghi TRUST (= morale). Không có chi tiết La Mã.

**(c) Tham số:** focus (gold|food|army|morale), caption, king_face; số lấy từ initial_stats + stats_delta của từng câu.

## empire_map

**(a) Chữ cứng:**

- `GERMANIA`
- `GAUL REBELS`
- `EGYPT GRAIN`
- `ROME (YOU)`

**(b) Còn kiểu cũ:** Chữ mặc định GERMANIA / GAUL REBELS / EGYPT GRAIN / ROME (YOU) chỉ hiện khi tập không có map.regions; tập Napoleon dùng nhãn + màu vùng của tập, vùng không gắn tag thì không hiện nhãn thừa.

**(c) Tham số:** tags {home,north,west,south}, arrows [{from,to,color,label,dashed}], focus, zoom, show.

## spy_alley

**(a) Chữ cứng:**

- `TOP SECRET`
- `💬 DM: LEAKING COMPANY DATA`

**(b) Còn kiểu cũ:** Không có chi tiết La Mã (2 người mặc áo choàng đen).

**(c) Tham số:** texts.

## royal_group_chat

**(a) Chữ cứng:**

- `👑  #empire-leaders-200AD`
- `4 Emperors Online`
- `Rome (You) · 9:01 PM`
- `Hey guys, can we delay tribute to Q3?`
- `Germania · 9:02 PM`
- `Pay 50 gold or we raid Monday.`
- `⚠  Senator Cassius was removed from #empire-leaders`
- `BANNED!`
- `Persia (20,000 riders) is typing`

**(b) Còn kiểu cũ:** Chữ La Mã (#empire-leaders-200AD, Rome, Germania, Senator Cassius, Persia). Hình đại diện: vua bicorne + 1 avatar xanh.

**(c) Tham số:** texts (8 chuỗi ở cột a; "4 Emperors Online" cũng thay được).

## council_office_split

**(a) Chữ cứng:**

- `BOSS QUIT. NO DOCS.`
- `THE EMPIRE`
- `YOUR OLD OFFICE`
- `EMPEROR FLED`
- `SAME ENERGY!`

**(b) Còn kiểu cũ:** Không có chi tiết La Mã.

**(c) Tham số:** left_title, right_title, left_label, right_label, stamp_text.

## battle_clash

**(a) Chữ cứng:**

- `YOU: HOLD!`
- `CLASH!`
- `YOU: PERFECT!`

**(b) Còn kiểu cũ:** Với ally_look french + enemy_look russian: quân đỏ shako vs xanh mũ lông, cờ đỏ chữ thập vàng vs cờ xanh. Còn sót: khung vua ở góc đổi nền sang tím ở cuối cảnh (khi hiện king_after).

**(c) Tham số:** ally_look, enemy_look, ally_label, enemy_label, clash_text, king_before, king_after.

## retreat_stampede

**(a) Chữ cứng:**

- `RUN FOR THE HILLS!!`
- `TOTAL STAMPEDE!`

**(b) Còn kiểu cũ:** Với french/russian: ổn, không còn khiên/tím.

**(c) Tham số:** ally_look, enemy_look, ally_label, enemy_label, bubble_text, stamp_text.

## cavalry_charge

**(a) Chữ cứng:**

- `CAVALRY CHARGE!! 🐎`

**(b) Còn kiểu cũ:** Với ally_look french: kỵ binh áo đỏ shako, địch xanh lục. Mô tả trong packet vẫn ghi "Heavy Roman cavalry" (chỉ là chữ mô tả).

**(c) Tham số:** ally_look, enemy_look; chữ CAVALRY CHARGE!! đổi bằng texts.

## post_battle_field

**(a) Chữ cứng:**

- `VICTORY`
- `+320 GOLD LOOTED`
- `SPOILS SECURED!`

**(b) Còn kiểu cũ:** Còn kiểu La Mã: lính đội mũ sắt xám kiểu La Mã, vua cũng đội mũ sắt (không phải bicorne). Cảnh này không nhận ally_look. Tạm thời tránh dùng trong tập Napoleon, hoặc báo mình sửa.

**(c) Tham số:** banner_text, loot_text, stamp_text (+ texts).

## checklist_clipboard

**(a) Chữ cứng:**

- `EMPEROR ANNUAL GOALS · 200 AD`
- `1. Fix Imperial Cashflow`
- `2. Defeat Gaul Rebellion`
- `3. Exile Senator Cassius`
- `4. Take ONE Peaceful Weekend Off`
- `FAIL! (NEW PERSIAN INVASION!) ❌`

**(b) Còn kiểu cũ:** chỉ là chữ La Mã (200 AD, Gaul, Cassius, Persian). Hình: vua bicorne cạnh bảng kẹp gỗ, không có chi tiết La Mã. Khi có `items` thì 4 dòng cũ và dấu FAIL không hiện.

**(c) Tham số:** title, items `[{text, mark:"check"|"cross"}]` (tối đa 5 dòng, đánh dấu lần lượt; "cross" = X đỏ và gạch ngang dòng), stamp_text (dấu xanh ở cuối; bỏ trống thì không có dấu). Ví dụ chương 1 câu 14:

```json
"params": {
  "title": "MURAT · KPI 1812",
  "items": [
    { "text": "CAPTURE ENEMY FLAGS", "mark": "check" },
    { "text": "BRING HORSES BACK", "mark": "cross" },
    { "text": "COME BACK ALIVE", "mark": "cross" }
  ],
  "stamp_text": "KPI: FLAGS ONLY"
}
```

## construction_wonder (structure "fortress_walls")

**(a) Chữ cứng:**

- `GREAT ROMAN AQUEDUCT` (chỉ khi không có structure; với fortress_walls thanh tiến độ ghi `FORTRESS WALLS`)
- `WONDER COMPLETE! ★ 100%`

**(b) Còn kiểu cũ:** ĐÃ SỬA: 3 người thợ áo xanh lá đội mũ vàng (trùng màu quân Nga) → tập Napoleon vẽ công binh Pháp áo đỏ reo hò. Tường đá xám 3 tháp, cờ đỏ chữ thập vàng khi đạt 100%: ổn. Dấu "WONDER COMPLETE!" nên thay bằng texts.

**(c) Tham số:** structure ("aqueduct" | "fortress_walls"), texts.

## time_transition

**(a) Chữ cứng:**

- `CHAPTER 2 · NEW FISCAL QUARTER` (= subtitle mặc định)
- `YEAR … AD` (số năm chạy từ year_from tới year_to)

**(b) Còn kiểu cũ:** đuôi "AD" luôn hiện ("YEAR 1812 AD"). year_from = year_to (vd 1812 → 1812) chạy bình thường: đồng hồ cát đứng yên, số năm không đếm, không lỗi.

**(c) Tham số:** year_from, year_to, subtitle.

## lice_laundry_camp

**(a) Chữ cứng:**

- `LAUNDRY DAY` (= sign_text mặc định)
- `LICE: EVICTED!` (= stamp_text mặc định)

**(b) Còn kiểu cũ:** không có. Lính Pháp áo đỏ shako giặt đồ, lều trắng, đống rơm đốt chấy.

**(c) Tham số:** sign_text, stamp_text.

## cavalry_charge (ally_look "cossack", enemy_look "french")

**(a) Chữ cứng:**

- `CAVALRY CHARGE!! 🐎` (thay được bằng texts, vd `{"CAVALRY CHARGE!! 🐎": "HURRAH!"}`)

**(b) Còn kiểu cũ:** không có. Kỵ binh Cossack áo xanh lục đuổi theo một lính Pháp áo đỏ đang chạy, stamp_text hiện ở giữa. Lưu ý: ở cảnh này "ally" là phe đang xung phong (Cossack), nên muốn quân Nga đuổi quân Pháp thì đặt ally_look "cossack" + enemy_look "french" như trên.

**(c) Tham số:** ally_look, enemy_look, stamp_text, texts.

---

# Chương 6: soát thêm 5 cảnh, kèm statue_unveil, to_be_continued_outro, time_transition

Ở tập thời Napoleon (`EMPIRE_ERA` = napoleonic), mọi cảnh dưới đây đã đội mũ bicorne cho vua. Tập cũ vẫn giữ y nguyên hình cũ.

## crisis_decree

**(a) Chữ cứng:** `EMERGENCY DECISION:` (= title mặc định) và 3 lựa chọn mặc định khi không có `options`:

- `Pay 50 gold now` / `-50 Gold · Coup risk`
- `Attack right away` / `-100 Gold · 15% win chance`
- `Pay 30 gold + a stake in Gaul` / `-30 Gold · +600 Army · +12 Morale`

**(b) Còn kiểu cũ:** chữ "Gaul" là La Mã, nhưng chỉ hiện khi kịch bản không có `options`. Ở tập Napoleon, câu mặc định này đã đổi thành "a stake in Poland". Vua đội bicorne, không có toga. Muốn sạch hẳn thì luôn ghi `options`.

**(c) Tham số:** title, options [{label, hint}], pick.

## treaty_signing_desk

**(a) Chữ cứng:** `SEAL` (trên dấu sáp). Còn lại đều là params: title, clause1, clause2, fine_print, stamp_text.

**(b) Còn kiểu cũ:** chân dung sứ thần góc phải trước đội mũ đỏ kiểu Byzantine. Đã sửa: tập Napoleon giờ hiện Sa hoàng trên khung xanh lá đậm (màu Nga).

**(c) Tham số:** title, clause1, clause2, fine_print, stamp_text.

## all_hands_balcony

**(a) Chữ cứng:** không có. Chữ trên băng rôn, lời phát biểu và dấu đều là params (mặc định `EMPIRE 2.0`, `NO TAX HIKE! FREE BREAD!`, `99% APPROVAL RATING!`).

**(b) Còn kiểu cũ:** không có. Vua đội bicorne, cầm loa. Đám đông thường dân mặc áo nhiều màu, không có toga.

**(c) Tham số:** banner_text, speech_text, stamp_text.

## royal_powerpoint

**(a) Chữ cứng:** không có. Chữ đều là params: slide_title, metric1–3, stamp_text (mặc định `Q4 IMPERIAL EARNINGS`, `DEBT: ZERO`, `GOLD: +900%`, `RIVALS: SPLIT`, `SYNERGY ACHIEVED!`).

**(b) Còn kiểu cũ:** không có. Vua đội bicorne, khán giả chỉ là bóng đen cầm cốc cà phê.

**(c) Tham số:** slide_title, metric1, metric2, metric3, stamp_text.

## river_raft_summit

**(a) Chữ cứng:** không có. Chữ đều là params: banner_text (mặc định `PEACE SUMMIT`) và stamp_text (mặc định `DEAL!`).

**(b) Còn kiểu cũ:** không có. Cảnh vẽ riêng cho Napoleon: bờ trái quân đỏ cờ chữ thập vàng, bờ phải quân xanh cờ chéo Nga.

**(c) Tham số:** banner_text, stamp_text.

## statue_unveil (thêm params mới)

**(a) Chữ cứng:** `OUR GLORIOUS CEO` (bệ tượng, đổi được bằng `texts`).

**(b) Còn kiểu cũ:** trước đây tượng vua đội vương miện. Ở tập Napoleon, tượng giờ đội bicorne đá cẩm thạch.

**(c) Tham số:** who, held_item, beside, beside_face, bubble, stamp_text. Khi có `beside`, người đó đứng thay chỗ nhà điêu khắc và nói `bubble`. Lời mặc định `Nailed the likeness, right boss?!` chỉ hiện khi không có `beside`.

## to_be_continued_outro (thêm params mới)

**(a) Chữ cứng:**

- Tập cũ: `PERSIA · 50,000 RIDERS` và `To Be Continued...`. Hai chữ này giờ thay được bằng next_text và stamp_text.
- Tập Napoleon: tên trên bản đồ (`NORTH SEA`, `NETHERLANDS`, `BELGIUM`, `PRUSSIA →`, `FRANCE`, `BRUSSELS`, `ANTWERP`, `CHARLEROI`, `NAMUR`).

**(b) Còn kiểu cũ:** trước đây luôn vẽ kỵ binh Ba Tư. Đã sửa: tập Napoleon giờ hiện bản đồ giấy da vùng Bỉ có chấm đỏ, chiếc bicorne nhỏ nhảy lên chấm đó, không còn Ba Tư.

**(c) Tham số:** next_text, teaser_text, stamp_text (mặc định `TO BE CONTINUED...`).

## time_transition (tua ngược)

**(a) Chữ cứng:** `YEAR …`. Subtitle mặc định là `CHAPTER 2 · NEW FISCAL QUARTER`; khi tua ngược thì mặc định là `REWIND`.

**(b) Còn kiểu cũ:** đuôi "AD" đã bỏ ở tập Napoleon (giờ hiện "YEAR 1812").

**(c) Tham số:** year_from, year_to, subtitle. Khi year_to nhỏ hơn year_from: số năm chạy lùi, đồng hồ cát lật ngược, màu ngả nâu sepia, có dấu ◀◀.
