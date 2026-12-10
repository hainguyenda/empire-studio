# Kiểm tra chữ: napoleon_1812.json

Chạy: `node pipeline/text_check.mjs episodes/napoleon_1812.json` — 105 câu, mỗi câu đo ở khung giữa và khung cuối.
Đo mọi chuỗi chữ cảnh vẽ: ra ngoài khung hình, tràn khỏi khung chứa (biển, bong bóng, băng rôn, thẻ...), bị ép dẹt, chữ to (dấu, băng chữ) che đầu nhân vật chính.

**Không còn câu nào tràn hay che.**

Lịch sử lần chạy đầu và cách sửa: xem `docs/text_fit_notes.md`.
