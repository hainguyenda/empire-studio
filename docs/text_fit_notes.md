# Sửa chữ toàn app (2026-12-10)

Code chung: `engine/text_fit.mjs` (nạp trong `engine/player.mjs`). Mỗi bản `drawBubble` / `drawStamp` / `drawHead` trong các pack gọi nó trước; chữ vừa khung thì vẽ y như cũ.

- **Bong bóng thoại**: dòng quá dài thì xuống dòng (tối đa 3 dòng, bong bóng nở lên trên, đuôi giữ chỗ), vẫn không vừa thì thu chữ (không dưới 60%), không bao giờ ra ngoài viền / mép màn hình.
- **Dấu đóng (stamp)**: đầu nhân vật chính (bán kính đầu ≥ 40px trên màn hình) được ghi lại khi vẽ; dấu trùng đầu / mũ hoặc ra ngoài mép thì dời tới chỗ trống gần nhất (trên cao trái / phải / giữa), dấu rộng hơn màn hình thì thu nhỏ.
- **Biển, cờ, bệ tượng, nhãn, băng rôn**: `globalThis.EMPIRE_FIT_TEXT(ctx, text, cx, cy, boxW, boxH, { size, color })` — cỡ chữ lớn nhất vừa khung (1 dòng hoặc xuống dòng), khung dọc hẹp thì xếp từng chữ / từng ký tự dọc.
- **Không còn chữ bị ép dẹt**: `fillText` / `strokeText` có maxWidth mà chữ dài hơn thì thu cỡ chữ thay vì ép.
- **`params.texts`**: chữ thay dài hơn chữ gốc thì thu nhỏ cho bằng bề rộng chữ gốc (không dưới 50%), nên vừa mọi chỗ chữ gốc vừa.
- **Kiểm tra**: `node pipeline/text_check.mjs [tập.json] [báo cáo.md] [--stress]` vẽ mọi câu (khung giữa + khung cuối), đo mọi chữ: ra ngoài khung hình, tràn khung chứa, bị ép dẹt, dấu / băng chữ trên cùng che đầu nhân vật chính. `--stress` nhân đôi mọi chữ trong params.

## Lần chạy đầu trên napoleon_1812 (105 câu, chương 1–4) và cách sửa

| Câu | Cảnh | Lỗi lúc đầu | Đã sửa |
|---|---|---|---|
| 4, 5 | office_isekai | "PROJECT RUSSIA: -96%" tràn màn hình máy tính | chữ thu nhỏ / xuống dòng trong màn hình |
| 8 | newspaper_spin | tít báo tràn ra ngoài tờ báo | tít tự thu theo khổ báo |
| 9, 10, 21, 27, 42, 65, 89, 92, 100 | stats_dashboard | số "600,000" tràn khỏi thẻ | số tự thu theo bề ngang thẻ |
| 17, 26, 77 | supply_depot_wagons | biển "DEPOT EVERY 100 MILES" bị ép dẹt, nhãn FLOUR tràn | biển xuống dòng chữ to, nhãn thùng vừa khung |
| 20 | pie_chart_budget | nhãn "48% HUNGER & DISEASE" tràn khỏi lát bánh | nhãn lát lớn dời vào trong, tự thu |
| 22 | empire_map | thẻ "WAITING" bị đẩy ra mép trên khi camera zoom | thẻ xuống dưới tên vùng khi hết chỗ phía trên |
| 28, 101 | lice_laundry_camp | biển gỗ ló ra ngoài mép trái | biển dời vào, chữ tự xuống dòng |
| 34 | spy_alley | nhãn tờ giấy lẫn vào nền tối | có nền tối dưới nhãn, tự thu |
| 54 | war_room_sandtable | "FRONT: CANNONS", "FLANK: DAVOUT" tràn khối gỗ | xuống dòng trong khối |
| 78 | duel_champion | "VS" và tên bị cắt mép trên; "BUCKET BONK!" tràn hình nổ | thanh máu hạ xuống; chữ nổ thu / 2 dòng |

Thử chữ dài gấp đôi (`--stress`): đã sửa thêm tít / băng / biển của cannon_battery_fire, fortified_hill_battle, niemen_river_crossing, snowball_fight, blacksmith_forge, war_room_sandtable, all_hands_balcony (cờ treo dọc xếp chữ dọc), royal_powerpoint, treaty_signing_desk, statue_unveil, moscow_burning, grande_armee_march, rabbit_stampede. Lần chạy cuối (thường + stress): sạch.

Tập Byzantium (chạy thêm): sửa royal_group_chat, shipyard_hackathon, enemy_camp_panic, harbor_iron_chain, senate_chaos, map_dialogue. Hai chỗ còn báo là cố ý: băng chạy chứng khoán (empire_stock_ticker) chạy qua mép, nhãn ▲ nổi trên thẻ stats_dashboard.
